# Using newsprinter in frameworks

Install `newsprinter`, then import the stylesheet once:

```js
import "@mariosakka/newsprinter-core/style.css";
```

An `edition` is the object described in [edition-model.md](edition-model.md).

## Plain HTML

```html
<link rel="stylesheet" href="node_modules/newsprinter/src/style.css">
<script type="module" src="node_modules/newsprinter/src/element.js"></script>
<np-edition src="edition.json"></np-edition>
```

A bare `import "@mariosakka/newsprinter-core/element"` needs a bundler or import map; the script tag above does not. Or set the property: `document.querySelector("np-edition").edition = edition;`

## React

```jsx
import { Newsprinter } from "@mariosakka/newsprinter-react";
import "@mariosakka/newsprinter-core/style.css";

export default () => <Newsprinter edition={edition} />;
```

## Vue

```vue
<script setup>
import { Newsprinter } from "@mariosakka/newsprinter-vue";
import "@mariosakka/newsprinter-core/style.css";
</script>
<template><Newsprinter :edition="edition" /></template>
```

## Angular

```ts
import { Component } from "@angular/core";
import { Newsprinter } from "@mariosakka/newsprinter-angular";

@Component({ selector: "app-root", imports: [Newsprinter], template: `<np-newsprinter [edition]="edition" />` })
export class App { edition = { /* ... */ }; }
```

`@mariosakka/newsprinter-angular` (standalone components `Newsprinter`, `NpMasthead`, `NpArticle`, `NpSidebar`, Angular 17+) is built with ng-packagr (partial Ivy). Its README snippets compile under `strictTemplates` against the built package with Angular 22.3; they have not been run in an Angular app. The custom element also works without it:

```ts
import "@mariosakka/newsprinter-core/element";
import { CUSTOM_ELEMENTS_SCHEMA, Component } from "@angular/core";

@Component({
  selector: "app-root",
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<np-edition [edition]="edition"></np-edition>`,
})
export class App { edition = { /* ... */ }; }
```

The snippet above is for Angular 19 and later, where components are standalone by default. Tested with Angular 22.3 only; older versions are untested.

For Angular 17-18 add `standalone: true` to the `@Component` decorator. For module-based apps (any version) declare the component in an `NgModule` and put `CUSTOM_ELEMENTS_SCHEMA` in that module's `schemas` array instead.

Add `"@mariosakka/newsprinter-core/style.css"` to the `styles` array in `angular.json` (or `@import "@mariosakka/newsprinter-core/style.css";` in `src/styles.css`). `"newsprinter/src/style.css"` fails to resolve.

## Svelte

```svelte
<script>
  import "@mariosakka/newsprinter-core/element";
  import "@mariosakka/newsprinter-core/style.css";
  let { edition } = $props();
</script>
<np-edition {edition}></np-edition>
```

Svelte sets `edition` as a property on custom elements when one exists. Svelte 4 / legacy mode: use `export let edition;` instead of `$props()`.

## Verified

Production builds loaded in headless Chrome, masthead text found in the DOM: Angular 22.3 (`ng build`, esbuild), Svelte 5.62 + Vite 8.4 (both `$props()` and `export let`), React 18.3.1 and 19.3.1 (Vite 8.4), plain HTML. After the TypeScript port the packed `@mariosakka/newsprinter-core`, `-react` and `-vue` 0.6.0 tarballs were installed in a scratch Vite app: the React and Vue quick starts from their READMEs built and rendered in Chromium with no console errors. Angular: the README components compile with `ngc` and `strictTemplates`, compile-only.

## Notes

- `<np-edition>` uses light DOM, so the global stylesheet applies.
- `src` is fetched on connect (and when it changes); a failure fires an `error` event.
- Text is escaped; the element never runs scripts from the edition.
