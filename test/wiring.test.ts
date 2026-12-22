import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("CI runs the verify gate and gitleaks", () => {
  assert.match(read(".github/workflows/ci.yml"), /npm run verify/);
  assert.match(read(".github/workflows/gitleaks.yml"), /gitleaks/);
});

test("pre-push hook runs verify and gitleaks, and the installer exists", () => {
  const hook = read("scripts/hooks/pre-push");
  assert.match(hook, /npm run verify/);
  assert.match(hook, /gitleaks/);
  assert.ok(existsSync(new URL("../scripts/install-hooks.ts", import.meta.url)));
});

const built = ["angular"]; // compiled by ng-packagr into dist/, so no source exports
const packages = ["core", "cli", "react", "vue"];

test("every package export points to an existing file", () => {
  for (const p of packages) {
    const { exports: ex } = JSON.parse(read(`packages/${p}/package.json`));
    for (const v of Object.values(ex)) {
      for (const f of typeof v === "string" ? [v] : Object.values(v as Record<string, string>)) assert.ok(existsSync(new URL(`../packages/${p}/${f}`, import.meta.url)), `${p}: ${f}`);
    }
  }
});

test("core is browser-safe: no node: imports, no optional peers, no heavy dependencies", () => {
  const dir = new URL("../packages/core/src/", import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".ts"))) {
    const src = readFileSync(new URL(f, dir), "utf8");
    assert.doesNotMatch(src, /from ["'](node:|react|vue|playwright|jsdom|mammoth|pdfjs-dist)/, f);
  }
  assert.deepEqual(JSON.parse(read("packages/core/package.json")).dependencies ?? {}, {});
});

test("css.js is in step with style.css and paginate.css", () => {
  execFileSync(process.execPath, ["scripts/sync-css.ts", "--check"], { cwd: new URL("..", import.meta.url) });
});

test("workspace packages share one version and release-please bumps them all", () => {
  const root = JSON.parse(read("package.json")).version;
  const cfg = JSON.parse(read("release-please-config.json"));
  const bumped = cfg.packages["."]["extra-files"].map((e: { path: string }) => e.path);
  for (const p of [...packages, ...built]) {
    assert.equal(JSON.parse(read(`packages/${p}/package.json`)).version, root, p);
    assert.ok(bumped.includes(`packages/${p}/package.json`), `release-please misses ${p}`);
  }
});

test("package sources are TypeScript and each package builds a dist", () => {
  for (const p of packages) {
    const src = readdirSync(new URL(`../packages/${p}/src/`, import.meta.url));
    assert.deepEqual(src.filter((n) => /\.(js|mjs)$/.test(n)), [], `${p}: hand-written JavaScript in src`);
    assert.ok(existsSync(new URL(`../packages/${p}/dist/`, import.meta.url)), `${p}: run npm run build`);
  }
});

test("every script path named in workflows, hooks and package scripts exists", () => {
  const sources = [".github/workflows/ci.yml", ".github/workflows/publish.yml", "scripts/hooks/pre-push", "package.json", ...packages.map((p) => `packages/${p}/package.json`)];
  for (const file of sources) {
    for (const [, path] of read(file).matchAll(/(?:\.\.\/)*(scripts\/[\w.-]+\.(?:ts|py|mjs|js))/g)) {
      assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), `${file} names missing ${path}`);
    }
  }
});

test("every package has a search-friendly description and enough keywords", () => {
  for (const p of [...packages, ...built]) {
    const pkg = JSON.parse(read(`packages/${p}/package.json`));
    assert.ok(pkg.description.length >= 60, `${p}: description is too short to explain the package`);
    assert.ok(pkg.keywords.length >= 8, `${p}: add keywords (npm search matches on them)`);
    assert.equal(new Set(pkg.keywords).size, pkg.keywords.length, `${p}: duplicate keywords`);
  }
});

test("the project site config builds and the pages workflow deploys it", () => {
  const cwd = new URL("..", import.meta.url);
  execFileSync(process.execPath, ["examples/api.mjs"], { cwd, stdio: "ignore" }); // writes the demo pages the site embeds
  const out = execFileSync("python", ["scripts/make_pages_site.py", ".", "--check"], { cwd, encoding: "utf8" });
  assert.match(out, /site config OK/);
  const workflow = read(".github/workflows/pages.yml");
  assert.match(workflow, /make_pages_site\.py/);
  assert.match(workflow, /deploy-pages/);
});

test("the marketplace plugin points at the shipped skills, and every skill has matching frontmatter", () => {
  const market = JSON.parse(read(".claude-plugin/marketplace.json"));
  const entry = market.plugins[0];
  const root = entry.source.replace(/^\.\//, "");
  const plugin = JSON.parse(read(`${root}/.claude-plugin/plugin.json`));
  assert.equal(plugin.name, entry.name);
  const skills = readdirSync(new URL(`../${root}/skills/`, import.meta.url));
  assert.ok(skills.length >= 5);
  for (const name of skills) assert.match(read(`${root}/skills/${name}/SKILL.md`), new RegExp(`^---\\r?\\nname: ${name}\\r?\\n`), `${name}: frontmatter name must match its folder`);
});
