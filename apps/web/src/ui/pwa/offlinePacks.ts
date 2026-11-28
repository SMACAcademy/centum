import { withBase } from '@/config/basePath';
import { DOWNLOAD_IDLE_TIMEOUT_MS } from './config';

/**
 * The page's side of offline subjects (plan 1D Task 6). Ported from CA_Foundation src/ui/pwa/offlinePacks.ts:
 * papers became subjects, and a chapter's pack is code only.
 */

/** Written by scripts/build-sw.mjs next to the worker, and saved by it at install. */
export const OFFLINE_PACKS_URL = withBase('/offline-packs.1.json');
/** Where the worker records the subjects saved for offline use (see apps/web/src/sw/sw.template.js). */
export const SUBJECTS_RECORD_URL = withBase('/__offline/subjects.json');

export interface ChapterPackInfo {
  subject: string;
  bytes: number;
  urls: string[];
}

/** Each chapter's code that the worker does not save at install, with its subject and size. */
export interface OfflinePacks {
  version: string;
  chapters: Record<string, ChapterPackInfo>;
}

export interface DownloadProgress {
  done: number;
  total: number;
}

type WorkerReply = { type: 'CACHE_PROGRESS'; done: number; total: number } | { type: 'CACHE_DONE'; failed: unknown[] };

interface PacksListing {
  version: string;
  chunkDir: string;
  chapters: Record<string, { subject: string; bytes: number; files: string[] }>;
}

const isStrings = (value: unknown): value is string[] => Array.isArray(value) && value.every((v) => typeof v === 'string');

function isPacksListing(value: unknown): value is PacksListing {
  if (typeof value !== 'object' || value === null) return false;
  const { version, chunkDir, chapters } = value as Record<string, unknown>;
  if (typeof version !== 'string' || typeof chunkDir !== 'string' || typeof chapters !== 'object' || chapters === null) return false;
  return Object.values(chapters).every((c) => {
    const { subject, bytes, files } = (c ?? {}) as Record<string, unknown>;
    return typeof subject === 'string' && typeof bytes === 'number' && isStrings(files);
  });
}

/** Reads the pack index; rejects when it is missing (a development server) or malformed. */
export async function fetchOfflinePacks(fetchFn: typeof fetch = fetch): Promise<OfflinePacks> {
  const response = await fetchFn(OFFLINE_PACKS_URL);
  if (!response.ok) throw new Error(`${OFFLINE_PACKS_URL} answered ${response.status}`);
  const json: unknown = await response.json();
  if (!isPacksListing(json)) throw new Error(`${OFFLINE_PACKS_URL} is not a list of chapter packs`);
  // The index is written without the base path; the worker and the browser ask for files with it.
  const chapters = Object.fromEntries(
    Object.entries(json.chapters).map(([id, c]) => [id, { subject: c.subject, bytes: c.bytes, urls: c.files.map((f) => withBase(`${json.chunkDir}${f}`)) }]),
  );
  return { version: json.version, chapters };
}

/** The pack index, when this browser can save subjects: it has service workers and Cache Storage, and the build wrote the index. */
export async function offlinePacksHere(): Promise<OfflinePacks | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || typeof caches === 'undefined') return null;
  try {
    return await fetchOfflinePacks();
  } catch {
    return null;
  }
}

/** Every code URL of a subject's chapters, each once. */
export function subjectUrls(packs: OfflinePacks, subject: string): string[] {
  return [...new Set(Object.values(packs.chapters).flatMap((c) => (c.subject === subject ? c.urls : [])))];
}

/** How many chapters a subject has packs for, and their bytes (a shared chunk may count twice: an upper bound). */
export function subjectSummary(packs: OfflinePacks, subject: string): { chapters: number; bytes: number } {
  const mine = Object.values(packs.chapters).filter((c) => c.subject === subject);
  return { chapters: mine.length, bytes: mine.reduce((sum, c) => sum + c.bytes, 0) };
}

/** True when every URL is in the device's caches (saved by a download or by opening the chapter). */
export async function allSaved(urls: readonly string[], cacheStorage: Pick<CacheStorage, 'match'> = caches): Promise<boolean> {
  const hits = await Promise.all(urls.map((url) => cacheStorage.match(url, { ignoreSearch: true, ignoreVary: true })));
  return hits.every((hit) => hit !== undefined);
}

/** The subjects the worker recorded as saved; none when there is no record. */
export async function savedSubjects(cacheStorage: Pick<CacheStorage, 'match'> = caches): Promise<string[]> {
  try {
    const record = await cacheStorage.match(SUBJECTS_RECORD_URL);
    const subjects: unknown = record ? ((await record.json()) as { subjects?: unknown }).subjects : [];
    return Array.isArray(subjects) ? subjects.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Asks the service worker to save `urls`, the files of `subject` (a CACHE_URLS message answered on a MessageChannel),
 * reporting progress. The worker records the subject once every file is saved. Resolves with the URLs it could not
 * save; rejects when it stays silent for `idleMs` (stopped by the browser, say).
 */
export function downloadFiles(
  worker: Pick<ServiceWorker, 'postMessage'>,
  subject: string,
  urls: readonly string[],
  onProgress: (progress: DownloadProgress) => void,
  idleMs: number = DOWNLOAD_IDLE_TIMEOUT_MS,
): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      clearTimeout(timer);
      channel.port1.close();
    };
    const waitForWorker = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        finish();
        reject(new Error('The service worker stopped answering during the download'));
      }, idleMs);
    };
    channel.port1.onmessage = (event: MessageEvent<WorkerReply | null>) => {
      const reply = event.data;
      if (reply?.type === 'CACHE_PROGRESS') {
        waitForWorker();
        onProgress({ done: reply.done, total: reply.total });
      } else if (reply?.type === 'CACHE_DONE') {
        finish();
        resolve(reply.failed.filter((u): u is string => typeof u === 'string'));
      }
    };
    waitForWorker();
    worker.postMessage({ type: 'CACHE_URLS', urls: [...urls], subject }, [channel.port2]);
  });
}
