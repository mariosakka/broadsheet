# Releasing

Releases follow the same model as the author's other packages (Sprouts): conventional commits drive
[release-please](https://github.com/googleapis/release-please), and a trusted-publishing workflow ships to npm.

1. Merge work to `main` using conventional commits (`feat:`, `fix:`, `docs:` ...).
2. release-please opens or updates a **release PR** (version bump + CHANGELOG). Review and merge it by hand.
3. Merging creates the `vX.Y.Z` tag and GitHub release, then dispatches `publish.yml`.
4. `publish.yml` runs `npm run verify`, checks the tag matches every package's version, and publishes each workspace package
   (`core`, `react`, `vue`, `angular`, then `cli`) with `--provenance`. The sources are TypeScript: `npm run build` compiles every package to `dist/`, and for Angular the publish script builds with ng-packagr and publishes `packages/angular/dist`. It skips versions that already exist, so re-running is safe.
   All five packages share one version: release-please bumps them together (`extra-files` in `release-please-config.json`).

## One-time npm setup (once per package)

Packages: `@mariosakka/newsprinter` (CLI), `@mariosakka/newsprinter-core`, `@mariosakka/newsprinter-react`,
`@mariosakka/newsprinter-vue`, `@mariosakka/newsprinter-angular`. All five are published and each has its trusted publisher configured (pending validation until the first CI publish). A new package needs the steps below. The scope is the author's own, so no npm organisation is needed.
The old unscoped `newsprinter` (0.3.0 to 0.4.1) was deleted from npm; use `@mariosakka/newsprinter`.

- The CLI's bin is still called `newsprinter`, so `npx @mariosakka/newsprinter build ...` works.
- A trusted publisher can only be attached to a package that already exists, so the first version is published by hand
  from a real terminal (not an agent shell, which cannot wait for the security-key prompt): `npm publish --access public`.
  Accounts with staged publishing first create a `0.0.0-stage` placeholder; the real version follows after you approve it.
- Then, on npmjs.com, open the package: Settings, Trusted Publisher, GitHub Actions: owner `mariosakka`, repository
  `newsprinter`, workflow `publish.yml`, and allow `npm publish`. npm asks for the security key again before saving.
- The connection shows "Pending validation" until the first publish from `publish.yml` succeeds. Merge the next release PR
  to validate it.
- After that no token is needed. Do not add an `NPM_TOKEN` secret.

## Releases only move forward

- `scripts/publish.ts` reads each package's `dist-tags.latest` from the registry and refuses to publish a lower version (equal means already published and is skipped; a 404 means first publish). Prereleases rank below their release.
- CI runs `scripts/check-docs-sync.ts` on every pull request: it fails if the root `package.json` version goes down against the base commit, or if package source or manifests change without a README, CHANGELOG or `docs/` change. Dependabot PRs are exempt from the docs half.
- `test/release-contract.test.ts` pins `.release-please-manifest.json` to the package versions, the `main`/`module`/`types`/`type`/`homepage` fields, `engine-strict=true`, the MIT text and absolute links in package READMEs.
- Never `npm unpublish`, never move `latest` back, never `release-as` a lower version. A bad release is fixed forward with a higher version, and the broken one gets `npm deprecate`.
- Verify a release against the registry, not the workflow tick: `npm view <pkg> dist-tags.latest --prefer-online` (cached packuments lag a few minutes) and the Publish log must show `+ <pkg>@<version>`.
- Every published `package.json` has `scripts.test` (registries score it), and `homepage` is the project site. The Angular build copies `scripts.test` back into `dist/package.json` because ng-packagr drops `scripts`; `check:pack` fails if it is missing. The scripts run from a repository checkout (they use `../../test`).

## Stability

From 1.0.0 the public API is stable: `render`, `renderPaged`, the `look` and motion options, the CLI flags, the edition model and the React, Vue and Angular components follow semantic versioning. Breaking changes bump the major version; new options and values are minor.
