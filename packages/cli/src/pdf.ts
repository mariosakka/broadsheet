/** Browser helpers (Playwright is an optional peer dep). Set NEWSPRINTER_CHROME_CHANNEL=chrome to use installed Chrome. */
import type { Browser, Page } from "playwright";

async function launch(): Promise<Browser> {
  let chromium: typeof import("playwright").chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    throw new Error("This needs Playwright: npm i playwright && npx playwright install chromium");
  }
  const channel = process.env.NEWSPRINTER_CHROME_CHANNEL || undefined;
  try {
    return await chromium.launch({ channel });
  } catch (e) {
    throw new Error(`Could not start a browser (${(e as Error).message.split("\n")[0]}). Run: npx playwright install chromium, or set NEWSPRINTER_CHROME_CHANNEL=chrome`);
  }
}

async function withPage<T>(fn: (page: Page) => Promise<T>): Promise<T> {
  const browser = await launch();
  try {
    return await fn(await browser.newPage());
  } finally {
    await browser.close();
  }
}

export const htmlToPdf = (html: string, outPath: string): Promise<void> =>
  withPage(async (page) => {
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.pdf({ path: outPath, preferCSSPageSize: true, printBackground: true });
  });

/** Fully rendered DOM of a URL (for JavaScript-driven pages). */
export const renderedHtml = (url: string): Promise<string> =>
  withPage(async (page) => {
    await page.goto(url, { waitUntil: "networkidle" });
    return page.content();
  });
