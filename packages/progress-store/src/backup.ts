import { z } from 'zod';
import { NICKNAME_MAX_LENGTH } from './config';
import { SUBJECT_IDS } from './subjects';
import { EVENT_TYPES, type ClassLevel, type Store, type StoreDump } from './types';

// Zod 4 compiles fast parsers with `new Function` and first probes whether it may. The site's CSP forbids eval
// (plan 1D Task 1), so the probe would log a policy violation on every page; jitless parsing never probes.
z.config({ jitless: true });

/**
 * The backup file: the only way progress moves between browsers or computers (ADR 0003). Ported from
 * CA_Foundation src/storage/backup.ts with the subject-specific schemas removed, plus a checksum (a damaged or
 * edited file is refused) and merge restores (events are matched by their global uid).
 */

const APP = 'centum';
const SCHEMA_VERSION = 1;

export interface BackupFile extends StoreDump {
  app: 'centum';
  schemaVersion: 1;
  exportedAt: string;
  /** SHA-256 hex of the canonical JSON of the file without this field. */
  checksum: string;
}

export type BackupValidation =
  | {
      ok: true;
      file: BackupFile;
      /** Learner ids are unique in a valid file, so screens can key the list by them (nicknames may repeat). */
      preview: { exportedAt: string; learners: { id: string; nickname: string; classLevel: ClassLevel; events: number }[] };
    }
  | { ok: false; reason: string };

const NOT_CENTUM = 'This file is not a Centum backup. Choose a file named centum-backup-….json.';
const NEWER = 'This backup was made by a newer version of Centum. Reload the page to update, then try again.';
const DAMAGED = 'This backup is damaged or was edited, so it cannot be restored safely. Try another backup file.';
const EMPTY = 'This backup holds no profiles, so there is nothing to restore.';
const CUT_SHORT =
  'This backup file is damaged: it ends part-way, perhaps because the download or copy did not finish. Try another backup file, or back up again on the device it came from.';

/**
 * Text that is not complete JSON but opens like a file Centum wrote (1A review M1). exportBackup always puts the app
 * marker first, so a backup cut short anywhere after its first line still starts this way; foreign JSON does not.
 */
function looksLikeCentum(text: string): boolean {
  return /^\s*\{\s*"app"\s*:\s*"centum"/.test(text);
}

const learnerSchema = z.object({
  id: z.string().min(1),
  nickname: z.string().min(1).max(NICKNAME_MAX_LENGTH),
  classLevel: z.enum(['XI', 'XII']),
  subject: z.enum(SUBJECT_IDS),
  target: z.enum(['board', 'board-jee', 'board-neet', 'board-all']),
  dailyGoalXp: z.union([z.literal(20), z.literal(50), z.literal(100), z.literal(200)]),
  avatar: z.number().int().min(0),
  createdAt: z.number().finite(),
  examDates: z.object({ board: z.string(), 'jee-main': z.string(), neet: z.string() }).partial().optional(),
});

const eventSchema = z.object({
  id: z.number().int().optional(),
  uid: z.string().min(1),
  type: z.enum(EVENT_TYPES),
  learnerId: z.string().min(1),
  at: z.number().finite(),
  payload: z.record(z.string(), z.unknown()),
});

const settingsSchema = z.object({
  theme: z.enum(['system', 'dark', 'light', 'contrast']),
  motion: z.enum(['system', 'reduce', 'full']),
  sound: z.boolean(),
  celebrations: z.boolean(),
  unlockAll: z.boolean(),
  challengeTimer: z.boolean(),
  activeLearnerId: z.string().nullable(),
});

const fileSchema = z.object({
  app: z.literal(APP),
  schemaVersion: z.literal(SCHEMA_VERSION),
  exportedAt: z.string().min(1),
  checksum: z.string().regex(/^[0-9a-f]{64}$/),
  learners: z.array(learnerSchema),
  events: z.array(eventSchema),
  settings: settingsSchema,
});

/** JSON with object keys sorted at every level, so the same data always gives the same text. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function withoutChecksum(file: Omit<BackupFile, 'checksum'> & { checksum?: string }): Omit<BackupFile, 'checksum'> {
  const rest = { ...file };
  delete rest.checksum;
  return rest;
}

/** Adds (or replaces) the checksum of a backup file. */
export async function sealBackup(file: Omit<BackupFile, 'checksum'> & { checksum?: string }): Promise<BackupFile> {
  const body = withoutChecksum(file);
  return { ...body, checksum: await sha256Hex(canonical(body)) };
}

/** All learners, or just one learner and their events. Settings are this device's. */
export async function exportBackup(store: Store, learnerId?: string): Promise<BackupFile> {
  const dump = await store.dump();
  const learners = learnerId === undefined ? dump.learners : dump.learners.filter((l) => l.id === learnerId);
  const events = learnerId === undefined ? dump.events : dump.events.filter((e) => e.learnerId === learnerId);
  // Seal exactly what validateBackup rebuilds: the schema drops unknown keys, and stored data that no longer fits
  // the schema fails here, at export time, instead of on the day the student needs to restore.
  const body = fileSchema.omit({ checksum: true }).parse({
    app: APP,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    learners,
    events,
    settings: dump.settings,
  });
  return sealBackup(body as Omit<BackupFile, 'checksum'>);
}

/** centum-backup-<nickname or "all">-<YYYY-MM-DD>.json */
export function backupFileName(file: BackupFile): string {
  const who =
    file.learners.length === 1
      ? (file.learners[0]?.nickname ?? 'all')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'learner'
      : 'all';
  return `centum-backup-${who}-${file.exportedAt.slice(0, 10)}.json`;
}

/** Checks a backup (parsed JSON or the file's text) and describes what it holds. Never throws. */
export async function validateBackup(json: unknown): Promise<BackupValidation> {
  let raw: unknown = json;
  if (typeof raw === 'string') {
    const text = raw;
    try {
      raw = JSON.parse(text);
    } catch {
      return { ok: false, reason: looksLikeCentum(text) ? CUT_SHORT : NOT_CENTUM };
    }
  }
  if (raw === null || typeof raw !== 'object' || (raw as { app?: unknown }).app !== APP) return { ok: false, reason: NOT_CENTUM };
  const version = (raw as { schemaVersion?: unknown }).schemaVersion;
  if (typeof version === 'number' && version > SCHEMA_VERSION) return { ok: false, reason: NEWER };

  const parsed = fileSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, reason: DAMAGED };
  const file = parsed.data as BackupFile;
  if ((await sealBackup(file)).checksum !== file.checksum) return { ok: false, reason: DAMAGED };

  if (file.learners.length === 0) return { ok: false, reason: EMPTY };
  const learnerIds = new Set(file.learners.map((l) => l.id));
  const uids = new Set(file.events.map((e) => e.uid));
  if (learnerIds.size !== file.learners.length || uids.size !== file.events.length) return { ok: false, reason: DAMAGED };
  if (file.events.some((e) => !learnerIds.has(e.learnerId))) return { ok: false, reason: DAMAGED };

  return {
    ok: true,
    file,
    preview: {
      exportedAt: file.exportedAt,
      learners: file.learners.map((l) => ({
        id: l.id,
        nickname: l.nickname,
        classLevel: l.classLevel,
        events: file.events.filter((e) => e.learnerId === l.id).length,
      })),
    },
  };
}

/**
 * Restores a backup. 'merge' adds learners and events this device does not have (matched by id and uid) and keeps
 * this device's settings; 'replace' makes the store exactly the file. An invalid file throws and changes nothing.
 */
export async function importBackup(store: Store, file: BackupFile, mode: 'merge' | 'replace'): Promise<{ learnersAdded: number; eventsAdded: number }> {
  const checked = await validateBackup(file);
  if (!checked.ok) throw new Error(checked.reason);
  const dump: StoreDump = { learners: checked.file.learners, events: checked.file.events, settings: checked.file.settings };
  if (mode === 'merge') return store.mergeIn(dump);
  await store.replaceAll(dump);
  return { learnersAdded: dump.learners.length, eventsAdded: dump.events.length };
}
