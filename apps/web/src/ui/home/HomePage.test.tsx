import { openStore, type ClassLevel } from '@centum/progress-store';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { HomePage } from './HomePage';

async function renderFor(classLevel: ClassLevel) {
  const store = await openStore({ forceMemory: true });
  const learner = await store.createLearner({ nickname: 'Asha', classLevel, subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: learner.id });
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
