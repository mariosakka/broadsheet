# Releasing

Releases follow the same model as the author's other packages (Sprouts): conventional commits drive
[release-please](https://github.com/googleapis/release-please), and a trusted-publishing workflow ships to npm.

1. Merge work to `main` using conventional commits (`feat:`, `fix:`, `docs:` ...).
2. release-please opens or updates a **release PR** (version bump + CHANGELOG). Review and merge it by hand.
3. Merging creates the `vX.Y.Z` tag and GitHub release, then dispatches `publish.yml`.
4. `publish.yml` runs `npm run verify`, checks the tag matches `package.json`, and runs `npm publish --provenance`.
   It skips versions that already exist, so re-running is safe.

## One-time npm setup

- The package is `newsprinter` (unscoped, so `npx newsprinter` works).
- The first version must exist on npm before a trusted publisher can be attached. Publish `0.1.0` once from a logged-in machine (`npm publish --access public`).
- On npmjs.com open the package, Settings, Trusted Publisher, GitHub Actions: owner `mariosakka`, repository `newsprinter`, workflow `publish.yml`.
- After that no token is needed. Do not add an `NPM_TOKEN` secret.
