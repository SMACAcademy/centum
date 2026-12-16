import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { Question } from '@centum/content-schema/lite';
import { chapterTestPattern, finishAttempt, saveAttempt, setResponse, startAttempt, type Attempt } from '@centum/exam';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { HomePage } from '@/ui/home/HomePage';
import { savedKey } from './examRoom';
import { ExamRun } from './ExamRun';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, push: vi.fn() }), usePathname: () => '/' }));
vi.mock('@centum/content', () => ({ CHAPTERS: [] }));
vi.mock('@centum/content/staged', () => ({ STAGED: [] }));

const pattern = chapterTestPattern('phy12-99', 'Demo chapter (test only)');
let questions: Question[];
let store: Store;
let learnerId: string;

beforeAll(async () => {
  const { pack } = await FIXTURE_CHAPTERS[0]!.load();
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
  vi.unstubAllEnvs();
  localStorage.clear();
  replace.mockReset();
});

/** A three-question chapter test started `agoMs` ago, saved as the app saves it. */
function saveTest(agoMs: number, change: (a: Attempt) => Attempt = (a) => a): Attempt {
  const a = change(startAttempt(pattern, questions.map((question) => ({ question, section: 'Questions' })), Date.now() - agoMs));
  localStorage.setItem(savedKey(learnerId), saveAttempt(a));
  return a;
}

function show(withRun = false) {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <HomePage />
      {withRun && <ExamRun />}
    </StoreProvider>,
  );
}

const results = async () => (await store.eventsFor(learnerId)).filter((e) => e.type === 'exam_result');

describe('Home and the test in progress', () => {
  it('shows a test in progress as "Continue your test", with the time left', async () => {
    const a = saveTest(60_000);
    show();
    const card = await screen.findByRole('region', { name: 'Continue your test' });
    expect(within(card).getByText(pattern.title)).toBeTruthy();
    expect(card.textContent).toMatch(/2 min \d+ s left/);
    expect(within(card).getByRole('link', { name: 'Continue the test' }).getAttribute('href')).toMatch(/\/exam\/run\/?$/);
    expect(a.finishedAt).toBeNull();
    expect(await results()).toHaveLength(0);
  });

  it('submits a test whose time ran out while the app was closed, with the answers saved so far, and links to its result', async () => {
    const a = saveTest(10 * 60_000, (x) => setResponse(x, questions[0]!.id, { kind: 'mcq', option: 'b' }));
    show();
    const card = await screen.findByRole('region', { name: 'Your test was submitted' });
    expect(card.textContent).toMatch(/time ran out/i);
    const [result] = await results();
    expect(result!.payload).toMatchObject({ examId: a.id, finishedAt: a.endsAt, score: 4 });
    expect(localStorage.getItem(savedKey(learnerId))).toBeNull();
    expect(within(card).getByRole('link', { name: 'See your result' }).getAttribute('href')).toBe(`/exam/result?id=${encodeURIComponent(a.id)}&fresh=1&timeup=1`);
  });

  it('a test submitted by hand whose result was not saved is saved from Home too, and says so in those words', async () => {
    const a = saveTest(60_000, (x) => finishAttempt(x, Date.now() - 1000));
    show();
    const card = await screen.findByRole('region', { name: 'Your test was submitted' });
    expect(card.textContent).not.toMatch(/time ran out/i);
    expect((await results())[0]!.payload).toMatchObject({ examId: a.id, finishedAt: a.finishedAt });
  });

  it('Home and the exam page seeing the same expired test write one result between them', async () => {
    const a = saveTest(10 * 60_000, (x) => setResponse(x, questions[0]!.id, { kind: 'mcq', option: 'a' }));
    show(true);
    await waitFor(() => expect(replace).toHaveBeenCalledWith(`/exam/result/?id=${encodeURIComponent(a.id)}&fresh=1&timeup=1`));
    await waitFor(() => expect(localStorage.getItem(savedKey(learnerId))).toBeNull());
    // Whichever got there first wrote it; the other found it written.
    await new Promise((r) => setTimeout(r, 100));
    expect(await results()).toHaveLength(1);
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'attempt')).toHaveLength(1);
  });

  it('shows nothing when no test is saved', async () => {
    show();
    await screen.findByRole('heading', { name: /hello, asha/i });
    expect(screen.queryByRole('region', { name: /your test/i })).toBeNull();
  });
});
