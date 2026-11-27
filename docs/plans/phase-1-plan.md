# Phase 1 plan: platform and one model chapter, end to end

**Goal:** a student opens https://muthu4all.github.io/centum-pcmb/ on a phone, learns and practises the model
chapter offline, sees their progress, and backs it up and restores it.

**Starts when** the owner has approved Phase 0 (content-plan §8, design-spec §8).

**Model chapter:** XI-3 Motion in a Plane or XII-3 Current Electricity, whichever the owner picks
(content-plan §6).

## Milestones (commit and push after each one)

1. **Scaffold the monorepo.**
   - pnpm workspace, TypeScript, Vitest, ESLint.
   - `apps/web` (Next.js static export with basePath) and an empty `@centum/*` package set.
   - A `pages.yml` workflow and a "hello Centum" page deployed to Pages under `/centum-pcmb/`.
   - *Check:* the live URL loads; the Playwright Pages config passes.
2. **Port the engines** from Lumen: `units`, `science-engine`, `physics-engine` (only the models the chapter
   needs), `graph-engine`, `simulation-renderer`, `concept-schema`. Keep their tests green. Add `facts` with
   the constants in house-rules §7.
3. **Storage and profiles**, ported from CA Foundation:
   - Dexie event log, the reducer and backup/restore (adding a merge mode);
   - `storage.persist()`;
   - profile gate;
   - settings (theme, reduced motion, unlock-all set to off).
4. **Design system:** tokens from design-spec §2 with the AA contrast test; the app shell (sidebar, top bar,
   bottom tabs); the ring, card and chip primitives; self-hosted fonts; KaTeX with mhchem, pre-rendered.
5. **Learning core**, ported from CA Foundation, with tuning from QuantMaster:
   - ladder builder and level player;
   - lessons and cards with spaced repetition;
   - the question kinds the chapter needs (MCQ, assertion–reason, numeric with unit and tolerance,
     steps-in-order, graph reading);
   - the generator harness, `content:report` and `content:hash`;
   - mastery, the Mistakes notebook and the home recommender.
6. **Lab framework:**
   - the Lumen `ConceptLaboratory` with the Observe / Predict / Experiment / Explain / Challenge dock;
   - the AlgoVerse step player (for derivations);
   - the chapter's discover lab.
7. **The model chapter**, authored and then examined:
   - chapter map;
   - concepts with exam and depth tags;
   - lesson;
   - at least 15 cards;
   - hand-written questions;
   - 30 or more generators;
   - board-form level (2-, 3- and 5-mark answers and a derivation);
   - entrance-form level;
   - checkpoint;
   - quick sheet;
   - the Full-Marks checklist.
   
   An independent examiner signs it off.
8. **Offline and release:**
   - service worker with a warm-up list and a per-subject pack;
   - budgets;
   - originality audit;
   - Playwright on phone, tablet and laptop under the Pages base path;
   - the `release.mjs` guards;
   - the first real deploy.

## Exit

- `release:check` passes.
- The examiner's verdict is "sound as written" or "sound after corrections".
- The live site works offline on a phone.
- A short report gives the counts and what is next.
