# Round 1: coaching-expert (JEE/NEET test-series view)

## 1. Verdict in three lines
- Centum's question craft is the best of the three apps: named misconceptions, units, sig figs and marks. A serious Class 12 aspirant could trust it as a question source.
- As a prep tool it fails the daily test. There is no mock, no clock outside one level and no real analytics, and practice sits behind 80+ taps.
- What hurts most: JEE Main session 1 starts **20 Jan 2027** (35 days away) and CBSE Physics on **16 Feb 2027**, yet the Exam tab says "COMING SOON" (`centum-16c-exam-laptop`).

## 2. What Centum already does better (keep)
- **Feedback that names the slip**, e.g. "Made the flux grow with the radius" (`centum-11b`). QuantMaster gives a generic "WHY".
- **Wrong answers are modelled in the content.** Every numeric template carries 3–4 computed wrong values, each with a misconception (`content/src/phy12-01/templates/charges.ts:51-55`). No sibling app has this, and it is a goldmine (see gap 4).
- **Self-marking against CBSE marking points**, with ½-mark steps (`centum-15b`), and 80 two- and three-mark answers.
- **A unit select and a sig-fig convention** on numerics: board examiners do deduct for these.
- **Machine-checked numbers.** A wrong key in a test series destroys trust faster than anything else.
- **The mistake-cause chips**, and the rule that a mistake clears only in a later session.

## 3. Gaps, ranked by cost to the learner

**1. No exam room (L).**
- **Evidence:**
  - `centum-16c`;
  - the spec already exists in `docs/master-prompt.md` §7.4;
  - QuantMaster has a working engine in 262 lines (`quantmaster/src/mock/mockEngine.js`): palette, mark-for-review, time per question, `skipNextTime`, `missedEasy` and `advise()`.
- **Why it matters:** a student who never sits a timed paper doesn't know their real score. Mocks are why students come back weekly.
- **Change:** an Exam tab with tests labelled "Class 12 portion · 14 of 14 chapters":
  - per-chapter test: 20 Q in 24 min;
  - JEE Main Physics sectional: 20 MCQ + 5 numerical, +4/−1, 60 min;
  - NEET Physics sectional: 45 Q, +4/−1, 45 min;
  - CBSE XII full paper: 70 marks, sections A–E, internal choice, 3 h, self-marked written parts.
- **Exam-room rules:**
  - a clock that can't be paused and survives closing the app;
  - a palette showing answered, marked and not visited;
  - auto-submit.
- **Analysis:** score by section and chapter, time per question against budget, "skip next time", "easy ones left", and negative-marking advice. Every wrong answer goes to Mistakes.

**2. Practice is locked behind the lesson (M).**
- **Evidence:** over 80 taps to the first ladder question (TOUR §1.8). The lab's 5 observe tasks, 68 Next taps and the cards must all come first.
- **Why it matters:** coaching students have already done the chapter in class. They open the app to *solve*. A locked door at minute one loses them for good.
- **Change:** put two buttons at the top of every chapter page, with no unlock needed:
  - "Practise now": 10 mixed questions, about 15 min;
  - "Chapter test": 20 Q in 24 min.
- **Also add:** a 12-question diagnostic, "Studied this already?", which unlocks every level it proves. The Practice tab gets a chapter picker. Target: a question within 3 taps of Home.

**3. Analytics a parent can't trust (M).**
- **Evidence:**
  - the home "Full-Marks progress" ring is hard-coded to `value={0}` (`apps/web/src/ui/home/HomePage.tsx:80`), so it still reads "0 of 100" after 90 XP (`centum-16d`);
  - there is no progress page;
  - time per attempt is recorded (`ms`, `packages/play/src/events.ts:47`) but never shown.
- **Why it matters:** a number that never moves teaches the family to ignore every number.
- **Change:** a Progress page built only from attempts:
  - per chapter: attempted, accuracy, average time against target, and a mastery band;
  - accuracy by form (MCQ, A–R, numeric, long) and by difficulty;
  - the top 5 weak concepts;
  - a tally of mistake causes from the chips;
  - a mock score trend.
- **Also:** remove the ring until it is real. Add a one-page weekly report the parent can print, generated on the device.

**4. No NEET- or JEE-style MCQ volume (S–M).**
- **Evidence:** 335 of the 401 templates are numeric with a unit box. NEET is 100% single-correct MCQ, and JEE Main is 80% MCQ.
- **Change:** an MCQ rendering of every numeric template. The 4 options are the right value plus the template's own modelled wrong values ("Took µC as 10⁻³ C"). Picking a distractor shows that misconception.
- **Result:** unlimited fresh, exam-form MCQs, and the mock bank largely solved.

**5. No sense of time (S).**
- **Evidence:** only level 12 is timed (45 s). QuantMaster shows "Answered in 2 s · target 35 s" on every answer (`quantmaster-08b…wrong-feedback`).
- **Change:** show the same line on every Centum feedback, with targets by form:
  - NEET MCQ about 60 s;
  - JEE Main MCQ about 2 min;
  - CBSE about 2.3 min a mark.
- **Also:** a 60-second formula and units drill built from the 177 quick-sheet formulas.

**6. Question forms don't match the papers (L).**
- **Evidence:** the schema has 5 kinds: mcq, ar, numeric, order, long (`packages/content-schema/src/types.ts:397-435`). The author wrote "The schema has no case-study kind" (`phy12-11/handwritten.ts:462`). Only 2 case studies exist, and they are typed as long text.
- **Change:** add these kinds:
  - `case`: a passage with four 1-mark parts. CBSE Section D is 8 of 70 marks.
  - `multi`: multiple correct with partial marks (JEE Advanced).
  - `match`: List-I/List-II (JEE Advanced, NEET).
  - `statements`: Statement I/II (NEET and JEE Main both use it heavily).
  - `integer`: an integer numerical with no unit select (JEE Main).
- **Authoring:** about 6 a chapter.

**7. Board long answers show the answer first (S).**
- **Evidence:** `centum-15b`. All 7 marking points are visible beside "Check answer" before the student writes anything.
- **Why it matters:** the student reads the answer and ticks it. There is no recall and no board practice.
- **Change:** three stages:
  1. "Write it on paper" with an optional timer (5 marks, about 9 min);
  2. "Show marking scheme";
  3. tick the points.

**8. Exam tags are inflated, so they mean nothing (S, data).**
- **Evidence:** the hand-written default is `['cbse12','jee-main','jee-adv','neet']` (`phy12-01/handwritten.ts:11`). As a result:
  - a 5-mark derivation carries JEE Adv and NEET chips (`centum-15b`);
  - an easy 1-mark ratio carries JEE Adv (`centum-12`).
- **Why it matters:** students learn to ignore the chips, and mocks would draw the wrong items.
- **Change:** tag the *form*, not the concept. Long answers are Board only.

**9. Revision for the last 30 days is thin (M).**
- **Evidence:**
  - the quick sheet lists "Diagrams to draw" as text (68 labels);
  - derivations appear as titles only;
  - the superposition formula appears clipped at the card edge (`centum-07`, "√(F₁²+F₂²+2");
  - Smart practice is "coming soon" (`centum-16`).
- **Change:** a "Before the exam" pack per chapter:
  - a one-screen sheet;
  - a derivation recall drill (title → write → reveal the storyboard as marking points);
  - a formula drill;
  - the student's 10 most recent mistakes;
  - a countdown planner to 16 Feb.

**10. The app names a publisher, which breaks a fixed constraint (S).**
- **Evidence:** "(NCERT only)" in the concept list (`centum-06` phone) and on the quick sheet (`centum-07`).
- **Change:** "Textbook only · not in CBSE 2026-27 theory".

## 4. Where we are overdoing it
- **13 ladder levels × 14 chapters, strictly in order.** Merge levels 4–8 (Recognise, Easy, Guided, Medium, Complex) into one adaptive "Practise" level that steps difficulty up and down. That gives 9 levels.
- **A 68-step, 4,900-word lesson for a student who has had the class.** Add a "Revision mode" of about 20 screens: the 160 "In the exam" notes, the worked examples and the checks only.
- **72 lesson steps embed the full lab,** 4,151 px with 18 sliders (`centum-09f`). Show the one relevant mode, compact, with "Open full lab".
- **The lab is a gate.** For a JEE/NEET or Board-only learner, it should be optional, not something they must pass.
- **XP, rank "Aspirant" and 50 XP goals don't speak exam.** Set daily goals in questions and minutes, and show marks rather than XP wherever a score exists.
- **The landing page loads WebGL and is 6,943 px tall.** Returning users on low-end phones should open straight to Home.

## 5. What to borrow
- **From QuantMaster: take**
  - the mock engine and result view (port `mockEngine.js` almost as is);
  - the printable "Exam-day kit";
  - the per-answer time line;
  - the progress page (accuracy by difficulty, "Needs attention", weekly bars);
  - the "15-minute daily mission" card on the dashboard;
  - "Try it again" and "Try a similar question";
  - quick-sheet tabs: Formulas, Shortcuts, Traps, Strategy.
- **From QuantMaster: don't take**
  - the 21 emoji achievements and the 100-day badges;
  - streak freezes;
  - the GitHub-discussion puzzle. It is noise for a Class 12 student.
- **From Lumen: take**
  - "predict, then the simulation animates", for graph and trend MCQs, which NEET loves;
  - the 60-second Formula Rush.
- **From Lumen: don't take**
  - sliders as numeric answers, which trains estimating rather than calculating;
  - low-contrast pastel pills;
  - dropping the reading lesson;
  - the 122,078 px Revise page.

## 6. Two non-negotiables
1. **A live exam room before JEE Main session 1 (20 Jan 2027).** At minimum: chapter tests and the JEE Main and NEET Physics sectionals, with real marking, a palette, a clock that can't be paused, and post-test analysis. The CBSE full paper follows before 16 Feb.
2. **Practice within 3 taps of Home, with no unlock; every analytic number built from real attempts** (no hard-coded rings); time per question shown on every answer.
