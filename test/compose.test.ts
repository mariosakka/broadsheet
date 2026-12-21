import test from 'node:test';
import assert from 'node:assert/strict';
import { compose } from '@mariosakka/newsprinter-core/compose';

const a = (h: string) => ({ headline: h, body: ['x'] });
const mast = { name: 'Combined' };

test('compose merges leads and articles', () => {
  const e = compose([{ masthead: { name: 'A' }, lead: a('L1'), articles: [a('A1')] }, { masthead: { name: 'B' }, lead: a('L2'), articles: [a('A2')] }], mast);
  assert.equal(e.lead.headline, 'L1');
  assert.deepEqual(e.articles!.map((x) => x.headline), ['A1', 'L2', 'A2']);
  assert.deepEqual(e.sidebar, { title: 'In This Edition', items: ['L1', 'A1', 'L2', 'A2'] });
  assert.equal(e.masthead.name, 'Combined');
  assert.deepEqual(e, compose([{ masthead: { name: 'A' }, lead: a('L1'), articles: [a('A1')] }, { masthead: { name: 'B' }, lead: a('L2'), articles: [a('A2')] }], mast));
});

test('compose keeps a provided sidebar and throws on empty', () => {
  const sidebar = { title: 'S', items: ['i'] };
  assert.deepEqual(compose([{ masthead: { name: 'A' }, lead: a('L'), sidebar }], mast).sidebar, sidebar);
  assert.throws(() => compose([], mast), /at least one/);
});
