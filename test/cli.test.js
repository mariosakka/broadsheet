import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const bin = new URL("../packages/cli/bin/newsprinter.js", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const run = (...a) => execFileSync(process.execPath, [bin, ...a], { encoding: "utf8" });

test("build writes HTML; --fonts adds the font link", () => {
  const dir = mkdtempSync(join(tmpdir(), "np-"));
  const ed = join(dir, "e.json");
  writeFileSync(ed, JSON.stringify({ masthead: { name: "Paper" }, lead: { headline: "Hi", body: ["x"] } }));
  run("build", ed, "-o", join(dir, "o.html"));
  assert.match(readFileSync(join(dir, "o.html"), "utf8"), /<h1>Paper<\/h1>/);
  run("build", ed, "-o", join(dir, "f.html"), "--fonts");
  assert.match(readFileSync(join(dir, "f.html"), "utf8"), /fonts\.googleapis\.com/);
});

test("bad usage exits 2", () => assert.equal(spawnSync(process.execPath, [bin]).status, 2));

test("--paginate and --transition write a paged edition", () => {
  const dir = mkdtempSync(join(tmpdir(), "np-"));
  const ed = join(dir, "e.json");
  const a = { headline: "A", body: ["x"] };
  writeFileSync(ed, JSON.stringify({ masthead: { name: "Paper" }, lead: a, articles: [a, a, a] }));
  run("build", ed, "-o", join(dir, "p.html"), "--paginate", "1", "--transition", "fade", "--sound");
  const html = readFileSync(join(dir, "p.html"), "utf8");
  assert.match(html, /data-transition="fade"/);
  assert.match(html, /class="np-sound"/);
  assert.match(html, /id="np-p3"/);
  assert.equal(spawnSync(process.execPath, [bin, "build", ed, "-o", join(dir, "x.html"), "--paginate", "0"]).status, 1);
});
