import test from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "@vue/server-renderer";
import { render } from "../src/index.js";
import { Broadsheet, Masthead, Article, Sidebar } from "../src/vue.js";

const edition = {
  masthead: { name: "Daily", date: "Today" },
  lead: { headline: "<b>x</b>", body: ["a & b"] },
  articles: [{ headline: "Two", body: ["t"] }],
  sidebar: { title: "S", items: ["i"] },
};
const norm = (s) => s.replace(/\s+/g, "");
const paper = (s) => s.slice(s.indexOf(`<div class="bs-paper">`) + 22, s.lastIndexOf("</div>"));
const paperOut = (s) => s.slice(s.indexOf(`<div class="bs-paper">`) + 22, s.length - 12);
const ssr = (c, props) => renderToString(createSSRApp({ render: () => h(c, props) }));

test("vue parity with render()", async () => {
  const out = await ssr(Broadsheet, { edition });
  assert.match(out, /^<div class="bs-page"><div class="bs-paper">/);
  assert.equal(norm(paperOut(out)), norm(paper(render(edition).replace(/<\/body>[\s\S]*/, ""))));
});
test("vue escapes and wraps blocks", async () => {
  assert.match(await ssr(Article, { article: edition.lead, lead: true }), /bs-lead[\s\S]*&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(await ssr(Masthead, { masthead: edition.masthead }), /bs-masthead/);
  assert.match(await ssr(Sidebar, { sidebar: edition.sidebar }), /bs-sidebar/);
});
