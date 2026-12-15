/*
 * Centum service worker. scripts/build-sw.mjs turns this template into out/sw.js, filling in the
 * version, the base path and the list of files to save for offline use.
 *
 * - Install saves the app shell (every exported file except the chapters' own code) in a cache named
 *   for this version. The worker then waits (no skipWaiting) until the page asks it to take over,
 *   so a level is never swapped mid-way.
 * - A chapter's code (built chunks) is not part of the shell. It is saved when the chapter is first
 *   opened, or ahead of time when the page asks (a subject downloaded for offline use: the CACHE_URLS
 *   message, with the files listed in /offline-packs.1.json). Chapters have no pages of their own: a
 *   chapter opens at /learn/chapter/?id=<chapter>, which is a page of the shell.
 * - The landing page's 3D world (its scene and three.js) is not part of the shell either: it is decoration, fetched
 *   only when the landing opens and kept in this version's cache like any other file fetched then. Without it the
 *   landing shows a still background (build-sw.mjs, WORLD_MARKER_PREFIX).
 * - A completed subject download is recorded in the cache (SUBJECTS_RECORD).
 * - Install also saves every file of the subjects older versions recorded as downloaded (failing the
 *   install when one cannot be saved, so the old version stays), copying unchanged code files from
 *   the older caches and fetching renamed ones, so an update does not undo a download.
 * - Activate copies chapter code saved by older versions and the record of downloaded subjects,
 *   removes the old caches and takes control of open pages. It then fetches, without holding
 *   activation up, any file of a downloaded subject still missing (best effort, a fallback for the
 *   install step).
 * - Pages are served from the saved copy, so the app opens without a connection. Page addresses map
 *   to the exported files: /learn/chapter/ is /learn/chapter/index.html, and a query such as
 *   ?id=phy12-03 is ignored.
 * - Every path above sits under BASE: '' at a domain's root, '/<repository>' on GitHub Pages.
 */

const VERSION = '__VERSION__';
/** The sub-path the site is served under (NEXT_PUBLIC_BASE_PATH at build time); '' at a domain's root. */
const BASE = '__BASE__';
/** Every cache this app owns starts with this; caches with any other name are never touched. */
const CACHE_PREFIX = 'centum-';
const CACHE_NAME = CACHE_PREFIX + VERSION;
// The build lists the exported files from the site's root; the browser asks for them under BASE.
const PRECACHE = __PRECACHE__.map((path) => BASE + path);
const OFFLINE_PAGE = BASE + '/offline/index.html';
/**
 * Each chapter's code, written by the build: { version, chunkDir, chapters: { [id]: { subject, bytes, files } } },
 * with `files` named relative to `chunkDir`, both without BASE.
 */
const OFFLINE_PACKS = BASE + '/offline-packs.1.json';
/** The subjects downloaded for offline use, as { subjects: subjectId[] }; kept in the cache, never served by the host. */
const SUBJECTS_RECORD = BASE + '/__offline/subjects.json';
const CHUNK_SIZE = 20;
// Files were saved from bare URLs, so a Vary header on a later request must not stop a match.
const MATCH = { ignoreSearch: true, ignoreVary: true };

/** A path as the exported files name it: `path` with BASE taken off its front. */
function local(path) {
  return BASE && path.startsWith(BASE + '/') ? path.slice(BASE.length) : path;
}

/**
 * A response that came through a redirect cannot answer a page navigation, and hosts often
 * redirect /learn/chapter/index.html to /learn/chapter/. Such a response is stored as a plain copy.
 */
async function plain(response) {
  if (!response.redirected) return response;
  return new Response(await response.blob(), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

/** Fetches and stores one chunk of the shell, past the browser's HTTP cache; rejects when any file fails. */
async function saveChunk(cache, urls) {
  await Promise.all(
    urls.map(async (url) => {
      const response = await fetch(url, { cache: 'reload' });
      if (!response.ok) throw new Error(url + ' answered ' + response.status);
      await cache.put(url, await plain(response));
    }),
  );
}

/** Saves one chunk; a failed chunk is tried once more before the install is given up. */
async function addChunk(cache, urls) {
  try {
    await saveChunk(cache, urls);
  } catch {
    await saveChunk(cache, urls);
  }
}

/** Saves the whole app shell, CHUNK_SIZE files at a time, so a slow device is not flooded with requests. */
async function precache() {
  const cache = await caches.open(CACHE_NAME);
  for (let i = 0; i < PRECACHE.length; i += CHUNK_SIZE) {
    await addChunk(cache, PRECACHE.slice(i, i + CHUNK_SIZE));
  }
}

/** The caches of other versions of this app (only names with this app's prefix). */
async function olderCacheNames() {
  return (await caches.keys()).filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
}

/**
 * Saves every file of the subjects that older versions recorded as downloaded: copied from an older
 * cache when this version kept the name, fetched otherwise. Runs during install, while the older
 * worker still answers the pages, so it holds nothing up. Rejects when any file cannot be saved, so
 * the install fails, the older worker keeps serving and the browser tries the update again later:
 * a downloaded subject is never left half-updated.
 */
async function saveRecordedSubjects(cache) {
  const olds = await Promise.all((await olderCacheNames()).map((name) => caches.open(name)));
  let subjects = [];
  let opened = [];
  for (const old of olds) {
    subjects = subjects.concat(await readSubjects(old));
    opened = opened.concat(await openedChapters(old));
  }
  const chapters = await chapterFiles(cache);
  const openedUrls = opened.flatMap((id) => (Object.hasOwn(chapters, id) ? chapters[id].urls : []));
  const urls = [...new Set(subjectFiles(subjects, chapters).concat(openedUrls))];
  for (let i = 0; i < urls.length; i += CHUNK_SIZE) {
    await Promise.all(urls.slice(i, i + CHUNK_SIZE).map((url) => copyOrFetch(cache, olds, url)));
  }
}

/**
 * Built code files carry a hash of their content in their name, so a saved copy never goes stale.
 * Any other file keeps its name across builds, so an older copy may be out of date.
 */
function isBuiltCode(url) {
  return local(url).startsWith('/_next/');
}

/**
 * Puts `url` in `cache`: nothing to do when it is there, copied from an older cache when it is built
 * code one of them holds, fetched otherwise. Rejects when it cannot be saved.
 */
async function copyOrFetch(cache, olds, url) {
  try {
    if (await cache.match(url, MATCH)) return;
    for (const old of isBuiltCode(url) ? olds : []) {
      const saved = await old.match(url, MATCH);
      if (saved) {
        await cache.put(url, saved);
        return;
      }
    }
  } catch {
    // Fall through to the network.
  }
  if (!(await saveRequested(cache, url))) throw new Error(url + ' could not be saved');
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => caches.open(CACHE_NAME).then(saveRecordedSubjects)));
});

/**
 * The chapters this version lists, by chapter id: { subject, urls } with the full URLs of its code.
 * Empty when the list cannot be read.
 */
async function chapterFiles(cache) {
  try {
    const listing = await cache.match(OFFLINE_PACKS, MATCH);
    if (!listing) return {};
    const { chunkDir, chapters } = await listing.json();
    // The listing is written without BASE, as the build saw the files.
    return Object.fromEntries(
      Object.entries(chapters).map(([id, chapter]) => [id, { subject: chapter.subject, urls: chapter.files.map((name) => BASE + chunkDir + name) }]),
    );
  } catch {
    return {};
  }
}

/** A subject id as the page names a subject: lowercase words joined by dashes (physics, computer-science). */
function isSubjectId(id) {
  return typeof id === 'string' && /^[a-z][a-z-]*$/.test(id);
}

/**
 * The chapters an older version had saved any code of (opened once online, or downloaded), read from that
 * version's own pack list. Their code may have new names in this version, so install saves it again: a chapter
 * opened once keeps opening offline after an update (final review, Important 1).
 */
async function openedChapters(old) {
  const listed = await chapterFiles(old);
  const ids = [];
  for (const [id, chapter] of Object.entries(listed)) {
    for (const url of chapter.urls) {
      if (await old.match(url, MATCH)) {
        ids.push(id);
        break;
      }
    }
  }
  return ids;
}

/** The subjects recorded as downloaded in `cache`. */
async function readSubjects(cache) {
  try {
    const record = await cache.match(SUBJECTS_RECORD);
    const subjects = record ? (await record.json()).subjects : [];
    return Array.isArray(subjects) ? subjects.filter(isSubjectId) : [];
  } catch {
    return [];
  }
}

/** Record writes, one after another: two read-modify-writes at once could drop a subject. */
let recordWrites = Promise.resolve();

/** Adds `subjects` to the record in `cache`. Never rejects; a failed write leaves the record as it was. */
function recordSubjects(cache, subjects) {
  recordWrites = recordWrites
    .then(async () => {
      const all = [...new Set((await readSubjects(cache)).concat(subjects))].sort();
      await cache.put(SUBJECTS_RECORD, new Response(JSON.stringify({ subjects: all }), { headers: { 'content-type': 'application/json' } }));
    })
    .catch(() => {});
  return recordWrites;
}

/**
 * Every code file of every chapter of `subjects`, each once (chapters can share a chunk). A chapter
 * belongs to the subject the pack list names for it, whatever its id looks like.
 */
function subjectFiles(subjects, chapters) {
  const urls = Object.values(chapters)
    .filter((chapter) => subjects.includes(chapter.subject))
    .flatMap((chapter) => chapter.urls);
  return [...new Set(urls)];
}

/**
 * Copies chapter code that older versions saved (opened chapters, downloaded subjects) into this
 * version's cache when this version still lists it, and carries the record of downloaded subjects
 * forward. Returns the recorded subjects. Failures are left: the chapter can be downloaded again.
 */
async function keepChapterFiles(cache, oldNames, chapters) {
  const urls = [...new Set(Object.values(chapters).flatMap((chapter) => chapter.urls))].filter(isBuiltCode);
  let subjects = await readSubjects(cache);
  for (const name of oldNames) {
    try {
      const old = await caches.open(name);
      subjects = subjects.concat(await readSubjects(old));
      for (const url of urls) {
        if (await cache.match(url, MATCH)) continue;
        const saved = await old.match(url, MATCH);
        if (saved) await cache.put(url, saved);
      }
    } catch {
      // Nothing is lost that a new download cannot bring back.
    }
  }
  if (subjects.length > 0) await recordSubjects(cache, subjects);
  return subjects;
}

/**
 * Saves every code file of every chapter of the recorded subjects that is not saved yet: the fallback
 * for whatever the install step could not save. Best effort: a file that fails waits for a new download.
 */
async function refreshSubjects(cache, subjects, chapters) {
  const urls = subjectFiles(subjects, chapters);
  for (let i = 0; i < urls.length; i += CHUNK_SIZE) {
    await Promise.all(urls.slice(i, i + CHUNK_SIZE).map((url) => saveRequested(cache, url)));
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const oldNames = await olderCacheNames();
      const cache = await caches.open(CACHE_NAME);
      const chapters = await chapterFiles(cache);
      const subjects = await keepChapterFiles(cache, oldNames, chapters);
      await Promise.all(oldNames.map((name) => caches.delete(name)));
      await self.clients.claim();
      // Not awaited: fetch events wait while the worker activates, so the network must not hold
      // activation up. Outside waitUntil the browser may stop the worker before this ends, so it is
      // only a best-effort fallback; saveRecordedSubjects during install is the primary path.
      refreshSubjects(cache, subjects, chapters).catch(() => {});
    })(),
  );
});

/** True when `url` is a string naming a file of this site's origin; the worker saves nothing else. */
function isSameOriginUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    return new URL(url, self.location.origin).origin === self.location.origin;
  } catch {
    return false;
  }
}

/** Saves one requested file unless it is saved already; true when it is in the cache afterwards. */
async function saveRequested(cache, url) {
  try {
    if (!isSameOriginUrl(url)) return false;
    if (await cache.match(url, MATCH)) return true;
    // A file that keeps its name across builds may be stale in the HTTP cache, so it is fetched past it.
    const response = await fetch(url, isBuiltCode(url) ? undefined : { cache: 'reload' });
    if (response.status !== 200) return false;
    await cache.put(url, await plain(response));
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves the files a page asked for (a subject's chapter code) in this version's cache, CHUNK_SIZE at
 * a time, telling the page after each file and at the end. Files that could not be saved are listed
 * in the order they were asked for. When every file is saved and `subject` is a subject id, the
 * subject is recorded as downloaded before the page is told.
 */
async function saveRequestedFiles(urls, subject, reply) {
  const cache = await caches.open(CACHE_NAME);
  const failed = [];
  let done = 0;
  for (let i = 0; i < urls.length; i += CHUNK_SIZE) {
    const batch = urls.slice(i, i + CHUNK_SIZE);
    const saved = await Promise.all(
      batch.map(async (url) => {
        const ok = await saveRequested(cache, url);
        done += 1;
        reply({ type: 'CACHE_PROGRESS', done, total: urls.length });
        return ok;
      }),
    );
    batch.forEach((url, j) => {
      if (!saved[j]) failed.push(url);
    });
  }
  if (failed.length === 0 && isSubjectId(subject)) {
    await recordSubjects(cache, [subject]);
  }
  reply({ type: 'CACHE_DONE', failed });
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  if (data.type === 'CACHE_URLS' && Array.isArray(data.urls)) {
    // Answer on the page's MessageChannel port when it sent one, else to the page itself.
    const port = event.ports && event.ports[0];
    const reply = (message) => {
      if (port) port.postMessage(message);
      else if (event.source) event.source.postMessage(message);
    };
    // Called now, while the event is being dispatched: a later call can be refused.
    event.waitUntil(saveRequestedFiles(data.urls, data.subject, reply));
  }
});

/** The exported files a page address can be: its own folder's index.html first, then the exact path. */
function pageCandidates(pathname) {
  const folder = pathname.endsWith('/') ? pathname : pathname + '/';
  return [folder + 'index.html', pathname];
}

/** The first saved copy among `paths`, or undefined. */
async function fromCache(cache, paths) {
  for (const path of paths) {
    const hit = await cache.match(path, MATCH);
    if (hit) return hit;
  }
  return undefined;
}

/**
 * Answers a page from the saved copy, else from the network, else with the offline page. Every page
 * is part of the shell, so a page from the network is not saved: the next version brings it.
 */
async function handleNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  const saved = await fromCache(cache, pageCandidates(new URL(request.url).pathname));
  if (saved) return saved;
  try {
    return await fetch(request);
  } catch {
    return (await cache.match(OFFLINE_PAGE, MATCH)) || Response.error();
  }
}

/**
 * The `index.txt` a route's `__next._full.txt` repeats byte for byte, or null for any other file. The
 * build saves only `index.txt` (see `payloadTwins` in scripts/build-sw.mjs), so a request for the
 * twin is answered from it.
 */
function twinOf(pathname) {
  const match = /^(.*\/)__next\._full\.txt$/.exec(pathname);
  return match ? match[1] + 'index.txt' : null;
}

/**
 * Answers from the saved copy, else from the network. `response` is what the page gets. `saved()`
 * settles once any copy of a network response has been stored (or given up on), so the caller can
 * hand it to waitUntil while the fetch event is still being dispatched. A chapter's code is saved
 * this way the first time the chapter is opened.
 */
function handleAsset(request) {
  let save = Promise.resolve();
  const response = (async () => {
    const cache = await caches.open(CACHE_NAME);
    const twin = twinOf(new URL(request.url).pathname);
    const hit = (await cache.match(request, MATCH)) || (twin ? await cache.match(twin, MATCH) : undefined);
    if (hit) return hit;
    const network = await fetch(request);
    // Only complete (200) responses are kept; a partial 206 would break later requests for the file,
    // and an opaque one cannot be checked.
    if (network.status === 200 && (network.type === 'basic' || network.type === 'cors')) {
      // The page always gets the network response; failing to save a copy (full storage, say) is not its problem.
      const copy = network.clone();
      save = Promise.resolve()
        .then(async () => cache.put(request, await plain(copy)))
        .catch(() => {});
    }
    return network;
  })();
  return { response, saved: () => response.then(() => save, () => {}) };
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;
  // Both calls happen now, while the event is being dispatched: later calls can be refused.
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }
  const { response, saved } = handleAsset(request);
  event.respondWith(response);
  event.waitUntil(saved());
});
