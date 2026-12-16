# Centum expert panel: gaps and the agreed plan (16 Dec 2026)

**Status:** for the owner's review. Nothing in this document has been built yet.

**The panel:**
- a physics professor;
- a maths professor;
- a chemistry professor;
- a JEE/NEET coaching expert;
- a top student (JEE Advanced aspirant);
- an average student (60–65%, low-end phone, English as a second language);
- a learning and accessibility designer.

The panellists are simulated experts, each reviewing from one role.

**How they worked:**
1. A factual tour of Centum, Lumen and QuantMaster: 251 phone and laptop screenshots, plus counts from each repository.
2. **Round 1:** seven independent positions.
3. **Round 2:** each member read the other six and argued six contested questions.

Every paper is in [2026-12-16-panel/](2026-12-16-panel/). The tour is [TOUR.md](2026-12-16-panel/TOUR.md).

---

## 1. The verdict, which all seven members agree on

**Centum's teaching is the strongest of the three apps, and its presentation hides that.** No sibling app has these:
- KaTeX maths;
- feedback that names the exact misconception;
- worked steps after every answer;
- self-marking against board marking points;
- units and significant figures;
- every number checked by machine.

But physics is a subject of pictures, and Centum is told in words:

| Fact | Count |
|---|---|
| Chapters with no lesson figure at all | 8 of 14 (2, 3, 4, 5, 6, 8, 9, 10) |
| Derivation walkthroughs that draw anything | 0 of 52 (each shows a "diagram" chip and nothing drawn) |
| Marking points that award marks for a diagram the model answer never shows | 42 |
| Hand-written questions with a figure | 1 of 426 (QuantMaster: 282 of 1,661) |
| "Diagrams to draw" on the quick sheets, given only as text | 68 |
| Taps from a chapter to its first practice question | over 80 |
| "Next" screens in the chapter 1 lesson | 68 (about 4,900 words) |
| Lab controls shown at once; lab page height on phone | 18; about 6,800 px |
| Exam room | "Coming soon", 5 weeks before JEE Main session 1 (20 Jan) and 9 before CBSE Physics (16 Feb) |

**The good news:** most of the drawing machinery already exists. There are six screen-reader-ready figure components and 47 tested scenes. Ray optics, circuits, the double slit and capacitors can already be drawn, but only generated questions use these drawings. Closing the visual gap is mostly authoring work, not engine work.

## 2. Bugs found (fix first)
1. **A lab angle reads "3437.7°".** An angle already in degrees is converted again as if it were radians. The same bug appears on the prism angle, and in Lumen's copy of the electrostatics lab.
2. **The Home "Full-Marks progress" ring is fixed at 0** ([HomePage.tsx:80](../../apps/web/src/ui/home/HomePage.tsx)). It still reads 0 after real work.
3. **Exam tags are inflated.** The default puts JEE Advanced and NEET tags on every board question, even 1-mark ones and 5-mark derivations ([phy12-01/handwritten.ts:11](../../content/src/phy12-01/handwritten.ts)).
4. **The superposition formula on the quick sheet is cut off at the card edge.**
5. **The text says "the figure" one screen before or after the figure**, for example the triangle of charges in chapter 1. In chapter 4 a question names a diagram that does not exist.

(One concern was dropped: naming NCERT for alignment is allowed by ADR 0005.)

## 3. The gaps, grouped

### A. Flow: practice is locked away
- The ladder demands the lab (5 observe + 1 predict + 1 challenge), then 68 lesson screens, then cards, before any practice.
- The lab warns that nothing is saved part-way through.
- 13 ladder levels per chapter must be passed strictly in order.
- Wrong-answer feedback doesn't mark the chosen option ✕ or the correct one ✓, and gives no second try.
- Board long answers show all the marking points before the student writes anything, so the student reads the answer and ticks it.
- Asking for the first hint costs XP, which discourages asking for help.

### B. Visuals: the subject is pictures, the app is words
- The derivations are not drawn.
- The diagram marks have no model diagram.
- Questions that describe an arrangement or a graph show none.
- There are no "which graph?" questions.
- Feedback never draws the working.
- Motion is missing where motion is the physics: phasors, EM waves, Lenz's law and alpha paths.

### C. Exam readiness: no mocks, no clock, no trustworthy numbers
- There is no exam room or timed test, apart from one 45-second level.
- There is no Progress page, and the time taken per question is recorded but never shown.
- **There is little MCQ volume for NEET and JEE Main.** 335 of 401 templates are numeric-entry, yet each already computes 3–4 named wrong answers that could be options.
- **The question kinds don't match the papers.** Only mcq, assertion-reason, numeric, ordering and long exist. Missing:
  - integer;
  - Statement I/II;
  - match-the-list;
  - multiple-correct;
  - case study, which is 8 of the 70 CBSE marks.
- **There is no JEE Advanced-level material.** The "entrance" questions plug numbers into a single formula.

### D. Reading: long, dense and unstyled
- One block per screen, so a learner can't look back at the formula or figure.
- Lines run 131–139 characters on laptop.
- There is no page title, and the progress bar is browser grey.
- Lists show a literal "- ".
- Six chips sit above every question prompt.
- The board model answer is in plain Unicode, not KaTeX.

### E. Labs overwhelm
- All modes' 18 sliders and about 20 values are shown at once.
- The drawing is small in a large blank canvas.
- On phone, the experiment a learner predicted runs off-screen.
- 72 lesson steps embed the whole lab.

### F. Ready for the next subjects?
- **Maths needs:**
  - an answer box that takes `3/4`, `√3/2` or an expression, and accepts any equivalent form;
  - function plots;
  - geometry figures;
  - working laid out line by line.
- **Chemistry needs:**
  - drawn structures and curly-arrow mechanisms (Lumen has a molecule module to port);
  - 3D shapes;
  - reaction cards with a reverse mode;
  - a memory layer for named reactions and exceptions;
  - valence and equation-balance checks.

## 4. Where we are overdoing it
The panel and the engineering numbers agree:

1. **Content checking is far heavier than presentation work.**
   - **The numbers:** since November there have been 356 commits. 144 fixed or re-checked content through examiner rounds; 24 changed what a learner sees.
   - **The cause:** each chapter goes through several examiner rounds, and fine points get the same fix pass as real errors.
   - **Agreed:** one examiner round per chapter, fixing real errors only, with minor points logged, not fixed.
   - **What stays machine-checked:**
     - answer keys;
     - wrong-option values;
     - units, including a typed angle unit, which would have caught bug 1;
     - exam tags;
     - mock blueprints;
     - that every figure comes from the checked physics model.
2. **The ladder has 13 strict levels.** It becomes a recommended order: no locks, with a "Continue" card and a test-out.
3. **The lesson has 68 one-block screens.** These become about 12 scrolling concept pages per chapter, regrouped rather than rewritten, with depth folded away, not deleted.
4. **72 full-lab embeds.** These become mini-labs: the drawing, 1–2 sliders and one predict task. The full lab moves off the main path.
5. **The storyboard autoplay and speed control animate text.** They are dropped until there is a drawing to animate.
6. **XP, ranks and 50-XP goals.** Show marks wherever a score exists, and set goals in questions and minutes.
7. **Proposals the panel cut from its own lists for now:**
   - an 840-term glossary (it becomes 10–15 key terms per chapter);
   - the printable parent report;
   - emoji achievements;
   - seven new animations, which ship as stills first;
   - 350 JEE Advanced problems before February.
8. **Engineering:**
   - The 4-minute release check is fine as it is.
   - The browser-test flakiness came from six test browsers drawing the 3D landing at once. The fix in progress turns the 3D world off in test builds. It should be finished, not expanded.

## 5. The agreed order of work
All seven ranked the work in Round 2. Five put the quick flow fixes first, and two put the exam room first with the fixes running alongside it. All seven put getting Maths and Chemistry ready, and the JEE Advanced tier, after the boards.

### Phase A: quick flow fixes and bugs (about a week; target 23 Dec)
1. **Fix the five bugs:**
   - the angle;
   - the ring, made real or removed;
   - honest exam tags, tagged by question form rather than by concept;
   - the clipped formula;
   - figures and text kept together.
2. **Open the ladder:**
   - no locks, with the order kept as a recommendation on a "Continue" card;
   - a short test-out that records the levels it proves;
   - the lab optional, with progress saved at every step;
   - "Practise now" within 3 taps of Home.
3. **Fix the feedback:**
   - ✓/✕ marks on the options, with "Your answer" and "Correct answer";
   - one retry on easy levels;
   - the first hint free.
4. **Board long answers in three stages:**
   1. write it on paper, with an optional timer;
   2. show the marking scheme;
   3. tick the points.

   The model answer is in KaTeX.
5. **Visual basics:**
   - one meta line ("Board · 1 mark · Easy") instead of six chips;
   - a styled progress bar;
   - real bullets;
   - a reading width of 66 characters;
   - a page title on lessons.
6. **Finish the parked test-flake fix:**
   - the 3D world off in test builds;
   - a full-page fallback when a client navigation stalls;
   - the no-store test server.

### Phase B: exam room (target 15 Jan, before JEE Main)
1. **Port QuantMaster's mock engine**, which is 262 lines:
   - a palette;
   - mark for review;
   - a clock that can't be paused and survives closing the app;
   - auto-submit.
2. **Add the new question kinds, designed once for every subject:**
   - integer;
   - Statement I/II;
   - match-the-list;
   - multiple-correct;
   - case study.

   Author about 6 per chapter.
3. **Turn numeric templates into MCQs.** Every numeric template can render as a 4-option MCQ: the right value plus its modelled wrong values. Picking a wrong one shows its misconception.
4. **Tests:**
   - a chapter test: 20 questions in 24 minutes;
   - a JEE Main Physics sectional: 20 MCQ + 5 numerical, +4/−1, 60 minutes;
   - a NEET Physics sectional: 45 questions, +4/−1, 45 minutes.
5. **Analysis after each test:**
   - score by section and by chapter;
   - time per question against the target;
   - "skip next time" and "easy ones left";
   - every wrong answer sent to Mistakes.
6. **Timing:** show the time taken in tests and drills, but not in untimed practice (the average student's objection, accepted). Add a 60-second formula drill.
7. **A Progress page built only from real attempts.**

### Phase C: board figures (target 10 Feb, before CBSE Physics on 16 Feb)
1. **Draw the derivations.** Each derivation gets one base figure with layers, and each step reveals its layer, shown by colour plus a label or dash. About 35 base figures cover about 45 of the 52 derivations. The final frame is reused in the model answer and as a quick-sheet thumbnail.
2. **Draw a model diagram** for each of the 42 marking points that award marks for one.
3. **Put the scenes that already exist into lessons:** chapters 2, 3, 9, 10 and 11.
4. **Add figures to questions,** starting with those that name a diagram or graph, in chapters 4–10. Then add "which graph?" MCQs, whose options are small graphs.
5. **A coverage test:** a spatial derivation step or question with no figure fails the build.
6. **A CBSE full paper (70 marks, sections A–E, 3 hours)** and a "Before the exam" pack for each chapter:
   - a one-screen sheet;
   - a derivation recall drill;
   - a formula drill;
   - the student's own recent mistakes.
7. **Labs:**
   - show only the current mode's 2–4 controls;
   - pin the drawing on phone;
   - fit the drawing to the canvas;
   - put mini-labs in lessons.

### Phase D: after the boards (from 17 Feb)
1. **Concept pages:** about 12 per chapter. Each is led by a figure, holds at most about 400 words and ends in a check. On laptop the figure is fixed in place beside the text.
2. **Animations:** phasors, LC, EM wave, Lenz, Huygens, alpha paths.
3. **A JEE Advanced tier:** first 10 multi-concept problems per chapter, with figures and machine checks, then more.
4. **Class 11 Physics.** It needs function plots, free-body diagrams and vectors first, which also starts the work Maths needs.
5. **Maths:**
   - an expression answer box, accepting any equivalent form;
   - plots;
   - geometry figures;
   - working laid out line by line, with a half-finished example the student completes.
6. **Chemistry:**
   - a structure engine, ported from Lumen, with valence checks;
   - layered mechanism scenes;
   - reaction cards with a reverse mode;
   - a reagent map and a list of exceptions.

## 6. The panel's non-negotiables (merged)
1. **No derivation, model answer or "diagram" note without the drawn diagram.** Every figure comes from the checked model, carries a screen-reader description, and has a still version under reduced motion.
2. **Practice within 3 taps of Home, with no lock.** No sitting runs past about 10 minutes, and progress is saved at every step.
3. **A live exam room before 20 Jan, with real marking, and every progress number built from real attempts.**
4. **No Maths chapter until students can type a maths answer that is marked by equivalence. No Chemistry chapter before the structure engine.**

## 7. Decisions for the owner
1. **Approve the phases and their order (A → B → C → D).**
2. **Approve the lighter content process:** one examiner round per chapter, fixing real errors only.
3. **Approve finishing the parked test-flake fix** as part of Phase A.
4. **Report the shared "3437.7°" angle bug to Lumen.** This belongs to the Lumen session, since the two apps are kept separate.
