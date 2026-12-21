// Reusable building blocks. Each returns an HTML string; all text is escaped.
import type { Article, ArticleImage, Masthead, Sidebar } from "./types.js";

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s: unknown): string => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

const tag = (name: string, cls: string, inner: string): string => `<${name} class="${cls}">${inner}</${name}>`;
const opt = <T>(v: T | undefined, fn: (v: T) => string): string => (v ? fn(v) : "");

// Only http(s), relative and data:image URLs may reach src; blocks javascript: etc.
const safeSrc = (u = ""): string => (/^(https?:\/\/|data:image\/)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u.trim()) ? u : "");

export function masthead({ name, tagline, date, edition }: Masthead): string {
  const strip = date || edition ? tag("div", "np-strip", `<span>${esc(edition)}</span><span>${esc(date)}</span>`) : "";
  return `<header class="np-masthead"><h1>${esc(name)}</h1>${opt(tagline, (t) => tag("p", "np-tagline", esc(t)))}${strip}</header>`;
}

export function figure({ src, alt, caption }: ArticleImage): string {
  const s = safeSrc(src);
  if (!s) return "";
  return `<figure class="np-figure"><img src="${esc(s)}" alt="${esc(alt)}" loading="lazy">${opt(caption, (c) => `<figcaption>${esc(c)}</figcaption>`)}</figure>`;
}

export const pullquote = (q: string): string => tag("blockquote", "np-pullquote", esc(q));

export function article(a: Article, { lead = false }: { lead?: boolean } = {}): string {
  const paras = (a.body ?? []).map((p, i) =>
    `<p>${i === 0 && a.dateline ? `<span class="np-dateline">${esc(a.dateline)}</span> — ` : ""}${esc(p)}</p>`);
  // Pullquote sits mid-flow and spans all columns.
  if (a.pullquote) paras.splice(Math.ceil(paras.length / 2), 0, pullquote(a.pullquote));
  return `<article class="np-article${lead ? " np-lead" : ""}">`
    + tag("h2", "np-headline", esc(a.headline))
    + opt(a.deck, (d) => tag("p", "np-deck", esc(d)))
    + opt(a.byline, (b) => tag("p", "np-byline", esc(b)))
    + opt(a.image, figure)
    + tag("div", "np-body", paras.join(""))
    + "</article>";
}

export const sidebar = ({ title, items = [] }: Sidebar): string =>
  `<aside class="np-sidebar"><h2>${esc(title)}</h2><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></aside>`;
