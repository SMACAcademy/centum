# Phase 2C: The Electrostatics Batch (XII-1, XII-2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Class 12 student can learn and practise the rest of the Electrostatics and Current group (16 marks):
- XII-1 Electric Charges and Fields;
- XII-2 Electrostatic Potential and Capacitance.

Each chapter ships the Phase 2 base bank with its own Discover lab, is examined, and works offline at
https://smacacademy.github.io/centum/.

**Architecture:** Plan 2B's process, unchanged:
- port two Lumen labs (`efield`, `capacitor`);
- extend the independent checker with electrostatics;
- add the figures the questions need;
- author both chapters in parallel helpers;
- examine each chapter independently;
- register them.

What is new:
- `@centum/em-sim` gains an electrostatics module. It re-solves by numerical routes, never with the textbook formula a
  generator used:
  - superposition of point charges;
  - fields and potentials of rings, lines, sheets and shells by summing many point elements;
  - Gauss flux by a surface integral;
  - capacitor networks by a nodal solve.
- A `ChargeFigure` kind draws point-charge arrangements (a line, a triangle, a square, a dipole) and prints only the
  labels it is given.
- New circuit scenes draw capacitor networks.

**Tech Stack:** As in 2B.

**Spec:**
- `docs/master-prompt.md` §5–7, §10 and §12;
- `docs/content-plan.md` §3.2 (rows 1–2) and §4;
- `docs/research/cbse-physics.md` (§3.1 rows 1–2, and the NCERT-vs-CBSE rows);
- `docs/house-rules-physics.md`;
- the briefs;
- the 2B plan's Outcome section.

## Global Constraints

- **Scope and depth:**
  - **XII-1:** Gauss's theorem is its **statement plus the three applications** (infinitely long straight wire,
    uniformly charged infinite plane sheet, uniformly charged thin spherical shell, field inside and outside). The
    quantisation and additivity of charge (1.4) are NCERT-only, so they are taught, but have no CBSE checkpoint item of
    their own.
  - **XII-2:** energy stored in a capacitor is **formula only, with no derivation** for CBSE (NCERT 2.15 derives it).
    Derivation items on that energy are Entrance only. Electrostatics of conductors and shielding (2.9) are in scope.
- **Sources:**
  - the 2026-27 reprint: `NCERT/Physics/extracted/leph1dd/leph101.pdf` and `leph102.pdf`, extracted to the gitignored
    `sources/_text/`;
  - commit no sources;
  - name no other book, author or publisher.
- **Accuracy:**
  - constants come from `fact()`: `k` (9 × 10⁹), `eps0`, `e`, `me`;
  - every prompt states the directions, signs and media it depends on;
  - CBSE numericals work out by hand;
  - each wrong option is the exact result of its named mistake;
  - wording is original.
- **Per-chapter floor:**
  - at least 18 cards;
  - at least 20 generators across easy, medium and complex;
  - at least 20 hand-written questions, including assertion–reason, a derivation in order, and 2-, 3- and 5-mark
    answers with marks per point (the 2026-27 sample paper's Q31 is a 5-mark capacitor question);
  - one Discover lab;
  - the standard 13-level ladder;
  - the quick sheet and the syllabus lines.
- **Platform rules (1D to 2B):**
  - chapter markers;
  - lab markers with the 60 KB per-lab budget;
  - screens import `lite` only;
  - Zod stays jitless;
  - an `unavailable` rule for every stand-in readout;
  - Explain cards may write units after placeholders (`fillQuantities` handles them).
- **Process:**
  - chapters are staged until examined;
  - rulings go in `docs/plans/rulings-2-<id>.md`;
  - examiners do not run `content:hash`;
  - helpers pass the denylist **contents** in `ORIGINALITY_DENYLIST`;
  - TeX and regex files are written with the Write or Edit tool only.

## Review Focus

1. **Signs and directions** of forces, fields and dipole moments in every prompt and figure. Direction answers are fixed
   choices. (Owner: Task 2 em-sim; the examiner probes.)
2. **CBSE depth.** There is no CBSE derivation item on capacitor energy. Gauss's-law items are the statement or the
   three applications only. (Owner: each `chapter.test.ts`; the structural pool test.)
3. **Superposition with several charges and continuous distributions.** Generators that use symmetry shortcuts agree
   with the numerical sum, including the field inside a shell (zero) and on the axis of a ring. (Owner: Task 2
   em-sim; probes.)
4. **Capacitor networks and dielectrics.** Series, parallel and mixed charge sharing, with the battery connected or
   disconnected when a dielectric is inserted, all agree with the nodal solve. (Owner: Task 2; probes.)
5. **Lab readouts.** No stand-in values, such as a field inside a conductor shown as a measured 0 where the model has
   no field, and no doubled units. (Owner: Task 1; the content-wide Explain test.)

---

### Task 1: Port the two labs (helper)

Port `efield` (for XII-1) and `capacitor` (for XII-2) from Lumen, as 2B ported its labs:
- the models go to `@centum/physics-models`, with Lumen's tests;
- the renderers go to `@centum/lab-render`, with Lumen's tests;
- each is registered lazily with `marker: '__labModule:<id>'`;
- `LAB_MODELS` in `content.test.ts` gains both;
- each lab stays within 60 KB.

The helper's report lists for each model:
- the variables, params, outputs and layers;
- every stand-in output, with the condition that flags it (adding a 0/1 flag where none exists);
- what is out of the 2026-27 reprint.

**Commit:** `feat(labs): electric field and capacitor models and renderers`.

### Task 2: Electrostatics checks and figures (helper)

**Files:**
- Create: `packages/em-sim/src/electrostatics.ts` and `capacitors.ts`, with tests.
- Create: the `ChargeFigure` kind (schema, scenes, lite export), its drawer in `@centum/lab-render` (`chargeFigure`,
  lazy like `circuitFigure`), and `apps/web/src/ui/rich/ChargeFigure.tsx` routed through `FigureView`.
- Modify: `CIRCUIT_SCENES` gains `cap-series`, `cap-parallel`, `cap-mixed` and `cap-battery`, drawn by the existing
  circuit drawer.

**Interfaces** (SI units, right-handed axes):
- **`fieldOfCharges(charges: { q, at: Vec3 }[], point)` and `potentialOfCharges(...)`:** superposition, with k from
  `fact()`.
- **`forceOnCharge(charges, index)`:** the vector sum on one charge.
- **`fieldOfRing({ Q, R, x })`, `fieldOfLine({ lambda, d, length? })`, `fieldOfSheet({ sigma, side, x })` and
  `fieldOfShell({ Q, R, r })`:** each is a sum over many point elements and agrees with the closed form to 1e-4 or
  better. The shell gives 0 inside to within 1e-6 of the outside value.
- **`gaussFlux(field: (p) => Vec3, surface: 'sphere' | 'cylinder' | 'box', dims)`:** a numerical surface integral.
- **`dipole({ q, d, E, angle })`:** returns { p, torque, energy }, with the torque found from the forces on the two
  charges.
- **`capacitorNetwork({ nodes, capacitors: { a, b, C }[], sources: { a, b, V }[] })`:** returns the charge on each
  capacitor, the node potentials and the total energy. It is a nodal solve with charge conservation at isolated
  nodes.
- **`chargeSharing({ C1, V1, C2, V2 })`:** two capacitors joined after charging, solved as a network. It returns the
  common potential and the energy lost.
- **`parallelPlate({ A, d, slab?: { t, K }, K? })`:** returns C, found from E = σ/ε₀ in each region, integrated to V.
  The battery-connected and battery-disconnected cases are helpers on top of this.

**ChargeFigure scenes:** `line`, `triangle`, `square` and `dipole`. Each places point charges at given positions, and
prints only the labels it is given: charge values, side lengths and the point P. It never draws the answer (a
resultant arrow only when it is labelled).

**Steps:**
- [ ] **Step 1:** Write the failing tests:
  - the closed forms;
  - zero inside a shell;
  - Gauss flux equals q/ε₀ for a sphere and a box around an off-centre charge;
  - a dipole torque of pE sin θ, with its direction;
  - a mixed network checked against a hand calculation;
  - the charge-sharing energy loss;
  - the slab capacitance;
  - each scene drawing only the labels it is given.
- [ ] **Step 2:** Run them; they fail. **Step 3:** Implement. **Step 4:** Run them; they pass, and so do the full
  suite and the build budgets.
- [ ] **Step 5: Commit** `feat(es): electrostatics checks, charge figures and capacitor scenes`.

### Task 3: Sources, syllabus lines and notes for the authors

- Extract `leph101` and `leph102`, and check their headings.
- Add the CBSE lines for `phy12-01` and `phy12-02` on main.
- Write `docs/briefs/es-authoring.md` from the Task 1 and Task 2 reports.
- **Commit.**

### Task 4: Author both chapters (parallel helpers)

Each helper follows the author brief, `es-authoring.md` and the Global Constraints. Each chapter is staged, exports
its marker, and has a `chapter.test.ts` pinning:
- the floor;
- the depth (no CBSE capacitor-energy derivation; Gauss limited to the statement and the three applications);
- CBSE-only levels.

The Discover labs are `phy12-01.lab.fields` and `phy12-02.lab.capacitors`, adapted from Lumen's
`content/physics/electrostatics/*.ts` and checked line by line against the 2026-27 text. Each has:
- Watch, with 6–10 steps;
- at least 3 Observe, 3 Predict, 1 Experiment, 3 Explain and 2 Challenge;
- `unavailable` rules;
- a passing `checkLab`.

The executor merges both branches.

### Task 5: Independent examiners (parallel)

The process is the same as 2B's: one examiner per chapter, rulings in a file per chapter, probes, and the
corrections merged. The executor then runs `content:hash` and records each verdict.

### Task 6: Register, browser tests, review, release

- Register both chapters in book order, and update the tests that pin the registry.
- `labs.spec.ts` covers both new labs in every mode, each lesson to its end, and offline play of a level in each
  chapter.
- The build prints 10 chapter packs and 9 labs, all within budget.
- A fresh reviewer does a final whole-branch review, followed by one fix pass.
- `node scripts/release.mjs`. The deploy waits for the 24-hour window unless the owner overrides it.
- Write the Outcome section and update the memory file.

## Exit

- XII-1 and XII-2 are live and examined, and all of Unit groups I–III (Ch 1–10) is complete.
- **Next:** Plan 2D, Modern Physics (XII-11 Dual Nature, XII-12 Atoms, XII-13 Nuclei) and Semiconductors (XII-14),
  then the Phase 2 practice modes.

## Outcome (2026-12-05)

All 6 tasks are done on main. XII-1 Electric Charges and Fields and XII-2 Electrostatic Potential and Capacitance are
examined and registered. Each examiner's verdict was "sound after corrections", with rulings in
`docs/plans/rulings-2-phy12-01.md` and `rulings-2-phy12-02.md`. Unit groups I–III (Class 12 Chapters 1–10) are
complete.

**What shipped:**
- **Labs:** `efield` and `capacitor`, ported from Lumen, became the Discover labs `phy12-01.lab.fields` and
  `phy12-02.lab.capacitors`, with `unavailable` rules for every stand-in readout.
- **Checks and figures:**
  - `@centum/em-sim` gains electrostatics and capacitors: point-charge superposition, rings, lines, sheets and shells
    summed from point elements, Gauss flux by surface integral, dipole torque from Σ r × F, and capacitor networks by
    a nodal solve. Each call states its constant (`'k'` or `'eps0'`, 0.13% apart).
  - `ChargeFigure` (line, triangle, square, dipole) and four capacitor circuit scenes.
- **Chapters:** 24 concepts, 55 cards, 61 generators, 71 hand-written questions, 15 storyboards, quick sheets and
  syllabus lines. Coverage shows 0 missing lines for Chapters 1–10.
- **Scope rulings:**
  - the cube-face flux q/6ε₀ is a CBSE use of Gauss's statement (XII-1 R2-01);
  - torque direction comes only from p × E with each prompt's axes (XII-1 R2-02);
  - quantisation has no CBSE tag (XII-1 R2-07);
  - E = −dV/dl stays CBSE, as the 2026-27 sample paper asks it (XII-2 R2-03);
  - the capacitor-energy derivation is Entrance only (XII-2 R2-01).
- **Fixed along the way:**
  - the two authors guessed each other's concept ids; a content test now checks every `buildsOn` link;
  - the Explain-card test covers staged chapters;
  - a LabRun test race that stopped the first deploy attempt: the tests clicked Finish before the store was ready
    (no active learner yet). The test store now opens late on purpose, and the tests wait for readiness.

**Checks:**
- 2,516 unit tests, including 107 examiner probes.
- 183 browser tests on phone, tablet and laptop, covering both new labs in every mode, both lessons to their end, and
  offline play of both chapters.
- Chapter packs are 125–235 KB, labs 23–32 KB, and the shell is 2.36 MB of 3 MB.
- The originality audit is clean (672 files).

**Final review:** 0 Critical, 1 Important and 6 Minor findings. The Important one (a charge on the Gaussian sphere
showed q_enc and Φ as fact) and one Minor graded up (the shift on leaving the plates held at 10 mm for a charge that
hits a plate) were fixed test-first.

**Deferred:**
- the `plane-flux` verify restates Φ = EA cos θ until em-sim has open-surface flux;
- the `electron-count` whole-number check always passes;
- `line-field` says "radially outward" though the prompt gives λ unsigned;
- the two chapters' template kits diverge (the XII-1 number reader misreads Unicode powers);
- no standing test ties the lab models to em-sim;
- platform asks: units µJ, J/m³, N m, C m and N m²/C; an em-sim shell potential; a lost lab marker going unnoticed;
  a direct write of plate charge, so the capacitor lab's slab activities quote their own numbers whatever the
  learner did first (XII-2 R2-09).

**Next:** Plan 2D, Modern Physics (XII-11 Dual Nature, XII-12 Atoms, XII-13 Nuclei) and Semiconductors (XII-14), then
the Phase 2 practice modes.
