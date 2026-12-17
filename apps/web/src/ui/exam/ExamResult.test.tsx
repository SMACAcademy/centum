import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { Question } from '@centum/content-schema/lite';
import { JEE_MAIN_PHYSICS, analyseAttempt, chapterTestPattern, eventsForExam, finishAttempt, goTo, setResponse, startAttempt, type Attempt, type ExamPattern } from '@centum/exam';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { ExamResult } from './ExamResult';

let params = new URLSearchParams();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/exam/result/', useSearchParams: () => params }));
vi.mock('@centum/content', () => ({ CHAPTERS: [] }));
vi.mock('@centum/content/staged', () => ({ STAGED: [] }));

const chapterTest = chapterTestPattern('phy12-99', 'Demo chapter (test only)');
let hw: (n: string) => Question;
let store: Store;
let learnerId: string;

beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
  hw = (n) => pack.handwritten.find((q) => q.id === `hw:phy12-99:${n}`)!;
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
  vi.unstubAllEnvs();
  document.documentElement.removeAttribute('data-motion');
});

/** Writes a finished test as the run screen does, and points the page at it. */
async function finished(pattern: ExamPattern, items: { question: Question; section: string }[], play: (a: Attempt) => Attempt, query = ''): Promise<Attempt> {
  const t0 = Date.now() - 600_000;
  const a = finishAttempt(play(startAttempt(pattern, items, t0)), t0 + 150_000);
  const events = eventsForExam(pattern, a, analyseAttempt(pattern, a));
  await store.appendEvents(events.map((e) => ({ type: e.type, learnerId, at: Date.now(), payload: e.payload as unknown as Record<string, unknown> })));
  params = new URLSearchParams(`id=${encodeURIComponent(a.id)}${query}`);
  return a;
}

function show() {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <ExamResult />
    </StoreProvider>,
  );
}

/** Easy MCQ left blank after 20 s; medium MCQ wrong after 100 s (over the 72 s budget); easy integer right in 30 s. */
const playChapterTest = (a: Attempt) => {
  const [, q2, q3] = a.items.map((i) => i.question);
  let x = goTo(a, 1, a.startedAt + 20_000);
  x = setResponse(x, q2!.id, { kind: 'mcq', option: 'b' });
  x = goTo(x, 2, a.startedAt + 120_000);
  // Finished 30 s later.
  return setResponse(x, q3!.id, { kind: 'integer', text: '5' });
};

describe('ExamResult (Phase B W4 Task 3)', () => {
  it('shows marks, accuracy and counts, the time on each question against the budget, the advice, and reviews every question', async () => {
    await finished(chapterTest, ['04', '05', '06'].map((n) => ({ question: hw(n), section: 'Questions' })), playChapterTest);
    show();
    expect(await screen.findByRole('heading', { level: 1, name: chapterTest.title })).toBeTruthy();
    const glance = screen.getByRole('region', { name: 'Your marks' });
    const stat = (label: string) => within(glance).getByText(label).closest('li')!.textContent;
    expect(stat('Marks')).toContain('3 / 12');
    expect(stat('Accuracy')).toContain('50%');
    expect(stat('Correct')).toContain('1');
    expect(stat('Wrong')).toContain('1');
    expect(stat('Not answered')).toContain('1');
    expect(stat('Time used')).toContain('2 min 30 s');
    expect(screen.queryByText(/XP/)).toBeNull();

    // Time per question: a bar each, with the time in words as its text.
    const times = within(screen.getByRole('region', { name: 'Time per question' })).getAllByRole('listitem');
    expect(times.map((li) => li.textContent)).toEqual(['Question 1: 20 s', 'Question 2: 1 min 40 s, over the budget', 'Question 3: 30 s']);
    expect(screen.getByText(/the budget is 1 min 12 s a question/i)).toBeTruthy();

    // Advice, then the two lists.
    const advice = screen.getByRole('region', { name: 'What to change next time' });
    expect(within(advice).getByText(/took longer than the time each question deserves/i)).toBeTruthy();
    expect(within(within(advice).getByRole('list', { name: 'Skip next time' })).getByRole('link', { name: /question 2/i }).getAttribute('href')).toBe('#q-2');
    // Which questions were easy is known once the chapter has loaded.
    expect(within(await within(advice).findByRole('list', { name: 'Easy ones left' })).getByRole('link', { name: /question 1/i }).getAttribute('href')).toBe('#q-1');

    // The review: every question with its status, marks, the marked answer box and the feedback.
    const review = screen.getByRole('region', { name: 'Review every question' });
    const articles = within(review).getAllByRole('article');
    expect(articles).toHaveLength(3);
    expect(within(articles[0]!).getAllByRole('heading', { level: 3 })[0]!.textContent).toBe('Question 1 · Not answered · 0');
    expect(within(articles[1]!).getAllByRole('heading', { level: 3 })[0]!.textContent).toBe('Question 2 · Wrong · −1');
    expect(within(articles[2]!).getAllByRole('heading', { level: 3 })[0]!.textContent).toBe('Question 3 · Correct · +4');
    expect(within(articles[0]!).getByRole('heading', { name: 'Not answered' })).toBeTruthy();
    expect(within(articles[1]!).getByText('Your answer')).toBeTruthy();
    expect(within(articles[1]!).getByText('Correct answer')).toBeTruthy();
    expect(within(articles[2]!).getByRole('heading', { name: 'Correct' })).toBeTruthy();

    expect(screen.getByRole('link', { name: /mistakes/i }).getAttribute('href')).toMatch(/\/practice\/mistakes\/?$/);
    // One section and one chapter: no tables that only repeat the headline.
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('an answer that could not be read reads "Not counted" with what to type, not a bare "Not answered"', async () => {
    await finished(chapterTest, [{ question: hw('06'), section: 'Questions' }], (a) => setResponse(a, hw('06').id, { kind: 'integer', text: '5.0' }));
    show();
    const review = await screen.findByRole('region', { name: 'Review every question' });
    const [article] = await within(review).findAllByRole('article');
    expect(within(article!).getAllByRole('heading', { level: 3 })[0]!.textContent).toBe('Question 1 · Not counted · 0');
    expect(await within(article!).findByRole('heading', { name: 'Not counted: Type a whole number, such as 12.' })).toBeTruthy();
    expect(within(article!).queryByText('Not answered')).toBeNull();
  });

  it('a partly right multi-correct answer reads "Partly right", stays out of "Skip next time", and is named in the counts', async () => {
    // The multi (answer a, c, d) ticked a and c in 75 s, over the 72 s budget; the MCQ wrong in 75 s too; two left.
    await finished(chapterTest, ['09', '05', '04', '06'].map((n) => ({ question: hw(n), section: 'Questions' })), (a) => {
      const x = setResponse(a, hw('09').id, { kind: 'multi', options: ['a', 'c'] });
      return setResponse(goTo(x, 1, a.startedAt + 75_000), hw('05').id, { kind: 'mcq', option: 'b' });
    });
    show();
    const review = await screen.findByRole('region', { name: 'Review every question' });
    const articles = await within(review).findAllByRole('article');
    expect(within(articles[0]!).getAllByRole('heading', { level: 3 })[0]!.textContent).toBe('Question 1 · Partly right · +2');
    const glance = screen.getByRole('region', { name: 'Your marks' });
    const stat = (label: string) => within(glance).getByText(label).closest('li')!.textContent;
    expect(stat('Correct')).toContain('0');
    expect(stat('Partly right')).toContain('1');
    expect(stat('Wrong')).toContain('1');
    // Accuracy stays exactly-right over attempted.
    expect(stat('Accuracy')).toContain('0%');
    const skip = within(screen.getByRole('region', { name: 'What to change next time' })).getByRole('list', { name: 'Skip next time' });
    expect(within(skip).getAllByRole('listitem').map((li) => li.textContent)).toEqual([expect.stringMatching(/^Question 2/)]);
  });

  it('with no partly right answers, the counts do not mention them', async () => {
    await finished(chapterTest, [{ question: hw('04'), section: 'Questions' }], (a) => setResponse(a, hw('04').id, { kind: 'mcq', option: 'a' }));
    show();
    const glance = await screen.findByRole('region', { name: 'Your marks' });
    expect(within(glance).queryByText('Partly right')).toBeNull();
  });

  it('says when the time ran out', async () => {
    await finished(chapterTest, [{ question: hw('04'), section: 'Questions' }], (a) => a, '&timeup=1');
    show();
    expect(await screen.findByText(/time ran out, so the test was submitted with the answers saved so far/i)).toBeTruthy();
  });

  it('a sectional shows its marks by section', async () => {
    const items = [
      { question: hw('04'), section: 'Section A' },
      { question: hw('07'), section: 'Section A' },
      { question: hw('06'), section: 'Section B' },
    ];
    await finished(JEE_MAIN_PHYSICS, items, (a) => setResponse(setResponse(a, hw('04').id, { kind: 'mcq', option: 'b' }), hw('06').id, { kind: 'integer', text: '4' }));
    show();
    const table = await screen.findByRole('table', { name: 'By section' });
    const rows = within(table).getAllByRole('row').slice(1).map((r) => [...r.querySelectorAll('th,td')].map((c) => c.textContent));
    expect(rows).toEqual([
      ['Section A', '2', '1', '1', '4 / 8'],
      ['Section B', '1', '1', '0', '−1 / 4'],
    ]);
  });

  it('a formula drill shows its score, its time and the formulas it asked, without rebuilding questions', async () => {
    const { pack } = await FIXTURE_CHAPTERS[0]!.load();
    const card = pack.cards.find((c) => c.kind === 'formula')!;
    const t0 = Date.now() - 120_000;
    await store.appendEvents([
      {
        type: 'exam_result',
        learnerId,
        at: Date.now(),
        payload: {
          examId: `exam:drill:phy12-99:${t0}`,
          patternId: 'drill:phy12-99',
          title: 'Formula drill: Demo chapter (test only)',
          startedAt: t0,
          finishedAt: t0 + 42_000,
          score: 1,
          maxScore: 2,
          budgetMs: 30_000,
          rows: [
            { questionId: card.id, templateId: null, chapterId: 'phy12-99', conceptId: card.conceptId, section: 'Formula drill', status: 'correct', marks: 1, timeMs: 4000, response: { kind: 'drill', cardId: card.id } },
            { questionId: 'phy12-99.cardGone', templateId: null, chapterId: 'phy12-99', conceptId: 'speed', section: 'Formula drill', status: 'unanswered', marks: 0, timeMs: 0, response: null },
          ],
        },
      },
    ]);
    params = new URLSearchParams(`id=${encodeURIComponent(`exam:drill:phy12-99:${t0}`)}`);
    show();
    expect(await screen.findByRole('heading', { level: 1, name: 'Formula drill: Demo chapter (test only)' })).toBeTruthy();
    const glance = screen.getByRole('region', { name: 'Your marks' });
    expect(within(glance).getByText('Score').closest('li')!.textContent).toContain('1 / 2');
    expect(within(glance).getByText('Time used').closest('li')!.textContent).toContain('42 s');
    const asked = await screen.findByRole('list', { name: 'The formulas it asked' });
    const items = within(asked).getAllByRole('listitem');
    expect(items[0]!.textContent).toContain(card.front);
    expect(items[0]!.textContent).toContain('Right');
    expect(items[1]!.textContent).toContain('Not reached');
    expect(screen.queryByRole('region', { name: 'Review every question' })).toBeNull();
  });

  it('just after submitting (fresh=1), waits for the result to reach the store instead of saying there is none', async () => {
    const t0 = Date.now() - 600_000;
    const a = finishAttempt(setResponse(startAttempt(chapterTest, [{ question: hw('04'), section: 'Questions' }], t0), hw('04').id, { kind: 'mcq', option: 'b' }), t0 + 60_000);
    params = new URLSearchParams(`id=${encodeURIComponent(a.id)}&fresh=1`);
    show();
    expect(await screen.findByText('Loading your result…')).toBeTruthy();
    expect(screen.queryByText(/no result with this link/i)).toBeNull();
    const events = eventsForExam(chapterTest, a, analyseAttempt(chapterTest, a));
    await store.appendEvents(events.map((e) => ({ type: e.type, learnerId, at: Date.now(), payload: e.payload as unknown as Record<string, unknown> })));
    expect(await screen.findByRole('heading', { level: 1, name: chapterTest.title })).toBeTruthy();
    expect(screen.queryByText(/no result with this link/i)).toBeNull();
  });

  it('says so when the result is not on this device', async () => {
    params = new URLSearchParams('id=exam:nothing:1');
    show();
    expect(await screen.findByText(/no result with this link on this device/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /your progress/i }).getAttribute('href')).toMatch(/\/progress\/?$/);
  });
});
