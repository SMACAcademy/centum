# Lumen into Centum: Merge Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Decision (owner, 2026-12-11):** merge Lumen and Centum into one app. The analysis is in the owner's doc
"Centum and Lumen: merge or keep both?".

**Ruling on direction (executor, 2026-12-11):** Centum is the app that continues, and Lumen comes into it.
- **Why:** Centum has the stricter platform (offline packs, CSP, size budgets, examined chapters, release guards); its
  labs already prove that Lumen's models port into it; and the owner asked for Lumen to be put to work inside Centum
  rather than recreated.
- **Cost if wrong:** M1 and M2 stand either way (one engine in one repository). M3 would then be built in Lumen
  instead.

**Goal:** One app at https://smacacademy.github.io/centum/ that has Lumen's whole lab engine and its Class 6–12
discovery content, alongside Centum's examined Class 11–12 exam preparation. One repository, one engine, no copying.

**Source:** SMACAcademy/lumen at `2fe2ebc` (`E:\Learn2\workspace2\ai_gitarea\lumen`), MIT, © 2026 SMAC Academy (the
same holder as Centum, which is MIT from b3e6c87).

## Global Constraints

- Centum's platform rules hold for everything that comes in:
  - static export on GitHub Pages under `/centum`;
  - the CSP with Zod jitless;
  - screens import `lite` entries only;
  - chunk and lab markers with their budgets (3 MB shell, 1 MB per chapter, 60 KB per lab);
  - the originality audit with the real denylist;
  - no runtime AI; learner data never leaves the device.
- Nothing already live breaks: every existing unit, content and browser test passes after each step.
- Steps that change the public sites stay held for the owner's explicit go: M4 in full.

## M1: Lumen's engine inside the Centum repository (additive)

- Copy Lumen's engine packages into `lumen/packages/*` in the Centum workspace, keeping their `@ise/*` names so a
  later re-sync stays mechanical:
  - `units`, `science-engine`, `graph-engine`;
  - `physics-engine`, `chemistry-engine`, `mathematics-engine`;
  - `simulation-renderer`, `concept-schema`, `game-engine`.
- Add `scripts/sync-lumen.mjs <lumen checkout>`. It copies those packages from a clean Lumen checkout and records the
  commit in `lumen/SOURCE.json`. Its test fails on a dirty checkout or a missing package.
- Their tests run in Centum's suite. Typecheck, lint and the originality audit pass; the audit's findings in Lumen
  comments are reworded in the copy, and the sync script re-applies them.
- Nothing in `apps/web` imports them yet: the shell, the budgets and the live site are unchanged.

**Commit:** `feat(lumen): Lumen's engine packages in the Centum workspace, with a sync script`.

## M2: One set of lab models (after Plan 2D is registered)

- Centum's ported labs use the merged packages instead of their copies in `@centum/physics-models` and
  `@centum/lab-render`: 9 from Plans 1C–2C and 4 from Plan 2D.
- Centum's fixes move into the merged packages:
  - constants through a small hook that Centum fills from `@centum/facts`;
  - the stand-in flags (`noField`, `noNetForce`, `tooClose`, `onSphere`, the plates' exit);
  - chunk markers and per-lab lazy imports, so each lab stays within 60 KB.
- The gate is Centum's lab integrity tests, the Explain-card test, the budgets and the browser tests, all green.

## M3: Lumen's discovery content as Centum's Explore wing

Needs a short design spec first, written from the owner's merge decision:
- the profile's class range widens from Class 11–12 to Class 6–12;
- an Explore area holds Lumen's worlds, levels and arcade for maths, physics and chemistry;
- progress from Lumen's browser store is imported on first visit;
- offline packs work per subject and class.

Then the plan: concept-schema and game-engine content moves in, with its own content tests; routes; and browser tests
on phone, tablet and laptop.

## M4: One public site (held for the owner's go)

- `smacacademy.github.io/lumen/` becomes a page that sends each Lumen address to its place in Centum's Explore wing.
- SMACAcademy/lumen is archived with a pointer to Centum.
- Lumen's community links (Discussions, corrections) move to Centum's repository.
