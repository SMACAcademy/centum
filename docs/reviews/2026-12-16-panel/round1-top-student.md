# Round 1: top student (Class 12, JEE Advanced target under rank 2,000, 95% in boards)

## 1. Verdict in three lines
For boards, Centum is already decent: the quick sheet, the marking-point self-check and the named-mistake feedback beat my printed notes. For JEE Advanced it is nearly useless: the "entrance" questions are one-formula plug-ins, and there are no multi-correct, integer, matching or paragraph questions, no mocks and no timed drills.
What hurts most: 80+ taps through things I already know to reach questions that are still too easy.

## 2. What Centum already does better, and must keep
- **Feedback that names the misconception** ("Made the flux grow with the radius", `centum-11b`). It makes the Mistakes book (`centum-16b`) genuinely useful.
- **KaTeX working on every question** (`centum-12b`). The siblings' plain-text maths would look amateur for physics.
- **Units and significant figures**, with a unit select on numerics.
- **The quick sheet** (`centum-07`): formulas with "Valid:" conditions, plus 12 traps. The one screen I'd open the night before a test.
- **"Try a similar question"**: exactly how I drill.
- **Board long answers with marking points** (`centum-15b`): fast and honest.
- **Machine-checked numbers.** One wrong answer key and I would stop trusting the app.

## 3. Gaps, ranked by what they cost me

**1. Nothing reaches JEE Advanced difficulty or formats (L).**
- Evidence:
  - `packages/content-schema/src/types.ts` has only mcq, ar, numeric, order and long, though `docs/master-prompt.md` (lines 340–345) promises multi-correct, integer and match-lists.
  - There are 2–7 hand-written entrance items per chapter. Chapter 1's MCQ 31 (`phy12-01/handwritten.ts` ~line 504) is "electrons in −8 × 10⁻¹⁵ C", worth 4 marks and tagged JEE Adv.
  - `phy12-01/templates/entrance.ts` holds 3 single-formula plug-ins.
  - "Complex problems" (`centum-14`) is four charges on a square: a JEE Main warm-up.
- Change:
  - Add an **"Advanced" level per chapter** with at least 25 multi-concept items: multi-correct with exact +4/partial/−2 marking, integer or 2-decimal entry, List-I/II matching, and paragraph sets (one figured setup, 2–3 questions).
  - Add **cross-chapter items** (ch1+ch2, ch4+ch6).
  - Generate them from the existing physics models so the numbers stay checked.

**2. Exam tags are meaningless (S).**
- Evidence: `handwritten.ts` line 11 makes `['cbse12','jee-main','jee-adv','neet']` the default. So a 1-mark "Easy" ratio question (`centum-12b`) and a CBSE derivation (`centum-15b`) both wear JEE Adv chips.
- Change:
  - Tag JEE Adv only where it is earned.
  - Show only the chip for my target exam.
  - Filter practice by my "Aiming for" profile.

**3. The locked ladder and the 80+ taps (S–M).**
- Evidence:
  - Tour 1.8.
  - `PlayScreen.tsx` line 101 says "Pass '…' first, or turn on 'Unlock all levels' in Me", which is buried in settings for teachers.
- Change:
  - Put a **"Test out" button on each chapter overview**: 10 timed questions, medium and complex.
  - A score of 80% or more opens the ladder and marks Lab, Lesson and Cards "skipped".
  - JEE Adv profiles start with the ladder open.
  - Home's Continue card goes to my weakest open level.

**4. No mocks, timed drills or smart practice (M–L).**
- Evidence:
  - `centum-16c` (Exam room) and `centum-16` (Smart practice) say "coming soon".
  - The only timed mode, Challenge, is level 12 and locked.
  - QuantMaster has 7 mocks (`quantmaster-14`).
- Change, in this order:
  1. A **Speed drill**: 10 template questions with a per-question clock, and "Answered in 70 s · target 90 s" in the feedback.
  2. A **Chapter test**: 20 questions in 40 min, +4/−1, a palette, mark-for-review and auto-submit.
  3. A **Physics part-test**.
- Analysis after each: time per question, accuracy by concept, and "skip next time".

**5. The lesson is one small block per screen (M).**
- Evidence: `centum-09` shows two paragraphs per laptop screen at 131–139 characters a line. Chapter 1 is 68 taps and about 4,900 words.
- Change:
  - A **"Revision view"**: the whole lesson on one scrolling 720 px page, grouped by concept, collapsed to formula, "In the exam" note and trap. Add j/k keys.
  - A per-concept **"I know this"** check: one question, and a right answer marks the concept read.

**6. Hard problems need figures (M).**
- Evidence: 1 of 426 hand-written questions has a figure.
- Change: every Advanced and Complex item gets a code-drawn SVG, reusing `lab-render`. The `centum-14` figure proves the style works. Start with optics, circuits and field geometry.

**7. No progress analytics (M).**
- Evidence: `centum-16d` has only a ring and XP. `quantmaster-13c` shows accuracy by difficulty and weak concepts.
- Change:
  - A Progress page: accuracy by concept and difficulty, time against target, and counts of the mistake-type chips I already tag.
  - Feed it into Smart practice.

**8. Fast formula revision (S–M).**
- Evidence: the 68 quick-sheet "diagrams to draw" are text only (`centum-07`). The cards (`centum-10b`) are prose about charging by rubbing.
- Change:
  - Draw the quick-sheet diagrams as small SVGs.
  - Add a **60-second Formula Rush** over the 177 formulas: name to formula, and formula to validity condition.

**9. The lab as a gate, and lab bloat (S–M).**
- Evidence:
  - `centum-08c` is 4,404 px tall, with 18 sliders for all modes.
  - "Finish lab" requires 5 observations, a prediction and a challenge.
  - The dipole angle reads "3437.7°", which is 60 rad shown as degrees.
- Change: make the lab optional, show only the current mode's sliders, and fix the angle bug.

**10. Storyboards with a "diagram" chip and no diagram (M).**
- Evidence: `centum-09g`, 52 storyboards.
- Change:
  - One step-built SVG per storyboard.
  - In Revision view, show the derivation as one block.
  - Drop autoplay and the speed select.

## 4. Where we are overdoing it
- **Recognise, Easy and Guided levels:** 18 warm-up questions. Merge them into one "Foundations" level I can test out of.
- **Lab, Lesson and Cards as compulsory gates.**
- **Prose cards on basics.** Make cards formula-and-trap only, and let me suspend a deck.
- **The 68-step paging, storyboard autoplay, the −2 XP hint penalty and the XP daily goal.** I care about questions solved and accuracy.

## 5. What to borrow, and what not to
- **From QuantMaster, borrow:**
  - mocks with negative marking and analysis;
  - the Progress page;
  - the 15-minute daily mission;
  - speed drills;
  - Puzzle of the week, as a **JEE Adv problem of the day** answerable on Home.
- **From QuantMaster, don't borrow:** the 21 emoji achievements, or plain-text formulas.
- **From Lumen, borrow:**
  - predict-then-animate, for 20-second concept traps;
  - Formula Rush;
  - "Surprise me".
- **From Lumen, don't borrow:**
  - sliders as numeric answers (JEE needs typed precision);
  - no-retry steps;
  - slow 7-step discovery levels;
  - low-contrast pastel buttons.

## 6. My two non-negotiables
1. **A real JEE Advanced tier with honest tags:**
   - multi-correct with exact partial marking, integer, matching and paragraph formats;
   - at least 25 figured, multi-concept, machine-checked problems per chapter;
   - JEE Adv chips only where earned.
2. **No forced path:**
   - a Test-out that opens the ladder;
   - a timed question (problem of the day, speed drill or chapter test) within 2 taps of Home.

Would Centum replace my printed material today? Only the quick sheet and the Mistakes book. With these two fixes I would open it daily for drills and weekly mocks.
