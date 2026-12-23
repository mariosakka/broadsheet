# newsprinter

[![npm](https://img.shields.io/npm/v/@mariosakka/newsprinter.svg)](https://www.npmjs.com/package/@mariosakka/newsprinter)
[![CI](https://github.com/mariosakka/newsprinter/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/newsprinter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/mariosakka/newsprinter/blob/main/LICENSE)
[![Website](https://img.shields.io/badge/website-live%20demo-7a1f1f.svg)](https://mariosakka.github.io/newsprinter/)

**Newspaper-style layouts for the web and print.** Turn web pages, PDFs and Word documents into readable newspaper editions, or build one from scratch from plain JSON. Output is clean HTML and print-ready PDF, with first-class React, Vue and web-component wrappers.

![A newspaper edition turning its pages with a sweep of light](https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-turn.gif)

- **Convert** a URL, saved page, PDF or `.docx` into an edition, or combine several sources into one front page.
- **Build** editions from JSON with reusable blocks: masthead, lead story, decks, bylines, drop caps, pull quotes, figures, sidebars.
- **Deterministic:** the same input always produces byte-identical output. No clock, network or randomness in the renderer, so results diff cleanly and snapshot-test well.
- **Readable by design:** CSS columns, hairline rules, a clear type hierarchy, responsive down to one column, A3 print layout.
- **Paginated:** six realistic page transitions (turn, fade, fold, flip, slide, press) where the old sheet visibly turns away, with changing light and no JavaScript.
- **Themeable:** override a handful of `--np-*` CSS variables. No JavaScript runs in the browser.
- **Typed:** TypeScript declarations for every entry point.
- **Agent-friendly:** ships [skills](https://github.com/mariosakka/newsprinter/tree/main/packages/cli/skills) so AI agents can drive the tools.

**[Live demo and gallery](https://mariosakka.github.io/newsprinter/)**: try the page transitions and the vintage look in your browser.

## Install

Pick the package for where your code runs:

| Package | Use it for | Weight |
|---|---|---|
| [`@mariosakka/newsprinter`](https://www.npmjs.com/package/@mariosakka/newsprinter) | the CLI and converters (web page, PDF, Word to edition) on Node | pulls in jsdom, mammoth, pdfjs |
| [`@mariosakka/newsprinter-core`](https://www.npmjs.com/package/@mariosakka/newsprinter-core) | rendering, pagination, `<np-edition>` and the CSS in a browser or bundler (Vite, webpack, Angular) | no dependencies |
| [`@mariosakka/newsprinter-react`](https://www.npmjs.com/package/@mariosakka/newsprinter-react) | React components | core + React |
| [`@mariosakka/newsprinter-vue`](https://www.npmjs.com/package/@mariosakka/newsprinter-vue) | Vue 3 components | core + Vue |
| [`@mariosakka/newsprinter-angular`](https://www.npmjs.com/package/@mariosakka/newsprinter-angular) | Angular standalone components | core + Angular |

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

Paged editions are checked in Chromium, Firefox and WebKit (`node scripts/make-browser-shots.ts`). Page 2 in each:

| Chromium | Firefox | WebKit |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/browser-chromium.png" alt="Page 2 in chromium" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/browser-firefox.png" alt="Page 2 in firefox" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/browser-webkit.png" alt="Page 2 in webkit" width="280"> |

Sheets look like real paper by default: newsprint grain, a soft edge, a shadow that deepens as a sheet lifts, and the horizontal crease of a folded broadsheet, laid on a desk. The sheet you leave stays on screen while it turns, folds or slides away, and the next one waits underneath. Pass `realistic: false` (CLI: `--flat`) for the plain look.

### Customize the look

No options means the classic look. Pass `look` to `render()` or `renderPaged()` (every field is optional):

```js
import { render } from "@mariosakka/newsprinter-core";

writeFileSync("vintage.html", render(edition, { look: { preset: "vintage", stains: 3 } }));
writeFileSync("a4.html", render(edition, { look: { shape: "a4", art: "modern" } })); // single options work without a preset
```

```sh
npx @mariosakka/newsprinter build edition.json -o vintage.html --preset vintage --stains 3 --seed morning
npx @mariosakka/newsprinter build edition.json -o a4.html --shape a4 --art modern
```

Presets are starting points; any other option overrides them. The output stays deterministic: stains come from a seeded generator, so the same options give the same bytes.

| Preset | Shape | Art | Wear | Stains | Texture | Tear |
|---|---|---|---|---|---|---|
| `classic` (default) | broadsheet | letterpress | none | none | none | none |
| `broadsheet` | broadsheet | letterpress | light | none | none | none |
| `tabloid` | tabloid | newsprint | light | none | fibre | none |
| `vintage` | broadsheet | sepia | heavy | 2 | grain | none |
| `modern` | a4 | modern | none | none | none | none |
| `archive` | broadsheet | sepia | heavy | 3 | fibre | ripped |

| Option | Values | CLI flag |
|---|---|---|
| `preset` | `classic`, `broadsheet`, `tabloid`, `vintage`, `modern`, `archive` | `--preset` |
| `shape` | `broadsheet`, `tabloid`, `berliner`, `a4`, or `{ width, height }` in mm (100 to 1000) | `--shape` (a name or `200x300mm`) |
| `art` | `letterpress`, `sepia`, `newsprint`, `modern`, `halftone`, `blueprint`, `midnight`, `riso` | `--art` |
| `wear` | `none`, `light`, `heavy` | `--wear` |
| `texture` | `none`, `grain`, `fibre`, `linen`, `crumpled` | `--texture` |
| `tear` | `none`, `edge` (ragged edge), `corner` (corner ripped off), `ripped` (edge, corner and a hole where a piece is missing); seeded by `seed` | `--tear`, `--seed` |
| `stains` | `true` (one), a count (1 to 8), or `{ count, seed, color }`; color is `coffee`, `tea`, `wine`, `ink` or `#rrggbb` | `--stains <count>`, `--stain-color`, `--seed` |
| `duration` (`renderPaged` only) | page transition length in ms, 200 to 4000 (default 900) | `--duration` (with `--paginate`) |
| `easing` (`renderPaged` only) | `natural`, `linear`, `snappy`, `soft` | `--easing` (with `--paginate`) |

The shape sets the page width, the number of columns and the print page size. Art sets the paper and ink colors, the headline face and how pictures are printed (sepia, grayscale or high-contrast grayscale). Unknown values throw an error that lists the allowed ones. More in [docs/look.md](https://github.com/mariosakka/newsprinter/blob/main/docs/look.md).

| Vintage, coffee stains | Tabloid | Modern, A4 |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-vintage.png" alt="Vintage preset with coffee stains" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-tabloid.png" alt="Tabloid preset" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-modern.png" alt="Modern preset on A4" width="280"> |

| Archive, ripped | Blueprint | Riso |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-archive.png" alt="Archive preset: ripped page with a missing piece" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-blueprint.png" alt="Blueprint art with linen texture" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-riso.png" alt="Riso art with fibre texture" width="280"> |

| Sepia | Halftone | Heavy wear |
|---|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-sepia.png" alt="Sepia art" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-halftone.png" alt="Halftone art" width="280"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/look-heavy.png" alt="Heavy wear" width="280"> |

Regenerate the pictures with `node examples/api.mjs && node scripts/make-screenshots.ts`.

### Phone and print

The same edition adapts: one column on a phone, an A3 layout when printed.

| Mobile (one column) | A3 print layout |
|---|---|
| <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/mobile.png" alt="The same edition on a phone" height="480"> | <img src="https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/print-a3.png" alt="The print layout" height="480"> |

Regenerate the pictures with `node examples/api.mjs && node scripts/make-screenshots.ts`, and the GIFs with `node scripts/make-gifs.ts`. The GIF frames are seeked, not timed, so they come out the same every run.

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
