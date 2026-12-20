import { render, css, blocks, type Edition } from "../../src/index.js";
import { fromHtml, fromPdf } from "../../src/convert.js";
import { fromDocx } from "../../src/docx.js";
import { htmlToPdf } from "../../src/pdf.js";
import { compose } from "../../src/compose.js";
import { Broadsheet, Article, Masthead, Sidebar } from "../../src/react.js";
import * as V from "../../src/vue.js";
import { defineBroadsheet, type BsEdition } from "../../src/element.js";

const ed: Edition = { masthead: { name: "N" }, lead: { headline: "H", body: ["p"] }, sidebar: { title: "t", items: [] } };
const html: string = render(ed, { inlineCss: false }) + css + blocks.esc(1) + blocks.masthead(ed.masthead)
  + blocks.figure({ src: "a", alt: "b" }) + blocks.pullquote("q") + blocks.article(ed.lead, { lead: true }) + blocks.sidebar(ed.sidebar!);
const e1: Edition = fromHtml(html, "https://x.test");
const e2: Promise<Edition> = fromPdf(new Uint8Array());
const e3: Promise<Edition> = fromDocx(new Uint8Array());
const p: Promise<void> = htmlToPdf(html, "out.pdf");
const e4: Edition = compose([e1, ed], ed.masthead);
Broadsheet({ edition: e4 }); Masthead({ masthead: ed.masthead }); Article({ article: ed.lead, lead: true }); Sidebar({ sidebar: ed.sidebar! });
void [e2, e3, p, V.Broadsheet, V.Masthead, V.Article, V.Sidebar];
defineBroadsheet("x-ed");
const el = document.createElement("bs-edition") as BsEdition; el.edition = ed;
const same: BsEdition = document.createElement("bs-edition");
void same;

// @ts-expect-error missing lead
render({ masthead: { name: "N" } });
