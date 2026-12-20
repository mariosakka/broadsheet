---
name: broadsheet-website
description: Use when asked to restyle a website, article or blog post as a newspaper, or to make a newspaper-like front page from several web pages.
---

# Website to newspaper

- **One article:** `npx broadsheet convert https://site/post -o out/edition.html`. Readability keeps only the main article; navigation and ads are dropped.
- **JavaScript-rendered pages:** the CLI fetches static HTML. Save the rendered DOM first (browser "Save as", or Playwright `page.content()` to `page.html`), then `npx broadsheet convert page.html`.
- **Front page from several pages:** convert each page to JSON with `fromHtml(html, url)` from `broadsheet/convert`, pick one as `lead`, put the rest in `articles`, set `masthead.name` and `date` yourself, then `npx broadsheet build edition.json -o out/edition.html`.
- **Live site, keep our look:** use the React/Vue wrappers or `<bs-edition>` (see `docs/frameworks.md`) with the edition JSON.
- Respect the source site's terms and copyright; keep attribution in `byline`.
