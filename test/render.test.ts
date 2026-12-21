import assert from "node:assert/strict";
import { test } from "node:test";
import { blocks, render } from "@mariosakka/newsprinter-core";

const edition = {
  masthead: { name: "The <Daily> Test", tagline: "All the code fit to print", date: "1 Jan 2026" },
  lead: {
    headline: "Columns Flow",
    dateline: "Lisbon",
    body: ["First paragraph.", "Second paragraph.", "Third."],
    pullquote: "Quote",
    image: { src: "javascript:alert(1)", alt: "x" },
  },
  articles: [{ headline: "Second", body: ["Hello & goodbye"] }],
  sidebar: { title: "Index", items: ["A", "B"] },
};

test("render is deterministic", () => assert.equal(render(edition), render(edition)));

test("escapes text and blocks script URLs", () => {
  const html = render(edition);
  assert.match(html, /The &lt;Daily&gt; Test/);
  assert.match(html, /Hello &amp; goodbye/);
  assert.doesNotMatch(html, /javascript:/);
});

test("structure: masthead, lead, drop-cap body, pullquote, sidebar", () => {
  const html = render(edition);
  for (const c of ["np-masthead", "np-lead", "np-body", "np-pullquote", "np-sidebar", "np-dateline"]) assert.match(html, new RegExp(c));
});

test("requires masthead and lead", () => assert.throws(() => render({} as never), /masthead/));

test("safe image sources pass, unsafe dropped", () => {
  assert.match(blocks.figure({ src: "https://x.test/a.png", alt: "a" }), /<img/);
  assert.match(blocks.figure({ src: "img/a.png", alt: "a" }), /<img/);
  assert.equal(blocks.figure({ src: "data:text/html,x", alt: "a" }), "");
});
