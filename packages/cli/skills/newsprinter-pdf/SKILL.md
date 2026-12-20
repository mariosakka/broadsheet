---
name: newsprinter-pdf
description: Use when asked to turn a PDF (report, paper, brochure, manual) into a newspaper-style page or PDF, or to reflow a PDF into columns with headlines.
---

# PDF to newspaper

1. Run `npx @mariosakka/newsprinter convert input.pdf -o out/edition.html` (add `.pdf` as output for print; needs Playwright).
2. Open `out/edition.html`. Text PDFs convert well; scanned PDFs have no text layer and fail: OCR them first.
3. Known limits: multi-column source pages are read as one column; paragraph breaks are heuristic; headlines for secondary stories are the first words of each chunk.
4. To improve it, export the edition with `import { fromPdf } from "@mariosakka/newsprinter/convert"`, edit the JSON (real headlines, `byline`, `deck`, `pullquote`; shape in `docs/edition-model.md`), then `npx @mariosakka/newsprinter build edition.json -o out/edition.html`.
5. Only use text that is in the PDF. Do not invent quotes, bylines or dates.
