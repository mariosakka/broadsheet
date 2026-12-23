// Regenerates docs/images/*.png at fixed viewport sizes (no full-page captures, so every image has a predictable size) from the runnable examples. Needs Playwright + a browser.
// Run: node examples/api.mjs && NEWSPRINTER_CHROME_CHANNEL=chrome node scripts/make-screenshots.ts
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = createServer(async (req, res) => {
  try {
    const path = normalize(join(root, decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)));
    if (!path.startsWith(root)) throw new Error("outside root");
    res.setHeader("content-type", types[extname(path)] ?? "application/octet-stream");
    res.end(await readFile(path));
  } catch {
    res.statusCode = 404;
    res.end();
  }
}).listen(0);
const base = `http://localhost:${(server.address() as AddressInfo).port}`;

type Shot = [name: string, path: string, view: { width: number; height: number; print?: boolean }];
const shots: Shot[] = [
  ["article-before", "examples/article.html", { width: 1200, height: 900 }],
  ["article-after", "out/api-page.html", { width: 1200, height: 900 }],
  ["build", "out/api-build.html", { width: 1200, height: 900 }],
  ["docx", "out/api-docx.html", { width: 1200, height: 900 }],
  ["front-page", "out/api-front.html", { width: 1200, height: 900 }],
  ["night", "out/api-night.html", { width: 1200, height: 900 }],
  ["mobile", "out/api-build.html", { width: 390, height: 844 }],
  ["web-component", "examples/web-component.html", { width: 1200, height: 900 }],
  ...["vintage", "tabloid", "modern", "sepia", "halftone", "heavy", "blueprint", "riso"].map((n): Shot => [`look-${n}`, `out/api-look-${n}.html`, { width: 900, height: 700 }]),
  ["look-archive", "out/api-look-archive.html", { width: 900, height: 1100 }],
  ["print-a3", "out/api-build.html", { width: 1123, height: 1588, print: true }],
];

const browser = await chromium.launch({ channel: process.env.NEWSPRINTER_CHROME_CHANNEL || undefined });
for (const [name, path, { print, ...viewport }] of shots) {
  const page = await browser.newPage({ viewport });
  if (print) await page.emulateMedia({ media: "print" });
  await page.goto(`${base}/${path}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `docs/images/${name}.png`, fullPage: false });
  await page.close();
  console.log("docs/images/" + name + ".png");
}
await browser.close();
server.close();
