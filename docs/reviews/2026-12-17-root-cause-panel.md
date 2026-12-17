# Why Centum is slow, costly and looks plain: root causes and decisions (17 Dec 2026)

The owner asked why the work takes so long and uses so many tokens, and why the app does not feel as rich as Lumen. This panel weighed it against measured numbers. It was run in one pass, without helper agents, to keep the cost down.

**Panel:** a physics professor, a coaching expert, a top student, an average student, a product designer, an engineering lead, and a cost and delivery lead.

## The numbers

| | Centum | Lumen |
|---|---|---|
| Age | 3 weeks (from 27 Nov) | 3 weeks (from 26 Nov) |
| Commits | 447: 123 content, 90 fix, 71 feature, 37 docs, 28 test | 9 (squashed) |
| Content source | 55,200 lines | 128,200 lines in 687 files |
| Content **tests** | 14,100 lines (one line of test per 4 of content) | — |
| Engine and app tests | 21,700 lines; 3,716 unit tests and 148 browser tests | 305 test files |
| Docs, plans and rulings | 15,300 lines in 83 files (rulings alone: 2,550) | — |
| Simulation scenes | 13 lab models, each with several modes, all ported from Lumen's 12 Class 12 topics | 135 scenes across 52 physics topics ("333 playable concepts") |
| Where a learner meets a simulation | the first level of a chapter, plus a few lesson blocks; 0 figure blocks in the XII-3 and XII-9 lessons | the simulation **is** the page |

**Tokens for Phase B alone:** about 2.9 million in helper agents:
- seven builders and authors at 170k–370k each;
- three examiners at about 130k each;
- one reviewer at 224k;
- one fixer at 340k+.

Each one reread the codebase from zero before working. The Phase A expert panel used 14 more.

**Time:** the last fix pass finished its code in about 30 minutes. It then sat for hours behind a release check that failed on 4 phone lab tests. Those tests time out when the machine is busy, and they pass when rerun (24/24 on a rerun with 2 workers).

## The debate

**Cost and delivery lead.** "We built a verification machine, and it now costs more than the content it checks:
- every question passes through an author, a generator with named mistakes, a separate examiner, a rulings file, a bespoke per-chapter test file, a content hash, a coverage document and a report;
- XII-3 alone has 3,900 lines of content and 373 lines of tests written just for it;
- when we add a question kind, six packages change.

None of this is visible to a student."

**Engineering lead.** "Two habits multiplied it:
- **Parallel helpers.** Seven helpers each pay 100k+ tokens just to read the repo, then each runs the full release check. Parallel saves clock time only when it works. When the shared browser suite is flaky, every helper waits on it, and some stall.
- **The flaky browser suite.** It runs four emulated browsers at once, each drawing canvas labs, so pages time out on a busy machine. We paid for this flake in Phase 1, in Phase A and again today."

**Physics professor.** "The physics checking caught real errors:
- a wrong field direction;
- a dishonest JEE Advanced tag on a whole chapter;
- named mistakes that did not lead to their option.

Keep a check, but make it cheap:
- answer keys and wrong-option values are checked by machine, as the harness already does;
- a human-style examiner only reads a **new chapter**, once;
- additions to an examined chapter need only the machine checks."

**Coaching expert.** "Content volume is not the problem. Centum already has over 400 question templates with unlimited variants, about 500 hand-written questions, an exam room and 13 simulations. The student does not feel it, because it is presented as a text quiz. In my classroom the picture comes first and the question second."

**Product designer.** "Lumen feels rich because:
- the first thing on every page moves and answers to your hand;
- the landing counts what you can play;
- each topic has several scenes.

Centum hides its simulations:
- one per chapter, behind 'Discover' as level 1;
- the chapter page is a list of 13 text rows;
- the Learn page is a list of chapter names;
- nothing on Home moves.

We have the same scenes Lumen has for Class 12 (we ported them), and we show them less than Lumen does. This is a presentation gap, not a content gap."

**Top student.** "I want to open a chapter and play with the circuit straight away, then do questions with the picture in front of me. Text rows of levels feel like homework."

**Average student.** "The labs are the only part that felt fun, and I found them once. Put them where I land."

**Engineering lead, on Lumen's architecture.** "Lumen's speed comes from one decision: content is a **declarative file** (variables bound to a shared model, a scene that draws it, the explanations), and a large shared renderer (77,000 lines, 135 scenes) does the drawing. Adding a topic means writing data, not code and tests. Centum already uses the same lab schema; it was ported from Lumen. We should lean on it, not build a second path."

## Root causes, agreed

1. **The verification apparatus outgrew the product.** It has 14,100 lines of content tests, 2,550 lines of rulings, examiner rounds on every addition, and new platform work (question kinds, exam engine) before the existing richness was visible.
2. **Too many helper agents, each starting cold.** The token cost is mostly orientation and repeated full checks, not useful work.
3. **A flaky browser suite on the critical path.** It stalls every merge and helper.
4. **The UI hides the best content.** The simulations Centum already has (13 labs with several modes each, the same as Lumen's Class 12) are buried in one level per chapter. Pages lead with text lists.

The owner's suspicion is right: the content is there, and the UI does not show its worth.

## Decisions

### How we work, from now on

- **D1. One examiner reading per *new chapter*, never per addition.** Additions to an examined chapter pass the machine checks: schema, harness, answer re-solve, tags and originality.
- **D2. No new bespoke per-chapter test files.** Shared content rules live in `content/src/*.test.ts` and apply to every chapter. Existing chapter tests stay but are not grown.
- **D3. At most two helper agents at a time,** each with a narrow brief naming exact files. Prefer doing small and medium work directly. No 14-agent panels.
- **D4. Helpers run typecheck, lint and the affected unit tests only.** The full release check runs once, by the controller, before publishing.
- **D5. Make the browser suite deterministic.** Fewer parallel browsers, and lab tests that wait for the lab instead of a fixed time. A flaky test is fixed or removed the day it flakes.
- **D6. No new platform features until the visible experience catches up.** Phase C (board figures) is re-scoped: simulations and pictures first.

### What students see, now ("simulations first")

- **S1. A Labs section on the Learn page.** Every chapter's simulations as large cards, each opening straight into play, with its modes listed as things to try.
- **S2. Every chapter page opens with its simulation,** live and playable above the level list, with a mode picker. Levels come second.
- **S3. Home shows a simulation to try,** rotating daily, with one line on what to look for.
- **S4. Lumen-style counts:** the landing and the Learn page say how many simulations and modes you can play.

### Next, after S1–S4 ship

- **N1. Questions with pictures.** A template whose question has a matching lab mode shows that scene's still drawing beside the prompt, using the same renderer at a fixed state (Phase C's figures, built on what exists).
- **N2. Concept pages with the lab mode embedded at each concept** (the panel's Phase D concept pages), regrouping the existing lesson blocks.
- **N3. Class 11 Physics** by porting Lumen's Class 11 topics (about 35 topic files and their scenes), through the declarative path, with one examiner reading per chapter.
