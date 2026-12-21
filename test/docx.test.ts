import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { fromDocx } from '@mariosakka/newsprinter/docx';

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const p = (t: string, style?: string) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t>${t}</w:t></w:r></w:p>`;
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const img = (alt: string) => `<w:p><w:r><w:drawing><wp:inline><wp:docPr id="1" name="i" descr="${alt}"/><a:graphic><a:graphicData><pic:pic><pic:blipFill><a:blip r:embed="rIdImg"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
const cell = (t: string) => `<w:tc>${p(t)}</w:tc>`;
const row = (...c: string[]) => `<w:tr>${c.map(cell).join('')}</w:tr>`;

async function docx(paras: string[], { files = {}, ct = '', rels = '' }: { files?: Record<string, string | Buffer>; ct?: string; rels?: string } = {}) {
  const z = new JSZip();
  for (const [k, v] of Object.entries(files)) z.file(k, v);
  z.file('[Content_Types].xml', `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>${ct}</Types>`);
  z.file('_rels/.rels', `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`);
  z.file('word/_rels/document.xml.rels', `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>`);
  z.file('word/document.xml', `<?xml version="1.0"?><w:document ${NS}><w:body>${paras.join('')}</w:body></w:document>`);
  return z.generateAsync({ type: 'uint8array' });
}
const imgOpts = { files: { 'word/media/a.png': Buffer.from(PNG, 'base64') }, rels: `<Relationship Id="rIdImg" Type="${REL}/image" Target="media/a.png"/>` };

test('fromDocx maps headings to articles', async () => {
  const data = await docx([
    p('Big Story', 'Heading1'), p('One.'), p('Two.'),
    p('Second Story', 'Heading1'), p('Three.'),
  ]);
  const e = await fromDocx(data);
  assert.equal(e.masthead.name, 'The Daily Document');
  assert.equal(e.lead.headline, 'Big Story');
  assert.equal(e.lead.deck, 'One.');
  assert.deepEqual(e.lead.body, ['Two.']);
  assert.deepEqual(e.articles, [{ headline: 'Second Story', body: ['Three.'] }]);
  assert.deepEqual(e, await fromDocx(data));
});

test('fromDocx rejects an empty document', async () => {
  await assert.rejects(fromDocx(await docx([])), /No content found in DOCX/);
});

test('tables flatten to one paragraph per row, h3+ stay as paragraphs', async () => {
  const e = await fromDocx(await docx([
    p('Story', 'Heading1'), p('Deck.'), p('Sub', 'Heading3'), p('Text.'),
    `<w:tbl>${row('Name', 'Qty')}${row('Apple', '3')}</w:tbl>`,
  ]));
  assert.deepEqual(e.lead.body, ['Sub', 'Text.', 'Name · Qty', 'Apple · 3']);
});

test('footnotes append as numbered paragraphs', async () => {
  const e = await fromDocx(await docx(
    [p('Story', 'Heading1'), p('Deck.'), '<w:p><w:r><w:t>Body</w:t></w:r><w:r><w:footnoteReference w:id="1"/></w:r></w:p>'],
    {
      files: { 'word/footnotes.xml': `<?xml version="1.0"?><w:footnotes ${NS}><w:footnote w:id="1">${p('Source A.')}</w:footnote></w:footnotes>` },
      ct: '<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>',
      rels: `<Relationship Id="rIdFn" Type="${REL}/footnotes" Target="footnotes.xml"/>`,
    },
  ));
  assert.equal(e.lead.body.at(-1), '1. Source A.');
  assert.equal(e.lead.body.length, 2);
});

test('images: first is lead.image, later ones attach to their article', async () => {
  const e = await fromDocx(await docx(
    [p('Story', 'Heading1'), img('A dot'), p('Deck.'), p('Second', 'Heading1'), img('Other'), p('Text.')],
    imgOpts,
  ));
  assert.equal(e.lead.image!.src, `data:image/png;base64,${PNG}`);
  assert.equal(e.lead.image!.alt, 'A dot');
  assert.equal(e.articles![0].image!.alt, 'Other');
  assert.deepEqual(e.articles![0].body, ['Text.']);
});

test('masthead comes from core.xml, with deterministic UTC date', async () => {
  const core = '<?xml version="1.0"?><cp:coreProperties xmlns:cp="x" xmlns:dc="y" xmlns:dcterms="z"><dc:title>My Paper</dc:title><dc:subject>All the news</dc:subject><dcterms:created>2024-03-05T23:30:00Z</dcterms:created></cp:coreProperties>';
  const e = await fromDocx(await docx([p('Story', 'Heading1'), p('Text.')], { files: { 'docProps/core.xml': core } }));
  assert.deepEqual(e.masthead, { name: 'My Paper', date: '5 March 2024', tagline: 'All the news' });
});

test('legacy .doc is rejected', async () => {
  await assert.rejects(fromDocx(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0, 0])), /Legacy \.doc is not supported; re-save as \.docx/);
});
