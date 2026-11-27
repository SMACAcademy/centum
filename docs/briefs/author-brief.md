# Author brief: write one chapter

Adapted from CA Foundation's author brief. House rules: [docs/house-rules-physics.md](../house-rules-physics.md).
Scope and depth: [docs/content-plan.md](../content-plan.md) §3. Spec: [docs/master-prompt.md](../master-prompt.md)
§5, §6 and §10.

## The task

Write one chapter (for example `phy12-03`) end to end:
- the chapter map `docs/chapters/<subject>-<class>-<nn>.md` (plain facts only, §5.2);
- concepts with exam and depth tags;
- lessons and storyboards;
- cards;
- one lab;
- generators;
- hand-written questions;
- the ladder;
- the quick sheet;
- the syllabus lines and what covers each.

Every CBSE content line of the chapter and every entrance extra must be covered.

## Files you own

- `content/src/<chapterId>/**`
- `docs/chapters/<subject>-<class>-<nn>.md`
- `docs/reports/<chapterId>.md` (written by `pnpm content:report <chapterId>`)
- private notes `sources/_notes/<chapterId>.md` (gitignored)

Touch nothing else. List anything you need from the platform under "Needed from the platform". A new constant or
material value goes in `@centum/facts`, with its source and the date it was checked.

## Accuracy rules

1. **Follow the current NCERT reprint and the CBSE syllabus for the session.** Content the reprint dropped is not
   taught as CBSE content; an entrance extra carries no `cbse12` tag and stays out of CBSE levels.
2. **State every convention the answer depends on in the question:**
   - the value of g;
   - the sign convention;
   - the precision or tolerance;
   - conventional current;
   - any material value (ρ, α), since the reprint has no table.
3. **Constants come from `fact()` only.** Never write a literal constant.
4. **Each wrong option is the exact result of its named mistake**, with a correct `why` and a `misconceptionId` from
   the concept.
5. **Numbers are believable.** CBSE-tagged numericals work out by hand, with no calculator. The harness rejects an
   exact-5 rounding boundary.
6. **Solutions show the exam form:**
   - formula;
   - substitution with units;
   - answer with unit and significant figures;
   - for derivations, marks per step.
7. **Wording is original.**
   - Never reuse the book's examples, exercises or figures, or refer to their numbering.
   - Write pattern twins instead: the same skill and the same trap, with a new context and new numbers.
   - Use varied Indian names and no gendered pronouns.
8. **Circuit figures print only the labels you give.** Never label the quantity being asked for.

## Checks to run

```
pnpm vitest run content
pnpm content:check
pnpm content:report <chapterId>
pnpm content:hash
pnpm audit:originality
```

## Reply format (exactly this)

```
## What I wrote (counts)
## Open points for the examiner
## Needed from the platform
```
