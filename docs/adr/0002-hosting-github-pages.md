# ADR 0002: Hosting on GitHub Pages: one site, base path `/centum/`, deploys started by hand

- **Status:** accepted (Phase 0, 2026-11-27)
- **Context:** owner constraint (GitHub Pages only, no server); master prompt §8.2
- **Moved:** 2026-11-28, from `muthu4all/centum-pcmb` to `SMACAcademy/centum` (owner decision; ADR 0006)

## Decision

### The site

- One public repo, `SMACAcademy/centum`, and one Pages site at `https://smacacademy.github.io/centum/`,
  serving all four subjects. Each subject loads lazily and has its own offline pack.
- Pages is built by GitHub Actions (`build_type: workflow`, set on 2026-11-27).

### The static build

- `next build` uses `output: 'export'`, `trailingSlash: true`, and a `basePath` taken from
  `NEXT_PUBLIC_BASE_PATH` (format-checked).
- A `withBase()` helper prefixes everything Next.js does not: the outline, the catalogue, chapter packs, the
  service worker and its scope, the manifest, icons and KaTeX fonts.
- Every route is exported as real HTML. A `404.html` and a `sitemap.xml` are included.
- A CSP is set in a meta tag with hashes for inline scripts, because Pages cannot send response headers.
  There are no third-party origins at runtime.

### Deploys

- `pages.yml` runs the unit tests, then builds and uploads, from `main` only. It runs on `workflow_dispatch`, which
  saves Actions minutes.
- Lint, unit tests, content checks and browser tests all run locally through `release:check`.
- `scripts/release.mjs` and `Deploy.bat` are ported from CA Foundation. They refuse to run when not on
  `main`, when the working tree is dirty, or when a deploy already ran in the last 24 hours (`--again`
  overrides). After deploying, they smoke-test the live version file.
- Playwright has a separate `playwright.pages.config.ts` that serves the export under `/centum/`, so
  base-path bugs are caught locally.

## Limits and the split trigger

- Pages limits: a published site of about 1 GB, about 100 GB of bandwidth per month (soft limit), and
  about 10 builds per hour.
- Budgets are enforced by tests: the shell is at most 3 MB and each chapter pack at most 1 MB. Images are
  SVG where possible.
- If the site goes over 700 MB, split it into one Pages site per subject behind the same landing page. That
  needs a new ADR and the owner's agreement.
