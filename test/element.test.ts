import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const { window } = new JSDOM("<!doctype html><body></body>");
Object.assign(globalThis, { window, document: window.document, customElements: window.customElements, HTMLElement: window.HTMLElement, CustomEvent: window.CustomEvent });
const { defineNewsprinter } = await import("@mariosakka/newsprinter-core/element");

const ed = (h: string) => ({ masthead: { name: "The Daily" }, lead: { headline: h, body: ["x"] } });

test("renders masthead and lead, escapes, re-renders", () => {
  defineNewsprinter(); // idempotent
  const el = document.createElement("np-edition");
  document.body.append(el);
  el.edition = ed("<b>Big</b>");
  assert.ok(el.querySelector(".np-page .np-paper .np-masthead h1")!.textContent === "The Daily");
  assert.equal(el.querySelector("b"), null);
  assert.match(el.querySelector(".np-lead h2")!.textContent, /<b>Big<\/b>/);
  el.edition = ed("Second");
  assert.equal(el.querySelector(".np-lead h2")!.textContent, "Second");
});

test("src attribute fetches JSON", async () => {
  globalThis.fetch = (async () => ({ ok: true, json: async () => ed("Fetched") })) as unknown as typeof fetch;
  const el = document.createElement("np-edition");
  el.setAttribute("src", "/e.json");
  document.body.append(el);
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(el.querySelector(".np-lead h2")!.textContent, "Fetched");
});
