// Idempotent publish of every workspace package: verifies the tag matches each version, skips versions already on the registry.
// core goes first because the others depend on it. A package that fails (e.g. trusted publisher not set up yet) fails the run; rerun is safe.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { isLower } from "./lib/semver.ts";

const tag = process.argv[2];
const m = tag?.match(/^v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/);
if (!m) throw new Error("Release tag must be v<semver>.");

let failed = 0;
for (const dir of ["core", "react", "vue", "angular", "cli"]) {
  const { name, version } = JSON.parse(readFileSync(`packages/${dir}/package.json`, "utf8"));
  if (version !== m[1]) throw new Error(`${name} is ${version}; tag expects ${m[1]}.`);
  const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}/${version}`);
  if (res.ok) { console.log(`${name}@${version} already published; skipping.`); continue; }
  if (res.status !== 404) throw new Error(`Registry check failed for ${name}: ${res.status} ${res.statusText}`);
  // Never publish below what is already `latest`: that would be a rollback (stale tag, bad merge, hand-edited version). 404 = first publish.
  const doc = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`, { headers: { accept: "application/vnd.npm.install-v1+json" } });
  if (doc.ok) {
    const latest = ((await doc.json()) as { "dist-tags"?: { latest?: string } })["dist-tags"]?.latest;
    if (latest && isLower(version, latest)) throw new Error(`Refusing to publish ${name}@${version}: the registry's latest is ${latest}. Fix forward with a higher version and npm deprecate; never roll back.`);
  } else if (doc.status !== 404) throw new Error(`Could not read ${name}: ${doc.status} ${doc.statusText}`);
  if (dir === "angular") spawnSync("npm", ["run", "build", "-w", "packages/angular"], { stdio: "inherit", shell: process.platform === "win32" }); // publish the ng-packagr output, not the source
  const target = dir === "angular" ? ["packages/angular/dist"] : ["-w", `packages/${dir}`];
  const out = spawnSync("npm", ["publish", ...target, "--access", "public", "--provenance"], { stdio: "inherit", shell: process.platform === "win32" });
  if (out.status !== 0) { console.error(`publish failed for ${name}`); failed++; }
}
process.exit(failed ? 1 : 0);
