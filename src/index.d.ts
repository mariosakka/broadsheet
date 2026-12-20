export interface Masthead { name: string; tagline?: string; date?: string; edition?: string }
export interface ArticleImage { src: string; alt: string; caption?: string }
export interface Article {
  headline: string;
  deck?: string;
  byline?: string;
  dateline?: string;
  image?: ArticleImage;
  /** One entry per paragraph. */
  body: string[];
  pullquote?: string;
}
export interface Sidebar { title: string; items: string[] }
export interface Edition {
  masthead: Masthead;
  lead: Article;
  articles?: Article[];
  sidebar?: Sidebar;
}

/** Throws if masthead.name or lead.headline is missing. */
export function render(edition: Edition, opts?: { inlineCss?: boolean; fonts?: boolean }): string;
export const css: string;
export const fontsHref: string;

export namespace blocks {
  function esc(s: unknown): string;
  function masthead(m: Masthead): string;
  function figure(img: ArticleImage): string;
  function pullquote(q: string): string;
  function article(a: Article, opts?: { lead?: boolean }): string;
  function sidebar(s: Sidebar): string;
}
