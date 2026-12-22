---
name: project-site
description: Use when an npm package or workspace needs a public project site on GitHub Pages: a landing page with install line, live demos, a gallery and a package list, generated from package.json and one config file so it cannot drift, and deployed by a pinned workflow.
---

# Project site (GitHub Pages)

A package people can try in the browser gets found, shared and trusted faster than one with only a README. This skill generates a one-page site from data. The generated page has inline CSS, no JavaScript and no external requests; text is escaped, links must be `https://` or relative, and `--check` rejects missing files, paths that leave the repo and placeholder alt text. For search, versioned docs or an API reference use a docs framework and keep this page as the landing page.

## Steps

1. `python <skill-dir>/scripts/make_pages_site.py <repo> --init` writes `docs/site.json` inferred from `package.json` (title, tagline, install line, a hero and gallery from `docs/images`). Replace every `TODO` (real alt text, three to five concrete features). Add `demos` (self-contained HTML pages your build produces, shown in iframes), `sections` (a short code sample with one sentence each) and `links`.
2. Copy `scripts/make_pages_site.py` into the repo, or call it from where it is, and copy `assets/pages.yml` to `.github/workflows/pages.yml`. Add build steps before the `make_pages_site.py` line for anything `site.json` names that is generated (build, example output). Every action in the template is pinned to a commit; keep it that way.
3. Add a test that runs `make_pages_site.py . --check` after generating the demos, so a renamed image or demo breaks the verify gate and not the live site. Git-ignore `site/`.
4. Switch Settings > Pages > Source to GitHub Actions: `gh api -X POST repos/<owner>/<repo>/pages -f build_type=workflow` (an owner action, not a code change). Run the workflow once, then put the site URL in the repo homepage and at the top of the README.
5. Look at the built page in a browser before you publish: lazy iframes and images load on scroll, so check them by scrolling, not from a full-page screenshot.

## `docs/site.json`

All keys are optional except what `--init` infers: `title`, `tagline`, `install`, `accent` (`#rrggbb`), `hero {src, alt}`, `features [str]`, `demos [{title, src, height}]`, `gallery [{src, alt, caption}]`, `sections [{title, text, code, lang, image {src, alt}}]`, `links [{label, href}]`. Paths are relative to the repo root and are copied into the site under the same path.

## Keep the site current

When a feature ships, add it to `features`, a `sections` entry or the `gallery` in the same pull request, and make the demos show it. The site is part of the feature.

Several repos from one owner should share an accent and layout convention so the sites read as a family.
