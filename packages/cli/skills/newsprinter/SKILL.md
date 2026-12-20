---
name: newsprinter
description: Turn a web page or PDF into a newspaper-style edition, or build a newspaper-style HTML page or PDF from scratch with deterministic, reusable blocks. Use when the user asks for a newspaper, newsprinter or front-page layout.
---

# newsprinter

1. Build: write an edition JSON (shape in `docs/edition-model.md`), then
   `npx @mariosakka/newsprinter build edition.json -o out.html` (or `out.pdf`).
2. Convert: `npx @mariosakka/newsprinter convert <url|page.html|doc.pdf|doc.docx>... -o out.html` (or `.pdf`). Several sources make one front page (`--name`); `--render` loads URLs in a browser first; `--fonts` adds web fonts.
3. PDF output needs `npm i playwright` and a browser (`npx playwright install chromium`,
   or set `NEWSPRINTER_CHROME_CHANNEL=chrome`).
4. Paged HTML with page transitions (turn, fade, fold, flip, slide, press) and changing light: add `--paginate <articles-per-page>` and optionally `--transition turn|fade|fold|flip|slide|press` and, if asked for paper sounds, `--sound` (opt-in; adds a small inline script) to `build` or `convert`.
5. Restyle by overriding `--np-*` CSS variables from `@mariosakka/newsprinter-core/style.css`; never edit text into HTML by hand: all fields are plain text and escaped.
6. Source-specific guidance: `newsprinter-pdf`, `newsprinter-docx`, `newsprinter-website`, `newsprinter-app-ui`.
