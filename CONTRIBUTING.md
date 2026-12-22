# Contributing

1. `npm ci`, then `node scripts/install-hooks.ts` (needs [gitleaks](https://github.com/gitleaks/gitleaks#installing)).
2. Make a small change with tests; run `npm run verify`. Sources are TypeScript in each package's `src/`; `npm run build` compiles them to `dist/`, which the tests and the CLI use.
3. Open a PR. CI is authoritative; local hooks can be bypassed.

## Enforcement matrix

| Rule | CI job | Hook (pre-push) | Manual |
|------|--------|-----------------|--------|
| Tests pass | `ci` (`npm run verify`) | `npm run verify` | |
| AGENTS.md/CLAUDE.md limits and links | `ci` (`check_agent_instructions.py`) | via verify | |
| No secrets | `gitleaks` (push, PR, weekly) | gitleaks on outgoing commits | |
| Deterministic render, no clock/network | `ci` (tests) | via verify | review |
| Escape all text | `ci` (tests) | via verify | review |
| Source changes have tests | | | review |
| MIT-compatible dependencies | | | review |

Gitleaks exceptions go in `.gitleaks.toml` with owner, reason and expiry.

Releases: see [docs/releasing.md](docs/releasing.md).

The project site (GitHub Pages) is generated from `docs/site.json` by `python scripts/make_pages_site.py . --out site` after `npm run build` and `node examples/api.mjs`, and deployed by `.github/workflows/pages.yml`. Edit `docs/site.json`, not generated HTML. The script is a copy of the `project-site` skill in mariosakka/agent-cards.
