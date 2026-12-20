import { article, esc, masthead, sidebar } from "./blocks.js";

function body(edition) {
  const { masthead: m, lead, articles = [], sidebar: side } = edition ?? {};
  if (!m?.name || !lead?.headline) return "";
  return `<div class="bs-page"><div class="bs-paper">${masthead(m)}${article(lead, { lead: true })}`
    + (articles.length ? `<section class="bs-articles">${articles.map((a) => article(a)).join("")}</section>` : "")
    + `${side ? sidebar(side) : ""}</div></div>`;
}

/** Registers <bs-edition>. Light DOM so the global style.css applies. */
export function defineBroadsheet(tag = "bs-edition") {
  const ce = globalThis.customElements;
  if (!ce || ce.get(tag)) return;
  ce.define(tag, class extends globalThis.HTMLElement {
    static observedAttributes = ["src"];
    #edition;
    get edition() { return this.#edition; }
    set edition(v) { this.#edition = v; this.#render(); }
    connectedCallback() { if (this.hasAttribute("src") && !this.#edition) this.#load(); }
    attributeChangedCallback(_n, old, val) { if (this.isConnected && val && val !== old) this.#load(); }
    async #load() {
      const src = this.getAttribute("src");
      try {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (this.getAttribute("src") === src) this.edition = data; // ignore stale responses
      } catch (e) {
        this.dispatchEvent(new CustomEvent("error", { detail: e }));
      }
    }
    #render() { this.innerHTML = body(this.#edition); }
  });
}

if (globalThis.customElements) defineBroadsheet();
