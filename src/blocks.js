// Reusable building blocks. Each returns an HTML string; all text is escaped.
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

const tag = (name, cls, inner) => `<${name} class="${cls}">${inner}</${name}>`;
const opt = (v, fn) => (v ? fn(v) : "");

// Only http(s), relative and data:image URLs may reach src; blocks javascript: etc.
const safeSrc = (u = "") => (/^(https?:\/\/|data:image\/)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u.trim()) ? u : "");

export function masthead({ name, tagline, date, edition }) {
  const strip = date || edition ? tag("div", "bs-strip", `<span>${esc(edition)}</span><span>${esc(date)}</span>`) : "";
  return `<header class="bs-masthead"><h1>${esc(name)}</h1>${opt(tagline, (t) => tag("p", "bs-tagline", esc(t)))}${strip}</header>`;
}

export function figure({ src, alt, caption }) {
  const s = safeSrc(src);
  if (!s) return "";
  return `<figure class="bs-figure"><img src="${esc(s)}" alt="${esc(alt)}" loading="lazy">${opt(caption, (c) => `<figcaption>${esc(c)}</figcaption>`)}</figure>`;
}

export const pullquote = (q) => tag("blockquote", "bs-pullquote", esc(q));

export function article(a, { lead = false } = {}) {
  const paras = (a.body ?? []).map((p, i) =>
    `<p>${i === 0 && a.dateline ? `<span class="bs-dateline">${esc(a.dateline)}</span> — ` : ""}${esc(p)}</p>`);
  // Pullquote sits mid-flow and spans all columns.
  if (a.pullquote) paras.splice(Math.ceil(paras.length / 2), 0, pullquote(a.pullquote));
  return `<article class="bs-article${lead ? " bs-lead" : ""}">`
    + tag("h2", "bs-headline", esc(a.headline))
    + opt(a.deck, (d) => tag("p", "bs-deck", esc(d)))
    + opt(a.byline, (b) => tag("p", "bs-byline", esc(b)))
    + opt(a.image, figure)
    + tag("div", "bs-body", paras.join(""))
    + "</article>";
}

export const sidebar = ({ title, items = [] }) =>
  `<aside class="bs-sidebar"><h2>${esc(title)}</h2><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></aside>`;
