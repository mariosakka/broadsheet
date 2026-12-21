import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { render } from "@mariosakka/newsprinter-core";
import { Newsprinter, Masthead, Article, Sidebar } from "@mariosakka/newsprinter-react";

const edition = {
  masthead: { name: "Daily", date: "Today" },
  lead: { headline: "<b>x</b>", body: ["a & b"] },
  articles: [{ headline: "Two", body: ["t"] }],
  sidebar: { title: "S", items: ["i"] },
};
const norm = (s: string) => s.replace(/\s+/g, "");
const paper = (s: string) => s.slice(s.indexOf(`<div class="np-paper">`) + 22, s.lastIndexOf("</div>"));
const paperOut = (s: string) => s.slice(s.indexOf(`<div class="np-paper">`) + 22, s.length - 12);

test("react parity with render()", () => {
  const out = renderToStaticMarkup(h(Newsprinter, { edition }));
  assert.match(out, /^<div class="np-page"><div class="np-paper">/);
  assert.equal(norm(paperOut(out)), norm(paper(render(edition).replace(/<\/body>[\s\S]*/, ""))));
});
test("react escapes and wraps blocks", () => {
  assert.match(renderToStaticMarkup(h(Article, { article: edition.lead, lead: true })), /np-lead[\s\S]*&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(renderToStaticMarkup(h(Masthead, { masthead: edition.masthead })), /np-masthead/);
  assert.match(renderToStaticMarkup(h(Sidebar, { sidebar: edition.sidebar })), /np-sidebar/);
});
