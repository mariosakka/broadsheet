import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { isLower } from "../scripts/lib/semver.ts";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const json = (p: string) => JSON.parse(read(p));
const dirs = ["core", "cli", "react", "vue", "angular"];

test("isLower compares numerically, ranks a prerelease below its release, and rejects garbage", () => {
  assert.equal(isLower("0.9.9", "0.10.0"), true);
  assert.equal(isLower("1.0.0-rc.1", "1.0.0"), true);
  assert.equal(isLower("1.0.0", "1.0.0-rc.1"), false);
  assert.equal(isLower("1.2.3", "1.2.3"), false, "equal is already published, not a rollback");
  assert.equal(isLower("0.8.1", "0.8.2"), true);
  assert.equal(isLower("0.8.2", "0.8.1"), false);
  assert.equal(isLower("2.0.0", "1.99.99"), false);
  assert.throws(() => isLower("nope", "1.0.0"));
  assert.throws(() => isLower("1.0.0", "1.0"));
});

test("the release manifest and every package share the root version", () => {
  const { version } = json("package.json");
  assert.deepEqual(json(".release-please-manifest.json"), { ".": version });
  for (const d of dirs) assert.equal(json(`packages/${d}/package.json`).version, version, d);
});

test("publish refuses to go below the registry's latest", () => {
  const src = read("scripts/publish.ts");
  assert.match(src, /isLower\(version, latest\)/);
  assert.match(src, /dist-tags/);
});

test("registries get main, module, types, type and homepage; ESM-only packages point main and module at the same file", () => {
  for (const d of dirs) {
    const p = json(`packages/${d}/package.json`);
    assert.equal(p.type, "module", d);
    for (const f of ["main", "module", "types", "homepage"]) assert.ok(p[f], `${d}: ${f}`);
    assert.equal(p.main, p.module, d);
    assert.match(p.types, /\.d\.ts$/, d);
    assert.equal(p.homepage, "https://mariosakka.github.io/newsprinter/", d);
    assert.match(p.scripts?.test ?? "", /node --test/, `${d}: scripts.test runs the tests`);
    assert.ok(p.engines?.node, `${d}: engines.node`);
    if (d !== "angular") {
      assert.equal(p.main, "./dist/index.js", d);
      assert.equal(p.types, "./dist/index.d.ts", d);
      assert.deepEqual(p.files.includes("dist"), true, d);
    }
  }
});

test("the Angular build keeps scripts.test in the published manifest", () => {
  assert.match(json("packages/angular/package.json").scripts.build, /copy-test-script\.ts/);
});

test("engines are enforced on install", () => {
  assert.match(read(".npmrc"), /^engine-strict=true$/m);
});

test("LICENSE is the complete, unedited MIT text", () => {
  const text = read("LICENSE").replace(/\r\n/g, "\n");
  assert.match(text, /^MIT License\n\nCopyright \(c\) 2026 .+\n\n/);
  const body = text.split("\n").slice(4).join("\n");
  assert.equal(createHash("sha256").update(body).digest("hex"), "f9c4c77baa3828004ee54b8a4f2db2e88ed44a6237a493965bf551fac0fcb62d");
});

test("package READMEs link with absolute URLs only", () => {
  for (const d of dirs) {
    const readme = `packages/${d}/README.md`;
    let text: string;
    try { text = read(readme); } catch { continue; }
    const relative = [...text.matchAll(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g)].map((m) => m[1]);
    assert.deepEqual(relative, [], `${readme} has relative links`);
  }
});

test("CI runs the docs-sync and version gate on pull requests with full history", () => {
  const ci = read(".github/workflows/ci.yml");
  assert.match(ci, /fetch-depth: 0/);
  assert.match(ci, /check-docs-sync\.ts \$\{\{ github\.event\.pull_request\.base\.sha \}\}/);
});

// The gate script, run against a throwaway repository.
const gate = (setup: (git: (...a: string[]) => void, dir: string) => void): number => {
  const dir = mkdtempSync(join(tmpdir(), "np-gate-"));
  const git = (...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { cwd: dir, stdio: "pipe" });
  git("init", "-q", "-b", "main");
  writeFileSync(join(dir, "package.json"), JSON.stringify({ version: "0.2.0" }));
  git("add", "-A"); git("commit", "-qm", "base");
  setup(git, dir);
  try {
    execFileSync("node", [new URL("../scripts/check-docs-sync.ts", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "main"], { cwd: dir, stdio: "pipe" });
    return 0;
  } catch (e) {
    return (e as { status: number }).status;
  }
};
const commit = (git: (...a: string[]) => void, dir: string, files: Record<string, string>) => {
  git("checkout", "-qb", "pr");
  for (const [f, c] of Object.entries(files)) {
    const path = join(dir, f);
    execFileSync("node", ["-e", `require("fs").mkdirSync(require("path").dirname(${JSON.stringify(path)}),{recursive:true})`]);
    writeFileSync(path, c);
  }
  git("add", "-A"); git("commit", "-qm", "pr");
};

test("gate: lowering the root version fails", () => {
  assert.equal(gate((g, d) => commit(g, d, { "package.json": JSON.stringify({ version: "0.1.0" }) })), 1);
});
test("gate: package source without docs fails; with docs it passes", () => {
  assert.equal(gate((g, d) => commit(g, d, { "packages/core/src/a.ts": "x" })), 1);
  assert.equal(gate((g, d) => commit(g, d, { "packages/core/src/a.ts": "x", "docs/a.md": "y" })), 0);
  assert.equal(gate((g, d) => commit(g, d, { "packages/core/src/a.test.ts": "x" })), 0);
});
test("gate: raising the version passes", () => {
  assert.equal(gate((g, d) => commit(g, d, { "package.json": JSON.stringify({ version: "0.3.0" }) })), 0);
});
