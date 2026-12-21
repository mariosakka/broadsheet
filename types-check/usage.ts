import { render, css, blocks, type Edition } from "@mariosakka/newsprinter-core";
import { fromHtml, fromPdf } from "@mariosakka/newsprinter/convert";
import { fromDocx } from "@mariosakka/newsprinter/docx";
import { htmlToPdf } from "@mariosakka/newsprinter/pdf";
import { compose } from "@mariosakka/newsprinter-core/compose";
import { renderPaged, transitions } from "@mariosakka/newsprinter-core/paginate";
import { Newsprinter, Article, Masthead, Sidebar } from "@mariosakka/newsprinter-react";
import * as V from "@mariosakka/newsprinter-vue";
import { defineNewsprinter, type NpEdition } from "@mariosakka/newsprinter-core/element";

const ed: Edition = { masthead: { name: "N" }, lead: { headline: "H", body: ["p"] }, sidebar: { title: "t", items: [] } };
const html: string = render(ed, { inlineCss: false }) + css + blocks.esc(1) + blocks.masthead(ed.masthead)
  + blocks.figure({ src: "a", alt: "b" }) + blocks.pullquote("q") + blocks.article(ed.lead, { lead: true }) + blocks.sidebar(ed.sidebar!);
const e1: Edition = fromHtml(html, "https://x.test");
const e2: Promise<Edition> = fromPdf(new Uint8Array());
const e3: Promise<Edition> = fromDocx(new Uint8Array());
const p: Promise<void> = htmlToPdf(html, "out.pdf");
const e4: Edition = compose([e1, ed], ed.masthead);
Newsprinter({ edition: e4 }); Masthead({ masthead: ed.masthead }); Article({ article: ed.lead, lead: true }); Sidebar({ sidebar: ed.sidebar! });
void [e2, e3, p, V.Newsprinter, V.Masthead, V.Article, V.Sidebar];
defineNewsprinter("x-ed");
const el = document.createElement("np-edition") as NpEdition; el.edition = ed;
const same: NpEdition = document.createElement("np-edition");
void same;

// @ts-expect-error missing lead
render({ masthead: { name: "N" } });

const paged: string = renderPaged(ed, { perPage: 2, transition: "fade" });
const t: readonly ("turn" | "fade" | "fold" | "flip" | "slide" | "press")[] = transitions;
// @ts-expect-error unknown transition
renderPaged(ed, { transition: "spin" });
void paged; void t;
