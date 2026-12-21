# @mariosakka/newsprinter-core

Browser-safe core of [newsprinter](https://github.com/mariosakka/newsprinter): turn structured data into a deterministic, newspaper-style edition. No dependencies, no Node-only imports, so it bundles with Vite, webpack, Angular and friends.

## Install

```sh
npm i @mariosakka/newsprinter-core
```

## Quick start

```js
import { render } from "@mariosakka/newsprinter-core";
import { renderPaged } from "@mariosakka/newsprinter-core/paginate";

const html = render({
  masthead: { name: "The Daily Example" },
  lead: { headline: "Hello, print", body: ["Same input, same output."] },
});
const paged = renderPaged(edition, { perPage: 3, transition: "turn" });
```

Also exports `compose`, the `<np-edition>` web component (`/element`, works in Angular with `CUSTOM_ELEMENTS_SCHEMA`) and the stylesheets (`/style.css`, `/paginate.css`).

Converting web pages, PDFs and Word files, and the CLI, live in the [`@mariosakka/newsprinter`](https://www.npmjs.com/package/@mariosakka/newsprinter) package. React, Vue and Angular components: `@mariosakka/newsprinter-react`, `@mariosakka/newsprinter-vue`, `@mariosakka/newsprinter-angular`.

Full docs: https://github.com/mariosakka/newsprinter.

## Contributing

Issues and pull requests are welcome: see [CONTRIBUTING](https://github.com/mariosakka/newsprinter/blob/main/CONTRIBUTING.md).

## License

MIT
