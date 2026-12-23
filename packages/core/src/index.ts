import { css } from "./css.js";
import { article, esc, masthead, sidebar } from "./blocks.js";
import { resolveLook, type Look } from "./look.js";
import type { Edition } from "./types.js";

export * as blocks from "./blocks.js";
export type { Article, ArticleImage, Edition, Masthead, Sidebar } from "./types.js";
export { css };
export { arts, easings, presets, resolveLook, shapes, stainColors, tears, textures, wears } from "./look.js";
export type { Art, Easing, Look, Motion, Preset, Shape, StainColor, StainOptions, Tear, Texture, Wear } from "./look.js";

// Opt-in web fonts (OFL). Default is system fonts so rendering needs no network.
export const fontsHref = "https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;600&family=Playfair+Display:ital,wght@0,800;0,900;1,400&family=Source+Serif+4:ital,wght@0,400;0,700;1,400&display=swap";

/** Pure, deterministic: same edition in, same HTML out. See docs/edition-model.md. Throws if masthead.name or lead.headline is missing. */
export function render(edition: Edition, { inlineCss = true, fonts = false, look }: { inlineCss?: boolean; fonts?: boolean; look?: Look } = {}): string {
  const { masthead: m, lead, articles = [], sidebar: side } = edition;
  if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
  const font = fonts ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="${fontsHref}">` : "";
  const l = resolveLook(look);
  const head = font + (inlineCss ? `<style>${css}</style>` : '<link rel="stylesheet" href="style.css">') + (l.pageCss ? `<style>${l.pageCss}</style>` : "");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(m.name)}</title>${head}</head>
<body class="np-page"${l.bodyAttrs}><div class="np-paper">
${l.overlay(0)}${masthead(m)}
${article(lead, { lead: true })}
${articles.length ? `<section class="np-articles">${articles.map((a) => article(a)).join("")}</section>` : ""}
${side ? sidebar(side) : ""}
</div></body></html>
`;
}
