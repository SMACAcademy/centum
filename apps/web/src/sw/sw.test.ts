// @vitest-environment node
/**
 * Plan 1D Task 3. Ported from CA_Foundation tests/unit/pwa/sw.test.ts: topics are chapters and papers are
 * subjects. Chapters have no pages of their own (they are query routes of /learn/chapter/), so a chapter's
 * pack is code only. The worker is built from the template by scripts/build-sw.mjs on a temporary export and
 * run in node:vm with fake caches, fetch and clients.
 */
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error -- scripts/build-sw.mjs is plain JavaScript with no type declarations.
import { buildServiceWorker, CHAPTER_MARKER_PREFIX } from '../../../../scripts/build-sw.mjs';

const ORIGIN = 'https://app.test';
/** The base path the site has on GitHub Pages. */
const PAGES_BASE = '/centum';
const CHUNKS = '/_next/static/chunks/';
const RECORD = '/__offline/subjects.json';
/** The chapter route's page; it names the chunk that holds the registry's chapter loader. */
const CHAPTER_PAGE = '<main>chapter page</main><script src="/_next/static/chunks/registry.js"></script>';

type CacheKey = string | { url: string; headers?: Record<string, string> | Headers };

/**
 * Just enough of the Cache Storage API: entries are matched by path, and by query too unless
 * ignoreSearch. A stored response with a Vary header only matches a request that sends none of the
 * varied headers, unless ignoreVary (entries were saved from requests without headers).
 */
class FakeCache {
  entries = new Map<string, Response>();
  /** Makes put() throw, as it does when storage is full. */
  failPut = false;
  private keyOf(request: CacheKey, ignoreSearch: boolean): string {
    const url = new URL(typeof request === 'string' ? request : request.url, ORIGIN);
    return ignoreSearch ? url.pathname : url.pathname + url.search;
  }
  put(request: CacheKey, response: Response): Promise<void> {
    if (this.failPut) return Promise.reject(new Error('QuotaExceededError'));
    this.entries.set(this.keyOf(request, false), response);
    return Promise.resolve();
  }
  match(request: CacheKey, options?: { ignoreSearch?: boolean; ignoreVary?: boolean }): Promise<Response | undefined> {
    const ignoreSearch = options?.ignoreSearch === true;
    const wanted = this.keyOf(request, ignoreSearch);
    const headers = typeof request === 'string' ? undefined : request.headers;
    const sent: Record<string, string | undefined> =
      headers instanceof Headers ? Object.fromEntries(headers.entries()) : ((headers as Record<string, string> | undefined) ?? {});
    for (const [key, value] of this.entries) {
      if ((ignoreSearch ? new URL(key, ORIGIN).pathname : key) !== wanted) continue;
      const varied = (value.headers.get('vary') ?? '').split(',').map((h) => h.trim().toLowerCase()).filter(Boolean);
      if (options?.ignoreVary !== true && varied.some((h) => sent[h] !== undefined)) continue;
      return Promise.resolve(value.clone());
    }
    return Promise.resolve(undefined);
  }
}

class FakeCacheStorage {
  stores = new Map<string, FakeCache>();
  open(name: string): Promise<FakeCache> {
    let store = this.stores.get(name);
    if (!store) this.stores.set(name, (store = new FakeCache()));
    return Promise.resolve(store);
  }
  keys(): Promise<string[]> {
    return Promise.resolve([...this.stores.keys()]);
  }
  delete(name: string): Promise<boolean> {
    return Promise.resolve(this.stores.delete(name));
  }
}

type Handler = (event: unknown) => void;
type Port = { postMessage: (message: unknown) => void };
type FetchFn = (url: string, init?: unknown) => Promise<Response | object>;

interface Harness {
  version: string;
  /** The name of this version's cache. */
  cacheName: string;
  caches: FakeCacheStorage;
  claim: ReturnType<typeof vi.fn>;
  skipWaiting: ReturnType<typeof vi.fn>;
  fetch: ReturnType<typeof vi.fn<FetchFn>>;
  install: () => Promise<void>;
  activate: () => Promise<void>;
  /** Dispatches a message event; resolves when the work it handed to waitUntil (if any) settles. */
  message: (data: unknown, extra?: { ports?: Port[]; source?: Port }) => Promise<unknown>;
  /** Runs a fetch event; resolves to the response, or undefined when the worker did not respond. */
  request: (url: string, init?: { method?: string; mode?: string; headers?: Record<string, string> }) => Promise<Response | undefined>;
}

// Every test writes and builds a small export on the real disk: under 0.2 s alone, but over 5 s once when the disk was
// busy with an install (23 Dec). The limit only has to catch a hang.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

let outDir: string;
/** The base path of the worker built last ('' at a domain's root). */
let base = '';

async function put(relPath: string, content: string): Promise<void> {
  const full = join(outDir, relPath);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content);
}

/** Builds the worker for the export in outDir (under `base`) and runs it in a fresh context. */
async function load(options: { base?: string } = {}): Promise<Harness> {
  base = options.base ?? '';
  const { version } = (await buildServiceWorker(outDir, { basePath: base })) as { version: string };
  const source = await readFile(join(outDir, 'sw.js'), 'utf8');

  const handlers = new Map<string, Handler>();
  const caches = new FakeCacheStorage();
  const claim = vi.fn(() => Promise.resolve());
  const skipWaiting = vi.fn();
  const fetchMock = vi.fn<FetchFn>(() => Promise.resolve(new Response('network', { status: 200 })));
  const self = {
    addEventListener: (type: string, handler: Handler) => handlers.set(type, handler),
    location: { origin: ORIGIN },
    clients: { claim },
    skipWaiting,
  };
  runInNewContext(source, { self, caches, fetch: fetchMock, Response, URL });

  /**
   * Like a browser, refuses waitUntil and respondWith once the listener has returned
   * (InvalidStateError); the specification allows some later calls but older engines do not.
   */
  const dispatch = (type: string, event: Record<string, unknown>) => {
    let dispatching = true;
    const guarded = (name: string) => (p: Promise<unknown>) => {
      if (!dispatching) throw new DOMException(`${name} called after the event listener returned`, 'InvalidStateError');
      (event[`on${name}`] as (p: Promise<unknown>) => void)(p);
    };
    try {
      handlers.get(type)?.({ ...event, waitUntil: guarded('waitUntil'), respondWith: guarded('respondWith') });
    } finally {
      dispatching = false;
    }
  };

  const lifecycle = async (type: 'install' | 'activate') => {
    let pending: Promise<unknown> = Promise.resolve();
    dispatch(type, { onwaitUntil: (p: Promise<unknown>) => (pending = p) });
    await pending;
  };

  return {
    version,
    cacheName: `centum-${version}`,
    caches,
    claim,
    skipWaiting,
    fetch: fetchMock,
    install: () => lifecycle('install'),
    activate: () => lifecycle('activate'),
    message: (data, extra = {}) => {
      let pending: Promise<unknown> = Promise.resolve();
      dispatch('message', { data, ports: extra.ports ?? [], source: extra.source ?? null, onwaitUntil: (p: Promise<unknown>) => (pending = p) });
      return pending;
    },
    request: async (url, init = {}) => {
      let responded: Promise<Response> | undefined;
      const extended: Promise<unknown>[] = [];
      dispatch('fetch', {
        request: { method: init.method ?? 'GET', url, mode: init.mode ?? 'cors', headers: new Headers(init.headers ?? {}) },
        onrespondWith: (p: Promise<Response>) => (responded = p),
        onwaitUntil: (p: Promise<unknown>) => extended.push(p),
      });
      const response = await responded;
      // A rejected waitUntil promise would be an unhandled error in the worker, so it must settle.
      await Promise.all(extended);
      return response;
    },
  };
}

/** A same-origin response as a browser reports it (a constructed Response has type 'default'). */
function basic(body: string, init?: ResponseInit): Response {
  return Object.defineProperty(new Response(body, init), 'type', { value: 'basic' });
}

/** A same-origin 200 that came through a redirect; its clones are redirected too. */
function redirectedBasic(body: string): Response {
  const make = (): Response => {
    const response = basic(body);
    Object.defineProperty(response, 'redirected', { value: true });
    response.clone = make;
    return response;
  };
  return make();
}

/** Answers like the host: the exported file at the URL's path, under the base path when there is one. */
async function fromDisk(url: unknown): Promise<Response> {
  let path = new URL(typeof url === 'string' ? url : (url as { url: string }).url, ORIGIN).pathname;
  if (base && path.startsWith(`${base}/`)) path = path.slice(base.length);
  return basic(await readFile(join(outDir, ...path.replace(/^\//, '').split('/')), 'utf8'));
}

async function text(response: Response | undefined): Promise<string> {
  if (!response) throw new Error('the worker did not respond');
  return response.text();
}

/** The record of downloaded subjects in `cache`, or undefined when there is none. */
async function record(cache: FakeCache, at = RECORD): Promise<unknown> {
  const saved = await cache.match(at);
  return saved ? ((await saved.json()) as unknown) : undefined;
}

/** The code of a built chunk: a chapter's own (`owner` is 'subject:id', its marker) or code chapters share (''). */
function chunkCode(file: string, owner: string): string {
  return owner ? `(globalThis.TURBOPACK||[]).push([{marker:()=>"${CHAPTER_MARKER_PREFIX}${owner}"}]);/* ${file} */` : `function sharedByChapters(){}/* ${file} */`;
}

/**
 * Writes chapter chunks as the export holds them. `chunks` maps a chunk's file name to its owner (see
 * chunkCode); `lists` are the registry loader's lists of file names, written into registry.js, which the
 * chapter page names. Only the loader names the chapter chunks, so the build keeps them out of the shell.
 */
async function putChapters(chunks: Record<string, string>, lists: string[][]): Promise<void> {
  for (const [file, owner] of Object.entries(chunks)) await put(`_next/static/chunks/${file}`, chunkCode(file, owner));
  await put('_next/static/chunks/registry.js', lists.map((list) => `load([${list.map((f) => `"static/chunks/${f}"`).join(',')}])`).join(';'));
}

const P03 = `${CHUNKS}p03.js`;
const P04 = `${CHUNKS}p04.js`;
const C01 = `${CHUNKS}c01.js`;
const SHARED = `${CHUNKS}shared.js`;

/** Two physics chapters that share a chunk, and a chemistry chapter. */
function putThreeChapters(): Promise<void> {
  return putChapters(
    { 'p03.js': 'physics:phy12-03', 'p04.js': 'physics:phy12-04', 'c01.js': 'chemistry:che12-01', 'shared.js': '' },
    [['p03.js', 'shared.js'], ['p04.js', 'shared.js'], ['c01.js']],
  );
}

function port(): Port & { received: unknown[] } {
  const received: unknown[] = [];
  return { received, postMessage: (message) => received.push(message) };
}

const quiet = { ports: [{ postMessage: () => {} }] };

beforeEach(async () => {
  outDir = await mkdtemp(join(tmpdir(), 'centum-swrun-'));
  base = '';
  await put('index.html', 'home page');
  await put('offline/index.html', 'offline page');
  await put('learn/chapter/index.html', CHAPTER_PAGE);
  await put('_next/static/chunks/registry.js', 'load()');
  await put('_next/static/chunks/app.js', 'js');
});

afterEach(async () => {
  await rm(outDir, { recursive: true, force: true });
});

describe('service worker: install and activate', () => {
  it('saves every file in a cache named for the version, without skipping the wait', async () => {
    const sw = await load();
    sw.fetch.mockImplementation((url) => Promise.resolve(new Response(`body of ${url}`)));
    await sw.install();

    const cache = await sw.caches.open(sw.cacheName);
    expect([...cache.entries.keys()].sort()).toEqual([
      '/_next/static/chunks/app.js',
      '/_next/static/chunks/registry.js',
      '/index.html',
      '/learn/chapter/index.html',
      '/offline-packs.1.json',
      '/offline/index.html',
    ]);
    expect(sw.skipWaiting).not.toHaveBeenCalled();
  });

  it('saves a large precache in chunks of 20', async () => {
    for (let i = 0; i < 45; i++) await put(`_next/static/chunks/c${String(i).padStart(2, '0')}.js`, `c${i}`);
    const sw = await load();
    let inFlight = 0;
    let peak = 0;
    sw.fetch.mockImplementation(async (url) => {
      inFlight++;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 1));
      inFlight--;
      return new Response(`body of ${url}`);
    });
    await sw.install();
    expect(peak).toBeLessThanOrEqual(20);
    expect((await sw.caches.open(sw.cacheName)).entries.size).toBe(51);
  }, 30_000); // 45 files through an in-memory cache: about 1 s alone, over 5 s beside the release check's other steps

  it('stores a redirected response as a plain copy, because a redirected one cannot answer a navigation', async () => {
    const sw = await load();
    sw.fetch.mockImplementation((url) =>
      Promise.resolve(
        url === '/learn/chapter/index.html'
          ? { ok: true, status: 200, statusText: 'OK', redirected: true, headers: new Headers(), blob: () => Promise.resolve(new Blob(['moved page'])) }
          : new Response(`body of ${url}`),
      ),
    );
    await sw.install();
    const stored = (await sw.caches.open(sw.cacheName)).entries.get('/learn/chapter/index.html');
    expect(stored).toBeInstanceOf(Response);
    expect(stored?.redirected).toBe(false);
    expect(await stored?.text()).toBe('moved page');
  });

  it('tries a failed chunk once more, then gives up the install', async () => {
    const sw = await load();
    let failures = 0;
    sw.fetch.mockImplementation((url) => {
      if (url === '/index.html' && failures++ === 0) return Promise.reject(new TypeError('network'));
      return Promise.resolve(new Response(`body of ${url}`));
    });
    await expect(sw.install()).resolves.toBeUndefined();

    sw.fetch.mockImplementation((url) => Promise.resolve(url === '/index.html' ? new Response('', { status: 500 }) : new Response('ok')));
    await expect(sw.install()).rejects.toThrow(/500/);
  });

  it('on activation removes older centum- caches, keeps caches of any other prefix and takes control of open pages', async () => {
    const sw = await load();
    await sw.caches.open('centum-oldversion00');
    await sw.caches.open('fl-oldversion00');
    await sw.caches.open('something-else');
    await sw.caches.open(sw.cacheName);
    await sw.activate();
    expect(await sw.caches.keys()).toEqual(['fl-oldversion00', 'something-else', sw.cacheName]);
    expect(sw.claim).toHaveBeenCalledTimes(1);
  });

  it('skips waiting only when the page asks', async () => {
    const sw = await load();
    await sw.message({ type: 'SOMETHING_ELSE' });
    await sw.message(undefined);
    await sw.install();
    expect(sw.skipWaiting).not.toHaveBeenCalled();
    await sw.message({ type: 'SKIP_WAITING' });
    expect(sw.skipWaiting).toHaveBeenCalledTimes(1);
  });
});

describe('service worker: fetch', () => {
  async function installed(): Promise<Harness> {
    const sw = await load();
    sw.fetch.mockImplementation(fromDisk);
    await sw.install();
    sw.fetch.mockClear();
    sw.fetch.mockImplementation(() => Promise.reject(new TypeError('offline')));
    return sw;
  }

  it('serves pages from the saved copy of their folder, ignoring any query', async () => {
    const sw = await installed();
    const nav = { mode: 'navigate' };
    expect(await text(await sw.request(`${ORIGIN}/`, nav))).toBe('home page');
    expect(await text(await sw.request(`${ORIGIN}/learn/chapter/?id=phy12-03`, nav))).toBe(CHAPTER_PAGE);
    expect(await text(await sw.request(`${ORIGIN}/learn/chapter?id=phy12-04`, nav))).toBe(CHAPTER_PAGE);
    expect(await text(await sw.request(`${ORIGIN}/learn/chapter/`, nav))).toBe(CHAPTER_PAGE);
    expect(await text(await sw.request(`${ORIGIN}/learn/chapter/index.html`, nav))).toBe(CHAPTER_PAGE);
    expect(sw.fetch).not.toHaveBeenCalled();
  });

  it('shows the offline page for an unknown address when the network is down', async () => {
    const sw = await installed();
    expect(await text(await sw.request(`${ORIGIN}/never-saved/`, { mode: 'navigate' }))).toBe('offline page');
  });

  it('asks the network for an unknown page when online, and does not save it', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation(() => Promise.resolve(basic('fresh from the network')));
    expect(await text(await sw.request(`${ORIGIN}/never-saved/`, { mode: 'navigate' }))).toBe('fresh from the network');
    const keys = [...(await sw.caches.open(sw.cacheName)).entries.keys()];
    expect(keys.filter((k) => k.startsWith('/never-saved'))).toEqual([]);
  });

  it('answers a route’s __next._full.txt from its saved index.txt, which the build saves instead', async () => {
    await put('progress/index.txt', 'progress payload');
    await put('progress/__next._full.txt', 'progress payload');
    const sw = await load();
    sw.fetch.mockImplementation((url) => Promise.resolve(basic(`body of ${url}`)));
    await sw.install();
    const cache = await sw.caches.open(sw.cacheName);
    expect([...cache.entries.keys()]).toContain('/progress/index.txt');
    expect([...cache.entries.keys()]).not.toContain('/progress/__next._full.txt');
    sw.fetch.mockImplementation(() => Promise.reject(new TypeError('offline')));
    expect(await text(await sw.request(`${ORIGIN}/progress/__next._full.txt?_rsc=1`))).toBe('body of /progress/index.txt');
  });

  it('serves a prefetch like any other request and saves no page for it', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation((url) => Promise.resolve(basic(typeof url === 'string' ? `page ${url}` : 'payload')));
    const prefetches: Record<string, string>[] = [{ 'Next-Router-Prefetch': '1', RSC: '1' }, { Purpose: 'prefetch' }, { 'Sec-Purpose': 'prefetch;prerender' }];
    for (const headers of prefetches) expect(await text(await sw.request(`${ORIGIN}/notes/__next._tree.txt?_rsc=1`, { headers }))).toBe('payload');
    const cache = await sw.caches.open(sw.cacheName);
    expect([...cache.entries.keys()]).toContain('/notes/__next._tree.txt?_rsc=1');
    expect([...cache.entries.keys()]).not.toContain('/notes/index.html');
    // No page was fetched by its address: only the requests themselves went out.
    expect(sw.fetch.mock.calls.filter(([url]) => typeof url === 'string')).toEqual([]);

    // A prefetch of a saved file is answered from the saved copy.
    sw.fetch.mockClear();
    expect(await text(await sw.request(`${ORIGIN}/_next/static/chunks/app.js`, { headers: { 'Next-Router-Prefetch': '1' } }))).toBe('js');
    expect(sw.fetch).not.toHaveBeenCalled();
  });

  it('serves saved files first, whatever their query', async () => {
    const sw = await installed();
    expect(await text(await sw.request(`${ORIGIN}/_next/static/chunks/app.js`))).toBe('js');
    expect(await text(await sw.request(`${ORIGIN}/_next/static/chunks/app.js?_rsc=abc`))).toBe('js');
    expect(sw.fetch).not.toHaveBeenCalled();
  });

  it('saves a chapter’s code the first time it is opened, so the chapter opens offline afterwards', async () => {
    await putThreeChapters();
    const sw = await installed();
    sw.fetch.mockImplementation(fromDisk);
    expect(await text(await sw.request(`${ORIGIN}${P03}`))).toBe(chunkCode('p03.js', 'physics:phy12-03'));
    sw.fetch.mockImplementation(() => Promise.reject(new TypeError('offline')));
    expect(await text(await sw.request(`${ORIGIN}${P03}`))).toBe(chunkCode('p03.js', 'physics:phy12-03'));
  });

  it('saves a new same-origin file after a successful network fetch, but not a failed one', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation(() => Promise.resolve(basic('late file')));
    expect(await text(await sw.request(`${ORIGIN}/late.txt`))).toBe('late file');
    sw.fetch.mockImplementation(() => Promise.resolve(basic('missing', { status: 404 })));
    expect((await sw.request(`${ORIGIN}/missing.txt`))?.status).toBe(404);

    const cache = await sw.caches.open(sw.cacheName);
    expect([...cache.entries.keys()]).toContain('/late.txt');
    expect([...cache.entries.keys()]).not.toContain('/missing.txt');
  });

  it('does not save a partial (206) response, and still returns it', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation(() => Promise.resolve(basic('partial', { status: 206 })));
    const response = await sw.request(`${ORIGIN}/clip.mp4`);
    expect(response?.status).toBe(206);
    expect([...(await sw.caches.open(sw.cacheName)).entries.keys()]).not.toContain('/clip.mp4');
  });

  it('does not save an opaque response, and still returns it', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation(() => Promise.resolve(Object.defineProperty(new Response('opaque body'), 'type', { value: 'opaque' })));
    expect(await text(await sw.request(`${ORIGIN}/opaque.js`))).toBe('opaque body');
    expect([...(await sw.caches.open(sw.cacheName)).entries.keys()]).not.toContain('/opaque.js');
  });

  it('saves a cross-origin-readable (cors) 200 response', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation(() => Promise.resolve(Object.defineProperty(new Response('cors body'), 'type', { value: 'cors' })));
    await sw.request(`${ORIGIN}/font.woff2`);
    expect([...(await sw.caches.open(sw.cacheName)).entries.keys()]).toContain('/font.woff2');
  });

  it('still returns the network response when saving a copy fails (storage full)', async () => {
    const sw = await installed();
    (await sw.caches.open(sw.cacheName)).failPut = true;
    sw.fetch.mockImplementation(() => Promise.resolve(basic('late file')));
    expect(await text(await sw.request(`${ORIGIN}/late.txt`))).toBe('late file');
  });

  it('stores a redirected runtime response as a plain copy', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation(() => Promise.resolve(redirectedBasic('moved file')));
    expect(await text(await sw.request(`${ORIGIN}/moved.txt`))).toBe('moved file');
    const stored = (await sw.caches.open(sw.cacheName)).entries.get('/moved.txt');
    expect(stored?.redirected).toBe(false);
    expect(await stored?.text()).toBe('moved file');
  });

  it('saves a slow network response without calling waitUntil or respondWith after dispatch', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(basic('slow file')), 5)));
    // The harness throws InvalidStateError for a late waitUntil or respondWith, which would reject here.
    expect(await text(await sw.request(`${ORIGIN}/slow.txt`))).toBe('slow file');
    expect([...(await sw.caches.open(sw.cacheName)).entries.keys()]).toContain('/slow.txt');
  });

  it('matches saved files even when the request or the host sends Vary-relevant headers', async () => {
    const sw = await installed();
    const cache = await sw.caches.open(sw.cacheName);
    await cache.put('/_next/static/chunks/app.js', new Response('js', { headers: { vary: 'Accept-Encoding' } }));
    await cache.put('/learn/chapter/index.html', new Response('chapter page', { headers: { vary: 'Accept-Encoding' } }));
    const headers = { 'accept-encoding': 'gzip, br' };
    expect(await text(await sw.request(`${ORIGIN}/_next/static/chunks/app.js`, { headers }))).toBe('js');
    expect(await text(await sw.request(`${ORIGIN}/learn/chapter/?id=phy12-03`, { mode: 'navigate', headers }))).toBe('chapter page');
    expect(sw.fetch).not.toHaveBeenCalled();
  });

  it('leaves other methods and other origins to the browser', async () => {
    const sw = await installed();
    expect(await sw.request(`${ORIGIN}/learn/chapter/`, { method: 'POST' })).toBeUndefined();
    expect(await sw.request(`${ORIGIN}/learn/chapter/`, { method: 'HEAD' })).toBeUndefined();
    expect(await sw.request('https://elsewhere.test/script.js')).toBeUndefined();
    expect(await sw.request('https://elsewhere.test/', { mode: 'navigate' })).toBeUndefined();
    expect(sw.fetch).not.toHaveBeenCalled();
  });
});

describe('service worker: a page and a worker of different builds', () => {
  const OLD_PACKS = '/offline-packs.0.json';
  const NEW_PACKS = '/offline-packs.2.json';

  /** A worker of an older build: its shell holds the older pack list and knows nothing of the newer name. */
  async function olderWorker(): Promise<Harness> {
    await put('offline-packs.0.json', 'pack list of the older form');
    const sw = await load();
    sw.fetch.mockImplementation((url) => Promise.resolve(basic(`body of ${url}`)));
    await sw.install();
    await sw.activate();
    sw.fetch.mockClear();
    return sw;
  }

  it('a newer page gets its pack list from the network while an older worker holds the older file', async () => {
    const sw = await olderWorker();
    sw.fetch.mockImplementation(() => Promise.resolve(basic('pack list of the newer form')));
    expect(await text(await sw.request(`${ORIGIN}${NEW_PACKS}`))).toBe('pack list of the newer form');
    expect(sw.fetch).toHaveBeenCalledTimes(1);
  });

  it('a page left open keeps reading the older file from its worker', async () => {
    const sw = await olderWorker();
    expect(await text(await sw.request(`${ORIGIN}${OLD_PACKS}`))).toBe(`body of ${OLD_PACKS}`);
    expect(sw.fetch).not.toHaveBeenCalled();
  });
});

describe('service worker: subject downloads', () => {
  const T1 = `${CHUNKS}t1.js`;
  const T2 = `${CHUNKS}t2.js`;

  async function installed(): Promise<Harness> {
    const sw = await load();
    sw.fetch.mockImplementation((url) => Promise.resolve(new Response(`body of ${url}`)));
    await sw.install();
    await sw.activate();
    sw.fetch.mockClear();
    return sw;
  }

  it('saves the files a page asks for, reporting progress and the end to the page', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation((url) => Promise.resolve(basic(`code of ${url}`)));
    const reply = port();
    await sw.message({ type: 'CACHE_URLS', urls: [T1, T2] }, { ports: [reply] });

    const cache = await sw.caches.open(sw.cacheName);
    expect(await text(await cache.match(T1))).toBe(`code of ${T1}`);
    expect(await text(await cache.match(T2))).toBe(`code of ${T2}`);
    expect(reply.received).toEqual([
      { type: 'CACHE_PROGRESS', done: 1, total: 2 },
      { type: 'CACHE_PROGRESS', done: 2, total: 2 },
      { type: 'CACHE_DONE', failed: [] },
    ]);
  });

  it('skips files already saved, still counting them', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation((url) => Promise.resolve(basic(`code of ${url}`)));
    const reply = port();
    await sw.message({ type: 'CACHE_URLS', urls: ['/_next/static/chunks/app.js', T1] }, { ports: [reply] });
    expect(sw.fetch.mock.calls.map(([url]) => url)).toEqual([T1]);
    expect(reply.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: [] });
    expect(reply.received).toHaveLength(3);
  });

  it('reports files that could not be saved, without stopping at the first', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation((url) =>
      url === T1 ? Promise.reject(new TypeError('offline')) : url === T2 ? Promise.resolve(basic('missing', { status: 404 })) : Promise.resolve(basic('ok')),
    );
    const reply = port();
    const later = `${CHUNKS}t3.js`;
    await sw.message({ type: 'CACHE_URLS', urls: [T1, T2, later] }, { ports: [reply] });
    const cache = await sw.caches.open(sw.cacheName);
    expect(await cache.match(later)).toBeDefined();
    expect(await cache.match(T2)).toBeUndefined();
    expect(reply.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: [T1, T2] });
  });

  it('refuses files from another origin, and entries that are not addresses', async () => {
    const sw = await installed();
    const reply = port();
    await sw.message({ type: 'CACHE_URLS', urls: ['https://elsewhere.test/x.js', 42] }, { ports: [reply] });
    expect(sw.fetch).not.toHaveBeenCalled();
    expect(reply.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: ['https://elsewhere.test/x.js', 42] });
  });

  it('answers the sending page when no port is given', async () => {
    const sw = await installed();
    sw.fetch.mockImplementation(() => Promise.resolve(basic('ok')));
    const source = port();
    await sw.message({ type: 'CACHE_URLS', urls: [T1] }, { source });
    expect(source.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: [] });
  });

  it('ignores a request without a list of files', async () => {
    const sw = await installed();
    const reply = port();
    await sw.message({ type: 'CACHE_URLS' }, { ports: [reply] });
    expect(reply.received).toEqual([]);
    expect(sw.skipWaiting).not.toHaveBeenCalled();
  });

  it('records a subject once all of its files are saved, before saying it is done', async () => {
    const sw = await installed();
    const cache = await sw.caches.open(sw.cacheName);
    sw.fetch.mockImplementation((url) => Promise.resolve(basic(`code of ${url}`)));
    const log: string[] = [];
    const save = cache.put.bind(cache);
    cache.put = (request, response) => {
      log.push(`put ${typeof request === 'string' ? request : request.url}`);
      return save(request, response);
    };
    const reply = { postMessage: (m: unknown) => log.push((m as { type: string }).type) };
    await sw.message({ type: 'CACHE_URLS', urls: [T1], subject: 'physics' }, { ports: [reply] });
    expect(log).toEqual([`put ${T1}`, 'CACHE_PROGRESS', `put ${RECORD}`, 'CACHE_DONE']);
    expect(await record(cache)).toEqual({ subjects: ['physics'] });

    await sw.message({ type: 'CACHE_URLS', urls: [T2], subject: 'chemistry' }, { ports: [reply] });
    expect(await record(cache)).toEqual({ subjects: ['chemistry', 'physics'] });
  });

  it('writes no record when a file could not be saved, and records the subject when the download is tried again', async () => {
    const sw = await installed();
    const cache = await sw.caches.open(sw.cacheName);
    sw.fetch.mockImplementation((url) => (url === T2 ? Promise.reject(new TypeError('offline')) : Promise.resolve(basic('ok'))));
    const reply = port();
    await sw.message({ type: 'CACHE_URLS', urls: [T1, T2], subject: 'physics' }, { ports: [reply] });
    expect(reply.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: [T2] });
    expect(await record(cache)).toBeUndefined();

    // The connection is back: pressing the button again saves only what is missing and records the subject.
    sw.fetch.mockClear();
    sw.fetch.mockImplementation(() => Promise.resolve(basic('ok')));
    await sw.message({ type: 'CACHE_URLS', urls: [T1, T2], subject: 'physics' }, { ports: [reply] });
    expect(sw.fetch.mock.calls.map(([url]) => url)).toEqual([T2]);
    expect(reply.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: [] });
    expect(await record(cache)).toEqual({ subjects: ['physics'] });
  });

  it('records no subject when storage is full, and lists every file that could not be saved', async () => {
    const sw = await installed();
    const cache = await sw.caches.open(sw.cacheName);
    sw.fetch.mockImplementation(() => Promise.resolve(basic('ok')));
    cache.failPut = true;
    const reply = port();
    await sw.message({ type: 'CACHE_URLS', urls: [T1, T2], subject: 'physics' }, { ports: [reply] });
    expect(reply.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: [T1, T2] });
    cache.failPut = false;
    expect(await record(cache)).toBeUndefined();
  });

  it('records only subject ids: lowercase words, joined by dashes', async () => {
    const sw = await installed();
    const cache = await sw.caches.open(sw.cacheName);
    sw.fetch.mockImplementation(() => Promise.resolve(basic('ok')));
    for (const subject of ['../x', 'Physics', 'phy12', '-maths', '', 42, null, ['physics']]) {
      await sw.message({ type: 'CACHE_URLS', urls: [T1], subject }, quiet);
    }
    await sw.message({ type: 'CACHE_URLS', urls: [T1] }, quiet);
    expect(await record(cache)).toBeUndefined();
    await sw.message({ type: 'CACHE_URLS', urls: [T1], subject: 'computer-science' }, quiet);
    expect(await record(cache)).toEqual({ subjects: ['computer-science'] });
  });

  it('records both subjects when two downloads finish together', async () => {
    const sw = await installed();
    // Both files arrive at once, so both downloads reach the record in step.
    let open: () => void = () => {};
    const gate = new Promise<void>((resolve) => (open = resolve));
    sw.fetch.mockImplementation((url) => gate.then(() => basic(`code of ${url}`)));
    const both = Promise.all([
      sw.message({ type: 'CACHE_URLS', urls: [T1], subject: 'physics' }, quiet),
      sw.message({ type: 'CACHE_URLS', urls: [T2], subject: 'chemistry' }, quiet),
    ]);
    open();
    await both;
    expect(await record(await sw.caches.open(sw.cacheName))).toEqual({ subjects: ['chemistry', 'physics'] });
  });
});

describe('service worker: chapter code across an update', () => {
  /** Builds the three-chapter export with `home` as its start page, and a worker that reads it like the host. */
  async function build(home: string): Promise<Harness> {
    await put('index.html', home);
    await putThreeChapters();
    const sw = await load();
    sw.fetch.mockImplementation(fromDisk);
    return sw;
  }

  it('on activation carries chapter code an older version saved over to the new version, and nothing else', async () => {
    const sw = await build('home page');
    await sw.install();
    const old = await sw.caches.open('centum-oldversion00');
    await old.put(P03, new Response('saved phy12-03 code'));
    await old.put(`${CHUNKS}gone.js`, new Response('an old file'));

    await sw.activate();
    const cache = await sw.caches.open(sw.cacheName);
    expect(await text(await cache.match(P03))).toBe('saved phy12-03 code');
    expect(await cache.match(`${CHUNKS}gone.js`)).toBeUndefined();
    expect(await sw.caches.keys()).toEqual([sw.cacheName]);
  });

  it('carries a chunk two chapters share from an older version’s cache', async () => {
    const sw = await build('home page');
    await sw.install();
    const cache = await sw.caches.open(sw.cacheName);
    expect(await cache.match(SHARED)).toBeUndefined();
    const old = await sw.caches.open('centum-oldversion00');
    await old.put(SHARED, new Response('saved by the older version'));
    await sw.activate();
    expect(await text(await cache.match(SHARED))).toBe('saved by the older version');
  });

  it('activates even when the list of chapter files cannot be read', async () => {
    const sw = await build('home page');
    await sw.install();
    await (await sw.caches.open(sw.cacheName)).put('/offline-packs.1.json', new Response('not json'));
    const old = await sw.caches.open('centum-oldversion00');
    await old.put(RECORD, new Response(JSON.stringify({ subjects: ['physics'] })));
    await expect(sw.activate()).resolves.toBeUndefined();
    expect(await sw.caches.keys()).toEqual([sw.cacheName]);
    expect(sw.claim).toHaveBeenCalledTimes(1);
  });

  it('keeps a downloaded subject’s chapter code and the record across an update, copying unchanged code', async () => {
    const first = await build('home of build 1');
    await first.install();
    await first.activate();
    const reply = port();
    await first.message({ type: 'CACHE_URLS', urls: [P03, P04, SHARED], subject: 'physics' }, { ports: [reply] });
    expect(reply.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: [] });

    // The next build changes the start page; the browser's cache storage still holds the old version.
    const second = await build('home of build 2');
    second.caches.stores = first.caches.stores;
    expect(second.version).not.toBe(first.version);
    await second.install();
    const cache = await second.caches.open(second.cacheName);
    // Saved at install, while the older worker still serves: copied, not fetched.
    for (const url of [P03, P04, SHARED]) expect(await cache.match(url)).toBeDefined();
    expect(await text(await cache.match(P03))).toBe(chunkCode('p03.js', 'physics:phy12-03'));
    expect(second.fetch.mock.calls.filter(([url]) => [P03, P04, SHARED, C01].includes(url))).toEqual([]);

    await second.activate();
    expect(await record(cache)).toEqual({ subjects: ['physics'] });
    expect(await cache.match(C01)).toBeUndefined();
    expect(await second.caches.keys()).toEqual([second.cacheName]);
    expect(await text(await cache.match('/index.html'))).toBe('home of build 2');
  });
});

describe('service worker: downloaded subjects survive renamed chunks', () => {
  const P03_NEW = `${CHUNKS}p03-new.js`;
  const C01_NEW = `${CHUNKS}c01-new.js`;

  /**
   * A build whose phy12-03 and che12-01 chunks have new names; older versions saved other names.
   * `beforeInstall` prepares what an older version left behind.
   */
  async function newBuild(beforeInstall?: (sw: Harness) => Promise<void>): Promise<Harness> {
    await putChapters({ 'p03-new.js': 'physics:phy12-03', 'c01-new.js': 'chemistry:che12-01' }, [['p03-new.js'], ['c01-new.js']]);
    const sw = await load();
    sw.fetch.mockImplementation(fromDisk);
    await beforeInstall?.(sw);
    await sw.install();
    return sw;
  }

  /** An older version's cache that recorded `subjects` as downloaded and holds `files`. */
  async function olderVersion(sw: Harness, subjects: string[], files: Record<string, string> = {}): Promise<void> {
    const old = await sw.caches.open('centum-oldversion00');
    await old.put(RECORD, new Response(JSON.stringify({ subjects })));
    for (const [url, body] of Object.entries(files)) await old.put(url, new Response(body));
  }

  it('ignores the pack list of an older form in an older cache, and keeps only its own', async () => {
    const LEGACY = '/offline-packs.0.json';
    const sw = await newBuild(async (h) => {
      await olderVersion(h, ['physics'], { [LEGACY]: JSON.stringify({ version: 'old', chapters: { 'phy12-03': ['/_next/static/chunks/p03-old.js'] } }) });
    });
    await sw.activate();
    const cache = await sw.caches.open(sw.cacheName);
    expect(await cache.match(P03_NEW)).toBeDefined();
    expect(await cache.match(`${CHUNKS}p03-old.js`)).toBeUndefined();
    expect(await cache.match(LEGACY)).toBeUndefined();
    expect(sw.fetch.mock.calls.map(([url]) => url)).not.toContain(`${CHUNKS}p03-old.js`);
  });

  it('on install saves the renamed files of a recorded subject into the new cache, and nothing of other subjects', async () => {
    const sw = await newBuild((h) => olderVersion(h, ['physics'], { [`${CHUNKS}p03-old.js`]: 'old phy12-03 code' }));
    const cache = await sw.caches.open(sw.cacheName);
    expect(await text(await cache.match(P03_NEW))).toBe(chunkCode('p03-new.js', 'physics:phy12-03'));
    expect(await cache.match(C01_NEW)).toBeUndefined();
    const fetched = sw.fetch.mock.calls.map(([url]) => url);
    expect(fetched).toContain(P03_NEW);
    expect(fetched).not.toContain(C01_NEW);
  });

  it('on install saves the renamed files of a chapter an older version had opened (not downloaded), and of no other chapter', async () => {
    // Final review, Important 1: a chapter opened once online must still open offline after an update renames its code.
    const oldPacks = { version: 'old', chunkDir: '/_next/static/chunks/', chapters: { 'phy12-03': { subject: 'physics', bytes: 1, files: ['p03-old.js'] }, 'che12-01': { subject: 'chemistry', bytes: 1, files: ['c01-old.js'] } } };
    const sw = await newBuild((h) => olderVersion(h, [], { '/offline-packs.1.json': JSON.stringify(oldPacks), [`${CHUNKS}p03-old.js`]: 'old phy12-03 code' }));
    const cache = await sw.caches.open(sw.cacheName);
    expect(await text(await cache.match(P03_NEW))).toBe(chunkCode('p03-new.js', 'physics:phy12-03'));
    expect(await cache.match(C01_NEW)).toBeUndefined();
  });

  it('on install copies a recorded subject’s unchanged files from the older cache instead of fetching them', async () => {
    const sw = await newBuild((h) => olderVersion(h, ['chemistry'], { [C01_NEW]: 'saved che12-01 code' }));
    const cache = await sw.caches.open(sw.cacheName);
    expect(await text(await cache.match(C01_NEW))).toBe('saved che12-01 code');
    expect(sw.fetch.mock.calls.map(([url]) => url)).not.toContain(C01_NEW);
  });

  it('fails the install when a file of a recorded subject cannot be fetched', async () => {
    await expect(
      newBuild(async (h) => {
        await olderVersion(h, ['physics'], { [`${CHUNKS}p03-old.js`]: 'old phy12-03 code' });
        h.fetch.mockImplementation((url) => (url === P03_NEW ? Promise.reject(new TypeError('offline')) : fromDisk(url)));
      }),
    ).rejects.toThrow(/p03-new\.js could not be saved/);
  });

  it('a failed install leaves the older cache untouched and does not take over; the next try installs', async () => {
    const sw = await newBuild();
    const old = await sw.caches.open('centum-oldversion00');
    await old.put(RECORD, new Response(JSON.stringify({ subjects: ['physics'] })));
    await old.put(`${CHUNKS}p03-old.js`, new Response('old phy12-03 code'));
    sw.caches.stores.delete(sw.cacheName);
    sw.fetch.mockImplementation((url) => (url === P03_NEW ? Promise.resolve(basic('', { status: 500 })) : fromDisk(url)));
    await expect(sw.install()).rejects.toThrow(/p03-new\.js could not be saved/);
    expect([...old.entries.keys()].sort()).toEqual([RECORD, `${CHUNKS}p03-old.js`]);
    expect(await text(await old.match(`${CHUNKS}p03-old.js`))).toBe('old phy12-03 code');
    expect(await sw.caches.keys()).toContain('centum-oldversion00');
    expect(sw.skipWaiting).not.toHaveBeenCalled();

    sw.fetch.mockImplementation(fromDisk);
    await expect(sw.install()).resolves.toBeUndefined();
    expect(await text(await (await sw.caches.open(sw.cacheName)).match(P03_NEW))).toBe(chunkCode('p03-new.js', 'physics:phy12-03'));
  });

  it('on activation fetches the renamed files of a recorded subject, but not of a subject never downloaded', async () => {
    const sw = await newBuild();
    const old = await sw.caches.open('centum-oldversion00');
    await old.put(RECORD, new Response(JSON.stringify({ subjects: ['physics'] })));
    await old.put(`${CHUNKS}p03-old.js`, new Response('old phy12-03 code'));
    await old.put(`${CHUNKS}c01-old.js`, new Response('old che12-01 code, opened once'));
    sw.fetch.mockClear();

    await sw.activate();
    const cache = await sw.caches.open(sw.cacheName);
    // The download runs after activation, so activation never waits on the network.
    await vi.waitFor(async () => expect(await text(await cache.match(P03_NEW))).toBe(chunkCode('p03-new.js', 'physics:phy12-03')));
    expect(await cache.match(C01_NEW)).toBeUndefined();
    expect(sw.fetch.mock.calls.map(([url]) => url)).toEqual([P03_NEW]);
    expect(await record(cache)).toEqual({ subjects: ['physics'] });
    expect(await sw.caches.keys()).toEqual([sw.cacheName]);
  });

  it('activates without waiting for the download, and survives a failed one', async () => {
    const sw = await newBuild();
    const old = await sw.caches.open('centum-oldversion00');
    await old.put(RECORD, new Response(JSON.stringify({ subjects: ['physics', 'chemistry'] })));
    let release: () => void = () => {};
    sw.fetch.mockImplementation(() => new Promise((_, reject) => (release = () => reject(new TypeError('offline')))));
    await expect(sw.activate()).resolves.toBeUndefined();
    expect(sw.claim).toHaveBeenCalledTimes(1);
    release();
    const cache = await sw.caches.open(sw.cacheName);
    await vi.waitFor(() => expect(sw.fetch).toHaveBeenCalled());
    expect(await record(cache)).toEqual({ subjects: ['chemistry', 'physics'] });
  });

  it('a chapter belongs to the subject the pack list names, not the one its id suggests', async () => {
    const odd = `${CHUNKS}odd.js`;
    await putChapters({ 'odd.js': 'maths:phy12-09', 'p03-new.js': 'physics:phy12-03' }, [['odd.js'], ['p03-new.js']]);
    const sw = await load();
    sw.fetch.mockImplementation(fromDisk);
    await olderVersion(sw, ['maths']);
    await sw.install();
    const cache = await sw.caches.open(sw.cacheName);
    expect(await text(await cache.match(odd))).toBe(chunkCode('odd.js', 'maths:phy12-09'));
    expect(await cache.match(P03_NEW)).toBeUndefined();
  });
});

describe('service worker: under the GitHub Pages base path', () => {
  const B = PAGES_BASE;

  it('saves every file under the base path at install, the pack list too', async () => {
    const sw = await load({ base: B });
    sw.fetch.mockImplementation(fromDisk);
    await sw.install();
    expect([...(await sw.caches.open(sw.cacheName)).entries.keys()].sort()).toEqual([
      `${B}/_next/static/chunks/app.js`,
      `${B}/_next/static/chunks/registry.js`,
      `${B}/index.html`,
      `${B}/learn/chapter/index.html`,
      `${B}/offline-packs.1.json`,
      `${B}/offline/index.html`,
    ]);
    expect(sw.fetch.mock.calls.every(([url]) => url.startsWith(`${B}/`))).toBe(true);
    expect(sw.skipWaiting).not.toHaveBeenCalled();
  });

  it('serves pages offline from the saved copies, and the offline page for an unknown address', async () => {
    await put('progress/index.txt', 'progress payload');
    await put('progress/__next._full.txt', 'progress payload');
    const sw = await load({ base: B });
    sw.fetch.mockImplementation(fromDisk);
    await sw.install();
    sw.fetch.mockClear();
    sw.fetch.mockImplementation(() => Promise.reject(new TypeError('offline')));
    const nav = { mode: 'navigate' };
    expect(await text(await sw.request(`${ORIGIN}${B}/`, nav))).toBe('home page');
    expect(await text(await sw.request(`${ORIGIN}${B}`, nav))).toBe('home page');
    expect(await text(await sw.request(`${ORIGIN}${B}/learn/chapter/?id=phy12-03`, nav))).toBe(CHAPTER_PAGE);
    expect(await text(await sw.request(`${ORIGIN}${B}/never-saved/`, nav))).toBe('offline page');
    expect(await text(await sw.request(`${ORIGIN}${B}/progress/__next._full.txt?_rsc=1`))).toBe('progress payload');
    expect(sw.fetch).toHaveBeenCalledTimes(1);
  });

  it('records a subject download under the base path and keeps it across an update', async () => {
    await putThreeChapters();
    const first = await load({ base: B });
    first.fetch.mockImplementation(fromDisk);
    await first.install();
    await first.activate();
    const urls = [P03, P04, SHARED].map((url) => B + url);
    const reply = port();
    await first.message({ type: 'CACHE_URLS', urls, subject: 'physics' }, { ports: [reply] });
    expect(reply.received.at(-1)).toEqual({ type: 'CACHE_DONE', failed: [] });
    expect(await record(await first.caches.open(first.cacheName), B + RECORD)).toEqual({ subjects: ['physics'] });

    await put('index.html', 'home of build 2');
    const second = await load({ base: B });
    second.caches.stores = first.caches.stores;
    second.fetch.mockImplementation(fromDisk);
    await second.install();
    await second.activate();
    const cache = await second.caches.open(second.cacheName);
    for (const url of urls) expect(await cache.match(url)).toBeDefined();
    expect(await cache.match(B + C01)).toBeUndefined();
    expect(second.fetch.mock.calls.filter(([url]) => urls.includes(url))).toEqual([]);
    expect(await record(cache, B + RECORD)).toEqual({ subjects: ['physics'] });
    expect(await second.caches.keys()).toEqual([second.cacheName]);
  });
});
