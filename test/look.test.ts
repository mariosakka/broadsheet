import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { render, presets, type Look } from "@mariosakka/newsprinter-core";
import { renderPaged } from "@mariosakka/newsprinter-core/paginate";

const ed = JSON.parse(readFileSync(new URL("../examples/edition.json", import.meta.url), "utf8"));
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

test("deterministic; a different stain seed changes the output", () => {
  const look: Look = { preset: "vintage", stains: { count: 3, seed: "a" } };
  assert.equal(render(ed, { look }), render(ed, { look }));
  assert.equal(renderPaged(ed, { look }), renderPaged(ed, { look }));
  assert.notEqual(render(ed, { look }), render(ed, { look: { ...look, stains: { count: 3, seed: "b" } } }));
});

test("no look: no look markers, identical to the plain render", () => {
  for (const html of [render(ed), render(ed, { look: undefined }), renderPaged(ed)]) {
    assert.doesNotMatch(html, /<body[^>]*data-np-|class="np-wear"|class="np-stain"/);
  }
  assert.equal(render(ed), render(ed, { look: undefined }));
  assert.equal(renderPaged(ed), renderPaged(ed, { look: undefined, duration: undefined, easing: undefined }));
});

test("every preset renders and sets art and wear", () => {
  for (const preset of presets) {
    const html = render(ed, { look: { preset } });
    assert.match(html, /data-np-art="\w+"/, preset);
    assert.match(html, /data-np-wear="(none|light|heavy)"/, preset);
  }
  assert.match(render(ed, { look: { preset: "vintage" } }), /data-np-art="sepia" data-np-wear="heavy"/);
});

test("stains 1..8 give that many np-stain elements per page, different on each page", () => {
  for (let n = 1; n <= 8; n++) {
    assert.equal(count(render(ed, { look: { stains: n } }), /class="np-stain"/g), n);
    const paged = renderPaged(ed, { perPage: 1, look: { stains: { count: n } } });
    const pages = paged.split('<section class="np-sheet"').slice(1);
    assert.equal(pages.length, 3);
    for (const p of pages) assert.equal(count(p, /class="np-stain"/g), n);
    const spots = pages.map((p) => [...p.matchAll(/<svg class="np-stain"[^>]*>/g)].join());
    assert.equal(new Set(spots).size, 3);
  }
  assert.equal(count(render(ed, { look: { stains: true } }), /class="np-stain"/g), 1);
  assert.equal(count(render(ed, { look: { stains: false, preset: "vintage" } }), /class="np-stain"/g), 0);
});

test("invalid inputs throw with the allowed list", () => {
  const bad: [Look, RegExp][] = [
    [{ preset: "x" as never }, /preset must be one of: classic, broadsheet/],
    [{ shape: "x" as never }, /shape must be one of: broadsheet, tabloid, berliner, a4/],
    [{ art: "x" as never }, /art must be one of: letterpress, sepia/],
    [{ wear: "x" as never }, /wear must be one of: none, light, heavy/],
    [{ stains: 0 }, /stains\.count must be an integer from 1 to 8/],
    [{ stains: 9 }, /stains\.count must be an integer from 1 to 8/],
    [{ stains: { color: "red" as never } }, /stains\.color must be one of: coffee, tea, wine, ink/],
    [{ stains: { color: "#12345" } }, /stains\.color must be one of/],
    [{ shape: { width: 50, height: 300 } }, /between 100 and 1000/],
  ];
  for (const [look, re] of bad) {
    assert.throws(() => render(ed, { look }), re);
    assert.throws(() => renderPaged(ed, { look }), re);
  }
  for (const duration of [100, 9000]) assert.throws(() => renderPaged(ed, { duration }), /between 200 and 4000/);
  assert.throws(() => renderPaged(ed, { easing: "bounce" as never }), /easing must be one of: natural, linear, snappy, soft/);
});

test("a custom colour becomes an rgb triplet", () => {
  const html = render(ed, { look: { stains: { color: "#aa5500" } } });
  assert.match(html, /--np-stain:170 85 0"/);
  assert.match(render(ed, { look: { stains: { color: "wine" } } }), /--np-stain:110 24 44"/);
});

test("nothing user supplied is injected", () => {
  const evil = '"><script>alert(1)</script>';
  for (const html of [render(ed, { look: { stains: { seed: evil } } }), renderPaged(ed, { look: { stains: { seed: evil } } })]) {
    assert.doesNotMatch(html, /alert\(1\)|"><script/);
  }
  assert.throws(() => render(ed, { look: { stains: { color: '#aa5500"><script>' as never } } }));
  assert.throws(() => render(ed, { look: { art: '"><script>' as never } }));
});

test("duration and easing reach the paged container", () => {
  const html = renderPaged(ed, { duration: 1500, easing: "snappy" });
  assert.match(html, /class="np-pages"[^>]*style="--np-t:1500ms;--np-ease-in:cubic-bezier\(\.6,0,\.8,\.3\);--np-ease-out:/);
  assert.doesNotMatch(renderPaged(ed), /class="np-pages"[^>]*style=/);
  assert.doesNotMatch(renderPaged(ed, { easing: "natural" }), /class="np-pages"[^>]*style=/);
});

test("print @page size follows the shape", () => {
  assert.match(render(ed, { look: { shape: "a4" } }), /@page\{size:210mm 297mm\}/);
  assert.match(renderPaged(ed, { look: { shape: { width: 200, height: 300 } } }), /@page\{size:200mm 300mm\}/);
  assert.match(render(ed, { look: { preset: "tabloid" } }), /@page\{size:280mm 430mm\}/);
});

test("stains are irregular: every stain has its own outline, filter and splatter, and ids are unique", () => {
  const html = render({ masthead: { name: "N" }, lead: { headline: "H", body: ["x"] } }, { look: { stains: { count: 4, seed: "x" } } });
  const outlines = [...html.matchAll(/<path d="(M[^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(outlines).size, 4, "each stain has a different outline");
  const ids = [...html.matchAll(/<filter id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, 4);
  assert.match(html, /feDisplacementMap/); // rough edge
  assert.match(html, /stroke-dasharray/); // darker pooled edge on one side only
});
