// Merge several editions into one front page: first lead stays lead, everything else flows as articles.
import type { Edition, Masthead } from "./types.js";

export function compose(editions: Edition[], masthead: Masthead): Edition {
  if (!Array.isArray(editions) || !editions.length) throw new Error('compose needs at least one edition');
  const [first, ...rest] = editions;
  const articles = [...(first.articles ?? []), ...rest.flatMap((e) => [e.lead, ...(e.articles ?? [])])];
  const sidebar = editions.find((e) => e.sidebar)?.sidebar
    ?? { title: 'In This Edition', items: [first.lead, ...articles].map((a) => a.headline) };
  const out: Edition = { masthead: { ...masthead }, lead: first.lead };
  if (articles.length) out.articles = articles;
  out.sidebar = sidebar;
  return out;
}
