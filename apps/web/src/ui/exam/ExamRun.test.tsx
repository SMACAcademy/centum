import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { Question } from '@centum/content-schema/lite';
import { chapterTestPattern, goTo, saveAttempt, setResponse, startAttempt, type Attempt } from '@centum/exam';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearChapterLoadFailures } from '@/content/chapters';
import { StoreProvider } from '@/state/StoreProvider';
import { savedKey } from './examRoom';
import { ExamRun } from './ExamRun';

const replace = vi.fn();
const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, push }), usePathname: () => '/exam/run/' }));
vi.mock('@centum/content', () => ({ CHAPTERS: [] }));
// The demo chapter's code can be made to fail to load, as it does offline when it was never saved on this device.
const offline = vi.hoisted(() => ({ on: false }));
vi.mock('@centum/content/fixtures', async (importOriginal) => {
  const real = await importOriginal<typeof import('@centum/content/fixtures')>();
  return { ...real, FIXTURE_CHAPTERS: real.FIXTURE_CHAPTERS.map((c) => ({ ...c, load: () => (offline.on ? Promise.reject(new Error('offline')) : c.load()) })) };
});
vi.mock('@centum/content/staged', () => ({ STAGED: [] }));

const pattern = chapterTestPattern('phy12-99', 'Demo chapter (test only)');
let questions: Question[];
let store: Store;
let learnerId: string;

beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  // An easy MCQ (answer b), a medium MCQ (answer a) and an easy integer (answer 5).
  questions = ['04', '05', '06'].map((n) => pack.handwritten.find((q) => q.id === `hw:phy12-99:${n}`)!);
});
beforeEach(async () => {
  vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board-jee', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(() => {
  cleanup();
  offline.on = false;
  clearChapterLoadFailures();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  localStorage.clear();
  replace.mockReset();
  push.mockReset();
  document.documentElement.removeAttribute('data-motion');
});

/** A test of the three questions, started `agoMs` ago, saved as the app saves it. */
function saveTest(agoMs = 60_000, change: (a: Attempt) => Attempt = (a) => a): Attempt {
  const a = change(startAttempt(pattern, questions.map((question) => ({ question, section: 'Questions' })), Date.now() - agoMs));
  localStorage.setItem(savedKey(learnerId), saveAttempt(a));
  return a;
}

function show() {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <ExamRun />
    </StoreProvider>,
  );
}

const saved = () => JSON.parse(localStorage.getItem(savedKey(learnerId)) ?? 'null') as (Omit<Attempt, 'items'> & { items: { id: string }[] }) | null;
const ofType = async (type: string) => (await store.eventsFor(learnerId)).filter((e) => e.type === type);
const palette = () => screen.queryByRole('dialog', { name: 'Question palette' }) ?? screen.getByRole('region', { name: 'Question palette' });
const paletteButton = (n: number) => within(palette()).getByRole('button', { name: new RegExp(`^Question ${n},`) });

describe('ExamRun (Phase B W4 Task 2)', () => {
  it('resumes the saved test with its clock, and shows the question without hints or marking', async () => {
    const a = saveTest(60_000);
    show();
    expect(await screen.findByRole('heading', { level: 1, name: pattern.title })).toBeTruthy();
    expect(screen.getByText('Question 1 of 3')).toBeTruthy();
    expect(screen.getByRole('region', { name: /question 1/i }).querySelector('[data-question-id]')?.getAttribute('data-question-id')).toBe(questions[0]!.id);
    // The clock counts down from the saved deadline: about 3.6 min − 1 min are left, not the whole paper.
    const clock = screen.getByRole('timer');
    const [m, s] = clock.textContent!.match(/(\d+):(\d\d)/)!.slice(1).map(Number);
    expect(m! * 60_000 + s! * 1000).toBeLessThanOrEqual(a.endsAt - Date.now() + 1000);
    expect(m! * 60_000 + s! * 1000).toBeGreaterThan(a.endsAt - Date.now() - 5000);
    expect(screen.queryByRole('button', { name: /hint/i })).toBeNull();
    expect(screen.queryByText(/correct answer/i)).toBeNull();
    expect(screen.queryByText(/XP/)).toBeNull();
    expect(paletteButton(1).getAttribute('aria-label')).toBe('Question 1, not answered, current');
    expect(paletteButton(2).getAttribute('aria-label')).toBe('Question 2, not visited');
  });

  it('saves every change on this device: answer, mark for review, clear, and moving on', async () => {
    saveTest();
    show();
    await screen.findByText('Question 1 of 3');
    fireEvent.click(screen.getByRole('radio', { name: /the speed/i }));
    await waitFor(() => expect(saved()?.responses[questions[0]!.id]).toEqual({ kind: 'mcq', option: 'b' }));
    expect(paletteButton(1).getAttribute('aria-label')).toBe('Question 1, answered, current');

    const mark = screen.getByRole('button', { name: 'Mark for review' });
    fireEvent.click(mark);
    expect(mark.getAttribute('aria-pressed')).toBe('true');
    await waitFor(() => expect(saved()?.marked).toEqual([questions[0]!.id]));
    expect(paletteButton(1).getAttribute('aria-label')).toBe('Question 1, answered and marked for review, current');

    fireEvent.click(screen.getByRole('button', { name: 'Clear response' }));
    await waitFor(() => expect(saved()?.responses).toEqual({}));
    expect(paletteButton(1).getAttribute('aria-label')).toBe('Question 1, marked for review, current');
    expect((screen.getByRole('radio', { name: /the speed/i }) as HTMLElement).getAttribute('aria-checked')).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'Save & next' }));
    expect(await screen.findByText('Question 2 of 3')).toBeTruthy();
    await waitFor(() => expect(saved()?.current).toBe(1));
    expect(saved()?.visited).toEqual([questions[0]!.id, questions[1]!.id]);
    // Focus goes to the new question's heading, for keyboard and screen-reader users, so its case study (if any) is read first.
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Question 2 of 3'));

    fireEvent.click(paletteButton(3));
    expect(await screen.findByText('Question 3 of 3')).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: /your answer/i }), { target: { value: '5' } });
    await waitFor(() => expect(saved()?.responses[questions[2]!.id]).toEqual({ kind: 'integer', text: '5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(await screen.findByText('Question 2 of 3')).toBeTruthy();
  });

  it('an answer it cannot read is not answered: it says what to type, under the box, and nothing of right or wrong', async () => {
    saveTest(60_000, (a) => goTo(a, 2, Date.now()));
    show();
    await screen.findByText('Question 3 of 3');
    const box = screen.getByRole('textbox', { name: /your answer/i });
    fireEvent.change(box, { target: { value: '5.0' } });
    expect(await screen.findByText('Type a whole number, such as 12.')).toBeTruthy();
    expect(paletteButton(3).getAttribute('aria-label')).toBe('Question 3, not answered, current');
    expect(screen.queryByText(/not quite|correct answer|your answer, correct/i)).toBeNull();
    expect(document.querySelector('.feedback, .option-mark')).toBeNull();
    fireEvent.change(box, { target: { value: '5' } });
    await waitFor(() => expect(screen.queryByText('Type a whole number, such as 12.')).toBeNull());
    expect(paletteButton(3).getAttribute('aria-label')).toBe('Question 3, answered, current');
  });

  it('time away from the app is not charged to the question shown: only the time up to the last save, then from reopening', async () => {
    const a = startAttempt(pattern, questions.map((question) => ({ question, section: 'Questions' })), Date.now() - 120_000);
    // Question 1 was shown at the start and last saved 10 s later; the app was then closed for almost 2 minutes.
    localStorage.setItem(savedKey(learnerId), saveAttempt(a, a.startedAt + 10_000));
    show();
    await screen.findByText('Question 1 of 3');
    fireEvent.click(screen.getByRole('button', { name: 'Save & next' }));
    await waitFor(() => expect(saved()?.current).toBe(1));
    const spent = saved()!.timeMs[questions[0]!.id]!;
    expect(spent).toBeGreaterThanOrEqual(10_000);
    expect(spent).toBeLessThan(15_000);
    // The deadline did not move.
    expect(saved()!.endsAt).toBe(a.endsAt);
  });

  it('saves when the app is hidden, so the time of leaving is known', async () => {
    saveTest();
    show();
    await screen.findByText('Question 1 of 3');
    const before = (saved() as { savedAt?: number } | null)?.savedAt ?? 0;
    await new Promise((r) => setTimeout(r, 20));
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    expect((saved() as { savedAt?: number } | null)?.savedAt).toBeGreaterThan(before);
  });

  it('opens the palette as a sheet from the toolbar, and choosing a question closes it', async () => {
    saveTest();
    show();
    await screen.findByText('Question 1 of 3');
    const toggle = screen.getByRole('button', { name: /question palette/i });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('dialog', { name: 'Question palette' }).classList.contains('open')).toBe(true);
    fireEvent.click(paletteButton(2));
    expect(await screen.findByText('Question 2 of 3')).toBeTruthy();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('the open sheet is modal: what is behind it is inert, and Escape closes it and returns focus to the toggle', async () => {
    saveTest();
    show();
    await screen.findByText('Question 1 of 3');
    const toggle = screen.getByRole('button', { name: /question palette/i });
    toggle.focus();
    fireEvent.click(toggle);
    const dialog = screen.getByRole('dialog', { name: 'Question palette' });
    expect(dialog.contains(document.activeElement)).toBe(true);
    const behind = [document.querySelector('.exam-bar')!, screen.getByRole('region', { name: /question 1/i })];
    for (const el of behind) expect(el.hasAttribute('inert')).toBe(true);
    expect(dialog.closest('[inert]')).toBeNull();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    await waitFor(() => expect(document.activeElement).toBe(toggle));
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    for (const el of behind) expect(el.hasAttribute('inert')).toBe(false);
  });

  it('moving to a case-study question puts focus before its case, so the passage is read first', async () => {
    const { pack } = await FIXTURE_CHAPTERS[0]!.load();
    const withCase = pack.handwritten.find((q) => q.case)!;
    const a = startAttempt(pattern, [questions[0]!, withCase].map((question) => ({ question, section: 'Questions' })), Date.now() - 1000);
    localStorage.setItem(savedKey(learnerId), saveAttempt(a));
    show();
    await screen.findByText('Question 1 of 2');
    fireEvent.click(screen.getByRole('button', { name: 'Save & next' }));
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Question 2 of 2'));
    const caseBox = document.querySelector('.case-study')!;
    expect(document.activeElement!.compareDocumentPosition(caseBox) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('asks before submitting, with the counts, then writes one result however often Submit is pressed', async () => {
    saveTest(60_000, (a) => setResponse(a, questions[0]!.id, { kind: 'mcq', option: 'a' }));
    show();
    await screen.findByText('Question 1 of 3');
    fireEvent.click(screen.getByRole('button', { name: 'Submit test' }));
    const confirm = await screen.findByRole('region', { name: 'Submit the test?' });
    expect(within(confirm).getByText('Answered: 1')).toBeTruthy();
    expect(within(confirm).getByText('Not answered: 0')).toBeTruthy();
    expect(within(confirm).getByText('Marked for review: 0')).toBeTruthy();
    expect(within(confirm).getByText('Not visited: 2')).toBeTruthy();
    fireEvent.click(within(confirm).getByRole('button', { name: 'Back to the test' }));
    expect(await screen.findByText('Question 1 of 3')).toBeTruthy();
    expect(await ofType('exam_result')).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: 'Submit test' }));
    const now = within(await screen.findByRole('region', { name: 'Submit the test?' })).getByRole('button', { name: 'Submit now' });
    fireEvent.click(now);
    fireEvent.click(now);
    await waitFor(() => expect(replace).toHaveBeenCalled());
    const results = await ofType('exam_result');
    expect(results).toHaveLength(1);
    const examId = (results[0]!.payload as { examId: string }).examId;
    expect(examId).toMatch(/^exam:chapter:phy12-99:\d+$/);
    expect(replace).toHaveBeenCalledWith(`/exam/result/?id=${encodeURIComponent(examId)}&fresh=1`);
    // One attempt, for the one answered question; it is wrong, so Mistakes will list it.
    const attempts = await ofType('attempt');
    expect(attempts).toHaveLength(1);
    expect(attempts[0]!.payload).toMatchObject({ sessionId: examId, levelId: 'exam:chapter:phy12-99', questionId: questions[0]!.id, hintsUsed: 0 });
    expect(await ofType('xp')).toHaveLength(0);
    expect(localStorage.getItem(savedKey(learnerId))).toBeNull();
  });

  it('opened after the deadline, submits at once with the answers saved so far and no extra time', async () => {
    const a = saveTest(10 * 60_000, (x) => setResponse(x, questions[0]!.id, { kind: 'mcq', option: 'b' }));
    show();
    await waitFor(() => expect(replace).toHaveBeenCalled());
    const [result] = await ofType('exam_result');
    expect(result!.payload).toMatchObject({ examId: a.id, finishedAt: a.endsAt, score: 4 });
    expect(replace).toHaveBeenCalledWith(`/exam/result/?id=${encodeURIComponent(a.id)}&fresh=1&timeup=1`);
    expect(localStorage.getItem(savedKey(learnerId))).toBeNull();
  });

  it('a result already in the store is not written again (another tab got there first)', async () => {
    const a = saveTest(10 * 60_000);
    await store.appendEvents([
      { type: 'exam_result', learnerId, at: Date.now(), payload: { examId: a.id, patternId: pattern.id, title: pattern.title, startedAt: a.startedAt, finishedAt: a.endsAt, score: 0, maxScore: 12, budgetMs: 72_000, rows: [] } },
    ]);
    show();
    await waitFor(() => expect(replace).toHaveBeenCalled());
    expect(await ofType('exam_result')).toHaveLength(1);
  });

  it('submits by itself when the clock runs out while the test is open', async () => {
    const a = saveTest(paperMsFor(3) - 1500);
    show();
    await screen.findByText('Question 1 of 3');
    await waitFor(() => expect(replace).toHaveBeenCalledWith(`/exam/result/?id=${encodeURIComponent(a.id)}&fresh=1&timeup=1`), { timeout: 5000 });
    expect(await ofType('exam_result')).toHaveLength(1);
  });

  it('says politely when 5 minutes are left, and when 1 minute is left', async () => {
    const a = startAttempt(pattern, questions.map((question) => ({ question, section: 'Questions' })), Date.now());
    localStorage.setItem(savedKey(learnerId), saveAttempt({ ...a, endsAt: Date.now() + 5 * 60_000 + 1200 }));
    show();
    await screen.findByText('Question 1 of 3');
    const status = screen.getByTestId('exam-announce');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toBe('');
    await waitFor(() => expect(status.textContent).toBe('5 minutes left.'), { timeout: 4000 });

    cleanup();
    localStorage.setItem(savedKey(learnerId), saveAttempt({ ...a, endsAt: Date.now() + 60_000 + 1200 }));
    show();
    await screen.findByText('Question 1 of 3');
    const again = screen.getByTestId('exam-announce');
    // Already under 5 minutes when opened: that moment has passed, so it is not announced late.
    expect(again.textContent).toBe('');
    await waitFor(() => expect(again.textContent).toBe('1 minute left.'), { timeout: 4000 });
  });

  it('a question removed by a content update is left out: the rest go on, with their answers, and it says how many', async () => {
    saveTest(60_000, (a) => setResponse(a, questions[0]!.id, { kind: 'mcq', option: 'b' }));
    const text = localStorage.getItem(savedKey(learnerId))!.replace(questions[1]!.id, 'hw:phy12-99:98');
    localStorage.setItem(savedKey(learnerId), text);
    show();
    expect(await screen.findByText('1 question was removed from this test because the content was updated.')).toBeTruthy();
    expect(screen.getByText('Question 1 of 2')).toBeTruthy();
    expect(paletteButton(1).getAttribute('aria-label')).toBe('Question 1, answered, current');
    await waitFor(() => expect(saved()?.items.map((i) => i.id)).toEqual([questions[0]!.id, questions[2]!.id]));

    // It can still be submitted, out of the shorter maximum.
    fireEvent.click(screen.getByRole('button', { name: 'Submit test' }));
    fireEvent.click(within(await screen.findByRole('region', { name: 'Submit the test?' })).getByRole('button', { name: 'Submit now' }));
    await waitFor(() => expect(replace).toHaveBeenCalled());
    const [result] = await ofType('exam_result');
    expect(result!.payload).toMatchObject({ score: 4, maxScore: 8 });
  });

  it('a chapter that could not load keeps the saved test, says so, and tries again', async () => {
    saveTest();
    const kept = localStorage.getItem(savedKey(learnerId));
    offline.on = true;
    show();
    expect(await screen.findByText("Couldn't load part of this test. Check your connection and try again.")).toBeTruthy();
    expect(localStorage.getItem(savedKey(learnerId))).toBe(kept);
    offline.on = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Question 1 of 3')).toBeTruthy();
    expect(screen.queryByText(/removed/i)).toBeNull();
  });

  it('cannot resume a test whose every question has gone, and offers a fresh one', async () => {
    saveTest();
    let text = localStorage.getItem(savedKey(learnerId))!;
    questions.forEach((q, i) => (text = text.replace(q.id, `hw:phy12-99:9${i}`)));
    localStorage.setItem(savedKey(learnerId), text);
    show();
    expect(await screen.findByText(/could not be resumed/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /choose a fresh test/i }));
    expect(localStorage.getItem(savedKey(learnerId))).toBeNull();
    expect(push).toHaveBeenCalledWith('/exam/');
  });

  it('with no test saved, says so and links to the exam room', async () => {
    show();
    expect(await screen.findByText(/no test in progress/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /exam room/i }).getAttribute('href')).toMatch(/\/exam\/?$/);
  });
});

/** The time a 3-question chapter test gets. */
function paperMsFor(n: number) {
  return Math.round(((pattern.minutes * 60_000) / 20) * n);
}

