import type { DefineComponent, PropType } from "vue";
import type { Edition, Masthead as M, Article as A, Sidebar as S } from "@mariosakka/newsprinter-core";
export const Newsprinter: DefineComponent<{ edition: { type: PropType<Edition>; required: true } }>;
export const Masthead: DefineComponent<{ masthead: PropType<M> }>;
export const Article: DefineComponent<{ article: PropType<A>; lead: BooleanConstructor }>;
export const Sidebar: DefineComponent<{ sidebar: PropType<S> }>;
