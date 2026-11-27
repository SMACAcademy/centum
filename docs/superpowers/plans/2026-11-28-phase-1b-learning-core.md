# Phase 1B: Learning core (content schema, generators, marking, progress, level player)

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to carry out this plan task by task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** the complete, tested engine for chapters. A learner can open a chapter, play its ladder (lesson, cards,
question levels), get questions marked with named mistakes, earn XP and stars, keep a Mistakes notebook and spaced
card reviews, and be told what to do next.

All of this is proven on a **test-only demo chapter**, which can never reach the production build. Real content (XII-3
Current Electricity) arrives in Phase 1C with its independent examiner (master prompt §2.3).

**Architecture:** four new pure-TypeScript packages, ported from CA Foundation, made subject-neutral, and extended
for science:

| Package | What it holds |
|---|---|
| `@centum/content-schema` | types, Zod, integrity |
| `@centum/generators` | rng, template API, harness |
| `@centum/learning` | config, spaced repetition, mastery, XP, streak, progress derivation, mistakes, ladder planning, recommender |
| `@centum/play` | parsing, marking, the session reducer, the events an attempt produces |

The `content/` workspace holds the chapter registry and the demo fixture. Web screens use `?id=` query routes, so the
static export never depends on which chapters exist. KaTeX renders maths and chemistry (ADR 0004).

**Tech stack:** as in Phase 1A, plus `katex` ^0.16 (with `katex/contrib/mhchem`) and `tsx` (for scripts).

**Spec:**
- `docs/master-prompt.md` (§2, §6.2–6.5, §7.1–7.2, §7.5, §7.9, §8.1, §11)
- `docs/house-rules-physics.md`
- `docs/content-plan.md` §3.3
- ADR 0004
- the Outcome section of `docs/superpowers/plans/2026-11-27-phase-1a-foundation.md` (carry-overs M4, M5, M6)

**Reference code to port** (read it, copy it, adapt it; name the source commit in each port commit):

| Source | Path | Files |
|---|---|---|
| CA Foundation | `E:\Learn3AI\Claude\CA_Foundation` | `src/content/{types,schema,pack}.ts`, `src/generators/{api,rng,errors,harness}.ts`, `src/play/{marking,parse,session,completion,cards,resume}.ts`, `src/learning/{config,srs,mastery,xp,progress,mistakes,ladder,recommend}.ts`, `scripts/{content-hash,content-report}.ts`, `scripts/check-no-test-code.mjs`, `src/test/{TestBridge.tsx,seed.ts,testMode.ts}`, and the UI folders `src/ui/{play,question,lesson,cards,ladder,mistakes}` |
| QuantMaster | `E:\Learn2\workspace2\ai_gitarea\cl_quantmaster` | `src/services/spacedRepetition.js` (the interval ladder) |

## Global Constraints

All Phase 1A Global Constraints still hold:
- GitHub Pages only, base path `/centum-pcmb`;
- no runtime AI, accounts or third-party origins;
- 320 px and up, 44 px touch targets, WCAG 2.2 AA in every theme;
- tunables in one `config.ts` per package;
- no emoji;
- English only;
- commit after every task;
- Playwright with `--workers=2`.

**Content and ids:**
- **Ids are permanent:**
  - chapter: `<subj><class>-<nn>` (`phy12-03`, `mat11-01`);
  - concept key: `<chapterId>:<conceptId>`;
  - level: `<chapterId>.L<nn>`;
  - template: `<chapterId>.<name>`;
  - generated question: `gen:<templateId>:<version>:<seed>`;
  - hand-written question: `hw:<chapterId>:<nn>`.
  
  Never reuse an id. Retire with `active: false`, and bump `version` when a template's maths or wording changes
  (master prompt §6.2).
- **`difficulty`** (`easy | medium | complex`) is kept separate from **`learningStage`** (`foundation | practice |
  board | entrance | challenge`) (§6.2).
- **Exam tags:** `cbse11 | cbse12 | jee-main | jee-adv | neet | cuet | other`. **Depth tags:** `full | qualitative |
  statement-only | formula-only | derivation-required | phasors-only` (content-plan §3.3).
- **Every question has:** a prompt; 1–3 hints; the answer; working steps in exam form; for every wrong answer a named
  mistake with `why` and `misconceptionId`; and "Try a similar question" for generated questions (§6.4).

**Marking and rewards:**
- **Numeric marking:**
  - the default tolerance is the larger of 1% of the answer and 1 in the last digit of `display` (house rules §5);
  - text that cannot be read as a number is **not** marked wrong;
  - an exact-5 rounding boundary is rejected by the harness (house rules §4).
- **Mistakes:** a mistake clears only when answered right in a **later** session (§7.5).
- **Mastery:** watching or reading never raises mastery past "started"; only answers count (§7.5).

**Data, tests and builds:**
- **Event writes:** writes that belong together go in **one** `appendEvents` call, which is one transaction (lesson
  from Phase 1A).
- **Fixtures stay out of production:** test-only code and fixtures live behind
  `process.env.NEXT_PUBLIC_TEST_MODE === '1'`. `scripts/check-no-test-code.mjs` fails the release if `__centum`,
  `seedLearner` or `centum-fixture` appears in the production export.

## Review Focus

1. **Numeric answers typed the way students type them.** Expect these to be read correctly:
   - `3.2e-4`, `3.2E-4`, `3.2 × 10^-4`, `3.2x10^-4`, `3.2*10^-4`;
   - `3.2×10⁻⁴` (superscripts);
   - a leading `.5`;
   - a Unicode minus;
   - a trailing unit the student typed (`3.2 A`).
   
   Text that cannot be read, such as `3,2` or `abc`, gives "Couldn't read that number" and is not counted as an
   attempt. (Tasks 3 and 5)
2. **Leaving a level part-way** (reload, closing the tab, phone sleeping): answered questions are kept. Returning
   resumes the same questions at the next unanswered one, and the result is never lost. (Tasks 7 and 9)
3. **A template whose version changed after a learner's mistake was recorded:** the Mistakes notebook shows "This
   question was updated" and offers a fresh similar question instead of crashing or showing a wrong answer.
   (Tasks 6 and 10)
4. **Two tabs open (M4):** a write in tab A shows up in tab B. Tab B writing for a profile tab A deleted shows "This
   profile was removed in another tab" instead of an uncaught error. (Tasks 1 and 9)
5. **Long formulas or tables on a 320 px phone:** they scroll inside their own box and never push the page
   sideways. (Tasks 8 and 10)

---

### Task 1: Phase 1A carry-overs (M4, M5, M6) and the learning event types

**Files:**
- Modify:
  - `packages/progress-store/src/{types,dexie,memory,shared,backup,index}.ts`
- Create:
  - `packages/progress-store/src/broadcast.ts`
- Test:
  - `packages/progress-store/src/store.test.ts`
  - `packages/progress-store/src/backup.test.ts`

**Interfaces:**
- **Produces the widened event types:**
  - `EventType = 'learner_created' | 'learner_updated' | 'session_started' | 'session_abandoned' | 'attempt' |
    'level_result' | 'card_review' | 'xp' | 'mistake_tagged' | 'preference_set'`.
  - `EventPayloads` is a map from each type to its payload interface. These are exported, plus `TypedEvent<T>`.
- **Payload shapes:**
  - `session_started: { sessionId: string; levelId: string; chapterId: string; seed: string; questionIds: string[] }`
  - `session_abandoned: { sessionId: string }`
  - `attempt: { sessionId: string; levelId: string; chapterId: string; questionId: string; templateId: string | null;
    conceptId: string; kind: string; difficulty: 'easy' | 'medium' | 'complex'; response: unknown; result: { correct:
    boolean; score: number; maxScore: number; mistakeId?: string }; hintsUsed: number; ms: number }`
  - `level_result: { sessionId: string; levelId: string; chapterId: string; score: number; max: number; passed:
    boolean; stars: 0 | 1 | 2 | 3; questionIds: string[] }`
  - `card_review: { cardId: string; chapterId: string; grade: 'again' | 'hard' | 'good' | 'easy'; step: number; ease:
    number; interval: number; due: number }`
  - `xp: { amount: number; reason: 'answer' | 'first_try' | 'hint' | 'level_pass' | 'challenge_pass' | 'card' |
    'mistake_fixed' | 'daily_goal' }`
  - `mistake_tagged: { sessionId: string; questionId: string; tag: 'concept' | 'forgot-formula' | 'wrong-formula' |
    'sign' | 'calculation' | 'units' | 'misread' | 'careless' | 'time' }`
  
  The tags are the master prompt §7.5 list.
- **Ordering:** `eventsFor` returns events ordered by `(at, uid)` in **both** stores (M5).
- **Cross-tab updates:** `subscribe` listeners also fire when **another tab** writes to the same database, through a
  `BroadcastChannel` named `centum:<dbName>` (M4).
- **`Store.onReloadNeeded(fn: () => void): () => void`:** fires when Dexie gets a `versionchange` (a newer tab
  upgraded the schema). The store closes the database first.
- **Merge rule:** `mergeIn` replaces an existing learner record when the file's latest `learner_created` or
  `learner_updated` event for that learner has a later `at` than this device's latest (M6).

- [ ] **Step 1: Write the failing tests** (`describe.each` over dexie and memory unless noted):
  - `eventsFor orders by at then uid, whatever the insertion order`: append the event `at: 5`, then `at: 1`, then
    another `at: 5`. Expect the `at` values `[1, 5, 5]`, with the two `at: 5` events in `uid` order.
  - `a merged device and the source list the same events in the same order` (dump A, merge into B, compare
    `eventsFor` uid lists).
  - `mergeIn takes the incoming learner record when its latest update is newer`: B holds Asha in XI at t=10. A's
    file holds a `learner_updated` event to XII at t=20. After the merge, B's Asha is XII.
  - `mergeIn keeps this device's learner record when this device's update is newer`.
  - Dexie only: `a write in one store notifies another store on the same database`. Open two stores with the same
    `dbName`. Subscribe on B, create a learner on A, and expect B's listener to be called (await a tick; Node 22 has
    `BroadcastChannel`).
  - Dexie only: `a schema upgrade elsewhere asks for a reload`. Fire a `versionchange` by opening a version-2 `Dexie`
    with the same name, and expect `onReloadNeeded` to be called.
  - `backup.test.ts`: `a backup holding attempt, level_result, card_review, xp and mistake_tagged events exports,
    validates and restores`.
- [ ] **Step 2: Run** `pnpm test packages/progress-store`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `broadcast.ts` exports `createBroadcast(name: string): { post(): void; listen(fn: () => void): () => void;
    close(): void }`. It does nothing when `BroadcastChannel` is undefined.
  - Dexie: `db.on('versionchange', () => { db.close(); reloadNeeded.notify() })`.
  - The backup's event-type enum must match `EventType` exactly. Add a type-level test (`expectTypeOf`) that the two
    lists are equal.
- [ ] **Step 4: Run.** Expected: PASS. All the earlier tests are still green.
- [ ] **Step 5: Commit.** `feat(progress-store): learning event types, (at,uid) order, cross-tab updates, newer
  learner wins on merge`

### Task 2: `@centum/content-schema`, the chapter pack model

**Files:**
- Create:
  - `packages/content-schema/src/{types,schema,rules,rich,ids,index}.ts`
- Test:
  - `packages/content-schema/src/schema.test.ts`
  - `packages/content-schema/src/rich.test.ts`

**Interfaces** (adapted from CA `src/content/types.ts`):
- **Tags:**
  - `ExamTag`, `DepthTag` and `LearningStage`, as in Global Constraints.
  - `Difficulty = 'easy' | 'medium' | 'complex'`
- **Rich text:** `RichText = string`. It may contain:
  - `**bold**`;
  - inline maths `$…$`;
  - display maths `$$…$$`;
  - chemistry `$\ce{…}$`;
  - line breaks.
  
  `parseRich(text: string): RichSegment[]`, where `RichSegment = { t: 'text'; v: string } | { t: 'bold'; v: string } |
  { t: 'math'; tex: string; display: boolean } | { t: 'br' }`.
- **Figures:** `Figure = GraphFigure`.
  - `GraphFigure = { type: 'graph'; xLabel: string; yLabel: string; xUnit: string; yUnit: string; x: [number,
    number]; y: [number, number]; series: { label: string; points: [number, number][]; style: 'solid' | 'dashed' }[];
    ariaSummary: string; gridStep?: [number, number] }`
- **Common errors:** `CommonError<V> = { value: V; mistake: string; why: string; misconceptionId: string; key?: true }`
- **Questions:**
  - `QuestionKind = 'mcq' | 'ar' | 'numeric' | 'order' | 'long'`
  - `QuestionBase = { id: string; templateId: string | null; chapterId: string; conceptId: string; kind:
    QuestionKind; difficulty: Difficulty; learningStage: LearningStage; exams: ExamTag[]; marks: number; prompt:
    RichText; figure?: Figure; conventions: string[]; hints: string[]; working: { title: string; text: RichText }[];
    explanation: RichText }`
  - **MCQ:** `McqQuestion = QuestionBase & { kind: 'mcq'; options: { id: 'a' | 'b' | 'c' | 'd'; text: RichText }[];
    answer: 'a' | 'b' | 'c' | 'd'; errors: CommonError<'a' | 'b' | 'c' | 'd'>[] }`
  - **Assertion–reason:** `ArQuestion = QuestionBase & { kind: 'ar'; assertion: RichText; reason: RichText; answer:
    'A' | 'B' | 'C' | 'D'; errors: CommonError<'A' | 'B' | 'C' | 'D'>[] }`. `AR_OPTIONS` holds the four fixed option
    texts. They follow the CBSE 2026-27 sample paper key (`docs/research/cbse-physics.md` §5.3):
    - A: Both A and R are true, and R is the correct explanation of A.
    - B: Both A and R are true, but R is not the correct explanation of A.
    - C: A is true, but R is false.
    - D: Both A and R are false.
  - **Numeric:** `NumericQuestion = QuestionBase & { kind: 'numeric'; answer: number; exact?: number; display: string;
    unit: string; unitChoices?: string[]; sigFigs?: number; tolerance?: { rel?: number; abs?: number }; errors:
    CommonError<number>[] }`
  - **Order:** `OrderQuestion = QuestionBase & { kind: 'order'; items: { id: string; text: RichText }[]; answer:
    string[]; errors: CommonError<string>[] }`. `answer` is the item ids in the correct order. Each error's `value`
    is the id of an item commonly put out of place.
  - **Long:** `LongQuestion = QuestionBase & { kind: 'long'; model: { text: RichText; marks: number }[] }`.
    Self-marked against step marks.
  - `Question` is the union of the five.
- **Responses:** `Response = { kind: 'mcq'; option } | { kind: 'ar'; option } | { kind: 'numeric'; text: string;
  unit?: string } | { kind: 'order'; ids: string[] } | { kind: 'long'; ticked: number[] } | { kind: 'timeout' } |
  { kind: 'skip' }`
- **Mark result:** `MarkResult = { correct: boolean; score: number; maxScore: number; unreadable?: true; feedback?: {
  mistake: string; why: string; misconceptionId: string } }`
- **Concepts:** `Concept = { id: string; title: string; oneLiner: string; buildsOn: string[]; exams: ExamTag[]; depth:
  DepthTag; ncertSection: string | 'none'; misconceptions: { id: string; text: string }[] }`
- **Lesson blocks:** `LessonBlock = { type: 'text'; md: RichText } | { type: 'example'; title: string; md: RichText }
  | { type: 'steps'; title: string; steps: { title: string; md: RichText }[] } | { type: 'table'; caption?: string;
  head: string[]; rows: string[][] } | { type: 'figure'; figure: Figure } | { type: 'check'; question: Question } |
  { type: 'why'; md: RichText } | { type: 'exam'; md: RichText }`
- **Cards:** `Card = { id: string; conceptId: string; kind: 'formula' | 'law' | 'definition' | 'rule' | 'exception' |
  'mnemonic'; front: RichText; back: RichText; example: RichText; usualMistake: RichText }`
- **Levels:**
  - `LevelKind = 'lesson' | 'cards' | 'recognition' | 'easy' | 'guided' | 'medium' | 'complex' | 'board' |
    'entrance' | 'mixed' | 'challenge' | 'lookback' | 'checkpoint'`
  - `LevelSpec = { id: string; kind: LevelKind; title: string; count: number; passMark: number; source: {
    templateIds?: string[]; difficulty?: Difficulty[]; kinds?: QuestionKind[]; conceptIds?: string[];
    handwrittenIds?: string[]; stages?: LearningStage[] }; hintsOpen?: boolean; timerSeconds?: number }`
- **Chapter pack:** `ChapterPack = { chapter: { id: string; subject: SubjectId; classLevel: ClassLevel; number:
  number; title: string; summary: string; unitTitle: string; exams: ExamTag[] }; concepts: Concept[]; lessons: {
  conceptId: string; blocks: LessonBlock[] }[]; cards: Card[]; handwritten: Question[]; ladder: LevelSpec[];
  glossary: { term: string; definition: RichText }[] }`
- **Pack rules:**
  - `PACK_RULES = { minConcepts: 5, maxConcepts: 12, minCards: 15, minBlocks: 3, maxBlocks: 6 }` (master prompt §5.2,
    §6.2, §7.2).
  - `validatePack(pack: unknown, rules?: PackRules): { ok: true; pack: ChapterPack } | { ok: false; errors: string[]
    }`
- **Id helpers** in `ids.ts`:
  - `levelId(chapterId, n)` returns `phy12-03.L03`;
  - `genId(templateId, version, seed)`;
  - `parseGenId(id)` returns `{ templateId, version, seed } | null`;
  - `isChapterId(id)` uses `/^(phy|che|mat|bio)(11|12)-\d{2}$/`.

- [ ] **Step 1: Write the failing tests.**
  - `parseRich splits bold, inline maths, display maths and line breaks in order`:
    `'**Ohm** $V = IR$\n$$P = VI$$'` gives `[bold Ohm, text ' ', math V = IR inline, br, math P = VI display]`.
  - `parseRich keeps a literal dollar written as \$ as text`.
  - `parseRich treats an unclosed $ as text`.
  - `validatePack accepts a minimal valid pack built in the test` (helper `makePack(overrides)` with 5 concepts, 15
    cards, 3 blocks per concept, and a ladder of lesson, cards and recognition).
  - Each of these is rejected, and the error names the rule:
    - 4 concepts;
    - 13 concepts;
    - 14 cards;
    - a lesson with 2 blocks;
    - a lesson with 7 blocks;
    - a concept with no lesson;
    - a card or hand-written question pointing to an unknown concept;
    - `buildsOn` pointing to an unknown concept in the same chapter (another chapter's key `phy11-03:vectors` is
      allowed);
    - duplicate ids;
    - `ladder[0]` not `lesson` or `ladder[1]` not `cards`;
    - a level id not matching its position;
    - `passMark` of 0 or above 1;
    - a hand-written id not matching `hw:<chapterId>:\d{2}`;
    - an MCQ with 3 options;
    - an `order` question whose answer is not a permutation of its item ids;
    - a `long` question whose step marks do not sum to `marks`.
  - `validatePack with relaxed rules accepts a 2-concept fixture`: `validatePack(p, { ...PACK_RULES, minConcepts: 2,
    minCards: 3 })`.
- [ ] **Step 2: Run** `pnpm test packages/content-schema`. Expected: FAIL.
- [ ] **Step 3: Implement.** Use Zod 4 `strictObject` throughout, and put the cross-field rules in `rules.ts`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(content-schema): chapter pack model with exam/depth tags, rich text, science
  question kinds (ported from CA_Foundation@<sha>)`

### Task 3: `@centum/generators` (rng, template API, harness) and `parseNumber` in `@centum/units`

**Files:**
- Create:
  - `packages/units/src/parse.ts`
  - `packages/generators/src/{rng,api,errors,harness,config,index}.ts`
- Test:
  - `packages/units/src/parse.test.ts`
  - `packages/generators/src/rng.test.ts`
  - `packages/generators/src/harness.test.ts`

**Interfaces:**
- `parseNumber(text: string): { value: number; digits: number; unitText: string } | null`, in `@centum/units`.
  - `digits` is the number of significant figures the student wrote, from `countSigFigs`.
  - `unitText` is any trailing text after the number, trimmed.
  - Task 5's marking and this task's harness both use it.
- **RNG:** `makeRng(seed: string): Rng`, a port of CA's mulberry32 seeded by 32-bit FNV-1a. `Rng = { next(): number;
  int(min, max): number; step(min, max, step): number; pick<T>(xs: T[]): T; shuffle<T>(xs: T[]): T[]; bool(p?):
  boolean }`
- **Templates:** `Template<Q extends Question = Question> = { id: string; chapterId: string; conceptId: string; kind:
  Q['kind']; difficulty: Difficulty; learningStage: LearningStage; exams: ExamTag[]; version: number; marks: number;
  generate(rng: Rng, ctx: { seed: number; attempt: number }): Omit<Q, StaticKeys> | null; verify(q: Q): boolean }`
- **Building:**
  - `buildQuestion(t: Template, seed: number, maxAttempts = 20): { question: Question; rejected: number }`. Attempt n
    uses `makeRng(`${t.id}:${t.version}:${seed}:${n}`)`. It throws `SeedRejectedError` when every attempt is
    rejected.
  - `mcqFromErrors(rng, correct: string, errors: CommonError<string>[]): { options; answer; errors }`, ported from
    CA.
- **Harness:** `runHarness(templates: Template[], opts?: Partial<HarnessOptions>): { issues: HarnessIssue[];
  rejectRate: Record<string, number> }`
  - `HarnessOptions = { seeds: 300; maxRejectRate: 0.25; denylist: string[]; minOptionGap: 0.03;
    answerPositionShare: [0.1, 0.4] }`
  - `HarnessIssue = { templateId: string; seed: number; rule: string; detail: string }`

- [ ] **Step 1: Write the failing tests.** Each test uses a tiny template defined in the test.
  - `parse.test.ts` (Review Focus 1):
    - Each of these reads as 0.00032: `'3.2e-4'`, `'3.2E-4'`, `'3.2 × 10^-4'`, `'3.2x10^-4'`, `'3.2*10^-4'`,
      `'3.2×10⁻⁴'`, `'3.2 × 10^(−4)'`.
    - `'.5'` is 0.5.
    - `'−2.5'` (Unicode minus) is −2.5.
    - `'3.2 A'` gives value 3.2 and unitText `'A'`.
    - `'1,200'` is 1200.
    - `'3,2'`, `'abc'`, `''` and `'1.2.3'` are null.
    - `'6.0'` has digits 2.
  - `makeRng is deterministic: the same seed string gives the same first 5 numbers; a different string differs`.
  - `buildQuestion gives the same question for the same seed and the id gen:<id>:<version>:<seed>`.
  - `a template whose verify disagrees is reported as rule verify`.
  - These rules from CA each fire on a template built to break them:
    - `stable-id`;
    - `text:leak` (`undefined`, `NaN`);
    - `text:placeholder` (`{{`);
    - `text:double-space`;
    - `text:pronoun` (`he`, `she`, `his`, `her`);
    - `text:denylist`;
    - `hints` (0 or 4 hints);
    - `working` (none);
    - `options-distinct`;
    - `answer-present`;
    - `key-mistake-shown` (no option carries the `key: true` error);
    - `reject-rate` (above 0.25).
  - New rules, each firing on a template built to break it:
    - `option-gap`: two numeric MCQ options within 3% of each other;
    - `option-equivalent`: `0.5` and `1/2` both shown;
    - `answer-position`: over 300 seeds, the answer sits in the same position more than 40% of the time;
    - `rounding-boundary`: a numeric question with `sigFigs: 3` and `exact: 2.745`;
    - `unit-missing`: a numeric question with an empty `unit` whose `display` has no unit and that is not marked
      dimensionless with `unit: '1'`;
    - `misconception-missing`: an error without a `misconceptionId`;
    - `figure-aria`: a figure with an empty `ariaSummary`.
  - `a well-made template passes with no issues` (a v = d/t numeric template and an MCQ built with `mcqFromErrors`).
- [ ] **Step 2: Run** `pnpm test packages/generators`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Port CA's rules.
  - `answer-position` collects answer indexes over every seed and checks each position's share is inside
    `answerPositionShare`.
  - `option-gap` and `option-equivalent` parse option text with `parseNumber`. Treat `a/b` fractions as numbers for
    the equivalence check.
  - `rounding-boundary` uses `isRoundingBoundary` from `@centum/units`.
  - Write `parseNumber` fresh, for scientific notation and trailing units. Superscript digits map to normal digits,
    and `⁻` maps to `-`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(generators): seeded templates and harness with option-gap, answer-position and
  rounding-boundary rules (ported from CA_Foundation@<sha>)`

### Task 4: `content/`: registry, demo fixture and content scripts

**Files:**
- Create:
  - `content/package.json` (`@centum/content`)
  - `content/src/registry.ts`
  - `content/src/fixtures/demo/{pack,templates}.ts`
  - `content/src/fixtures/index.ts`
  - `content/src/content.test.ts`
  - `scripts/content-check.ts`
  - `scripts/content-report.ts`
  - `scripts/content-hash.ts`
  - `content/content-hash.json`
- Modify:
  - root `package.json` scripts: `content:check`, `content:report`, `content:hash`, all run through `tsx`; `check`
    gains `content:check`
  - `pnpm-workspace.yaml` (adds `content`)

**Interfaces:**
- **Registry:** `ChapterEntry = { id: string; subject: SubjectId; classLevel: ClassLevel; number: number; title:
  string; load(): Promise<{ pack: ChapterPack; templates: Template[] }> }`
  - `CHAPTERS: ChapterEntry[]` is **empty** in this plan.
  - `FIXTURE_CHAPTERS: ChapterEntry[]` lives in `fixtures/index.ts`, which is imported only from test-mode code.
  - `allChapters(testMode: boolean): ChapterEntry[]`
- **Demo chapter:** id `phy12-99`, title `Demo chapter (test only)`.
  - It contains the marker string `centum-fixture`.
  - **Two concepts:** speed (v = d/t) and the average of two speeds. Both are correct physics.
  - **3 cards.**
  - **1 lesson** per concept, 3 blocks each, including a `figure` block with a distance–time graph.
  - **Hand-written questions:** one `ar`, one `order` and one `long`.
  - **Templates:** `phy12-99.speed-numeric` (numeric with unit `m/s`, sigFigs 2) and `phy12-99.speed-mcq` (MCQ built
    with `mcqFromErrors`).
  - **Ladder:** lesson (L01), cards (L02), recognition (L03: 4 questions, pass 0.75), easy (L04: 4, pass 0.7), and
    challenge (L05: 3, pass 0.6, `timerSeconds` 20).
- **Scripts:**
  - `content:check` validates every pack in `CHAPTERS` and `FIXTURE_CHAPTERS` (fixtures with relaxed rules) and runs
    the harness on every template.
  - `content:report <chapterId…>` writes `docs/reports/<chapterId>.md`, which is gitignored. For seeds 1–3 of each
    template it shows the prompt, the options with ✓, every wrong option's mistake and why, the hints and the working.
  - `content:hash` writes `content/content-hash.json` with `{ "<templateId>@<version>": sha256 of seeds 1..50 }`.

- [ ] **Step 1: Write the failing tests** in `content.test.ts`:
  - `the production registry is empty in Phase 1B`: `CHAPTERS` has length 0;
  - `every fixture pack validates with relaxed rules`;
  - `every fixture template passes the harness at 300 seeds`;
  - `released templates still match their pinned hash`: recompute and compare with `content-hash.json`. A changed
    hash without a version bump fails with "content changed for <id>; bump version and run content:hash";
  - `ladder template ids and hand-written ids resolve`.
- [ ] **Step 2: Run** `pnpm test content`. Expected: FAIL.
- [ ] **Step 3: Implement.** Port CA's scripts (`content-hash.ts`, `content-report.ts`). Add
  `docs/reports/` to `.gitignore`. Then run `pnpm content:hash` to create the pins.
- [ ] **Step 4: Run** `pnpm test content && pnpm content:check`. Expected: PASS, and `content:check` prints
  `0 issues`.
- [ ] **Step 5: Commit.** `feat(content): chapter registry, test-only demo chapter, content check/report/hash
  scripts`

### Task 5: `@centum/play` (part 1): marking

**Files:**
- Create:
  - `packages/play/src/{marking,config,index}.ts`
- Test:
  - `packages/play/src/marking.test.ts`

**Interfaces:**
- **Consumes:** `parseNumber` from `@centum/units` (Task 3).
- **Tolerance:** `toleranceFor(q: NumericQuestion): number` gives `max(rel·|answer|, abs, 1 in the last digit of
  q.display)`. `rel` defaults to 0.01.
- **Marking:** `mark(q: Question, r: Response): MarkResult`, plus the per-kind functions `markMcq`, `markAr`,
  `markNumeric`, `markOrder` and `markLong`.
- **Config:** `PLAY_CONFIG = { longPassFraction: 0.6, timerByKind: { mcq: 45, ar: 45, numeric: 90, order: 90, long:
  null } }`

- [ ] **Step 1: Write the failing tests.**
  - `toleranceFor`:
    - a `display` of `'2.5'` with answer 2.5 gives 0.1 (one in the last digit beats 1%);
    - a `display` of `'250'` with answer 250 gives 2.5 (1% beats one in the last digit).
  - `markNumeric`:
    - correct within the default tolerance;
    - wrong outside it, with feedback from the error whose value is within tolerance of the input;
    - text that cannot be read gives `{ correct: false, score: 0, unreadable: true }` and no feedback;
    - when `unitChoices` is set, a correct value with the wrong unit is wrong, with the mistake "Wrong unit";
    - when `sigFigs` is set, a correct value written to 4 significant figures where 2 are asked is still correct
      (the house rules accept it), but the result notes it (`feedback.mistake` "Round to 2 significant figures" with
      `correct: true`).
  - `markMcq` and `markAr`: correct or wrong, and a wrong answer carries the matching error's `mistake`, `why` and
    `misconceptionId`.
  - `markOrder`:
    - the exact order is correct;
    - any other order is wrong, and the feedback names the first item out of place (from `errors` when it is listed
      there, otherwise "Step N is out of order");
    - score is all or nothing.
  - `markLong`: `score` is the sum of the ticked step marks; it is correct when the score is at least
    `0.6 × maxScore`.
  - `mark` with a timeout or a skip gives a score of 0 and is not correct; a response of the wrong kind gives a score
    of 0.
- [ ] **Step 2: Run** `pnpm test packages/play`. Expected: FAIL.
- [ ] **Step 3: Implement.** Port CA's `marking.ts` structure, with `markNumeric` using `parseNumber` and
  `toleranceFor`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(play): marking for mcq/ar/numeric/order/long with house-rule tolerance`

### Task 6: `@centum/learning` (part 1): spaced repetition, mastery, XP, streak, progress and mistakes

**Files:**
- Create:
  - `packages/learning/src/{config,srs,mastery,xp,streak,progress,mistakes,index}.ts`
- Test: one `*.test.ts` per module.

**Interfaces:**
- **`LEARNING_CONFIG`** (CA's values unless the master prompt says otherwise):
  - `mastery: { gain: { easy: 8, medium: 12, complex: 16 }, hintFactors: [1, 0.75, 0.5, 0], wrongPenalty: 10,
    decayGraceDays: 14, decayPerDay: 1, decayFloorRatio: 0.6, labels: { learning: 40, familiar: 70, proficient: 90
    }, weak: { minAttempts: 3, below: 55 } }`
  - `srs: { ladder: [1, 3, 7, 14, 30, 60], initialEase: 2.3, minEase: 1.4, maxEase: 2.8, easeUp: 0.12, easyFactor:
    1.5, easeDown: 0.22, lapseStepBack: 2, newPerSession: 10 }`. These are QuantMaster's numbers, as the master
    prompt §7.5 asks.
  - `xp: { answer: 10, firstTry: 5, hint: -2, levelPass: 50, challengePass: 80, card: 2, mistakeFixed: 14 }`
  - `streak: { qualifyingXp: 10, startingFreezes: 1, maxFreezes: 2, freezeEveryDays: 7, repairMinLength: 3,
    repairWindowDays: 3, repairQuestions: 15 }`
  - `ranks: [['Aspirant', 0], ['Scholar', 500], ['Achiever', 1500], ['Topper', 3500], ['Ranker', 7000],
    ['Centurion', 12000]]`
- **Spaced repetition:** `nextReview(prev: CardState | undefined, grade: 'again' | 'hard' | 'good' | 'easy', now:
  number): CardState`, where `CardState = { step: number; ease: number; interval: number; due: number; lapses:
  number }`.
  - Success moves `step` up by 1; `again` resets `step` to 0 and makes the card due now; `hard` keeps the ease
    factor out.
  - `interval = max(1, round(ladder[step] × (hard ? 1 : ease / 2.3)))` days.
  - `dueCards(states, cardIds, now, limit)` returns new cards in pack order (at most 10), then due cards, earliest
    first.
- **Mastery:**
  - `applyAttempt(m: number, a: { credit: number; difficulty: Difficulty; hintsUsed: number }): number` uses CA's
    formula exactly: `clamp(0, 100, m + gain × hintFactor × (1 − m/200) × credit − 10 × (1 − credit))`.
  - `decay(m, days)`
  - `masteryLabel(value, attempts): 'Not started' | 'Learning' | 'Familiar' | 'Proficient' | 'Mastered'`
  - `fading(lastAt, now): boolean`
- **XP:** `xpForAttempt(correct: boolean, hintsUsed: number, firstTry: boolean): number`
- **Streak:** `deriveStreak(xpByDay: Map<string, number>, today: string): { length: number; freezes: number; state:
  'active' | 'at-risk' | 'broken' | 'repairable' }`
- **Progress:** `deriveProgress(events: StoredEvent[], now: number, opts?: { chapterPrefix?: string; tz?: string }):
  Progress`
  - `Progress = { xpTotal; xpToday; xpByDay: [day: string, xp: number][]; streak; levels: Record<levelId, {
    bestScore; max; stars; passed; attempts; lastAt }>; concepts: Record<conceptKey, { value; raw; attempts; lastAt;
    fading }>; cards: Record<cardId, CardState>; openSession: { sessionId; levelId; questionIds; answered: number } |
    null; mistakes: Mistake[]; mistakesCorrected: number }`
  - The function is pure and folds events in `(at, uid)` order.
  - `chapterPrefix` limits everything except XP and streak, for example to `'phy12-'`.
  - `chapterPrefixFor(learner: { subject: SubjectId; classLevel: ClassLevel }): string` maps to `phy`, `che`,
    `mat` or `bio` followed by `11-` or `12-`. For example, `{ physics, XII }` gives `'phy12-'`. Add a test for it.
  - `dayKey(ts, tz)` uses `en-CA`.
- **Mistakes:** `Mistake = { questionId; chapterId; conceptId; firstAt; lastAt; sessionId; response; feedback?; tag?;
  open: boolean }`. A mistake opens on a wrong attempt and closes on a correct attempt **in a different session**.

- [ ] **Step 1: Write the failing tests.**
  - `srs`:
    - new + good gives interval 1;
    - good repeatedly gives 1, 3, 7, 14, 30, 60, then stays at 60;
    - `again` makes the card due now with step 0;
    - a lapse at step 4 steps back to 2;
    - `hard` uses ease 1;
    - ease stays inside [1.4, 2.8].
  - `mastery`:
    - `applyAttempt(0, { credit: 1, difficulty: 'medium', hintsUsed: 0 })` is 12;
    - from 50, a wrong answer gives 40;
    - two hints use factor 0.5;
    - `decay(80, 30)` is 64 (80 − 16);
    - `decay(80, 200)` is 48 (the floor is 0.6 × 80);
    - the labels change at 40, 70 and 90;
    - 0 attempts gives 'Not started'.
  - `progress`:
    - XP from `xp` events sums `xpTotal` and `xpToday` by local day;
    - level best score, stars and passed come from `level_result`;
    - concept mastery comes from attempts **only**: a `session_started` for a lesson does not count;
    - `openSession` is set when a `session_started` has no `level_result` or `session_abandoned`, and `answered`
      counts its attempts;
    - `chapterPrefix 'phy12-'` excludes `phy11-` attempts but not their XP.
  - `mistakes`:
    - a wrong answer then a right answer in the **same** session leaves the mistake open;
    - a right answer in a later session closes it and increments `mistakesCorrected`;
    - `mistake_tagged` sets the tag.
  - `streak`, with the CA config:
    - three days of 10 XP or more gives length 3;
    - a missed day with a freeze stays active;
    - a 3-day streak broken within 3 days is `repairable`.
- [ ] **Step 2: Run** `pnpm test packages/learning`. Expected: FAIL.
- [ ] **Step 3: Implement**, porting CA's `progress.ts`, `mastery.ts`, `mistakes.ts`, `xp.ts` and streak, and
  QuantMaster's `spacedRepetition.js` maths.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(learning): srs, mastery, xp, streak, progress derivation and mistakes (ported from
  CA_Foundation@<sha>, srs from cl_quantmaster@<sha>)`

### Task 7: `@centum/learning` (part 2) and `@centum/play` (part 2): ladder, session, events and recommender

**Files:**
- Create:
  - `packages/learning/src/{ladder,recommend}.ts`
  - `packages/play/src/{session,events,cards}.ts`
- Test:
  - `packages/learning/src/ladder.test.ts`
  - `packages/learning/src/recommend.test.ts`
  - `packages/play/src/session.test.ts`
  - `packages/play/src/cards.test.ts`

**Interfaces:**
- **Ladder** (port of CA `ladder.ts`):
  - `planSession(pack: ChapterPack, templates: Template[], level: LevelSpec, learnerId: string, attemptNo: number):
    SessionPlan`
    - `SessionPlan = { sessionId; levelId; chapterId; levelKind; seed; questions: Question[]; hintsOpen: boolean;
      timerSeconds?: number; passMark: number }`
    - `sessionId = seed = `${learnerId}:${levelId}:${attemptNo}``
  - `rebuildQuestions(pack, templates, ids: string[]): { questions: Question[]; missing: string[]; changed: string[]
    }`. `changed` lists generated ids whose template version differs.
  - `isUnlocked(ladder, levelId, levels: Progress['levels'], unlockAll: boolean): boolean`. The first two levels are
    always open; every other level needs the one before it passed.
  - `starsFor(score, max, passMark): 0 | 1 | 2 | 3`: 3 at 100%, 2 at 85% or more, 1 at pass, 0 below pass.
- **Session** (port of CA `session.ts`):
  - `createSession(plan, timerEnabled, now, resumeAttempts?)`
  - `reduce(state, action)`, with actions `answer | hint | next | timeout | pause | resume | tick | try_similar |
    stop`
  - `summary(state): { score; max; passed; stars }`
  - Timers apply only to `challenge` levels (`PLAY_CONFIG.timerByKind`, overridden by `plan.timerSeconds`). The clock
    pauses on `pause` (the tab is hidden).
  - An `answer` whose `MarkResult.unreadable` is true leaves the question unanswered and counts nothing.
- **Events** (`events.ts`):
  - `eventsForStart(plan, learnerId, now): NewEvent[]` gives `session_started`.
  - `eventsForAttempt(state, learnerId, index, { fixesMistake }): NewEvent[]` gives `attempt`, `xp` (when the amount
    is above 0), and `xp mistake_fixed` (14) when the answer fixes a mistake.
  - `eventsForCompletion(state, learnerId, alreadyPassed): NewEvent[]` gives `level_result`, plus `xp level_pass`
    (50) or `challenge_pass` (80) on the first pass.
  - `eventsForReading(levelId, chapterId, learnerId, now, alreadyPassed)` covers lesson and cards levels:
    `level_result` at 1/1 with 3 stars, plus 50 XP on the first pass.
  - `eventsForCardReview(cardId, chapterId, grade, state, learnerId, now)` gives `card_review` and `xp card` (2).
- **Cards run:** `startCardsRun(cards, states, now)`, `flip`, and `grade`. Grading `again` puts the card back at the
  end of the queue.
- **Recommender:** `recommendNext(input: { progress: Progress; chapters: { id; ladder: LevelSpec[] }[]; unlockAll:
  boolean }): NextStep`
  - `NextStep = { kind: 'resume' | 'mistakes' | 'cards' | 'level' | 'done' | 'none'; label: string; why: string;
    href: string }`
  - Priority:
    1. an open session;
    2. 3 or more open mistakes;
    3. 5 or more due cards;
    4. the first unlocked, unpassed level of the first chapter;
    5. `done` (every level passed);
    6. `none` (no chapters).
  - `why` is always set (master prompt §7.1).

- [ ] **Step 1: Write the failing tests**, against the demo fixture from Task 4.
  - `planSession is deterministic for the same learner, level and attempt, and differs for attempt 2`.
  - `planSession puts hand-written questions first, then generated ones round-robin across matching templates`.
  - `rebuildQuestions reports a bumped template version under changed`.
  - `isUnlocked`:
    - L01 and L02 are open;
    - L03 is locked until L02 has passed;
    - `unlockAll` opens everything.
  - `starsFor(10, 10, 0.7)` is 3, `(9, 10, 0.7)` is 2, `(7, 10, 0.7)` is 1 and `(6, 10, 0.7)` is 0.
  - `session`:
    - answering every question then calling `summary` gives the right score and stars;
    - `hint` increases `hintsUsed` (it stays 0 when `hintsOpen`);
    - on a challenge level a `tick` past the timer gives a timeout attempt;
    - `pause` stops the clock and `resume` restarts it;
    - an unreadable numeric answer leaves the question unanswered;
    - a resumed session (`resumeAttempts` = 2 attempts) starts at question index 2.
  - `events`:
    - `eventsForAttempt` and `eventsForCompletion` give exactly the event types and XP amounts above;
    - a second pass of a level gives no `level_pass` XP.
  - `recommendNext`:
    - each priority beats the ones below it;
    - `why` is never empty;
    - no chapters gives `none`.
  - `cards`: `again` requeues the card at the end; the run ends when every card is graded `good` or `easy` at least
    once.
- [ ] **Step 2: Run** `pnpm test packages/learning packages/play`. Expected: FAIL.
- [ ] **Step 3: Implement**, porting CA `ladder.ts`, `session.ts`, `completion.ts`, `cards.ts` and `recommend.ts`
  with the changes listed above.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(learning,play): session planning, level session reducer, attempt/completion events,
  recommender`

### Task 8: Web rendering of rich text (KaTeX, mhchem) and graph figures

**Files:**
- Create:
  - `apps/web/src/ui/rich/{RichText,Math,GraphFigure}.tsx`
- Modify:
  - `apps/web/src/app/globals.css`: `@import 'katex/dist/katex.min.css'`, plus `.math-display { overflow-x: auto }`
- Test:
  - `apps/web/src/ui/rich/RichText.test.tsx`
  - `apps/web/src/ui/rich/GraphFigure.test.tsx`

**Interfaces:**
- `RichText({ text: RichText; as?: 'p' | 'span' | 'div' })` renders `parseRich` segments.
  - Maths goes through `katex.renderToString(tex, { throwOnError: false, output: 'htmlAndMathml', displayMode })`, so
    screen readers get MathML.
  - `import 'katex/contrib/mhchem'` once, in `Math.tsx`.
- `GraphFigure({ figure: GraphFigure })` draws an SVG on the tokens:
  - axes with their labels and units;
  - grid lines;
  - series drawn solid or dashed;
  - `role="img"` and `aria-label={figure.ariaSummary}`.
  
  It has no interaction yet.

- [ ] **Step 1: Write the failing tests.**
  - `RichText renders $V = IR$ as KaTeX with MathML inside`: the container has `.katex` and a `math` element.
  - `RichText renders **bold** as strong and keeps plain text`.
  - `RichText renders $\ce{H2O}$ through mhchem`: the output contains `H` and a subscript `2`.
  - `RichText shows malformed TeX as visible text instead of throwing`.
  - `display maths sits in a .math-display box`, so it can scroll instead of widening the page.
  - `GraphFigure`:
    - draws one path per series;
    - uses its `ariaSummary` as the accessible name;
    - puts the axis labels with their units in the text;
    - draws a dashed series with `stroke-dasharray`.
- [ ] **Step 2: Run** `pnpm test apps/web/src/ui/rich`. Expected: FAIL.
- [ ] **Step 3: Implement.** Add `katex` to `@centum/web` dependencies. The KaTeX fonts come in through its CSS, and
  Next bundles them under the base path.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(web): KaTeX rich text with mhchem and MathML, SVG graph figures`

### Task 9: Level player, test bridge and test-mode build

**Files:**
- Create:
  - `apps/web/src/content/chapters.ts`, giving `useChapters()` and `loadChapter(id)`; it calls `allChapters(isTestMode())`
  - `apps/web/src/test/{testMode.ts,TestBridge.tsx,seed.ts}`
  - `apps/web/src/ui/play/{PlayScreen,LessonRun,CardsRun,QuestionRun,QuestionView,AnswerInput,HintPanel,Feedback,LevelResult,Countdown}.tsx`
  - `apps/web/src/app/(app)/play/page.tsx`, the route `/play/?level=<levelId>`
  - `scripts/check-no-test-code.mjs`
- Modify:
  - `apps/web/src/state/StoreProvider.tsx`: it exposes `progress` (`deriveProgress` for the active learner, with
    `chapterPrefix` from the learner's subject and class), shows a "reload to update" banner on `onReloadNeeded`, and
    catches `UnknownLearnerError` on writes, showing "This profile was removed in another tab"
  - root `package.json`:
    - `build:pages:test` builds with `NEXT_PUBLIC_TEST_MODE=1` into `apps/web/out-test`;
    - `test:e2e:pages` serves `apps/web/out-test`;
    - `release:check` runs `check`, `build:pages:test`, `test:e2e:pages`, `build:pages`, then `node
      scripts/check-no-test-code.mjs apps/web/out`.
  - `playwright.pages.config.ts`, which serves `apps/web/out-test`
  - `scripts/flatten-segment-files.mjs`, so it runs on both output folders
- Test:
  - `apps/web/src/ui/play/QuestionRun.test.tsx`
  - `tests/e2e-pages/play.spec.ts`
  - `scripts/check-no-test-code.test.ts`

**Interfaces:**
- **Test bridge:** `window.__centum = { seedLearner(fixture?: { nickname?; classLevel?; events?: NewEvent[] }):
  Promise<string> }`, mounted only when `isTestMode()`.
- **Level player screens:**
  - **`PlayScreen`** reads `?level=`, loads the chapter, then either resumes the open session (same question ids,
    from `session_started` plus attempts) or plans a new one, and runs it.
  - **`LessonRun`** shows the concept lessons one block at a time; a `check` block marks its question. On Finish it
    calls `eventsForReading`.
  - **`CardsRun`** shows front then back, with the grade buttons Again, Hard, Good and Easy.
  - **`QuestionRun`** renders through `QuestionView`:
    - chips for exams, difficulty and marks;
    - the prompt with `RichText` and the figure;
    - the conventions;
    - `AnswerInput` for each kind: option buttons (MCQ); the four fixed assertion–reason options; a number field
      with a unit picker when `unitChoices` is set (numeric); up/down reorder buttons with tap-then-tap (order); and
      tick boxes against the model answer, shown after Reveal (long);
    - `HintPanel`, where each hint costs XP;
    - `Feedback`: the verdict with ✓ or ✕ glyph and text, the named mistake and its why, the working steps, and "Try
      a similar question" for generated questions (a fresh seed, never scored).
  - **`Countdown`** runs on challenge levels and pauses on `visibilitychange`.
  - **`LevelResult`** shows score, stars, XP and the Next-level button.
- **Writes:** each attempt's events go in one `appendEvents` call when the answer is submitted. The completion events
  go in one call at the end.

- [ ] **Step 1: Write the failing tests.**
  - `QuestionRun.test.tsx`, with the memory store and the demo fixture:
    - `a wrong MCQ answer shows the named mistake and why, and writes attempt events once`;
    - `an unreadable numeric answer shows "Couldn't read that number" and writes nothing`;
    - `Try a similar question shows a different question with the same template and writes no attempt`;
    - `answering after the profile was deleted elsewhere shows "This profile was removed in another tab" and does not
      throw` (Review Focus 4).
  - `play.spec.ts`, on phone and laptop, on the test build (seed the learner through `window.__centum`):
    - `the lesson level completes and unlocks cards`;
    - `a recognition level can be played to the result screen, with stars and XP shown`;
    - `reloading mid-level resumes at the next unanswered question with the same questions`;
    - `the challenge countdown pauses while the tab is hidden` (emulate `visibilitychange`);
    - `a long formula scrolls inside its box at 320px`: `scrollWidth <= 320` on a question with display maths;
    - `KaTeX fonts load under the base path`: the zero-failed-requests collector passes on `/play/`.
  - `check-no-test-code.test.ts`:
    - it fails on a folder containing `__centum`;
    - it passes on a clean folder.
- [ ] **Step 2: Run** the unit tests, then `pnpm build:pages:test && pnpm test:e2e:pages`. Expected: FAIL.
- [ ] **Step 3: Implement** the files above. Port CA's play UI structure, but use Centum's tokens and the mockup's
  question screen (`docs/design/mockup.html`, frame 4).
  - For the second export folder, read `node_modules/next/dist/docs/` (`distDir` and `output`). If Next cannot export
    to another folder, copy `out` to `out-test` after the test build, and record that as a ruling.
- [ ] **Step 4: Run** `pnpm release:check`. Expected: everything passes, and `check-no-test-code` passes on the
  production `out/`.
- [ ] **Step 5: Commit.** `feat(web): level player (lesson, cards, questions, feedback, result), test bridge,
  test-mode build and leak guard`

### Task 10: Learn, chapter, Mistakes and Home wiring, then deploy

**Files:**
- Create:
  - `apps/web/src/ui/learn/{LearnPage,ChapterPage,LadderView,ConceptRings}.tsx`
  - `apps/web/src/app/(app)/learn/chapter/page.tsx`, the route `/learn/chapter/?id=<chapterId>`
  - `apps/web/src/ui/mistakes/{MistakesPage,MistakeItem}.tsx`
  - `apps/web/src/app/(app)/practice/mistakes/page.tsx`
- Modify:
  - `apps/web/src/app/(app)/learn/page.tsx`
  - `apps/web/src/app/(app)/practice/page.tsx`: links to Mistakes and a card review; nothing else
  - `apps/web/src/ui/home/HomePage.tsx`:
    - the Continue card from `recommendNext`, showing its `why`;
    - the daily-goal ring from `xpToday`;
    - the streak in the top bar
  - `apps/web/src/ui/shell/AppShell.tsx`
- Test:
  - `apps/web/src/ui/learn/LearnPage.test.tsx`
  - `apps/web/src/ui/mistakes/MistakesPage.test.tsx`
  - `tests/e2e-pages/learn.spec.ts`

**Behaviour:**
- **Learn with no chapters** (production now) keeps the honest "coming soon" panel. With chapters, it lists them by
  class, each with a Full-Marks ring (topic mastery), and links to the chapter page.
- **The chapter page** shows:
  - a header in the subject hue, with exam chips;
  - concept rings;
  - the ladder: done, open or locked, stars, and pass marks;
  - links only to things that exist.
- **The Mistakes page** shows each open mistake with:
  - the student's answer, the right answer and the why;
  - "What went wrong?" tag chips;
  - "Try a similar question" (a fresh seed from the same template);
  - "This question was updated" when the template version changed.
  
  Corrected mistakes are counted.

- [ ] **Step 1: Write the failing tests.**
  - `LearnPage with no chapters shows coming soon and no links`.
  - `LearnPage in test mode lists the demo chapter with its ring`.
  - `MistakesPage`:
    - lists an open mistake with the right answer and why;
    - tagging writes `mistake_tagged`;
    - a mistake whose template version changed shows "This question was updated".
  - `learn.spec.ts` (test build, phone and laptop):
    - `the Home continue card says why and opens the next level`;
    - `a wrong answer appears in Mistakes and clears only after a correct answer in a later session`;
    - `the daily goal ring fills after XP is earned`;
    - `two tabs: a level passed in tab A unlocks the next level in tab B without reload`;
    - `the chapter page shows locked levels as locked with a reason, and unlock-all opens them`.
  - Phase 1A specs still pass.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the files above.
- [ ] **Step 4: Run** `pnpm release:check`. Expected: everything passes.
- [ ] **Step 5: Commit, push and deploy.** `node scripts/release.mjs --again`. Expected: `✓ … is live`. The live
  site looks unchanged to students (no chapters yet), and `check-no-test-code` proved that the demo chapter is
  absent.

---

## After 1B

- **Plan 1C:** labs (port the Lumen model contract, `LabSession`, renderers and graphs for circuits) and XII-3 Current
  Electricity authored to the full pack rules, with its examiner, `content:report` review and originality audit.
- **Plan 1D:** service worker and offline packs, CSP, auto-backup and the weekly reminder, and the Phase 1A backlog
  items.

## Outcome (2026-11-28)

All 10 tasks are done and deployed (last commit 3808057). Checks: 356 unit tests and 54 end-to-end tests on phone
and laptop. The production export carries no test code or fixtures; CI checks this too.

A whole-branch review found 1 Critical issue and 9 Important ones. All are fixed test-first, together with four
minors that were re-graded upward. The rulings and deferred minors are in the git history of this file's run.

**Carried into the backlog:**
- focus on Next in lessons and cards;
- card XP for Again;
- a lapse followed by Good gives a 3-day interval;
- notices that never clear;
- similar-question seed errors;
- radiogroup arrow keys;
- order-answer text in Mistakes;
- the Home Physics ring;
- a session started just by visiting a level;
- the challenge clock resetting on reload.

**Before Plan 1C:** apply ADR 0006 (one subject table) so Computer Science and Informatics Practices can be added later.
