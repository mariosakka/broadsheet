# @mariosakka/newsprinter-react

[![npm](https://img.shields.io/npm/v/@mariosakka/newsprinter-react.svg)](https://www.npmjs.com/package/@mariosakka/newsprinter-react)
[![CI](https://github.com/mariosakka/newsprinter/actions/workflows/ci.yml/badge.svg)](https://github.com/mariosakka/newsprinter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/mariosakka/newsprinter/blob/main/LICENSE)

**newsprinter for React.** Turn an edition (masthead, lead story, articles, sidebar) into a newspaper front page: columns, hairline rules, drop caps and pull quotes. Requires React 18 or 19.

![A newsprinter front page](https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/front-page.png)

- **Deterministic:** the same edition always renders the same markup. No clock, network or randomness.
- **Safe:** every text field is escaped before it reaches the page.
- **Light:** no dependencies beyond [`@mariosakka/newsprinter-core`](https://www.npmjs.com/package/@mariosakka/newsprinter-core) and React.
- **Themeable:** override a few `--np-*` CSS variables; no JavaScript runs in the browser.
- **Typed:** TypeScript declarations for every export.
- **Same output everywhere:** matches `render()` from core, so server and client agree.

## Install

```sh
npm install @mariosakka/newsprinter-react @mariosakka/newsprinter-core
```

## Quick start

```tsx
import { Newsprinter } from "@mariosakka/newsprinter-react";
import "@mariosakka/newsprinter-core/style.css";

const edition = {
  masthead: { name: "The Daily Sprout", tagline: "All the news that fits", date: "21 December 2026" },
  lead: {
    headline: "Local library reopens after ten years",
    deck: "Shelves are full again, and so is the reading room.",
    byline: "By Ada Quill",
    body: ["The doors opened at nine.", "By noon the queue reached the corner."],
  },
  articles: [{ headline: "Tram line extended", body: ["Two new stops open on Monday."] }],
  sidebar: { title: "In brief", items: ["Market day moves to Friday", "Bridge closed until spring"] },
};

export const FrontPage = () => <Newsprinter edition={edition} />;
```

Import the stylesheet once, as above. An edition needs `masthead.name` and `lead.headline`; anything else is optional. The full shape is in the [edition model](https://github.com/mariosakka/newsprinter/blob/main/docs/edition-model.md).

## Props

| Prop | Type | Required | What it does |
| --- | --- | --- | --- |
| `edition` | `Edition` | yes | The whole front page, on `Newsprinter` |

Throws `edition needs masthead.name and lead.headline` when those are missing.

## Building blocks

`Masthead`, `Article`, `Sidebar` render one part each, for layouts of your own. Wrap them in `np-page` and `np-paper` to get the paper look.

```tsx
import type { Edition } from "@mariosakka/newsprinter-core";
import { Masthead, Article, Sidebar } from "@mariosakka/newsprinter-react";

export const Custom = ({ edition }: { edition: Edition }) => (
  <div className="np-page">
    <div className="np-paper">
      <Masthead masthead={edition.masthead} />
      <Article article={edition.lead} lead />
      {edition.sidebar && <Sidebar sidebar={edition.sidebar} />}
    </div>
  </div>
);
```

## Pages and transitions

For paged editions with turn, fold, flip, slide, fade and press transitions, use `renderPaged` from core, or the CLI with `--paginate`. See the [main README](https://github.com/mariosakka/newsprinter#readme).

![Page turn animation](https://raw.githubusercontent.com/mariosakka/newsprinter/main/docs/images/paged-turn.gif)

## Documentation

- [Main README and gallery](https://github.com/mariosakka/newsprinter#readme)
- [Edition model](https://github.com/mariosakka/newsprinter/blob/main/docs/edition-model.md)
- [Framework guide](https://github.com/mariosakka/newsprinter/blob/main/docs/frameworks.md)

## Other packages

| Package | Use it for |
| --- | --- |
| [`@mariosakka/newsprinter`](https://www.npmjs.com/package/@mariosakka/newsprinter) | CLI and converters (web page, PDF, Word) on Node |
| [`@mariosakka/newsprinter-core`](https://www.npmjs.com/package/@mariosakka/newsprinter-core) | rendering, pagination and CSS with no dependencies |
| [`@mariosakka/newsprinter-react`](https://www.npmjs.com/package/@mariosakka/newsprinter-react) | React |
| [`@mariosakka/newsprinter-vue`](https://www.npmjs.com/package/@mariosakka/newsprinter-vue) | Vue 3 |
| [`@mariosakka/newsprinter-angular`](https://www.npmjs.com/package/@mariosakka/newsprinter-angular) | Angular |

## Contributing

Issues and pull requests are welcome: see [CONTRIBUTING](https://github.com/mariosakka/newsprinter/blob/main/CONTRIBUTING.md).

## License

MIT
