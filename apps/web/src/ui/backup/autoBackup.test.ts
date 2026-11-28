import 'fake-indexeddb/auto';
import { openStore, type Store } from '@centum/progress-store';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { autoBackupState, chooseFolder, resumeAutoBackup, supportsFolderBackup, turnOffAutoBackup, writeAutoBackup, type FolderHandle } from './autoBackup';
import { REMIND_AFTER_DAYS } from './config';
import { deviceGet, deviceReset, deviceSet } from './deviceDb';
import { shouldRemind, type ReminderInput } from './reminder';

const DAY = 24 * 3600 * 1000;

/** Plan 1D Task 7: auto-backup into a folder the learner picks (Chromium desktop), and the weekly reminder elsewhere. */
describe('shouldRemind', () => {
  const now = 100 * DAY;
  const base: ReminderInput = { now, lastBackupAt: now - 8 * DAY, snoozedUntil: 0, latestEventAt: now - DAY, firstEventAt: now - 30 * DAY, autoBackup: 'off' };

  it.each<[string, Partial<ReminderInput>, boolean]>([
    ['progress newer than a backup more than a week old', {}, true],
    ['a backup less than a week old', { lastBackupAt: now - 6 * DAY }, false],
    ['nothing new since the last backup', { latestEventAt: now - 9 * DAY }, false],
    ['never backed up, first progress a week ago', { lastBackupAt: null, firstEventAt: now - REMIND_AFTER_DAYS * DAY }, true],
    ['never backed up, first progress yesterday', { lastBackupAt: null, firstEventAt: now - DAY }, false],
    ['no progress at all', { lastBackupAt: null, latestEventAt: null, firstEventAt: null }, false],
    ['snoozed with Not now', { snoozedUntil: now + DAY }, false],
    ['auto-backup is on', { autoBackup: 'on' }, false],
    ['auto-backup is paused (needs permission)', { autoBackup: 'needs-permission' }, true],
    // Final review, Important 3: a paused or failing auto-backup is shown at once, not after a week.
    ['paused, with progress newer than a backup made an hour ago', { autoBackup: 'needs-permission', lastBackupAt: now - 3600_000, latestEventAt: now - 60_000 }, true],
    ['failing (the folder is gone), with new progress', { autoBackup: 'failing', lastBackupAt: now - 3600_000, latestEventAt: now - 60_000 }, true],
    ['paused, but nothing new since the last backup', { autoBackup: 'needs-permission', lastBackupAt: now - 60_000, latestEventAt: now - 3600_000 }, false],
    ['paused and snoozed', { autoBackup: 'needs-permission', snoozedUntil: now + DAY }, false],
  ])('%s → %s', (_why, patch, expected) => {
    expect(shouldRemind({ ...base, ...patch })).toBe(expected);
  });
});

/** A folder the File System Access API would hand back, recording what is written. */
function fakeFolder(permission: PermissionState = 'granted', name = 'Centum backups') {
  const files = new Map<string, string>();
  const folder = {
    name,
    permission,
    failWrites: false,
    files,
    queryPermission: vi.fn(async () => folder.permission),
    requestPermission: vi.fn(async () => {
      folder.permission = 'granted';
      return folder.permission;
    }),
    getFileHandle: vi.fn(async (file: string) => ({
      createWritable: async () => {
        if (folder.failWrites) throw new Error('NotAllowedError');
        let text = '';
        return {
          write: async (data: string) => {
            text += data;
          },
          close: async () => {
            files.set(file, text);
          },
        };
      },
    })),
  };
  return folder;
}

let store: Store;
beforeEach(async () => {
  await deviceReset();
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.appendEvents([{ type: 'xp', learnerId: l.id, at: 5_000, payload: { amount: 5, reason: 'answer' } }]);
});

describe('deviceDb', () => {
  it('keeps values (including objects) between calls, apart from the progress store', async () => {
    await deviceSet('lastBackupAt', 42);
    await deviceSet('backupFolder', { name: 'x' });
    expect(await deviceGet<number>('lastBackupAt')).toBe(42);
    expect(await deviceGet<{ name: string }>('backupFolder')).toEqual({ name: 'x' });
    expect((await store.dump()).settings).not.toHaveProperty('lastBackupAt');
  });
});

describe('supportsFolderBackup', () => {
  it('needs the folder picker and a fine pointer (a desktop)', () => {
    const fine = { matches: true } as MediaQueryList;
    const coarse = { matches: false } as MediaQueryList;
    expect(supportsFolderBackup({ showDirectoryPicker: vi.fn(), matchMedia: () => fine } as unknown as Window)).toBe(true);
    expect(supportsFolderBackup({ showDirectoryPicker: vi.fn(), matchMedia: () => coarse } as unknown as Window)).toBe(false);
    expect(supportsFolderBackup({ matchMedia: () => fine } as unknown as Window)).toBe(false);
  });
});

describe('auto-backup', () => {
  it('is off until a folder is chosen; choosing saves the folder; cancelling the picker changes nothing', async () => {
    expect(await autoBackupState()).toBe('off');
    const cancel = { showDirectoryPicker: vi.fn(async () => Promise.reject(new DOMException('cancelled', 'AbortError'))) } as unknown as Window;
    expect(await chooseFolder(cancel)).toBe('cancelled');
    expect(await autoBackupState()).toBe('off');
    const folder = fakeFolder();
    expect(await chooseFolder({ showDirectoryPicker: vi.fn(async () => folder) } as unknown as Window)).toBe('ok');
    expect(await autoBackupState()).toBe('on');
  });

  it('writes every profile into one file a day when there is progress newer than the last backup, then skips', async () => {
    const folder = fakeFolder();
    await deviceSet('backupFolder', folder as unknown as FolderHandle);
    // After every event in the store, including the learner created at the real clock time (never a fixed date).
    const day = Date.now() + 60_000;
    expect(await writeAutoBackup(store, day)).toBe('written');
    const [name, text] = [...folder.files][0] ?? [];
    expect(name).toMatch(/^centum-backup-.+\.json$/);
    expect(JSON.parse(text ?? '{}').learners).toHaveLength(1);
    expect(await deviceGet<number>('lastBackupAt')).toBe(day);
    expect(await writeAutoBackup(store, day + 1000)).toBe('skipped');
  });

  it('never throws: a failed write is reported as failed and the last backup time stays', async () => {
    const folder = fakeFolder();
    folder.failWrites = true;
    await deviceSet('backupFolder', folder as unknown as FolderHandle);
    await expect(writeAutoBackup(store, 10_000)).resolves.toBe('failed');
    expect(await deviceGet('lastBackupAt')).toBeUndefined();
  });

  it('a failed write is remembered, so auto-backup reads as failing (never silently on) until a write works', async () => {
    // Final review, Important 2: a deleted or moved folder keeps its permission but every write throws.
    const folder = fakeFolder();
    folder.failWrites = true;
    await deviceSet('backupFolder', folder as unknown as FolderHandle);
    await writeAutoBackup(store, 10_000);
    expect(await autoBackupState()).toBe('failing');
    folder.failWrites = false;
    expect(await writeAutoBackup(store, 20_000)).toBe('written');
    expect(await autoBackupState()).toBe('on');
  });

  it('choosing a folder again clears a failure', async () => {
    const folder = fakeFolder();
    folder.failWrites = true;
    await deviceSet('backupFolder', folder as unknown as FolderHandle);
    await writeAutoBackup(store, 10_000);
    await chooseFolder({ showDirectoryPicker: vi.fn(async () => fakeFolder()) } as unknown as Window);
    expect(await autoBackupState()).toBe('on');
  });

  it('pauses when the browser asks for permission again (after a reload), and resumes from a click', async () => {
    const folder = fakeFolder('prompt');
    await deviceSet('backupFolder', folder as unknown as FolderHandle);
    expect(await autoBackupState()).toBe('needs-permission');
    expect(await writeAutoBackup(store, 10_000)).toBe('needs-permission');
    expect(folder.files.size).toBe(0);
    expect(await resumeAutoBackup()).toBe('on');
    expect(await writeAutoBackup(store, 10_000)).toBe('written');
  });

  it('can be turned off', async () => {
    await deviceSet('backupFolder', fakeFolder() as unknown as FolderHandle);
    await turnOffAutoBackup();
    expect(await autoBackupState()).toBe('off');
    expect(await writeAutoBackup(store, 10_000)).toBe('off');
  });
});
