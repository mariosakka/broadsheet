import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const script = new URL("../plugins/project-site/skills/project-site/scripts/make_pages_site.py", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const PKG = { name: "@me/thing", version: "1.2.3", description: "A thing that does one job well.", license: "MIT", repository: { type: "git", url: "git+https://github.com/me/thing.git" } };
const GOOD = { title: "thing", tagline: "Does one job.", install: "npm install @me/thing", hero: { src: "docs/images/hero.png", alt: "The thing at work" }, features: ["Small", "Typed"] };

const run = (...args: string[]) => spawnSync("python", [script, ...args], { encoding: "utf8", env: { ...process.env, PYTHONUTF8: "1" } });
function repo(config?: object, packages: string[] = []): string {
  const dir = mkdtempSync(join(tmpdir(), "site-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify(PKG));
  mkdirSync(join(dir, "docs", "images"), { recursive: true });
  writeFileSync(join(dir, "docs", "images", "hero.png"), "png");
  for (const p of packages) {
    mkdirSync(join(dir, "packages", p), { recursive: true });
    writeFileSync(join(dir, "packages", p, "package.json"), JSON.stringify({ name: `@me/${p}`, description: `The ${p} part.` }));
  }
  if (config) writeFileSync(join(dir, "docs", "site.json"), JSON.stringify(config));
  return dir;
}

test("--init writes a starter config whose TODOs must be replaced", () => {
  const dir = repo();
  assert.equal(run(dir, "--init").status, 0);
  const cfg = JSON.parse(readFileSync(join(dir, "docs", "site.json"), "utf8"));
  assert.equal(cfg.install, "npm install @me/thing");
  assert.equal(cfg.hero.src, "docs/images/hero.png");
  assert.equal(run(dir, "--check").status, 1);
});

test("--init never overwrites an existing config", () => {
  assert.equal(run(repo(GOOD), "--init").status, 1);
});

test("build writes the page, copies assets and adds .nojekyll", () => {
  const dir = repo(GOOD, ["core", "react"]);
  const out = join(dir, "out");
  const r = run(dir, "--out", out);
  assert.equal(r.status, 0, r.stdout);
  const page = readFileSync(join(out, "index.html"), "utf8");
  assert.match(page, /npm install @me\/thing/);
  assert.match(page, /alt="The thing at work"/);
  assert.match(page, /https:\/\/github\.com\/me\/thing/);
  assert.match(page, /@me\/react/);
  assert.doesNotMatch(page, /<script/);
  assert.ok(existsSync(join(out, "docs/images/hero.png")) && existsSync(join(out, ".nojekyll")));
  assert.match(page, /https:\/\/me\.github\.io\/thing\/docs\/images\/hero\.png/); // absolute og:image
});

test("text is escaped", () => {
  const dir = repo({ ...GOOD, tagline: "<script>alert(1)</script>", features: ["a & b <i>"] });
  assert.equal(run(dir, "--out", join(dir, "out")).status, 0);
  const page = readFileSync(join(dir, "out", "index.html"), "utf8");
  assert.doesNotMatch(page, /<script>alert/);
  assert.match(page, /a &amp; b &lt;i&gt;/);
});

test("javascript: links and paths leaving the repo are rejected", () => {
  assert.match(run(repo({ ...GOOD, links: [{ label: "x", href: "javascript:alert(1)" }] }), "--check").stdout, /must be https:\/\/ or relative/);
  assert.match(run(repo({ ...GOOD, gallery: [{ src: "../secret.png", alt: "x" }] }), "--check").stdout, /leaves the repository/);
});

test("missing images and missing alt text are reported", () => {
  const out = run(repo({ ...GOOD, gallery: [{ src: "docs/images/nope.png", alt: "x" }, { src: "docs/images/hero.png", alt: "" }] }), "--check").stdout;
  assert.match(out, /does not exist/);
  assert.match(out, /write real alt text/);
});

test("a private root is skipped and workspace packages are listed", () => {
  const dir = repo(GOOD, ["core"]);
  writeFileSync(join(dir, "package.json"), JSON.stringify({ ...PKG, private: true }));
  const r = run(dir, "--out", join(dir, "out"));
  assert.equal(r.status, 0, r.stdout);
  assert.match(readFileSync(join(dir, "out", "index.html"), "utf8"), /@me\/core/);
});

test("the pages workflow template pins every action to a commit", () => {
  const text = readFileSync(new URL("../plugins/project-site/skills/project-site/assets/pages.yml", import.meta.url), "utf8");
  for (const line of text.split("\n").filter((l) => l.includes("uses:"))) assert.equal(line.split("@")[1].split(" ")[0].length, 40, line);
});

test("the plugin manifest, marketplace entry and skill agree", () => {
  const plugin = JSON.parse(readFileSync(new URL("../plugins/project-site/.claude-plugin/plugin.json", import.meta.url), "utf8"));
  const market = JSON.parse(readFileSync(new URL("../.claude-plugin/marketplace.json", import.meta.url), "utf8"));
  assert.equal(market.plugins[0].name, plugin.name);
  assert.equal(market.plugins[0].source, "./plugins/project-site");
  const skill = readFileSync(new URL("../plugins/project-site/skills/project-site/SKILL.md", import.meta.url), "utf8");
  assert.match(skill, /^---\r?\nname: project-site\r?\ndescription: Use when /);
});
