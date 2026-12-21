import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h as vh } from "vue";
import { renderToString } from "@vue/server-renderer";
import { Newsprinter as R } from "@mariosakka/newsprinter-react";
import { Newsprinter as V } from "@mariosakka/newsprinter-vue";

const edition = { masthead: { name: "Daily", date: "Today" }, lead: { headline: "Hi", body: ["a"] } };
const look = { preset: "vintage", shape: "tabloid" } as const;
const vue = (props: { edition: typeof edition; look?: typeof look }) => renderToString(createSSRApp({ render: () => vh(V, props) }));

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
