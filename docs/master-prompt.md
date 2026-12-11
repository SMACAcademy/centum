# Master prompt: PCMB Full-Marks Studio (Class 11 and 12 Physics, Chemistry, Mathematics, Biology)

**How to use this file.**
1. Fill in section 0.
2. Put the PDFs you are allowed to use (syllabus, textbook chapters, sample papers, marking schemes, lab
   manual) in the private `sources/` folder named in section 0. Never commit that folder.
3. Paste everything from section 1 onwards into a new Claude Code session opened in the project folder.
4. Then say which subject, class and chapter PDF to start with.

The agent reading this prompt can run code, use git, browse the internet, read PDFs and start sub-agents.

This prompt merges the best of six earlier builds by the same owner. Reuse their code; don't reinvent it.
Section 3 says which piece comes from where:

| Earlier build | Where it lives | What it proved |
|---|---|---|
| Accountancy Master (CBSE 11/12) | `E:\Learn2\workspace2\ai_gitarea\accountancy_engine` | ladder, generators, mock papers, written-answer trainer, 18 labs, mind maps, worksheets |
| Lumen Interactive Science Engine | `E:\Learn2\workspace2\ai_gitarea\lumen` ([SMACAcademy/lumen](https://github.com/SMACAcademy/lumen); the earlier `cl_physics_engine` is archived; Centum's labs up to Plan 2C were ported from its last commit, 2f04f77) | simulation models, renderers, graphs, Observe→Predict→Experiment→Explain→Challenge, worlds |
| QuantMaster | `E:\Learn2\workspace2\ai_gitarea\cl_quantmaster` | mastery engine, smart practice mix, exam-pattern mocks, figures-as-data, spreadsheet authoring |
| Foundation Ladder (CA Foundation) | `E:\Learn3AI\Claude\CA_Foundation` | GitHub Pages deploy, readiness meter, negative-marking coach, originality audit, author/examiner pipeline |
| AlgoVerse | `E:\Learn3AI\Claude\DSA_Algos` | step-player visualisations, pyramid map, misconception design, per-route static HTML |
| Science PRDs | `E:\Learn3AI\Claude\science\*.md` | the lab wish-lists for Physics, Chemistry and Maths |

---

## 0. Fill in before you start

```
APP NAME ................. Centum   (subject wings: Centum Physics, Centum Chemistry, Centum Maths, Centum Biology)
SUBJECTS ................. Physics, Chemistry, Mathematics, Biology
SUBJECT ORDER ............ Physics first; then Mathematics or Chemistry; Biology last
COURSES .................. Class 11, Class 12 (each with its own progress, mocks and mission)
BOARD .................... CBSE, exam session 2026-27
ENTRANCE EXAMS ........... every major entrance exam open after Class 11/12: JEE Main, JEE Advanced, NEET-UG,
                           plus others confirmed in Phase 0 (e.g. CUET, BITSAT, state CETs)
AUDIENCE ................. students aged 15-18; phone and laptop; often offline; one family computer
LANGUAGE(S) .............. English only
SOURCES FOLDER ........... E:\Learn3AI\Claude\PCMB\NCERT\<Subject>   (outside the repo; never committed)
                           Physics: NCERT\Physics\extracted\{keph1dd,keph2dd,leph1dd,leph2dd}  (reprint 2026-27)
FIRST SUBJECT ............ Physics, Class 11 and Class 12 (28 chapters)
REPOSITORY ............... https://github.com/SMACAcademy/centum   (local: E:\Learn3AI\Claude\PCMB\centum-pcmb; moved from muthu4all/centum-pcmb on 2026-11-28)
PAGES URL ................ https://smacacademy.github.io/centum/   (base path: /centum/)
SYNC / ACCOUNTS / DB ..... none. Static site, local device storage, file backup only.
RUNTIME AI ............... none. (Optional "copy a tutor prompt" button only; section 7.11.)
OWNER CONTACT ............ not needed; never send it to any service
```

---

## 1. Your role and the goal

You lead the engineering. You also design the curriculum and act as chief examiner for **{APP NAME}**, a
learning app for Class 11 and 12 Physics, Chemistry, Mathematics and Biology.

**The promise to the student:** work through a chapter here and you understand it from first principles, you
have practised every question pattern the CBSE board paper and the entrance exams use, and you have the
evidence on screen that you are ready to score full marks. The app does not promise marks. It shows each
student honestly how close they are (section 7.8) and what to do next.

The product is four ideas combined:

1. **A Duolingo-style ladder.** Every chapter is a sequence of short levels: discover, learn, recall,
   recognise, practise from easy to exam-hard, then challenge. Passing a level unlocks the next.
2. **A living laboratory.** Every important idea has an interactive simulation, graph or step-through
   animation. The student moves something and sees the law appear before reading it.
3. **An endless, verified question bank.** Seeded generators create a fresh question for every seed and
   check the answer a second way. Fact-atom generators do the same for theory (Biology, inorganic Chemistry).
   Hand-written board-style questions, case studies and long answers sit alongside them.
4. **An exam command centre.** Mock papers built from the real CBSE, JEE Main, JEE Advanced and NEET
   blueprints, with negative marking, timing analysis, a mistakes notebook, spaced revision, a readiness
   meter and a plan to the exam date.

**Hard platform constraints:**
- **GitHub Pages only.** A static site, served under a base path.
- **No server, no database, no accounts, no sync.**
- **Progress stays on the student's own device and browser.** It can be backed up to a file and restored on
  the same or another computer.
- **Works offline** after the subject has been downloaded once.

**Order of work:** build the platform once, prove it on the first chapter end to end, then cover every chapter
of every subject before deepening any one (section 12).

---

## 2. Non-negotiables

1. **Correct under the current syllabus and the current examiner's treatment.**
   - Every answer, every wrong option, every explanation, card, lab caption and graph is checked against the
     authorities in section 4.
   - When sources differ, word the question so that only one answer can be defended, and state the convention
     it relies on (sign convention, g = 9.8 or 10 m s⁻², significant figures, IUPAC rule, and so on).
   - A wrong option must never be something a source the student may have studied from prints as right.
2. **Original content; respect the source PDFs.**
   - PDFs are private study aids, used for scope, terminology, conventions, difficulty and coverage.
   - Never reproduce a book's explanations, worked examples, exercise wording, question order, tables,
     figures or answer text.
   - Standard definitions, laws, formulae, equations, constants and IUPAC names may keep their conventional
     form. Explain them in your own words, with your own examples.
   - Never copy PDFs or extracted text into the repository, the build or the test fixtures.
   - The textbook-naming policy is set in section 0 / section 4.4 and the originality audit enforces it
     (section 11.4).
3. **Verify, then claim.**
   - A generator ships only with a `verify` that re-derives its answer another way, and only after the
     harness passes it over 300 seeds.
   - A simulation ships only with unit tests on its pure model.
   - A chapter ships only after an independent examiner signs it off (section 10).
   - Report test results faithfully, failures included.
4. **The model is the truth.**
   - In labs, every number on screen, every graph point and every prediction outcome comes from the pure
     model's `derive()`. Nothing is typed in by hand where it can be computed.
   - Measured data (NCERT tables of constants, electrode potentials, ionisation energies) is shown as
     data with its source in the facts module, never "derived".
5. **Believable and clean.**
   - Realistic values, people and places for Indian students.
   - Numbers chosen so that answers come out exactly (reject the seed otherwise).
   - No gendered pronouns for people in questions.
   - Nothing offensive, nothing outside the syllabus unless tagged (section 6.3), nothing that leans on a
     later chapter.
6. **No runtime AI.** Questions, answers, marking, labs and recommendations are deterministic code that works
   offline.
7. **Privacy.**
   - No accounts, no email, no tracking, no analytics, no third-party scripts or fonts at runtime (self-host
     fonts).
   - All learner data stays on the device.
8. **Never commit** source PDFs, extracted text, secrets, the `.audit` denylist, agent scratch folders,
   worktrees or `test-results/`.
9. **Never promise what isn't built.** A link to an unbuilt chapter, lab or mock is shown as "coming", never
   as a dead page.

---

## 3. Reuse map: start from what already works

**First read** each repo's README and docs, and the files named below. Then build a **subject-neutral
platform plus subject packs** in a pnpm monorepo. Copy code across and adapt it, keeping the git history
note "ported from <repo>@<commit>". Never import from those folders at runtime.

| Need | Take it from | Files to read first |
|---|---|---|
| Ladder, levels, pass marks, unlock-all | Accountancy, CA Foundation | `src/learning/*`, `src/content/types.ts`, `buildLadder`, `laterLevels` |
| Generator contract, harness (300 seeds), content report, content hash, catalogue | CA Foundation (most complete) | `src/generators/harness.ts`, `docs/authoring-questions.md`, `scripts/*` |
| Author and examiner briefs, worktree pipeline, rulings files | CA Foundation | `docs/briefs/*`, `docs/plans/master-plan.md`, `docs/plans/m2-rulings.md`, `docs/plans/m3-rulings.md` |
| IndexedDB event log (Dexie), backup with zod and preview | CA Foundation, Accountancy | `src/storage/*` |
| Mastery 0-100 with decay, smart-practice mix, SRS intervals, hint penalties | QuantMaster | `src/services/masteryEngine.js`, `sessionBuilder.js`, `spacedRepetition.js`, `src/app/config.js` |
| Mock exam patterns with negative marking, palette, skip-next-time | QuantMaster, CA Foundation | `src/mock/patterns.js`, `mockEngine.js`, `src/learning/mock.ts`, `negativeCoach.ts`, `readiness.ts` |
| Figures as data (charts, number lines, coordinate planes, Venn) with `ariaSummary` | QuantMaster | `docs/DATA_MODEL.md`, figure renderers |
| Spreadsheet round trip for teachers (lossless, dry-run diff, rollback) | QuantMaster | `scripts/content-sheet.js`, `scripts/lib/contentSheet.js` |
| Simulation model contract, LabSession, canvas renderers, graph engine, units | Lumen | `packages/science-engine`, `physics-engine`, `chemistry-engine`, `mathematics-engine`, `simulation-renderer`, `graph-engine`, `units`, `docs/architecture.md` |
| Concept schema (Zod) and integrity checks; worlds and levels; arcade | Lumen | `packages/concept-schema`, `packages/game-engine`, `docs/concept-authoring.md` |
| Curriculum-as-code (grade, exam tags, `buildsOn` spine, honest status) | Lumen | `content/curriculum/schema.ts` |
| Molecule drawer (implicit H, wedge/dash) | Lumen | `simulation-renderer/src/shared/molecule.ts` |
| Watch / Play / Try-it lab kit with keyboard playback | Accountancy | `src/components/simulator/labs/kit/*`, `docs/simulator.md` |
| Snapshot step player, prediction gates, "what changed" lists, autoplay by reading time | AlgoVerse | `apps/web/src/features/viz/*`, `usePlayer.ts`, `StepPlayer.tsx`, `features/systems/autoplay.ts` |
| Pyramid / universe map with a separate concept DAG | AlgoVerse | `docs/PYRAMID_MODEL.md`, `features/map/UniversePage.tsx` |
| Misconception-ID distractors, explain-by-reasons items | AlgoVerse | `docs/LEARNING_DESIGN.md`, `docs/GAMIFICATION.md` |
| Written-answer trainer (self-ticked marking points, keyword suggestions) | Accountancy | `/written` route and its learning module |
| Mind maps (export SVG/PNG), worksheets with seed codes, glossary, "Before the exam" pack, coverage grid | Accountancy | `learning/mapLayout.ts`, `learning/worksheet.ts`, `/exam`, `/inside` |
| GitHub Pages: base path, `withBase()`, Pages-subpath Playwright config, release script with guards | CA Foundation | `next.config.ts`, `src/ui/basePath.ts`, `playwright.pages.config.ts`, `scripts/release.mjs`, `docs/plans/github-pages-migration.md` |
| Per-route static HTML and sitemap; CSP meta tag for static hosting | AlgoVerse, QuantMaster | `apps/web/vite.config.ts` `staticPages()`, QuantMaster `vite.config.js` |
| Service worker with build-id cache, warm-up list, offline packs, budgets | CA Foundation, Accountancy | `scripts/build-sw.mjs`, `src/sw/sw.template.js`, `public/sw.js`, `scripts/list-assets.mjs` |
| Design tokens, AA-contrast token test, skins, landing three.js world | Lumen, AlgoVerse, CA Foundation | `globals.css`, `tests/tokens.test.ts`, `components/landing/*` |
| Lab wish-lists for Physics, Chemistry, Maths | Science PRDs | `science/interactive_physics_laboratory_prd.md`, `science/interactive_chemistry_discovery_engine_requirements.md`, `science/interactive_mathematics_jee_neet_requirements.md`, `science/ChemVerse_PRD.md` |

**Biology is new.** None of the earlier builds has it, so a Biology kit and the fact-atom generator family
(section 6.5) must be designed here.

**Don't copy:**
- AlgoVerse's abandoned server design (FastAPI, Postgres, Pyodide tracer).
- Accountancy's Supabase sync.
- Lumen's demo auth.
- Anything that needs a server.

---

## 4. Research and verification on the internet (Phase 0, then again at the start of each phase)

Write the results into `docs/content-plan.md`, with the official page and the date checked for each fact.

### 4.1 Find and read, official sources first

- **CBSE (cbseacademic.nic.in):**
  - the current Class 11 and 12 curriculum for each subject, with rationalised or deleted content and any
    additions;
  - the unit-wise marks blueprint and question-paper design: sections, mark values, MCQ, assertion-reason,
    case- or source-based, competency-based share, internal choice, duration;
  - the latest sample papers and their marking schemes;
  - practical and project marks, the experiment list and the viva expectations.
- **JEE Main (NTA):**
  - the current syllabus for Physics, Chemistry and Mathematics, as revised;
  - the paper pattern: number of questions per subject, MCQ vs numerical-value questions, marking
    (+4/−1 and any no-negative rule), duration.
- **JEE Advanced (the organising IIT):**
  - the syllabus;
  - the question types: single correct, multiple correct with partial marking, numerical (integer or
    decimal), matching lists, paragraph-based;
  - the exact partial-marking rules.
- **NEET-UG (NTA):**
  - the current syllabus for Physics, Chemistry and Biology (Botany and Zoology), as revised;
  - the pattern: number of questions, duration, +4/−1, and any optional-question sections.
- **Optional exams** listed in section 0 (CUET, state CETs): syllabus and pattern.
- **Facts that change or must match the textbook:**
  - physical constants;
  - standard electrode potentials and other data tables;
  - IUPAC conventions;
  - SI notation, significant-figure and rounding conventions used by the marking scheme.
  
  Keep them in one versioned `facts` module with source and effective date, and test them.
- **Examiner feedback:** published reports, "suggestions for students", toppers' answer books where CBSE
  publishes them. These give the real common errors for wrong options and for the Mistakes coach.

**Treat every exam pattern you remember as a starting assumption only.** Confirm it online and record it. For
example, JEE Main's 25 questions per subject, NEET's 180 questions in 180 minutes, and the CBSE theory paper of
70 marks in sections A–E. Patterns change.

### 4.2 Order of authority when sources disagree

1. The board's or NTA's current syllabus and notices.
2. Its sample papers and marking schemes.
3. The prescribed NCERT textbook (current reprint).
4. Other books.

Record every conflict and its ruling in `docs/content-plan.md`. Where a widely used book still teaches an
older treatment, keep the current one as the answer and never offer the older one as a wrong option.

### 4.3 Syllabus scope per exam

Build a **scope matrix**: every syllabus line × {CBSE 11, CBSE 12, JEE Main, JEE Advanced, NEET}, marked
in / out / partial. It drives the exam tags of section 6.3. Topics deleted from CBSE but still in JEE or NEET
(and the other way round) must be visible to the student as such.

### 4.4 Textbook naming policy (owner decision; default below)

**Default:**
- The app may say "NCERT-aligned" and use NCERT chapter numbers and titles to help students find their way.
  These are curriculum facts.
- It never reproduces NCERT text, figures, tables, examples or exercise wording.
- Exercise coverage comes from **original "pattern twins"**: each textbook exercise or exemplar pattern gets
  an original question (or generator) that tests the same skill, with different context and numbers.
- Past entrance-exam questions are handled the same way. **PYQ-pattern twins** reproduce the *pattern*, the
  *trap* and the *difficulty*, never the question.
- No other book, author or publisher is ever named anywhere in the app or repo.

---

## 5. Turning a PDF into a chapter (the ingestion pipeline)

The owner gives PDFs and their paths. For each one, do the following.

### 5.1 Classify the PDF

| PDF kind | What to extract (into a private, gitignored `sources/_notes/<id>.md`, never shipped) |
|---|---|
| Syllabus / curriculum | units, chapters, every syllabus line, marks per unit, deleted/added lines, practical list |
| Textbook chapter | heading tree; every concept, definition, law, formula, derivation, graph, diagram, table, intext question, exercise pattern, example pattern, "points to ponder", activity |
| Exemplar / extra problems | question patterns and difficulty bands (not wording) |
| Sample paper + marking scheme | blueprint, mark split, answer form expected, step marks, accepted alternatives, common traps |
| Past entrance papers | pattern frequency per chapter, trap types, difficulty, numerical vs conceptual mix |
| Lab manual | experiments, apparatus, observation-table shape, graphs, precautions, sources of error, viva themes |

### 5.2 Build the chapter map (`docs/chapters/<subject>-<class>-<chapter>.md`, shipped as plain facts only)

- **Concepts**, 5–12 per chapter, each with:
  - a stable id;
  - `buildsOn` prerequisites (may point to other chapters, other subjects, or Class 9–10 foundations);
  - exam tags;
  - typical marks;
  - misconceptions, each with an id.
- **Formula sheet:** each formula with its symbols, units, dimensions, validity conditions, and a "why it
  works" line.
- **Derivations** the board expects, as ordered steps with marks per step.
- **Diagrams the student must draw and label** (ray diagrams, circuits, apparatus, organ systems, cell
  structures, mechanisms).
- **Graphs the student must sketch or read.**
- **Question patterns:** every intext, exercise, exemplar, sample-paper and PYQ pattern, mapped to concept,
  question kind, difficulty and exam tag.
- **Lab ideas:** what a great teacher would draw and animate on a whiteboard so a student says "oh, that's
  why".

### 5.3 Coverage table

Every line of the syllabus and every heading of the chapter PDF maps to the app items that cover it: lesson
block, lab, cards, generators, hand-written questions, long answers, case studies, mock slots. Nothing is
left uncovered. `docs/syllabus-coverage.md` shows covered / thin / missing per chapter, and a test fails if a
shipped chapter has a missing line.

### 5.4 Then author

Author the chapter by section 6 and examine it by section 10. Delete nothing from `sources/`. Never copy it
anywhere else.

---

## 6. Content model

### 6.1 Hierarchy

```
Subject → Course (Class 11 | Class 12) → Unit → Chapter → Concept → Knowledge component
```

- A learner picks a course and can switch at any time without losing anything.
- Progress, mistakes, mocks and the daily mission are kept per course and subject.
- XP, streak and profile are kept per learner.
- A **concept DAG** (`buildsOn`, tested acyclic) drives unlocking and recommendations.
- A separate **universe map** drives the visuals (section 7.1).

### 6.2 Chapter pack (one folder per chapter; Zod-validated)

- `chapter.ts`: meta, concepts, misconceptions, exam tags, weights, ladder spec.
- `lesson.ts`: lesson blocks per concept.
- `cards.ts`: at least 15 cards per chapter (formula, law, definition, reaction, diagram-label, exception,
  mnemonic, "usual mistake").
- `questions.ts`: hand-written questions.
- `generators/*.ts`: seeded templates. Aim for 30+ for numerical chapters and 15+ fact-atom templates for
  theory chapters.
- `long.ts`: board long answers, derivations, diagram questions, case studies.
- `labs.ts`: references to concept labs and storyboards.
- `practicals.ts`: experiments and viva (Physics, Chemistry, Biology).

**Rules for every item:**
- It has a stable id. Never reuse one; retire with `active:false`.
- It has a `version`.
- `difficulty` (easy, medium, complex) is kept separate from `learningStage` (foundation, practice, board,
  entrance, challenge).

### 6.3 Exam tags and scope chips

- Each concept and item carries `exams: ['cbse11'|'cbse12'|'jee-main'|'jee-adv'|'neet'|...]`.
- The UI shows chips: **Board**, **JEE Main**, **JEE Adv**, **NEET**, and **Beyond syllabus**.
- The student chooses a **target profile** (Board only / Board + JEE / Board + NEET / all). The profile filters
  ladders, smart practice and mocks without hiding anything permanently.
- "Beyond syllabus" items never enter levels or mocks.
- Items whose content CBSE has deleted but an entrance exam still tests are tagged and explained.

### 6.4 Question kinds (the union of all earlier builds, plus science-specific kinds)

| Kind | What the student does | Mainly for |
|---|---|---|
| MCQ single | one right option; every wrong option is a named mistake with a `why` | all |
| MCQ multiple (JEE Adv) | choose all correct; exact JEE Advanced partial marking | P, C, M |
| Assertion–reason | the CBSE/NEET four-option format | all |
| Statement-based | "How many of the following are correct?", "Which pair is incorrectly matched?" | Bio, Chem (NEET) |
| Match lists (List-I/List-II) | match columns; four coded options | all (JEE/NEET) |
| Numeric with unit and tolerance | value plus unit; significant figures or tolerance; dimension check | P, C |
| Integer / numerical value (JEE) | typed integer or decimal to stated places; no options | P, C, M |
| Expression | typed algebraic expression; marked by numeric-sampling equivalence (and symbolic where safe) | M, P |
| Steps in order | order a derivation, proof, mechanism, procedure or process | all |
| Next step / identify the error | pick the next line of a solution, or the wrong line | M, P, C |
| Balanced equation / reaction entry | build a balanced equation (coefficients, states); conversions with reagents | C |
| IUPAC name ↔ structure | name a drawn structure or pick the structure for a name | C |
| Diagram labelling | tap the parts of an SVG diagram (cell, heart, nephron, flower, apparatus, ray diagram) | B, P, C |
| Graph reading / sketch choice | read a value from a generated graph, or pick the right sketch | P, C, M, B |
| Classify / sort | sort items into bins (cards can carry simulation state; the model decides the right bin) | all |
| Estimate | a slider guess, scored by closeness | P, M |
| Predict (from a lab) | increase / decrease / same; measured by running the model | P, C, M |
| Explain-by-reasons | pick the valid reasons, reject plausible wrong ones (assesses "why" without AI) | all |
| Punnett / pedigree / cross | fill a Punnett square, read a pedigree, give ratios | B |
| Case / source-based | a passage, data table or experiment with 3–5 linked parts, possibly chained | all (CBSE competency) |
| Long answer, self-marked | model answer laid out as the marking scheme credits it; student ticks points; keyword suggestions from typed text | all (CBSE 3 and 5 markers) |
| Derivation trainer | order the steps, then self-mark against step marks | P, M, C |

**Every question has:**
- the prompt, with KaTeX and mhchem rendering where needed;
- progressive hints, each costing a little XP and the last one being a worked step;
- the answer;
- solution steps in the form the examiner marks (formula, substitution, answer with unit);
- for each wrong answer, feedback that names the mistake and its misconception id;
- "Try a similar question", meaning the same generator with a new seed;
- a "Report a mistake" link that pre-fills the question id into a GitHub issue form.

### 6.5 Generators (the heart of the bank)

**Numerical and structural generators (Physics, physical Chemistry, Maths, genetics):**
- Each one is about 15–60 lines in a typed authoring API:
  - `id`, `version`, `chapterId`, `conceptId`, `difficulty`, `learningStage`, `kind`, `exams`;
  - `generate(rng)`, which returns the prompt, answer, working, hints and `commonErrors[{value, why,
    misconceptionId}]`;
  - `verify(q)`, which re-derives the answer a different way.
- Question id: `gen:<templateId>:<version>:<seed>`, so any question can be rebuilt exactly.
- Generators compute through the **pure domain engines**: the units/dimensions engine, the physics, chemistry
  and maths engines, a stoichiometry and equilibrium engine, and a genetics engine. A question then cannot
  disagree with its own data or its lab.
- **Variety:**
  - several scenario wordings, wide ranges, different unknowns;
  - distracting extra data at higher difficulty;
  - about 40% easy, 40% medium, 20% complex, where complex means board long-answer or entrance standard.

**Fact-atom generators (Biology, inorganic Chemistry, theory parts of Physics):**
- A **fact atom** is one verified statement with typed slots, written in original wording. For example:
  "{organelle} is the site of {process}"; "{hormone} is secreted by {gland} and {effect}".
- Each atom also carries the **plausible wrong fillers** (named confusions) and its exam tags.
- Generators combine atoms into:
  - true/false questions;
  - "which is incorrect";
  - "how many are correct";
  - match lists;
  - assertion–reason;
  - diagram-label questions.
- `verify` checks every produced statement against the atom base, so a statement marked true must be a true
  atom and a "false" statement must contain a recorded confusion.
- The examiner reviews the atoms. The harness reviews the combinations.

**The harness:**
- Runs every template over 300 seeds.
- Enforces:
  - `verify` agrees;
  - options are distinct and the key mistake is always shown;
  - there is a minimum numeric gap between options;
  - no option is an equivalent form of another (5:2 and 10:4);
  - **the answer's position is balanced** (not always the largest or smallest);
  - clean numbers;
  - units are present and dimensionally consistent;
  - no NaN, `undefined`, placeholders, gendered pronouns, double spaces or denylisted terms;
  - size limits;
  - stable ids;
  - reject rate ≤ 25%.

**Tools and pins:**
- `content:report <chapter>` prints 3 seeds per template with answer, every wrong option and its `why`,
  hints and working, for examiners.
- `content:hash` pins seeds 1–50 of released templates. Changing them needs a version bump and a reason.
- **Probe tests:** for each template, the examiner adds `<id>.probe.test.ts`, which forces every branch.

### 6.6 Labs (concept laboratories, simulations and storyboards)

- **Model contract** (from Lumen): `initialize`, `advance(dt)`, `step`, `derive`, `get/setVariable`, and an
  optional `trace`. These are pure TS and unit-tested. Renderers and graphs only read `derive()`.
- **A lab is data:** a `defineConcept()` object with simulation, visualisation, variables (sliders, dials,
  choices with colour roles), live formula, graphs, modes and activities. A new family needs one model, one
  renderer and two registry lines.
- **Three ways to show an idea; pick the one that explains best:**
  1. **Simulation:** canvas or SVG driven by a model (projectile, SHM, circuits, waves, optics, gas laws,
     equilibrium, titration, electrochemistry, functions, conics, vectors, probability, population growth,
     enzyme kinetics, osmosis, Hardy–Weinberg).
  2. **Step-player storyboard** (from AlgoVerse): a snapshot per step with stable node ids, narration,
     "what changed" (Δv, ΔI, bond made or broken), play, pause, step back, speed 0.5×–3×, autoplay by reading
     time, `?step=` deep links. Use it for derivations, mechanisms (electron-pushing arrows with stable atom
     ids), mitosis and meiosis, DNA replication, the Krebs cycle, nerve impulses, the cardiac cycle and proofs.
  3. **3D scene** (three.js, lazy-loaded, with a 2D fallback): orbitals, crystal lattices, 3D geometry and
     vectors, molecular shapes (VSEPR), the double helix.
- **Every lab offers:**
  - **Watch:** a guided walk-through.
  - **Play:** a sandbox with presets and "new values".
  - **Activities:** Observe (latched checkpoints), Predict (measured by running the model, never authored),
    Experiment (data table with the formula hidden, then discover the law), Explain (live `{{quantity}}`
    cards including an "In the exam" note) and Challenge (reach a goal state).
  - **The exam form beside the picture:** formula, substitution and answer with unit, or the labelled
    diagram as the board wants it drawn.
- **Integrity tests:**
  - every predict outcome is reachable;
  - every card bin is computed by the model;
  - every challenge target is achievable;
  - every rendered value matches an independently computed formula;
  - new parameters default to values that keep existing levels unchanged.
- **Performance and access:**
  - DPR-aware canvas; cull off-screen nodes; dirty-rect redraw where needed.
  - Animate transform and opacity only.
  - Reduced motion turns animation into stills.
  - Colour is never the only signal (pair it with dash, glyph or label).
  - Tap-then-tap as an alternative to every drag.
  - Steps are announced to screen readers.
  - Each lab is lazy-loaded.

**Flagship labs to plan for (pick from the science PRDs; examiner-reviewed like questions):**
- **Physics:**
  - vectors and relative velocity;
  - projectile and circular motion;
  - Newton's laws with free-body diagrams;
  - work–energy bar charts;
  - rotation;
  - gravitation and orbits;
  - SHM ↔ the unit circle;
  - waves, standing waves and beats;
  - thermodynamic cycles (P–V);
  - kinetic theory;
  - electric fields and equipotentials;
  - capacitors;
  - a circuit builder with Kirchhoff's laws (see also `E:\Learn3AI\Claude\Circuit_Lab`);
  - magnetic fields and EMI;
  - AC phasors;
  - ray optics with the sign-convention trainer;
  - wave optics (YDSE, diffraction);
  - the photoelectric effect;
  - the Bohr model and spectra;
  - nuclear decay;
  - semiconductors (p-n junction, rectifier).
- **Chemistry:**
  - build an atom, and the orbital explorer;
  - a living periodic table with trend graphs;
  - VSEPR shapes;
  - gas laws;
  - thermodynamics (ΔG = ΔH − TΔS);
  - an equilibrium lab (Le Chatelier);
  - an acid–base and titration lab;
  - an electrochemistry cell builder;
  - kinetics (order and half-life);
  - solutions and colligative properties;
  - an organic mechanism step-player;
  - an organic conversion map (reagent graph);
  - a salt-analysis virtual practical;
  - a coordination-compound naming and isomer lab.
- **Maths:**
  - the unit circle → sine and cosine lab;
  - a function transformer;
  - limits and continuity;
  - a derivative as a live slope;
  - an integral as area (Riemann);
  - a differential-equation slope field;
  - conics (parabola, ellipse, hyperbola, from the definition);
  - complex numbers (Argand rotation);
  - matrices as transformations;
  - 3D lines and planes;
  - vectors;
  - probability (Bayes tree);
  - binomial and statistics;
  - sequences and series;
  - linear programming (feasible region);
  - permutations and combinations (counting tree).
- **Biology:**
  - the cell and organelles (label, then function);
  - mitosis and meiosis storyboards;
  - a Mendelian cross and Punnett lab;
  - a pedigree analyser;
  - Hardy–Weinberg;
  - DNA → RNA → protein;
  - the lac operon;
  - photosynthesis (light and dark reactions);
  - respiration (glycolysis, Krebs, ETS);
  - the cardiac cycle and ECG;
  - nephron filtration;
  - the nerve impulse;
  - the menstrual cycle hormone graph;
  - population growth (exponential vs logistic);
  - an ecological pyramid;
  - a biotechnology tools storyboard (rDNA, PCR, gel electrophoresis).

---

## 7. The product: every feature

### 7.1 Home, map and navigation

- **Landing page:** a scroll-driven three.js "PCMB universe" with objects from each subject. It is
  lazy-loaded, decorative and `aria-hidden`, falls back to a still gradient without WebGL, and is skipped once
  a profile exists.
- **Profile gate:** several local learner profiles per device. Each has a nickname, course, target profile
  (section 6.3), exam dates, a daily goal and an avatar colour. No sign-up.
- **Home dashboard:**
  - a "Continue / Start here" card from a transparent recommender that always says *why*;
  - the daily goal ring;
  - today's mission and daily challenge;
  - cards due;
  - mistakes to clear;
  - an exam countdown;
  - a weekly XP chart and a 12-week activity calendar;
  - the readiness meter per subject.
- **Universe map per subject** (the AlgoVerse pyramid, adapted):
  - units are domain tiles; **bridge tiles** join three neighbours across chapters or subjects (for example,
    "Electrochemistry" joins Redox, Electrostatics and Thermodynamics, and "Calculus in Physics" joins
    Derivatives, Kinematics and Work);
  - tile states: fogged, glimpsed, open, in progress, completed, mastered, review due;
  - an accessible list view twin;
  - unlocking follows the concept DAG, never the picture.
- **Chapter page:**
  - the ladder;
  - mastery rings per concept;
  - exam chips;
  - "Built on / You'll meet this again" spine links;
  - labs;
  - the quick sheet;
  - the chapter's Full-Marks checklist (section 7.8).
- **Navigation and search:**
  - Ctrl/Cmd-K palette with one-typo tolerance over chapters, concepts, formulas, labs and glossary terms;
  - breadcrumbs;
  - bottom tab bar on phones, sidebar plus top bar from 1024 px.

### 7.2 The chapter ladder (per chapter, each level with a pass mark and 1–3 stars)

1. **Discover:** the hook lab. Explore, predict and observe before any formula.
2. **Lesson:** 3–6 short blocks per concept. Block types:
   - text;
   - worked example (faded on second view);
   - titled steps;
   - table;
   - SVG diagram;
   - inline check;
   - "why it works";
   - "In the exam".
   
   Shown one step at a time.
3. **Cards:** formula, law and definition recall with spaced repetition.
4. **Recognition:** "which formula, law or structure applies?"
5. **Easy practice**, then **Guided** (hints open by default).
6. **Medium practice** by sub-pattern, then **Complex practice**.
7. **Board form:** 2-, 3- and 5-mark answers, derivations, diagrams and case-based items in the CBSE layout.
8. **Entrance form:** JEE Main, JEE Advanced and NEET patterns for this chapter, shown by target profile.
9. **Mixed**, then **Challenge** (per-question countdown; pauses when the tab is hidden; a timeout counts as
   a miss; can be switched off).
10. **Look back:** interleaves earlier chapters.
11. **Mastery checkpoint:** ≥ 80%, including at least one production item and one transfer item.

**Rules:**
- Passing a level unlocks the next.
- Unlocking the next *chapter* happens at **proficient**, not mastered, so students are never stalled.
- A device-level "Unlock all" switch (default **off**) exists for revision and teachers.
- A student can **test out** by going straight to the checkpoint.
- Content is **never** locked behind streaks, XP or timers. Lessons, labs, cards and the quick sheet are always
  open.

### 7.3 Practice hub

- **Smart practice:** roughly 40% weak concepts, 25% due reviews, 20% unseen, 15% maintenance, weighted by exam
  marks and the target profile.
- **Topic and concept practice:** pick any scope, and choose fresh generated questions.
- **Marathon:**
  - endless questions on a chapter, unit, subject or course;
  - subtopics ticked before starting;
  - adaptive difficulty (up after 2 right in a row, down after a miss);
  - optional **negative-marking mode** (+4/−1 with Skip);
  - running score, best runs kept.
- **Session presets:** 5-minute quick revision, 10 focused, 15 daily mission, 25 deep, 45 board section.
- **Daily mission** (cards + smart + 2 hard, with bonus XP) and **daily challenge** (same 5 questions for
  everyone, seeded by date, shareable as a spoiler-free emoji grid).
- **Speed drills:** 60 seconds each, on formulas, units and dimensions, the periodic table, standard
  integrals, trig values, biology one-liners and IUPAC prefixes.
- **Arcade:** Formula Rush and Sort Sprint (60 s, 3 lives, streak scoring), using decks from played levels.

### 7.4 Exam command centre

- **Mock papers built declaratively from the verified blueprints:**
  - **CBSE:** full theory paper per subject (sections, internal choice, real duration), half-yearly, unit test,
    and the practical/viva bank.
  - **JEE Main:** full paper and per-subject sectional paper, with the real marking (including numerical
    rules).
  - **JEE Advanced:** paper 1 and 2 style, with multi-correct partial marking, numerical, matching and
    paragraph types.
  - **NEET:** full paper and per-subject sectional paper, including any optional-question sections.
  - **Chapter test, sprint** (20 questions in 24 minutes) and **custom test** (choose chapters, count, time,
    marking).
  - A **partial-coverage label** ("N of M chapters ready") until the bank covers the whole paper.
- **Exam room UI:**
  - a deadline clock that can't be paused and survives closing the app;
  - warnings at 10 and 1 minutes;
  - a question palette with answered / marked / not visited;
  - mark for review;
  - keyboard shortcuts;
  - focus mode (navigation hidden);
  - auto-submit.
- **Analysis after every mock:**
  - score by section, chapter, question type and difficulty;
  - time per question against the pace target;
  - **skip next time** (wrong answers that overran their time budget);
  - **missed easy ones**;
  - the **negative-marking coach** (advice on keep vs skip once there are enough marked answers);
  - accuracy vs attempt rate;
  - a trend chart over history;
  - "Practise this" links;
  - every mistake goes to the notebook.
- **Written-answer trainer (CBSE):**
  - 2-, 3- and 5-mark theory, derivation and diagram questions;
  - the model answer is laid out point by point as the marking scheme credits it;
  - the student types or writes on paper, then ticks points;
  - keyword matching suggests points from typed text;
  - marks point by point, an examiner's tip, a rewrite list, and presentation advice (underline the final
    answer, units, labelled diagram).

### 7.5 Mistakes, review and mastery

- **Mistakes notebook:**
  - every wrong attempt is recorded with what the student entered;
  - the student tags the cause (concept, forgot formula, wrong formula, sign/convention, calculation, units,
    misread, careless, time);
  - a mistake clears **only when answered right in a later session**, using a similar seed, with bonus XP;
  - items whose template changed are marked "changed" and left out of review.
- **Spaced repetition** for cards and concepts: again / hard / good / easy, intervals growing about 1 → 3 →
  7 → 14 → 30 → 60 days, and a lapse steps back. Keep every interval in `config.ts`.
- **Mastery per concept and knowledge component, 0–100:**
  - gains scale with difficulty and shrink with hints;
  - a bonus for being right in a later session;
  - a capped loss on a miss;
  - fades after 14 days without practice, with a floor;
  - labels: Learning, Familiar, Proficient, Mastered, Fading.
  - **Watching never raises mastery past "started". Only evidence counts.**
- **Personal bests, session history, and a progress page:**
  - per-subject, per-chapter and per-concept bars;
  - difficulty charts;
  - a weekly chart and an activity calendar.

### 7.6 Revision tools

- **Formula bank** per subject, class and chapter. Every formula has **Try-it sliders** driven by its lab
  model, units and dimensions, validity conditions and the usual mistake.
- **Quick sheet per chapter**, printable on A4: formulas, reactions, diagrams to remember, exceptions,
  traps and mnemonics.
- **Mind map** per chapter and unit: tap a node to open its card, lesson block, lab or a practice question;
  export as SVG, PNG or print.
- **Chemistry extras:** named-reaction cards, a reagent → product conversion map, exceptions of the periodic
  table, and colour/test tables for qualitative analysis.
- **Biology extras:** diagram-label drills, comparison tables (mitosis vs meiosis, C3 vs C4…), a
  "line-by-line" fact-atom drill per chapter (the NEET favourite), and mnemonic cards.
- **Maths extras:** standard results and integrals, graph gallery of standard functions, a "which method?"
  trainer.
- **Glossary** A–Z, searchable, with deep links.
- **"Before the exam" pack** per subject:
  - highest-weight chapters;
  - the student's top recurring mistakes;
  - time per section;
  - a checklist;
  - a last-7-days and a last-24-hours plan.
- **Printable worksheets:** a generated set with an answer key and a reproducible seed code (for example
  `P12-7K3QA-M2X9B`), so a teacher or parent can regenerate the same sheet.

### 7.7 Practicals and viva (Physics, Chemistry, Biology)

- Every CBSE practical gets a **virtual experiment**:
  - apparatus;
  - procedure in order (a steps question);
  - an observation table that the student fills from the simulated instrument (with realistic reading error);
  - graph plotting;
  - the result with error analysis;
  - precautions;
  - sources of error.
- **Viva bank:** 100+ short questions per subject and class, as cards and quick quizzes.
- **Project ideas list:** original, with the evaluation points.

### 7.8 Full-Marks readiness (the "100%" promise, made honest)

- **Chapter Full-Marks checklist**, shown on every chapter page. A chapter is **Full-Marks Ready** when:
  - every ladder level is passed;
  - every card is "known";
  - no open mistakes remain from it;
  - the chapter test is ≥ 90%;
  - the board-form level is ≥ 90%;
  - the entrance-form level is ≥ 80% for the chosen profile;
  - every derivation and diagram the board expects has been self-marked at full marks once.
  
  Keep all thresholds in `config.ts`.
- **Readiness meter** per subject and per exam: a band (e.g. ±8 marks) projected from mastery × exam weight,
  with a recent full mock weighted heavily. It is labelled "indicator, not a prediction", and its inputs are
  shown.
- **Study planner:**
  - from today to each exam date, it allocates chapters by weight × weakness × remaining coverage;
  - it fits the daily goal;
  - it re-plans when the student falls behind, with a "catch-up" option and no guilt messaging;
  - it builds in revision weeks and a mock schedule (rising to one full mock a week, then more).
- **Coverage grid ("What's inside"):** every chapter × {lesson, lab, cards, questions, long answers, mocks},
  showing status honestly.

### 7.9 Motivation (calm, evidence-based)

- XP only for evidence:
  - correct answers by difficulty;
  - partial credit on long answers;
  - hint penalties down to a floor;
  - diminishing returns on repeats;
  - **0 XP for just viewing**.
- Ranks (for example Aspirant → Scholar → Topper → Ranker).
- **Forgiving streaks:**
  - freezes earned every 7 days (up to 2);
  - repair a broken streak of 3+ days by doing 15 questions within 3 days.
- Level stars, Law Cards collected in a Journal when a law is discovered in a lab, and achievements defined
  declaratively.
- Short celebrations that can be switched off. Optional synthesised sounds (WebAudio, no files) and vibration.
- No public leaderboards, no lives, no shaming.

### 7.10 Settings

- Profile:
  - nickname;
  - course;
  - target profile;
  - exam dates;
  - daily goal.
- Experience:
  - theme (system, light, dark, high-contrast);
  - skin;
  - reduced motion and still diagrams;
  - sound;
  - celebrations;
  - challenge timer;
  - font size.
- Unlock all levels (this device).
- **Data:**
  - backup and restore (section 8.3);
  - "keep my data" persistent storage request;
  - offline downloads per subject;
  - reset progress;
  - delete profile (each with confirmation).

### 7.11 Optional AI helper without a server

- A **"Copy tutor prompt"** button on questions, mistakes and labs (from AlgoVerse). It copies a well-formed
  prompt (the question, the student's answer, the marked solution and what to explain) to the clipboard, so
  the student can paste it into their own AI assistant.
- Nothing is sent anywhere by the app.
- Labelled clearly. Never used for marking.

---

## 8. Platform and architecture

### 8.1 Stack (proven in the earlier builds)

- **Monorepo:** pnpm workspaces; strict TypeScript (`noUncheckedIndexedAccess`); packages are consumed as
  TS source.
- **Web app:**
  - Next.js (App Router) with `output: 'export'`, React and Tailwind v4.
  - **Before writing any Next.js code, read the installed version's docs in `node_modules/next/dist/docs/`.**
    The APIs differ from what models remember (see AGENTS.md in the earlier repos).
  - If a measured reason appears to switch to Vite + React with per-route static HTML (the AlgoVerse
    approach), record it as an ADR first.
- **Packages** (layering: nothing reaches upwards):
  - `units`: dimensions, units, significant figures, formatting.
  - `facts`: dated constants and data tables.
  - `science-engine`: model contract, LabSession, playback, CurveTrace, condition language, prediction
    measurement.
  - `physics-engine`, `chemistry-engine`, `maths-engine`, `biology-engine`: pure models and domain
    calculators (stoichiometry, equilibrium, genetics).
  - `content-schema`: Zod schemas plus integrity checks.
  - `generators` and `harness`.
  - `learning`: ladder, mastery, SRS, smart practice, recommender, mock planner, readiness, planner.
  - `play`: session state, timers.
  - `game-engine`: levels, scoring, arcade.
  - `progress-store`: event log, reducer, backup.
  - `graph-engine`, `simulation-renderer`, `viz-player`: step player and storyboards.
  - `ui`: tokens and primitives.
- **Content:** `content/<subject>/<class>/<chapter>/…`, plus a generated **outline** and **catalogue**, so
  list screens never load chapter content.
- **Maths and chemistry typesetting:**
  - KaTeX with the mhchem extension, **pre-rendered at build time** where possible, with fonts self-hosted.
  - Structures use the shared molecule drawer. Biology diagrams are original SVGs with label anchors.
- **Charts:** hand-made SVG or canvas plus `d3-scale`; no heavy chart library.
- **All tunable numbers** (pass marks, SRS intervals, XP, mastery rates, mixes, thresholds, budgets) live in
  one `config.ts`.

### 8.2 GitHub Pages hosting

- Static export with `basePath` and `assetPrefix` from `NEXT_PUBLIC_BASE_PATH`, format-validated. Use
  `trailingSlash`.
- A `withBase()` helper covers everything Next does not prefix: outline, catalogue, chapter packs, service
  worker and its scope, manifest, icons, KaTeX fonts.
- A `404.html` that routes deep links. Every route exports real HTML so deep links return 200, with correct
  titles and a `sitemap.xml`.
- **CSP as a meta tag**, with hashes for inline scripts, because Pages cannot send headers. No third-party
  origins.
- **Deploy:**
  - `.github/workflows/pages.yml` does build and upload only, started by hand (`workflow_dispatch`), to save
    Actions minutes.
  - All heavy checks run locally.
  - `scripts/release.mjs` (and a `Deploy.bat` wrapper) refuses to run:
    - off `main`;
    - with a dirty tree;
    - more than once in 24 h (overridden by `--again`).
  - After those guards it runs `release:check`, pushes, triggers the workflow, waits, and smoke-tests the
    live outline and version file. `--dry` runs the checks only.
- **Respect Pages limits:** repository and site size, and bandwidth. Keep images as SVG; compress
  everything else. If the site approaches about 1 GB, split by subject into separate Pages sites behind one
  landing page. That is an owner decision.

### 8.3 Storage, backup and "continue on the same system"

- **IndexedDB via Dexie**, accessed only through `progress-store`. It holds an **append-only event log**
  (attempt, level_result, card_review, xp, mock_*, mistake_tagged, written_result, law_discovered,
  preference_set, …) from which a pure reducer derives all progress.
  - Writes that belong together go in one transaction.
  - An in-memory store is used for tests and when IndexedDB is blocked (with a visible warning).
- **Call `navigator.storage.persist()`** after the first meaningful session and show the result, so the
  browser is less likely to evict data.
- **Backup:** a versioned JSON file containing profile, events and settings, with a checksum.
  - **Restore:** validate with Zod, show a preview (profile, dates, counts), then choose **merge** (union of
    events by id, the default) or **replace**. A failed restore changes nothing.
- **Optional auto-backup** on Chromium desktop: the File System Access API writes a backup file to a folder
  the student chooses, at the end of each session. Elsewhere, show a gentle weekly "Back up now" reminder.
- Explain plainly in Settings and in onboarding:
  - progress lives in this browser on this computer;
  - clearing site data erases it;
  - a backup file moves it to another browser or computer.
- Multiple local profiles per device, a profile switcher, and per-profile export.

### 8.4 Offline (PWA)

- A hand-written service worker built by a script:
  - a cache per build id;
  - the shell precached;
  - chapter packs cached on first open;
  - **Settings → Offline downloads a whole subject pack**;
  - navigation falls back to the cache after about 4 s;
  - an `offline.html` page;
  - a friendly "update available" toast.
- **Budgets, enforced by tests:**
  - shell ≤ 3 MB;
  - ≤ 1 MB per chapter pack;
  - small index entries per chapter;
  - labs and three.js lazy-loaded.
- An installable manifest with maskable icons. The app is fully usable without installing.

### 8.5 Accessibility and responsiveness

- **Phone first:** 320 px minimum, no sideways scroll, 44 px targets, portrait and landscape.
- **Desktop:** from 1024 px, sidebar, reading column and lab-plus-panel layouts.
- WCAG 2.2 AA in every theme. Tokens are AA-checked by a unit test.
- Keyboard everywhere:
  - 1–6 select options;
  - Enter submits;
  - H opens a hint;
  - Space flips or plays;
  - ←/→ step;
  - R resets;
  - / searches.
- Polite live regions; alt text and `ariaSummary` for every figure and graph; reduced motion respected.
- Internationalisation-ready strings in locale files.

---

## 9. Visual design: beautiful, calm, premium

- **Look:** dark-first, with light and high-contrast themes; a "calm laboratory" tone with neutral slate
  surfaces, one accent, and **subject hues used only for identity**. For example:
  - Physics: indigo;
  - Chemistry: teal;
  - Maths: amber;
  - Biology: green.
  
  Choose the final hues in the design spec, AA-checked.
- **Tokens:** every colour, radius, shadow and spacing is a token in `globals.css`. There are separate
  `*-ink` and `*-soft` text tokens. Components never hold hex values. Canvas renderers read the same CSS
  variables, so themes reach the labs.
- **Semantic colour roles in labs:**
  - x-components / cosine: one hue;
  - y-components / sine: another;
  - force, velocity, field, current: one each.
  
  Each role is always paired with a glyph or dash pattern.
- **Type:**
  - a display face (e.g. Outfit) with Inter for text and JetBrains Mono for working;
  - tabular numerals;
  - a serif maths stack under KaTeX;
  - a 12–40 type scale on a 4 px grid.
- **Surfaces:**
  - glass panels with an `@supports` fallback;
  - isometric cards with `color-mix(in oklab, …)` faces;
  - 8 px panels and 6 px controls;
  - soft lifted shadows.
- **Motion:**
  - rise, pop, shake and star keyframes;
  - flow dots along links;
  - graphs that draw where the point has been;
  - all of it off under reduced motion.
- **Icons:** one SVG pictogram set, no emoji in the UI.
- Write a short design spec with screenshots before building screens (`docs/design/`), and get the owner's
  approval on it.

---

## 10. Content production at scale (agents)

1. **One foundation agent** builds the platform, the authoring APIs and one model chapter, and announces when
   the authoring API is stable.
2. **One author agent per chapter**, in its own git worktree and branch, with `node_modules` linked.
   - It owns only that chapter's folder plus its generators and tests.
   - It lists anything else it needs under "needed from the platform".
   - It reads the chapter map (section 5.2) and the private source notes, never the PDF text into the repo.
3. **One independent examiner per chapter.** The examiner gets the code and the report, not the author's
   conclusions, and:
   - re-works at least two seeds of every generator by hand from the printed question alone;
   - writes probe tests that force every branch;
   - checks every fact atom, card, lab caption, Explain card and lesson block against the authorities;
   - checks the originality rules;
   - rules on every point the author was unsure of, and records each ruling in `docs/plans/rulings-<n>.md`;
   - corrects directly and commits;
   - replies with a verdict: "sound as written", "sound after corrections" or "still has open problems".
4. **Briefs:**
   - `docs/briefs/author-brief.md` and `docs/briefs/examiner-brief.md`, one page each, adapted from CA
     Foundation;
   - each has the task, the files owned, the accuracy rules, the checks to run and the exact reply format.
5. **Merge in batches.** Merge examined branches, regenerate the catalogue and outline **once**, union the
   content-hash pins and facts by hand, run the full check, then deploy. Ship each batch; don't wait for
   everything.
6. **Commit after every milestone** in every agent. Resume interrupted agents with an exact "you stopped at"
   message.
7. **Pace:** at most 3 authors plus their examiners at once. Start the next as each finishes.
8. **Teacher authoring path (later):** a lossless spreadsheet round trip (QuantMaster), with dry-run diff by
   default and `--write` that validates and rolls back on failure. Store fractions and percentages as text.

---

## 11. Quality gates (all must pass before any release)

1. **Content:**
   - harness green for every template (300 seeds);
   - probes green;
   - fact atoms examined;
   - `content:report` read by an examiner for every new or changed template;
   - content hash pins respected.
2. **Integrity:**
   - Zod schemas;
   - cross-references (concept ids, misconception ids, formula ids, lab ids);
   - an acyclic `buildsOn`;
   - lab predictions reachable;
   - figures never reveal the answer;
   - no option equivalent to another;
   - answer positions balanced;
   - coverage table has no missing line for a shipped chapter;
   - tests read chapter lists from the outline, never hard-coded counts.
3. **Correctness review:** an independent pass against the current NCERT and the marking schemes for every
   chapter (wrong numbers, misconception-teaching explanations and constants that differ from textbook tables
   were all found in earlier builds).
4. **Originality audit** (`scripts/audit-originality.ts`):
   - scans every tracked file, file name, UI string, comment, fixture and report against a gitignored
     `.audit/denylist.txt` (book, author and publisher names) and generic phrases ("the book", "page",
     "study material");
   - prints only path and category, never the matched text;
   - human review of similarity for every new chapter.
5. **Unit tests (Vitest)** for engines, models, renderers (with a recording fake canvas), generators,
   learning, play, storage and backup. **Accessibility:** axe tests, plus the token contrast test.
6. **Browser tests (Playwright):**
   - phone (Pixel 7), tablet and laptop viewports;
   - against both the dev build and the static export **served under the Pages base path** (a separate
     `playwright.pages.config.ts`).
   - They cover:
     - a full ladder level;
     - a lab in each mode;
     - a long answer;
     - a full mock with auto-submit;
     - Marathon;
     - mistakes clearing;
     - offline reload;
     - backup and restore (merge and replace);
     - profile switching;
     - themes;
     - reduced motion;
     - keyboard-only use.
7. **Build guards:**
   - `check-no-test-code` fails if test bridges (`window.__test`) leak into `out/`;
   - bundle and offline budgets;
   - every route has a title.
8. **Commands:**
   - `check` (lint, validate content, unit tests, build);
   - `check:full` (adds browser tests);
   - `release:check` (everything on both builds);
   - `catalogue`;
   - `content:report`;
   - `content:hash`;
   - `audit:originality`;
   - `coverage`.

---

## 12. Phases (highest priority first)

**Exit rule for every phase:**
- the full check is green;
- content is examined;
- the release is deployed to GitHub Pages;
- a short report states what shipped, the counts, examiner verdicts and what is next.

**Phase 0: Research, plan and design (short).**
- Section 4 research.
- The scope matrix.
- Blueprints for CBSE, JEE Main, JEE Advanced and NEET.
- House rules per subject: conventions, units, g, significant figures, IUPAC, naming.
- The full chapter list with weights.
- The design spec.
- The ADRs for the stack and for single vs per-subject sites.
- Owner review.

**Phase 1: Platform plus one model chapter, end to end.**
- Platform:
  - monorepo and ported packages;
  - app shell, profiles, storage, backup, offline, settings;
  - GitHub Pages deploy;
  - ladder, lessons, cards and SRS;
  - the question kinds the first chapter needs;
  - harness and report;
  - lab framework and step player;
  - mastery and Mistakes.
- **One chapter complete:** discover lab, lessons, cards, generators, board form, entrance form, checkpoint,
  quick sheet.
- Exit: a student can open the Pages URL on a phone, learn and practise the chapter offline, see progress,
  back up and restore.

**Phase 2: Breadth.**
- A base bank for every chapter of the first subject, highest weight first, in examined batches:
  - concepts, lesson, cards;
  - hand-written questions;
  - generators at every difficulty;
  - one lab or storyboard per chapter;
  - the ladder.
- Topic practice, Marathon, smart practice, daily mission and challenge.
- Then repeat for the other three subjects.
- Exit: every syllabus line of every course is covered by at least one level.

**Phase 3: Exam readiness.**
- Mock papers from the blueprints (CBSE, JEE Main, JEE Advanced, NEET) with full analysis.
- The negative-marking coach, the readiness meter, the study planner and the Full-Marks checklist.

**Phase 4: Depth.**
- Written-answer trainer, derivation trainer, case studies, diagram questions.
- JEE Advanced multi-correct, matching and paragraph sets.
- NEET statement-based and fact-atom depth for Biology.

**Phase 5: Labs shelf.**
- Flagship labs per subject (section 6.6), each with Watch / Play / Activities and examiner review.
- Practical virtual experiments and the viva bank.

**Phase 6: Revision tools.**
- Mind maps, the formula bank with Try-it, quick sheets, glossary, "Before the exam" pack, worksheets with
  seed codes, speed drills, arcade, universe map.

**Phase 7: Polish and growth.**
- Performance and accessibility audit; the landing world.
- A second language if requested.
- More generators where reports show thin variety.
- A **yearly re-verification checklist**: syllabus, patterns and facts to re-check each session.

**Keep adding.** After Phase 2, every phase also adds generators and questions to the chapters with the highest
weight and the thinnest variety. Track the counts per chapter in `docs/content-plan.md`.

---

## 13. Lessons from the earlier builds (avoid these)

**Content:**
- **Unstated conventions** produce wrong answers a student could defend. Write the convention into the
  question.
- **Old textbook treatments** must never appear as wrong options.
- **Random distractor picks** can drop the key mistake. Always include it.
- **Answer position bias:** 28 MCQs in one build always had the answer as the smallest or largest option.
  Balance it.
- **Options too close together, or equivalent forms of each other.** Enforce a gap and a non-equivalence
  check.
- **Unbelievable numbers**, and "long questions" too thin for their marks. Difficulty decides marks.
- **Figures and drawn cards that give the answer away** ("a floating block floats"). Default to no drawing
  when it reveals the answer.
- **Invented measured data.** Show textbook table values as data, and mark missing values as missing.
- **Correctness reviews found real errors in authored text.** Never skip the examiner.

**Platform:**
- **Locked worlds:** a new learner could reach only 1 of 23 levels. Test that every chapter's first level is
  reachable.
- **Leaving quickly lost a result** until related writes shared one transaction.
- **Import that replaces** wiped progress. Merge by default.
- **Precache didn't scale** until content moved into per-subject offline packs. Starting a mock loaded every
  chapter, which was heavy on low-end phones; load lazily per section.
- **The mock clock ratcheted** when the device clock jumped. Use monotonic time where possible.
- **Midnight flakes** in daily-seed tests. Freeze time in tests.
- **Tests that assume empty content** or a fixed chapter count. Read from the outline.
- **Generated files conflict** across branches. Regenerate once at merge.
- **Base-path bugs** appear only under the Pages subpath. Test there.
- **HTTP/3 stalls** left a site on "Loading…" on some networks. Keep a timeout fallback.

**Tooling:**
- **Next.js version drift.** Read the local docs first. TypeScript 7 was rejected because Next's type
  checking still needs the TS 5 API.
- **Excel turns 1/2 into a date** and 25% into 0.25. Store such cells as text.
- **Windows:**
  - line endings and path separators;
  - EMFILE;
  - Playwright with 1–2 workers (or the Edge channel) because the unsigned Chromium stalled under the
    antivirus;
  - AVG CyberCapture froze the PC when sandboxing unsigned launchers, so run nothing heavy in the background
    without approval, and the owner may add an antivirus exclusion for the project folder.

**Process:**
- **Over-scoping:** a 16-document server design was abandoned for a static site. Start static, and keep the
  docs in step with the code.

---

## 14. How to work and report

- Before coding against any library, read the installed version's docs and heed deprecations.
- Keep one plan file per phase in `docs/plans/`, and mark progress there, not in chat.
- **Record decisions as ADRs** in `docs/adr/`.
- **After each batch, report:**
  - what shipped, with the live Pages URL;
  - counts per chapter: concepts, cards, hand-written questions, templates by kind and difficulty, fact atoms,
    labs, long answers, mock-ready share;
  - examiner verdicts and corrections;
  - test results (including failures);
  - coverage status;
  - what is next, and decisions needed from the owner.
- **Ask the owner only for their decisions:**
  - branding and name;
  - subject hues;
  - single vs per-subject sites;
  - the textbook-naming policy;
  - scope cuts;
  - which PDF or chapter comes next.
  
  Otherwise choose a sensible default, say so, and continue.
- Never commit PDFs or extracted text. Never send learner data anywhere.

---

## 15. Definition of done

- Every syllabus line of every course in all four subjects is covered by:
  - a lesson and cards;
  - original hand-written questions;
  - generators or fact-atom templates at every difficulty;
  - board-form and entrance-form levels for the chapters each exam tests;
  - at least one lab or storyboard per chapter;
  
  all of it examined.
- Long answers, derivations, diagram questions and case studies exist wherever CBSE asks for them.
- JEE Main, JEE Advanced and NEET mocks follow the verified current patterns. CBSE mocks follow the current
  blueprint.
- The Full-Marks checklist, readiness meter and study planner work per subject and per exam.
- The site runs from GitHub Pages:
  - on phone and laptop;
  - works offline per subject after one download;
  - keeps progress on the device;
  - backs up and restores (with merge) across browsers and computers;
  - passes the full check under the Pages base path.
- Content is pinned and versioned. The originality audit is clean. The sources notes, rulings and the yearly
  re-verification checklist are up to date.
