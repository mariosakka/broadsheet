# Edition model

The single data contract between converters, the renderer and the CLI.
All text is plain text (the renderer escapes it); no HTML in fields.

```js
Edition = {
  masthead: { name: string, tagline?: string, date?: string, edition?: string },
  lead: Article,                       // front-page story, rendered large
  articles?: Article[],                // flowed into multi-column body
  sidebar?: { title: string, items: string[] },
}
Article = {
  headline: string,
  deck?: string,                       // sub-headline
  byline?: string,
  dateline?: string,                   // e.g. "LISBON"
  image?: { src: string, alt: string, caption?: string },
  body: string[],                      // one entry per paragraph
  pullquote?: string,
}
```

Determinism: `render(edition)` is a pure function. It never reads the clock,
network or random state; the same edition yields byte-identical HTML.
