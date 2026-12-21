import { defineComponent, h, type PropType } from "vue";
import { blocks, type Article as A, type Edition, type Masthead as M, type Sidebar as S } from "@mariosakka/newsprinter-core";
const { article, masthead, sidebar } = blocks;

const raw = (html: string) => h("div", { innerHTML: html });
export const Masthead = defineComponent({ name: "Masthead", props: { masthead: Object as PropType<M> }, setup: (p) => () => raw(masthead(p.masthead as M)) });
export const Article = defineComponent({ name: "Article", props: { article: Object as PropType<A>, lead: Boolean }, setup: (p) => () => raw(article(p.article as A, { lead: p.lead })) });
export const Sidebar = defineComponent({ name: "Sidebar", props: { sidebar: Object as PropType<S> }, setup: (p) => () => raw(sidebar(p.sidebar as S)) });

export const Newsprinter = defineComponent({
  name: "Newsprinter",
  props: { edition: { type: Object as PropType<Edition>, required: true } },
  setup: (p) => () => {
    const { masthead: m, lead, articles = [], sidebar: side } = p.edition;
    if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
    const inner = masthead(m) + article(lead, { lead: true })
      + (articles.length ? `<section class="np-articles">${articles.map((a) => article(a)).join("")}</section>` : "")
      + (side ? sidebar(side) : "");
    return h("div", { class: "np-page" }, [h("div", { class: "np-paper", innerHTML: inner })]);
  },
});
