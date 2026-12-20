import { defineComponent, h } from "vue";
import { blocks } from "@mariosakka/newsprinter-core";
const { article, masthead, sidebar } = blocks;

const raw = (html) => h("div", { innerHTML: html });
export const Masthead = defineComponent({ name: "Masthead", props: { masthead: Object }, setup: (p) => () => raw(masthead(p.masthead)) });
export const Article = defineComponent({ name: "Article", props: { article: Object, lead: Boolean }, setup: (p) => () => raw(article(p.article, { lead: p.lead })) });
export const Sidebar = defineComponent({ name: "Sidebar", props: { sidebar: Object }, setup: (p) => () => raw(sidebar(p.sidebar)) });

export const Newsprinter = defineComponent({
  name: "Newsprinter",
  props: { edition: { type: Object, required: true } },
  setup: (p) => () => {
    const { masthead: m, lead, articles = [], sidebar: side } = p.edition;
    if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
    const inner = masthead(m) + article(lead, { lead: true })
      + (articles.length ? `<section class="np-articles">${articles.map((a) => article(a)).join("")}</section>` : "")
      + (side ? sidebar(side) : "");
    return h("div", { class: "np-page" }, [h("div", { class: "np-paper", innerHTML: inner })]);
  },
});
