import { article, esc, masthead, sidebar } from "./blocks.js";
import { css, fontsHref } from "./index.js";
import { pagedCss } from "./css.js";
import { soundScript } from "./sound.js";

export { pagedCss };
export const transitions = ["turn", "fade", "fold", "flip", "slide", "press"];

// Morning light (warm amber) drifts to evening light (cool blue) across the pages. Integer maths only, so output is stable.
const WARM = [255, 214, 140], COOL = [150, 185, 235];
const tone = (i, n) => {
  const t = n > 1 ? i / (n - 1) : 0;
  return `rgb(${WARM.map((w, k) => Math.round(w + (COOL[k] - w) * t)).join(" ")})`;
};

/**
 * Pure and deterministic like render(): one HTML document, one sheet per page, navigated with
 * links and :target (no JavaScript). Each page change plays a CSS transition with a light sweep
 * and a per-page lighting tint. Honors prefers-reduced-motion; prints as one page per sheet.
 * sound: true adds a "Sound off" button and one small inline script that plays synthesized paper sounds
 * once the reader turns it on. Off by default, so default output contains no script.
 */
export function renderPaged(edition, { perPage = 3, transition = "turn", fonts = false, sound = false } = {}) {
  const { masthead: m, lead, articles = [], sidebar: side } = edition;
  if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
  if (!Number.isInteger(perPage) || perPage < 1) throw new Error("perPage must be a positive integer");
  if (!transitions.includes(transition)) throw new Error(`transition must be one of: ${transitions.join(", ")}`);

  const chunks = [articles.slice(0, perPage)];
  for (let i = perPage; i < articles.length; i += perPage) chunks.push(articles.slice(i, i + perPage));
  const total = chunks.length;
  const id = (n) => `np-p${n}`;
  const pager = (n) => {
    if (total === 1) return "";
    const link = (to, label) => `<a href="#${id(to)}">${label}</a>`;
    const nums = chunks.map((_, i) => (i + 1 === n ? `<b aria-current="page">${n}</b>` : link(i + 1, i + 1))).join("");
    return `<nav class="np-pager" aria-label="Pages">${n > 1 ? link(n - 1, "&larr; Previous") : "<span></span>"}<span class="np-pages-nums">${nums}</span>${n < total ? link(n + 1, "Next &rarr;") : "<span></span>"}</nav>`;
  };
  const sheets = chunks.map((chunk, i) => {
    const n = i + 1;
    const head = n === 1
      ? masthead(m) + article(lead, { lead: true })
      : `<header class="np-runhead"><span>${esc(m.name)}</span><span>${esc([m.edition, m.date].filter(Boolean).join(" · "))}</span><span>Page ${n} of ${total}</span></header>`;
    const body = chunk.length ? `<section class="np-articles">${chunk.map((a) => article(a)).join("")}</section>` : "";
    return `<section class="np-sheet" id="${id(n)}" style="--np-light:${tone(i, total)}" aria-label="Page ${n} of ${total}">${head}${body}${n === total && side ? sidebar(side) : ""}${pager(n)}</section>`;
  });
  const font = fonts ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="${fontsHref}">` : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(m.name)}</title>${font}<style>${css}${pagedCss}</style></head>
<body class="np-page"><div class="np-paper"><div class="np-pages" data-transition="${transition}">
${sheets.join("\n")}
</div>${sound ? '<button class="np-sound" type="button" aria-pressed="false">Sound off</button>' : ""}</div>${sound ? `<script>${soundScript}</script>` : ""}</body></html>
`;
}
