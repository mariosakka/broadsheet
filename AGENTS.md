# AGENTS.md

`newsprinter` builds deterministic newspaper-style sites and PDFs: compose an
edition from structured data, or convert a web page or PDF into one.

## Commands

- `npm ci` — install dependencies (Node 22.22+ or 24.15+).
- `npm test` — run `node --test`.
- `npm run verify` — full gate: tests, typecheck, package checks and the agent-instruction check. Run before every push.
- `node bin/newsprinter.js` — CLI entrypoint.
- `node scripts/install-hooks.js` — install the pre-push hook (needs `gitleaks`).

## Layout

- `src/index.js` — public API; `src/blocks.js` — block renderers, `src/pdf.js` — HTML-to-PDF; `src/style.css` — stylesheet; `src/convert.js` — page/PDF conversion; `src/paginate.js` + `paginate.css` — paged editions (CSS-only navigation and transitions).
- `bin/newsprinter.js` — CLI.
- `test/` — `node:test` suites.
- `docs/edition-model.md` — the edition data model (see [edition model](docs/edition-model.md)).
- `skills/newsprinter/SKILL.md` — agent skill shipped with the package.
- `scripts/` — repo tooling and git hooks. `out/` is generated and git-ignored.

## Rules

Mandatory:
- Rendering is deterministic: same input gives byte-identical output.
- No clock, randomness or network access inside render code; pass such values in.
- Escape all text and attribute values before putting them in HTML.
- Every source change ships with a test change; bug fixes add a regression test.
- Code and dependencies stay MIT-compatible.
- Keep `AGENTS.md` and `CLAUDE.md` under 300 lines, with working local links.

Recommended:
- Keep changes small; prefer existing helpers over new dependencies.
- Update `docs/edition-model.md` when the edition shape changes.

## Safety

- Never commit secrets, tokens or generated PDFs; `gitleaks` guards pushes and CI.
- Treat converted web pages and PDFs as untrusted input; never execute their scripts.
- Do not commit or push unless asked. Never bypass hooks with `--no-verify`.
- See [CONTRIBUTING.md](CONTRIBUTING.md) for the rule enforcement matrix.
