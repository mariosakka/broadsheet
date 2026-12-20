# newsprinter

[![npm](https://img.shields.io/npm/v/@mariosakka/newsprinter.svg)](https://www.npmjs.com/package/@mariosakka/newsprinter)
[![CI](https://github.com/mariosakka/newsprinter/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/newsprinter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/mariosakka/newsprinter/blob/main/LICENSE)

**Newspaper-style layouts for the web and print.** Turn web pages, PDFs and Word documents into readable newspaper editions, or build one from scratch from plain JSON. Output is clean HTML and print-ready PDF, with first-class React, Vue and web-component wrappers.

![A newspaper edition turning its pages with a sweep of light](https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-turn.gif)

- **Convert** a URL, saved page, PDF or `.docx` into an edition, or combine several sources into one front page.
- **Build** editions from JSON with reusable blocks: masthead, lead story, decks, bylines, drop caps, pull quotes, figures, sidebars.
- **Deterministic:** the same input always produces byte-identical output. No clock, network or randomness in the renderer, so results diff cleanly and snapshot-test well.
- **Readable by design:** CSS columns, hairline rules, a clear type hierarchy, responsive down to one column, A3 print layout.
- **Paginated:** six page transitions (turn, fade, fold, flip, slide, press) with changing light, no JavaScript. Optional paper sounds.
- **Themeable:** override a handful of `--np-*` CSS variables. No JavaScript runs in the browser.
- **Typed:** TypeScript declarations for every entry point.
- **Agent-friendly:** ships [skills](https://github.com/mariosakka/newsprinter/tree/main/packages/cli/skills) so AI agents can drive the tools.

## Install

Pick the package for where your code runs:

| Package | Use it for | Weight |
|---|---|---|
| [`@mariosakka/newsprinter`](https://www.npmjs.com/package/@mariosakka/newsprinter) | the CLI and converters (web page, PDF, Word to edition) on Node | pulls in jsdom, mammoth, pdfjs |
| [`@mariosakka/newsprinter-core`](https://www.npmjs.com/package/@mariosakka/newsprinter-core) | rendering, pagination, `<np-edition>` and the CSS in a browser or bundler (Vite, webpack, Angular) | no dependencies |
| [`@mariosakka/newsprinter-react`](https://www.npmjs.com/package/@mariosakka/newsprinter-react) | React components | core + React |
| [`@mariosakka/newsprinter-vue`](https://www.npmjs.com/package/@mariosakka/newsprinter-vue) | Vue 3 components | core + Vue |

```sh
npm install @mariosakka/newsprinter                       # Node: CLI, converters, everything in core
npm install @mariosakka/newsprinter-core      # front end: render and paginate, nothing heavy
# optional, for PDF output and JavaScript-rendered pages
npm install playwright && npx playwright install chromium
```

All packages are released together with the same version.

Requires Node 22.22+ or 24.15+ (Node 20 is end-of-life).

## Quick start

```sh
# build from JSON
npx @mariosakka/newsprinter build examples/edition.json -o paper.html

# convert existing content
npx @mariosakka/newsprinter convert https://example.com/some-article -o paper.html
npx @mariosakka/newsprinter convert report.docx -o paper.html
npx @mariosakka/newsprinter convert report.pdf -o paper.pdf

# one front page from several sources
npx @mariosakka/newsprinter convert story1.html story2.pdf notes.docx --name "The Weekly" -o front.html
```

Useful flags: `--render` loads URLs in a browser first (single-page apps), `--fonts` adds Playfair Display, Source Serif 4 and Libre Franklin from Google Fonts (off by default so builds need no network).

## Use it in code

```js
import { render } from "@mariosakka/newsprinter";
import { fromHtml, fromPdf } from "@mariosakka/newsprinter/convert";
import { fromDocx } from "@mariosakka/newsprinter/docx";
import { compose } from "@mariosakka/newsprinter/compose";

const html = render(edition); // pure function: edition in, HTML out
```

The data shape is documented in [docs/edition-model.md](https://github.com/mariosakka/newsprinter/blob/main/docs/edition-model.md).

### Frameworks

```jsx
import { Newsprinter } from "@mariosakka/newsprinter-react"; // or "@mariosakka/newsprinter-vue"
import "@mariosakka/newsprinter-core/style.css";

<Newsprinter edition={edition} />
```

```html
<!-- any framework, including Angular and Svelte -->
<script type="module">import "@mariosakka/newsprinter-core/element";</script>
<np-edition id="paper"></np-edition>
```

More examples in [docs/frameworks.md](https://github.com/mariosakka/newsprinter/blob/main/docs/frameworks.md).

## Examples

Every example below is runnable from [examples/](https://github.com/mariosakka/newsprinter/tree/main/examples); the pictures are generated from the same code.

### Build an edition from JSON

```js
import { readFileSync, writeFileSync } from "node:fs";
import { render } from "@mariosakka/newsprinter";

const edition = JSON.parse(readFileSync("examples/edition.json", "utf8"));
writeFileSync("paper.html", render(edition));
```

<img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/build.png" alt="An edition built from JSON" width="720">

### Convert a web page

```js
import { fromHtml } from "@mariosakka/newsprinter/convert";

const page = fromHtml(readFileSync("examples/article.html", "utf8"), "https://railnotes.example/night-train");
writeFileSync("page.html", render(page));
```

| Before: the web page | After: `newsprinter convert` |
|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/article-before.png" alt="A blog article with navigation and ads" width="420"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/article-after.png" alt="The same article as a newspaper page" width="420"> |

### Convert a Word document

```js
import { fromDocx } from "@mariosakka/newsprinter/docx";

const doc = await fromDocx(readFileSync("examples/report.docx"));
writeFileSync("report.html", render(doc));
```

<img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/docx.png" alt="A Word report as a newspaper page" width="720">

### Combine sources into one front page

```js
import { compose } from "@mariosakka/newsprinter/compose";

const front = compose([page, doc, edition], { name: "The Weekly", tagline: "Everything we read this week" });
writeFileSync("front.html", render(front));
```

<img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/front-page.png" alt="A front page combining a web page, a document and an edition" width="720">

### Theme it with CSS variables

```js
const night = render(edition).replace("</head>",
  "<style>:root{--np-paper:#14171c;--np-ink:#ece7da;--np-rule:#ece7da}</style></head>");
```

<img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/night.png" alt="A dark themed edition" width="720">

### Use the web component

```html
<script type="module">import "@mariosakka/newsprinter-core/element";</script>
<np-edition src="edition.json"></np-edition>
```

<img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/web-component.png" alt="The web component" width="720">

### Paginate with newspaper transitions

```js
import { renderPaged } from "@mariosakka/newsprinter/paginate";

writeFileSync("paged.html", renderPaged(edition, { perPage: 2, transition: "fold" })); // turn, fade, fold, flip, slide or press
```

```sh
npx @mariosakka/newsprinter build edition.json -o paged.html --paginate 2 --transition fold
```

One sheet per page, linked with `#np-p1`, `#np-p2`, and so on. There is no JavaScript: navigation uses links and `:target`, so pages can be bookmarked. Each page change plays a CSS transition with a sweep of light, and the lighting drifts from warm morning light to cool evening light across the pages. It honors `prefers-reduced-motion`, and prints one sheet per page.

| `turn` | `fade` | `fold` |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-turn.gif" alt="turn transition" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-fade.gif" alt="fade transition" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-fold.gif" alt="fold transition" width="280"> |

| `flip` | `slide` | `press` |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-flip.gif" alt="flip transition" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-slide.gif" alt="slide transition" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-press.gif" alt="press transition" width="280"> |

Paged editions are checked in Chromium, Firefox and WebKit (`node scripts/make-browser-shots.mjs`). Page 2 in each:

| Chromium | Firefox | WebKit |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/browser-chromium.png" alt="Page 2 in chromium" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/browser-firefox.png" alt="Page 2 in firefox" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/browser-webkit.png" alt="Page 2 in webkit" width="280"> |

#### Paper sounds

Add `sound: true` (CLI: `--sound`) and the page gets a "Sound off" button. Once a reader turns it on, each page change plays a synthesized sound that matches the transition: a rustle for `turn`, a crinkle for `fold`, a dull thump for `press`, and so on. Sounds are generated in the browser with the Web Audio API, so there are no audio files and no network requests, and the same transition always sounds the same. Sound is off by default, the output then contains no script, and it stays silent under `prefers-reduced-motion`. Browsers without Web Audio hide the button.

```js
renderPaged(edition, { transition: "fold", sound: true });
```

### Phone and print

The same edition adapts: one column on a phone, an A3 layout when printed.

| Mobile (one column) | A3 print layout |
|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/mobile.png" alt="The same edition on a phone" height="480"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/print-a3.png" alt="The print layout" height="480"> |

Regenerate the pictures with `node examples/api.mjs && node scripts/make-screenshots.mjs`, and the GIFs with `node scripts/make-gifs.mjs`. The GIF frames are seeked, not timed, so they come out the same every run.

### Files

| File | Shows |
|---|---|
| [examples/edition.json](https://github.com/mariosakka/newsprinter/blob/main/examples/edition.json) | the edition data model, ready for `newsprinter build` |
| [examples/api.mjs](https://github.com/mariosakka/newsprinter/blob/main/examples/api.mjs) | all of the code samples above in one runnable script |
| [examples/article.html](https://github.com/mariosakka/newsprinter/blob/main/examples/article.html) | a sample web page to convert |
| [examples/report.docx](https://github.com/mariosakka/newsprinter/blob/main/examples/report.docx), `report.pdf` (generated, not committed) | sample documents to convert |
| [examples/web-component.html](https://github.com/mariosakka/newsprinter/blob/main/examples/web-component.html) | the `<np-edition>` element with no framework |

## Theming

```css
:root {
  --np-paper: #fbf8f1;
  --np-ink: #111;
  --np-cols: 4;
  --np-serif: "Source Serif 4", Georgia, serif;
}
```

The full variable list is at the top of [style.css](https://github.com/mariosakka/newsprinter/blob/main/packages/core/src/style.css).

## For AI agents

| Skill | Use it to |
|---|---|
| [newsprinter](https://github.com/mariosakka/newsprinter/blob/main/packages/cli/skills/newsprinter/SKILL.md) | build and convert editions with the CLI |
| [newsprinter-pdf](https://github.com/mariosakka/newsprinter/blob/main/packages/cli/skills/newsprinter-pdf/SKILL.md) | turn PDFs into newspaper pages |
| [newsprinter-docx](https://github.com/mariosakka/newsprinter/blob/main/packages/cli/skills/newsprinter-docx/SKILL.md) | turn Word documents into newspaper pages |
| [newsprinter-website](https://github.com/mariosakka/newsprinter/blob/main/packages/cli/skills/newsprinter-website/SKILL.md) | restyle websites and combine pages |
| [newsprinter-app-ui](https://github.com/mariosakka/newsprinter/blob/main/packages/cli/skills/newsprinter-app-ui/SKILL.md) | present app interfaces as newspaper content |

## Status

Early (0.x). Conversion is heuristic: PDF paragraph and column detection work best on text PDFs, web conversion keeps the main article, and `.doc` files must be re-saved as `.docx`. See the [changelog](https://github.com/mariosakka/newsprinter/blob/main/CHANGELOG.md) for what changed.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](https://github.com/mariosakka/newsprinter/blob/main/CONTRIBUTING.md) and [AGENTS.md](https://github.com/mariosakka/newsprinter/blob/main/AGENTS.md); run `npm run verify` before pushing. Security reports: [SECURITY.md](https://github.com/mariosakka/newsprinter/blob/main/SECURITY.md).

## Acknowledgements

Built on [Mozilla Readability](https://github.com/mozilla/readability), [pdf.js](https://github.com/mozilla/pdf.js), [mammoth](https://github.com/mwilliamson/mammoth.js) and [Playwright](https://playwright.dev).

## License

[MIT](https://github.com/mariosakka/newsprinter/blob/main/LICENSE)
