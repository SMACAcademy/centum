import { DEVICE_DB_NAME } from './config';

/**
 * A tiny key-value store for facts about this device, not about a learner (plan 1D Task 7): the auto-backup folder,
 * when the last backup was made, the reminder's snooze and whether persistence was asked for. It is a separate
 * IndexedDB database, so these never travel in a backup file or arrive with a restore. A folder handle can only be
 * kept in IndexedDB, not in localStorage.
 *
 * Values are also kept in memory for this page load, so a value IndexedDB cannot hold (or a browser without
 * IndexedDB) still works until the page closes.
 */
export type DeviceKey = 'backupFolder' | 'lastBackupAt' | 'reminderSnoozedUntil' | 'persistAsked' | 'autoBackupFailedAt';

const STORE = 'kv';
const memory = new Map<DeviceKey, unknown>();
let opening: Promise<IDBDatabase | null> | null = null;

function open(): Promise<IDBDatabase | null> {
  opening ??= new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const request = indexedDB.open(DEVICE_DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return opening;
}

function run<T>(mode: IDBTransactionMode, act: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  return open().then(
    (db) =>
      new Promise<T | undefined>((resolve) => {
        if (!db) return resolve(undefined);
        try {
          const request = act(db.transaction(STORE, mode).objectStore(STORE));
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => resolve(undefined);
        } catch {
          resolve(undefined);
        }
      }),
  );
}

/** The value kept under `key`, or undefined. Never throws. */
export async function deviceGet<T>(key: DeviceKey): Promise<T | undefined> {
  if (memory.has(key)) return memory.get(key) as T;
  const value = await run<unknown>('readonly', (s) => s.get(key));
  if (value !== undefined) memory.set(key, value);
  return value as T | undefined;
}

/** Keeps `value` under `key` (undefined removes it). Never throws. */
export async function deviceSet(key: DeviceKey, value: unknown): Promise<void> {
  if (value === undefined) {
    memory.delete(key);
    await run('readwrite', (s) => s.delete(key));
    return;
  }
  memory.set(key, value);
  await run('readwrite', (s) => s.put(value, key));
}

/** Forgets every value (tests, and a future "forget this device" control). */
export async function deviceReset(): Promise<void> {
  memory.clear();
  await run('readwrite', (s) => s.clear());
}
