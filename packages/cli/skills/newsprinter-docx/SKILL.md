---
name: newsprinter-docx
description: Use when asked to turn a Word document (.docx) into a newspaper-style page or PDF, e.g. a report, memo, newsletter or proposal.
---

# Word document to newspaper

1. Run `npx @mariosakka/newsprinter convert input.docx -o out/edition.html` (or `.pdf`).
2. Headings drive structure: the first Heading 1 is the lead headline; later Heading 1/2 start new articles. Fix the Word styles first if headings are plain bold text.
3. Images embedded in the document become the lead figure (first image only). Tables and footnotes are flattened to text.
4. For finer control, build the edition yourself: `import { fromDocx } from "@mariosakka/newsprinter/docx"`, adjust the JSON, then `npx @mariosakka/newsprinter build`.
5. Legacy `.doc` is unsupported: re-save as `.docx`.
