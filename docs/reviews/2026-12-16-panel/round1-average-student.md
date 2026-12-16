# Round 1: average student (Class 12, 60–65% in physics, English second language, low-end phone, about 2 hours a day)

## 1. Verdict in three lines
When I finally reach the questions, Centum explains my mistake better than any app I have used. "Took the force on the electron along E" told me exactly what I did wrong.
But getting there is very long, mostly words, and the words often ask me to *imagine* a picture that the app never draws.
What hurts most: I read "Draw −q at A and +q at B, 2a apart…" (`centum-09g-lesson-step36-derivation-storyboard-phone`) and there is no drawing. In board exams that drawing is half a mark, and I cannot picture it on my own.

## 2. What Centum already does better (keep it)
- **The named mistake in the feedback** (`centum-09c`, `centum-11b`): "Moved protons. Protons are held in the nuclei…". QuantMaster's tag chips ("basic-percentage", "direct-calculation" in `quantmaster-10b-easy-practice-q1-wrong-feedback-phone`) mean nothing to me.
- **The Ratio, Substitute and Answer lines** in numeric feedback (`centum-12b-numeric-wrong-feedback-phone`). They are short and I can copy them into my notebook.
- **The unit printed next to the answer box** ("N", "N/C"), and the "3 significant figures" line. Boards cut marks for these, and nobody else teaches them.
- **The card back** with "Example" and "Usual mistake" (`centum-10b-cards-back-phone`): short and clear.
- **Self-marking against marking points, with marks** (`centum-15b`). This is how my teacher corrects my papers.
- **Board and NEET tags with marks**, so I know the question matters.
- **Offline download, about 2.6 MB for all of Physics.** This is very important to me on patchy data.
- **Lesson text at 17 px, 38 characters a line on phone** (`centum-09-lesson-step01-top-phone`). It is easy on my eyes.

## 3. Gaps, ranked by how much they cost me

1. **Derivations tell me to draw, but show nothing.**
   - Evidence: 52 storyboards, 240 steps, 0 drawings (`centum-09g`). The "diagram" chip is only a word.
   - Why it matters: derivations are 3 to 5 marks in boards, and I learn them by copying the figure first.
   - Change: put an SVG panel *above* the step text in every storyboard. Each step adds one thing to the drawing (the charges, then P, then the distances r−a and r+a, then the field arrows), and the new part is highlighted. Re-use the finished drawing in the quick sheet and in the board model answer.
   - Size: L.
2. **Questions describe pictures in words.**
   - Evidence: 1 of 426 hand-written questions has a figure.
   - Examples:
     - `centum-11b`: an electron in a field that points to the right, with no arrow drawn;
     - `centum-13-guided-hints-open-phone`: a long wire and "a cylinder round the wire", with no wire and no cylinder drawn.
   - Why it matters: I lose time building the picture in my head, and I get it wrong. When `centum-11f` drew the dipole and the 45° angle, I understood the question straight away.
   - Change: a figure for every question whose text describes an arrangement, a direction, a shape or a graph. Start with "Recognise the idea" and "Easy practice" in all 14 chapters. Also add a small figure inside the feedback box (for example, an arrow for E and an arrow for F pointing the other way).
   - Size: L.
3. **It takes too long before I get to practise.**
   - Evidence: the chapter 1 lesson is 68 steps and about 4,900 words. For me that is 45–60 minutes of reading in English. The first ladder question needs over 80 taps, after the lab, the full lesson and the cards (TOUR 1.8).
   - Why it matters: that is half my study time, and I may give up on day one.
   - Change:
     - Split each lesson into one short lesson per concept: 12 for chapter 1, about 5–6 steps each, with "~6 min" shown as QuantMaster does.
     - End each short lesson with 2 questions.
     - Unlock "Recognise the idea" for a concept once its short lesson is done.
     - Make the lab optional, not level 1.
   - Size: M.
4. **The lab is too big on phone, and the picture is far from the words.**
   - Evidence:
     - `centum-08-lab-watch-phone`: the drawing is a small picture near the top, the "Step 1 of 10" text is about 2,000 px lower, and the KaTeX fraction breaks across lines.
     - `centum-09f`: the whole lab is placed inside one lesson step, 6,578 px tall, with 18 sliders.
     - The slider reads "θ … 3437.7°". I thought I had broken it.
   - Change:
     - On phone, keep the drawing full-width and sticky at the top, with the step text right under it.
     - Show only the 1–3 sliders for the current mode.
     - In lessons, embed a single predict step (Lumen style) instead of the full lab.
     - Fix the degree bug.
   - Size: M.
5. **Wrong-answer feedback hides the right option and gives no retry.**
   - Evidence: in `centum-11b` the list still shows only my pick in blue. The answer is inside the red box, which goes under the bottom bar.
   - Change:
     - Mark my pick red ✕ and the right option green ✓ in the list (as in `quantmaster-10b`).
     - Scroll the feedback into view.
     - Add "Try it again" for MCQs.
   - Size: S.
6. **Hard words and tiny grey text.**
   - Examples:
     - "superposition", "By convention", "Matter is full of charge";
     - the convention line "⊙ is out of the page… angles measured anticlockwise from +x" in 13 px grey (`centum-11f`);
     - about 60% of lab text under 14 px.
   - Change:
     - Make every bold key term tappable: a one-line plain meaning plus a small picture (a glossary of about 60 terms per chapter).
     - Show the convention line only when the question needs it, at 15 px or more.
   - Size: M.
7. **No mock test and no "am I ready?"**
   - Evidence: `centum-16c-exam-phone` is "Coming soon". The 0-of-100 ring on home (`centum-03`) does not say what it measures.
   - Change: one timed chapter test (35 marks, board pattern) per chapter, built from the existing questions, with a result in marks and a list of "Revise these 3 concepts".
   - Size: M.
8. **"Diagrams to draw" is only text.**
   - Evidence: `centum-07-quick-sheet-phone`, with 68 such lists across chapters ("radially out from +q…").
   - Change: draw each one, with a tick box: "I can draw this".
   - Size: M (shares drawings with gap 1).
9. **Nothing in the lab is saved until "Finish lab".**
   - Evidence: the note under the button in `centum-08`. If my data drops or my phone kills the tab, I lose everything.
   - Change: save after every activity.
   - Size: S.
10. **No short daily session.**
    - Evidence: Home has one "Go" button, and it leads into the big lab.
    - Change: a "Today, 15 minutes" card (5 mistakes or cards, then 5 new questions), like QuantMaster's daily mission.
    - Size: M.
11. **Six chips above every question push it down on my phone.**
    - Evidence: Board, JEE Main, JEE Adv, NEET, 1 mark and Easy take two rows (`centum-12b`).
    - Change: one short line, "Board · NEET · 1 mark · Easy", that shows only my target exams.
    - Size: S.
12. **"Show a hint (-2 XP)" makes me afraid to ask.**
    - Change: a free first nudge, as QuantMaster's "Point me in the right direction" does. Charge XP only for the full solution.
    - Size: S.

## 4. Where we are overdoing it
- **The 13-level ladder per chapter** is too many gates. Merge:
  - Easy and Guided;
  - Medium and Mixed;
  - Challenge and Mastery.
  Seven or eight levels are enough for me.
- **The derivation storyboard has two sets of Back/Next, plus Play and a speed select** (`centum-09g`). Keep one Back and one Next, and drop the autoplay speed.
- **Entrance-only parts** ("Plates (Entrance)", "Beyond the syllabus", JEE Adv chips) sit in my board path. Hide them when my target is Board or NEET.
- **The lab has about 20 derived values and 8 readout tiles.** I read none of them. Show 2.
- **The chapter 1 lesson is 4,900 words.** Cut it to the board essentials and move the extras into the "Why it works" taps.
- **The mistakes page repeats the whole feedback and the 9 "What went wrong" chips** for every card (`centum-16b`). Collapse each card to the question and the named mistake.

## 5. What to borrow
- **From Lumen:**
  - a picture beside every step, on the same screen (`lumen-06e`);
  - predict first, then watch the drawing move (`lumen-06i`). This is the only screen where I *felt* the inverse-square law;
  - staying on a step with a nudge like "Closer makes the force bigger" (`lumen-06f`);
  - short levels of about 7 steps.
- **Do not take from Lumen:**
  - dark mode as the default, or its low-contrast green buttons (ratio 1.92);
  - sliders instead of typed numeric answers (boards need typed numbers with units);
  - the moving card-strip game (it is heavy for my phone);
  - one revise page 122,000 px long.
- **From QuantMaster:**
  - "~6 min" on each lesson;
  - one short scrolling lesson with a quick check (`quantmaster-05`);
  - red and green marks on the options, and "Try it again";
  - charts and diagrams inside questions (`quantmaster-12`);
  - the "Needs attention" weakest-concepts list (`quantmaster-13c`);
  - the 15-minute daily mission;
  - live mocks.
- **Do not take from QuantMaster:**
  - the wall of 21 achievements;
  - tag-chip feedback;
  - the share buttons.

## 6. My two non-negotiables
1. **When the text describes a picture, the picture is on the same phone screen.** That means every derivation step, every "diagram to draw", and every question that describes an arrangement, a direction or a graph.
2. **My first real question within 10 taps, and no sitting longer than about 10 minutes.** Lessons are cut by concept, and progress is saved at every step, so a dropped connection or a closed tab never wipes my work.
