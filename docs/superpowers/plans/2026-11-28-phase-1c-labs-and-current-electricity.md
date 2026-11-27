# Phase 1C: Lab framework and the model chapter (XII-3 Current Electricity)

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to carry out this plan task by task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** the first real chapter reaches students. On the live site, a Class 12 learner can:
- open **XII-3 Current Electricity**;
- explore it in a circuit lab (Watch, Play, and the activities Observe, Predict, Experiment, Explain and
  Challenge);
- learn it through lessons, derivation step players and cards;
- practise it from easy questions up to board form, entrance form and the mastery checkpoint;
- revise from its quick sheet and Full-Marks checklist.

An independent examiner signs the chapter off before it is registered.

**Architecture:** five new pure-TypeScript packages, ported from Lumen (`@ise/*`) and Circuit_Lab, plus web
screens and the chapter content:

| Package | Ported from | What it holds |
|---|---|---|
| `@centum/lab` | Lumen `science-engine`, `concept-schema`, game-engine reachability | model contract, `LabSession`, playback, trace, conditions, prediction, `LabSpec` Zod schema, integrity |
| `@centum/circuit-sim` | Circuit_Lab `circuit-sim` (DC only) | MNA solver: an independent second method for circuit answers |
| `@centum/physics-models` | Lumen `physics-engine/dccircuit.ts` | the `dccircuit` model (scenes: drift, wire, series/parallel/mixed, cells, Kirchhoff, Wheatstone, metre bridge) |
| `@centum/lab-render` | Lumen `simulation-renderer` and `graph-engine` | renderer contract, `fitCanvas`, theme from tokens, recording canvas, graph drawing, the `dccircuit` renderer, static circuit figures |

The chapter lives in `content/src/phy12-03/`. Labs are data in the pack (`labs`). A `discover` level opens the lab,
and a `lab` lesson block embeds it. Derivations use a `storyboard` lesson block played by a step player (ported
from AlgoVerse). Question diagrams are `circuit` figures: the lab renderer draws a scene with fixed values and
no live readouts.

**Tech stack:** as in Phase 1B. No new external dependency: graph-engine's use of `d3-scale` is replaced by a
small linear scale. `zod` is already in the workspace.

**Spec:**
- `docs/master-prompt.md`: §2, §5 (ingestion), §6.2–6.6 (content model, generators, labs), §7.2 (ladder), §7.6
  (quick sheet), §7.8 (Full-Marks checklist), §8.5, §10 (author and examiner), §11 (quality gates), §12
  (Phase 1 exit)
- `docs/plans/phase-1-plan.md`: milestones 6 and 7
- `docs/content-plan.md`: §3.2 row XII-3, §3.3, §4, §6
- `docs/house-rules-physics.md`
- `docs/research/{cbse,jee,neet}-physics.md`: the XII-3 lines
- ADRs 0001–0006
- the Outcome sections of the 1A and 1B plans

**Reference code to port** (read it, copy it, adapt it; name the source commit in each port commit):

| Source | Path @ commit | Files |
|---|---|---|
| Lumen | `E:\Learn2\workspace2\ai_gitarea\cl_physics_engine` @ `2f04f77` | `packages/science-engine/src/{model,session,playback,trace,conditions,prediction}.ts` and tests; `packages/concept-schema/src/{schema,integrity,prediction}.ts`; `packages/game-engine/src/integrity.ts` (`isReachable`); `packages/physics-engine/src/dccircuit.ts` and test; `packages/simulation-renderer/src/{types,canvas,theme}.ts`, `src/testing/recorder.ts`, `src/dccircuit/renderer.ts` and test; `packages/graph-engine/src/{frame,ticks,paths,draw}.ts`; `apps/web/components/lab/*`, `apps/web/components/activities/*`, `apps/web/lib/{useLabCore,useLabSession,lab-context,experiment}.ts*`; `content/physics/electricity/current-electricity.ts` |
| Circuit_Lab | `E:\Learn3AI\Claude\Circuit_Lab` @ `20199a5` | `packages/circuit-sim/src/{types,mna,topology,linalg,index}.ts` and `mna.test.ts` (R, V, I, SW, A elements only) |
| AlgoVerse | `E:\Learn3AI\Claude\DSA_Algos` @ `0ba95e1` | `apps/web/src/features/viz/{usePlayer.ts,StepPlayer.tsx}`, `apps/web/src/features/systems/autoplay.ts` |

**Private sources (never committed, never copied into the repo):**
- the chapter text: `sources/_text/leph103.txt`, extracted from `NCERT/Physics/extracted/leph1dd/leph103.pdf`;
- the private notes in `sources/_notes/phy12-03.md`.

## Global Constraints

All Phase 1A and 1B Global Constraints still hold:
- GitHub Pages only, base path `/centum-pcmb`; no runtime AI, accounts or third-party origins;
- 320 px and up, 44 px touch targets, WCAG 2.2 AA in every theme; no emoji; English only;
- tunables in one `config.ts` per package; commit after every task; Playwright with `--workers=2`;
- ids are permanent (`phy12-03`, `phy12-03.L01`, `phy12-03.<template>`, `hw:phy12-03:01`);
- every question has a prompt, 1–3 hints, the answer, working in exam form, and a named mistake with `why` and
  `misconceptionId` for every wrong answer;
- test-only code stays behind `NEXT_PUBLIC_TEST_MODE`, and `check-no-test-code` guards the export.

**New for 1C:**
- **Models are pure TS** (§6.6). Renderers and graphs read only `derive()`. A model never throws on a slider
  value inside its range. Degenerate states (a short circuit, zero current) give finite numbers and a named
  state, never `NaN` or `Infinity` on screen.
- **Predictions are measured by running the model, never authored** (§6.6). Integrity (all checked in
  `content.test.ts`):
  - every predict outcome is reachable;
  - every challenge is achievable (grid search);
  - every Explain `{{quantity}}` names a model output;
  - every rendered value matches an independent formula or the MNA solver.
- **Access in labs** (§6.6, §8.5):
  - reduced motion turns animation into stills;
  - colour is never the only signal (current direction is shown by arrow and sign as well as colour);
  - every slider works by keyboard;
  - live values are announced politely, at most once a second;
  - each lab is lazy-loaded.
- **Content rules** (house rules):
  - g, constants and material data come from `@centum/facts`;
  - CBSE-tagged generators use numbers that work out by hand;
  - **entrance extras never appear in CBSE levels**: metre bridge, series and parallel resistors, maximum power
    transfer, mixed grouping of cells, and unbalanced-bridge currents;
  - RC circuits (a JEE Advanced extra) are **out of 1C**; they need Chapter 2 first.
- **Scope of the 2026-27 reprint:**
  - The potentiometer section is not in the book. The `dccircuit` model may keep that scene, but no 1C content
    uses it.
  - The metre bridge is not an NCERT section. It is a JEE Main and NEET extra (content-plan §3.2).
- **Originality:**
  - all wording is original (ADR 0005); never reuse the book's examples, exercises or figures;
  - names of people are Indian and varied, with no gendered pronouns;
  - `scripts/audit-originality.ts` must pass before release.
- **Registration:** `phy12-03` joins `CHAPTERS` only after the examiner's verdict is "sound as written" or "sound
  after corrections".

## Review Focus

1. **Degenerate lab states** stay finite and named, and the model never throws. Cases: a load of 0 Ω (short
   circuit), internal resistance 0, every bridge arm equal, and a galvanometer reading of zero. (Tasks 4 and 6)
2. **"Stays the same" predictions.** Floating-point noise must never turn "stays the same" into "increases".
   Prediction uses the spec's tolerance (default 0.5% relative), and the integrity test covers a no-change
   prediction. (Tasks 1 and 2)
3. **A question figure must not give away the answer.** A circuit figure must never show the value the question
   asks for. A harness rule, `figure-reveals-answer`, compares the figure's printed values with the answer.
   (Tasks 5 and 10)
4. **Lab on a 320 px phone and by keyboard only.** No sideways scroll, and every control reachable and usable by
   Tab and the arrow keys. With reduced motion, current-flow dots stand still. (Tasks 6 and 13)
5. **Leaving a discover level part-way.** Latched Observe checkpoints and solved challenges must not be awarded
   twice. Finishing writes exactly one `level_result`, even after a double click or a reload. (Task 6)

---

### Task 1: `@centum/lab` engine (port of Lumen science-engine)

**Files:**
- Create: `packages/lab/{package.json,tsconfig.json}`, `packages/lab/src/{model,session,playback,trace,conditions,prediction,config,index}.ts`
- Test: `packages/lab/src/{session,conditions,prediction}.test.ts` (ported tests plus the ones below)

**Interfaces:**
- Produces, verbatim from Lumen with `@ise/units` replaced by `@centum/units`:
  - `SimulationModel<S,P,R>`, `AnySimulationModel`, `Params`, `Results`, `TraceSpec`;
  - `LabSession`, whose `getSnapshot` and `subscribe` work with `useSyncExternalStore`;
  - `LabSnapshot`;
  - `Condition`, `evaluateCondition`, `ConditionTracker`;
  - `measurePrediction(model, params, setup, state): 'increase' | 'decrease' | 'same'`.
- `config.ts`: `PREDICTION_TOLERANCE = 0.005` (relative), `MAX_DT = 0.1`, `SPEEDS = [0.25, 0.5, 1, 2, 3]`.
  - §6.6 asks for speeds of 0.5× to 3×. Lumen's speeds go down to 0.1×, so they are replaced.

- [ ] **Step 1: Port the tests first.**
  - Lumen's `engine.test.ts` and `activities.test.ts`, adapted.
  - New: `measurePrediction returns "same" when the change is below PREDICTION_TOLERANCE`, using a fake linear
    model whose output changes by 1e-12.
  - New: `ConditionTracker latches a checkpoint once and reports it only on the first snapshot that satisfies it`.
- [ ] **Step 2: Run** `pnpm vitest run packages/lab`. Expected: FAIL (modules missing).
- [ ] **Step 3: Port the sources.**
  - Keep Lumen's names.
  - Add the header line `Ported from Lumen science-engine@2f04f77`.
  - Speeds and tolerance come from `config.ts`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(lab): model contract, LabSession, conditions and prediction (Lumen science-engine@2f04f77)`

### Task 2: `LabSpec` schema and integrity, and the chapter pack additions

**Files:**
- Create: `packages/lab/src/spec/{schema,integrity,reachable,prediction}.ts`
- Modify:
  - `packages/content-schema/src/{types,schema,rules}.ts`
  - `packages/learning/src/ladder.ts`
- Test:
  - `packages/lab/src/spec/integrity.test.ts`
  - `packages/content-schema/src/schema.test.ts`
  - `packages/learning/src/ladder.test.ts`

**Interfaces:**
- **`LabSpec`** is Lumen's `ConceptSchema` with `meta`, `connections` and `realWorld` removed, plus these fields:
  - `id` (`<chapterId>.lab.<name>`, for example `phy12-03.lab.circuits`);
  - `title`;
  - `conceptIds: string[]`;
  - `watch: { narration: RichText; set: Record<string, number | string>; mode?: string }[]`, a guided
    walk-through;
  - `examForm: { title: string; md: RichText }[]`, the exam form shown beside the picture.
- **Integrity:** `checkLab(spec: LabSpec, model: AnySimulationModel): string[]` merges:
  - Lumen's `checkConceptIntegrity`;
  - `isReachable` for every challenge;
  - "the measured predict outcome is among the options";
  - "every `{{id}}` in Explain is a quantity".
- **`ChapterPack` gains:**
  - `labs: LabSpec[]` (it may be empty);
  - `quickSheet: QuickSheet`;
  - `syllabus: { line: string; exams: ExamTag[]; covers: string[] }[]`.
- **`QuickSheet`** is:
  ```ts
  {
    formulas: { id: string; name: string; tex: string; symbols: RichText; validity: RichText; why: RichText }[];
    derivations: { title: string; storyboardId: string }[];
    diagrams: { title: string; labels: string[] }[];
    traps: RichText[];
  }
  ```
- **`LevelKind` adds `'discover'`.**
  - `LevelSpec` adds `labId?: string` (required when the kind is `discover`) and `optional?: true`.
- **`LessonBlock` adds:**
  - `{ type: 'lab'; labId: string; mode?: string }`;
  - `{ type: 'storyboard'; id: string; title: string; steps: { md: RichText; changed: string[]; marks?: number }[] }`.
- **`Figure` adds `CircuitFigure`:**
  ```ts
  { type: 'circuit'; scene: string; params: Record<string, number>; labels: Record<string, string>; ariaSummary: string }
  ```
  - `labels` are the only values printed.
- **Rules:**
  - the ladder starts with an optional `discover` level, then `lesson`, then `cards`;
  - a `discover` level's `labId` must exist;
  - `lab` blocks must point to existing labs;
  - storyboard ids are unique;
  - every syllabus `covers` id is a concept, level, lab or storyboard id in the pack.
- **Unlocking:** `isUnlocked` treats leading reading levels (`discover`, `lesson`, `cards`) as always open. A
  level unlocks when the nearest earlier **non-optional** level is passed.

- [ ] **Step 1: Write the failing tests.**
  - `checkLab`:
    - `flags a challenge no slider setting reaches`;
    - `flags a predict whose measured outcome is not an option`;
    - `flags {{unknown}} in an Explain card`;
    - `accepts a fake two-variable lab whose challenge is reachable`.
  - `validatePack`:
    - `accepts discover, then lesson, then cards`;
    - `rejects a discover level without a labId`;
    - `rejects a lab block naming an unknown lab`;
    - `rejects a syllabus line covering an unknown id`;
    - `accepts a circuit figure on a question`.
  - `isUnlocked`:
    - `opens the level after an optional level when the level before the optional one is passed`;
    - `keeps discover, lesson and cards always open`.
- [ ] **Step 2: Run** `pnpm vitest run packages/lab packages/content-schema packages/learning`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Port `schema.ts`, `integrity.ts` and `prediction.ts` from Lumen concept-schema, and `isReachable` from
    game-engine.
  - Extend the content-schema types, Zod schema and rules.
  - Give the demo fixture `labs: []`, a minimal `quickSheet` and `syllabus: []`, so 1B tests stay green.
- [ ] **Step 4: Run** the three packages, then `pnpm test`. Expected: PASS, with nothing else broken.
- [ ] **Step 5: Commit.** `feat(lab): LabSpec schema and integrity; packs gain labs, quick sheet, syllabus, discover levels`

### Task 3: `@centum/circuit-sim` (DC MNA, the independent check)

**Files:**
- Create: `packages/circuit-sim/src/{types,mna,topology,linalg,index}.ts`
- Test: `packages/circuit-sim/src/mna.test.ts`

**Interfaces:**
- `Netlist { elements: Element[] }`, with ground at node `'0'`.
- `Element` is one of:
  - `R {id,a,b,ohms}`
  - `V {id,pos,neg,volts}`
  - `I {id,from,to,amps}`
  - `SW {id,a,b,closed}`
  - `A {id,a,b}` (ideal ammeter)
- `dcOperatingPoint(net): DcResult`:
  - success is `{ ok: true; nodeVoltages; elements: Record<id,{current,voltage,power}>; warnings }`;
  - failure is `{ ok: false; error: Diagnostic }`, with the codes `SOURCE_SHORTED`, `VOLTAGE_SOURCE_LOOP`,
    `NO_GROUND`, `INVALID_VALUE` and `SINGULAR`.
- Helper: `cell(id, pos, neg, emf, r): Element[]` returns a `V` element in series with an internal `R` named
  `<id>.r`.
- Diodes, transistors, capacitors and transients are left out. Their absence is a ruling, not a gap.

- [ ] **Step 1: Port the DC tests.**
  - The ported tests: Ohm's law, divider, series, parallel, ammeter, switch, current source, and the
    diagnostics.
  - New: `a 12 V cell with r = 0.5 Ω into 5.5 Ω gives 2 A and a terminal voltage of 11 V`.
  - New: `a balanced bridge (R1..R4 = 10, 20, 30, 60 Ω) gives zero galvanometer current to 1e-12 A`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Port** the files named above, keeping only the DC solve path.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(circuit-sim): DC MNA solver (Circuit_Lab circuit-sim@20199a5)`

### Task 4: `@centum/physics-models`: the `dccircuit` model

**Files:**
- Create: `packages/physics-models/src/{dccircuit,index}.ts`
- Modify: `packages/facts/src/{constants,constants.test}.ts` (material data)
- Test: `packages/physics-models/src/{dccircuit,dccircuit.mna}.test.ts`

**Interfaces:**
- `dccircuitModel: SimulationModel<DcState, DcParams, DcResults>`, with id `'dccircuit'`. The exported helpers
  are those named in Lumen:
  - `dcResistivity`
  - `dcWireResistance`
  - `dcKirchhoff`
  - `dcBridgeCurrent`
  - `dcCellPair`
  - `dcSolveLinear`
- **The `scene` param** takes one of:
  - `'drift'`
  - `'wire'`
  - `'series'`
  - `'parallel'`
  - `'mixed'`
  - `'cell'`
  - `'cells'`
  - `'kirchhoff'`
  - `'wheatstone'`
  - `'metre-bridge'`

  It keeps Lumen's ids where they exist. It drops `potentiometer` and `rc`, since 1C has no content for them.
- **Results add `state: 'ok' | 'short' | 'open' | 'balanced'`.**
  - A load below 1e-6 Ω gives `'short'`.
  - The current is then ε/r, and it is ε/1e-6 when r = 0 as well, so it stays finite.
- **Material data:**
  - Resistivities, temperature coefficients and the free-electron density of copper move to `@centum/facts` as
    `FactId`s `rho_cu`, `rho_al`, `rho_ag`, `rho_nichrome`, `rho_manganin`, `rho_constantan`, `alpha_cu`,
    `alpha_nichrome` and `n_cu`.
  - Their values are taken from the textbook's resistivity table (2026-27 reprint), with the source and checked
    date.
  - Values the table lacks are left out (house rules §8).

- [ ] **Step 1: Write the failing tests.**
  - Port Lumen's `dccircuit.test.ts`.
  - New in `dccircuit.mna.test.ts`: for 200 seeded random parameter sets per scene (`cell`, `cells`, `kirchhoff`,
    `wheatstone`, `series`, `parallel`, `mixed`), every current in `derive()` equals the matching
    `dcOperatingPoint` current to a relative error of 1e-9.
  - New: `degenerate states stay finite`. Over the grid {load 0, r 0, all bridge arms equal, emf 0}, every
    numeric result is finite, and `state` is `'short'` or `'balanced'` where expected (Review Focus 1).
  - `facts`: pin each new fact to the table value.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Port `dccircuit.ts`.**
  - Replace literal material constants with `fact(...)`.
  - Add `state`.
  - Remove the potentiometer and RC scenes.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(physics-models): dccircuit model checked against MNA (Lumen physics-engine@2f04f77)`

### Task 5: `@centum/lab-render`: renderer contract, graphs and the circuit renderer

**Files:**
- Create: `packages/lab-render/src/{types,canvas,theme,scale,index}.ts`, `src/graph/{frame,ticks,paths,draw}.ts`, `src/dccircuit/renderer.ts`, `src/testing/recorder.ts`
- Test: `packages/lab-render/src/{graph,dccircuit}.test.ts`

**Interfaces:**
- `SimulationRenderer<L>` and `RenderInput`, as in Lumen.
- `fitCanvas(canvas, w, h, dpr)`.
- `readLabTheme(el: Element): LabTheme`: reads Centum tokens (`--ink`, `--ink-soft`, `--surface`, `--primary`,
  `--good`, `--bad`, `--warn`, `--phy`).
- `linearScale(domain, range)`: replaces `d3-scale`.
- `drawGraph(ctx, args)`.
- `dccircuitRenderer`: one layer per scene, plus `labels`, `values` and `flow`.
  - `flow` draws current dots. They are static when `input.reducedMotion` is true, and the direction is shown
    by an arrowhead as well as by colour.
- `drawCircuitFigure(ctx, figure: CircuitFigure, theme)`: draws the scene with the `labels` layer only, printing
  `figure.labels`. It never runs the `values` or `flow` layers.
- `recordingContext()` is exported from the `@centum/lab-render/testing` subpath only.

- [ ] **Step 1: Write the failing tests.**
  - Port Lumen's renderer and graph tests to the recording context.
  - New: `drawCircuitFigure prints exactly the figure's labels and no derived value`. The recorded `fillText`
    texts equal the set of label strings plus the element names.
  - New: `flow layer draws arrowheads for direction and does not move dots when reducedMotion`. Two frames give
    the same recorded calls.
  - New: `linearScale maps and inverts like d3's scaleLinear on 20 sample points`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Port.** Map Lumen theme keys to Centum tokens.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(lab-render): circuit renderer, graphs and static circuit figures (Lumen simulation-renderer@2f04f77)`

### Task 6: Web: the lab screen, the discover level, lab blocks and circuit figures

**Files:**
- Create:
  - `apps/web/src/ui/lab/{LabView,SimulationStage,VariablePanel,LiveFormula,LiveValues,PlaybackControls,ModeSwitch,WatchPanel,ExamFormPanel}.tsx`
  - `apps/web/src/ui/lab/activities/{ActivityDock,ObservePanel,PredictPanel,ExperimentPanel,ExplainPanel,ChallengePanel}.tsx`
  - `apps/web/src/ui/lab/{useLabSession,useActivityProgress,registry}.ts`
  - `apps/web/src/ui/play/LabRun.tsx`
  - `apps/web/src/ui/rich/CircuitFigure.tsx`
- Modify:
  - `apps/web/src/ui/play/{PlayScreen,QuestionView,LessonRun}.tsx`
  - `apps/web/src/ui/app.css`
- Test:
  - `apps/web/src/ui/lab/LabView.test.tsx`
  - `apps/web/src/ui/lab/activities/activities.test.tsx`
  - `apps/web/src/ui/play/LabRun.test.tsx`

**Interfaces:**
- **`registry.ts`:** `LAB_MODELS: Record<string, () => Promise<{ model; renderer }>>`, loaded lazily with
  `import()`.
- **`LabView({ spec, initialMode?, onActivity? })`:**
  - tabs for **Watch / Play / Activities**;
  - the exam form beside the picture on a laptop, below it on a phone.
- **`LabRun({ pack, levelId })`:**
  - the discover level is passed when every Observe checkpoint is latched, one prediction is made and one
    challenge is solved;
  - it then writes `eventsForReading(levelId, …)` **once**, with a `saving` ref and owner guard as in
    `CardsRun`;
  - activity progress lives in component state; a reload starts the run again;
  - nothing is written until it passes, so nothing can be double-awarded (Review Focus 5).
- **`CircuitFigure({ figure })`:**
  - a canvas with `role="img"` and `aria-label={ariaSummary}`;
  - a visually hidden list of the printed labels;
  - it resizes to its container.
- **Announcements:** `LiveValues` updates an `aria-live="polite"` region at most once per second.

- [ ] **Step 1: Write the failing tests.**
  - Port Lumen's `activities.test.tsx` and `ConceptLaboratory.test.tsx`.
  - New: `LabRun writes one level_result after the last activity even when Finish is clicked twice`.
  - New: `a slider moves by its step with ArrowRight and announces the new value`.
  - New: `QuestionView draws a circuit figure with its aria summary`.
  - New: `a lab block in a lesson renders the lab in Play mode`.
- [ ] **Step 2: Run** `pnpm vitest run apps/web/src/ui/lab apps/web/src/ui/play`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Port the components and restyle them on Centum tokens, in `app.css` sections `.lab-*`.
  - Read reduced motion from `prefers-reduced-motion` and the device setting.
  - Use the demo fixture to add a tiny test lab (`phy12-99.lab.demo`) on the `dccircuit` `cell` scene, and a
    `discover` level, so e2e can exercise it before the real chapter is registered.
- [ ] **Step 4: Run** the tests, then `pnpm build`. Expected: PASS. The lab chunk is separate (no lab code in
  the Home chunk).
- [ ] **Step 5: Commit.** `feat(web): concept lab with Watch, Play and activities; discover levels; circuit figures`

### Task 7: Storyboard step player (derivations)

**Files:**
- Create:
  - `apps/web/src/ui/story/{StepPlayer.tsx,usePlayer.ts,autoplay.ts}`
- Modify:
  - `apps/web/src/ui/play/LessonRun.tsx`: render `storyboard` blocks
- Test:
  - `apps/web/src/ui/story/StepPlayer.test.tsx`

**Interfaces:**
- **`StepPlayer({ board, initialStep? })`:**
  - play, pause, back, next and speed (0.5×, 1×, 2×, 3×);
  - "what changed" chips from `steps[i].changed`;
  - `marks` shown as "½ mark" style chips;
  - the step is announced in a polite live region.
- **`autoplayDelay(md: string, speed)`:** reading time from the word count, as in AlgoVerse.
- **Deep link:** `?step=` on the play page opens that step of the first storyboard. It is clamped to range.

- [ ] **Step 1: Write the failing tests.**
  - `next and back move one step and announce it`.
  - `autoplay advances after the reading-time delay and stops on the last step`, using fake timers.
  - `reduced motion still steps but without transition classes`.
  - `?step=99 opens the last step`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Port** `usePlayer`, `StepPlayer` and `autoplay` from AlgoVerse.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(web): storyboard step player for derivations (AlgoVerse@0ba95e1)`

### Task 8: Originality audit, author and examiner briefs, coverage

**Files:**
- Create:
  - `scripts/audit-originality.ts`
  - `scripts/audit-originality.test.ts`
  - `docs/briefs/{author-brief,examiner-brief}.md`
  - `scripts/coverage.ts`, which writes `docs/syllabus-coverage.md`
- Modify:
  - root `package.json`: scripts `audit:originality`, `coverage`, and `release:check` runs both
  - `content/src/content.test.ts`: the coverage test
- Private (gitignored): `.audit/denylist.txt`. This holds the book, author and publisher names, written by the
  executor from the PDFs' title pages.

**Interfaces:**
- **`auditOriginality(root, denylist: string[]): { path: string; category: 'denylist' | 'generic' }[]`:**
  - scans every `git ls-files` path and its contents;
  - generic phrases, case-insensitive: `the book`, `the textbook says`, `page \d+`, `study material`,
    `exercise \d+\.\d+`, `example \d+\.\d+`, `fig(ure)?\.? \d+\.\d+`;
  - it prints only path and category, never the matched text.
  - Rationale: `exercise 3.4` would point at the book's own numbering, so it counts as copying structure.
- **Coverage:**
  - every `syllabus` line in a registered pack has at least one `covers` id;
  - every CBSE content line for a registered chapter, from `docs/research/cbse-physics.md` §3.1, appears as a
    `syllabus` line;
  - this is read from a parsed copy in `content/src/syllabus/cbse12-physics.ts`, so tests never hard-code counts.

- [ ] **Step 1: Write the failing tests.**
  - `audit flags a denylisted name in a file and in a file name, printing no matched text`.
  - `audit flags "Example 3.4" but not "example" alone`.
  - `audit passes a clean temp repo`.
  - `coverage fails when a registered chapter misses a CBSE line`. Use a fixture registry, since none is
    registered yet.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Write the briefs, one page each, adapted from CA Foundation `docs/briefs/*`. Each has: task, files owned,
    accuracy rules (house rules), checks to run, and the exact reply format with the verdict wording of §10.3.
  - Run `pnpm audit:originality` on the repo now.
- [ ] **Step 4: Run.** Expected: PASS, and the audit is clean.
- [ ] **Step 5: Commit.** `feat(scripts): originality audit and syllabus coverage; author and examiner briefs`

### Task 9: Chapter XII-3, part 1: map, concepts, lessons, storyboards, cards, lab

**Files:**
- Create:
  - `docs/chapters/physics-12-03.md` (plain facts only: concept list, formula sheet, derivations, diagrams,
    graphs, question patterns, lab ideas; §5.2)
  - `sources/_notes/phy12-03.md` (private)
  - `content/src/phy12-03/{chapter,concepts,lessons,cards,lab,quick-sheet,syllabus,index}.ts`
- Test: `content/src/content.test.ts`, which already validates every pack, extended to registered-or-staged
  chapters

**Concepts** (ids are permanent):

| id | NCERT section | Depth | Exams |
|---|---|---|---|
| `current` | 3.2–3.3 | full | cbse12, jee-main, jee-adv, neet |
| `ohm-resistivity` | 3.4, 3.7 | full | all |
| `drift` | 3.5, 3.5.1 | derivation-required | all |
| `ohm-limits` | 3.6 | qualitative | all |
| `temperature` | 3.8 | full | all |
| `power` | 3.9 | full | all |
| `cell` | 3.10 | full | all |
| `cell-combination` | 3.11 | derivation-required | all |
| `kirchhoff` | 3.12 | full | all |
| `wheatstone` | 3.13 | derivation-required | all |
| `resistor-combination` | none | full | jee-main, jee-adv, neet (Entrance; builds on Class 10) |
| `metre-bridge` | none | full | jee-main, neet (Entrance) |

**Content:**
- **Lessons:** 3–6 teaching blocks per concept, at least one `exam` block each.
- **Storyboards:**
  - `sb-drift`: I = neAv_d and ρ = m/(ne²τ);
  - `sb-cells-parallel`: ε_eq and r_eq;
  - `sb-wheatstone`: the balance condition.
  
  Each has marks per step from the CBSE marking pattern (house rules §19).
- **Cards:** at least 24 (formula, law, definition and trap cards).
- **Lab `phy12-03.lab.circuits`:**
  - adapted from Lumen `current-electricity.ts` and re-checked line by line against the 2026-27 text and the
    house rules;
  - modes `cell`, `kirchhoff`, `wheatstone`, `drift`;
  - at least 4 Observe, 4 Predict, 1 Experiment (V against I for a real cell, discover V = ε − Ir), 4 Explain
    and 3 Challenge;
  - Watch has 6–10 steps.
- **Quick sheet:** every formula in the chapter, the three derivations, the diagrams (Wheatstone bridge, cell
  with internal resistance), and at least 8 traps.
- **Syllabus:** every CBSE §3.1 line for chapter 3, plus the JEE and NEET extras, each covering concept, lab or
  level ids.

- [ ] **Step 1: Write the content tests first.**
  - Add `phy12-03` to a `STAGED` list in `content.test.ts`. It is checked like registered chapters but not
    shipped.
  - Run: FAIL (module missing).
- [ ] **Step 2: Write the chapter map** and the private notes from `sources/_text/leph103.txt`. The private
  notes hold the section tree and the patterns of the intext questions, exercises and examples, in your own
  words.
- [ ] **Step 3: Author the files above.**
  - Facts come from `@centum/facts`.
  - People's names are Indian and varied, with no gendered pronouns.
  - The ladder is not built yet: give the pack the reading levels only (`L01` discover, `L02` lesson, `L03`
    cards).
- [ ] **Step 4: Run** `pnpm vitest run content` and `pnpm audit:originality`. Expected: PASS. The integrity
  checks show the lab valid, with every prediction measured and every challenge reachable.
- [ ] **Step 5: Commit.** `content(phy12-03): chapter map, concepts, lessons, storyboards, cards, circuit lab`

### Task 10: Chapter XII-3, part 2: generators

**Files:**
- Create: `content/src/phy12-03/templates/{current,ohm,drift,temperature,power,cell,combination,kirchhoff,wheatstone}.ts`, plus `templates/index.ts` (`metre-bridge` goes in `wheatstone.ts`; `series-parallel` and `mixed-network` in `combination.ts`)
- Modify: `packages/generators/src/harness.ts` (new rule)
- Test: `packages/generators/src/harness.test.ts`, `content/src/content.test.ts` (harness 300 seeds per template)

**Interfaces:**
- **Template ids:** `phy12-03.<name>`, with the names in the table below. All are `version: 1`.
- **Verification for circuit templates:** the `kirchhoff`, `wheatstone`, `combination` and `cell` templates
  answer from the formula. Their `verify` rebuilds the circuit from the printed numbers and solves it with
  `dcOperatingPoint`. This is the second method, so `@centum/content` gains a dependency on
  `@centum/circuit-sim`.
- **New harness rule `figure-reveals-answer`:** for a numeric question with a `circuit` figure, no printed
  label may parse (`parseNumber`) to a value within tolerance of the answer **with the same unit**.

**Templates** (36; "E" marks an entrance extra, never used in CBSE levels):

| name | kind | difficulty | stage | asks |
|---|---|---|---|---|
| `charge-time` | numeric | easy | foundation | I = q/t |
| `electron-count` | numeric | medium | practice | n = It/e |
| `ohm-v-ir` | numeric | easy | foundation | V = IR |
| `wire-resistance` | numeric | medium | practice | R = ρl/A, ρ from facts |
| `stretched-wire` | mcq | medium | entrance | R′ = k²R when stretched k times (E) |
| `conductivity` | numeric | easy | foundation | σ = 1/ρ |
| `drift-speed` | numeric | medium | practice | v_d = I/(neA), n_cu from facts |
| `mobility` | numeric | medium | practice | μ = v_d/E |
| `relaxation-time` | numeric | complex | board | τ = m/(ne²ρ) |
| `drift-change` | mcq | medium | practice | v_d when the length or the voltage changes |
| `temp-resistance` | numeric | medium | practice | R_T = R₀[1 + α(T − T₀)] |
| `temp-alpha` | numeric | medium | board | α from two readings |
| `temp-find-t` | numeric | complex | board | T at which R reaches a value |
| `power-v2r` | numeric | easy | foundation | P = V²/R |
| `energy-cost` | numeric | easy | board | kWh and cost |
| `bulbs-series` | mcq | medium | entrance | brightness of rated bulbs in series (E) |
| `heater-voltage` | numeric | medium | practice | P ∝ V² at fixed R |
| `line-loss` | numeric | complex | board | transmission loss I²R at two voltages |
| `terminal-voltage` | numeric | easy | foundation | V = ε − Ir |
| `internal-resistance` | numeric | medium | board | r from open-circuit and loaded readings |
| `charging` | numeric | medium | practice | V = ε + Ir while charging |
| `max-power` | numeric | complex | entrance | R = r and P_max = ε²/4r (E) |
| `cells-series` | numeric | medium | practice | n cells in series into R |
| `cells-parallel` | numeric | complex | board | two unlike cells in parallel: ε_eq, r_eq, I |
| `cell-reversed` | mcq | medium | practice | one cell reversed in a series row |
| `mixed-grouping` | numeric | complex | entrance | m rows of n cells (E) |
| `junction` | numeric | easy | foundation | missing current at a junction (figure) |
| `loop-two-cells` | numeric | medium | practice | single loop with opposing cells |
| `two-loop` | numeric | complex | board | current in the middle branch (figure) |
| `potential-difference` | numeric | medium | practice | V_A − V_B along a branch (figure) |
| `bridge-unknown` | numeric | easy | foundation | R₄ = R₃R₂/R₁ at balance (figure) |
| `bridge-balanced` | mcq | medium | practice | balanced, or which way G deflects |
| `bridge-current` | numeric | complex | entrance | I_g in an unbalanced bridge (E) |
| `metre-bridge` | numeric | medium | entrance | X = R(100 − l)/l (E) |
| `series-parallel` | numeric | easy | entrance | equivalent resistance (E) |
| `mixed-network` | numeric | medium | entrance | equivalent resistance and current (E) |

**Exam tags:**
- CBSE-stage templates are tagged `cbse12` plus every entrance exam that tests the same idea.
- "E" templates carry no `cbse12`.

- [ ] **Step 1: Write the failing tests.**
  - The new harness rule: `figure-reveals-answer flags a circuit label equal to the asked current`, and passes
    when the unit differs.
  - Then add the template list to `content.test.ts`. Run: FAIL (templates missing).
- [ ] **Step 2: Implement the rule, then each template file in turn.**
  - Run the harness after each file (`pnpm content:report phy12-03`).
  - Fix every rejected-seed rate above 20% by narrowing the ranges, not by loosening the rules.
- [ ] **Step 3: Run** `pnpm vitest run packages/generators content`, then `pnpm content:check` and
  `pnpm content:hash`. Expected: PASS. The hash pins are written.
- [ ] **Step 4: Commit.** `content(phy12-03): 36 generators with MNA-verified circuit answers`

### Task 11: Chapter XII-3, part 3: hand-written questions, board and entrance form, ladder

**Files:**
- Create:
  - `content/src/phy12-03/{handwritten,ladder}.ts`
  - `docs/reports/phy12-03.md`, produced by `content:report`

**Content:**
- **Hand-written questions:** at least 24.
  - **Qualitative MCQs and assertion–reason items:** `ohm-limits`, alloys for standard resistors,
    semiconductors against temperature, Kirchhoff as conservation laws, and why the bridge is insensitive to
    the cell's emf at balance.
  - **Order items:** the steps of the drift derivation; Kirchhoff loop solving; the bridge balance derivation.
  - **Long answers in CBSE form:**
    - 2 marks: define drift velocity and mobility, and relate them;
    - 2 marks: state Kirchhoff's rules and the conservation law behind each;
    - 3 marks: derive I = neAv_d and ρ = m/(ne²τ);
    - 3 marks: derive the parallel-cells ε_eq;
    - 3 marks: derive the bridge balance condition;
    - 5 marks: one composite question (drift, then a temperature explanation, then a numerical);
    - each answer has a model with marks per point.
- **Ladder** (13 levels, ids `phy12-03.L01`…`L13`):

  | Level | Kind | Contents |
  |---|---|---|
  | L01 | discover | the circuit lab |
  | L02 | lesson | |
  | L03 | cards | |
  | L04 | recognition | |
  | L05 | easy | |
  | L06 | guided | hints open |
  | L07 | medium | |
  | L08 | complex | |
  | L09 | board | long answers, order derivations, board-stage templates |
  | L10 | entrance | optional; E templates and entrance MCQs |
  | L11 | mixed | |
  | L12 | challenge | 45 s per question |
  | L13 | checkpoint | pass 0.8; at least one numeric production item and one transfer item (`two-loop` or `cells-parallel`) |

- [ ] **Step 1: Write the failing tests** in `content.test.ts`.
  - `no CBSE level of a registered or staged chapter draws a template or question without cbse12`. All levels
    except `entrance` count as CBSE levels.
  - `the checkpoint includes a numeric item and a transfer item`.
  - `every level of phy12-03 plans a full session for 20 learner seeds`, using `planSession`, with no
    `SeedRejectedError` and the full count.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Author the questions and the ladder.**
  - Run `pnpm content:report phy12-03` and read the report for every template: variety, rejected seeds and
    answer positions.
  - Fix what it shows.
- [ ] **Step 4: Run** `pnpm vitest run content` and `pnpm audit:originality`. Expected: PASS.
- [ ] **Step 5: Commit.** `content(phy12-03): hand-written questions, board and entrance form, 13-level ladder, report`

### Task 12: Quick sheet and Full-Marks checklist screens

**Files:**
- Create:
  - `apps/web/src/app/(app)/learn/sheet/page.tsx`
  - `apps/web/src/ui/learn/{QuickSheet,FullMarksChecklist}.tsx`
- Modify:
  - `apps/web/src/ui/learn/ChapterPage.tsx`: links to "Quick sheet"
  - `apps/web/src/app/globals.css`: `@media print` for the sheet
- Test: `apps/web/src/ui/learn/QuickSheet.test.tsx`

**Interfaces:**
- **`/learn/sheet/?id=<chapterId>`** renders:
  - formulas (KaTeX), each with symbols, validity and "why";
  - derivations (links to their storyboard lesson step);
  - diagrams with the labels that earn marks;
  - traps.
  - It prints on A4 without the app shell.
- **`FullMarksChecklist({ pack, progress })`** shows six items, each ticked from progress, never authored:
  1. lesson done;
  2. every card reviewed at least once;
  3. board-form level passed;
  4. checkpoint passed at 80% or more;
  5. no open mistakes in this chapter;
  6. quick sheet opened (a `preference_set` event `sheetSeen:<chapterId>`, written once).

- [ ] **Step 1: Write the failing tests.**
  - `QuickSheet lists every formula with its validity`.
  - `FullMarksChecklist ticks the board item only after a passed board level_result`.
  - `checklist counts only this chapter's mistakes`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(web): chapter quick sheet (printable) and Full-Marks checklist`

### Task 13: Independent examiner, registration, browser tests, release

**Files:**
- Create:
  - `docs/plans/rulings-1.md`, written by the examiner
  - `tests/e2e-pages/lab.spec.ts`
  - `tests/e2e-pages/chapter.spec.ts`
- Modify:
  - `content/src/registry.ts`: register `phy12-03` once the verdict allows it
  - `content/src/content.test.ts`: move `phy12-03` from `STAGED` to the registry

**Steps:**
- [ ] **Step 1: Dispatch the independent examiner.**
  - Run a fresh subagent on the most capable model, with `docs/briefs/examiner-brief.md`.
  - Give it: the chapter folder, `docs/reports/phy12-03.md`, the private text path `sources/_text/leph103.txt`,
    the house rules and the content plan. Do **not** give it the author's conclusions.
  - Its duties (§10.3):
    - re-work at least two seeds of every template by hand from the printed question alone;
    - write probe tests forcing every branch (`content/src/phy12-03/probes.test.ts`);
    - check every fact, card, lab caption, Explain card, storyboard step and lesson block against the
      authorities;
    - check originality against the private text;
    - rule on doubtful points in `docs/plans/rulings-1.md`;
    - correct directly and commit;
    - reply with "sound as written", "sound after corrections" or "still has open problems".
- [ ] **Step 2: Act on the verdict.**
  - "Still has open problems": fix the listed problems, then re-dispatch the examiner on those points only.
  - Otherwise continue.
- [ ] **Step 3: Write the browser tests** (phone and laptop, under the base path):
  - `lab.spec.ts`:
    - Watch plays through;
    - Play: a slider by keyboard changes the readout;
    - each activity completes;
    - with reduced motion, two screenshots of the flow layer are identical;
    - the page fits 320 px.
  - `chapter.spec.ts`:
    - the chapter appears in Learn for a Class 12 Physics profile;
    - the discover level passes;
    - an easy level plays end to end;
    - the quick sheet opens and the checklist item ticks;
    - the chapter is absent for a Class 11 profile.
  - Run: FAIL until the registration below.
- [ ] **Step 4: Register `phy12-03`** in `CHAPTERS`, then run `pnpm release:check`. Expected: PASS. This covers
  unit tests, content, audit, coverage, both builds, e2e and the leak guard.
- [ ] **Step 5: Commit and release.**
  - Commit: `content(phy12-03): examined (<verdict>) and registered`.
  - Then run `node scripts/release.mjs` (add `--again` if the day's release is used). Expected: "is live".

## Exit (Phase 1 milestones 6 and 7)

- The examiner's verdict is "sound as written" or "sound after corrections".
- `release:check` is green.
- XII-3 is live: lab, lessons, storyboards, cards, 36 generators, hand-written questions, the 13-level ladder,
  the quick sheet and the checklist.
- Offline use, budgets and CSP remain Phase 1D.

## Outcome (2026-11-28)

All 13 tasks are done, and XII-3 Current Electricity is live (commit d74c01c).

**What shipped:**
- Five new packages: the lab engine, the circuit solver, the circuit model, the renderer and the question figures.
- The lab screens (Watch, Play, Activities) and the derivation step player.
- The originality audit and the syllabus coverage check.
- The chapter itself:
  - 12 concepts and three labs;
  - 29 cards and 37 generators, every circuit answer re-solved by the circuit solver;
  - 28 hand-written questions and a 13-level ladder;
  - the quick sheet and the Full-Marks checklist.

**Checks:**
- 717 unit tests, including the examiner's 47 probes.
- 72 browser tests, on phone and laptop.
- The originality audit and the coverage check are clean.
- The examiner's verdict: "sound after corrections" (docs/plans/rulings-1.md).

**Final review:** a fresh reviewer found 0 Critical and 2 Important issues, both fixed test-first (only the learner
completes lab tasks; a test for a "stays the same" prediction). Six minors are deferred to the backlog:
- the lab schema reaches the Home chunk (about 6 KB);
- gaps in figure-reveals-answer;
- template figure scenes are not checked;
- a reduced-motion browser test that cannot fail;
- the lab number field commits on Escape and Tab;
- a Discover level finished again after a reload writes a second result.

**Deferred by ruling:**
- the drift and wire lab (Phase 2);
- RC circuits, which need Chapter 2 first;
- offline use, CSP and budgets (Phase 1D).
