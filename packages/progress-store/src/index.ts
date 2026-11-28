import { DEFAULT_DB_NAME } from './config';
import { CentumDb } from './db';
import { createDexieStore } from './dexie';
import { createMemoryStore } from './memory';
import type { Store } from './types';

export { AVATAR_COUNT, DEFAULT_SETTINGS, NICKNAME_MAX_LENGTH } from './config';
export { EVENT_TYPES, UnknownLearnerError } from './types';
export { SUBJECTS, SUBJECT_IDS, chapterIdPattern, subjectByCode, subjectById } from './subjects';
export type { Subject, SubjectHue, SubjectInfo, SubjectStatus } from './subjects';
export type {
  CardGrade,
  ClassLevel,
  Difficulty,
  EventPayloads,
  MissTag,
  TypedEvent,
  XpReason,
  DeviceSettings,
  EventType,
  Learner,
  NewEvent,
  Store,
  StoreDump,
  StoredEvent,
  SubjectId,
  TargetProfile,
} from './types';

export interface OpenStoreOptions {
  /** IndexedDB database name. Tests pass a unique name per test. */
  dbName?: string;
  /** Skip IndexedDB and return the in-memory store (test switch). */
  forceMemory?: boolean;
}

/**
 * Opens the IndexedDB store. If IndexedDB is missing, blocked or fails (private mode, quota, security errors),
 * returns the memory store with `persistent: false` so the app still works and can say progress is not saved.
 */
export async function openStore(opts: OpenStoreOptions = {}): Promise<Store> {
  if (opts.forceMemory) return createMemoryStore();
  let db: CentumDb | undefined;
  try {
    if (typeof indexedDB === 'undefined') throw new Error('indexedDB is not available');
    db = new CentumDb(opts.dbName ?? DEFAULT_DB_NAME);
    await db.open();
  } catch (error) {
    try {
      db?.close();
    } catch {
      // Already unusable.
    }
    console.warn('Progress cannot be saved on this device; using memory only.', error);
    return createMemoryStore();
  }
  return createDexieStore(db, `centum:${opts.dbName ?? DEFAULT_DB_NAME}`);
}

/** Asks the browser not to evict our data, and reports what it said. Never throws. */
export async function requestPersistence(): Promise<'granted' | 'denied' | 'unsupported'> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) return 'unsupported';
    return (await navigator.storage.persist()) ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

export { backupFileName, exportBackup, importBackup, sealBackup, validateBackup } from './backup';
export type { BackupFile, BackupValidation } from './backup';
