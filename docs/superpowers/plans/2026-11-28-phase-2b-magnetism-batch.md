# Phase 2B: The Magnetism, EMI and AC Batch (XII-4 to XII-7) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Class 12 student can learn and practise the second-highest-weight CBSE unit group (Magnetism, EMI and AC, 17
marks):
- XII-4 Moving Charges and Magnetism;
- XII-5 Magnetism and Matter;
- XII-6 Electromagnetic Induction;
- XII-7 Alternating Current.

Each chapter ships the Phase 2 base bank with its own Discover lab, is examined, and works offline at
https://smacacademy.github.io/centum/.

**Architecture:** Plan 2A's process, unchanged:
- port the Lumen labs;
- add an independent checker package and the figure scenes the questions need;
- author the four chapters in parallel helpers;
- examine each chapter independently;
- register them.

What is new:
- labs get their own build marker and budget (the 2A deferred minor), because four more labs would overflow the shared
  lazy-code budget;
- `@centum/em-sim` re-solves magnetic-field, motion, induction and AC answers by numerical routes (Biot–Savart
  integration, RK4 motion, a numerical derivative of flux, complex impedance with sampled rms), never by the textbook
  formula a generator used.

**Tech Stack:** As in 2A.

**Spec:**
- `docs/master-prompt.md` §5–7, §10 and §12 (Phase 2);
- `docs/content-plan.md` §3.2 (rows 4–7), §4 and §6;
- `docs/research/cbse-physics.md` (§3.1 rows 4–7, and the NCERT-vs-CBSE rows);
- `docs/house-rules-physics.md`;
- the briefs;
- the 2A plan's Outcome section and its chapter process.

## Global Constraints

- **Scope and depth, from content-plan §3.2 and the research doc:**
  - **XII-4:**
    - the straight solenoid is **qualitative** for CBSE;
    - charge motion in B (NCERT 4.3: radius, helix) is NCERT-only for CBSE but core for JEE and NEET, so it is tagged
      **Entrance**;
    - the cyclotron is in neither text, so it is Entrance only if used at all;
    - there is no toroid.
  - **XII-5:**
    - the bar magnet as an equivalent solenoid, the dipole field on the axis and the equator, and the torque on a bar
      magnet are **qualitative** for CBSE;
    - Gauss's law for magnetism (5.3) is in scope, because the 2026-27 sample paper asks it;
    - H and susceptibility (5.4) are NCERT-only;
    - there is no Earth's magnetism and no hysteresis in the reprint text.
  - **XII-6:**
    - motional emf (6.6) is not named by CBSE but is core for the entrance exams;
    - **CBSE places the AC generator in Ch 7**, while NCERT has it as 6.8;
    - eddy currents are an **Entrance extra** (JEE Main, NEET);
    - LR circuits are a JEE Advanced extra.
  - **XII-7:**
    - LCR is **phasors only** for CBSE;
    - the AC generator is taught here for CBSE;
    - LC oscillations are a **JEE Advanced extra**.
- **Sources:**
  - the 2026-27 NCERT reprint: `NCERT/Physics/extracted/leph1dd/leph104.pdf` to `leph107.pdf`, extracted to the
    gitignored `sources/_text/`;
  - never commit `NCERT/`, `sources/`, extracted text, PDFs or `.audit/`;
  - name no other book, author or publisher (ADR 0005).
- **Accuracy:**
  - constants come from `fact()` only (μ₀, e, mₑ, mₚ);
  - every material value or direction convention a question depends on is stated in it (direction of B, current and
    velocity: right-hand rules, ⊗/⊙);
  - CBSE numericals work out by hand;
  - each wrong option is the exact result of its named mistake;
  - wording is original, written as pattern twins.
- **Per-chapter floor (Phase 2 base bank):**
  - concepts for every CBSE line plus the extras;
  - lessons with an `exam` block per concept;
  - at least 18 cards;
  - at least 20 generators (XII-5: at least 12), across easy, medium and complex;
  - at least 20 hand-written questions (XII-5: at least 16), including assertion–reason, a derivation in order, and
    2-, 3- and 5-mark answers with marks per point;
  - one Discover lab;
  - the standard 13-level ladder;
  - the quick sheet and the syllabus lines.
- **Platform rules (1D, 2A):**
  - chapter modules export `marker = '__chapterModule:physics:<id>'`;
  - screens import `@centum/content-schema/lite` and `@centum/lab`;
  - the shell stays at 3 MB or less, and each chapter pack at 1 MB or less;
  - Zod stays jitless;
  - lab readouts name unavailable values (`unavailable` rules) instead of showing stand-in zeros.
- **Staging:**
  - a chapter ships only after its examiner's verdict, and stays in `content/src/staged.ts` until then;
  - rulings go in `docs/plans/rulings-2-<id>.md`;
  - examiners do not run `content:hash`; the executor runs it after merging;
  - worktree helpers pass the denylist **contents** in `ORIGINALITY_DENYLIST`.
- **Tooling:** files with TeX or regex backslashes are written with the Write or Edit tool only.

## Review Focus

1. **Directions and signs.** Force, field and induced-current directions (right-hand rules, Lenz's law) are stated
   unambiguously in every prompt. Answers that are directions use fixed choices (into or out of the page, ±x and so on).
   (Owner: Task 3 em-sim direction checks; Task 5 harness runs.)
2. **CBSE depth.** Qualitative-only lines (solenoid, dipole fields, torque on a bar magnet) have no CBSE-tagged numeric
   items. Entrance-only topics (charge motion in B, eddy currents, LR, LC) never reach CBSE levels. (Owner: the
   structural pool test, plus a per-chapter depth test in each `chapter.test.ts`.)
3. **AC phasors.** rms against peak values, phase leads and lags, and impedance at resonance are right in generators,
   figures and the lab, including the purely L or C cases with zero power. (Owner: Task 3 em-sim AC tests; examiner
   probes.)
4. **Lab readouts never show stand-ins.** Infinite reactance at f = 0, undefined power factor, and no induced current
   in a stationary loop are named, never shown as 0. (Owner: Task 2, an `unavailable` audit for each ported lab.)
5. **Offline and budgets with eight chapters and six labs.** Each chapter's pack is 1 MB or less, each lab's chunk is
   within the new lab budget, and the shell is 3 MB or less. (Owner: Tasks 1 and 7.)

---

### Task 1: Labs get their own marker and budget

**Files:**
- Modify:
  - `scripts/build-sw.mjs` and `scripts/build-sw.test.ts`;
  - `apps/web/src/ui/lab/models/*.ts`, so each lab module exports `labMarker = '__labModule:<id>'`.

**Interfaces:**
- `LAB_MARKER_PREFIX = '__labModule:'`.
- Lab chunks stay in the precached shell (labs must work offline), but they are counted against
  `LAB_BUDGET_BYTES = 60_000` each, and no longer against `LAZY_SHELL_BUDGET_BYTES`.
- `LAZY_SHELL_BUDGET_BYTES` goes back down to the measured value of the non-lab lazy chunks plus about 25%.
- The test build's partial-loader exemption is narrowed to the chunk that holds the `STAGED` list (the 2A deferred
  minor).

**Steps:**
- [ ] **Step 1:** Write the failing tests:
  - a lab chunk is counted against its own budget and reported by id;
  - a lab over budget fails the build;
  - the lazy budget ignores lab chunks;
  - in a test build, a second partial loader other than the staged one still fails.
- [ ] **Step 2:** Run them and watch them fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run them; they pass. `pnpm build:pages` and `build:pages:test` print each lab's size.
- [ ] **Step 5: Commit** `feat(build): labs have their own marker and budget`.

### Task 2: Port the four labs (models and renderers)

Ported from Lumen (`E:\Learn2\workspace2\ai_gitarea\cl_physics_engine`), the way 2A ported the optics labs:
- `lorentz`, for XII-4;
- `magmatter`, for XII-5;
- `induction`, for XII-6;
- `accircuit`, for XII-7.

Each gets its model in `@centum/physics-models` and its renderer in `@centum/lab-render`, with Lumen's tests, and is
registered lazily in `apps/web/src/ui/lab/registry.ts` with its lab marker (Task 1).

The helper reports each model's variables, params, outputs and layers, as the 2A report did. It also lists every
output the model sets to a stand-in value (0 for infinity, undefined or none), so the authors can add `unavailable`
rules for them.

**Steps:**
- [ ] **Step 1:** Port the tests, run them, and watch them fail.
- [ ] **Step 2:** Port the code.
- [ ] **Step 3:** Make it pass: `pnpm test`, `lint`, `typecheck` and `build:pages` within budgets.
- [ ] **Step 4: Commit** `feat(labs): magnetism, induction and AC models and renderers`.

### Task 3: `@centum/em-sim` and the AC figure scenes

**Files:**
- Create: `packages/em-sim/`, with tests.
- Modify:
  - `CIRCUIT_SCENES` in `packages/content-schema/src/types.ts`;
  - `packages/lab-render/src/figures.ts`, which draws the scenes;
  - the harness checks, if needed.

**Interfaces** (SI units; right-handed axes; a test for each):
- **`fieldOfLoop({ I, R, x })`:** B on the axis of a circular loop, found by numerical Biot–Savart integration over the
  loop.
- **`fieldOfWire({ I, d, length? })`:** B from a straight wire, finite or long, by the same integration.
- **`fieldOfSolenoid({ n, I, length, radius, x })`:** stacked loops. It is for Entrance items and the qualitative
  check only.
- **`forceOnCharge({ q, v: Vec3, E?: Vec3, B: Vec3 })`:** q(E + v × B).
- **`traceCharge({ q, m, v0: Vec3, B: Vec3, E?: Vec3, t, steps })`:** RK4 positions, from which radius, period and
  pitch are measured.
- **`forceBetweenWires({ I1, I2, d, length })`**, and **`torqueOnLoop({ I, N, A, B, angle })`**, which returns the
  torque and the magnetic moment.
- **`galvanometer({ G, Ig })`:** `toAmmeter(I)` gives the shunt and `toVoltmeter(V)` gives the series resistance.
  Both are checked by a DC solve through `@centum/circuit-sim`.
- **`emfFromFlux(phi: (t) => number, t)`:** a numerical derivative.
- **`motionalEmf({ B, l, v })`:** found from the flux change of a moving rod, never as Blv.
- **`acSeries({ R?, L?, C?, Vrms, f })`:** returns { Z, Irms, phase, powerFactor, power, VR, VL, VC }, computed with
  complex numbers. The rms values are checked by sampling one period.
- **`resonance({ L, C, R })`:** returns { f0, Q, bandwidth }.
- **`transformer({ Np, Ns, Vp, Ip? })`:** the ideal transformer.

**New circuit scenes:**
- `ac-r`, `ac-l`, `ac-c`, `lcr-series` and `transformer`;
- `galvanometer-shunt` and `galvanometer-series`.

As with every scene, it prints only the labels it is given.

**Steps:**
- [ ] **Step 1:** Write the failing tests:
  - B at the loop's centre is μ₀I/2R, and B for a long wire is μ₀I/2πd, both within 1e-6;
  - the RK4 radius is mv/qB, and the pitch for a helix is right;
  - the induced emf from a numerical dΦ/dt is right, with its sign;
  - an LCR circuit at resonance has Z = R, a power factor of 1, and VL = VC;
  - purely L or purely C draws zero average power;
  - the galvanometer conversions are confirmed by circuit-sim;
  - each scene draws its symbols and prints only the labels it is given.
- [ ] **Step 2:** Run them; they fail. **Step 3:** Implement. **Step 4:** Run them; they pass, the full suite passes,
  and the build stays within budgets.
- [ ] **Step 5: Commit** `feat(em): independent checks for magnetism, induction and AC; AC circuit scenes`.

### Task 4: Sources, syllabus lines and notes for the authors

- Extract `leph104` to `leph107` to `sources/_text/`, and check that the section headings are there.
- Add the CBSE lines for `phy12-04` to `phy12-07` to `content/src/syllabus/cbse12-physics.ts`, copied from the
  research table as 2A did, on main before the authors start.
- Write `docs/briefs/em-authoring.md` from the Task 2 and Task 3 reports:
  - each lab's variables and outputs, with its stand-in outputs;
  - the em-sim API and its conventions;
  - the new scenes and their label keys.
- **Commit.**

### Task 5: Author the four chapters (parallel helpers)

There is one author helper per chapter, in its own worktree. Each follows `docs/briefs/author-brief.md`,
`docs/briefs/em-authoring.md`, and the Global Constraints above.

Each chapter:
- is staged, never registered;
- exports its marker;
- adds `unavailable` rules for every stand-in output its lab shows (Review Focus 4);
- gets a `chapter.test.ts` that pins its floor, its depth tags and its CBSE-only levels.

The Discover labs are adapted from Lumen's `content/physics/magnetism/*.ts` and checked line by line against the
2026-27 text:
- `phy12-04.lab.lorentz`, which is Entrance in scope wherever it teaches charge motion in B. The CBSE Discover activity
  centres on the force on a moving charge and on a conductor.
- `phy12-05.lab.magnets`.
- `phy12-06.lab.induction`.
- `phy12-07.lab.lcr`.

Each has:
- Watch, with 6–10 steps;
- at least 3 Observe, 3 Predict, 1 Experiment, 3 Explain and 2 Challenge;
- a passing `checkLab`.

**Merge** (the executor): merge the four branches, resolve `staged.ts`, and get a green suite.

### Task 6: Independent examiners (parallel)

There is one examiner helper per chapter, following `docs/briefs/examiner-brief.md`, with the 2A differences:
- rulings go in a file per chapter;
- examiners do not run `content:hash`;
- the denylist contents are passed in through the environment.

The executor:
- merges each examiner's corrections;
- runs `content:hash`;
- records each verdict.

A chapter whose verdict is not "sound" stays staged and is reported to the owner.

### Task 7: Register, browser tests, review, release

- Register the examined chapters in book order, and update the tests that pin the registry.
- Browser tests:
  - each new lab in every one of its modes (the 2A deferred minor);
  - the lesson of each chapter;
  - offline play of a level in each chapter after Save Physics.
- `pnpm build:pages` prints 8 chapter packs and 6 labs, all within budget.
- A fresh reviewer does a final whole-branch review, followed by one fix pass.
- `node scripts/release.mjs`. The deploy waits for the 24-hour window unless the owner overrides it.
- Write the Outcome section and update the memory file.

## Exit

- XII-4 to XII-7 are live and examined.
- `release:check` passes, and coverage shows 0 missing lines for Ch 3–10.
- **Next:** Plan 2C, Electrostatics (XII-1 and XII-2, the rest of the 16-mark group), then Modern Physics (XII-11 to
  XII-13) and Semiconductors (XII-14). The Phase 2 practice modes come after 2C.

## Outcome (2026-11-28)

All 7 tasks are done on main. XII-4 Moving Charges and Magnetism, XII-5 Magnetism and Matter, XII-6 Electromagnetic
Induction and XII-7 Alternating Current are examined and registered. Each examiner's verdict was "sound after
corrections", with rulings in `docs/plans/rulings-2-phy12-0N.md`. Eight Class 12 chapters are now complete.

**What shipped:**
- **Labs and budgets:**
  - labs have their own build marker and a 60 KB budget each, and the shared lazy budget is back to 100 KB;
  - four labs ported from Lumen (`lorentz`, `magmatter`, `induction`, `accircuit`) became four Discover labs.
- **Checks and figures:**
  - `@centum/em-sim` re-solves every field, force, torque, meter, induction and AC answer numerically, never with the
    generator's formula;
  - seven new circuit scenes for AC circuits and meters.
- **Chapters:** 46 concepts, 101 cards, 112 generators, 124 hand-written questions, 13 storyboards, quick sheets and
  syllabus lines. Coverage shows 0 missing lines for Chapters 3–10.
- **Fixed along the way:**
  - lab explanations no longer double a unit (it was live in XII-9);
  - entrance-only Q and an old-edition swing period are hidden unless a lab asks for them;
  - a date-bound test and the content test timeout;
  - an offline test race;
  - the test build now accepts staged chapters again.
- **Scope change by ruling:** motional emf is taught as CBSE (XII-6 R2-01), and content-plan row 6 is updated.

**Checks:**
- 2,120 unit tests, including 200 examiner probes.
- 159 or more browser tests on phone, tablet and laptop, covering every Discover lab in every mode, each new lesson,
  and offline play of each chapter and of a lab.
- Chapter packs are 125–208 KB, labs 23–32 KB, and the shell is 2.33 MB of 3 MB.
- The originality audit is clean.

**Final review:** 0 Critical, 3 Important and 2 Minor findings. All three Important ones, plus one Minor in the same
code, were fixed test-first.

**Deferred minors:**
- A lab whose marker is lost falls silently into the lazy budget.
- XII-7's 1 Hz resonance window was kept by the examiner's ruling.

**Next:**
- the deploy (24-hour window or the owner's override);
- Plan 2C: Electrostatics (XII-1 and XII-2), then Modern Physics (XII-11 to XII-13) and Semiconductors (XII-14);
- then the Phase 2 practice modes.
