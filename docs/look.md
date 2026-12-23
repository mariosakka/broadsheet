# Look and motion

The `look` option of `render()` and `renderPaged()` changes the paper, ink, wear and size of an edition without touching the data. No `look` gives the classic look, byte-identical to earlier versions.

```js
render(edition, { look: { preset: "vintage", stains: { count: 3, color: "coffee", seed: "morning" } } });
renderPaged(edition, { perPage: 2, look: { shape: "tabloid" }, duration: 1500, easing: "soft" });
```

```ts
Look = {
  preset?: "classic" | "broadsheet" | "tabloid" | "vintage" | "modern" | "archive",
  shape?: "broadsheet" | "tabloid" | "berliner" | "a4" | { width: number, height: number }, // mm, 100 to 1000
  art?: "letterpress" | "sepia" | "newsprint" | "modern" | "halftone" | "blueprint" | "midnight" | "riso",
  wear?: "none" | "light" | "heavy",
  texture?: "none" | "grain" | "fibre" | "linen" | "crumpled",
  tear?: "none" | "edge" | "corner" | "ripped",
  seed?: string | number, // fixes the tears
  stains?: boolean | number | { count?: number, seed?: string | number, color?: "coffee" | "tea" | "wine" | "ink" | `#rrggbb` },
}
```

- `preset` picks the defaults for the other fields; any field you set overrides it.
- `shape` sets the page proportions, reading width, column count (3 for broadsheet and berliner, 2 for tabloid and a4) and the printed page size. A custom `{ width, height }` uses 3 columns from 300 mm wide, otherwise 2.
- `art` sets colors and the headline face; `sepia`, `newsprint` and `halftone` also change how images are printed (`modern` uses a sans-serif headline).
- `art` also has `blueprint` (white ink on cyanotype blue), `midnight` (light ink on near-black) and `riso` (one blue ink on cream, pictures tinted to match).
- `texture` is the surface of the paper: `grain` (fine speckle), `fibre` (newsprint fibres), `linen` (a woven grid in the ink colour) or `crumpled` (soft creased relief). It is a static layer; print hides it.
- `tear` damages the page: `edge` (ragged bottom and left edge), `corner` (one corner ripped off), `ripped` (ragged edge, a corner gone and a hole where a piece is missing). What is torn away shows the desk or page surface behind it, with a pale paper rim along the tear. `seed` fixes the shape and each page tears differently. Tears use CSS `:has()` and masks, so older browsers show the page whole; print shows it whole too.
- The `archive` preset is sepia with heavy wear, three stains, fibre texture and a ripped page.
- `stains`: `true` is one stain, a number is a count (1 to 8). The `seed` (default `"np"`) fixes where the stains fall; each page gets its own positions. `color` defaults to `coffee`.
- Invalid values throw an error that lists the allowed ones. Colors must be `#rrggbb`, so no markup or CSS can be injected.

Motion applies to `renderPaged` only: `duration` is the page transition length in ms (200 to 4000, default 900) and `easing` is `natural` (default), `linear`, `snappy` or `soft`.

CLI: `--preset`, `--shape` (a name or `200x300mm`), `--art`, `--wear`, `--texture`, `--tear`, `--stains <count>`, `--stain-color`, `--seed`, and with `--paginate` also `--duration` and `--easing`.

The runnable example is `examples/api.mjs`, which writes `out/api-look-*.html`.
