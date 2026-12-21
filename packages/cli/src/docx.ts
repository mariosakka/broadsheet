import mammoth from 'mammoth';
import { JSDOM } from 'jsdom';
import JSZip from 'jszip';
import type { Article, Edition, Masthead } from '@mariosakka/newsprinter-core';

const clean = (s: string): string => s.replace(/\s+/g, ' ').trim();
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NOTE = 'li[id^="footnote-"], li[id^="endnote-"]';

async function meta(data: Uint8Array): Promise<{ name: string; tagline: string; date: string }> {
  const xml = await (await JSZip.loadAsync(data)).file('docProps/core.xml')?.async('string');
  const get = (tag: string): string => {
    const m = xml?.match(new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`));
    return m ? clean(m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')) : '';
  };
  const d = new Date(get('dcterms:created'));
  return {
    name: get('dc:title'),
    tagline: get('dc:subject'),
    date: isNaN(d.getTime()) ? '' : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
  };
}

// shortcut: nested lists repeat text, footnotes all go under the lead; upgrade when real docs need it.
type Part = { tag: 'IMG'; src: string; alt: string } | { tag: string; text: string };

export async function fromDocx(data: Uint8Array): Promise<Edition> {
  const bytes = Buffer.from(data);
  if (bytes.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]))) throw new Error('Legacy .doc is not supported; re-save as .docx');
  const { value } = await mammoth.convertToHtml({ buffer: bytes });
  const doc = new JSDOM(value).window.document;
  const notes = [...doc.querySelectorAll(NOTE)].map((li) => {
    const c = li.cloneNode(true) as Element;
    c.querySelectorAll('a[href*="-ref-"]').forEach((a) => a.remove());
    return clean(c.textContent ?? '');
  });
  const nodes: Part[] = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,tr,img')]
    .filter((el) => !el.closest(NOTE) && (el.tagName === 'IMG' || el.tagName === 'TR' || !el.closest('td,th')))
    .map((el) => el.tagName === 'IMG'
      ? { tag: 'IMG' as const, src: el.getAttribute('src') || '', alt: el.getAttribute('alt') || '' }
      : { tag: el.tagName, text: el.tagName === 'TR' ? [...(el as HTMLTableRowElement).cells].map((c) => clean(c.textContent ?? '')).join(' · ') : clean(el.textContent ?? '') })
    .filter((n) => 'src' in n ? n.src : n.text.replace(/·/g, '').trim());
  const pick = nodes.find((n) => n.tag === 'H1') || nodes.find((n) => n.tag === 'H2' || n.tag === 'H3') || nodes.find((n) => n.tag === 'P');
  if (!pick) throw new Error('No content found in DOCX');
  nodes.splice(nodes.indexOf(pick), 1);

  const sections: Article[] = [{ headline: (pick as { text: string }).text, body: [] }];
  let first = true;
  for (const n of nodes) {
    if ('src' in n) {
      const s = first ? sections[0] : sections.at(-1)!;
      if (first || !s.image) s.image = { src: n.src, alt: n.alt };
      first = false;
    } else if (n.tag === 'H1' || n.tag === 'H2') sections.push({ headline: n.text, body: [] });
    else sections.at(-1)!.body.push(n.text);
  }
  const [lead, ...articles] = sections;
  if (lead.body.length > 1 && lead.body[0].length < 160) lead.deck = lead.body.shift();
  notes.forEach((t, i) => t && lead.body.push(`${i + 1}. ${t}`));
  const m = await meta(bytes);
  const masthead: Masthead = { name: m.name || 'The Daily Document', date: m.date };
  if (m.tagline) masthead.tagline = m.tagline;
  const edition: Edition = { masthead, lead };
  if (articles.length) edition.articles = articles;
  return edition;
}
