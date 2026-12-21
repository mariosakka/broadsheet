// Regenerates examples/report.docx and examples/report.pdf (committed so examples run without a browser).
import { writeFileSync } from "node:fs";
import JSZip from "jszip";

const p = (t: string, style?: string) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}<w:r><w:t>${t}</w:t></w:r></w:p>`;
const body = [
  p("Annual Water Quality Report", "Heading1"),
  p("The city delivered safe drinking water to every household in 2026. Testing found no violations of federal or state standards across more than four thousand samples taken from the treatment plant, the reservoirs and the distribution network."),
  p("Lead levels remained well below the action threshold. The department completed the replacement of 1,200 aging service lines, the largest single-year programme since monitoring began."),
  p("Treatment Upgrades", "Heading1"),
  p("A new ultraviolet disinfection stage came online in March. It reduces reliance on chlorine and has cut taste complaints by a third compared with the previous year."),
  p("Operators also installed continuous turbidity sensors at all four filter beds, giving staff alerts within seconds instead of hours."),
  p("What Residents Can Do", "Heading1"),
  p("Run the tap for thirty seconds after long absences, replace old faucet aerators, and report discoloured water at once to the hotline printed on every bill."),
].join("");
const zip = new JSZip();
zip.file("[Content_Types].xml", `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
zip.file("_rels/.rels", `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
zip.file("word/document.xml", `<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`);
zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", streamFiles: false, platform: "UNIX" }).then((b) => writeFileSync(new URL("../examples/report.docx", import.meta.url), b));

const { chromium } = await import("playwright");
const browser = await chromium.launch({ channel: process.env.NEWSPRINTER_CHROME_CHANNEL || undefined });
const page = await browser.newPage();
await page.setContent(`<html><body style="font:12pt Georgia;max-width:40em;margin:2em auto"><h1>Annual Water Quality Report</h1><p><em>Prepared by the Environmental Services Department</em></p>${body.replace(/<w:p><w:pPr><w:pStyle w:val="Heading1"\/><\/w:pPr><w:r><w:t>(.*?)<\/w:t><\/w:r><\/w:p>/g, "<h2>$1</h2>").replace(/<w:p><w:r><w:t>(.*?)<\/w:t><\/w:r><\/w:p>/g, "<p>$1</p>").replace("<h2>Annual Water Quality Report</h2>", "")}</body></html>`);
await page.pdf({ path: new URL("../examples/report.pdf", import.meta.url).pathname.replace(/^\/(\w:)/, "$1") });
await browser.close();
