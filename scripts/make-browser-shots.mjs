// Captures page 2 of a paged edition in Chromium, Firefox and WebKit to docs/images/browser-<engine>.png and checks that only that sheet shows.
// Run: node examples/api.mjs && node scripts/make-browser-shots.mjs   (needs: npx playwright install chromium firefox webkit)
import { pathToFileURL } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const engines = { chromium, firefox, webkit };
let bad = 0;
for (const [name, type] of Object.entries(engines)) {
  for (const file of ["api-paged.html", "api-paged-fade.html", "api-paged-fold.html", "api-paged-flip.html", "api-paged-slide.html", "api-paged-press.html"]) {
    const browser = await type.launch();
    const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${pathToFileURL(`${process.cwd()}/out/${file}`).href}#np-p2`);
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
    const shown = await page.evaluate(() => [...document.querySelectorAll(".np-sheet")].filter((s) => getComputedStyle(s).visibility !== "hidden").map((s) => s.id));
    const ok = shown.length === 1 && shown[0] === "np-p2" && !errors.length;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${name} ${file} shown=${shown} errors=${errors.length}`);
    if (file === "api-paged.html") await page.screenshot({ path: `docs/images/browser-${name}.png` });
    await browser.close();
  }
}
process.exit(bad ? 1 : 0);
