# Using broadsheet in frameworks

Install `broadsheet`, then import the stylesheet once:

```js
import "broadsheet/style.css";
```

An `edition` is the object described in [edition-model.md](edition-model.md).

## Plain HTML

```html
<link rel="stylesheet" href="node_modules/broadsheet/src/style.css">
<script type="module">import "broadsheet/element";</script>
<bs-edition src="edition.json"></bs-edition>
```

Or set the property: `document.querySelector("bs-edition").edition = edition;`

## React

```jsx
import { Broadsheet } from "broadsheet/react";
import "broadsheet/style.css";

export default () => <Broadsheet edition={edition} />;
```

## Vue

```vue
<script setup>
import { Broadsheet } from "broadsheet/vue";
import "broadsheet/style.css";
</script>
<template><Broadsheet :edition="edition" /></template>
```

## Angular

There is no native Angular package. Use the custom element.

```ts
import "broadsheet/element";
import { CUSTOM_ELEMENTS_SCHEMA, Component } from "@angular/core";

@Component({
  selector: "app-paper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<bs-edition [edition]="edition"></bs-edition>`,
})
export class PaperComponent { edition = { /* ... */ }; }
```

Add `"broadsheet/src/style.css"` to the `styles` array in `angular.json`.

## Svelte

```svelte
<script>
  import "broadsheet/element";
  import "broadsheet/style.css";
  export let edition;
</script>
<bs-edition {edition}></bs-edition>
```

Svelte sets `edition` as a property on custom elements when one exists.

## Notes

- `<bs-edition>` uses light DOM, so the global stylesheet applies.
- `src` is fetched on connect (and when it changes); a failure fires an `error` event.
- Text is escaped; the element never runs scripts from the edition.
