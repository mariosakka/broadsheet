---
name: newsprinter-website
description: Use when asked to restyle a website, article or blog post as a newspaper, or to make a newspaper-like front page from several web pages.
---

# Website to newspaper

- **One article:** `npx @mariosakka/newsprinter convert https://site/post -o out/edition.html`. Readability keeps only the main article; navigation and ads are dropped.
- **JavaScript-rendered pages:** add `--render` (needs Playwright) so the page is loaded in a browser first: `npx @mariosakka/newsprinter convert https://app.example --render -o out/edition.html`.
- **Front page from several pages:** pass several sources: `npx @mariosakka/newsprinter convert url1 url2 doc.pdf --name "The Weekly" -o out/front.html`. The first source leads. For hand-picked leads, convert each with `fromHtml` and merge with `compose` from `newsprinter/compose`.
- **Live site, keep our look:** use the React, Vue or Angular wrappers or `<np-edition>` (see `docs/frameworks.md`) with the edition JSON.
- Respect the source site's terms and copyright; keep attribution in `byline`.
