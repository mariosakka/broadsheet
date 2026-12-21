import test from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "@vue/server-renderer";
import { render } from "@mariosakka/newsprinter-core";
import { Newsprinter, Masthead, Article, Sidebar } from "@mariosakka/newsprinter-vue";

const edition = {
  masthead: { name: "Daily", date: "Today" },
  lead: { headline: "<b>x</b>", body: ["a & b"] },
  articles: [{ headline: "Two", body: ["t"] }],
  sidebar: { title: "S", items: ["i"] },
};
const norm = (s: string) => s.replace(/\s+/g, "");
const paper = (s: string) => s.slice(s.indexOf(`<div class="np-paper">`) + 22, s.lastIndexOf("</div>"));
const paperOut = (s: string) => s.slice(s.indexOf(`<div class="np-paper">`) + 22, s.length - 12);
const ssr = (c: Component, props?: Record<string, unknown>) => renderToString(createSSRApp({ render: () => h(c, props) }));

test("vue parity with render()", async () => {
  const out = await ssr(Newsprinter, { edition });
  assert.match(out, /^<div class="np-page"><div class="np-paper">/);
  assert.equal(norm(paperOut(out)), norm(paper(render(edition).replace(/<\/body>[\s\S]*/, ""))));
});
test("vue escapes and wraps blocks", async () => {
  assert.match(await ssr(Article, { article: edition.lead, lead: true }), /np-lead[\s\S]*&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(await ssr(Masthead, { masthead: edition.masthead }), /np-masthead/);
  assert.match(await ssr(Sidebar, { sidebar: edition.sidebar }), /np-sidebar/);
});
