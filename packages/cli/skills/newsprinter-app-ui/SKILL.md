---
name: newsprinter-app-ui
description: Use when asked to present an app, dashboard or screen (web or desktop UI) as newspaper-like content, e.g. a front-page summary of what an interface shows.
---

# App interface to newspaper

There is no automatic converter for app UIs: the agent reads the interface and composes the edition.

1. Capture the content: for web apps use the browser tools (page text, accessibility tree, screenshots); for desktop apps use screenshots or an exported view. Prefer text sources over OCR.
2. Map the screen to the edition model (`docs/edition-model.md`): app or screen name → `masthead.name`; the most important metric or state → `lead`; other panels → `articles`; lists, filters or navigation → `sidebar.items`.
3. Write plain text only, using values actually visible on screen. Do not invent numbers; put "as of <timestamp from the UI>" in `masthead.date`.
4. Save as `edition.json`, then `npx @mariosakka/newsprinter build edition.json -o out/edition.html` (or `.pdf`).
5. For a web app whose rendered HTML is already article-like, save the DOM and use `newsprinter-website` instead.
