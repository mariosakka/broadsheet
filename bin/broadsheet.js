#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import { render } from "../src/index.js";

const USAGE = `broadsheet build <edition.json> -o <out.html|out.pdf>
broadsheet convert <url|page.html|doc.pdf|doc.docx> -o <out.html|out.pdf>`;

async function load(cmd, src) {
  if (cmd === "build") return JSON.parse(readFileSync(src, "utf8"));
  const { fromHtml, fromPdf } = await import("../src/convert.js");
  if (/^https?:\/\//i.test(src)) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`fetch ${src}: ${res.status}`);
    return fromHtml(await res.text(), src);
  }
  const ext = extname(src).toLowerCase();
  if (ext === ".pdf") return fromPdf(new Uint8Array(readFileSync(src)));
  if (ext === ".docx") return (await import("../src/docx.js")).fromDocx(readFileSync(src));
  return fromHtml(readFileSync(src, "utf8"));
}

async function main([cmd, src, flag, out]) {
  if (!["build", "convert"].includes(cmd) || !src || flag !== "-o" || !out) {
    console.error(USAGE);
    process.exit(2);
  }
  const html = render(await load(cmd, src));
  if (extname(out).toLowerCase() === ".pdf") {
    const { htmlToPdf } = await import("../src/pdf.js");
    await htmlToPdf(html, out);
  } else {
    writeFileSync(out, html);
  }
  console.log(`wrote ${out}`);
}

main(process.argv.slice(2)).catch((e) => {
  console.error(e.message);
  process.exit(1);
});
