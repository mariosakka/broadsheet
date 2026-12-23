import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h as vh } from "vue";
import { renderToString } from "@vue/server-renderer";
import { Newsprinter as R } from "@mariosakka/newsprinter-react";
import { Newsprinter as V } from "@mariosakka/newsprinter-vue";
import type { Look } from "@mariosakka/newsprinter-core";

const edition = { masthead: { name: "Daily", date: "Today" }, lead: { headline: "Hi", body: ["a"] } };
const look = { preset: "vintage", shape: "tabloid" } as const;
const vue = (props: { edition: typeof edition; look?: Look }) => renderToString(createSSRApp({ render: () => vh(V, props) }));

test("react: look sets attrs, variables and overlay; no look is unchanged", () => {
  const out = renderToStaticMarkup(h(R, { edition, look }));
  assert.match(out, /^<div class="np-page" data-np-art="sepia" data-np-wear="heavy" data-np-shaped="" style="--np-measure:52rem;--np-cols:2;/);
  assert.match(out, /<div class="np-paper"><div class="np-wear"/);
  assert.match(renderToStaticMarkup(h(R, { edition })), /^<div class="np-page"><div class="np-paper"><header/);
});

test("vue: look sets attrs, variables and overlay; no look is unchanged", async () => {
  const out = await vue({ edition, look });
  assert.match(out, /^<div class="np-page" style="--np-measure:52rem;[^"]*" data-np-art="sepia" data-np-wear="heavy" data-np-shaped>/);
  assert.match(out, /<div class="np-paper"><div class="np-wear"/);
  assert.doesNotMatch(await vue({ edition }), /data-np|np-wear/);
});

test("react and vue carry the torn page: overlay, rim and the per-page mask style", async () => {
  const torn = { preset: "vintage", shape: "tabloid", tear: "ripped", texture: "grain", seed: "s" } as const;
  for (const out of [renderToStaticMarkup(h(R, { edition, look: torn })), await vue({ edition, look: torn })]) {
    assert.match(out, /data-tear="[a-z0-9]+"/);
    assert.match(out, /class="np-tex" data-t="grain"/);
    assert.match(out, /class="np-rim"/);
    assert.match(out, /<style>@media screen\{\.np-paper:has\(&gt;|<style>@media screen\{\.np-paper:has\(>/);
  }
});
