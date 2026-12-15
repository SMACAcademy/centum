import { CHAPTERS } from '@centum/content';
import { openStore, type ClassLevel, type NewEvent } from '@centum/progress-store';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { HomePage } from './HomePage';

async function renderFor(classLevel: ClassLevel, history: (learnerId: string) => NewEvent[] = () => []) {
  const store = await openStore({ forceMemory: true });
  const learner = await store.createLearner({ nickname: 'Asha', classLevel, subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: learner.id });
  const past = history(learner.id);
  if (past.length > 0) await store.appendEvents(past);
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <HomePage />
    </StoreProvider>,
  );
  await screen.findByRole('heading', { name: /hello, asha/i });
}

describe('HomePage copy follows the learner class', () => {
  afterEach(cleanup);

  it('Class 12 learners hear that Current Electricity comes first', async () => {
    await renderFor('XII');
    expect(screen.getByText(/current electricity/i)).toBeTruthy();
  });

  it('Class 11 learners are not told a Class 12 chapter is theirs', async () => {
    await renderFor('XI');
    expect(screen.queryByText(/current electricity/i)).toBeNull();
    expect(screen.getByText(/class 11 physics/i)).toBeTruthy();
  });
});

describe('HomePage subject rings (backlog 1B)', () => {
  afterEach(cleanup);

  it('the Physics ring shows the share of levels passed in the registered chapters; the others stay at 0', async () => {
    const entry = CHAPTERS.find((c) => c.classLevel === 'XII')!;
    const { pack } = await entry.load();
    const passed = pack.ladder.slice(0, 2);
    const at = Date.now() - 60_000;
    await renderFor('XII', (learnerId) =>
      passed.map((l, i) => ({
        type: 'level_result' as const,
        learnerId,
        at: at + i,
        payload: { sessionId: `s${i}`, levelId: l.id, chapterId: pack.chapter.id, score: 1, max: 1, passed: true, stars: 3, questionIds: [] },
      })),
    );
    const ladders = await Promise.all(CHAPTERS.filter((c) => c.classLevel === 'XII').map(async (c) => (await c.load()).pack.ladder.length));
    const total = ladders.reduce((a, b) => a + b, 0);
    const want = Math.round((100 * passed.length) / total);
    expect(await screen.findByRole('img', { name: `Physics progress: ${want} of 100` })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Chemistry progress: 0 of 100' })).toBeTruthy();
  }, 30_000); // loads every registered chapter: a cold import, slow when the release check runs beside content:check
});
