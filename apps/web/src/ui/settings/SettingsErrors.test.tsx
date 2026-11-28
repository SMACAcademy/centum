import 'fake-indexeddb/auto';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';

const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: replace }),
  usePathname: () => '/settings/',
}));
// Panels with their own device plumbing (service worker, folder picker) are not what these tests are about.
vi.mock('./OfflinePanel', () => ({ OfflinePanel: () => null }));
vi.mock('@/ui/backup/AutoBackupPanel', () => ({ AutoBackupPanel: () => null }));

const { SettingsPage } = await import('./SettingsPage');
const { BackupPanel } = await import('./BackupPanel');

Object.defineProperty(navigator, 'storage', { value: { persist: vi.fn(async () => true), persisted: vi.fn(async () => false) }, configurable: true });
URL.createObjectURL = vi.fn(() => 'blob:backup');
URL.revokeObjectURL = vi.fn();

let store: Store;
beforeEach(async () => {
  replace.mockReset();
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(cleanup);

function show(node: React.ReactNode, s: Store = store) {
  render(<StoreProvider open={() => Promise.resolve(s)}>{node}</StoreProvider>);
}

/** 1A review M8: a failed async action says so in plain words instead of failing silently. */
describe('settings error handling', () => {
  it('a backup that cannot be made shows an error', async () => {
    const broken: Store = { ...store, dump: () => Promise.reject(new Error('read failed')) };
    show(<BackupPanel />, broken);
    fireEvent.click(await screen.findByRole('button', { name: /back up asha's progress/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/backup could not be made/i);
  });

  it('a profile that cannot be deleted shows an error and stays', async () => {
    const broken: Store = { ...store, deleteLearner: () => Promise.reject(new Error('write failed')) };
    show(<SettingsPage />, broken);
    fireEvent.change(await screen.findByLabelText(/type the nickname to confirm/i), { target: { value: 'Asha' } });
    fireEvent.click(screen.getByRole('button', { name: /delete this profile/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/could not be deleted/i);
    expect(replace).not.toHaveBeenCalled();
    expect(await store.listLearners()).toHaveLength(1);
  });
});
