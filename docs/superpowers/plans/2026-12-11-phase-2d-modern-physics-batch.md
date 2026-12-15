# Phase 2D: Modern Physics and Semiconductors (XII-11 to XII-14) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Class 12 student can learn and practise the last four Class 12 chapters (19 board marks):
- XII-11 Dual Nature of Radiation and Matter;
- XII-12 Atoms;
- XII-13 Nuclei;
- XII-14 Semiconductor Electronics: Materials, Devices and Simple Circuits.

Each chapter ships the Phase 2 base bank with its own Discover lab, is examined, and works offline at
https://smacacademy.github.io/centum/. With it, all 14 Class 12 Physics chapters are live.

**Architecture:** Plan 2C's process, unchanged, with one difference in where the labs come from. The owner decided on
2026-12-11 to keep Lumen and Centum as two separate apps: Lumen covers Class 6–12 discovery, and Centum covers
Class 11–12 exam preparation. Centum uses Lumen's lab engine only. The four labs are ported from the live
**SMACAcademy/lumen** at `2fe2ebc` (`E:\Learn2\workspace2\ai_gitarea\lumen`), not from the archived `cl_physics_engine`.
- `photoelectric` (physics-engine) for XII-11;
- `hydrogen` (chemistry-engine, the Bohr atom) for XII-12;
- `nucleus` (physics-engine) for XII-13;
- `semiconductor` (physics-engine) for XII-14.

The independent checker gains a `@centum/modern-sim` package. Its routes are numerical and never the generator's own
formula:
- photoelectric: the stopping potential found by bisection on an electron decelerating in a retarding field, with
  photon energy from E = hc/λ in SI units;
- de Broglie: λ from p found by integrating the electron's acceleration through a potential difference;
- Bohr: the orbit radius and speed found by solving the force balance and the angular-momentum condition together
  (root finding), the energy summed from KE and PE; spectral lines from level differences;
- nuclei: mass defect and binding energy from masses in kg with E = mc² (never the 931.5 MeV/u shortcut the generators
  use), and Q-values from mass differences;
- diodes: an ideal or offset-voltage diode solved in a circuit by case analysis; rectifier outputs sampled over a cycle.

**Tech Stack:** As in 2C.

**Spec:**
- `docs/master-prompt.md` §5–7, §10 and §12;
- `docs/content-plan.md` §4;
- `docs/research/cbse-physics.md` (§3.1 rows 11–14, the sample-paper map, and the NCERT-vs-CBSE rows 11–14);
- `docs/house-rules-physics.md`;
- the briefs;
- the 2C plan's Outcome section.

## Global Constraints

- **Scope and depth:**
  - **XII-11:** no section differences. Davisson–Germer is in neither text.
  - **XII-12:** hydrogen line spectra are **qualitative only** for CBSE: no CBSE numerical on a series wavelength
    (Rydberg) items. De Broglie's explanation of Bohr's second postulate is NCERT-only by name, **but the 2026-27 sample
    paper (Q21 B) asks it**, so it is examinable and tagged CBSE.
  - **XII-13:** radioactivity (13.6) and controlled thermonuclear fusion (13.7.3) are NCERT-only: taught, with no CBSE
    checkpoint item. The potential-energy-versus-separation graph for a nucleon pair (nuclear force) is CBSE: the 2026
    board paper asked it.
  - **XII-14:** energy bands are **qualitative only** for CBSE. Zener, LED, photodiode, solar cell, transistor and logic
    gates are in neither text: nothing on them.
- **Sources:** `NCERT/Physics/extracted/leph2dd/leph203.pdf` to `leph206.pdf`, extracted to the gitignored
  `sources/_text/`. Commit no sources. Name no other book, author or publisher.
- **Accuracy:**
  - constants come from `fact()`: `h`, `c`, `e`, `me`, `mp`, plus new facts `mn`, `u` (in kg) and `uMeV` (931.5) as
    the reprint states them; every prompt states the values it expects a learner to use (h = 6.63 × 10⁻³⁴ J s,
    1 u = 931.5 MeV/c² and so on);
  - CBSE numericals work out by hand; each wrong option is the exact result of its named mistake; wording is original.
- **Per-chapter floor:** at least 18 cards; at least 20 generators across easy, medium and complex; at least 20
  hand-written questions, including assertion–reason, a derivation in order (XII-12: the Bohr radius or energy; XII-14:
  the rectifier), and 2-, 3- and 5-mark answers with marks per point; one Discover lab; the standard 13-level ladder;
  the quick sheet and the syllabus lines (on main already, commit ddc0778).
- **Platform rules (1D to 2C):** chapter markers; lab markers with the 60 KB per-lab budget; screens import `lite`
  only; Zod stays jitless; an `unavailable` rule for every stand-in readout; every `buildsOn` link names a real concept
  (content test); Explain cards may write units after placeholders.
- **Process:** chapters are staged until examined; rulings go in `docs/plans/rulings-2-<id>.md`; examiners do not run
  `content:hash`; helpers pass the denylist **contents** in `ORIGINALITY_DENYLIST`; TeX and regex files are written with
  the Write or Edit tool only. Screen tests wait for store readiness before acting.

## Review Focus

1. **Units and powers of ten.** eV against J, nm against m, MeV/u against kg: every prompt names its units, and the
   checker works in SI so a wrong conversion in a generator cannot agree with it.
2. **CBSE depth.** No CBSE numerical on line-spectrum wavelengths, no CBSE item on radioactivity or controlled fusion, and
   energy bands only qualitatively. (Owner: each `chapter.test.ts`; the structural pool test.)
3. **Graphs read as data.** Stopping potential against frequency (slope h/e, intercept), photocurrent against voltage
   for two intensities or frequencies, BE per nucleon against A, nucleon-pair potential energy against r, and the diode
   I–V curve: every figure's shape and every number read off it agrees with the model.
4. **Lab readouts.** No stand-in values: no photocurrent shown below threshold as a measured 0 where the model has none,
   no stopping potential below threshold, no orbit for n = 0, no reverse current for an ideal diode shown as measured.
5. **Rectifier and diode signs.** Forward and reverse bias, the output polarity of half- and full-wave rectifiers, and
   which diode conducts in each half-cycle.

---

### Task 1: Port the four labs (helper)

Port `photoelectric`, `hydrogen`, `nucleus` and `semiconductor` from SMACAcademy/lumen@2fe2ebc as 2B and 2C ported
theirs: models to `@centum/physics-models` (constants from `@centum/facts`), renderers to `@centum/lab-render`, each
registered lazily with `marker: '__labModule:<id>'`, `LAB_MODELS` in `content.test.ts` gaining all four, each lab
within 60 KB. The report lists, for each model, the variables, params, outputs and layers; every stand-in output with
the condition that flags it (adding a 0/1 flag where none exists); and what is outside the 2026-27 reprint.

**Commit:** `feat(labs): photoelectric, hydrogen, nucleus and semiconductor models and renderers`.

### Task 2: Modern-physics checks and figures (helper)

- Create `packages/modern-sim` (`@centum/modern-sim`) with the routes in Architecture, each tested against a hand
  calculation and against the reprint's own stated results where the text gives them.
- Add facts `mn`, `u`, `uMeV` and any others the routes need, each with its source line.
- Figures:
  - a `LevelsFigure` kind (`type: 'levels'`): energy levels with labelled n and energies, and transition arrows only
    when labelled;
  - a `CurveFigure` kind (`type: 'curve'`) for the five graphs in Review Focus 3, drawn from params (axes, intercepts,
    slopes, two curves for two intensities), never printing the quantity asked;
  - `CIRCUIT_SCENES` gains `diode-forward`, `diode-reverse`, `half-wave` and `full-wave`, drawn by the circuit drawer.

**Commit:** `feat(modern): modern-physics checks, level and curve figures, diode scenes`.

### Task 3: Notes for the authors

Write `docs/briefs/modern-authoring.md` from the Task 1 and Task 2 reports. **Commit.**

### Task 4: Author the four chapters (parallel helpers)

One helper per chapter, as in 2C: the author brief, `modern-authoring.md` and the Global Constraints. Each chapter is
staged, exports its marker, and has a `chapter.test.ts` pinning the floor, the depth rules and CBSE-only levels. Each
Discover lab (`phy12-11.lab.photoelectric`, `phy12-12.lab.atom`, `phy12-13.lab.nucleus`,
`phy12-14.lab.semiconductor`) is adapted from Lumen's world for that chapter and checked line by line against the
2026-27 text, with Watch (6–10 steps), at least 3 Observe, 3 Predict, 1 Experiment, 3 Explain and 2 Challenge,
`unavailable` rules and a passing `checkLab`.

### Task 5: Independent examiners (parallel)

One examiner per chapter, rulings in a file per chapter, probes, corrections merged; then `content:hash` and the
verdicts recorded.

### Task 6: Register, browser tests, review, release

- Register the four chapters in book order and update the tests that pin the registry.
- `labs.spec.ts` covers the four new labs in every mode, each lesson to its end, and offline play of a level in each.
- The build prints 14 chapter packs and 13 labs, all within budget.
- A fresh reviewer does a final whole-branch review, followed by one fix pass.
- `node scripts/release.mjs` inside the daily window.
- Write the Outcome section and update the memory file.

## Exit

All 14 Class 12 Physics chapters are live and examined. **Next:** the Phase 2 practice modes, then Class 11. A shared-engine plan (a pinned copy of Lumen's engine in place of
Centum's hand-ported models) follows Plan 2D.

## Outcome (2026-12-15)

- **Shipped to main (not yet deployed):** XII-11 Dual Nature, XII-12 Atoms, XII-13 Nuclei and XII-14 Semiconductor Electronics are registered, so all 14 Class 12 Physics chapters are in the app.
  - Four labs: `photoelectric`, `hydrogen`, `nucleus` and `semiconductor`.
  - The independent checker `@centum/modern-sim`, plus the `levels` and `curve` figure kinds and the diode circuit scenes.
- **Examiners:** all four ruled ready after corrections (`docs/plans/rulings-2-phy12-11.md` to `-14.md`).
  - The Bohr lab now reads the reprint's −13.6, −3.40 and −1.51 eV, and the CBSE lab hides the series limit.
  - The harness pronoun rule reads prose only.
  - The nucleus lab draws only the chosen reaction.
  - The depletion layer is now about 0.1 µm.
  - `parallel-branches` moved to Entrance.
- **Platform fix:** the numeric() repeat filter's absolute 1e-9 floor dropped small wrong options in XII-1, 3 and 5–10. All eight kits now use `content/src/kit/repeats.ts` `sameValue`, and four templates now show the options they always named.
- **Final review:** a fresh reviewer found nothing Critical. Five findings were fixed test-first, each failing before its fix:
  - photocurrent graphs, with a new test that every curve and levels scene is used, and a figure on a long answer's model point;
  - the breakdown-rating tag and wording;
  - fission values taken from the drawn curve;
  - Explain cards gated on their own view;
  - dynamic-resistance points placed on the labelled currents.

  Deferred minors and rulings are in the ledger.
- **Numbers:** 403 templates pinned; syllabus coverage 14 chapters with 0 missing lines; 3275 unit tests; 207 browser tests before the fix pass; originality audit 0 findings; 13 labs, each within 60 KB.
- **Next:** the shared-engine plan (a pinned Lumen engine; the parked branch at 5113e41), then the Phase 2 practice modes, Class 11 Physics, and after that Maths.
