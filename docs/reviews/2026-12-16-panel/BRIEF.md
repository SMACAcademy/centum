# Expert panel brief: how to make Centum a far better learning app

You are one member of a seven-person panel. The owner says Centum feels plain and blunt next to two sibling apps by the same owner: questions are bare text, with no images, illustrations or animations, "just like accessing our text files". The owner wants the panel to debate thoroughly, find every gap, and agree what to change before any work starts.

## The three apps (all live, all free, all store progress only on the device)
- **Centum:** https://smacacademy.github.io/centum/
  - Class 11–12 exam prep for CBSE boards, JEE and NEET.
  - Live today: all 14 Class 12 Physics chapters.
  - Planned next: Class 11 Physics, then Maths, then Chemistry and Biology.
  - Source: `E:\Learn3AI\Claude\PCMB\centum-pcmb`. Content: `content/src/phy12-*/` (lessons.ts, handwritten.ts, templates/, cards, labs). UI: `apps/web/src/ui/`. The specification is `docs/master-prompt.md`; also read `docs/content-plan.md`.
- **Lumen:** https://smacacademy.github.io/lumen/
  - Class 6–12 maths, physics and chemistry discovery: "predict, experiment, discover".
  - Every short level step sits beside a live simulation.
  - Source: `E:\Learn2\workspace2\ai_gitarea\lumen`.
- **QuantMaster:** https://smacacademy.github.io/quantmaster/
  - Aptitude and reasoning.
  - Short one-page lessons, formula cards, questions with charts, tables and diagrams, a simulation per topic, and 7 mocks.
  - Source: `E:\Learn2\workspace2\ai_gitarea\quantmaster`.

## Evidence already gathered (read it; don't redo it)
- **The illustrated tour:** `C:\Users\Muthu\AppData\Local\Temp\claude\s\218760871595\scratchpad\tour\TOUR.md`. It describes every step of all three apps with measurements, and ends with an inventory table.
- **251 screenshots** (phone and laptop for each step): `C:\Users\Muthu\AppData\Local\Temp\claude\s\218760871595\scratchpad\tour\shots\`. **Look at the screenshots yourself** with the Read tool (they are PNG images). Open at least 12 that matter to your role, across all three apps.
- **Key counts for Centum:**
  - 160 concepts, but only 13 static lesson figures, in 6 of 14 chapters;
  - 52 derivation storyboards with no drawing at all;
  - 1 of 426 hand-written questions has a figure (63 of 401 generated templates draw one);
  - a chapter-1 lesson takes 68 "Next" taps and about 4,900 words;
  - 8 taps to the first check, and over 80 to the first practice-ladder question;
  - lab pages are 4,400–6,800 px tall, with the drawing small beside an 18-slider column;
  - lines on laptop run 131–139 characters;
  - the exam room is "coming soon".
- **Centum's strengths, which you should weigh too:**
  - KaTeX maths everywhere;
  - feedback that names the misconception;
  - Board, JEE and NEET tags with marks;
  - units and significant figures;
  - self-marking against marking points;
  - every number in the content is machine-checked.

## Fixed constraints (any proposal must respect these)
- Static site on GitHub Pages; works offline as an installed app.
- No runtime AI. Learner data never leaves the device.
- All content is original. No other book, author, publisher or coaching brand may be named in the app or repo.
- Figures must be drawn by code (SVG or canvas) or authored as original SVG, not copied from any book.
- It must stay accessible: keyboard, screen reader, reduced motion and contrast. Phones in India are often low-end, on slow networks.
- The audience is Indian Class 11–12 students preparing for the boards, JEE and NEET. Time is scarce: they need marks, not just delight.

## Your job, Round 1 (independent, from your own role)
Write your position to `C:\Users\Muthu\AppData\Local\Temp\claude\s\218760871595\scratchpad\panel\round1-<your-role-slug>.md`. Keep it under about 1,200 words, with these sections:

1. **Verdict in three lines:** how good Centum is today for a learner like the one you represent, and the one thing that hurts most.
2. **What Centum already does better** than Lumen and QuantMaster, and must keep.
3. **Gaps, ranked by how much they cost the learner.** Up to 12. For each give:
   - the evidence: screenshot file name, a count, or a file path;
   - why it matters to your learner;
   - the concrete change you propose, specific enough to build: what appears on screen, where, and for which content;
   - a rough size (S/M/L).
4. **Where we are overdoing it:** content, steps, rigour or screens that cost the learner time or attention for little gain, and what to cut or merge.
5. **What to borrow** from Lumen and from QuantMaster, and what to deliberately not borrow.
6. **Your two non-negotiables** for the panel's final plan.

Be specific and evidence-led. Name screens, counts and chapters. Don't praise for the sake of it. Disagreeing with the other roles is expected: you will see their positions in Round 2.

**Change nothing in any repository and commit nothing. Only write your round file.** Reply with a summary of under 200 words: your verdict, your top 5 gaps and your two non-negotiables.
