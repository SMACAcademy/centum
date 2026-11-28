import { openStore, type Store } from '@centum/progress-store';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider, useStore } from '@/state/StoreProvider';
import { AppShell } from './AppShell';

const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: replace }),
  usePathname: () => '/home/',
}));

let store: Store;
let learnerId: string;
beforeEach(async () => {
  replace.mockReset();
  const real = await openStore({ forceMemory: true });
  const l = await real.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await real.setSettings({ activeLearnerId: l.id });
  store = { ...real, appendEvents: () => Promise.reject(new Error('quota')) };
});
afterEach(cleanup);

let write: ReturnType<typeof useStore>['write'] | null = null;
function Page() {
  write = useStore().write;
  return <p>Page</p>;
}

describe('AppShell notice (1B review)', () => {
  it('shows a "could not be saved" notice with a Dismiss button that hides it', async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <AppShell>
          <Page />
        </AppShell>
      </StoreProvider>,
    );
    await screen.findByText('Page');
    await act(async () => {
      await write!([{ type: 'session_started', learnerId, at: Date.now(), payload: {} }]);
    });
    expect(screen.getByRole('alert').textContent).toMatch(/could not be saved/i);
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
