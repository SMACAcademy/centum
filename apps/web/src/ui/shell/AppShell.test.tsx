import { openStore, type Store } from '@centum/progress-store';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { AppShell } from './AppShell';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/home/', useSearchParams: () => new URLSearchParams() }));

let store: Store;
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(cleanup);

describe('AppShell brand mark (backlog M11)', () => {
  it('the brand rings are decorative: no "Centum: 88 of 100" for screen readers', async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <AppShell>
          <p>Page</p>
        </AppShell>
      </StoreProvider>,
    );
    await screen.findByText('Page');
    expect(screen.queryAllByRole('img', { name: /centum/i })).toHaveLength(0);
    expect(screen.getAllByRole('link', { name: 'Centum' }).length).toBeGreaterThan(0);
  });
});
