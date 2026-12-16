# Phase A: flow fixes and bugs, implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Practice is open and quick to reach, feedback shows right and wrong clearly, the reading screens look designed, and the five bugs found by the expert panel are fixed.

**Architecture:** Five workstreams (W1–W5), each owning a disjoint set of files so they can run in parallel worktrees and merge cleanly. Each task is test-first.

**Tech Stack:** pnpm monorepo, Next 16 static export, React 19, TypeScript strict, Zod 4, Vitest with jsdom and Testing Library, Playwright.

**Spec:** `docs/reviews/2026-12-16-expert-panel.md` §5 Phase A (approved by the owner on 16 Dec 2026). Background: `docs/master-prompt.md` §7.2, §7.8.

## Global Constraints
- No runtime AI. Learner data stays on the device, in the progress store. No new network requests.
- All content is original. No book, author, publisher or coaching brand is named, except that "NCERT" may appear for alignment (ADR 0005).
- Accessibility (WCAG 2.2 AA):
  - every state shown by colour is also shown by an icon or text;
  - keyboard and screen reader paths work;
  - reduced motion is respected;
  - contrast is at least 4.5:1 for text and 3:1 for icons and strokes.
- **New CSS** goes in a new file beside the component that needs it, imported by that component, as `ui/landing/landing.css` is. Only edit `app.css` to change an existing rule.
- **A new test that renders Settings, AppShell or ProfileGate** mocks `@/ui/navigation/replaceSurely`, as `AppShell.test.tsx:13` does.
- **Hand-written questions need no version bump. A template's output must not change in this phase**, since a change needs a version bump and `pnpm content:hash`.
- **Run before each commit:** the affected package's tests, `pnpm typecheck` and `pnpm lint`. Content changes also need `pnpm content:check`.
- **Commit messages** follow the repo style (`fix(web): …`, `feat(learning): …`) and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Rulings (decided here; the spec is silent or the code map changed the picture)
1. **No locks.** `isUnlocked` returns true for every level.
   - The ladder order stays, as the recommendation on the Home "Continue" card (`recommend.ts`, unchanged).
   - The "Unlock all levels on this device" switch leaves Settings. `DeviceSettings.unlockAll` stays in the store and the backup schema, so old backups still load.
   - **Cost if wrong:** learners skip foundations. The recommendation still points them there.
2. **Test-out is derived, not written.** A passed checkpoint marks every unpassed earlier question level of that chapter as "Tested out" on the chapter page, and `recommend` skips that chapter. Nothing new is stored.
3. **"Practise now" opens the chapter's `mixed` level** (or its first question level if it has none) in 1 tap from Home and 1 tap from each chapter row on the Practice page. A true cross-chapter session builder is Phase B.
4. **One retry before the reveal, on recognition, easy and guided levels only.** A wrong first answer on an MCQ, AR or numeric question shows "Not quite. Try once more", plus the named mistake if there is one, and lets the learner answer again. The attempt is recorded once, after the final try:
   - `correct` is the final result;
   - the retry counts as one hint, for XP and mastery;
   - there is no first-try bonus.
5. **The first hint is free in XP.** Each later hint costs `LEARNING_CONFIG.xp.hint`. Mastery's `hintFactors` are unchanged.
6. **Honest exam tags, hand-written questions only (templates untouched):**
   - `long` and `order`: `['cbse12']`;
   - `ar`: `['cbse12', 'neet']`;
   - `mcq`: keeps its chapter default.

   Items written with an explicit entrance constant keep it.
7. **The Home Full-Marks ring** shows the mean, over the learner's chapters, of the share of that chapter's six Full-Marks items ticked (`fullMarksItems`), as 0–100. The chapter page shows the same checklist (§7.8).
8. **Board long answers already hide the marking points until they are revealed.** Phase A only adds:
   - a suggested writing time on the prompt (about 1.8 min per mark, rounded);
   - marks on each point when the model answer is shown in the feedback.
9. **Lists in rich text:** consecutive lines starting with "- " become a `<ul>`. No other markdown is added.
10. **The chapter-4 question that names a missing diagram** (`hw:phy12-04:02`) is reworded to describe the set-up in words. No scene for a wire with ⊙ exists yet; that is Phase C.

## Review Focus
1. **A deg-stored angle at every value:**
   - Expected: 0°, 60°, 180° and presets show as entered, in the label, `aria-valuetext`, the chips, the formula and the predict labels.
   - Covered by: W1 Task 1.
2. **A learner with old progress.** Levels passed under the old locks, an old backup with `unlockAll: true`, and resumed sessions all still load and show correctly. Covered by: W2 Task 1.
3. **Retry plus hints together.**
   - Expected: XP is never negative, and the attempt is written once.
   - Covered by: W3 Task 2.
4. **A narrow 320 px phone.** The meta line, ✓/✕ marks, chapter checklist and lesson title don't overflow. Covered by: W4 Task 4, and the existing 320 px end-to-end check.
5. **Screen readers.**
   - Expected: ✓/✕ are announced as words, and "Tested out" and the checklist are readable as text.
   - Covered by: W2 Task 2 and W3 Task 1.

---

## W1: Lab (owns `apps/web/src/ui/lab/**`, `apps/web/src/ui/play/LabRun.tsx` and its test)

### W1 Task 1: angles display as stored
- **Files:** `apps/web/src/ui/lab/format.ts:28-33` (`formatControlValue`), `VariablePanel.tsx:84-85`. Test: `apps/web/src/ui/lab/format.test.ts` (new).
- **Cause:** `formatAngle` expects radians but is given the stored value in `control.unit` (deg).
- **Fix:** convert `value` from `control.unit` to rad first (`convert` from `@centum/units`).
- **Tests first:**
  - a deg control at 60 formats as "60°", and 180 as "180°";
  - a rad control at π/3 still formats as "60°" in deg mode;
  - `formatVariable` gives the same result.
- **Second bug:** a state-bound angle control wraps only when its span is a full turn (≥ 360° or ≥ 2π rad). Test: the phy12-01 dipole `theta` slider's maximum is 180.
- **Commit:** `fix(labs): angles show as stored (60° not 3437.7°), and sliders reach their last value`.

### W1 Task 2: lab progress saved at every step
- **Files:**
  - `apps/web/src/ui/lab/useActivityProgress.ts`;
  - `apps/web/src/ui/play/LabRun.tsx`, including the text at line 108;
  - the store helpers in `packages/progress-store`. Use the existing `preference_set` event keyed `lab:<levelId>`, the way `sheetSeen` is in `learn/fullMarks.ts:12`.
- **Tests first:**
  - after one observe step, unmounting and remounting `LabRun` restores the step as done;
  - passing still writes `level_result` once;
  - the text no longer says "Nothing is saved before then". New text: "Your progress is saved as you go."
- **Commit:** `feat(labs): lab progress is saved after every activity`.

## W2: Ladder, Home, Practice, chapter page (owns `packages/learning/src/{ladder,recommend}.ts` and their tests, `apps/web/src/ui/learn/ChapterPage.tsx`, `ui/play/PlayScreen.tsx`, `ui/home/**`, `ui/settings/SettingsPage.tsx`)

### W2 Task 1: no locks; test-out (Rulings 1–2)
- **`isUnlocked`** returns true for any level in the ladder.
  - Update `ladder.test.ts` and `content/src/phy12-08/chapter.test.ts:138` to the new rule.
  - Remove the locked branches in `ChapterPage.tsx:71-85` and `PlayScreen.tsx:97-108`.
- **Add `testedOut(ladder, levels): Set<string>`** in `ladder.ts`: the unpassed non-reading levels before a passed checkpoint.
- **`recommend` skips a chapter** whose checkpoint is passed.
- **Chapter page:**
  - each level shows "Done", "Tested out", "Next" (the recommended one) or nothing;
  - a "Test out: take the checkpoint" link sits under the ladder.
- **Settings:** drop the Unlock-all switch.
- **Tests first:**
  - every level is open;
  - `testedOut` with and without a passed checkpoint;
  - `recommend` skips a tested-out chapter;
  - an old store with `unlockAll: true` still loads.
- **Commit:** `feat(learning): no locked levels; the ladder is a recommended order, and a passed checkpoint tests out the levels before it`.

### W2 Task 2: Practise now, the Full-Marks ring, the chapter checklist (Rulings 3 and 7)
- **Home** gets a "Practise now" card that links to the recommended chapter's `mixed` level (fallback: its first question level).
- **The Practice page** lists the learner's chapters, each with a "Practise" link to that level.
- **The ring** uses the mean of `fullMarksItems` shares (Ruling 7).
- **`ChapterPage`** renders the six-item Full-Marks checklist as a list of ticks with text labels.
- **Tests first** (`HomePage.test.tsx`, new `ChapterPage.test.tsx`, `PracticePage.test.tsx`):
  - the card's href;
  - the ring at 0 for a new learner, and above 0 after a passed lesson;
  - each chapter's link;
  - the checklist's six labels.
- **Commit:** `feat(web): practise from Home in one tap; the Full-Marks ring and checklist show real progress`.

## W3: Questions (owns `apps/web/src/ui/play/{QuestionRun,AnswerInput,Feedback,HintPanel,QuestionView}.tsx` and their tests, `packages/learning/src/xp.ts`, `packages/play/src/session.ts` and their tests)

### W3 Task 1: right and wrong marked on the options
- **After checking**, in an MCQ or AR question:
  - the chosen wrong option shows ✕ and the text "Your answer";
  - the correct option shows ✓ and "Correct answer";
  - a chosen correct option shows ✓ and "Your answer, correct".
- AR feedback names the option and its statement text, not "Option A" alone.
- **Tests first:** in `AnswerInput.test.tsx` and `QuestionRun.test.tsx`, the accessible names include the words.
- **Commit:** `feat(play): checked options show ✓ and ✕ with words`.

### W3 Task 2: one retry on early levels; first hint free (Rulings 4–5)
- **Files:** `QuestionRun.tsx`, `session.ts`, `xp.ts`, `HintPanel.tsx`.
- **Tests first:**
  - on a `recognition` level, a wrong MCQ shows "Try once more" and keeps the inputs enabled; a right second answer records one attempt, with `correct: true` and one hint;
  - on a `medium` level there is no retry;
  - `xpForAttempt` with 1 hint equals 0 hints, with 2 hints is one `hint` less, and is never below 0;
  - the hint button reads "Show a hint (free)" first, then "(−2 XP)".
- **Commit:** `feat(play): one more try on early levels, and the first hint is free`.

### W3 Task 3: board answers (Ruling 8)
- **`AnswerInput.tsx`, long kind:** "Write it on paper (about N min for M marks)", where N = round(1.8 × marks), minimum 2.
- **`Feedback.tsx`** lists the model points, each with its marks, through `RichText`.
- **Tests first:** the suggested time for 3 and 5 marks; the feedback shows "(1 mark)" beside a point.
- **Commit:** `feat(play): board answers suggest a writing time and show the marks for each point`.

## W4: Reading visuals (owns `apps/web/src/ui/play/LessonRun.tsx` and its test, `apps/web/src/ui/rich/**`, `packages/content-schema/src/rich.ts` and its test, `apps/web/src/ui/learn/QuickSheet.tsx`, `ui/primitives/**`, and the content block in `content/src/phy12-01/lessons.ts:155-163`)

### W4 Task 1: lists in rich text (Ruling 9)
- `parseRich` emits a list node for consecutive "- " lines, and `RichText` renders it as `<ul><li>`.
- **Tests first** in `rich.test.ts` and `RichText.test.tsx`: two "- " lines become one list of two items; a "-" in the middle of a line stays text.
- **Commit:** `feat(rich): "- " lines render as a real list`.

### W4 Task 2: the lesson page has a title, a reading width and a styled progress bar
- **`LessonRun`** renders:
  - an `h1` with the level title, and the concept name as a subtitle;
  - a back link to the chapter;
  - text in a column of at most 66ch;
  - a segmented progress bar: a styled element with `role="progressbar"`, `aria-valuenow` and `aria-valuemax`.
- **The same bar replaces the native `<progress>` in `QuestionRun`** only through a shared primitive, `ui/primitives/ProgressBar.tsx`. **W3 owns `QuestionRun`**, so W4 builds the primitive and its test, and W3 swaps it in at merge. W4 doesn't edit `QuestionRun`.
- **Tests first:** the h1 text; the progressbar values; the back link's href.
- **Commit:** `feat(web): lessons get a title, a 66-character column and a styled progress bar`.

### W4 Task 3: a figure sits with its example; the formula cue on the quick sheet
- **The figure and its example:** in `phy12-01/lessons.ts:155-163`, the triangle figure and the example that refers to it go on one screen.
  - Preferred: an optional `figure` on the `example` block, in `types.ts`, `schema.ts` and the `LessonRun` render.
  - Otherwise: merge them as the schema allows.
- **The quick sheet:** a display formula wider than its box shows a fade at the edge and is keyboard-focusable (`tabindex="0"`, with an `aria-label` "formula, scrolls sideways").
- **Tests first:**
  - the example renders its figure;
  - the sheet's wide formula is focusable and labelled.
- **Commit:** `fix(content): the triangle figure sits with its example; wide sheet formulas show they scroll`.

### W4 Task 4: one meta line instead of chips
- `QuestionView` shows one line, for example "Board · JEE Main · 2 marks · Medium", as text separated by " · " with the existing chip colours dropped.
- Exam names map to "Board", "JEE Main", "JEE Adv", "NEET", "CUET".
- **Tests first:** the line's text for a sample question; there are no `.chip` elements in the prompt header.
- **W3 owns `QuestionView`**, so W4 does this task by sending the change to W3. **Ruling:** W3 does W4 Task 4 as W3 Task 4. The test and the commit message are as above.

## W5: Content (owns `content/src/phy12-*/handwritten.ts` and their tests)

### W5 Task 1: honest exam tags (Ruling 6)
- In all 14 chapters, hand-written `long` and `order` items carry `['cbse12']`, and `ar` items carry `['cbse12','neet']`.
- **Tests first,** in `content/src/content.test.ts`: "a hand-written long or order item is tagged for the board only"; "an AR item carries no JEE tag".
- `content.test.ts:126-153` must still pass.
- **Commit:** `fix(content): exam tags follow the question's form; long answers are board-only`.

### W5 Task 2: the chapter-4 prompt that names a missing diagram (Ruling 10)
- Reword `hw:phy12-04:02` to describe the set-up in words: a long straight wire, current out of the page, field lines as circles around it.
- **Test first:** no hand-written prompt contains "diagram shows" unless the item has a `figure`.
- **Commit:** `fix(content): no question refers to a diagram it does not show`.

---

## After the workers: the controller
1. **Merge** W5, W1, W4, W2, then W3 last, since it swaps in W4's `ProgressBar` and does the meta line. After each merge, run `pnpm test`.
2. **Run the full release check:** `node scripts/release-check.mjs --full`.
3. **A fresh whole-branch review,** then one fix pass for Critical and Important findings.
4. **Publish only when the owner says so.**
