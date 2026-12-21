// Builds every TypeScript workspace package in dependency order (core first: the others import its emitted types).
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

for (const dir of ["core", "cli", "react", "vue"]) {
  rmSync(`packages/${dir}/dist`, { recursive: true, force: true });
  const out = spawnSync(`npx tsc -p packages/${dir}`, { stdio: "inherit", shell: true });
  if (out.status !== 0) process.exit(out.status ?? 1);
}
