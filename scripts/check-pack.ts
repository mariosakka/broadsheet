// Fails if the published tarball misses a file the package map points to, or ships files it should not.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const out = execSync("npm pack --dry-run --json", { encoding: "utf8" });
const files = new Set<string>(JSON.parse(out)[0].files.map((f: { path: string }) => f.path));
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

const wanted = [pkg.bin?.newsprinter, ...Object.values<string | Record<string, string>>(pkg.exports).flatMap((v) => (typeof v === "string" ? [v] : Object.values(v)))]
  .filter((f): f is string => Boolean(f))
  .map((f) => f.replace(/^\.\//, ""));
const missing = wanted.filter((f) => !files.has(f));
const stray = [...files].filter((f) => /^(test|scripts|out|\.github)\//.test(f) || /\.test\./.test(f));
for (const f of ["LICENSE", "README.md", "package.json"]) if (!files.has(f)) missing.push(f);

if (!pkg.scripts?.test) missing.push("scripts.test in package.json");

if (missing.length || stray.length) {
  console.error("missing from tarball:", missing, "\nunexpected in tarball:", stray);
  process.exit(1);
}
console.log(`pack ok: ${files.size} files`);
