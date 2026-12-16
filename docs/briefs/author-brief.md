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

## New question kinds

Phase B adds four kinds and a case study. They go in `handwritten.ts` like any other question, and they share the
usual fields: `id`, `conceptId`, `difficulty`, `learningStage`, `exams`, `marks`, `prompt`, `hints`, `working`,
`explanation` and `conventions`. The examples below show only the fields that are new. Tag each kind as the plan does
(a content test checks it):

| Kind | Tag it | Marking |
| --- | --- | --- |
| `integer` | `jee-main` (or `jee-adv`) | exact |
| `statements` | `neet`, `jee-main` | one choice |
| `match` | `neet`, `jee-main` | one choice |
| `multi` | `jee-adv` | exact set is correct; partial credit only with no wrong option |
| case study | `cbse12` (on each question of the case) | as its own kind |

### Integer

A whole-number answer, typed on a number pad. `answer` must be an integer, and `unit` is shown beside the box (`'1'`
when there is none). Choose numbers whose answer is a whole number of 0 or more: a phone's number pad may have no minus
key. Each `errors` value is the whole number a named mistake gives; the learner sees that mistake when they type it.

```ts
{
  kind: 'integer',
  prompt: 'A 12 V cell drives 3 A through a resistor. What is its resistance, in ohms?',
  answer: 4,
  unit: 'Ω',
  errors: [{ value: 36, mistake: 'Multiplied V by I', why: 'Resistance is V divided by I.', misconceptionId: 'ohm-product' }],
}
```

### Statement I and Statement II

Two statements, then the four fixed options from `STATEMENT_OPTIONS` (you do not write them):
**A** both true, **B** both false, **C** I true and II false, **D** I false and II true. Make each statement a single,
checkable claim. A false statement must be false for a named reason, which `working` gives.

```ts
{
  kind: 'statements',
  prompt: 'Read the two statements, then choose.',
  statements: [
    'In a series circuit, the same current flows through every resistor.',
    'In a parallel circuit, the resistor with the larger resistance carries the larger current.',
  ],
  answer: 'C',
  errors: [{ value: 'A', mistake: 'Thought more resistance draws more current', why: 'Across the same voltage, I = V/R is smaller for larger R.', misconceptionId: 'current-resistance' }],
}
```

### Match List I with List II

Four items in each list and four options. Each option pairs every List I id with a different List II id (a one-to-one
map), and no two options have the same pairs. The screen letters List I A–D and numbers List II 1–4 by their place in
the list, so give the ids in that order (`A`–`D` and `1`–`4`) and an option reads "A–3, B–1, C–4, D–2". Rows of the
two lists sit side by side, so do not put an item's partner on its own row.

```ts
{
  kind: 'match',
  prompt: 'Match each quantity in List I with its SI unit in List II.',
  listI: [
    { id: 'A', text: 'Electric charge' },
    { id: 'B', text: 'Resistance' },
    { id: 'C', text: 'Capacitance' },
    { id: 'D', text: 'Electric potential' },
  ],
  listII: [
    { id: '1', text: 'volt' },
    { id: '2', text: 'coulomb' },
    { id: '3', text: 'ohm' },
    { id: '4', text: 'farad' },
  ],
  options: [
    { id: 'a', pairs: { A: '2', B: '3', C: '4', D: '1' } },
    { id: 'b', pairs: { A: '2', B: '4', C: '3', D: '1' } },
    { id: 'c', pairs: { A: '1', B: '3', C: '4', D: '2' } },
    { id: 'd', pairs: { A: '3', B: '1', C: '2', D: '4' } },
  ],
  answer: 'a',
  errors: [{ value: 'b', mistake: 'Swapped the ohm and the farad', why: 'The ohm is V/A; the farad is C/V.', misconceptionId: 'units' }],
}
```

### One or more correct (multi)

Four options, of which one, two, three or all four are correct; `answer` lists each correct id once. The learner
scores only the exact set as correct. In practice they get one point for each correct option chosen when they chose no
wrong one, and nothing if they chose any wrong one. An `errors` value is an option people choose when it is wrong, or
leave out when it is right. Write a mistake for the option most often chosen wrongly.

```ts
{
  kind: 'multi',
  prompt: 'A capacitor stays connected to a battery while a dielectric slab is pushed in. Which are correct?',
  options: [
    { id: 'a', text: 'The capacitance increases.' },
    { id: 'b', text: 'The voltage across the plates increases.' },
    { id: 'c', text: 'The charge on the plates increases.' },
    { id: 'd', text: 'The stored energy increases.' },
  ],
  answer: ['a', 'c', 'd'],
  errors: [{ value: 'b', mistake: 'Forgot the battery fixes the voltage', why: 'While it stays connected, the battery holds V at its own value.', misconceptionId: 'battery-fixed-v' }],
}
```

### Case study

A passage that several questions share. Put the same `case` (same `id`, `title`, `text` and `figure`, if any) on each
question of the case, and keep the questions next to each other in `handwritten`. The screen shows it in a box above
the prompt, titled "Case study: <title>". The schema refuses one case id with two different texts in a chapter. Each
question still stands alone for marking, so each needs its own `hints`, `working` and mistakes.

```ts
const STREET_LIGHT = {
  id: 'cs-street-light',
  title: 'A solar street light',
  text: 'A street light runs a 12 V lamp from a battery. By day a solar panel charges the battery at 2 A for 6 hours.',
};

{ kind: 'mcq', case: STREET_LIGHT, prompt: 'How much charge flows into the battery in a day?', /* options, answer, errors */ }
{ kind: 'mcq', case: STREET_LIGHT, prompt: 'The lamp draws 1.5 A. For how long can a full day’s charge run it?', /* … */ }
```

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
