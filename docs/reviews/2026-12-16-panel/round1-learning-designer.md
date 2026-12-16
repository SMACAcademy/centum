# Round 1: learning designer

Viewed side by side: centum-03, 06, 07, 08, 09, 09d, 09g, 11b, 11f, 12b, 15, 15b; lumen-06, 06i, 06l, 09c; quantmaster-05, 05e, 08b-q1-wrong, 12. Code checked: `apps/web/src/ui/rich/*Figure.tsx`, `ui/story/StepPlayer.tsx`, `ui/app.css`.

## 1. Verdict
- The pedagogy is the best of the three apps; the presentation hides it.
- What hurts most: physics is spatial and Centum is verbal.
  - 52 derivation storyboards carry a "diagram" chip but no diagram.
  - The 68 "diagrams to draw" are text.
  - 1 of 426 hand-written questions has a figure.
- Second: 68 Next taps, and over 80 taps before the first practice question.

## 2. Keep
- **KaTeX.** Lumen's Unicode `F = k|q₁q₂| / r²` (lumen-06l) is weaker.
- **Named misconceptions.** "Made the flux grow with the radius" (centum-11b) is sharper than QuantMaster's 10-section panel.
- **Titled working in every answer.** It is a worked example after every attempt.
- **Write on paper, then self-mark** (centum-15): the generation effect.
- **Exam habits.** Unit selects, significant figures, spaced cards, and mistakes that clear on a later success.
- **Light theme that passes contrast** on all lesson and question pages. Lumen's green button is 1.92.
- **Figure plumbing already exists.** Six SVG renderers with `role="img"`, `ariaSummary` and a hidden label list. Figures are an authoring cost, not engine work.

## 3. Gaps, ranked

**1. No drawing in derivations or "diagrams to draw" (L).**
- Evidence:
  - centum-09g, "Field on the axis of a dipole, step 1 of 5", has a "diagram" chip and nothing drawn.
  - The quick sheet (centum-07) lists 68 diagrams as text.
  - The plan says derivations earn marks "with a labelled figure" (content-plan l.133).
- Why: the learner holds A, B, O, P, r and a in working memory while reading. That is split attention, and the figure that earns board marks is never modelled.
- Change:
  - Each storyboard gets one SVG, beside the text on laptop and above it on phone, that builds one element per step.
    - The new element is in the accent colour with an outline; earlier ones are slate.
    - Reuse ChargeFigure, OpticsFigure and CircuitFigure.
  - Show the finished figure as a thumbnail on the quick sheet and in the board model answer.

**2. Questions are bare text (L).**
- Evidence: 1 of 103 lesson checks has a figure. QuantMaster has visuals on 17–19% of questions (quantmaster-12).
- Change:
  - Give a figure to every question whose stem describes an arrangement (charges, dipoles, circuits, rays, surfaces). Start with chapters 1, 2, 3 and 9.
  - Build the spec's "diagram labelling" kind, with a non-drag path (pick a label, then a slot; WCAG 2.5.7).
  - Add a coverage test: "spatial stem ⇒ figure".

**3. The lesson is 68 one-block screens (M).**
- Evidence:
  - centum-09: lines of 131–139 characters on laptop, no title, and only an 11 px small-caps label.
  - centum-09f: a 4,151 px full lab inside one step.
- Why: a block per screen fragments the schema. The learner cannot look back at the formula or figure.
- Change:
  - One scrolling page per concept: 12 pages instead of 68 screens (spec below).
  - Replace embedded labs with a **lab snippet**: one mode, at most 3 sliders, the drawing at least 60% wide, one predict question, and "Open full lab".

**4. The ladder gates practice (S).**
- Evidence:
  - Over 80 taps to level 4.
  - The lab requires 5 observe + 1 predict + 1 challenge, and warns "Nothing is saved before then" (centum-08).
- Why: retrieval practice is the strongest lever we have, and it sits behind 67 Next taps.
- Change:
  - Make the lab optional, not a gate.
  - Level 4 unlocks after the lesson or a 6-question test-out.
  - Each concept page ends in a check, so the first question is 3 taps from the chapter.
  - Save partial lab progress.

**5. Browser-default visuals (S).**
- Evidence:
  - The native `<progress>` renders a grey track with a #008000 fill (centum-09d).
  - Markdown lists show as a literal "- like charges repel;" (centum-09).
  - Six chips sit above every prompt, in two rows on phone (centum-11b).
  - Grey-on-grey cards, and no illustration.
  - The superposition formula on the quick sheet appears clipped at "+2".
- Change:
  - Type scale: H1 Outfit 24–28, body Inter 17/1.6, nothing under 14 px.
  - A segmented, styled progress bar; real bullets; a 66ch reading measure.
  - Chips become one meta line: "Board · 1 mark · Easy".

**6. Feedback lacks option marking and dual coding (M).**
- Evidence:
  - centum-11b: the picked A is not marked ✕ and D is not marked ✓. QuantMaster marks both (quantmaster-08b).
  - centum-12b: a wrong numeric gets no diagnosis.
- Change:
  - Mark options with ✓/✕ icons plus "Your answer" / "Correct answer" text.
  - Redraw the question's figure with the correct arrows overlaid.
  - Generated numerics compute the common wrong answers (r not squared, µ not converted). On a match: "400 N is what you get if r is not squared."
  - One retry before the reveal on Recognise and Easy.

**7. Labs are dense and the drawing is tiny (M).**
- Evidence: centum-08.
  - The charges fill about 150×150 px of a 700×380 canvas.
  - 18 sliders for all modes.
  - Labels at 2.44:1 contrast, 13 px.
  - "θ … 3437.7°".
- Change:
  - Show only the current mode's sliders (at most 4).
  - Auto-fit the drawing; make it sticky on phone.
  - Labels at least 4.5:1.
  - Fix the degree/radian bug.

**8. The board model answer is Unicode and has no figure (S).** centum-15b shows "kq[1/(r − a)² …]", and its "Diagram · 1 mark" point has nothing to compare against. Fix: KaTeX plus the model diagram from gap 1.

**9. Deciding conventions are 13 px grey (S).** centum-11f: "⊙ is out of the page…". Fix: a 14 px legend attached to the figure.

**10. No interleaved daily set and no mock (M).** Both are "coming soon" (centum-16, 16c). Fix: a daily 10 made of due mistakes, due cards and two older chapters.

## Screen specs

**Lesson concept page**
- Top: H1 title; "≈4 min · 2 checks"; a 12-dot concept rail.
- Figure card first:
  - SVG at full column width, 16:10, max 560 px, on #F3F5FB, 2 px strokes.
  - Positive charges #C2410C with ⊕; negative #1D4ED8 with ⊖; force and field arrows indigo; geometry slate.
  - Caption 15 px.
- Then:
  - 2–4 paragraphs at most 66ch;
  - a formula hero card (KaTeX at 1.25×);
  - "Why it works", collapsed;
  - an "In the exam" callout with a marks chip;
  - a check card with an accent bar.
- Laptop: the figure is sticky on the left (480 px), the text on the right (60ch), as in Lumen.

**Question**
- Full-screen play: tab bar hidden, ✕ to quit.
- A 6-segment progress bar; past segments show ✓ or ✕.
- One meta line.
- The figure with its legend, above the prompt on phone and beside it on laptop.
- Prompt 18 px/500. Options at least 56 px tall.
- A sticky full-width Check button, with page padding so it never covers content.

**Feedback**
- Options marked first.
- Then:
  - a verdict banner;
  - the misconception as the headline;
  - a one-line why;
  - the redrawn figure;
  - numbered KaTeX working;
  - "What went wrong?" collapsed;
  - "Similar question" and "Next".
- Focus moves to the verdict (it already does), with `aria-live="polite"`.

**Accessibility**
- Every SVG keeps `ariaSummary` and the label list.
- Rendered SVG text is never under 14 px at a 360 px viewport.
- Reduced motion: each storyboard step is a still, with the new element outlined and the text "New: P on the axis at r". No autoplay.
- Colour always comes with a sign, icon or pattern. High contrast maps the palette to black, white and dashes.
- Strokes at least 3:1 and text at least 4.5:1, for dim low-end screens.
- Each SVG under 4 KB, made by code, so it works offline.

## 4. Overdoing it
- **13 ladder levels.** Merge Easy, Guided and Medium into one adaptive Practice level.
- **123 "Why it works" screens.** Make them collapsible.
- **Four exam chips on every question.**
- **The 5+1+1 lab gate.**
- **Nested Back/Next pairs** on the storyboard (centum-09g).
- **WebGL landing on low-end phones.** Use a static poster under reduced motion or Save-Data.

## 5. Borrow
- **From Lumen:**
  - Borrow:
    - the drawing beside the prompt;
    - predict, then animate the result (lumen-06i);
    - the law card as a reward;
    - full-screen play.
  - Don't borrow:
    - the dark default;
    - white on pastel (1.66–2.98);
    - moving card strips;
    - Unicode maths;
    - no reading lesson (the boards need prose).
- **From QuantMaster:**
  - Borrow:
    - the scrolling card lesson;
    - the formula hero box;
    - ✓/✕ options;
    - figures on about 20% of questions;
    - small simulations with "Show me";
    - the progress page and mocks.
  - Don't borrow:
    - the 10-section feedback;
    - the sticky bar covering content;
    - 8 px chart labels (quantmaster-12);
    - 54–89% of text under 14 px.

## 6. Non-negotiables
1. **A drawn, labelled, screen-reader-described figure wherever the physics is spatial:** every storyboard step, every diagram to draw, and every question whose stem describes an arrangement. A coverage test enforces it, with a reduced-motion still for each.
2. **A first question within 3 taps of opening a chapter.** The lesson is at most about 12 concept pages at 66ch or less, each ending in a check. No lab or reading gate before practice.
