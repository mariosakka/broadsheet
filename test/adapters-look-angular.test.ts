import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { execSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";

// npm test builds core, cli, react and vue; Angular is built by ng-packagr, so build it here when it is missing or older than its source (CI always).
const dist = new URL("../packages/angular/dist/fesm2022/mariosakka-newsprinter-angular.mjs", import.meta.url);
const stale = !existsSync(dist) || statSync(dist).mtimeMs < statSync(new URL("../packages/angular/src/public-api.ts", import.meta.url)).mtimeMs;
if (stale) execSync("npm run build -w packages/angular", { stdio: "inherit" });

// Real render: JIT-compile the partial-Ivy dist and run it in TestBed under jsdom.
const dom = new JSDOM("<!doctype html><html><body></body></html>", { pretendToBeVisual: true });
for (const k of ["window", "document", "Node", "Element", "HTMLElement", "Event", "MutationObserver", "navigator"]) {
  try { (globalThis as any)[k] = (dom.window as any)[k]; } catch { Object.defineProperty(globalThis, k, { value: (dom.window as any)[k], configurable: true }); }
}
await import("@angular/compiler");
const { TestBed } = await import("@angular/core/testing");
const { BrowserTestingModule, platformBrowserTesting } = await import("@angular/platform-browser/testing");
TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
const { Newsprinter } = await import(new URL("../packages/angular/dist/fesm2022/mariosakka-newsprinter-angular.mjs", import.meta.url).href);

const edition = { masthead: { name: "The Daily" }, lead: { headline: "Lead story", body: ["Text."] } };
const render = (look?: unknown) => {
  const f = TestBed.createComponent(Newsprinter);
  if (look) f.componentRef.setInput("look", look);
  f.componentRef.setInput("edition", edition);
  f.detectChanges();
  return f.nativeElement.querySelector(".np-page") as HTMLElement;
};

test("Angular renders look: vintage attrs, style and wear overlay", () => {
  const page = render({ preset: "vintage" });
  assert.equal(page.getAttribute("data-np-art"), "sepia");
  assert.equal(page.getAttribute("data-np-wear"), "heavy");
  assert.ok(page.hasAttribute("data-np-shaped"));
  assert.match(page.getAttribute("style") ?? "", /--np-measure/);
  const wear = page.querySelector(".np-paper")!.firstElementChild!;
  assert.ok(wear.classList.contains("np-wear"));
  assert.ok(wear.querySelector(".np-stain"));
});

test("Angular without look emits no look attributes", () => {
  const page = render();
  for (const a of ["data-np-art", "data-np-wear", "data-np-shaped", "style"]) assert.ok(!page.hasAttribute(a), a);
  assert.ok(!page.querySelector(".np-wear"));
  assert.ok(page.textContent!.includes("Lead story"));
});
