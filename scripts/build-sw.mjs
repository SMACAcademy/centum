// Writes <out>/sw.js (the worker template with the version and the precache list filled in) and
// <out>/offline-packs.1.json (each chapter's code chunks, which Settings → Offline saves by subject).
// Runs last in scripts/postbuild.mjs, after the pages are final; also `node scripts/build-sw.mjs [outDir]`.
// Ported from CA_Foundation scripts/build-sw.mjs: topics became chapters, papers became subjects, and chapters
// have no pages of their own (they are query routes), so a pack is code only. Budgets: master prompt §8.4.
import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * The build fails when the app shell (everything the worker saves at install) is larger than this. Raised from 3.0 MB
 * in Phase B W4: the exam room's four pages (home, test, result, drill) took the shell from about 2.95 MB to 3.2 MB.
 * Raised to 3.5 MB on 23 Dec for the concept pages (root-cause panel N2), which took it to about 3.43 MB.
 *
 * Since 23 Dec it measures the shell WITHOUT lab code: every lab is precached but held to LAB_BUDGET_BYTES, so new
 * chapters' labs no longer push this up (it had been raised twice in a day for Class 11's labs). Measured then with
 * 21 labs (496 KB of lab code): production 3.05 MB, the test build about 3.09 MB; the budget is 3.3 MB.
 */
export const PRECACHE_BUDGET_BYTES = 3_300_000;
/** The build fails when the code of any one chapter is larger than this. */
export const CHAPTER_BUDGET_BYTES = 1_000_000;
/** The build fails when the pack index costs more than this per chapter (it is precached on every device). */
export const INDEX_BYTES_PER_CHAPTER = 800;
/**
 * The build fails when the shell's script chunks that no page names are larger than this. Chapter code must
 * leave the shell through `classifyChunks`, so a jump here means it has stopped doing so. Set from the
 * measured build (plan 1D Task 2): see LAZY_SHELL_BUDGET_BYTES in the ledger ruling.
 *
 * Lab code is app code that must work offline, so it stays in the shell, each lab in a lazy chunk of its own. Since
 * plan 2B Task 1 each lab is found by its marker and held to LAB_BUDGET_BYTES instead, so this budget covers only the
 * rest: 46 128 bytes in the Pages build (mostly the lab screen) and 79 069 in the test build (test-mode chunks add
 * 33 KB), measured 2026-11-28; the budget is the larger plus about 25%, as in 1D. Adding labs no longer moves it.
 */
export const LAZY_SHELL_BUDGET_BYTES = 100_000;
/**
 * Every chapter module (content/src/<id>/index.ts) exports `marker`: this prefix, its subject id, ':' and its
 * chapter id, so the built chunk that holds the chapter's code can be found and its subject known.
 */
export const CHAPTER_MARKER_PREFIX = '__chapterModule:';
/**
 * Lists each chapter's chunks for the offline download; precached so the app can read it offline. The number
 * goes up when the form of the file changes: a page and a worker of different builds can meet while an update waits.
 */
/**
 * Every lab module (apps/web/src/ui/lab/models/<id>.ts) carries this prefix and its lab id in the object the registry
 * returns, so the built chunks of each lab can be found (plan 2B Task 1). Lab code stays in the precache, since labs
 * must work offline, but each lab is held to LAB_BUDGET_BYTES instead of the shared lazy budget.
 */
export const LAB_MARKER_PREFIX = '__labModule:';
/** The build fails when the code of any one lab is larger than this. */
export const LAB_BUDGET_BYTES = 60_000;
const LAB_MARKER = new RegExp(`${LAB_MARKER_PREFIX}([a-z0-9-]+)`, 'g');
/**
 * The landing page's 3D world (apps/web/src/ui/landing/scene.ts and three.js) is decoration, loaded with import()
 * on the landing page only. Its scene module carries this prefix and the world's id in the scene it returns, so its
 * chunks can be found: the one holding the marker that no page names, plus every chunk only its loaders fetch (three.js
 * itself). Unlike labs, they are left out of the precache entirely, and out of its budget and the lazy-shell budget:
 * without them (offline, or before the first visit) the landing shows its still gradient and the whole page. They are
 * held to WORLD_BUDGET_BYTES instead.
 */
export const WORLD_MARKER_PREFIX = '__worldModule:';
/** The worlds the app builds: each must have a chunk carrying its marker, or the build fails. */
export const WORLD_IDS = ['landing'];
/** The build fails when the code of a 3D world (its scene and three.js) is larger than this. */
export const WORLD_BUDGET_BYTES = 700_000;
const WORLD_MARKER = new RegExp(`${WORLD_MARKER_PREFIX}([a-z0-9-]+)`, 'g');

export const OFFLINE_PACKS_FILE = 'offline-packs.1.json';
/**
 * Text that marks code which must never reach the app shell, with what it is. The lab schema (Zod, about 6 KB)
 * is needed only by tests and content checks; the 1C review found it in every page through content-schema's
 * main entry, so screens import '@centum/content-schema/lite' instead.
 */
export const SHELL_FORBIDS = { 'ids are alphanumeric with dashes': 'the lab schema (@centum/lab spec/schema.ts)' };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_TEMPLATE = join(ROOT, 'apps', 'web', 'src', 'sw', 'sw.template.js');
const WORKER_FILE = 'sw.js';
/** The not-found pages: a direct request may be answered with status 404, which would fail the install. */
const NOT_FOUND_PAGES = new Set(['404.html', '404/index.html', '_not-found/index.html']);
const CHUNK_DIR = '_next/static/chunks/';
const CHUNK_URL_DIR = `/${CHUNK_DIR}`;
const MEDIA_DIR = '_next/static/media/';
const CHAPTER_MARKER = new RegExp(`${CHAPTER_MARKER_PREFIX}([a-z]+):([a-z]{3}[0-9]{2}-[0-9]{2})`, 'g');
/** The list of chunks a lazy loader fetches together: ["static/chunks/a.js","static/chunks/b.js"]. */
const LOADER_LIST = /\[("static\/chunks\/[^"\]]+\.js"(?:,"static\/chunks\/[^"\]]+\.js")*)\]/g;
/** A route's full payload under its second name; Next writes the same bytes as `index.txt` beside it. */
const FULL_PAYLOAD = /(^|\/)__next\._full\.txt$/;

/**
 * Fonts a woff2-capable browser never asks for: a .woff or .ttf whose family (the name before the first dot)
 * also has a .woff2. Every browser the app supports reads woff2, so these stay in the export but are neither
 * precached nor part of the version.
 */
export function unusedFontTwins(relPaths) {
  const familyOf = (p) => p.slice(MEDIA_DIR.length).split('.')[0];
  const woff2 = new Set(relPaths.filter((p) => p.startsWith(MEDIA_DIR) && p.endsWith('.woff2')).map(familyOf));
  return new Set(relPaths.filter((p) => p.startsWith(MEDIA_DIR) && /\.(woff|ttf)$/.test(p) && woff2.has(familyOf(p))));
}

/** The `__next._full.txt` files that are byte for byte the `index.txt` beside them (the client asks only for `index.txt`). */
export async function payloadTwins(outDir, relPaths) {
  const present = new Set(relPaths);
  const twins = new Set();
  for (const relPath of relPaths) {
    if (!FULL_PAYLOAD.test(relPath)) continue;
    const sibling = relPath.replace(FULL_PAYLOAD, '$1index.txt');
    if (!present.has(sibling)) continue;
    const [a, b] = await Promise.all([readFile(fileOf(outDir, relPath)), readFile(fileOf(outDir, sibling))]);
    if (a.equals(b)) twins.add(relPath);
  }
  return twins;
}

/** Every file under `dir`, as POSIX paths relative to `base`. */
async function walk(dir, base) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(full, base)));
    else if (entry.isFile()) found.push(relative(base, full).split(sep).join('/'));
  }
  return found;
}

/** The URL path the browser asks for when it wants `relPath`. */
function urlPathOf(relPath) {
  if (/[?#]/.test(relPath)) throw new Error(`Cannot precache "${relPath}": the name contains ? or #.`);
  const url = new URL('http://localhost/');
  url.pathname = relPath;
  return url.pathname;
}

const fileOf = (outDir, relPath) => join(outDir, ...relPath.split('/'));

/** The name a chunk loader uses for a chunk: pages say /_next/static/chunks/<file>, loaders static/chunks/<file>. */
const loaderName = (relPath) => relPath.slice('_next/'.length);

const occurrences = (text, name) => text.split(name).length - 1;

/** The chunks named by each loader list in `texts`, with the chapters whose own chunks are among them. */
function loaderLists(texts, chapterOf) {
  return [...texts.values()].flatMap((text) => [...text.matchAll(LOADER_LIST)].map(([, list]) => parseLoaderList(list, chapterOf)));
}

function parseLoaderList(list, chapterOf) {
  const chunks = [...list.matchAll(/"static\/chunks\/([^"]+)"/g)].map((m) => `${CHUNK_DIR}${m[1]}`);
  return { chunks, ids: new Set(chunks.flatMap((c) => (chapterOf.has(c) ? [chapterOf.get(c)] : []))) };
}

/**
 * The chunks that only chapters load: code the bundler split out of a chapter (the circuit solver, say). Such a
 * chunk has no marker, so it is found from the loaders: every mention of it anywhere is in a list of chunks that
 * also holds one chapter's own chunk, and no page names it. It belongs to each of those chapters. A chunk
 * mentioned in any other way stays in the shell, so a change in the bundler's output can cost bytes but never a
 * chunk a screen needs. Returns `Map<relPath, Set<chapterId>>`.
 */
function chunksOnlyChaptersLoad(texts, otherText, chapterOf) {
  const owners = new Map();
  const mentions = new Map();
  for (const { chunks, ids } of loaderLists(texts, chapterOf)) {
    if (ids.size !== 1) continue;
    const [id] = ids;
    for (const chunk of chunks.filter((c) => !chapterOf.has(c))) {
      if (!owners.has(chunk)) owners.set(chunk, new Set());
      owners.get(chunk).add(id);
      mentions.set(chunk, (mentions.get(chunk) ?? 0) + 1);
    }
  }
  for (const chunk of owners.keys()) {
    const name = loaderName(chunk);
    const named = [...texts].reduce((sum, [relPath, text]) => sum + (relPath === chunk ? 0 : occurrences(text, name)), 0);
    if (!texts.has(chunk) || named !== mentions.get(chunk) || otherText.includes(name)) owners.delete(chunk);
  }
  return owners;
}

/**
 * Checks the split against the loaders. Every chunk a loader list fetches for chapter C must be in the shell or in
 * C's pack, or C would fail offline. A chunk fetched by a single chapter's list may stay in the shell only when
 * something else names it, or the shell is carrying chapter code.
 */
export function assertLoaderChunksPlaced(texts, otherText, chapterOf, chapters) {
  const packed = new Set(Object.values(chapters).flat());
  const inShell = (chunk) => texts.has(chunk) && !packed.has(chunk);
  const lists = loaderLists(texts, chapterOf);
  for (const { chunks, ids } of lists) {
    for (const id of ids) {
      const lost = chunks.filter((c) => !inShell(c) && !chapters[id]?.includes(c));
      if (lost.length > 0) {
        throw new Error(`Chapter ${id} loads ${lost.join(', ')}, which is neither in the shell nor in its pack, so it would fail offline.`);
      }
    }
  }
  const outsideChapterLists = [...texts.values()]
    .map((text) => text.replace(LOADER_LIST, (whole, list) => (parseLoaderList(list, chapterOf).ids.size === 1 ? '' : whole)))
    .join('\n');
  const unexplained = lists
    .filter(({ ids }) => ids.size === 1)
    .flatMap(({ chunks }) => chunks)
    .filter((c) => inShell(c) && !outsideChapterLists.includes(loaderName(c)) && !otherText.includes(loaderName(c)));
  if (unexplained.length > 0) {
    throw new Error(`${[...new Set(unexplained)].join(', ')} stay(s) in the shell though only one chapter's loaders name them: they belong in its pack.`);
  }
}

/**
 * Finds the script chunks that belong to chapters only. A chunk is a chapter's when it holds that chapter's marker
 * and no other's, and no file outside the chunk folder (a page, its payload or a build manifest) names it. A chunk
 * only chapters load belongs to each of them. Every other file is app shell. Returns
 * `{ chapters: { [id]: relPath[] }, labs, worlds, subjects: { [id]: subjectId }, lazyChunks }`, with labs and 3D
 * worlds found by their markers in the same way.
 *
 * Chapter code must be loaded only through the registry (content/src/registry.ts), whose loader names every
 * chapter. Throws when another chunk names only some of them: the split could no longer be trusted.
 */
export async function classifyChunks(outDir, relPaths, { allowPartialLoaders = false, registeredIds = [] } = {}) {
  const candidates = relPaths.filter((p) => p.startsWith(CHUNK_DIR) && p.endsWith('.js'));
  const others = relPaths.filter((p) => !candidates.includes(p));
  const otherText = (await Promise.all(others.filter((p) => !p.startsWith(MEDIA_DIR)).map((p) => readFile(fileOf(outDir, p), 'utf8')))).join('\n');
  const texts = new Map();
  for (const relPath of candidates) texts.set(relPath, await readFile(fileOf(outDir, relPath), 'utf8'));

  const chapters = {};
  const subjects = {};
  const chapterOf = new Map();
  for (const relPath of candidates) {
    const found = [...texts.get(relPath).matchAll(CHAPTER_MARKER)];
    const ids = new Set(found.map((m) => m[2]));
    if (ids.size !== 1) continue;
    if (otherText.includes(loaderName(relPath))) continue;
    const [id] = ids;
    subjects[id] = found[0][1];
    (chapters[id] ??= []).push(relPath);
    chapterOf.set(relPath, id);
  }

  for (const relPath of candidates) {
    if (chapterOf.has(relPath)) continue;
    const text = texts.get(relPath);
    const named = [...chapterOf.keys()].filter((p) => text.includes(loaderName(p)));
    if (named.length === 0 || named.length === chapterOf.size) continue;
    // The test build loads chapters awaiting their examiner through content/src/staged.ts, a second loader by design. It
    // names only chapters outside the registry; any other partial loader still fails (plan 2B Task 1).
    if (allowPartialLoaders) {
      const namedIds = new Set(named.map((p) => chapterOf.get(p)));
      const onlyStaged = [...namedIds].every((id) => !registeredIds.includes(id));
      // The registry itself names exactly the registered chapters once staged ones are in the build (2B review I1).
      const exactlyRegistered = namedIds.size === registeredIds.length && registeredIds.every((id) => namedIds.has(id));
      if (onlyStaged || exactlyRegistered) continue;
    }
    const idsOf = (paths) => [...new Set(paths.map((p) => chapterOf.get(p)))].sort().join(', ');
    const missing = [...chapterOf.keys()].filter((p) => !named.includes(p));
    throw new Error(
      `${relPath} names the chunks of ${idsOf(named)} but not those of ${idsOf(missing)}. Chapter code must be loaded ` +
        'only through content/src/registry.ts, which names every chapter; otherwise the build cannot tell which chunks ' +
        'an offline download needs.',
    );
  }

  for (const [chunk, ids] of chunksOnlyChaptersLoad(texts, otherText, chapterOf)) {
    for (const id of ids) chapters[id].push(chunk);
  }

  for (const id of Object.keys(chapters)) chapters[id].sort();
  assertLoaderChunksPlaced(texts, otherText, chapterOf, chapters);

  // Labs: a chunk holding one lab's marker that no page names, plus chunks only that lab's loaders fetch.
  const inChapters = new Set(Object.values(chapters).flat());
  const labs = {};
  const labOf = new Map();
  for (const relPath of candidates) {
    if (inChapters.has(relPath) || otherText.includes(loaderName(relPath))) continue;
    const ids = new Set([...texts.get(relPath).matchAll(LAB_MARKER)].map((m) => m[1]));
    if (ids.size !== 1) continue;
    const [id] = ids;
    (labs[id] ??= []).push(relPath);
    labOf.set(relPath, id);
  }
  for (const [chunk, ids] of chunksOnlyChaptersLoad(texts, otherText, labOf)) {
    if (inChapters.has(chunk)) continue;
    for (const id of ids) labs[id].push(chunk);
  }
  for (const id of Object.keys(labs)) labs[id].sort();

  // 3D worlds, found the same way: a chunk holding one world's marker that no page names, plus chunks only its
  // loaders fetch (three.js). A chunk anything else names stays in the shell.
  const inLabs = new Set(Object.values(labs).flat());
  const worlds = {};
  const worldOf = new Map();
  for (const relPath of candidates) {
    if (inChapters.has(relPath) || inLabs.has(relPath) || otherText.includes(loaderName(relPath))) continue;
    const ids = new Set([...texts.get(relPath).matchAll(WORLD_MARKER)].map((m) => m[1]));
    if (ids.size !== 1) continue;
    const [id] = ids;
    (worlds[id] ??= []).push(relPath);
    worldOf.set(relPath, id);
  }
  for (const [chunk, ids] of chunksOnlyChaptersLoad(texts, otherText, worldOf)) {
    if (inChapters.has(chunk) || inLabs.has(chunk)) continue;
    for (const id of ids) worlds[id].push(chunk);
  }
  for (const id of Object.keys(worlds)) worlds[id].sort();
  return {
    chapters: Object.fromEntries(Object.entries(chapters).sort(([a], [b]) => (a < b ? -1 : 1))),
    labs: Object.fromEntries(Object.entries(labs).sort(([a], [b]) => (a < b ? -1 : 1))),
    worlds: Object.fromEntries(Object.entries(worlds).sort(([a], [b]) => (a < b ? -1 : 1))),
    subjects,
    lazyChunks: candidates.filter((p) => !otherText.includes(loaderName(p))),
  };
}

/** The chapter ids in the CHAPTERS list of content/src/registry.ts (the chapters that ship). */
export async function registryChapterIds(registryFile) {
  const source = await readFile(registryFile, 'utf8');
  const list = /export const CHAPTERS: ChapterEntry\[\] = \[([\s\S]*?)\n\];/.exec(source);
  if (!list) throw new Error(`${registryFile} has no CHAPTERS list.`);
  return [...list[1].matchAll(/\bid: '([^']+)'/g)].map((m) => m[1]);
}

/** The lab ids in the LAB_MODELS list of apps/web/src/ui/lab/registry.ts (the labs the app can load). */
export async function registryLabIds(registryFile) {
  const source = await readFile(registryFile, 'utf8');
  const list = /export const LAB_MODELS: Record<string, [^\n]*\{([\s\S]*?)\n\};/.exec(source);
  if (!list) throw new Error(`${registryFile} has no LAB_MODELS list.`);
  return [...list[1].matchAll(/^\s*([a-z0-9-]+): /gm)].map((m) => m[1]);
}

/** The offline-packs.1.json text: code by its name in `chunkDir`, with each chapter's subject and size. */
function packsListing(version, chapterFiles, subjects, sizes) {
  const chapters = Object.fromEntries(
    Object.entries(chapterFiles).map(([id, files]) => [
      id,
      { subject: subjects[id], bytes: files.reduce((sum, p) => sum + sizes.get(p), 0), files: files.map((p) => p.slice(CHUNK_DIR.length)) },
    ]),
  );
  return `${JSON.stringify({ version, chunkDir: CHUNK_URL_DIR, chapters })}\n`;
}

export async function buildServiceWorker(outDir, opts = {}) {
  const {
    templatePath = DEFAULT_TEMPLATE,
    budgetBytes = PRECACHE_BUDGET_BYTES,
    chapterBudgetBytes = CHAPTER_BUDGET_BYTES,
    labBudgetBytes = LAB_BUDGET_BYTES,
    indexBytesPerChapter = INDEX_BYTES_PER_CHAPTER,
    lazyShellBudgetBytes = LAZY_SHELL_BUDGET_BYTES,
    shellForbids = {},
    chapterIds,
    // The labs the app registers (LAB_MODELS): each must have a chunk carrying its marker.
    labIds,
    // The 3D worlds the app builds (WORLD_IDS): each must have a chunk carrying its marker.
    worldIds,
    worldBudgetBytes = WORLD_BUDGET_BYTES,
    // The test-mode export (pnpm build:pages:test), where staged chapters have their own loader.
    testBuild = false,
    // The sub-path the site is served under ('' or '/name'); the worker puts it in front of every path.
    basePath = '',
  } = opts;
  if (!/^(\/[a-z0-9-]+)?$/.test(basePath)) throw new Error(`basePath must be '' or '/name', not "${basePath}".`);

  const exported = (await walk(outDir, outDir))
    .filter((p) => p !== WORKER_FILE && p !== OFFLINE_PACKS_FILE && !NOT_FOUND_PAGES.has(p) && !p.endsWith('.map'))
    .sort();
  if (exported.length === 0) throw new Error(`Nothing to precache: ${outDir} has no files.`);
  const fontTwins = unusedFontTwins(exported);
  const allPaths = exported.filter((p) => !fontTwins.has(p));
  const twins = await payloadTwins(outDir, allPaths);
  const relPaths = allPaths.filter((p) => !twins.has(p));

  const { chapters, labs, worlds, subjects, lazyChunks } = await classifyChunks(outDir, relPaths, { allowPartialLoaders: testBuild, registeredIds: chapterIds ?? [] });
  // A chapter whose marker was lost (tree-shaken, or a module without `marker`) would end up in the shell.
  const unmarked = (chapterIds ?? []).filter((id) => !Object.hasOwn(chapters, id));
  if (unmarked.length > 0) {
    throw new Error(
      `Chapter(s) ${unmarked.sort().join(', ')} have no chunk of their own in the build: their module must export ` +
        `marker = '${CHAPTER_MARKER_PREFIX}<subject>:<id>' and be loaded only through content/src/registry.ts.`,
    );
  }
  // A lab whose marker was lost would be skipped silently: its code counted in the shell, its budget never applied.
  const unmarkedLabs = (labIds ?? []).filter((id) => !Object.hasOwn(labs, id));
  if (unmarkedLabs.length > 0) {
    throw new Error(
      `Lab(s) ${unmarkedLabs.sort().join(', ')} have no chunk carrying their marker in the build: each lab module ` +
        `(apps/web/src/ui/lab/models/<id>.ts) must return marker = '${LAB_MARKER_PREFIX}<id>' (${unmarkedLabs.map((id) => `${LAB_MARKER_PREFIX}${id}`).join(', ')}) ` +
        'and be loaded only through apps/web/src/ui/lab/registry.ts.',
    );
  }
  // A world whose chunk a page names (scene.ts imported statically) would put three.js in every visit's download.
  const unmarkedWorlds = (worldIds ?? []).filter((id) => !Object.hasOwn(worlds, id));
  if (unmarkedWorlds.length > 0) {
    throw new Error(
      `3D world(s) ${unmarkedWorlds.sort().join(', ')} have no lazily loaded chunk carrying their marker ` +
        `(${unmarkedWorlds.map((id) => `${WORLD_MARKER_PREFIX}${id}`).join(', ')}): the scene module must return its marker and be ` +
        'loaded only with import() from the landing page, never named by a page.',
    );
  }
  const chapterFiles = new Set(Object.values(chapters).flat());
  const worldFiles = new Set(Object.values(worlds).flat());

  // The worker's own code is part of the version, so a change to it alone gets a new cache name. Chapter chunks
  // count too: the worker carries saved ones over to the new version's cache.
  const template = await readFile(templatePath, 'utf8');
  const versionHash = createHash('sha256');
  versionHash.update(`worker\0${createHash('sha256').update(template).digest('hex')}\n`);
  versionHash.update(`base\0${basePath}\n`);
  const sizes = new Map();
  for (const relPath of relPaths) {
    const content = await readFile(fileOf(outDir, relPath));
    sizes.set(relPath, (await stat(fileOf(outDir, relPath))).size);
    versionHash.update(`${relPath}\0${createHash('sha256').update(content).digest('hex')}\n`);
  }
  const version = versionHash.digest('hex').slice(0, 12);

  for (const [id, files] of Object.entries(chapters)) {
    const bytes = files.reduce((sum, p) => sum + sizes.get(p), 0);
    if (bytes > chapterBudgetBytes) {
      throw new Error(
        `Chapter ${id}'s code is ${bytes} bytes, over the per-chapter budget of ${chapterBudgetBytes} bytes. ` +
          'Split the chapter or raise CHAPTER_BUDGET_BYTES on purpose.',
      );
    }
  }

  const packs = packsListing(version, chapters, subjects, sizes);
  const chapterCount = Object.keys(chapters).length;
  const perChapter = chapterCount === 0 ? 0 : Math.round(Buffer.byteLength(packs) / chapterCount);
  if (perChapter > indexBytesPerChapter) {
    throw new Error(
      `${OFFLINE_PACKS_FILE} costs ${perChapter} bytes per chapter, over the limit of ${indexBytesPerChapter}. It is precached on ` +
        'every device: split chapter code into fewer chunks or raise INDEX_BYTES_PER_CHAPTER on purpose.',
    );
  }
  // The shell is what install saves: everything but chapter code (saved on first open or by download) and 3D worlds
  // (decoration, never saved ahead).
  const shell = relPaths.filter((p) => !chapterFiles.has(p) && !worldFiles.has(p));
  for (const relPath of shell.filter((p) => /\.(js|html|txt|css)$/.test(p))) {
    const text = await readFile(fileOf(outDir, relPath), 'utf8');
    for (const [marker, what] of Object.entries(shellForbids)) {
      if (text.includes(marker)) throw new Error(`${relPath} is in the app shell but carries ${what}. Load it lazily or keep it out of screen code.`);
    }
  }
  const labFiles = new Set(Object.values(labs).flat());
  const labBytes = Object.fromEntries(Object.entries(labs).map(([id, list]) => [id, list.reduce((sum, p) => sum + sizes.get(p), 0)]));
  for (const [id, bytes] of Object.entries(labBytes)) {
    if (bytes > labBudgetBytes) {
      throw new Error(`Lab ${id}'s code is ${bytes} bytes, over the per-lab budget of ${labBudgetBytes} bytes. Split the lab or raise LAB_BUDGET_BYTES on purpose.`);
    }
  }
  const worldBytes = Object.fromEntries(Object.entries(worlds).map(([id, list]) => [id, list.reduce((sum, p) => sum + sizes.get(p), 0)]));
  for (const [id, bytes] of Object.entries(worldBytes)) {
    if (bytes > worldBudgetBytes) {
      throw new Error(`3D world ${id}'s code is ${bytes} bytes, over the 3D world budget of ${worldBudgetBytes} bytes. Trim the scene or raise WORLD_BUDGET_BYTES on purpose.`);
    }
  }
  const lazyInShell = lazyChunks.filter((p) => !chapterFiles.has(p) && !labFiles.has(p) && !worldFiles.has(p));
  const lazyShellBytes = lazyInShell.reduce((sum, p) => sum + sizes.get(p), 0);
  if (lazyShellBytes > lazyShellBudgetBytes) {
    throw new Error(
      `The shell holds ${lazyShellBytes} bytes of chunks that no page names (${lazyInShell.join(', ')}), over the limit of ` +
        `${lazyShellBudgetBytes}. Check that code only chapters load still reaches their packs (\`chunksOnlyChaptersLoad\`).`,
    );
  }
  const totalBytes = shell.reduce((sum, p) => sum + sizes.get(p), 0) + Buffer.byteLength(packs);
  // Lab code is precached too (labs work offline), but each lab answers to LAB_BUDGET_BYTES, so the shell budget
  // measures everything else: a new chapter's labs no longer move it (23 Dec).
  const shellBytes = totalBytes - Object.values(labBytes).reduce((sum, b) => sum + b, 0);
  if (shellBytes > budgetBytes) {
    throw new Error(
      `The app shell (the precache without lab code) is ${shellBytes} bytes, over the budget of ${budgetBytes} bytes. ` +
        'Leave something out of the export or raise PRECACHE_BUDGET_BYTES on purpose.',
    );
  }

  const files = [...shell, OFFLINE_PACKS_FILE].sort().map(urlPathOf);

  for (const token of ['__VERSION__', '__PRECACHE__', ...(basePath ? ['__BASE__'] : [])]) {
    if (!template.includes(token)) throw new Error(`The worker template has no ${token} placeholder.`);
  }
  const source = template
    .replaceAll('__VERSION__', () => version)
    .replaceAll('__BASE__', () => basePath)
    .replaceAll('__PRECACHE__', () => JSON.stringify(files));
  await writeFile(join(outDir, OFFLINE_PACKS_FILE), packs);
  await writeFile(join(outDir, WORKER_FILE), source);

  const chapterUrls = Object.fromEntries(Object.entries(chapters).map(([id, list]) => [id, list.map(urlPathOf)]));
  const chapterBytes = Object.fromEntries(Object.entries(chapters).map(([id, list]) => [id, list.reduce((sum, p) => sum + sizes.get(p), 0)]));
  const labUrls = Object.fromEntries(Object.entries(labs).map(([id, list]) => [id, list.map(urlPathOf)]));
  const worldUrls = Object.fromEntries(Object.entries(worlds).map(([id, list]) => [id, list.map(urlPathOf)]));
  return { version, files, totalBytes, shellBytes, lazyShellBytes, chapters: chapterUrls, chapterBytes, labs: labUrls, labBytes, worlds: worldUrls, worldBytes, subjects, twins: [...twins].sort(), fontTwins: [...fontTwins].sort() };
}

/** Builds the worker for the export in `outDir` and prints the sizes against their budgets. */
export async function buildServiceWorkerCli(outDir, env = process.env) {
  const chapterIds = await registryChapterIds(join(ROOT, 'content', 'src', 'registry.ts'));
  const labIds = await registryLabIds(join(ROOT, 'apps', 'web', 'src', 'ui', 'lab', 'registry.ts'));
  const basePath = env.NEXT_PUBLIC_BASE_PATH ?? '';
  const testBuild = env.NEXT_PUBLIC_TEST_MODE === '1';
  const result = await buildServiceWorker(outDir, { chapterIds, labIds, worldIds: WORLD_IDS, basePath, shellForbids: SHELL_FORBIDS, testBuild });
  const { version, files, totalBytes, shellBytes, lazyShellBytes, chapterBytes, labBytes, worldBytes, twins, fontTwins } = result;
  console.log(
    `Service worker ${version}${basePath ? ` under ${basePath}/` : ''}: ${files.length} files, ${totalBytes} bytes precached, ` +
      `${shellBytes} of them the shell without labs (budget ${PRECACHE_BUDGET_BYTES}); ${lazyShellBytes} bytes of chunks no page names (limit ${LAZY_SHELL_BUDGET_BYTES}); ` +
      `${twins.length} payload twins and ${fontTwins.length} unused font files left out.`,
  );
  const ids = Object.keys(chapterBytes);
  console.log(`Chapter packs: ${ids.length}${ids.length ? ` (${ids.map((id) => `${id}: ${chapterBytes[id]} bytes`).join(', ')}; budget ${CHAPTER_BUDGET_BYTES} each)` : ''}.`);
  const builtLabs = Object.keys(labBytes);
  const builtWorlds = Object.keys(worldBytes);
  console.log(
    `3D worlds, not precached: ${builtWorlds.map((id) => `${id}: ${worldBytes[id]} bytes`).join(', ')} (budget ${WORLD_BUDGET_BYTES} each).`,
  );
  console.log(`Labs: ${builtLabs.length}${builtLabs.length ? ` (${builtLabs.map((id) => `${id}: ${labBytes[id]} bytes`).join(', ')}; budget ${LAB_BUDGET_BYTES} each)` : ''}.`);
  return result;
}

const isCli = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const { resolveOutDir } = await import('./postbuild.mjs');
  await buildServiceWorkerCli(process.argv[2] ?? resolveOutDir(process.env));
}
