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
