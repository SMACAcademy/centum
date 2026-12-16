# Round 2: the debate

All seven Round 1 positions are in this folder: `round1-*.md`. Read all six that are not yours, in full.

## Corrections from the moderator (facts, checked)
- **Naming NCERT is allowed.** ADR 0005 (`E:\Learn3AI\Claude\PCMB\centum-pcmb\docs\adr\0005-sources-originality-no-runtime-ai.md`) lets the app say "NCERT-aligned" and use chapter numbers and titles. What it bans is reproducing NCERT text, figures, tables, worked examples or exercise wording. "(NCERT only)" is not a breach. Drop that point.
- **Confirmed bugs:**
  - the Home progress ring is fixed at 0 (`HomePage.tsx:80`);
  - the lab angle "3437.7°" (an angle converted to degrees twice).
- **Where the effort has gone:** since November there have been 356 commits.
  - 144 fixed or re-checked content through examiner rounds;
  - 24 changed what a learner sees.

  A full release check takes about 4 minutes, so the release itself is not slow.
- **Dates:** JEE Main session 1 starts on 20 Jan 2027, and CBSE Physics is on 16 Feb 2027. Today is 16 Dec 2026, about 5 and 9 weeks away.

## Contested questions: take a clear position on each, with a reason
1. **Order of work:** which comes first?
   - (a) figures and drawn derivations across the 14 live chapters;
   - (b) the exam room, mocks and timed practice before 20 Jan;
   - (c) the lesson and flow redesign (shorter concept pages, question within 3 taps, no gates);
   - (d) platform readiness for Maths and Chemistry (expression answers, function plots, structures, new question kinds);
   - (e) a JEE Advanced tier.

   Give your ranked order and say what you would postpone.
2. **Lesson shape.** The proposals are: merge the 68 one-block screens into about 12 scrolling concept pages, each led by a figure and ending in a check; or keep the depth. What is lost and gained for boards, for JEE and for the average learner?
3. **Gating.** The options are: remove the ladder locks, add a test-out, make the lab optional, or keep the order.
4. **Labs.** Trim to a few focused controls per mode, keep them as they are, or move them out of the main path?
5. **Rigour.** Should each chapter go through fewer examiner rounds, with fixes only for real errors, so effort moves to visuals and practice? What must stay checked by machine? (The panel agrees every drawn figure should come from the checked model.)
6. **Scope discipline.** Which proposals in other members' files would you cut as overdoing it, or as not worth their cost before the exams?

## Write
Write `C:\Users\Muthu\AppData\Local\Temp\claude\s\218760871595\scratchpad\panel\round2-<your-role-slug>.md` in under about 700 words. Cover:
- the six questions above;
- what you concede to whom, and what you still oppose and why;
- your revised top 5.

Change nothing in any repository. Reply with a summary of under 150 words: your ranked order for question 1, your answers to questions 2–5 in one line each, and your biggest concession.
