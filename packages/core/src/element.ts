import { article, masthead, sidebar } from "./blocks.js";
import type { Edition } from "./types.js";

/** The element registered by defineNewsprinter. The `src` attribute (JSON edition URL) is observed; it is not a property. */
export interface NpEdition extends HTMLElement { edition: Edition | null | undefined }
declare global { interface HTMLElementTagNameMap { "np-edition": NpEdition } }

function body(edition: Edition | null | undefined): string {
  const { masthead: m, lead, articles = [], sidebar: side } = edition ?? ({} as Partial<Edition>);
  if (!m?.name || !lead?.headline) return "";
  return `<div class="np-page"><div class="np-paper">${masthead(m)}${article(lead, { lead: true })}`
    + (articles.length ? `<section class="np-articles">${articles.map((a) => article(a)).join("")}</section>` : "")
    + `${side ? sidebar(side) : ""}</div></div>`;
}

/** Registers <np-edition> (no-op without customElements or if already defined). Light DOM so the global style.css applies. Also runs on import. */
export function defineNewsprinter(tag = "np-edition"): void {
  const ce = globalThis.customElements;
  if (!ce || ce.get(tag)) return;
  ce.define(tag, class extends globalThis.HTMLElement {
    static observedAttributes = ["src"];
    #edition: Edition | null | undefined;
    get edition(): Edition | null | undefined { return this.#edition; }
    set edition(v: Edition | null | undefined) { this.#edition = v; this.#render(); }
    connectedCallback(): void { if (this.hasAttribute("src") && !this.#edition) this.#load(); }
    attributeChangedCallback(_n: string, old: string | null, val: string | null): void { if (this.isConnected && val && val !== old) this.#load(); }
    async #load(): Promise<void> {
      const src = this.getAttribute("src") as string;
      try {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as Edition;
        if (this.getAttribute("src") === src) this.edition = data; // ignore stale responses
      } catch (e) {
        this.dispatchEvent(new CustomEvent("error", { detail: e }));
      }
    }
    #render(): void { this.innerHTML = body(this.#edition); }
  });
}

if (globalThis.customElements) defineNewsprinter();
