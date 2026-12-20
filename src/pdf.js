/** HTML -> PDF through Playwright (optional peer dep). Set BROADSHEET_CHROME_CHANNEL=chrome to use installed Chrome. */
export async function htmlToPdf(html, outPath) {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    throw new Error("PDF output needs Playwright: npm i playwright && npx playwright install chromium");
  }
  const channel = process.env.BROADSHEET_CHROME_CHANNEL || undefined;
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.pdf({ path: outPath, preferCSSPageSize: true, printBackground: true });
  } finally {
    await browser.close();
  }
}
