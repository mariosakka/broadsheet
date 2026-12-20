# newsprinter

[![npm](https://img.shields.io/npm/v/newsprinter.svg)](https://www.npmjs.com/package/newsprinter)
[![CI](https://github.com/mariosakka/newsprinter/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/newsprinter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Newspaper-style layouts for the web and print.** Turn web pages, PDFs and Word documents into readable newspaper editions, or build one from scratch from plain JSON. Output is clean HTML and print-ready PDF, with first-class React, Vue and web-component wrappers.

- **Convert** a URL, saved page, PDF or `.docx` into an edition, or combine several sources into one front page.
- **Build** editions from JSON with reusable blocks: masthead, lead story, decks, bylines, drop caps, pull quotes, figures, sidebars.
- **Deterministic:** the same input always produces byte-identical output. No clock, network or randomness in the renderer, so results diff cleanly and snapshot-test well.
- **Readable by design:** CSS columns, hairline rules, a clear type hierarchy, responsive down to one column, A3 print layout.
- **Themeable:** override a handful of `--np-*` CSS variables. No JavaScript runs in the browser.
- **Typed:** TypeScript declarations for every entry point.
- **Agent-friendly:** ships [skills](skills) so AI agents can drive the tools.

## Install

```sh
npm install newsprinter
# optional, for PDF output and JavaScript-rendered pages
npm install playwright && npx playwright install chromium
```

Requires Node 22.22+ or 24.15+ (Node 20 is end-of-life).

## Quick start

```sh
# build from JSON
npx newsprinter build examples/edition.json -o paper.html

# convert existing content
npx newsprinter convert https://example.com/some-article -o paper.html
npx newsprinter convert report.docx -o paper.html
npx newsprinter convert report.pdf -o paper.pdf

# one front page from several sources
npx newsprinter convert story1.html story2.pdf notes.docx --name "The Weekly" -o front.html
```

Useful flags: `--render` loads URLs in a browser first (single-page apps), `--fonts` adds Playfair Display, Source Serif 4 and Libre Franklin from Google Fonts (off by default so builds need no network).

## Use it in code

```js
import { render } from "newsprinter";
import { fromHtml, fromPdf } from "newsprinter/convert";
import { fromDocx } from "newsprinter/docx";
import { compose } from "newsprinter/compose";

const html = render(edition); // pure function: edition in, HTML out
```

The data shape is documented in [docs/edition-model.md](docs/edition-model.md).

### Frameworks

```jsx
import { Newsprinter } from "newsprinter/react"; // or "newsprinter/vue"
import "newsprinter/style.css";

<Newsprinter edition={edition} />
```

```html
<!-- any framework, including Angular and Svelte -->
<script type="module">import "newsprinter/element";</script>
<np-edition id="paper"></np-edition>
```

More examples in [docs/frameworks.md](docs/frameworks.md).

## Gallery

| Before: a web page | After: `newsprinter convert` |
|---|---|
| ![A blog article with navigation and ads](docs/images/article-before.png) | ![The same article as a newspaper page](docs/images/article-after.png) |

| Built from JSON | Mobile (one column) |
|---|---|
| ![An edition built from JSON](docs/images/build.png) | ![The same edition on a phone](docs/images/mobile.png) |

| Word document | Several sources, one front page |
|---|---|
| ![A Word report as a newspaper page](docs/images/docx.png) | ![A front page combining a web page, a document and an edition](docs/images/front-page.png) |

| Themed with CSS variables | A3 print layout | `<np-edition>` element |
|---|---|---|
| ![A dark themed edition](docs/images/night.png) | ![The print layout](docs/images/print-a3.png) | ![The web component](docs/images/web-component.png) |

Every image is generated from the runnable code in [examples/](examples) by `node examples/api.mjs && node scripts/make-screenshots.mjs`.

### Examples

| File | Shows |
|---|---|
| [examples/edition.json](examples/edition.json) | the edition data model, ready for `newsprinter build` |
| [examples/api.mjs](examples/api.mjs) | build, convert a page, convert a `.docx`, compose a front page, theme it |
| [examples/article.html](examples/article.html) | a sample web page to convert |
| [examples/report.docx](examples/report.docx), [report.pdf](examples/report.pdf) | sample documents to convert |
| [examples/web-component.html](examples/web-component.html) | the `<np-edition>` element with no framework |

Theming is variables only:

```js
const night = render(edition).replace("</head>",
  "<style>:root{--np-paper:#14171c;--np-ink:#ece7da;--np-rule:#ece7da}</style></head>");
```

## Theming

```css
:root {
  --np-paper: #fbf8f1;
  --np-ink: #111;
  --np-cols: 4;
  --np-serif: "Source Serif 4", Georgia, serif;
}
```

The full variable list is at the top of [src/style.css](src/style.css).

## For AI agents

| Skill | Use it to |
|---|---|
| [newsprinter](skills/newsprinter/SKILL.md) | build and convert editions with the CLI |
| [newsprinter-pdf](skills/newsprinter-pdf/SKILL.md) | turn PDFs into newspaper pages |
| [newsprinter-docx](skills/newsprinter-docx/SKILL.md) | turn Word documents into newspaper pages |
| [newsprinter-website](skills/newsprinter-website/SKILL.md) | restyle websites and combine pages |
| [newsprinter-app-ui](skills/newsprinter-app-ui/SKILL.md) | present app interfaces as newspaper content |

## Status

Early (0.x). Conversion is heuristic: PDF paragraph and column detection work best on text PDFs, web conversion keeps the main article, and `.doc` files must be re-saved as `.docx`. See the [changelog](CHANGELOG.md) for what changed.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md); run `npm run verify` before pushing. Security reports: [SECURITY.md](SECURITY.md).

## Acknowledgements

Built on [Mozilla Readability](https://github.com/mozilla/readability), [pdf.js](https://github.com/mozilla/pdf.js), [mammoth](https://github.com/mwilliamson/mammoth.js) and [Playwright](https://playwright.dev).

## License

[MIT](LICENSE)
