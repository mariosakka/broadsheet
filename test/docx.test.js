import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { fromDocx } from '../src/docx.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const p = (t, style) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t>${t}</w:t></w:r></w:p>`;

async function docx(paras) {
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', `<?xml version="1.0"?><w:document ${W}><w:body>${paras.join('')}</w:body></w:document>`);
  return z.generateAsync({ type: 'uint8array' });
}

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
