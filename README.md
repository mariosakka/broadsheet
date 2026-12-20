# broadsheet

Deterministic newspaper-style sites and PDFs. Two jobs:

1. **Convert** a web page, PDF or Word document into a newspaper edition.
2. **Build** an edition from scratch from plain JSON.

Output is plain HTML + one CSS file (CSS columns, drop caps, rules, A3 print layout), so it works in any stack (React, Vue, Angular, static sites). The same input always produces byte-identical output.

```sh
npm i broadsheet
npx broadsheet build examples/edition.json -o paper.html
npx broadsheet convert https://example.com/some-article -o paper.html
npx broadsheet convert report.docx -o paper.html
npx broadsheet convert report.pdf -o paper.pdf     # PDF output needs: npm i playwright
```

```js
import { render, blocks } from "broadsheet";
import { fromHtml, fromPdf } from "broadsheet/convert"; // see src/convert.js
const html = render(edition);                      // pure function
```

Frameworks: `broadsheet/react`, `broadsheet/vue`, and a `<bs-edition>` custom element (`broadsheet/element`) for Angular, Svelte and plain HTML. See [docs/frameworks.md](docs/frameworks.md).

Data shape: [docs/edition-model.md](docs/edition-model.md). Restyle by overriding the `--bs-*` variables in `src/style.css`. Agent skills in [skills/](skills): `broadsheet`, plus `broadsheet-pdf`, `-docx`, `-website` and `-app-ui` (app interfaces are composed by the agent; there is no automatic converter).

## Limits

- Multi-column source PDFs are read as one column; paragraph detection is heuristic.
- Web conversion keeps the main article only (Mozilla Readability), not the whole site UI.
- Angular has no native package: use the custom element. The Angular and Svelte snippets are untested in a real app.
- `.docx` only (not `.doc`); tables, footnotes and h3+ headings are flattened; one lead image.

## Prior art

No existing tool converts arbitrary pages or PDFs into newspaper layouts. Building blocks used: [Mozilla Readability](https://github.com/mozilla/readability), [pdf.js](https://github.com/mozilla/pdf.js).

MIT licensed. See [CONTRIBUTING.md](CONTRIBUTING.md).
