# Phase 2A: The Optics Batch (XII-8, XII-9, XII-10) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Class 12 student can learn and practise the three chapters of the highest-weight CBSE unit group (Optics with EM waves, 18 marks):
- XII-8 Electromagnetic Waves;
- XII-9 Ray Optics and Optical Instruments;
- XII-10 Wave Optics.

Each chapter ships the Phase 2 base bank, is examined, and works offline.

**Architecture:**
- **Labs.** Two labs are ported from Lumen, the way 1C ported the circuit lab:
  - `rayoptics`, which becomes the XII-9 Discover lab;
  - `waveoptics`, which becomes the XII-10 Discover lab.

  Each brings its model into `@centum/physics-models` and its renderer into `@centum/lab-render`. XII-8 gets a storyboard instead of a lab, which the Phase 2 rule allows ("one lab or storyboard per chapter").
- **Question figures.** A new `OpticsFigure` kind (ray diagrams, YDSE and single-slit geometry) is drawn by a separate figure drawer, which prints only the labels a question gives, as `CircuitFigure` does.
- **Independent checks.**
  - Mirror and lens answers are re-solved by a paraxial ray trace in a new `@centum/optics-sim`, the counterpart of `@centum/circuit-sim`.
  - Interference answers are re-solved from path differences.
- **Delegation.** The three chapters are written in parallel by author helpers following `docs/briefs/author-brief.md`. Each is checked by an independent examiner following `docs/briefs/examiner-brief.md`, then registered.

**Tech Stack:** As for 1C and 1D: TypeScript strict, Zod 4 (jitless), Vitest, Playwright and KaTeX. Labs use `@centum/lab`. Figures are SVG.

**Spec:**
- `docs/master-prompt.md`: §5 (content), §6 (labs), §7 (learning), §10 (checks), §12 Phase 2;
- `docs/content-plan.md`: §3.2 (the scope matrix rows for Ch 8–10), §4 (marking), §6 (order of work);
- `docs/house-rules-physics.md`;
- `docs/research/cbse-physics.md`;
- `docs/briefs/author-brief.md` and `docs/briefs/examiner-brief.md`;
- the 1C plan's Outcome section (the chapter process).

## Global Constraints

- **Scope and depth, from content-plan §3.2:**
  - XII-8: displacement current is the **basic idea**, and transverse nature is **qualitative**.
  - XII-9:
    - Cartesian sign convention, **always stated**;
    - instruments are in CBSE, JEE Main and NEET, but not JEE Advanced.
  - XII-10:
    - **Polarisation (NCERT 10.7) is not in CBSE**: tag it Entrance (jee-main, jee-adv, neet), with Brewster's law for JEE Main and NEET;
    - YDSE is the **final expression only** for CBSE;
    - the central maximum of single-slit diffraction is **qualitative**.
- **Sources:**
  - Follow the 2026-27 NCERT reprint (`NCERT/Physics/extracted/leph1dd/leph108.pdf`, `leph2dd/leph201.pdf`, `leph202.pdf`) and the CBSE 2026-27 syllabus in `docs/research/cbse-physics.md`.
  - Never commit `NCERT/`, `sources/`, extracted text, PDFs or `.audit/`.
  - No other book, author or publisher is named anywhere (ADR 0005).
- **Accuracy:**
  - Constants come from `fact()` only.
  - Every question states its sign convention and any refractive index or wavelength it uses.
  - CBSE-tagged numericals work out by hand.
  - Each wrong option is the exact result of its named mistake.
  - Wording is original, with pattern twins, never the book's examples.
- **Per-chapter floor (Phase 2 base bank):**
  - concepts covering every CBSE line, plus the entrance extras;
  - lessons with at least one `exam` block per concept;
  - at least 18 cards;
  - generators: at least 20 (XII-9, XII-10) or at least 10 (XII-8), covering easy, medium and complex;
  - at least 20 hand-written questions (XII-9, XII-10) or at least 14 (XII-8), including assertion–reason, a derivation in order, and 2-, 3- and 5-mark answers with marks per point;
  - one lab (XII-9, XII-10) or storyboard (XII-8);
  - the standard ladder, with a Discover level only where there is a lab;
  - the quick sheet and the syllabus lines.
- **Platform rules from 1D:**
  - Every chapter module exports `marker = '__chapterModule:physics:<id>'`.
  - Screens import `@centum/content-schema/lite` and `@centum/lab`, never the full schema entries.
  - The shell stays at 3 MB or less, and each chapter pack at 1 MB or less.
  - Zod stays jitless.
- **Staging:** a chapter ships only after its examiner's verdict ("sound as written" or "sound after corrections"). Until then it is in `content/src/staged.ts`.
- **Tooling:** files containing TeX or regex backslashes are written with the Write or Edit tool, never with heredocs.

## Review Focus

1. **Sign convention.** Every mirror and lens question states it. Answers that are distances, as opposed to signed positions, are unambiguous: "v = −30 cm" and "30 cm in front of the mirror" must both be accepted, or the prompt must say which form it wants. (Owner: Task 4 kit, and each chapter's harness run.)
2. **The figure reveals the answer.** A ray diagram that draws the image to scale at a labelled position gives away v. Figures for a "find v" question draw the object and the element only, with no image. (Owner: Task 2 drawer test; harness rule.)
3. **Virtual images and diverging elements.** Concave lenses, convex mirrors and the virtual-object cases give the right signs in the generators, in the ray-trace check, and in the lab readouts. (Owner: Task 2 optics-sim tests; Task 4.)
4. **Entrance extras never reach CBSE levels.** Polarisation, Brewster's law and the other extras are in no level that draws `cbse12` items, and no CBSE checkpoint contains them. (Owner: `content.test.ts` ladder check, which already exists.)
5. **The offline pack per chapter.** Each new chapter has its own marked chunk, stays within 1 MB, and opens offline after "Save Physics". (Owner: Task 6 browser test.)

---

### Task 1: Port the optics labs (models and renderers)

**Files:**
- Create:
  - `packages/physics-models/src/{rayoptics,waveoptics}.ts` with tests (ported from Lumen `packages/physics-engine/src/rayoptics.ts` and `waveoptics.ts`, tests included);
  - `packages/lab-render/src/{rayoptics,waveoptics}/renderer.ts` with tests (ported from Lumen `packages/simulation-renderer/src/{rayoptics,waveoptics}/`).
- Modify: `packages/physics-models/src/index.ts`, `packages/lab-render/src/index.ts`, and the web lab registry that maps a model id to a model and a renderer (where `dccircuit` is registered).

**Interfaces:**
- Produces:
  - models `rayOpticsModel` and `waveOpticsModel` (`AnySimulationModel`, the Lumen contract already in `@centum/lab`);
  - renderers `rayOpticsRenderer` and `waveOpticsRenderer`;
  - registry ids `rayoptics` and `waveoptics`.

  Constants come from `@centum/facts`, and reduced motion is honoured as in `dccircuitRenderer`.

**Steps:**
- [ ] **Step 1:** Port the Lumen tests first, adapted to Centum's imports (no d3: `linearScale` and `niceTicks`). Run them. Expected: FAIL (modules missing).
- [ ] **Step 2:** Port the models and renderers. Replace Lumen-only helpers with Centum's. Keep its doc comments, and rename Lumen-specific terms.
- [ ] **Step 3:** All tests pass, and so do `pnpm typecheck` and `pnpm lint`.
- [ ] **Step 4:** `pnpm build:pages` passes the budgets. The lab code must not reach the shell beyond the lazy-chunk budget (130 KB). If it does, rule on it: either load the lab renderers lazily per model, or raise the budget on purpose.
- [ ] **Step 5: Commit** `feat(labs): ray and wave optics models and renderers`.

### Task 2: `@centum/optics-sim` and `OpticsFigure`

**Files:**
- Create:
  - `packages/optics-sim/` (package, `src/index.ts`, tests);
  - the `OpticsFigure` schema and `OPTICS_SCENES` in `packages/content-schema/src/types.ts` and `schema.ts`, exported from `lite`;
  - `packages/lab-render/src/figures-optics.ts` (`opticsFigure(figure): FigureDrawing`);
  - `apps/web/src/ui/rich/OpticsFigure.tsx` with tests.
- Modify:
  - the rich-text block that renders figures (it dispatches on figure kind);
  - `packages/generators/src/harness.ts`: optics figures get scene and label checks and `figure-reveals-answer`, like circuit figures.

**Interfaces:**
- `traceThinElement({ kind: 'convex-lens' | 'concave-lens' | 'concave-mirror' | 'convex-mirror', f: number /* signed, Cartesian */, u: number /* signed */, h?: number }): { v: number; m: number; real: boolean }`
  - It traces two paraxial rays geometrically: the chief ray, and a ray parallel to the axis. It finds the image from where they meet, never from 1/f formulas, so it independently checks generators that use the formulas.
  - It is exact for thin elements in the paraxial limit and agrees with the formulas within 1e-9.
- `traceSystem(elements: { kind, f, x }[], u): { v; m }`: a two-element system (lens pairs, a microscope or telescope) traced element by element.
- `ydse({ d, D, lambda }): { beta, yBright(n), yDark(n) }`, computed from path differences, and `singleSlit({ a, D, lambda }): { centralWidth, yMin(n) }`.
- `OPTICS_SCENES`:
  - `convex-lens`, `concave-lens`, `concave-mirror`, `convex-mirror`;
  - `refraction-slab`, `tir`, `prism`;
  - `ydse`, `single-slit`.

  Each scene has labelled slots (object, focus F, centre C, height, angle, slit separation, screen distance and so on). As with circuits, the drawer prints only the labels the question gives.

**Steps:**
- [ ] **Step 1: Write the failing tests.**
  - `traceThinElement` matches the mirror and lens formulas for 12 cases: object beyond C, at C, between C and F, inside F, and diverging elements. Each case checks the sign of v, the sign of m, and the real/virtual flag.
  - `traceSystem` for a compound microscope matches the product of the magnifications.
  - `ydse` gives fringe width λD/d.
  - The figure drawer draws no image for a "find v" figure.
  - The harness rejects an optics figure whose labels include the answer, and an unknown scene or label key.
  - `OpticsFigure` renders a fallback for an unknown scene.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** PASS. Then run `pnpm test`, `lint`, `typecheck` and `build:pages`. The figure drawer stays out of the shell (lazy, like `circuitFigure`), or the shell budget is shown to hold.
- [ ] **Step 5: Commit** `feat(optics): ray-trace check, optics question figures`.

### Task 3: Sources and chapter maps

**Files:**
- Create (gitignored, never committed): `sources/_text/leph108.txt`, `sources/_text/leph201.txt`, `sources/_text/leph202.txt`, and `sources/_notes/<id>.md`.
- Create (committed): `docs/chapters/physics-12-08.md`, `physics-12-09.md` and `physics-12-10.md`. These are plain facts only, as in `physics-12-03.md`: the concept list with NCERT sections, the formula sheet, derivations, diagrams, graphs, question patterns and lab ideas.

**Steps:**
- [ ] **Step 1:** Extract the three PDFs to text with the tool 1C used for `leph103.txt`. Check that each text has the chapter's section headings.
- [ ] **Step 2:** Write the three chapter maps, holding to the scope and depth in Global Constraints. Every CBSE line for Ch 8–10 in `docs/research/cbse-physics.md` gets a concept.
- [ ] **Step 3:** `pnpm audit:originality` is clean.
- [ ] **Step 4: Commit** `docs(chapters): maps for XII-8, XII-9, XII-10`.

### Task 4: Author the three chapters (parallel helpers)

Three author helpers run in parallel, one per chapter, each in its own worktree. Each follows `docs/briefs/author-brief.md` and the floor in Global Constraints. Each chapter is staged (`content/src/staged.ts`), never registered.

**Per-chapter files:** `content/src/phy12-0N/` (where N is 8, 9 or 10):
- `concepts.ts`, `lessons.ts`, `cards.ts`;
- `lab.ts` (XII-9 and XII-10) or the storyboard (XII-8);
- `templates/*`, `handwritten.ts`, `index.ts`, `quick-sheet.ts`, `syllabus.ts`.

**Interfaces:**
- Consumes Tasks 1–3: the lab ids `rayoptics` and `waveoptics`, `OpticsFigure`, `@centum/optics-sim` for `verify`, and the chapter maps.
- Each chapter's templates use a `kit.ts` like XII-3's: `show`, `n`, `readNumbers`, `numeric`, `mcq` and `agrees`. A shared copy may move to `content/src/kit/`; that is the helpers' call, ledgered.
- Generators for mirrors and lenses are verified by `traceThinElement`. YDSE and single-slit generators are verified by `ydse` and `singleSlit`.

**Labs:**
- **XII-9** `phy12-09.lab.mirrors-lenses` (Discover) and **XII-10** `phy12-10.lab.ydse` (Discover) are adapted from Lumen's `content/physics/optics/ray-optics.ts` and `wave-optics.ts`. They are re-checked line by line against the 2026-27 text.
- Each has Watch (6–10 steps), at least 3 Observe, 3 Predict, 1 Experiment, 3 Explain and 2 Challenge. Every prediction is measured and every challenge is reachable (`checkLab`).

**Storyboards:**
- XII-8 `sb-displacement-current` (the basic idea, at CBSE depth);
- XII-9 `sb-lens-maker` (the lens maker's formula from two refracting surfaces);
- XII-10 `sb-ydse` (the fringe-width expression).

  Each has marks per step.

**Steps for each helper:**
- [ ] **Step 1:** Add the chapter to `STAGED`. Run `pnpm vitest run content`. Expected: FAIL (module missing).
- [ ] **Step 2:** Author. Run `pnpm vitest run content`, `pnpm content:check` and `pnpm content:report <id>`. Each must pass with 0 issues, and every template must pass the harness over 300 seeds.
- [ ] **Step 3:** `pnpm audit:originality` and `pnpm coverage` are clean. The coverage check is extended to read each staged chapter's syllabus lines.
- [ ] **Step 4:** Commit on the helper's branch: `content(phy12-0N): …`. Report in the author brief's reply format.

**Merge (the executor):** merge the three branches, resolve the shared files (`staged.ts`, any shared kit), and get a green `pnpm test`.

### Task 5: Independent examiners (parallel)

Three examiner helpers, one per chapter, follow `docs/briefs/examiner-brief.md`. Each one:
- reworks at least two seeds of every generator by hand;
- checks every hand-written answer and every lab claim against the 2026-27 text;
- records its rulings in `docs/plans/rulings-2.md` (one section per chapter);
- writes its probes as `content/src/phy12-0N/probes.test.ts`.

**Steps:**
- [ ] **Step 1:** Dispatch the three examiners.
- [ ] **Step 2:** The executor applies the corrections (test-first where a probe fails). Run `pnpm test`.
- [ ] **Step 3:** Record each verdict.

  A chapter whose verdict is not "sound as written" or "sound after corrections" stays staged, and is reported to the owner.
- [ ] **Step 4: Commit** `content(optics): examined; corrections applied`.

### Task 6: Register, browser tests, release

**Files:**
- Modify:
  - `content/src/registry.ts` (add the passed chapters, in book order) and `content/src/staged.ts` (remove them);
  - `tests/e2e-pages/` (a spec for each new lab in each mode, and an offline spec that saves Physics and plays a level of each new chapter);
  - the coverage document `docs/syllabus-coverage.md` (regenerated).

**Steps:**
- [ ] **Step 1:** Write the browser specs. Run them against the test build; Expected: PASS.
- [ ] **Step 2:** Register. Check that `pnpm build:pages` prints one pack per chapter, each 1 MB or less, and that the shell is 3 MB or less.
- [ ] **Step 3:** Final whole-branch review by a fresh reviewer, then one fix pass.
- [ ] **Step 4:** `node scripts/release.mjs` passes. The deploy waits for the 24-hour window, unless the owner says to override it.
- [ ] **Step 5:** Write the Outcome section and update the memory file.

## Exit

- XII-8, XII-9 and XII-10 are live and examined.
- `release:check` passes, and the coverage check shows 0 missing lines for Ch 3, 8, 9 and 10.
- The next batch is Magnetism, EMI and AC (XII-4 to XII-7, 17 marks), as Plan 2B. The Phase 2 practice modes (topic practice, Marathon, smart practice, daily mission and challenge) come as a separate plan once two batches are live, because they need several chapters to mix.

## Outcome (2026-11-28)

All 6 tasks are done on main. XII-8 Electromagnetic Waves, XII-9 Ray Optics and Optical Instruments, and XII-10 Wave
Optics are examined and registered beside XII-3. Each examiner's verdict was "sound after corrections"; the rulings are
in `docs/plans/rulings-2-phy12-0N.md`.

**What shipped:**
- **Labs:** the ray-optics and wave-optics labs, ported from Lumen and loaded lazily per lab. Two new Discover labs:
  mirrors and lenses, and Young's double slit.
- **Checks and figures:**
  - `@centum/optics-sim`, which re-solves every mirror, lens, system, YDSE and single-slit answer by ray tracing or
    path difference;
  - `OpticsFigure`, which draws the image only when the question labels it, with harness rules against leaks.
- **Chapters:** 32 concepts, 80 cards, 83 generators, 86 hand-written questions, 8 storyboards, quick sheets and
  syllabus lines. Coverage shows 0 missing lines for Chapters 3, 8, 9 and 10.
- **Hardening:**
  - a structural test that no CBSE level can ever draw an entrance item;
  - the test build packs staged chapters;
  - lab readouts never show a stand-in zero ("at infinity", "no fringes", "none: total internal reflection").

**Checks:**
- 1,439 unit tests, including 134 examiner probes.
- 135 browser tests on phone, tablet and laptop, including each new lab and offline play of each new chapter.
- Chapter packs are 125–200 KB each, and the shell is 2.19 MB of 3 MB.
- The originality audit and the coverage check are clean.

**Final review:** 0 Critical, 1 Important and 5 Minor findings. The Important one (lab readouts showing placeholder
zeros), the similar wave-lab readout and the flaky waits were fixed test-first.

**Deferred minors:**
- The harness compares a drawn image only with v, m and h′.
- The browser tests open only each lab's default mode.
- The prism figure throws for A ≥ 90° (caught, and unused).
- The test build turns off the partial-loader guard wholesale.
- Labs should get their own marker and budget instead of the 210 KB lazy budget.
- One test still fails in about 1 run in 8 of the full suite.

**Next:** the deploy (24-hour window, or the owner's override), then the move to `SMACAcademy/centum`, then Plan 2B,
Magnetism, EMI and AC (XII-4 to XII-7).
