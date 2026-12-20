// Idempotent publish: verifies the tag matches package.json, skips versions already on the registry.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const tag = process.argv[2];
const m = tag?.match(/^v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/);
if (!m) throw new Error("Release tag must be v<semver>.");
const { name, version } = JSON.parse(readFileSync("package.json", "utf8"));
if (version !== m[1]) throw new Error(`package.json is ${version}; tag expects ${m[1]}.`);

const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}/${version}`);
if (res.ok) {
  console.log(`${name}@${version} already published; skipping.`);
  process.exit(0);
}
if (res.status !== 404) throw new Error(`Registry check failed: ${res.status} ${res.statusText}`);

const out = spawnSync("npm", ["publish", "--access", "public", "--provenance"], { stdio: "inherit", shell: process.platform === "win32" });
process.exit(out.status ?? 1);
