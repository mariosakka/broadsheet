# @mariosakka/newsprinter-angular

Angular (standalone) components for [newsprinter](https://github.com/mariosakka/newsprinter) editions. Output matches `render()` from the core package.

```sh
npm i @mariosakka/newsprinter-angular @mariosakka/newsprinter-core
```

```ts
import { Component } from "@angular/core";
import { Newsprinter } from "@mariosakka/newsprinter-angular";

@Component({
  selector: "app-root",
  imports: [Newsprinter],
  template: `<np-newsprinter [edition]="edition" />`,
})
export class App {
  edition = { masthead: { name: "The Daily" }, lead: { headline: "Hello" } };
}
```

Also exports `NpMasthead`, `NpArticle` and `NpSidebar`. Add the stylesheet once, for example in `angular.json` styles: `@mariosakka/newsprinter-core/style.css`.

Full docs: https://github.com/mariosakka/newsprinter. MIT.
