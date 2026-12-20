import mammoth from 'mammoth';
import { JSDOM } from 'jsdom';

const clean = (s) => s.replace(/\s+/g, ' ').trim();

// shortcut: tables, footnotes and h3+ headings are flattened to paragraphs; upgrade when real docs need them.
export async function fromDocx(data) {
  const { value } = await mammoth.convertToHtml({ buffer: Buffer.from(data) });
  const doc = new JSDOM(value).window.document;
  const nodes = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li')]
    .map((el) => ({ tag: el.tagName, text: clean(el.textContent) }))
    .filter((n) => n.text);
  const pick = nodes.find((n) => n.tag === 'H1') || nodes.find((n) => n.tag === 'H2' || n.tag === 'H3') || nodes.find((n) => n.tag === 'P');
  if (!pick) throw new Error('No content found in DOCX');
  nodes.splice(nodes.indexOf(pick), 1);

  const isHead = (n) => n.tag === 'H1' || n.tag === 'H2';
  const sections = [{ headline: pick.text, body: [] }];
  for (const n of nodes) {
    if (isHead(n)) sections.push({ headline: n.text, body: [] });
    else sections.at(-1).body.push(n.text);
  }
  const [lead, ...articles] = sections;
  if (lead.body.length > 1 && lead.body[0].length < 160) lead.deck = lead.body.shift();
  const img = doc.querySelector('img[src^="data:image/"]');
  if (img) lead.image = { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' };
  const edition = { masthead: { name: 'The Daily Document', date: '' }, lead };
  if (articles.length) edition.articles = articles;
  return edition;
}
