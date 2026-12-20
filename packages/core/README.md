# @mariosakka/newsprinter-core

Browser-safe core of [newsprinter](https://github.com/mariosakka/newsprinter): turn structured data into a deterministic, newspaper-style edition. No dependencies, no Node-only imports, so it bundles with Vite, webpack, Angular and friends.

```sh
npm i @mariosakka/newsprinter-core
```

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

Converting web pages, PDFs and Word files, and the CLI, live in the [`@mariosakka/newsprinter`](https://www.npmjs.com/package/@mariosakka/newsprinter) package. React and Vue components: `@mariosakka/newsprinter-react`, `@mariosakka/newsprinter-vue`.

Full docs: https://github.com/mariosakka/newsprinter. MIT.
