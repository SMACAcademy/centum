# Round 2: learning designer

## Q1. Order of work
1. **(c-lite), week 1. All S-sized.**
   - No locks, a test-out, the lab optional.
   - "Practise now" on the chapter page.
   - Save at every step.
   - Fix the 0-ring and the 3437.7° bug.

   Retrieval practice is our strongest lever, and today it sits behind 80+ taps. Mocks need this open too.
2. **(b) Exam room by 20 Jan.** Chapter tests and the JEE Main and NEET sectionals, ported from QuantMaster's `mockEngine.js`.
3. **(a) Board figures by 16 Feb, by marks at stake.**
   - The 42 diagram-mark points first.
   - Then the 52 storyboards as `show` layers.
   - Existing scenes go into lessons for chapters 2, 3, 9 and 10.
4. **(c-full) Concept-page renderer and mini-labs.** This regroups the UI; no content is rewritten.
5. **(d) Maths and Chemistry platform, after 16 Feb.**
6. **(e) JEE Advanced, after 20 Jan.** It reuses the new kinds from (d).

## Q2. Lesson shape
- **Shape:** about 12 scrolling concept pages at 66ch or less. Each has its figure pinned beside the text and ends in a check.
- **Nothing is deleted.** "Why it works" and derivations collapse in place.
- **Lost:** the forced pacing of one block per screen (the segmenting principle favours novices). Kept: 3–6 learner-paced cards per page, with checks between the dense ones.
- **Boards gain** the derivation, its figure and its marks on one screen.
- **JEE gains** a collapsed "revision density" of the same page. I concede the Revision view, as one design rather than a second product.
- **The average learner gains** "≈6 min" chunks and a visible end.

## Q3. Gating
- Remove the locks. Keep the ladder as a recommended order, with "Next" highlighted.
- Add a test-out; make the lab optional.
- A test-out is retrieval practice itself. Completion is earned through the Full-Marks checklist, not through locks.

## Q4. Labs
- Move them out of the main path.
- Show only the controls for the current mode (at most 4), and keep the drawing sticky on phone.
- Replace the 72 lesson embeds with mini-labs: one mode, 1–3 sliders, one predict, under 600 px.
- Keep the full model for explorers and teachers.

## Q5. Rigour
- 144 content-fix commits against 24 learner-visible ones is the wrong ratio. Hold one examiner round per chapter, on new content only, and fix real errors only.
- **Stays machine-checked:**
  - answers, units, significant figures and the modelled wrong values;
  - figures drawn from model data, with the no-answer-leak guard;
  - honest exam tags;
  - accessibility gates: an `ariaSummary` on every figure, SVG text at least 14 px at a 360 px width, colour tokens at 4.5:1 and 3:1, and a reduced-motion still for every build.

## Q6. Cut or postpone before the exams
- 25 JEE Advanced items per chapter.
- 7 new animations: ship stills first.
- A 60-term glossary: cut it to about 10 core terms.
- The parent report.
- The periodic table, 3D models and the structure engine: needed before Chemistry, not before 16 Feb.
- My own visual refresh: only the tokens the new screens need.

## Concessions
- **To the coaching expert:** the exam room comes before figures. JEE Main is 5 weeks away.
  - I adopt his MCQ-from-numeric idea; it absorbs my wrong-answer diagnosis, because the templates already model those values.
- **To the physics professor:** prioritise figures by marks, built as layers in the existing scene engine.
- **To the average student:** save on every step, and make the first hint free. The −2 XP penalty discourages asking for help.

## Still opposed
- **MCQs replacing typed numerics for Board profiles.** Recognition is not recall. Use MCQ forms for NEET and JEE profiles only.
- **Autoplay storyboards and slider answers.**
- **Timed mocks without adjustable time (WCAG 2.2.1).**
  - Offer 1.25× and 1.5× extra time, recorded on the result.
  - Announce the clock at 10, 5 and 1 minutes through a polite live region.

## Revised top 5
1. **Open the door (S, week 1).** No locks, a test-out, practice within 3 taps, save at every step, and the two bug fixes.
2. **Exam room by 20 Jan (M).** Time per answer, a palette, auto-submit, and an extra-time option.
3. **Board figures by 16 Feb (M–L).**
   - The 42 diagram points and the layered storyboards.
   - Staged long answers: write first, then reveal the scheme and the model diagram.
4. **Concept-page lessons (M).** 66ch, the figure pinned beside the text, a check per page, two densities, and mini-labs.
5. **Feedback (S–M).** ✓/✕ on options, diagnosis from the modelled wrong values, and a `solutionFigure` for the 63 templates that already draw a figure.
