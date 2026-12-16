# Round 2: maths professor (`maths-professor`)

## Q1. Order of work: b → c → a → d → e
1. **(b) The exam room before 20 Jan:**
   - chapter tests and the JEE Main and NEET sectionals from the existing bank;
   - MCQ rendering of the numeric templates;
   - in week 1, fix the home progress ring (stuck at 0) and the 3437.7° angle bug.

   Real learners sit papers in 5 weeks; Maths has no learners yet.
2. **(c) The flow, in parallel (mostly S):** a question within 3 taps, lab optional, test-out.
3. **(a) Drawn derivations and figures for spatial questions, before 16 Feb.** Board-weighted derivations first.
4. **(d) Maths and Chemistry readiness after 16 Feb, built inside Class 11 Physics.** Kinematics needs x–t and v–t plots, so the `plot` kind is born there.
5. **(e) A JEE Advanced tier:** postponed; that exam is in May.

**Caveat on (b).** Design the mock kinds once, for every subject:
- integer, multiple-correct, match, case and statements;
- options may carry KaTeX or a figure;
- a case holds parts of any kind;
- `Response` stays open for `expression` and `matrix` answers.

## Q2. Lesson shape
**About 12 scrolling concept pages, each led by a figure and ending in a check.**
- **Gained:** look-back. In maths you must see the previous line of working and the figure while reading the next. One block per screen breaks that (`centum-09d` and `09e`).
- **Lost:** pacing. The in-page checks keep it; "Why it works" collapses under a tap.
- **Boards:** derivations keep full step depth, revealed step by step in the page.
- **JEE:** gets a revision view.
- **Average learner:** about 40% fewer words.

## Q3. Gating
- Remove the hard locks, make the lab optional, and add a test-out that marks levels as proven.
- Keep the order as advice. Maths prerequisites are real, so show "You haven't done X yet", never a lock.

## Q4. Labs
- Trim each mode to at most 4 controls and 4 readouts.
- Lessons get a mini-lab (1–2 sliders, one predict or target task) with "Open full lab".
- In maths the mini-figure sits *inside* the worked example.

## Q5. Rigour
**One examiner round per chapter, then fixes for real errors only.** 144 of 356 commits on re-checks is too many while visuals and mocks wait.

These stay checked by machine:
- answer keys and every distractor value;
- every generated number;
- figure coordinates, taken from the model;
- units **and angle units.** The 3437.7° bug shows the display layer is unchecked, so add a round-trip test;
- tags against question form.

Later, for Maths: each listed wrong expression must *fail* equivalence with the key, and every plot must come from the answer's own function.

## Q6. Scope cuts before the exams
- **Physics professor:** the 7 animations wait. Figure first the stems that name a diagram or graph.
- **Top student:** 25 Advanced items × 14 chapters (about 350 problems) waits. Ship the kinds now.
- **Average student:** a 60-term pictured glossary per chapter becomes 10–15 tap-to-define terms.
- **Chemistry professor:** periodic table, conversion map and VSEPR belong to the Chemistry phase.
- **Coaching expert and learning designer:** the parent report and diagram labelling wait.
- **Mine:** expression input, geometry figures, the matrix grid and drills wait until after 16 Feb.

## Concessions and oppositions
**I concede:**
- the exam room first (to the coaching expert);
- the physics professor's `show: string[]` storyboard layers as *the* mechanism. My highlighted aligned working is the same idea for algebra, so build it once;
- a free first nudge (to the average student);
- honest tags (to the top student).

**I still oppose:**
- **Merging Guided practice away with no hinted stage.** Fluency comes from fading support, so keep "hints open" as a mode within the adaptive level.
- **Dropping the derivation trainer** (the chemistry professor). In Maths the step-by-step working is the subject.
- **Any slider-as-answer.**

## Revised top 5
1. **The exam room by 20 Jan,** with the new kinds designed for every subject.
2. **One layered-figure mechanism** for storyboards, plus an **aligned-equation `working` block.** The 52 Physics derivations' algebra is prose today.
3. **About 12 concept pages** at a 720 px measure, practice within 3 taps, lab optional, test-out.
4. **In Class 11 Physics:**
   - the `plot` kind (asymptotes, open points, tangents, shading);
   - an exact-value parser (fractions, √, π);
   - a typed angle unit.
5. **Before Maths chapter 1:**
   - the `expression` answer kind with a KaTeX preview and equivalence by sampling;
   - the geometry figure kind;
   - Lumen's maths models as mini-labs;
   - drills and "Which method?".
