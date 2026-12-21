#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import { parseArgs } from "node:util";
import type { Edition } from "@mariosakka/newsprinter-core";
import { render } from "./index.js";
import { renderPaged, type Transition } from "./paginate.js";

const USAGE = `newsprinter build <edition.json> -o <out.html|out.pdf> [--fonts] [--paginate <articles-per-page>] [--transition turn|fade|fold|flip|slide|press] [--flat]
newsprinter convert <url|page.html|doc.pdf|doc.docx>... -o <out.html|out.pdf> [--name "Paper name"] [--render] [--fonts] [--paginate <n>] [--transition turn|fade|fold|flip|slide|press] [--flat]

  several sources become one front page (first source leads); --render loads URLs in a browser first (JavaScript pages)`;

async function load(src: string, renderJs?: boolean): Promise<Edition> {
  const { fromHtml, fromPdf } = await import("./convert.js");
  if (/^https?:\/\//i.test(src)) {
    if (renderJs) return fromHtml(await (await import("./pdf.js")).renderedHtml(src), src);
    const res = await fetch(src);
    if (!res.ok) throw new Error(`fetch ${src}: ${res.status}`);
    return fromHtml(await res.text(), src);
  }
  const ext = extname(src).toLowerCase();
  if (ext === ".pdf") return fromPdf(new Uint8Array(readFileSync(src)));
  if (ext === ".docx") return (await import("./docx.js")).fromDocx(readFileSync(src));
  return fromHtml(readFileSync(src, "utf8"));
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { o: { type: "string", short: "o" }, name: { type: "string" }, render: { type: "boolean" }, fonts: { type: "boolean" }, paginate: { type: "string" }, transition: { type: "string" }, flat: { type: "boolean" } },
  });
  const [cmd, ...srcs] = positionals;
  if (!["build", "convert"].includes(cmd) || !srcs.length || !values.o || (cmd === "build" && srcs.length > 1)) {
    console.error(USAGE);
    process.exit(2);
  }
  let edition: Edition;
  if (cmd === "build") edition = JSON.parse(readFileSync(srcs[0], "utf8")) as Edition;
  else {
    const editions: Edition[] = [];
    for (const s of srcs) editions.push(await load(s, values.render));
    edition = editions.length === 1 && !values.name
      ? editions[0]
      : (await import("./compose.js")).compose(editions, { ...editions[0].masthead, name: values.name ?? editions[0].masthead.name });
  }
  // transition is validated at runtime by renderPaged
  const html = values.paginate || values.transition || values.flat
    ? renderPaged(edition, { fonts: values.fonts, perPage: values.paginate ? Number(values.paginate) : undefined, transition: values.transition as Transition | undefined, realistic: !values.flat })
    : render(edition, { fonts: values.fonts });
  if (extname(values.o).toLowerCase() === ".pdf") await (await import("./pdf.js")).htmlToPdf(html, values.o);
  else writeFileSync(values.o, html);
  console.log(`wrote ${values.o}`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
