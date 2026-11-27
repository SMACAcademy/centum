# ADR 0001: Stack: pnpm monorepo, Next.js static export, packages ported from earlier builds

- **Status:** accepted (Phase 0, 2026-11-27)
- **Context:** master prompt §3 and §8.1

## Decision

- **Monorepo:** pnpm 10 workspaces, Node ≥ 22.12, TypeScript 5.9 in strict mode with
  `noUncheckedIndexedAccess`. Packages are consumed as TypeScript source (`transpilePackages`), with no
  per-package build step. This matches the Lumen science engine.
- **Web app:** `apps/web` runs Next.js 16 (App Router) with `output: 'export'`, React 19 and Tailwind v4.
  The versions are the ones already proven together in the earlier builds: Next 16.3–16.4, React 19.3,
  Tailwind 4.3, Zod 4, Dexie 4, Vitest 5 and Playwright 1.64. Before writing Next.js code, read
  `node_modules/next/dist/docs/`.
- **Package scope:** `@centum/*`.

  | Package | What it holds |
  |---|---|
  | `units` | units, dimensions, significant figures |
  | `facts` | constants and data tables |
  | `science-engine` | the model contract and `LabSession` |
  | `physics-engine` | physics models (Chemistry, Maths and Biology engines come later) |
  | `content-schema` | Zod schemas and integrity checks |
  | `generators` | question generators and the harness |
  | `learning` | the learning logic |
  | `play` | session play |
  | `game-engine` | game mechanics |
  | `progress-store` | progress storage |
  | `graph-engine` | graphs |
  | `simulation-renderer` | simulation drawing |
  | `viz-player` | visualisation playback |
  | `ui` | shared UI |

- **Porting:** code is copied from the earlier repos and adapted. Each port commit names its source repo and
  commit. Nothing is imported from those folders at runtime.
  - Lumen supplies the engine, renderer, graph, units, schema, game and progress packages.
  - CA Foundation supplies the harness, learning, mock, storage, release and Pages configuration.
  - QuantMaster supplies the mastery and smart-practice tuning, mock patterns and figures-as-data.
  - Accountancy supplies the lab kit, the written-answer trainer, mind maps and worksheets.
  - AlgoVerse supplies the step player and the universe map.
- **Runtime dependencies stay minimal:** next, react, react-dom, dexie, zod, d3-scale, katex and three
  (lazy-loaded). There is no UI kit, no chart library and no state library.

## Alternatives rejected

- **Vite + React with per-route HTML (the AlgoVerse approach).** It is lighter, but three of the earlier
  builds share the Next.js stack and the CA Foundation build already runs it on GitHub Pages. Reopen this
  ADR only if a measured problem appears.
- **Vanilla JS (the QuantMaster approach).** It is too far from the TypeScript packages being ported.
- **TypeScript 7.** Next's type checking still needs the TS 5 API, a lesson from the Lumen build.
