import { readFileSync } from "node:fs";
import { article, esc, masthead, sidebar } from "./blocks.js";

export * as blocks from "./blocks.js";
export const css = readFileSync(new URL("./style.css", import.meta.url), "utf8");

// Opt-in web fonts (OFL). Default is system fonts so rendering needs no network.
export const fontsHref = "https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;600&family=Playfair+Display:ital,wght@0,800;0,900;1,400&family=Source+Serif+4:ital,wght@0,400;0,700;1,400&display=swap";

/** Pure, deterministic: same edition in, same HTML out. See docs/edition-model.md. */
export function render(edition, { inlineCss = true, fonts = false } = {}) {
  const { masthead: m, lead, articles = [], sidebar: side } = edition;
  if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
  const font = fonts ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="${fontsHref}">` : "";
  const head = font + (inlineCss ? `<style>${css}</style>` : '<link rel="stylesheet" href="style.css">');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(m.name)}</title>${head}</head>
<body class="bs-page"><div class="bs-paper">
${masthead(m)}
${article(lead, { lead: true })}
${articles.length ? `<section class="bs-articles">${articles.map((a) => article(a)).join("")}</section>` : ""}
${side ? sidebar(side) : ""}
</div></body></html>
`;
}
