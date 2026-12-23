// Run: node examples/api.mjs   (writes out/api-*.html)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { render } from "@mariosakka/newsprinter-core";
import { fromHtml } from "@mariosakka/newsprinter/convert";
import { fromDocx } from "@mariosakka/newsprinter/docx";
import { compose } from "@mariosakka/newsprinter-core/compose";
import { renderPaged, transitions } from "@mariosakka/newsprinter-core/paginate";

mkdirSync("out", { recursive: true });

// 1. Build from data
const edition = JSON.parse(readFileSync("examples/edition.json", "utf8"));
writeFileSync("out/api-build.html", render(edition));

// 2. Convert a web page
const page = fromHtml(readFileSync("examples/article.html", "utf8"), "https://railnotes.example/night-train");
writeFileSync("out/api-page.html", render(page));

// 3. Convert a Word document
const doc = await fromDocx(readFileSync("examples/report.docx"));
writeFileSync("out/api-docx.html", render(doc));

// 4. Combine sources into one front page
const front = compose([page, doc, edition], { name: "The Weekly", tagline: "Everything we read this week", date: "Sunday, 20 December 2026" });
writeFileSync("out/api-front.html", render(front));

// 5. Theme it: override CSS variables, no other changes
const night = render(edition).replace("</head>", "<style>:root{--np-paper:#14171c;--np-ink:#ece7da;--np-muted:#a8a293;--np-rule:#ece7da}</style></head>");
writeFileSync("out/api-night.html", night);
// 6. Paginate: one sheet per page, page-turn or fade transitions with changing light, no JavaScript
writeFileSync("out/api-paged.html", renderPaged(edition, { perPage: 1, transition: "turn" }));
for (const t of transitions.filter((t) => t !== "turn")) writeFileSync(`out/api-paged-${t}.html`, renderPaged(edition, { perPage: 1, transition: t }));
// 7. Customize the look: presets, or single options on top of one. A picture makes the art styles (sepia, halftone) visible.
const scene = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="360"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b4f7d"/><stop offset=".7" stop-color="#e8b36a"/></linearGradient></defs><rect width="900" height="360" fill="url(#s)"/><circle cx="640" cy="200" r="70" fill="#f7e3a1"/><path d="M0 360V250l90-40 80 50 110-70 120 90 100-60 130 80 100-50 170 70v90z" fill="#1c1c24"/></svg>`;
const lookEdition = { ...edition, lead: { ...edition.lead, image: { src: `data:image/svg+xml;utf8,${encodeURIComponent(scene)}`, alt: "A skyline at dusk", caption: "Dusk over the old town" } } };
const looks = {
  vintage: { preset: "vintage", stains: { count: 3, color: "coffee", seed: "morning" } },
  tabloid: { preset: "tabloid" },
  modern: { preset: "modern" },
  sepia: { art: "sepia" },
  halftone: { art: "halftone" },
  heavy: { wear: "heavy" },
  archive: { preset: "archive", seed: "found-in-an-attic" },
  blueprint: { art: "blueprint", texture: "linen" },
  riso: { art: "riso", texture: "fibre" },
};
for (const [name, look] of Object.entries(looks)) writeFileSync(`out/api-look-${name}.html`, render(lookEdition, { look }));
writeFileSync("out/api-look-paged.html", renderPaged(lookEdition, { perPage: 1, transition: "fade", look: looks.vintage, duration: 1500, easing: "soft" }));
console.log("wrote out/api-*.html");
