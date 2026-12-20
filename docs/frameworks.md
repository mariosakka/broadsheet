# Using broadsheet in frameworks

Install `broadsheet`, then import the stylesheet once:

```js
import "@mariosakka/broadsheet/style.css";
```

An `edition` is the object described in [edition-model.md](edition-model.md).

## Plain HTML

```html
<link rel="stylesheet" href="node_modules/broadsheet/src/style.css">
<script type="module" src="node_modules/broadsheet/src/element.js"></script>
<bs-edition src="edition.json"></bs-edition>
```

A bare `import "@mariosakka/broadsheet/element"` needs a bundler or import map; the script tag above does not. Or set the property: `document.querySelector("bs-edition").edition = edition;`

## React

```jsx
import { Broadsheet } from "@mariosakka/broadsheet/react";
import "@mariosakka/broadsheet/style.css";

export default () => <Broadsheet edition={edition} />;
```

## Vue

```vue
<script setup>
import { Broadsheet } from "@mariosakka/broadsheet/vue";
import "@mariosakka/broadsheet/style.css";
</script>
<template><Broadsheet :edition="edition" /></template>
```

## Angular

There is no native Angular package. Use the custom element.

```ts
import "@mariosakka/broadsheet/element";
import { CUSTOM_ELEMENTS_SCHEMA, Component } from "@angular/core";

@Component({
  selector: "app-root",
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<bs-edition [edition]="edition"></bs-edition>`,
})
export class App { edition = { /* ... */ }; }
```

The snippet above is for Angular 19 and later, where components are standalone by default. Tested with Angular 22.3 only; older versions are untested.

For Angular 17-18 add `standalone: true` to the `@Component` decorator. For module-based apps (any version) declare the component in an `NgModule` and put `CUSTOM_ELEMENTS_SCHEMA` in that module's `schemas` array instead.

Add `"@mariosakka/broadsheet/style.css"` to the `styles` array in `angular.json` (or `@import "@mariosakka/broadsheet/style.css";` in `src/styles.css`). `"@mariosakka/broadsheet/src/style.css"` fails to resolve.

## Svelte

```svelte
<script>
  import "@mariosakka/broadsheet/element";
  import "@mariosakka/broadsheet/style.css";
  let { edition } = $props();
</script>
<bs-edition {edition}></bs-edition>
```

Svelte sets `edition` as a property on custom elements when one exists. Svelte 4 / legacy mode: use `export let edition;` instead of `$props()`.

## Verified

Production builds loaded in headless Chrome, masthead text found in the DOM: Angular 22.3 (`ng build`, esbuild), Svelte 5.62 + Vite 8.4 (both `$props()` and `export let`), React 18.3.1 and 19.3.1 (`@mariosakka/broadsheet/react`, Vite 8.4), plain HTML. Vue was not retested here.

## Notes

- `<bs-edition>` uses light DOM, so the global stylesheet applies.
- `src` is fetched on connect (and when it changes); a failure fires an `error` event.
- Text is escaped; the element never runs scripts from the edition.
