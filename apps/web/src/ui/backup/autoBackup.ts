import { backupFileName, exportBackup, type Store } from '@centum/progress-store';
import { deviceGet, deviceSet } from './deviceDb';
import type { AutoBackupState } from './reminder';

/**
 * Auto-backup on Chromium desktop (master prompt §8.3, ADR 0003, plan 1D Task 7): the learner picks a folder once,
 * and after each session a backup of every profile on this device is written there, one file a day. The browser may
 * ask for permission again after a reload; then auto-backup pauses (never silently) until the learner resumes it
 * with a click. Nothing here ever throws into the session.
 */

/** The parts of a FileSystemDirectoryHandle auto-backup uses. */
export interface FolderHandle {
  name: string;
  queryPermission(options: { mode: 'readwrite' }): Promise<PermissionState>;
  requestPermission(options: { mode: 'readwrite' }): Promise<PermissionState>;
  getFileHandle(name: string, options: { create: boolean }): Promise<{ createWritable(): Promise<{ write(data: string): Promise<void>; close(): Promise<void> }> }>;
}

type PickerWindow = Window & { showDirectoryPicker?: (options?: { id?: string; mode?: 'readwrite' }) => Promise<FolderHandle> };

/** True where a folder can be picked and written: the folder picker exists and the device has a fine pointer (a desktop). */
export function supportsFolderBackup(win: Window): boolean {
  return typeof (win as PickerWindow).showDirectoryPicker === 'function' && Boolean(win.matchMedia?.('(pointer: fine)').matches);
}

/** Asks for a folder (call from a click). 'cancelled' when the learner closes the picker. */
export async function chooseFolder(win: Window): Promise<'ok' | 'cancelled'> {
  try {
    const folder = await (win as PickerWindow).showDirectoryPicker!({ id: 'centum-backup', mode: 'readwrite' });
    await deviceSet('backupFolder', folder);
    return 'ok';
  } catch {
    return 'cancelled';
  }
}

/** The chosen folder, if any. */
export function backupFolder(): Promise<FolderHandle | undefined> {
  return deviceGet<FolderHandle>('backupFolder');
}

/** 'off' with no folder, 'needs-permission' when the browser must ask again, else 'on'. */
export async function autoBackupState(): Promise<AutoBackupState> {
  const folder = await backupFolder();
  if (!folder) return 'off';
  try {
    return (await folder.queryPermission({ mode: 'readwrite' })) === 'granted' ? 'on' : 'needs-permission';
  } catch {
    return 'needs-permission';
  }
}

/** Asks the browser for the folder again (call from a click). */
export async function resumeAutoBackup(): Promise<AutoBackupState> {
  const folder = await backupFolder();
  if (!folder) return 'off';
  try {
    return (await folder.requestPermission({ mode: 'readwrite' })) === 'granted' ? 'on' : 'needs-permission';
  } catch {
    return 'needs-permission';
  }
}

export async function turnOffAutoBackup(): Promise<void> {
  await deviceSet('backupFolder', undefined);
}

/** Records that a backup was made now (by hand or automatically), for the reminder. */
export function recordBackup(now: number): Promise<void> {
  return deviceSet('lastBackupAt', now);
}

export type AutoBackupResult = 'written' | 'skipped' | 'failed' | 'needs-permission' | 'off';

/**
 * Writes a backup of every profile into the chosen folder when there is progress newer than the last backup.
 * One file a day (`centum-backup-all-<date>.json`, or the one profile's name), overwritten through the day.
 */
export async function writeAutoBackup(store: Store, now: number): Promise<AutoBackupResult> {
  try {
    const state = await autoBackupState();
    if (state !== 'on') return state;
    const folder = (await backupFolder())!;
    const { events } = await store.dump();
    const latest = events.reduce((max, e) => Math.max(max, e.at), -Infinity);
    const last = (await deviceGet<number>('lastBackupAt')) ?? null;
    if (events.length === 0 || (last !== null && latest <= last)) return 'skipped';
    const file = await exportBackup(store);
    const writable = await (await folder.getFileHandle(backupFileName(file), { create: true })).createWritable();
    await writable.write(JSON.stringify(file, null, 1));
    await writable.close();
    await recordBackup(now);
    return 'written';
  } catch {
    return 'failed';
  }
}
