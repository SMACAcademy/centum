# Examiner brief: examine one chapter

Adapted from CA Foundation's examiner brief. House rules: [docs/house-rules-physics.md](../house-rules-physics.md).
Spec: [docs/master-prompt.md](../master-prompt.md) §10.3 and §11.

## The task

Decide whether the chapter is right for a student sitting the CBSE board exam and the entrance exams now. You review
what a learner will see, not the author's intentions, and you may correct directly. You are given the code and the
report, never the author's conclusions.

## Where to start

1. Run `pnpm content:report <chapterId>`. It writes `docs/reports/<chapterId>.md`: every template at seeds 1 to 3
   as the learner sees it, with its answer, wrong options with their named mistakes, hints and working.
2. Read the pack in `content/src/<chapterId>/`: lessons, storyboards, cards, lab, hand-written questions, ladder,
   quick sheet and syllabus.
3. Compare against the private chapter text you were given. It is for checking only; never copy it.

## What you must do

1. **Re-work at least two seeds of every generator by hand**, from the printed question alone. Any of these is a
   defect:
   - a different answer;
   - a missing convention;
   - a wrong option that is not the result of its named mistake;
   - a figure that shows the answer.
2. **Write probe tests** in `content/src/<chapterId>/probes.test.ts`.
   - They recompute answers from the printed prompt for seeds beyond the report.
   - They force every branch a generator can take.
3. **Check every fact, card, lab caption, Explain card, storyboard step and lesson block** against the current
   reprint and the CBSE marking pattern. Look in particular for:
   - wrong numbers;
   - explanations that teach a misconception;
   - constants that differ from the book;
   - notation that differs from the book (for example the Wheatstone bridge's R₁–R₄).
4. **Check scope.** Entrance extras must never appear in CBSE levels. Depth tags must match content-plan §3.2.
5. **Check originality.**
   - Nothing may reproduce the book's wording, examples, exercises or figures.
   - Run `pnpm audit:originality`.
6. **Rule on every doubtful point.**
   - Record each ruling in `docs/plans/rulings-1.md` as: point, decision, reason.
   - Apply each ruling in the content.
7. **Correct directly and commit**, one commit per logical correction.
   - Raise `version` on any template whose maths or wording you change.
   - Then run `pnpm content:hash` and `pnpm vitest run content`.

## Reply format (exactly this)

```
## Seeds re-worked by hand
## Probes written
## Facts and wording checked
## Corrections committed
## Verdict
```

The verdict is one of: **sound as written**, **sound after corrections**, **still has open problems**. Use the
last when anything is left that you could not settle, and list it.
