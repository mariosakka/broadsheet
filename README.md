# broadsheet

[![CI](https://github.com/mariosakka/broadsheet/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/broadsheet/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Newspaper-style layouts for the web and print.** Turn web pages, PDFs and Word documents into readable broadsheet editions, or build one from scratch from plain JSON. Output is clean HTML and print-ready PDF, with first-class React, Vue and web-component wrappers.

- **Convert** a URL, saved page, PDF or `.docx` into an edition, or combine several sources into one front page.
- **Build** editions from JSON with reusable blocks: masthead, lead story, decks, bylines, drop caps, pull quotes, figures, sidebars.
- **Deterministic:** the same input always produces byte-identical output. No clock, network or randomness in the renderer, so results diff cleanly and snapshot-test well.
- **Readable by design:** CSS columns, hairline rules, a clear type hierarchy, responsive down to one column, A3 print layout.
- **Themeable:** override a handful of `--bs-*` CSS variables. No JavaScript runs in the browser.
- **Typed:** TypeScript declarations for every entry point.
- **Agent-friendly:** ships [skills](skills) so AI agents can drive the tools.

## Install

```sh
npm install @mariosakka/broadsheet
# optional, for PDF output and JavaScript-rendered pages
npm install playwright && npx playwright install chromium
```

Requires Node 22.22+ or 24.15+ (Node 20 is end-of-life).

## Quick start

```sh
# build from JSON
npx @mariosakka/broadsheet build examples/edition.json -o paper.html

# convert existing content
npx @mariosakka/broadsheet convert https://example.com/some-article -o paper.html
npx @mariosakka/broadsheet convert report.docx -o paper.html
npx @mariosakka/broadsheet convert report.pdf -o paper.pdf

# one front page from several sources
npx @mariosakka/broadsheet convert story1.html story2.pdf notes.docx --name "The Weekly" -o front.html
```

Useful flags: `--render` loads URLs in a browser first (single-page apps), `--fonts` adds Playfair Display, Source Serif 4 and Libre Franklin from Google Fonts (off by default so builds need no network).

## Use it in code

```js
import { render } from "@mariosakka/broadsheet";
import { fromHtml, fromPdf } from "@mariosakka/broadsheet/convert";
import { fromDocx } from "@mariosakka/broadsheet/docx";
import { compose } from "@mariosakka/broadsheet/compose";

const html = render(edition); // pure function: edition in, HTML out
```

The data shape is documented in [docs/edition-model.md](docs/edition-model.md).

### Frameworks

```jsx
import { Broadsheet } from "@mariosakka/broadsheet/react"; // or "@mariosakka/broadsheet/vue"
import "@mariosakka/broadsheet/style.css";

<Broadsheet edition={edition} />
```

```html
<!-- any framework, including Angular and Svelte -->
<script type="module">import "@mariosakka/broadsheet/element";</script>
<bs-edition id="paper"></bs-edition>
```

More examples in [docs/frameworks.md](docs/frameworks.md).

## Gallery

| Before: a web page | After: `broadsheet convert` |
|---|---|
| ![A blog article with navigation and ads](docs/images/article-before.png) | ![The same article as a newspaper page](docs/images/article-after.png) |

| Built from JSON | Mobile (one column) |
|---|---|
| ![An edition built from JSON](docs/images/build.png) | ![The same edition on a phone](docs/images/mobile.png) |

| Word document | Several sources, one front page |
|---|---|
| ![A Word report as a newspaper page](docs/images/docx.png) | ![A front page combining a web page, a document and an edition](docs/images/front-page.png) |

| Themed with CSS variables | A3 print layout | `<bs-edition>` element |
|---|---|---|
| ![A dark themed edition](docs/images/night.png) | ![The print layout](docs/images/print-a3.png) | ![The web component](docs/images/web-component.png) |

Every image is generated from the runnable code in [examples/](examples) by `node examples/api.mjs && node scripts/make-screenshots.mjs`.

### Examples

| File | Shows |
|---|---|
| [examples/edition.json](examples/edition.json) | the edition data model, ready for `broadsheet build` |
| [examples/api.mjs](examples/api.mjs) | build, convert a page, convert a `.docx`, compose a front page, theme it |
| [examples/article.html](examples/article.html) | a sample web page to convert |
| [examples/report.docx](examples/report.docx), [report.pdf](examples/report.pdf) | sample documents to convert |
| [examples/web-component.html](examples/web-component.html) | the `<bs-edition>` element with no framework |

Theming is variables only:

```js
const night = render(edition).replace("</head>",
  "<style>:root{--bs-paper:#14171c;--bs-ink:#ece7da;--bs-rule:#ece7da}</style></head>");
```

## Theming

```css
:root {
  --bs-paper: #fbf8f1;
  --bs-ink: #111;
  --bs-cols: 4;
  --bs-serif: "Source Serif 4", Georgia, serif;
}
```

The full variable list is at the top of [src/style.css](src/style.css).

## For AI agents

| Skill | Use it to |
|---|---|
| [broadsheet](skills/broadsheet/SKILL.md) | build and convert editions with the CLI |
| [broadsheet-pdf](skills/broadsheet-pdf/SKILL.md) | turn PDFs into newspaper pages |
| [broadsheet-docx](skills/broadsheet-docx/SKILL.md) | turn Word documents into newspaper pages |
| [broadsheet-website](skills/broadsheet-website/SKILL.md) | restyle websites and combine pages |
| [broadsheet-app-ui](skills/broadsheet-app-ui/SKILL.md) | present app interfaces as newspaper content |

## Status

Early (0.x). Conversion is heuristic: PDF paragraph and column detection work best on text PDFs, web conversion keeps the main article, and `.doc` files must be re-saved as `.docx`. See the [changelog](CHANGELOG.md) for what changed.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md); run `npm run verify` before pushing. Security reports: [SECURITY.md](SECURITY.md).

## Acknowledgements

Built on [Mozilla Readability](https://github.com/mozilla/readability), [pdf.js](https://github.com/mozilla/pdf.js), [mammoth](https://github.com/mwilliamson/mammoth.js) and [Playwright](https://playwright.dev).

## License

[MIT](LICENSE)
