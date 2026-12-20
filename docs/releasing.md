# Releasing

Releases follow the same model as the author's other packages (Sprouts): conventional commits drive
[release-please](https://github.com/googleapis/release-please), and a trusted-publishing workflow ships to npm.

1. Merge work to `main` using conventional commits (`feat:`, `fix:`, `docs:` ...).
2. release-please opens or updates a **release PR** (version bump + CHANGELOG). Review and merge it by hand.
3. Merging creates the `vX.Y.Z` tag and GitHub release, then dispatches `publish.yml`.
4. `publish.yml` runs `npm run verify`, checks the tag matches `package.json`, and runs `npm publish --provenance`.
   It skips versions that already exist, so re-running is safe.

## One-time npm setup (done for `newsprinter`)

- The package is `newsprinter` (unscoped, so `npx newsprinter` works).
- A trusted publisher can only be attached to a package that already exists, so the first version is published by hand
  from a real terminal (not an agent shell, which cannot wait for the security-key prompt): `npm publish --access public`.
  Accounts with staged publishing first create a `0.0.0-stage` placeholder; the real version follows after you approve it.
- Then, on npmjs.com, open the package: Settings, Trusted Publisher, GitHub Actions: owner `mariosakka`, repository
  `newsprinter`, workflow `publish.yml`, and allow `npm publish`. npm asks for the security key again before saving.
- The connection shows "Pending validation" until the first publish from `publish.yml` succeeds. Merge the next release PR
  to validate it.
- After that no token is needed. Do not add an `NPM_TOKEN` secret.
