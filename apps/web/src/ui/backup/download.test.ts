import 'fake-indexeddb/auto';
import { openStore } from '@centum/progress-store';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deviceGet, deviceReset } from './deviceDb';
import { downloadBackup } from './download';

URL.createObjectURL = vi.fn(() => 'blob:backup');
URL.revokeObjectURL = vi.fn();
beforeEach(() => deviceReset());

/** Final review, Important 4: only a backup that holds every profile on the device counts for the device-wide reminder. */
describe('downloadBackup', () => {
  it('records the backup time only when the file holds every profile on the device', async () => {
    const store = await openStore({ forceMemory: true });
    const a = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
    await store.createLearner({ nickname: 'Ravi', classLevel: 'XI', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 1 });
    await downloadBackup(store, a.id);
    expect(await deviceGet('lastBackupAt')).toBeUndefined();
    await downloadBackup(store, undefined);
    expect(await deviceGet<number>('lastBackupAt')).toBeGreaterThan(0);
  });

  it('a one-profile device records it either way', async () => {
    const store = await openStore({ forceMemory: true });
    const a = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
    await downloadBackup(store, a.id);
    expect(await deviceGet<number>('lastBackupAt')).toBeGreaterThan(0);
  });
});
