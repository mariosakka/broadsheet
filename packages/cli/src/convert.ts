import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { Article, Edition, Masthead } from '@mariosakka/newsprinter-core';

const DEFAULT_NAME = 'The Daily Page';

export function fromHtml(html: string, url?: string): Edition {
  const dom = new JSDOM(html, url ? { url } : {});
  const doc = dom.window.document;
  const meta = (sel: string): string => doc.querySelector(sel)?.getAttribute('content')?.trim() || '';
  const date = meta('meta[property="article:published_time"]');
  const desc = meta('meta[name="description"]') || meta('meta[property="og:description"]');
  const tagline = desc.length > 120 ? desc.slice(0, 119).trimEnd() + '…' : desc;
  const img = doc.querySelector('img[src]'); // read before Readability mutates the doc
  const article = new Readability(doc).parse();
  if (!article) throw new Error('No article found in HTML');

  const body = [...new JSDOM(article.content ?? '').window.document.querySelectorAll('p')]
    .map((p) => (p.textContent ?? '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const abs = (src: string): string => { try { return new URL(src, url).href; } catch { return src; } };
  const host = url ? new URL(url).hostname : '';
  const lead: Article = { headline: article.title ?? '', body };
  if (article.byline) lead.byline = article.byline.trim();
  if (img) lead.image = { src: abs(img.getAttribute('src') ?? ''), alt: img.getAttribute('alt') || '' };
  const masthead: Masthead = { name: article.siteName || meta('meta[property="og:site_name"]') || host || DEFAULT_NAME, date };
  if (tagline) masthead.tagline = tagline;
  return { masthead, lead };
}

const median = (a: number[]): number => [...a].sort((x, y) => x - y)[a.length >> 1];
const BULLET = /^(?:[•*–-]|\d{1,2}[.)])\s/;

interface Item { x: number; y: number; w: number; size: number; s: string }
interface Run { x: number; end: number; y: number; size: number; text: string; zone?: number; band?: number }
interface Line extends Run { zone: number; band: number; page: number; g: string; head?: boolean }
type Tok = { h?: undefined; p: string } | { h: true; text: string; size: number; g: string; lead: boolean };
interface Section { h?: string; lead?: boolean; body: string[] }
interface PdfTextItem { str: string; transform: number[]; width: number }

export async function fromPdf(data: Uint8Array): Promise<Edition> {
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(data), verbosity: 0 }).promise;
  const raw: Item[][] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const items = ((await (await pdf.getPage(n)).getTextContent()).items as PdfTextItem[]).filter((i) => i.str.trim());
    raw.push(items.map((it) => ({ x: it.transform[4], y: it.transform[5], w: it.width, size: Math.abs(it.transform[3]), s: it.str })));
  }
  const sizes = raw.flat().map((i) => i.size);
  if (!sizes.length) throw new Error('No text found in PDF');
  const body = median(sizes);
  const gutter = body * 1.2;

  const pages = raw.map((items, pi) => {
    // chain items into text runs: same baseline, gap below the gutter width
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    const runs: Run[] = [];
    for (const it of items) {
      const r = runs.find((q) => Math.abs(q.y - it.y) < it.size * 0.3 && it.x - q.end <= gutter && it.x >= q.x);
      if (r) { r.text += ' ' + it.s; r.end = Math.max(r.end, it.x + it.w); r.size = Math.max(r.size, it.size); }
      else runs.push({ x: it.x, end: it.x + it.w, y: it.y, size: it.size, text: it.s });
    }
    const isHead = (r: Run): boolean => r.size > body * 1.15;
    // column cuts: gaps in the x-coverage of body runs, kept only if every band has several lines
    const iv = runs.filter((r) => !isHead(r)).sort((a, b) => a.x - b.x);
    const cuts: number[] = [];
    let end = iv[0]?.end;
    for (const r of iv.slice(1)) { if (r.x - end > gutter) cuts.push((r.x + end) / 2); end = Math.max(end, r.end); }
    const band = (r: Run): number => cuts.filter((c) => c <= r.x).length;
    const lines = new Set<string>();
    iv.forEach((r) => lines.add(band(r) + ':' + Math.round(r.y / 3)));
    const ok = cuts.length && [...Array(cuts.length + 1).keys()].every((b) => [...lines].filter((l) => l.startsWith(b + ':')).length >= 3);
    if (!ok) cuts.length = 0;
    const wide = runs.filter((r) => isHead(r) && cuts.some((c) => c > r.x && c < r.end));
    for (const r of runs) {
      const above = wide.filter((h) => h.y > r.y).length;
      if (wide.includes(r)) { r.zone = above + 0.5; r.band = -1; } else { r.zone = above; r.band = band(r); }
    }
    runs.sort((a, b) => a.zone! - b.zone! || a.band! - b.band! || b.y - a.y || a.x - b.x);
    const lns: Line[] = [];
    for (const r of runs) {
      const l = lns.at(-1);
      if (l && l.zone === r.zone && l.band === r.band && Math.abs(l.y - r.y) < r.size * 0.3) { l.text += ' ' + r.text; l.size = Math.max(l.size, r.size); }
      else lns.push({ ...r, zone: r.zone!, band: r.band!, page: pi, g: `${pi}:${r.zone}:${r.band}` });
    }
    return lns;
  });

  const all = pages.flat();
  const first = pages[0];
  if (!first.length) throw new Error('No text found in PDF');
  const lead = first.reduce((m, l) => (l.size > m.size ? l : m), first[0]);
  for (const l of all) l.head = l === lead || l.size > body * 1.15;
  const minX: Record<string, number> = {};
  const gaps: number[] = [];
  all.forEach((l, i) => {
    if (l.head) return;
    minX[l.g] = Math.min(minX[l.g] ?? Infinity, l.x);
    const p = all[i - 1];
    if (p && !p.head && p.g === l.g) gaps.push(p.y - l.y);
  });
  const limit = gaps.length ? median(gaps) * 1.5 : Infinity;

  const toks: Tok[] = [];
  let cur = '', prev: Line | null = null, prevBullet = false;
  const flush = () => { if (cur) toks.push({ p: cur }); cur = ''; };
  for (const l of all) {
    if (l.head) {
      flush();
      const t = toks.at(-1);
      if (t?.h && t.g === l.g) { t.text += ' ' + l.text; t.size = Math.max(t.size, l.size); }
      else toks.push({ h: true, text: l.text, size: l.size, g: l.g, lead: l === lead });
      prev = l; prevBullet = false;
      continue;
    }
    const same = prev && !prev.head && prev.g === l.g;
    const ind = (x: number): boolean => x - minX[l.g] > l.size * 0.8;
    const bullet = BULLET.test(l.text);
    const brk = cur && (
      l.page !== prev!.page ||
      (!same && /[.!?:"”')]$/.test(cur)) ||
      (same && prev!.y - l.y > limit) ||
      bullet ||
      (ind(l.x) && !(same && ind(prev!.x)) && !prevBullet));
    if (brk) flush();
    cur = /\w-$/.test(cur) ? cur.slice(0, -1) + l.text : cur ? `${cur} ${l.text}` : l.text;
    prev = l; prevBullet = bullet;
  }
  flush();

  const secs: Section[] = [{ body: [] }];
  for (const t of toks) { if (t.h) secs.push({ h: t.text, lead: t.lead, body: [] }); else secs.at(-1)!.body.push(t.p); }
  const others = secs.filter((s) => s.h && !s.lead && s.body.length);
  const leadSec = secs.find((s) => s.lead)!;
  const masthead: Masthead = { name: DEFAULT_NAME, date: '' };
  if (others.length) {
    const edition: Edition = { masthead, lead: { headline: leadSec.h!, body: [...secs[0].body, ...leadSec.body] } };
    edition.articles = others.map((s) => ({ headline: s.h!, body: s.body }));
    return edition;
  }
  const paras = secs.flatMap((s) => s.body);
  const headline = (s: string): string => { const t = s.split(/(?<=[.!?])\s/)[0]; return t.length > 60 ? t.slice(0, 59).trimEnd() + '…' : t; };
  const articles: Article[] = [];
  for (let i = 3; i < paras.length; i += 3) {
    const b = paras.slice(i, i + 3);
    articles.push({ headline: headline(b[0]), body: b });
  }
  const edition: Edition = { masthead, lead: { headline: leadSec.h!, body: paras.slice(0, 3) } };
  if (articles.length) edition.articles = articles;
  return edition;
}
