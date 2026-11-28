import { describe, expect, it, vi } from 'vitest';
import { allSaved, downloadFiles, fetchOfflinePacks, OFFLINE_PACKS_URL, savedSubjects, subjectSummary, subjectUrls, SUBJECTS_RECORD_URL } from './offlinePacks';

/** Plan 1D Task 6. Ported from CA_Foundation tests/unit/pwa/offlinePacks.test.ts: papers became subjects. */
const LISTING = {
  version: 'abc123def456',
  chunkDir: '/_next/static/chunks/',
  chapters: {
    'phy12-03': { subject: 'physics', bytes: 1000, files: ['a.js', 'shared.js'] },
    'phy12-04': { subject: 'physics', bytes: 500, files: ['b.js', 'shared.js'] },
    'mat12-01': { subject: 'maths', bytes: 200, files: ['m.js'] },
  },
};
const fetchJson = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

describe('fetchOfflinePacks', () => {
  it('reads the pack index and expands file names to URLs', async () => {
    const f = fetchJson(LISTING);
    const packs = await fetchOfflinePacks(f as unknown as typeof fetch);
    expect(f).toHaveBeenCalledWith(OFFLINE_PACKS_URL);
    expect(packs.chapters['phy12-03']).toEqual({ subject: 'physics', bytes: 1000, urls: ['/_next/static/chunks/a.js', '/_next/static/chunks/shared.js'] });
  });

  it('rejects a missing or malformed index', async () => {
    await expect(fetchOfflinePacks(fetchJson({}, 404) as unknown as typeof fetch)).rejects.toThrow();
    await expect(fetchOfflinePacks(fetchJson({ version: 'x', chunkDir: '/c/', chapters: { a: { subject: 'physics', files: [1] } } }) as unknown as typeof fetch)).rejects.toThrow();
  });
});

describe('subjects', () => {
  it('lists every file of a subject once and sums its chapters', async () => {
    const packs = await fetchOfflinePacks(fetchJson(LISTING) as unknown as typeof fetch);
    expect(subjectUrls(packs, 'physics')).toEqual(['/_next/static/chunks/a.js', '/_next/static/chunks/shared.js', '/_next/static/chunks/b.js']);
    expect(subjectSummary(packs, 'physics')).toEqual({ chapters: 2, bytes: 1500 });
    expect(subjectSummary(packs, 'biology')).toEqual({ chapters: 0, bytes: 0 });
  });

  it('reads the subjects the worker recorded, and whether every file is still saved', async () => {
    const record = new Response(JSON.stringify({ subjects: ['physics', 7] }));
    const caches = { match: vi.fn(async (url: string) => (url === SUBJECTS_RECORD_URL ? record : url.endsWith('a.js') ? new Response('') : undefined)) };
    expect(await savedSubjects(caches)).toEqual(['physics']);
    expect(await allSaved(['/_next/static/chunks/a.js'], caches)).toBe(true);
    expect(await allSaved(['/_next/static/chunks/a.js', '/_next/static/chunks/b.js'], caches)).toBe(false);
  });
});

describe('downloadFiles', () => {
  it('posts CACHE_URLS with the subject, reports progress and resolves with the failed URLs', async () => {
    const progress = vi.fn();
    const worker = {
      postMessage: vi.fn((message: { type: string; urls: string[]; subject: string }, [port]: MessagePort[]) => {
        expect(message).toEqual({ type: 'CACHE_URLS', urls: ['/x.js', '/y.js'], subject: 'physics' });
        port!.postMessage({ type: 'CACHE_PROGRESS', done: 1, total: 2 });
        port!.postMessage({ type: 'CACHE_DONE', failed: ['/y.js'] });
      }),
    };
    await expect(downloadFiles(worker as unknown as Pick<ServiceWorker, 'postMessage'>, 'physics', ['/x.js', '/y.js'], progress)).resolves.toEqual(['/y.js']);
    expect(progress).toHaveBeenCalledWith({ done: 1, total: 2 });
  });

  it('rejects when the worker stops answering', async () => {
    await expect(downloadFiles({ postMessage: vi.fn() }, 'physics', ['/x.js'], vi.fn(), 20)).rejects.toThrow(/stopped answering/);
  });
});
