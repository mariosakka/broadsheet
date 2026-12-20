import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("CI runs the verify gate and gitleaks", () => {
  assert.match(read(".github/workflows/ci.yml"), /npm run verify/);
  assert.match(read(".github/workflows/gitleaks.yml"), /gitleaks/);
});

test("pre-push hook runs verify and gitleaks, and the installer exists", () => {
  const hook = read("scripts/hooks/pre-push");
  assert.match(hook, /npm run verify/);
  assert.match(hook, /gitleaks/);
  assert.ok(existsSync(new URL("../scripts/install-hooks.js", import.meta.url)));
});

test("every package export points to an existing file", () => {
  const { exports: ex } = JSON.parse(read("package.json"));
  for (const v of Object.values(ex)) {
    for (const f of typeof v === "string" ? [v] : Object.values(v)) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  }
});

test("core modules do not import optional peers", () => {
  for (const f of ["src/index.js", "src/blocks.js", "src/convert.js", "src/docx.js", "src/compose.js", "src/element.js"]) {
    assert.doesNotMatch(read(f), /from ["'](react|vue|playwright)["']/, f);
  }
});
