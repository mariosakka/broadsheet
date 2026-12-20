import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

const DEFAULT_NAME = 'The Daily Page';

export function fromHtml(html, url) {
  const dom = new JSDOM(html, url ? { url } : {});
  const doc = dom.window.document;
  const meta = (sel) => doc.querySelector(sel)?.getAttribute('content')?.trim() || '';
  const date = meta('meta[property="article:published_time"]');
  const img = doc.querySelector('img[src]'); // read before Readability mutates the doc
  const article = new Readability(doc).parse();
  if (!article) throw new Error('No article found in HTML');

  const body = [...new JSDOM(article.content).window.document.querySelectorAll('p')]
    .map((p) => p.textContent.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const abs = (src) => { try { return new URL(src, url).href; } catch { return src; } };
  const host = url ? new URL(url).hostname : '';
  const lead = { headline: article.title, body };
  if (article.byline) lead.byline = article.byline.trim();
  if (img) lead.image = { src: abs(img.getAttribute('src')), alt: img.getAttribute('alt') || '' };
  return { masthead: { name: article.siteName || meta('meta[property="og:site_name"]') || host || DEFAULT_NAME, date }, lead };
}

// shortcut: multi-column PDF pages are read as single-column (lines merge across columns), upgrade by clustering items into x-bands.
export async function fromPdf(data) {
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(data), verbosity: 0 }).promise;
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const items = (await (await pdf.getPage(n)).getTextContent()).items.filter((i) => i.str.trim());
    const lines = [];
    for (const it of items) {
      const [, , , d, x, y] = it.transform;
      const size = Math.abs(d);
      const line = lines.find((l) => Math.abs(l.y - y) < size * 0.3);
      if (line) line.parts.push({ x, s: it.str }); else lines.push({ y, size, parts: [{ x, s: it.str }] });
    }
    lines.sort((a, b) => b.y - a.y);
    for (const l of lines) {
      l.text = l.parts.sort((a, b) => a.x - b.x).map((p) => p.s).join(' ').replace(/\s+/g, ' ').trim();
      l.size = Math.max(l.size, 0);
    }
    pages.push(lines);
  }
  const first = pages[0] ?? [];
  if (!first.length) throw new Error('No text found in PDF');
  const head = first.reduce((m, l) => (l.size > m.size ? l : m), first[0]);
  const paras = [];
  for (const lines of pages) {
    const rest = lines.filter((l) => l !== head);
    const gaps = rest.slice(1).map((l, i) => rest[i].y - l.y).sort((a, b) => a - b);
    const limit = (gaps[gaps.length >> 1] ?? 0) * 1.5;
    let cur = '';
    rest.forEach((l, i) => {
      if (i && rest[i - 1].y - l.y > limit && cur) { paras.push(cur); cur = ''; }
      cur = /\w-$/.test(cur) ? cur.slice(0, -1) + l.text : cur ? `${cur} ${l.text}` : l.text;
    });
    if (cur) paras.push(cur);
  }
  const headline = (s) => { const t = s.split(/(?<=[.!?])\s/)[0]; return t.length > 60 ? t.slice(0, 59).trimEnd() + '…' : t; };
  const articles = [];
  for (let i = 3; i < paras.length; i += 3) {
    const body = paras.slice(i, i + 3);
    articles.push({ headline: headline(body[0]), body });
  }
  const edition = { masthead: { name: DEFAULT_NAME, date: '' }, lead: { headline: head.text, body: paras.slice(0, 3) } };
  if (articles.length) edition.articles = articles;
  return edition;
}
