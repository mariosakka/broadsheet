import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { pagedCss, renderPaged, transitions } from "@mariosakka/newsprinter-core/paginate";

const ed = JSON.parse(readFileSync(new URL("../examples/edition.json", import.meta.url), "utf8"));
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

test("one sheet per page, linked in order, sidebar on the last page", () => {
  const html = renderPaged(ed, { perPage: 1 });
  assert.equal(count(html, /class="np-sheet"/g), 3);
  assert.match(html, /id="np-p1"[\s\S]*id="np-p2"[\s\S]*id="np-p3"/);
  assert.match(html, /href="#np-p2">Next/);
  assert.match(html, /href="#np-p1">&larr; Previous/);
  assert.equal(count(html, /<aside class="np-sidebar"/g), 1);
  assert.ok(html.indexOf('<aside class="np-sidebar"') > html.indexOf('id="np-p3"'));
  assert.match(html, /Page 2 of 3/);
});

test("deterministic, with lighting that changes per page and no script", () => {
  const a = renderPaged(ed, { perPage: 1 });
  assert.equal(a, renderPaged(ed, { perPage: 1 }));
  const tones = [...a.matchAll(/--np-light:(rgb\([^)]*\))/g)].map((m) => m[1]);
  assert.equal(new Set(tones).size, 3);
  assert.doesNotMatch(a, /<script/);
});

test("every listed transition renders and has its own leave rule", () => {
  for (const t of transitions) {
    assert.match(renderPaged(ed, { transition: t }), new RegExp(`data-transition="${t}"`));
    assert.ok(pagedCss.includes(`[data-transition="${t}"] .np-sheet:not(:target)`), `no leave rule for ${t}`);
  }
});

test("realistic look is on by default and can be turned off", () => {
  assert.match(renderPaged(ed), /<body class="np-page np-desk">/);
  assert.match(renderPaged(ed, { realistic: false }), /<body class="np-page">/);
});

test("transition option is reflected; bad options throw", () => {
  assert.match(renderPaged(ed, { transition: "fade" }), /data-transition="fade"/);
  assert.throws(() => renderPaged(ed, { transition: "spin" as never }), /transition/);
  assert.throws(() => renderPaged(ed, { perPage: 0 }), /perPage/);
  assert.throws(() => renderPaged({ masthead: { name: "x" } } as never), /lead/);
});

test("a single page has no pager; text is escaped", () => {
  const html = renderPaged({ masthead: { name: "<b>X</b>" }, lead: { headline: "H", body: ["p"] } });
  assert.doesNotMatch(html, /np-pager"/);
  assert.match(html, /&lt;b&gt;X&lt;\/b&gt;/);
});
