import test from 'node:test';
import assert from 'node:assert/strict';
import { fromHtml, fromPdf } from '../src/convert.js';

const html = `<html><head><title>Big News</title><meta property="og:site_name" content="Gazette">
<meta property="article:published_time" content="2024-05-01"></head><body><article>
<h1>Big News</h1><p class="byline">By Ann Writer</p><img src="/pic.jpg" alt="A pic">
<p>${'First paragraph of the story, long enough to count. '.repeat(5)}</p>
<p>${'Second paragraph with more words to read here. '.repeat(5)}</p>
<p>${'Third paragraph closes the story nicely today. '.repeat(5)}</p></article></body></html>`;

test('fromHtml builds an edition', () => {
  const e = fromHtml(html, 'https://example.com/a');
  assert.equal(e.lead.headline, 'Big News');
  assert.equal(e.masthead.name, 'Gazette');
  assert.equal(e.masthead.date, '2024-05-01');
  assert.equal(e.lead.image.src, 'https://example.com/pic.jpg');
  assert.ok(e.lead.body.length >= 3);
  assert.deepEqual(e, fromHtml(html, 'https://example.com/a'));
});

test('fromHtml throws without an article', () => {
  assert.throws(() => fromHtml('<html><body></body></html>'), /No article/);
});

function makePdf(lines) { // lines: [size, y, text]
  const content = lines.map(([s, y, t]) => `BT /F1 ${s} Tf 50 ${y} Td (${t}) Tj ET`).join('\n');
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offs = objs.map((o, i) => { const at = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; return at; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}

test('fromPdf splits headline, paragraphs, de-hyphenates', async () => {
  const pdf = makePdf([
    [24, 740, 'Headline Here'],
    [12, 700, 'Para one line a'], [12, 686, 'continues here.'],
    [12, 672, 'More one.'], [12, 658, 'Even more.'],
    [12, 620, 'Para two exam-'], [12, 606, 'ple text.'], [12, 592, 'x y'],
    [12, 554, 'Para three.'], [12, 540, 'l2'], [12, 526, 'l3'],
    [12, 488, 'Para four.'], [12, 474, 'l2'],
  ]);
  const e = await fromPdf(pdf);
  assert.equal(e.lead.headline, 'Headline Here');
  assert.equal(e.lead.body[0], 'Para one line a continues here. More one. Even more.');
  assert.equal(e.lead.body[1], 'Para two example text. x y');
  assert.equal(e.lead.body.length, 3);
  assert.equal(e.articles.length, 1);
  assert.deepEqual(e, await fromPdf(pdf));
});
