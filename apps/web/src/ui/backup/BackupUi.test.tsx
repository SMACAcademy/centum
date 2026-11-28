import 'fake-indexeddb/auto';
import { openStore, type Store } from '@centum/progress-store';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { BackupReminder } from '@/ui/home/BackupReminder';
import type { FolderHandle } from './autoBackup';
import { AutoBackupPanel } from './AutoBackupPanel';
import { BackupKeeper } from './BackupKeeper';
import { deviceGet, deviceReset, deviceSet } from './deviceDb';

const DAY = 24 * 3600 * 1000;
const persist = vi.fn(async () => true);
Object.defineProperty(navigator, 'storage', { value: { persist, persisted: vi.fn(async () => false) }, configurable: true });
URL.createObjectURL = vi.fn(() => 'blob:backup');
URL.revokeObjectURL = vi.fn();

let store: Store;
let learnerId: string;
beforeEach(async () => {
  await deviceReset();
  persist.mockClear();
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(cleanup);

function show(node: React.ReactNode) {
  render(<StoreProvider open={() => Promise.resolve(store)}>{node}</StoreProvider>);
}

function folder(permission: PermissionState) {
  const written: string[] = [];
  const handle = {
    name: 'Centum backups',
    permission,
    queryPermission: vi.fn(async () => handle.permission),
    requestPermission: vi.fn(async () => (handle.permission = 'granted')),
    getFileHandle: vi.fn(async (name: string) => ({ createWritable: async () => ({ write: async () => {}, close: async () => void written.push(name) }) })),
    written,
  };
  return handle;
}

const levelResult = (at: number) => ({ type: 'level_result' as const, learnerId, at, payload: { levelId: 'phy12-03.L04', chapterId: 'phy12-03', passed: true, score: 1, stars: 3 } });

/** Plan 1D Task 7: the screens of auto-backup, the reminder and automatic persistence. */
describe('AutoBackupPanel', () => {
  it('offers to choose a folder, then says it is on with the folder name, and can stop', async () => {
    const handle = folder('granted');
    Object.assign(window, { showDirectoryPicker: vi.fn(async () => handle as unknown as FolderHandle), matchMedia: () => ({ matches: true }) });
    show(<AutoBackupPanel />);
    fireEvent.click(await screen.findByRole('button', { name: /choose a folder/i }));
    expect(await screen.findByText(/auto-backup is on/i)).toBeTruthy();
    expect(screen.getByText(/Centum backups/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /stop auto-backup/i }));
    expect(await screen.findByRole('button', { name: /choose a folder/i })).toBeTruthy();
  });

  it('shows Resume when the browser needs permission again, and resumes on a click', async () => {
    Object.assign(window, { showDirectoryPicker: vi.fn(), matchMedia: () => ({ matches: true }) });
    await deviceSet('backupFolder', folder('prompt'));
    show(<AutoBackupPanel />);
    expect(await screen.findByText(/paused/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /resume auto-backup/i }));
    expect(await screen.findByText(/auto-backup is on/i)).toBeTruthy();
  });

  it('shows nothing where folders cannot be written (phones, other browsers)', async () => {
    Object.assign(window, { showDirectoryPicker: undefined, matchMedia: () => ({ matches: false }) });
    show(<AutoBackupPanel />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole('button', { name: /choose a folder/i })).toBeNull();
  });
});

describe('BackupReminder', () => {
  it('appears for progress a week past the last backup; Back up now downloads and hides it', async () => {
    const now = Date.now();
    await deviceSet('lastBackupAt', now - 8 * DAY);
    await store.appendEvents([levelResult(now - DAY)]);
    show(<BackupReminder />);
    fireEvent.click(await screen.findByRole('button', { name: /back up now/i }));
    await waitFor(() => expect(screen.queryByRole('button', { name: /back up now/i })).toBeNull());
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect((await deviceGet<number>('lastBackupAt'))!).toBeGreaterThan(now - DAY);
  });

  it('Back up now saves every profile on the device, because the reminder time covers the whole device', async () => {
    // Final review, Important 4: on a shared laptop, one sibling's backups must not hide the other's missing one.
    await store.createLearner({ nickname: 'Ravi', classLevel: 'XI', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 1 });
    const blobs: Blob[] = [];
    (URL.createObjectURL as ReturnType<typeof vi.fn>).mockImplementation((b: Blob) => (blobs.push(b), 'blob:backup'));
    await deviceSet('lastBackupAt', Date.now() - 8 * DAY);
    await store.appendEvents([levelResult(Date.now() - DAY)]);
    show(<BackupReminder />);
    fireEvent.click(await screen.findByRole('button', { name: /back up now/i }));
    await waitFor(() => expect(blobs).toHaveLength(1));
    expect(JSON.parse(await blobs[0]!.text()).learners).toHaveLength(2);
  });

  it('Not now hides it for a week', async () => {
    const now = Date.now();
    await store.appendEvents([levelResult(now - 8 * DAY)]);
    show(<BackupReminder />);
    fireEvent.click(await screen.findByRole('button', { name: /not now/i }));
    await waitFor(() => expect(screen.queryByRole('button', { name: /not now/i })).toBeNull());
    expect((await deviceGet<number>('reminderSnoozedUntil'))!).toBeGreaterThan(now + 6 * DAY);
  });

  it('stays hidden right after a backup', async () => {
    await deviceSet('lastBackupAt', Date.now());
    await store.appendEvents([levelResult(Date.now() - 1000)]);
    show(<BackupReminder />);
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByRole('button', { name: /back up now/i })).toBeNull();
  });
});

describe('BackupKeeper', () => {
  it('asks the browser to keep the data once, after the first finished level, and auto-backs up after each one', async () => {
    const handle = folder('granted');
    await deviceSet('backupFolder', handle);
    show(<BackupKeeper />);
    await new Promise((r) => setTimeout(r, 30));
    expect(persist).not.toHaveBeenCalled();
    await act(async () => {
      await store.appendEvents([levelResult(Date.now())]);
    });
    await waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(handle.written).toHaveLength(1));
    await act(async () => {
      await store.appendEvents([levelResult(Date.now() + 1)]);
    });
    await waitFor(() => expect(handle.written).toHaveLength(2));
    expect(persist).toHaveBeenCalledTimes(1);
    expect(await deviceGet('persistAsked')).toBe(true);
  });

  it('backs up when the page is hidden with new progress', async () => {
    const handle = folder('granted');
    await deviceSet('backupFolder', handle);
    await store.appendEvents([{ type: 'xp', learnerId, at: Date.now(), payload: { amount: 5, reason: 'answer' } }]);
    show(<BackupKeeper />);
    await new Promise((r) => setTimeout(r, 30));
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    await waitFor(() => expect(handle.written).toHaveLength(1));
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  });
});

describe('failing auto-backup (final review, Important 2)', () => {
  it('Settings says auto-backup could not save, not that it is on, and offers to choose a folder again', async () => {
    Object.assign(window, { showDirectoryPicker: vi.fn(), matchMedia: () => ({ matches: true }) });
    await deviceSet('backupFolder', folder('granted'));
    await deviceSet('autoBackupFailedAt', Date.now());
    show(<AutoBackupPanel />);
    expect(await screen.findByText(/could not save/i)).toBeTruthy();
    expect(screen.queryByText(/auto-backup is on/i)).toBeNull();
    expect(screen.getByRole('button', { name: /choose a folder again/i })).toBeTruthy();
  });

  it('Home shows it at once when there is unsaved progress', async () => {
    await deviceSet('backupFolder', folder('granted'));
    await deviceSet('lastBackupAt', Date.now() - 3600_000);
    await deviceSet('autoBackupFailedAt', Date.now() - 1000);
    await store.appendEvents([levelResult(Date.now() - 60_000)]);
    show(<BackupReminder />);
    expect(await screen.findByRole('heading', { name: /auto-backup could not save/i })).toBeTruthy();
  });
});
