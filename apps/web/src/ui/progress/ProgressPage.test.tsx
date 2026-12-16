import { CHAPTERS } from '@centum/content';
import { openStore, type NewEvent, type Store } from '@centum/progress-store';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { ProgressPage } from './ProgressPage';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/progress/' }));
afterEach(cleanup);

const XII = CHAPTERS.filter((c) => c.classLevel === 'XII');
const first = XII[0]!;

function attempt(learnerId: string, at: number, o: { conceptId: string; correct: boolean; ms: number; levelId?: string; sessionId?: string }): NewEvent {
  return {
    type: 'attempt',
    learnerId,
    at,
    payload: {
      sessionId: o.sessionId ?? 'practice-1',
      levelId: o.levelId ?? `${first.id}.L11`,
      chapterId: first.id,
      questionId: `${first.id}.h${at}`,
      templateId: null,
      conceptId: o.conceptId,
      kind: 'mcq',
      difficulty: 'medium',
      response: { kind: 'mcq', option: 'a' },
      result: { correct: o.correct, score: o.correct ? 1 : 0, maxScore: 1 },
      hintsUsed: 0,
      ms: o.ms,
    },
  };
}

/** An `exam_result` as W1 will write it; the type joins EVENT_TYPES with W1, and the store keeps it as given. */
function examResult(learnerId: string, at: number, examId: string, title: string, score: number, maxScore: number): NewEvent {
  return {
    type: 'exam_result' as NewEvent['type'],
    learnerId,
    at,
    payload: { examId, patternId: 'jee-main-physics', title, startedAt: at - 3_600_000, finishedAt: at, score, maxScore, budgetMs: 144_000, rows: [] },
  };
}

async function renderWith(history: (learnerId: string, conceptId: string) => NewEvent[]): Promise<Store> {
  const store = await openStore({ forceMemory: true });
  const learner = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board-jee', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: learner.id });
  const { pack } = await first.load();
  const past = history(learner.id, pack.concepts[0]!.id);
  if (past.length > 0) await store.appendEvents(past);
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <ProgressPage />
    </StoreProvider>,
  );
  return store;
}

const statOf = (name: string) => within(screen.getByRole('region', { name: /at a glance/i })).getByText(name).closest('li')!;

describe('ProgressPage (Phase B W3 Task 2)', () => {
  it('shows answers, accuracy, tests, each chapter and the test history from the store, and never XP', async () => {
    const at = Date.now() - 86_400_000;
    await renderWith((id, conceptId) => [
      attempt(id, at, { conceptId, correct: true, ms: 9_000_000 }),
      attempt(id, at + 1, { conceptId, correct: true, ms: 9_000_000 }),
      attempt(id, at + 2, { conceptId, correct: false, ms: 9_000_000 }),
      examResult(id, at + 10, 'exam-1', 'JEE Main Physics', 52, 100),
      attempt(id, at + 3, { conceptId, correct: true, ms: 120_000, levelId: 'exam:jee-main-physics', sessionId: 'exam-1' }),
      attempt(id, at + 4, { conceptId, correct: false, ms: 150_000, levelId: 'exam:jee-main-physics', sessionId: 'exam-1' }),
      { type: 'xp', learnerId: id, at: at + 5, payload: { amount: 999, reason: 'answer' } },
    ]);

    const table = await screen.findByRole('table', { name: 'Chapters' }, { timeout: 20_000 });
    expect(statOf('Questions answered').textContent).toContain('5');
    expect(statOf('Accuracy').textContent).toContain('60%');
    expect(statOf('Tests taken').textContent).toContain('1');

    const row = within(table).getByRole('row', { name: new RegExp(first.title) });
    expect(within(row).getByRole('rowheader').textContent).toContain(first.title);
    expect(within(row).getByText('60%')).toBeTruthy();
    // Concepts fill in once the chapter pack has loaded.
    expect(await within(row).findByText(/learning/i)).toBeTruthy();
    // Every other chapter has no answers: "Not started", never 0%.
    for (const other of XII.slice(1)) {
      expect(within(within(table).getByRole('row', { name: new RegExp(other.title) })).getByText('Not started')).toBeTruthy();
    }
    expect(within(table).queryByText('0%')).toBeNull();

    const link = screen.getByRole('link', { name: /^JEE Main Physics/ });
    expect(link.getAttribute('href')).toMatch(/\/exam\/result\/?\?id=exam-1$/);
    expect(within(screen.getByRole('table', { name: 'Tests' })).getByText('52 / 100')).toBeTruthy();
    // Time comes from the test answers only (135 s against 144 s), never from the practice answers' 9 000 s.
    expect(screen.getByText(/2 min 15 s a question/)).toBeTruthy();
    expect(screen.getByText(/2 min 24 s/)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/\bxp\b/i);
  }, 30_000);

  it('shows an empty state that links to Practice when nothing has been answered', async () => {
    await renderWith(() => []);
    const link = await screen.findByRole('link', { name: /go to practice/i }, { timeout: 20_000 });
    expect(link.getAttribute('href')).toMatch(/\/practice\/?$/);
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Your progress' })).toBeTruthy();
  }, 30_000);

  it('shows no time figure without tests, however long practice took', async () => {
    const at = Date.now() - 60_000;
    await renderWith((id, conceptId) => [attempt(id, at, { conceptId, correct: true, ms: 95_000 })]);
    await screen.findByRole('table', { name: 'Chapters' }, { timeout: 20_000 });
    expect(statOf('Tests taken').textContent).toContain('0');
    expect(screen.queryByText(/a question/)).toBeNull();
    expect(document.body.textContent).not.toMatch(/\d+\s*(s|min|sec|seconds|minutes)\b/);
    expect(screen.getByText(/no tests yet/i)).toBeTruthy();
  }, 30_000);

  it('names its regions and tables, and gives each table column and row headers', async () => {
    const at = Date.now() - 60_000;
    await renderWith((id, conceptId) => [attempt(id, at, { conceptId, correct: true, ms: 1000 }), examResult(id, at + 1, 'exam-2', 'NEET Physics', 120, 180)]);
    const chapters = await screen.findByRole('table', { name: 'Chapters' }, { timeout: 20_000 });
    expect(screen.getByRole('region', { name: /at a glance/i })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Chapters' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Tests' })).toBeTruthy();
    expect(within(chapters).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Chapter', 'Answered', 'Accuracy', 'Concepts']);
    expect(within(chapters).getAllByRole('rowheader')).toHaveLength(XII.length);
    const tests = screen.getByRole('table', { name: 'Tests' });
    expect(within(tests).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Test', 'Date', 'Marks']);
    expect(screen.getByRole('link', { name: /^NEET Physics, / })).toBeTruthy();
  }, 30_000);
});
