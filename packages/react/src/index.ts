import { createElement as h, type FunctionComponent } from "react";
import { blocks, type Article as A, type Edition, type Masthead as M, type Sidebar as S } from "@mariosakka/newsprinter-core";
const { article, masthead, sidebar } = blocks;

// Blocks are already-escaped HTML strings from blocks.js, so output matches render().
export const Masthead: FunctionComponent<{ masthead: M }> = (props) => h("div", { dangerouslySetInnerHTML: { __html: masthead(props.masthead ?? (props as unknown as M)) } });
export const Article: FunctionComponent<{ article: A; lead?: boolean }> = ({ article: a, lead = false }) => h("div", { dangerouslySetInnerHTML: { __html: article(a, { lead }) } });
export const Sidebar: FunctionComponent<{ sidebar: S }> = (props) => h("div", { dangerouslySetInnerHTML: { __html: sidebar(props.sidebar ?? (props as unknown as S)) } });

export const Newsprinter: FunctionComponent<{ edition: Edition }> = ({ edition }) => {
  const { masthead: m, lead, articles = [], sidebar: side } = edition;
  if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
  const inner = masthead(m) + article(lead, { lead: true })
    + (articles.length ? `<section class="np-articles">${articles.map((a) => article(a)).join("")}</section>` : "")
    + (side ? sidebar(side) : "");
  return h("div", { className: "np-page" }, h("div", { className: "np-paper", dangerouslySetInnerHTML: { __html: inner } }));
};
