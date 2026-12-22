import { test } from "node:test";
import assert from "node:assert/strict";
import { pagedCss } from "@mariosakka/newsprinter-core/paginate";

// Declarations of every rule that mentions `transition` or `animation`, split off the selector.
const rules = [...pagedCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1]!.trim(), body: m[2]! }));
const motion = rules.filter((r) => /\b(transition|animation)\b/.test(r.body) && !r.sel.startsWith("@keyframes"));
const keyframes = [...pagedCss.matchAll(/@keyframes [\w-]+ \{(.*?\}\s*)\}/g)].map((m) => m[1]!);

test("no transition or animation touches filter or box-shadow", () => {
  for (const r of motion) {
    const t = r.body.match(/\btransition(?:-property)?:([^;]*)/)?.[1] ?? "";
    assert.doesNotMatch(t, /\b(filter|box-shadow|all)\b/, `${r.sel} transitions a paint-heavy property`);
  }
  for (const k of keyframes) assert.doesNotMatch(k, /\b(filter|box-shadow)\s*:/, "a keyframe animates filter or box-shadow");
});

test("keyframes only animate transform, opacity and the sweep's background-position", () => {
  for (const k of keyframes) for (const [, prop] of k.matchAll(/([\w-]+)\s*:/g)) assert.match(prop!, /^(transform|opacity|background-position)$/);
});

test("no mix-blend-mode (it re-rasterises a group every frame)", () => {
  assert.doesNotMatch(pagedCss.replace(/\/\*.*?\*\//gs, ""), /mix-blend-mode/);
});

test("matching function lists: resting transform mirrors each transition's off-state", () => {
  for (const [t, rest, off] of [["turn", "perspective(2400px) rotateY(0deg)", "perspective(2400px) rotateY(-112deg)"], ["fold", "perspective(2000px) rotateX(0deg)", "perspective(2000px) rotateX(-94deg)"], ["flip", "perspective(1800px) rotateY(0deg)", "perspective(1800px) rotateY(90deg)"]] as const) {
    assert.ok(pagedCss.includes(`data-transition="${t}"] { --np-rest: ${rest}; }`), `${t} rest`);
    assert.ok(pagedCss.includes(off), `${t} off`);
  }
});

test("reduced motion and print still switch the motion off", () => {
  assert.match(pagedCss, /prefers-reduced-motion: reduce\) \{ \.np-sheet, \.np-sheet::before, \.np-sheet::after \{ animation: none !important; transition: none !important; \}/);
  assert.match(pagedCss, /@media print[^]*animation: none !important/);
});
