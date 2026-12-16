# Phase B: the exam room. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement your workstream task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A live exam room before 20 Jan. It has timed chapter tests, a JEE Main Physics sectional, a NEET Physics sectional and a 60-second formula drill, with real marking and an analysis after each test. It also adds the five missing question kinds, numeric templates shown as MCQs, and a Progress page built only from real attempts.

**Architecture:**
- A new pure package, `@centum/exam`, is ported from QuantMaster's `src/mock/mockEngine.js`. It holds the patterns, paper assembly, the attempt state, scoring, analysis and events.
- It does not touch the DOM. The app passes it the question pools.
- The new question kinds go through the same schema, marking and `AnswerInput`, for every subject.
- An in-progress test lives in `localStorage` under `centum:exam:<learnerId>`, with an absolute deadline, so closing the app never pauses the clock.
- A finished test writes one `exam_result` event, plus one `attempt` event for each answered question, so Mistakes and mastery see test answers.

**Tech stack:** as in the repo. pnpm monorepo, Next 16 static export, React 19, TypeScript strict, Zod 4 (jitless), Vitest with Testing Library, and Playwright.

**Spec:**
- `docs/reviews/2026-12-16-expert-panel.md` §3C and §5 "Phase B", which the owner approved;
- the master prompt `docs/master-prompt.md`;
- `docs/house-rules-physics.md`.

## Global constraints

- No runtime AI. Learner data never leaves the device. Everything stays static.
- Name no other book, author or publisher (ADR 0005). Pass the originality denylist **contents** in `ORIGINALITY_DENYLIST`, and never print it or `sources/_text/*`.
- Never commit `NCERT/`, `sources/`, PDFs, zips, extracted text or `.audit/`.
- Write files that contain TeX or regexes with the Write or Edit tool, not shell heredocs.
- Screens import `@centum/content-schema/lite`, never the main schema entry (SHELL_FORBIDS in `scripts/build-sw.mjs`).
- New CSS goes in a file beside its component, imported by it, unlayered.
- Copy: plain words, no XP in the exam room. The exam room shows marks; tests and drills show time; untimed practice never shows time.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Rulings

1. **In-progress tests go in `localStorage`, not the event log.** They are device-only and survive closing, as the challenge countdown already does. Only the finished result is an event. *Cost if wrong:* clearing site data loses an unfinished test, which is acceptable.
2. **Exams give no XP.** The panel said to show marks wherever a score exists.
3. **Numeric templates are shown as MCQs only in exam papers in Phase B,** in the choice sections and in chapter tests. Practice levels stay as they are. *Cost if wrong:* less MCQ practice volume until a later phase adds it to levels.
4. **Exam pools:** a sectional draws questions whose `exams` include its exam (`jee-main` or `neet`), from the learner's subject and class chapters. If that cannot fill a section, it tops up with untagged questions of an allowed kind with `learningStage` `practice` or `entrance`. A paper that still cannot fill says so in one line and runs shorter. It never repeats a question.
5. **Marking:**
   - choice: +4 / −1;
   - typed (integer, numeric): +4 / −1 in the JEE sectional, as the panel set +4/−1, and +4 / 0 in chapter tests;
   - multi-correct: +4 if exactly right; +1 for each correct option chosen when no wrong one is chosen; −2 if any wrong one is chosen.
6. **The time budget per question is `minutes × 60 000 / questions`.** "Skip next time" means wrong after more than one budget. "Easy ones left" means unanswered easy questions.

## The interfaces between workstreams (binding)

```ts
// @centum/content-schema: the new kinds (W2)
type OptionId = 'a' | 'b' | 'c' | 'd';
interface CaseStudy { id: string; title: string; text: RichText; figure?: Figure }   // optional `case` on every question's base
IntegerQuestion    { kind: 'integer'; answer: number /* int */; unit: string; errors: CommonError<number>[] }
StatementsQuestion { kind: 'statements'; statements: [RichText, RichText]; answer: 'A' | 'B' | 'C' | 'D'; errors: CommonError<'A'|'B'|'C'|'D'>[] }
//   A = both true, B = both false, C = I true and II false, D = I false and II true (fixed wording, from STATEMENT_OPTIONS)
MatchQuestion      { kind: 'match'; listI: { id: string; text: RichText }[] /* 4 */; listII: { id: string; text: RichText }[] /* 4 */;
                     options: { id: OptionId; pairs: Record<string, string> }[] /* 4 */; answer: OptionId; errors: CommonError<OptionId>[] }
MultiQuestion      { kind: 'multi'; options: { id: OptionId; text: RichText }[] /* 4 */; answer: OptionId[] /* 1–4 */; errors: CommonError<OptionId>[] }
Response += { kind: 'integer'; text: string } | { kind: 'statements'; option: 'A'|'B'|'C'|'D' } | { kind: 'match'; option: OptionId } | { kind: 'multi'; options: OptionId[] }
// markMulti: correct = the exact set; score = the number of correct options chosen if no wrong one is chosen, else 0; maxScore = answer.length

// @centum/progress-store (W1)
EVENT_TYPES += 'exam_result'
exam_result: { examId: string; patternId: string; title: string; startedAt: number; finishedAt: number; score: number; maxScore: number; budgetMs: number;
  rows: { questionId: string; templateId: string | null; chapterId: string; conceptId: string; section: string; status: 'correct' | 'wrong' | 'unanswered'; marks: number; timeMs: number; response: unknown }[] }
// Exam answers also write `attempt` events with sessionId = examId, levelId = `exam:${patternId}`, hintsUsed 0, ms = timeMs.
// The formula drill writes one exam_result with patternId `drill:<chapterId>`, and no attempt events.

// @centum/exam (W1)
export const MCQ_SUFFIX = '~mcq';
export function numericAsMcq(q: NumericQuestion): McqQuestion | null;   // id `${q.id}~mcq`, deterministic per q.id
export function rebuildPaper(chapters: { pack: ChapterPack; templates: Template[] }[], ids: string[]): Question[];
export interface ExamPattern { id: string; title: string; minutes: number; exam: 'jee-main' | 'neet' | null; sections: SectionSpec[] }
export interface SectionSpec { label: string; count: number; kinds: Question['kind'][]; asMcq: boolean; marks: { correct: number; wrong: number; typedWrong: number } }
export const JEE_MAIN_PHYSICS: ExamPattern;   // A: 20 choice (+4/−1), B: 5 typed integer|numeric (+4/−1), 60 min
export const NEET_PHYSICS: ExamPattern;       // 45 choice, +4/−1, 45 min
export function chapterTestPattern(chapterId: string, title: string): ExamPattern;   // 20 questions, 24 min, every exam kind
export function examPool(chapters: { pack: ChapterPack; templates: Template[] }[], seed: number): Question[];
export function assemblePaper(pattern: ExamPattern, pool: Question[], seed: number): { items: ExamItem[]; short: number };
export interface ExamItem { question: Question; section: string }
export interface Attempt { id: string; patternId: string; items: ExamItem[] /* stored as ids + sections */; current: number;
  responses: Record<string, Response>; marked: string[]; visited: string[]; timeMs: Record<string, number>;
  startedAt: number; shownAt: number; endsAt: number; finishedAt: number | null }
export function startAttempt(pattern, items, now): Attempt;  goTo(a, index, now): Attempt;  setResponse(a, id, r | null): Attempt;
export function toggleMark(a, id): Attempt;  paletteState(a, q): 'not-visited'|'not-answered'|'answered'|'marked'|'answered-marked';
export function counts(a): { answered; notAnswered; marked; notVisited };  finishAttempt(a, now): Attempt;  expired(a, now): boolean;
export function analyseAttempt(pattern, a): Analysis;   // score, maxScore, sections[], chapters[], rows[], skipNextTime[], missedEasy[], advice: string[]
export function eventsForExam(pattern, a, analysis): { type: 'exam_result' | 'attempt'; payload }[];
export function saveAttempt(a): string; loadAttempt(text, chapters): Attempt | null;   // JSON with question ids; null if any question is gone
```

## Review focus

1. **Closing the app mid-test and opening it after the deadline** submits automatically. It keeps the answers saved so far and does not add time.
2. **A double submit, or the auto-submit racing a manual submit,** writes one `exam_result` and one set of attempts. Events are keyed by `examId`.
3. **A pool too small for the pattern** (a fresh install with few tagged questions, or Class 11) gives a shorter paper with a note. It never repeats or crashes.
4. **A numeric-as-MCQ question** whose wrong values round to the same text as the answer, or as each other, is not offered. Option text matches how the app shows that answer.
5. **Mistakes from test answers** appear in Mistakes and clear after a correct answer later. Exam attempts create no level progress and no "Resume" card.

---

## Stage 1: three workstreams in parallel

### W1: `@centum/exam` engine, the numeric-as-MCQ converter and the `exam_result` event

**Files:**
- Create: `packages/exam/` with `package.json` (name `@centum/exam`; deps content-schema, generators, learning, play), `tsconfig.json`, and `src/{index,patterns,assemble,attempt,analyse,events,asMcq,persist}.ts`, each with a `*.test.ts`.
- Modify:
  - `packages/progress-store/src/types.ts` (event type and payload);
  - `backup.ts` if it needs an explicit list;
  - root and app `tsconfig` paths / `apps/web/package.json` dependency, as the other packages do.

- [ ] **Task 1: `numericAsMcq`.**
  - Tests:
    - for a numeric with ≥3 usable errors, the options are the correct text plus 3 wrong ones; `answer` points to the correct one; each wrong option keeps its `mistake`, `why` and `misconceptionId`;
    - the output is the same for the same `q.id`;
    - wrong values that format to the same text as the answer or as each other are dropped, and fewer than 3 left gives null;
    - the id ends `~mcq`; `kind` is `mcq`; the other base fields are copied.
  - Text format: the number shown with `q.sigFigs ?? 3`, using the same rules as the chapter kits' `show()` (move one copy to `packages/play/src/numberText.ts` and export it), then a space and `q.unit`. The correct option uses `q.display`.
  - A content test (`content/src/asMcq.test.ts`) builds every chapter's numeric templates at seeds 1–20 and asserts that at least 70% convert. Report the real share in the ledger.
- [ ] **Task 2: patterns and `examPool` and `assemblePaper`.**
  - Tests:
    - `JEE_MAIN_PHYSICS` gives 20 + 5;
    - `NEET_PHYSICS` gives 45;
    - a chapter test gives 20;
    - no question id twice, and no template twice;
    - case-study questions sharing `case.id` stay together and in order;
    - sections only hold their allowed kinds;
    - tag preference, then fallback, then `short` (Ruling 4);
    - the same seed gives the same paper.
  - `examPool` builds each template once at a seed derived from `seed`. It adds the `~mcq` twin of every convertible numeric, and leaves out `long` and `order`.
- [ ] **Task 3: the attempt state.**
  - Port `startAttempt`, `goTo`, `setResponse`, `toggleMark`, `paletteState`, `counts`, `finishAttempt` and `expired` as immutable functions over plain arrays and records, and test each.
  - Tests:
    - time adds to the shown question on every move;
    - `finishAttempt` after the deadline caps at `endsAt`;
    - an empty response clears the answer.
- [ ] **Task 4: `analyseAttempt`.**
  - Port the analysis and `advise`, with Rulings 5 and 6.
  - Group by section and by chapter.
  - Tests:
    - each marking case, including all three multi cases;
    - skip-next-time and missed-easy;
    - advice with negative marking.
- [ ] **Task 5: `eventsForExam`, the `exam_result` event, and `saveAttempt`/`loadAttempt`/`rebuildPaper`.**
  - Tests:
    - one `exam_result`, with an attempt for each answered question only;
    - `deriveProgress` gets no level and no open session from them;
    - `deriveMistakes` lists a wrong exam answer;
    - a backup holding `exam_result` round-trips;
    - save then load gives an equal attempt;
    - a removed question makes `loadAttempt` return null;
    - `~mcq` ids rebuild.

### W2: the new question kinds, for every subject

**Files:**
- `packages/content-schema/src/{schema,types,lite,rules}.ts` and their tests;
- `packages/play/src/{marking,session}.ts` and their tests;
- `packages/generators/src/harness.ts` (`visibleStrings`, `checkQuestion`);
- `apps/web/src/ui/play/{AnswerInput,QuestionView,Feedback}.tsx` and their tests, plus CSS beside them;
- `content/src/fixtures/demo/pack.ts`: one question of each new kind, and one case study of two MCQs;
- `docs/briefs/author-brief.md`: a "New question kinds" section with one worked example each.

- [ ] **Task 1: schema, types and rules.**
  - Tests: each kind parses, and each of these is refused:
    - match pairs that are not a one-to-one map of list I onto list II;
    - two match options with the same pairs;
    - a multi answer with an id that is not an option, or a repeated id;
    - a non-integer `integer` answer;
    - a `case.id` used with different text in one chapter.
- [ ] **Task 2: marking.**
  - `markInteger` is exact after trimming. It is unreadable on non-integer text, and maps errors to feedback.
  - `markStatements` and `markMatch` are choices, like `markAr` and `markMcq`.
  - `markMulti` follows the interface.
  - `RETRY_KINDS` adds `integer`, `statements` and `match`.
  - Test each.
- [ ] **Task 3: the screens.**
  - `AnswerInput`:
    - integer is a numeric-keypad text box labelled "Your answer";
    - statements shows the two statements, then the 4 fixed options as radios;
    - match shows a two-column table (List I, List II), then the 4 options as radios, each reading like "A–3, B–1, C–4, D–2";
    - multi shows checkboxes with the note "One or more options are correct".
  - After marking, choices show ✓/✕ with words as in Phase A.
  - `QuestionView` shows `case` as a box above the prompt, titled "Case study: <title>", with its figure.
  - `Feedback` gives the answer text for each kind.
  - Tests: each kind renders, accepts an answer, and marks it. Screen-reader names come from the labels.

### W3: the Progress page

**Files:**
- Create:
  - `apps/web/src/app/(app)/progress/page.tsx`;
  - `apps/web/src/ui/progress/{ProgressPage.tsx,ProgressPage.test.tsx,progress.css,summary.ts,summary.test.ts}`.
- Modify:
  - Home (link "Your progress");
  - Settings / Me (link);
  - the route list test.

- [ ] **Task 1: `summary.ts`.** `progressSummary(events, chapters)` returns:
  - per chapter: questions answered, accuracy %, concepts by mastery label;
  - `tests`: each `exam_result`, newest first, with title, date and score/maxScore;
  - `testTiming`: the average ms per answered question in tests against the budget;
  - streak days.

  It is built only from `attempt` and `exam_result` events. A chapter with no attempts reads "Not started", never 0%. Untimed practice attempts never feed time.

  Tests:
  - each field from a seeded event list;
  - empty events give empty lists;
  - practice `ms` is ignored for timing.
- [ ] **Task 2: the page.**
  - Headline cards: questions answered, accuracy, and tests taken. There is no XP.
  - A chapter table, a test history (a link to `/exam/result/?id=<examId>`, which W4 builds), and a timing line shown only when there are tests.
  - An empty state links to Practice.
  - Tests:
    - it renders from a seeded store;
    - the empty state;
    - there is no time figure without tests;
    - a11y names.

## Stage 2: after W1–W3 are merged

### W4: the exam room screens and the formula drill

**Files:**
- `apps/web/src/app/(app)/exam/page.tsx`, which replaces ComingSoon;
- `exam/run/page.tsx`;
- `exam/result/page.tsx`;
- `apps/web/src/ui/exam/{ExamHome,ExamRun,Palette,ExamResult,FormulaDrill}.tsx`, each with tests and CSS;
- `tests/e2e-pages/exam.spec.ts`.

- [ ] **Task 1: ExamHome.**
  - It lists the JEE Main and NEET sectionals, with question count, minutes and marking, filtered by the learner's target profile:
    - `board-jee` gets JEE;
    - `board-neet` gets NEET;
    - `board-all` gets both;
    - `board` gets both, under "Entrance practice".
  - A chapter test per loaded chapter, a formula drill per chapter with ≥4 formula cards, and "Continue your test" when an unfinished one is saved.
  - Before a test starts, a confirm screen gives the rules: time, marking, and that the clock keeps running if you leave.
- [ ] **Task 2: ExamRun.**
  - The question, with `QuestionView` and `AnswerInput` (not marked during the test).
  - Save & next, mark for review, clear response, and the palette (5 states with a legend and counts; on a phone it opens as a sheet).
  - A clock that counts down from `endsAt`, with a polite live announcement at 5 minutes and 1 minute.
  - Submit, which asks to confirm and shows the counts.
  - It auto-submits at the deadline, saves to `localStorage` on every change, and resumes on reload.
  - Writing events goes through `eventsForExam` once per `examId`, guarded against a double submit.
  - No hints, and no feedback until the end.
- [ ] **Task 3: ExamResult** (`?id=examId`, read from the `exam_result` event and `rebuildPaper`).
  - The score as marks / max; accuracy; correct, wrong and unanswered counts.
  - The by-section and by-chapter tables.
  - Time per question against the budget, as a bar per question, with a text alternative.
  - The advice lines, "Skip next time" and "Easy ones left".
  - A review of every question, using the marked `AnswerInput` and `Feedback`.
  - "Wrong answers are in Mistakes" links to the Mistakes page.
- [ ] **Task 4: FormulaDrill.**
  - 60 seconds, from a chapter's formula cards. The front is the prompt, and the 4 options are its back plus 3 other formula backs from the chapter, deterministic per seed.
  - Each answer moves on at once. The end shows the score and time; it writes `exam_result` with `drill:<chapterId>`.
- [ ] **Task 5: browser tests.**
  - Start a chapter test on the demo chapter, answer two questions, mark one, reload, and continue with the same clock.
  - Submit, see the analysis, then see a wrong answer in Mistakes.
  - Run the drill to the end.

### W5–W7: content, about 6 new-kind questions per chapter (3 authors, then 1 examiner round each)

Chapters are split XII-1–5, XII-6–10 and XII-11–14. In each chapter's `handwritten.ts`, add:
- 1 integer, tagged `jee-main`;
- 1 statements, tagged `neet` and `jee-main`;
- 1 match, tagged `neet` and `jee-main`;
- 1 multi, tagged `jee-adv`;
- 1 case study of 3 MCQs sharing a `case`, tagged `cbse12`.

Then:
- add only the 3 case-study MCQ ids to the chapter's Mixed practice level `handwrittenIds`; the four entrance-form questions go on no ladder level (they fill the Entrance form level's count and stop its generated questions; chapter tests and the sectionals draw them; controller ruling, 16 Dec);
- follow `docs/briefs/author-brief.md` and the house rules;
- the answers are worked out from the chapter's physics models where one exists.

**Examiner:** one round per batch, from `docs/briefs/examiner-brief.md`. It fixes only real errors (a wrong answer key, a wrong option, a wrong statement, a wrong pairing) and logs minor points in `docs/plans/rulings-b-<batch>.md`.

## Stage 3: finish

A whole-branch review by a fresh reviewer, then one fix pass with each fix test-first. Then `node scripts/release-check.mjs --full` until it is clean. Publish only on the owner's word.
