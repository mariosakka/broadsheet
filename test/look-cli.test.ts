import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const bin = new URL("../packages/cli/dist/cli.js", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const ed = new URL("../examples/edition.json", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const run = (...a: string[]) => spawnSync(process.execPath, [bin, ...a], { encoding: "utf8" });

test("build applies the look flags", () => {
  const out = join(mkdtempSync(join(tmpdir(), "np-")), "o.html");
  const r = run("build", ed, "-o", out, "--preset", "vintage", "--shape", "200x300mm", "--stains", "3");
  assert.equal(r.status, 0, r.stderr);
  const html = readFileSync(out, "utf8");
  assert.match(html, /data-np-art="sepia" data-np-wear="heavy"/);
  assert.match(html, /@page\{size:200mm 300mm\}/);
  assert.equal((html.match(/class="np-stain"/g) ?? []).length, 3);
});

test("paged build takes --duration and --easing", () => {
  const out = join(mkdtempSync(join(tmpdir(), "np-")), "p.html");
  const r = run("build", ed, "-o", out, "--paginate", "1", "--duration", "1200", "--easing", "soft");
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(out, "utf8"), /--np-t:1200ms/);
});

test("--wear bogus exits 1 and lists the allowed values", () => {
  const r = run("build", ed, "-o", join(mkdtempSync(join(tmpdir(), "np-")), "x.html"), "--wear", "bogus");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /none, light, heavy/);
});

const build = (...a: string[]) => {
  const out = join(mkdtempSync(join(tmpdir(), "np-")), "o.html");
  const r = run("build", ed, "-o", out, ...a);
  assert.equal(r.status, 0, r.stderr);
  return readFileSync(out, "utf8");
};

test("--art halftone sets data-np-art", () => {
  assert.match(build("--art", "halftone"), /data-np-art="halftone"/);
});

test("--stain-color hex with --stains 2", () => {
  const html = build("--stains", "2", "--stain-color", "#aa5500");
  assert.ok(html.includes("--np-stain:170 85 0"));
  assert.equal((html.match(/class="np-stain"/g) ?? []).length, 2);
});

test("--seed changes the output", () => {
  assert.notEqual(build("--stains", "3", "--seed", "a"), build("--stains", "3", "--seed", "b"));
});

test("named --shape tabloid sets the page size", () => {
  assert.match(build("--shape", "tabloid"), /@page\{size:280mm 430mm\}/);
});

test("convert applies --preset modern", () => {
  const out = join(mkdtempSync(join(tmpdir(), "np-")), "c.html");
  const src = new URL("../examples/article.html", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
  const r = run("convert", src, "-o", out, "--preset", "modern");
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(out, "utf8"), /data-np-art="modern"/);
});

test("build applies --texture and --tear with --seed", () => {
  const out = join(mkdtempSync(join(tmpdir(), "np-tear-")), "o.html");
  const r = run("build", ed, "-o", out, "--art", "blueprint", "--texture", "linen", "--tear", "ripped", "--seed", "x");
  assert.equal(r.status, 0, r.stderr);
  const html = readFileSync(out, "utf8");
  assert.match(html, /data-np-art="blueprint"/);
  assert.match(html, /data-t="linen"/);
  assert.match(html, /data-tear=/);
  assert.notEqual(run("build", ed, "-o", out, "--tear", "shredded").status, 0);
});
