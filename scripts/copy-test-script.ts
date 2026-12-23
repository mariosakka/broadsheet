// ng-packagr drops `scripts` from the published manifest; registries score a package on having scripts.test, so copy it back into dist.
import { readFileSync, writeFileSync } from "node:fs";

const test = JSON.parse(readFileSync("package.json", "utf8")).scripts?.test;
if (!test) throw new Error("package.json has no scripts.test");
const dist = JSON.parse(readFileSync("dist/package.json", "utf8"));
dist.scripts = { test };
writeFileSync("dist/package.json", `${JSON.stringify(dist, null, 2)}\n`);
