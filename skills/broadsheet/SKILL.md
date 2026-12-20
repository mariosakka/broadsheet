---
name: broadsheet
description: Turn a web page or PDF into a newspaper-style edition, or build a newspaper-style HTML page or PDF from scratch with deterministic, reusable blocks. Use when the user asks for a newspaper, broadsheet or front-page layout.
---

# broadsheet

1. Build: write an edition JSON (shape in `docs/edition-model.md`), then
   `npx @mariosakka/broadsheet build edition.json -o out.html` (or `out.pdf`).
2. Convert: `npx @mariosakka/broadsheet convert <url|page.html|doc.pdf|doc.docx>... -o out.html` (or `.pdf`). Several sources make one front page (`--name`); `--render` loads URLs in a browser first; `--fonts` adds web fonts.
3. PDF output needs `npm i playwright` and a browser (`npx playwright install chromium`,
   or set `BROADSHEET_CHROME_CHANNEL=chrome`).
4. Restyle by overriding `--bs-*` CSS variables from `@mariosakka/broadsheet/style.css`; never edit text into HTML by hand: all fields are plain text and escaped.
5. Source-specific guidance: `broadsheet-pdf`, `broadsheet-docx`, `broadsheet-website`, `broadsheet-app-ui`.
