import { openStore, type Store } from '@centum/progress-store';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { PlayScreen } from './PlayScreen';

const CH = 'phy12-99';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/play/',
  useSearchParams: () => new URLSearchParams({ level: 'phy12-99.L05' }),
}));

let store: Store;
beforeEach(async () => {
  vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe('PlayScreen (Phase A Ruling 1: no locks)', () => {
  it('a new learner opening a later level gets its questions, not a locked message', async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <PlayScreen />
      </StoreProvider>,
    );
    expect(await screen.findByText('1 / 4')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /easy practice/i })).toBeTruthy();
    expect(screen.queryByText(/locked/i)).toBeNull();
    expect(screen.getByRole('link', { name: new RegExp('demo', 'i') }).getAttribute('href')).toMatch(new RegExp(`id=${CH}`));
  });
});
