// Records docs/images/*.gif of the page transitions. Frames are seeked with the Web Animations API,
// so the output is the same on every run. Needs Playwright + a browser (+ gifenc, pngjs as dev deps).
// Run: node examples/api.mjs && NEWSPRINTER_CHROME_CHANNEL=chrome node scripts/make-gifs.ts
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";
import gifenc from "gifenc";
import pngjs from "pngjs";

const { GIFEncoder, applyPalette, quantize } = gifenc;
const { PNG } = pngjs;

const root = process.cwd();
const server = createServer(async (req, res) => {
  try {
    const path = normalize(join(root, decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)));
    if (!path.startsWith(root)) throw new Error("outside root");
    res.setHeader("content-type", extname(path) === ".html" ? "text/html" : "application/octet-stream");
    res.end(await readFile(path));
  } catch {
    res.statusCode = 404;
    res.end();
  }
}).listen(0);
const base = `http://localhost:${(server.address() as AddressInfo).port}`;

const W = 600, H = 420, STEP = 100, HOLD = 900; // ms
const spans: Record<string, number> = { turn: 1500, fade: 1000, fold: 1500, flip: 1500, slide: 1000, press: 1000 }; // ms, from the longest animation
const jobs: [string, string, number][] = Object.entries(spans).map(([t, span]) => [`paged-${t}`, t === "turn" ? "out/api-paged.html" : `out/api-paged-${t}.html`, span]);
const browser = await chromium.launch({ channel: process.env.NEWSPRINTER_CHROME_CHANNEL || undefined });

for (const [name, path, span] of jobs) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.goto(`${base}/${path}`, { waitUntil: "networkidle" });
  const gif = GIFEncoder();
  const add = async (delay: number) => {
    const { data, width, height } = PNG.sync.read(await page.screenshot());
    const palette = quantize(data, 32);
    gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay });
  };
  const seek = (t: number) => page.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }), t);
  const totalPages = 3;
  await add(HOLD); // page 1 at rest
  for (let n = 2; n <= totalPages + 1; n++) {
    await page.evaluate((h) => { location.hash = h; }, n <= totalPages ? `np-p${n}` : "np-p1");
    for (let t = 0; t <= span; t += STEP) { await seek(t); await add(STEP); }
    await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
    await add(HOLD);
  }
  gif.finish();
  await writeFile(`docs/images/${name}.gif`, gif.bytes());
  console.log(`docs/images/${name}.gif`);
  await page.close();
}
await browser.close();
server.close();
