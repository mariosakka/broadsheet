// Run: node examples/api.mjs   (writes out/api-*.html)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { render } from "../src/index.js";
import { fromHtml } from "../src/convert.js";
import { fromDocx } from "../src/docx.js";
import { compose } from "../src/compose.js";
import { renderPaged } from "../src/paginate.js";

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
writeFileSync("out/api-paged-fade.html", renderPaged(edition, { perPage: 1, transition: "fade" }));
console.log("wrote out/api-*.html");
