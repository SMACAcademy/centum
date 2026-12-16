import { openStore, type Store } from '@centum/progress-store';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/settings/',
}));
vi.mock('@/ui/navigation/replaceSurely', () => ({ replaceSurely: vi.fn() }));
// Panels with their own device plumbing (service worker, folder picker) are not what these tests are about.
vi.mock('./OfflinePanel', () => ({ OfflinePanel: () => null }));
vi.mock('@/ui/backup/AutoBackupPanel', () => ({ AutoBackupPanel: () => null }));

const { SettingsPage } = await import('./SettingsPage');

let store: Store;
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: l.id, unlockAll: true });
});
afterEach(cleanup);

describe('SettingsPage (Phase A Ruling 1: no locks)', () => {
  it('has no "Unlock all levels" switch, even for a store that had it on', async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <SettingsPage />
      </StoreProvider>,
    );
    expect(await screen.findByRole('heading', { name: /learning/i })).toBeTruthy();
    expect(screen.getByText(/challenge timer/i)).toBeTruthy();
    expect(screen.queryByText(/unlock all levels/i)).toBeNull();
  });
});

describe('SettingsPage links to Progress (Phase B W3)', () => {
  it('has a "Your progress" link in the profile card', async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <SettingsPage />
      </StoreProvider>,
    );
    expect(await screen.findByRole('heading', { name: 'Profile' })).toBeTruthy();
    expect((await screen.findByRole('link', { name: 'Your progress' })).getAttribute('href')).toMatch(/\/progress\/?$/);
  });
});
