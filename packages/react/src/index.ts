import { createElement as h, type FunctionComponent } from "react";
import { blocks, resolveLook, type Look, type Article as A, type Edition, type Masthead as M, type Sidebar as S } from "@mariosakka/newsprinter-core";
const { article, masthead, sidebar } = blocks;

// Blocks are already-escaped HTML strings from blocks.js, so output matches render().
export const Masthead: FunctionComponent<{ masthead: M }> = (props) => h("div", { dangerouslySetInnerHTML: { __html: masthead(props.masthead ?? (props as unknown as M)) } });
export const Article: FunctionComponent<{ article: A; lead?: boolean }> = ({ article: a, lead = false }) => h("div", { dangerouslySetInnerHTML: { __html: article(a, { lead }) } });
export const Sidebar: FunctionComponent<{ sidebar: S }> = (props) => h("div", { dangerouslySetInnerHTML: { __html: sidebar(props.sidebar ?? (props as unknown as S)) } });

// bodyAttrs is a fixed-format string from resolveLook; split it into attributes and CSS variables.
function lookProps(look: Look): { attrs: Record<string, unknown>; overlay: string } {
  const r = resolveLook(look);
  const attrs: Record<string, unknown> = {};
  for (const m of r.bodyAttrs.matchAll(/ (data-np-[a-z]+)(?:="([^"]*)")?/g)) attrs[m[1]] = m[2] ?? "";
  const style: Record<string, string> = {};
  for (const d of /style="([^"]*)"/.exec(r.bodyAttrs)?.[1].split(";") ?? []) style[d.slice(0, d.indexOf(":"))] = d.slice(d.indexOf(":") + 1);
  return { attrs: { ...attrs, style }, overlay: r.overlay(0) };
}

export const Newsprinter: FunctionComponent<{ edition: Edition; look?: Look }> = ({ edition, look }) => {
  const { masthead: m, lead, articles = [], sidebar: side } = edition;
  if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
  const inner = masthead(m) + article(lead, { lead: true })
    + (articles.length ? `<section class="np-articles">${articles.map((a) => article(a)).join("")}</section>` : "")
    + (side ? sidebar(side) : "");
  const l = look ? lookProps(look) : undefined;
  return h("div", { className: "np-page", ...l?.attrs }, h("div", { className: "np-paper", dangerouslySetInnerHTML: { __html: (l?.overlay ?? "") + inner } }));
};
