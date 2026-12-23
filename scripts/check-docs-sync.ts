// PR gate: versions never go down, and package changes come with a docs change. Usage: node scripts/check-docs-sync.ts <base-sha>
import { execFileSync } from "node:child_process";
import { isLower } from "./lib/semver.ts";

const base = process.argv[2];
if (!base || /^0+$/.test(base)) process.exit(0); // push to a new branch or local run: nothing to compare

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" });
let changed: string[];
try {
  changed = git("diff", "--name-only", `${base}...HEAD`).trim().split(/\r?\n/).filter(Boolean);
} catch {
  console.error(`Could not diff against ${base}; fetch full history (fetch-depth: 0).`);
  process.exit(1);
}

const versionAt = (rev: string): string | undefined => {
  try {
    return JSON.parse(git("show", `${rev}:package.json`)).version;
  } catch {
    return undefined;
  }
};
const before = versionAt(base);
const after = versionAt("HEAD");
if (before && after && isLower(after, before)) {
  console.error(`package.json version went down (${before} -> ${after}). Releases only move forward: fix forward, never roll back.`);
  process.exit(1);
}

const implementation = changed.some((p) => /^packages\/[^/]+\/(src\/|package\.json$)/.test(p) && !/\.test\.tsx?$/.test(p));
const docs = changed.some((p) => p === "README.md" || p === "CHANGELOG.md" || p.startsWith("docs/") || /^packages\/[^/]+\/README\.md$/.test(p));
if (implementation && !docs) {
  console.error("Package source or manifest changed without a README.md, CHANGELOG.md or docs/ change. Document it or split the commit.");
  process.exit(1);
}
