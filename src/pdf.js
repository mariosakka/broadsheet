/** Browser helpers (Playwright is an optional peer dep). Set NEWSPRINTER_CHROME_CHANNEL=chrome to use installed Chrome. */
async function launch() {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    throw new Error("This needs Playwright: npm i playwright && npx playwright install chromium");
  }
  const channel = process.env.NEWSPRINTER_CHROME_CHANNEL || undefined;
  try {
    return await chromium.launch({ channel });
  } catch (e) {
    throw new Error(`Could not start a browser (${e.message.split("\n")[0]}). Run: npx playwright install chromium, or set NEWSPRINTER_CHROME_CHANNEL=chrome`);
  }
}

async function withPage(fn) {
  const browser = await launch();
  try {
    return await fn(await browser.newPage());
  } finally {
    await browser.close();
  }
}

export const htmlToPdf = (html, outPath) =>
  withPage(async (page) => {
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.pdf({ path: outPath, preferCSSPageSize: true, printBackground: true });
  });

/** Fully rendered DOM of a URL (for JavaScript-driven pages). */
export const renderedHtml = (url) =>
  withPage(async (page) => {
    await page.goto(url, { waitUntil: "networkidle" });
    return page.content();
  });
