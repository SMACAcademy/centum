import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  assertLoaderChunksPlaced,
  buildServiceWorker,
  CHAPTER_BUDGET_BYTES,
  CHAPTER_MARKER_PREFIX,
  LAB_BUDGET_BYTES,
  LAB_MARKER_PREFIX,
  classifyChunks,
  PRECACHE_BUDGET_BYTES,
  registryChapterIds,
  registryLabIds,
  unusedFontTwins,
  WORLD_BUDGET_BYTES,
  WORLD_IDS,
  WORLD_MARKER_PREFIX,
} from './build-sw.mjs';

/** Plan 1D Task 2. Ported from CA_Foundation tests/unit/pwa/build-sw.test.ts: topics are chapters, with no pages of their own. */
let outDir: string;

async function put(relPath: string, content: string | Buffer): Promise<void> {
  const full = join(outDir, relPath);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content);
}

async function precacheOf(): Promise<string[]> {
  const source = await readFile(join(outDir, 'sw.js'), 'utf8');
  const match = /const PRECACHE = (\[[^\]]*\])/.exec(source);
  if (!match?.[1]) throw new Error('sw.js has no precache list');
  return JSON.parse(match[1]) as string[];
}

interface Packs {
  version: string;
  chunkDir: string;
  chapters: Record<string, { subject: string; bytes: number; files: string[] }>;
}
const packsOf = async (): Promise<Packs> => JSON.parse(await readFile(join(outDir, 'offline-packs.1.json'), 'utf8')) as Packs;

beforeEach(async () => {
  outDir = await mkdtemp(join(tmpdir(), 'centum-sw-'));
  await put('index.html', '<html>start</html>');
  await put('offline/index.html', '<html>offline</html>');
  await put('_next/static/chunks/app.js', 'console.log(1)');
  await put('_next/static/chunks/app.js.map', '{"version":3}');
  await put('manifest.webmanifest', '{}');
});

afterEach(async () => {
  await rm(outDir, { recursive: true, force: true });
});

// Each test builds a whole service worker from files on disk; under a full parallel run that can pass 5 s (D5, 17 Dec).
describe('buildServiceWorker', { timeout: 30_000 }, () => {
  it('serves under a base path: fills BASE, keeps the list as exported, and gets its own version', async () => {
    const { version: rootVersion, files: rootFiles } = await buildServiceWorker(outDir);
    const { version, files } = await buildServiceWorker(outDir, { basePath: '/centum' });
    const source = await readFile(join(outDir, 'sw.js'), 'utf8');
    expect(source).toContain("const BASE = '/centum';");
    expect(source).not.toContain('__BASE__');
    expect(files).toEqual(rootFiles);
    expect(version).not.toBe(rootVersion);
    await expect(buildServiceWorker(outDir, { basePath: 'centum' })).rejects.toThrow(/basePath/);
    await expect(buildServiceWorker(outDir, { basePath: '/a/b' })).rejects.toThrow(/basePath/);
  });

  it('writes sw.js with every exported path and a 12-character version', async () => {
    const { version, files } = await buildServiceWorker(outDir);
    expect(version).toMatch(/^[0-9a-f]{12}$/);
    const source = await readFile(join(outDir, 'sw.js'), 'utf8');
    expect(source).toContain(`const VERSION = '${version}';`);
    expect(source).not.toContain('__VERSION__');
    expect(source).not.toContain('__PRECACHE__');
    expect(await precacheOf()).toEqual(files);
    expect(files).toEqual(expect.arrayContaining(['/index.html', '/offline/index.html', '/_next/static/chunks/app.js', '/manifest.webmanifest', '/offline-packs.1.json']));
  });

  it('produces a worker that parses as JavaScript', async () => {
    await buildServiceWorker(outDir);
    const source = await readFile(join(outDir, 'sw.js'), 'utf8');
    expect(() => new Script(source)).not.toThrow();
  });

  it('keeps sw.js and source maps out of the precache, even when sw.js already exists', async () => {
    await buildServiceWorker(outDir);
    const second = await buildServiceWorker(outDir);
    expect(second.files).not.toContain('/sw.js');
    expect(second.files.some((f) => f.endsWith('.map'))).toBe(false);
  });

  it('keeps the not-found pages out of the precache, so a 404 answer cannot fail the install', async () => {
    await put('404.html', '<html>not found</html>');
    await put('404/index.html', '<html>not found</html>');
    await put('_not-found/index.html', '<html>not found</html>');
    const { files } = await buildServiceWorker(outDir);
    expect(files.filter((f) => /404|not-found/.test(f))).toEqual([]);
  });

  it('gives the same version for the same files, and a new one when a file changes or is added', async () => {
    const first = await buildServiceWorker(outDir);
    expect((await buildServiceWorker(outDir)).version).toBe(first.version);
    await put('index.html', '<html>start, edited</html>');
    const edited = await buildServiceWorker(outDir);
    expect(edited.version).not.toBe(first.version);
    await put('settings/index.html', '<html>settings</html>');
    const added = await buildServiceWorker(outDir);
    expect(added.version).not.toBe(edited.version);
    expect(added.files).toContain('/settings/index.html');
  });

  it('changes the version when only the worker template changes', async () => {
    const templateDir = await mkdtemp(join(tmpdir(), 'centum-swtpl-'));
    const templatePath = join(templateDir, 'sw.template.js');
    try {
      const template = await readFile(fileURLToPath(new URL('../apps/web/src/sw/sw.template.js', import.meta.url)), 'utf8');
      await writeFile(templatePath, template);
      const before = await buildServiceWorker(outDir, { templatePath });
      await writeFile(templatePath, `${template}\n// a change to the worker only\n`);
      const after = await buildServiceWorker(outDir, { templatePath });
      expect(after.version).not.toBe(before.version);
      expect(after.files).toEqual(before.files);
    } finally {
      await rm(templateDir, { recursive: true, force: true });
    }
  });

  it('throws, and writes nothing, when the precache is over the budget; accepts exactly the budget', async () => {
    await put('big.bin', Buffer.alloc(PRECACHE_BUDGET_BYTES + 1));
    await expect(buildServiceWorker(outDir)).rejects.toThrow(/precache/i);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
    await rm(join(outDir, 'big.bin'));
    const { totalBytes } = await buildServiceWorker(outDir);
    await put('pad.bin', Buffer.alloc(PRECACHE_BUDGET_BYTES - totalBytes));
    expect((await buildServiceWorker(outDir)).totalBytes).toBe(PRECACHE_BUDGET_BYTES);
    await expect(buildServiceWorker(outDir, { budgetBytes: 10 })).rejects.toThrow(/precache/i);
  });

  it('leaves .woff and .ttf twins of a woff2 out of the precache and the version, keeping lone ones', async () => {
    await put('_next/static/media/KaTeX_Main-Regular.abc.woff2', 'w2');
    const before = await buildServiceWorker(outDir);
    await put('_next/static/media/KaTeX_Main-Regular.def.woff', 'w1'.repeat(1000));
    await put('_next/static/media/KaTeX_Main-Regular.ghi.ttf', 'tt'.repeat(1000));
    await put('_next/static/media/Only-Ttf.jkl.ttf', 'tt');
    const after = await buildServiceWorker(outDir);
    expect(after.files).toContain('/_next/static/media/KaTeX_Main-Regular.abc.woff2');
    expect(after.files).toContain('/_next/static/media/Only-Ttf.jkl.ttf');
    expect(after.files.filter((f) => f.includes('KaTeX_Main-Regular.def') || f.includes('KaTeX_Main-Regular.ghi'))).toEqual([]);
    expect(after.fontTwins).toEqual(['_next/static/media/KaTeX_Main-Regular.def.woff', '_next/static/media/KaTeX_Main-Regular.ghi.ttf']);
    expect(after.totalBytes - before.totalBytes).toBe(2);
  });

  it('leaves out each __next._full.txt that repeats its index.txt', async () => {
    await put('home/index.txt', 'same payload');
    await put('home/__next._full.txt', 'same payload');
    await put('settings/index.txt', 'one payload');
    await put('settings/__next._full.txt', 'another payload');
    const { files, twins } = await buildServiceWorker(outDir);
    expect(twins).toEqual(['home/__next._full.txt']);
    expect(files).toContain('/home/index.txt');
    expect(files).not.toContain('/home/__next._full.txt');
    expect(files).toEqual(expect.arrayContaining(['/settings/index.txt', '/settings/__next._full.txt']));
  });
});

describe('unusedFontTwins', () => {
  it('matches by family, the name before the first dot', () => {
    const twins = unusedFontTwins(['_next/static/media/inter-latin-400-normal.a.woff2', '_next/static/media/inter-latin-400-normal.b.woff', '_next/static/media/inter-latin-500-normal.c.woff']);
    expect([...twins]).toEqual(['_next/static/media/inter-latin-400-normal.b.woff']);
  });
});

/** A built chunk holding the code of the given chapter modules (each carries its marker string). */
function chunk(...ids: string[]): string {
  return `(globalThis.TURBOPACK||[]).push([${ids.map((id) => `{marker:()=>"${CHAPTER_MARKER_PREFIX}physics:${id}"}`).join(',')}]);`;
}

const PLAY_LOADER =
  'load(["static/chunks/p03.js","static/chunks/p03-more.js","static/chunks/shared.js"]);load(["static/chunks/shared.js","static/chunks/p04.js"])';
const SHARED_CODE = 'function sharedByChapters(){}';

describe('buildServiceWorker: chapter chunks', { timeout: 30_000 }, () => {
  beforeEach(async () => {
    // The play page names its own chunks; the chapter chunks are named only by the registry's loader inside them.
    await put('play/index.html', '<script src="/_next/static/chunks/play.js"></script>');
    await put('_next/static/chunks/play.js', PLAY_LOADER);
    await put('_next/static/chunks/p03.js', chunk('phy12-03'));
    await put('_next/static/chunks/p03-more.js', `${chunk('phy12-03')}/* more code */`);
    await put('_next/static/chunks/p04.js', chunk('phy12-04'));
    await put('_next/static/chunks/shared.js', SHARED_CODE);
  });

  it('classifies a chunk holding one chapter marker, named by no page, as that chapter’s, with its subject', async () => {
    const { chapters, subjects } = await classifyChunks(outDir, ['play/index.html', '_next/static/chunks/play.js', '_next/static/chunks/p03.js', '_next/static/chunks/p03-more.js', '_next/static/chunks/p04.js', '_next/static/chunks/shared.js']);
    expect(chapters).toEqual({
      'phy12-03': ['_next/static/chunks/p03-more.js', '_next/static/chunks/p03.js', '_next/static/chunks/shared.js'],
      'phy12-04': ['_next/static/chunks/p04.js', '_next/static/chunks/shared.js'],
    });
    expect(subjects).toEqual({ 'phy12-03': 'physics', 'phy12-04': 'physics' });
  });

  it('gives a chunk only chapters load to each of them, not to the shell', async () => {
    const { files, chapters } = await buildServiceWorker(outDir);
    expect(files).not.toContain('/_next/static/chunks/shared.js');
    expect(chapters['phy12-03']).toContain('/_next/static/chunks/shared.js');
    expect(chapters['phy12-04']).toContain('/_next/static/chunks/shared.js');
  });

  it.each([
    ['a page names it', 'home/index.html', '<script src="/_next/static/chunks/shared.js"></script>'],
    ['a loader without a chapter names it', '_next/static/chunks/other.js', 'load(["static/chunks/shared.js","static/chunks/other.js"])'],
    ['code names it outside a loader list', '_next/static/chunks/other.js', 'run("static/chunks/shared.js")'],
  ])('keeps such a chunk in the shell when %s', async (_why, file, text) => {
    await put(file, text);
    const { files, chapters } = await buildServiceWorker(outDir, { lazyShellBudgetBytes: 1_000_000 });
    expect(files).toContain('/_next/static/chunks/shared.js');
    expect(chapters['phy12-03']).not.toContain('/_next/static/chunks/shared.js');
  });

  describe('checks the split against the loaders', () => {
    const C = '_next/static/chunks/';
    const texts = (...extra: [string, string][]) =>
      new Map<string, string>([
        [`${C}reg.js`, 'load(["static/chunks/p03.js","static/chunks/shared.js"]);load(["static/chunks/p04.js","static/chunks/shared.js"])'],
        [`${C}p03.js`, chunk('phy12-03')],
        [`${C}p04.js`, chunk('phy12-04')],
        [`${C}shared.js`, SHARED_CODE],
        ...extra,
      ]);
    const chapterOf = new Map([
      [`${C}p03.js`, 'phy12-03'],
      [`${C}p04.js`, 'phy12-04'],
    ]);
    const packed = (...also: string[]) => ({ 'phy12-03': [`${C}p03.js`, ...also.map((c) => `${C}${c}`)], 'phy12-04': [`${C}p04.js`, ...also.map((c) => `${C}${c}`)] });

    it('accepts a chunk in the pack of each chapter that loads it', () => {
      expect(() => assertLoaderChunksPlaced(texts(), '', chapterOf, packed('shared.js'))).not.toThrow();
    });
    it('fails when a chunk a chapter loads is in another chapter’s pack only', () => {
      const chapters = { 'phy12-03': [`${C}p03.js`], 'phy12-04': [`${C}p04.js`, `${C}shared.js`] };
      expect(() => assertLoaderChunksPlaced(texts(), '', chapterOf, chapters)).toThrow(/phy12-03 loads .*shared\.js.*neither/);
    });
    it('fails when a chunk only chapters’ lists name stays in the shell, unexplained', () => {
      expect(() => assertLoaderChunksPlaced(texts(), '', chapterOf, packed())).toThrow(/shared\.js.*stay.*shell/);
    });
    it('lets such a chunk stay in the shell when a page or other code names it', () => {
      expect(() => assertLoaderChunksPlaced(texts(), 'src="/_next/static/chunks/shared.js"', chapterOf, packed())).not.toThrow();
    });
  });

  it('fails when too much code no page names stays in the shell', async () => {
    await put('_next/static/chunks/lazy.js', 'x'.repeat(5000));
    await expect(buildServiceWorker(outDir, { lazyShellBudgetBytes: 4000 })).rejects.toThrow(/no page names.*lazy\.js/s);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
    await expect(buildServiceWorker(outDir, { lazyShellBudgetBytes: 6000 })).resolves.toBeDefined();
  });

  it('leaves chapter chunks out of the precache and its budget', async () => {
    const { files, totalBytes } = await buildServiceWorker(outDir);
    expect(files.filter((f) => /p0[34]/.test(f))).toEqual([]);
    await put('_next/static/chunks/p04.js', chunk('phy12-04') + ' '.repeat(PRECACHE_BUDGET_BYTES));
    const big = await buildServiceWorker(outDir, { chapterBudgetBytes: PRECACHE_BUDGET_BYTES * 2 });
    // Only the size written in the pack index grows (a few digits), never the shell.
    expect(big.totalBytes - totalBytes).toBeLessThan(10);
  });

  it('writes offline-packs.1.json with the version, each chapter’s subject, size and chunk names, and precaches it', async () => {
    const { version, files, chapterBytes } = await buildServiceWorker(outDir);
    const packs = await packsOf();
    expect(packs.version).toBe(version);
    expect(packs.chunkDir).toBe('/_next/static/chunks/');
    expect(packs.chapters['phy12-03']).toEqual({ subject: 'physics', bytes: chapterBytes['phy12-03'], files: ['p03-more.js', 'p03.js', 'shared.js'] });
    expect(packs.chapters['phy12-04']?.files).toEqual(['p04.js', 'shared.js']);
    expect(files).toContain('/offline-packs.1.json');
  });

  it('gives a new version when only a chapter chunk changes', async () => {
    const before = await buildServiceWorker(outDir);
    await put('_next/static/chunks/p04.js', `${chunk('phy12-04')}/* edited */`);
    expect((await buildServiceWorker(outDir)).version).not.toBe(before.version);
  });

  it('throws, and writes nothing, when one chapter is over the chapter budget', async () => {
    await put('_next/static/chunks/p03-more.js', chunk('phy12-03') + ' '.repeat(CHAPTER_BUDGET_BYTES));
    await expect(buildServiceWorker(outDir)).rejects.toThrow(/phy12-03.*over the per-chapter budget/);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
    await expect(readFile(join(outDir, 'offline-packs.1.json'))).rejects.toThrow();
  });

  it('fails when the pack index costs too much per chapter', async () => {
    await expect(buildServiceWorker(outDir, { indexBytesPerChapter: 20 })).rejects.toThrow(/offline-packs\.1\.json.*bytes per chapter/);
  });

  it('fails when a chunk outside the registry loads only some of the chapters, and writes nothing', async () => {
    await put('_next/static/chunks/other.js', 'load(["static/chunks/p04.js"])');
    await expect(buildServiceWorker(outDir)).rejects.toThrow(/other\.js.*phy12-04.*not.*phy12-03.*registry/s);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
  });

  it('in the test build, allows the staged list as a second loader, and packs its chapters (plan 2A)', async () => {
    // Test mode loads chapters awaiting their examiner through content/src/staged.ts, a loader of its own.
    await put('_next/static/chunks/staged.js', 'load(["static/chunks/p04.js"])');
    const { chapters } = await buildServiceWorker(outDir, { testBuild: true, chapterIds: ['phy12-03'] });
    expect(chapters['phy12-04']).toContain('/_next/static/chunks/p04.js');
  });

  it('in the test build, accepts the real shape: the registry names only registered chapters, the staged list only staged ones (2B review I1)', async () => {
    await put('_next/static/chunks/play.js', 'load(["static/chunks/p03.js","static/chunks/p03-more.js","static/chunks/shared.js"])');
    await put('_next/static/chunks/staged.js', 'load(["static/chunks/p04.js","static/chunks/shared.js"])');
    const { chapters } = await buildServiceWorker(outDir, { testBuild: true, chapterIds: ['phy12-03'] });
    expect(Object.keys(chapters).sort()).toEqual(['phy12-03', 'phy12-04']);
  });

  it('in the test build, still fails a partial loader that names a registered chapter (plan 2B: only the staged list is exempt)', async () => {
    // Both chapters are registered (the registry names both); a loader naming only one of them is not the staged list.
    await put('_next/static/chunks/other.js', 'load(["static/chunks/p03.js"])');
    await expect(buildServiceWorker(outDir, { testBuild: true, chapterIds: ['phy12-03', 'phy12-04'] })).rejects.toThrow(/other\.js.*registry/s);
  });

  it('fails when a registered chapter has no chunk of its own (its marker was lost)', async () => {
    await expect(buildServiceWorker(outDir, { chapterIds: ['phy12-03', 'phy12-04'] })).resolves.toBeDefined();
    await rm(join(outDir, 'sw.js'));
    await expect(buildServiceWorker(outDir, { chapterIds: ['phy12-03', 'phy12-05'] })).rejects.toThrow(/phy12-05.*marker/s);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
  });
});

describe('registryChapterIds', () => {
  it('reads the CHAPTERS list of the real registry', async () => {
    expect(await registryChapterIds(fileURLToPath(new URL('../content/src/registry.ts', import.meta.url)))).toEqual(['phy11-02', 'phy11-03', 'phy11-04', 'phy11-05', 'phy11-06', 'phy11-07', 'phy11-08', 'phy11-09', 'phy11-10', 'phy11-11', 'phy11-12', 'phy11-13', 'phy11-14', 'phy12-01', 'phy12-02', 'phy12-03', 'phy12-04', 'phy12-05', 'phy12-06', 'phy12-07', 'phy12-08', 'phy12-09', 'phy12-10', 'phy12-11', 'phy12-12', 'phy12-13', 'phy12-14']);
  });

  it('fails when the file has no CHAPTERS list', async () => {
    await put('registry.ts', 'export const OTHER = [];\n');
    await expect(registryChapterIds(join(outDir, 'registry.ts'))).rejects.toThrow(/CHAPTERS/);
  });
});

describe('chapter modules', () => {
  it('every registered chapter module exports its marker with its subject', async () => {
    const { CHAPTERS } = await import('../content/src/registry');
    for (const entry of CHAPTERS) {
      const mod = (await entry.load()) as unknown as { marker?: string };
      expect(mod.marker).toBe(`${CHAPTER_MARKER_PREFIX}${entry.subject}:${entry.id}`);
    }
    // Loading every chapter compiles all of its TypeScript: 3 s alone, but past 30 s once on a crowded machine (23 Dec).
  }, 90_000);
});

describe('shell markers', () => {
  it('fails when a shell file carries code that must stay out of it, naming what it is', async () => {
    await put('_next/static/chunks/app.js', 'const m="ids are alphanumeric with dashes"');
    await expect(buildServiceWorker(outDir, { shellForbids: { 'ids are alphanumeric with dashes': 'the lab schema' } })).rejects.toThrow(/app\.js.*the lab schema/s);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
  });

  it('allows that code in a chapter pack', async () => {
    await put('play/index.html', '<script src="/_next/static/chunks/play.js"></script>');
    await put('_next/static/chunks/play.js', 'load(["static/chunks/p03.js"])');
    await put('_next/static/chunks/p03.js', `${chunk('phy12-03')};const m="ids are alphanumeric with dashes"`);
    await expect(buildServiceWorker(outDir, { shellForbids: { 'ids are alphanumeric with dashes': 'the lab schema' } })).resolves.toBeDefined();
  });
});

/** A lab module's chunk (each carries its marker in the object the registry returns). */
const labChunk = (id: string, pad = 0) => `({model:{},renderer:{},marker:"${LAB_MARKER_PREFIX}${id}"})${' '.repeat(pad)}`;

describe('buildServiceWorker: lab chunks (plan 2B Task 1)', { timeout: 30_000 }, () => {
  beforeEach(async () => {
    await put('play/index.html', '<script src="/_next/static/chunks/play.js"></script>');
    await put('_next/static/chunks/play.js', 'load(["static/chunks/lab-ray.js","static/chunks/lab-ray-draw.js"]);load(["static/chunks/lab-wave.js"])');
    await put('_next/static/chunks/lab-ray.js', labChunk('rayoptics'));
    await put('_next/static/chunks/lab-ray-draw.js', 'function drawRays(){}');
    await put('_next/static/chunks/lab-wave.js', labChunk('waveoptics'));
  });

  it('keeps lab chunks in the precache (labs work offline) but counts them per lab, not against the lazy budget', async () => {
    const { files, labs, labBytes, lazyShellBytes } = await buildServiceWorker(outDir, { lazyShellBudgetBytes: 14 });
    expect(files).toEqual(expect.arrayContaining(['/_next/static/chunks/lab-ray.js', '/_next/static/chunks/lab-ray-draw.js', '/_next/static/chunks/lab-wave.js']));
    expect(labs.rayoptics).toEqual(['/_next/static/chunks/lab-ray-draw.js', '/_next/static/chunks/lab-ray.js']);
    expect(labs.waveoptics).toEqual(['/_next/static/chunks/lab-wave.js']);
    expect(labBytes.rayoptics).toBeGreaterThan(0);
    // Only the fixture's own app.js (14 bytes, named by no page) counts; the labs do not.
    expect(lazyShellBytes).toBe(14);
  });

  it('holds the shell budget to the shell without lab code, which each lab budget covers (23 Dec)', async () => {
    const { totalBytes, labBytes } = await buildServiceWorker(outDir);
    const labTotal = Object.values(labBytes).reduce((a, b) => a + b, 0);
    expect(labTotal).toBeGreaterThan(0);
    // A budget below the whole precache but not below the shell without labs passes...
    await expect(buildServiceWorker(outDir, { budgetBytes: totalBytes - labTotal })).resolves.toBeDefined();
    // ...and one byte less fails.
    await expect(buildServiceWorker(outDir, { budgetBytes: totalBytes - labTotal - 1 })).rejects.toThrow(/shell/i);
  });

  it('fails when one lab is over the lab budget, naming it', async () => {
    await put('_next/static/chunks/lab-wave.js', labChunk('waveoptics', LAB_BUDGET_BYTES));
    await expect(buildServiceWorker(outDir)).rejects.toThrow(/waveoptics.*over the per-lab budget/);
  });

  it('fails, naming the lab, when a registered lab has no marker in the output (plan 2C follow-up 6)', async () => {
    await expect(buildServiceWorker(outDir, { labIds: ['rayoptics', 'waveoptics'] })).resolves.toBeDefined();
    await rm(join(outDir, 'sw.js'));
    // The waveoptics chunk lost its marker (tree-shaken, or a module without `marker`): without the check it would
    // simply be skipped, its code counted in the shell and its budget never applied.
    await put('_next/static/chunks/lab-wave.js', '({model:{},renderer:{}})');
    await expect(buildServiceWorker(outDir, { labIds: ['rayoptics', 'waveoptics'] })).rejects.toThrow(/waveoptics.*__labModule:waveoptics/s);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
  });
});

describe('registryLabIds', () => {
  it('reads the LAB_MODELS list of the real lab registry', async () => {
    const ids = await registryLabIds(fileURLToPath(new URL('../apps/web/src/ui/lab/registry.ts', import.meta.url)));
    expect(ids).toEqual(expect.arrayContaining(['dccircuit', 'rayoptics', 'waveoptics', 'lorentz', 'magmatter', 'induction', 'accircuit', 'efield', 'capacitor']));
  });

  it('fails when the file has no LAB_MODELS list', async () => {
    await put('registry.ts', 'export const OTHER = {};\n');
    await expect(registryLabIds(join(outDir, 'registry.ts'))).rejects.toThrow(/LAB_MODELS/);
  });
});

/** The landing world's own chunk (the scene module carries its marker in the scene it returns). */
const worldChunk = (pad = 0) => `({frame(){},marker:"${WORLD_MARKER_PREFIX}landing"})${' '.repeat(pad)}`;

describe('buildServiceWorker: the landing world (three.js)', { timeout: 30_000 }, () => {
  beforeEach(async () => {
    // The landing page names its own chunk; that chunk loads the scene and three.js together with import().
    await put('index.html', '<html><script src="/_next/static/chunks/landing.js"></script></html>');
    await put('_next/static/chunks/landing.js', 'load(["static/chunks/three.js","static/chunks/world.js"])');
    await put('_next/static/chunks/three.js', 'var REVISION="181";');
    await put('_next/static/chunks/world.js', worldChunk());
  });

  it('leaves the world and the chunks only it loads out of the precache, the precache total and the lazy budget', async () => {
    const { files, worlds, worldBytes, lazyShellBytes, totalBytes } = await buildServiceWorker(outDir, { lazyShellBudgetBytes: 14, worldIds: WORLD_IDS });
    expect(files).not.toContain('/_next/static/chunks/three.js');
    expect(files).not.toContain('/_next/static/chunks/world.js');
    // The page's own chunk, which only asks for the world, stays in the shell.
    expect(files).toContain('/_next/static/chunks/landing.js');
    expect(worlds.landing).toEqual(['/_next/static/chunks/three.js', '/_next/static/chunks/world.js']);
    expect(worldBytes.landing).toBeGreaterThan(0);
    // Only the fixture's own app.js (14 bytes, named by no page) counts against the lazy budget.
    expect(lazyShellBytes).toBe(14);
    // A much bigger three.js changes nothing the device saves at install.
    await put('_next/static/chunks/three.js', 'x'.repeat(PRECACHE_BUDGET_BYTES));
    const big = await buildServiceWorker(outDir, { lazyShellBudgetBytes: 14, worldIds: WORLD_IDS, worldBudgetBytes: PRECACHE_BUDGET_BYTES * 2 });
    expect(big.totalBytes).toBe(totalBytes);
  });

  it('holds the world to its own budget, naming it', async () => {
    await put('_next/static/chunks/three.js', 'x'.repeat(WORLD_BUDGET_BYTES));
    await expect(buildServiceWorker(outDir, { worldIds: WORLD_IDS })).rejects.toThrow(/landing.*over the 3D world budget/);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
  });

  it('fails when a page names the world’s chunk: three.js must be loaded with import(), never with the page', async () => {
    await put('index.html', '<html><script src="/_next/static/chunks/landing.js"></script><script src="/_next/static/chunks/world.js"></script></html>');
    await expect(buildServiceWorker(outDir, { worldIds: WORLD_IDS, lazyShellBudgetBytes: 1_000_000 })).rejects.toThrow(/landing.*__worldModule:landing/s);
    await expect(readFile(join(outDir, 'sw.js'))).rejects.toThrow();
  });

  it('fails when the world’s marker is lost', async () => {
    await put('_next/static/chunks/world.js', '({frame(){}})');
    await expect(buildServiceWorker(outDir, { worldIds: WORLD_IDS, lazyShellBudgetBytes: 1_000_000 })).rejects.toThrow(/__worldModule:landing/);
  });

  it('keeps a chunk the app also loads in the shell, so a screen never loses code it needs offline', async () => {
    await put('_next/static/chunks/app.js', 'load(["static/chunks/three.js"])');
    const { files, worlds } = await buildServiceWorker(outDir, { worldIds: WORLD_IDS, lazyShellBudgetBytes: 1_000_000 });
    expect(files).toContain('/_next/static/chunks/three.js');
    expect(worlds.landing).toEqual(['/_next/static/chunks/world.js']);
  });
});

describe('the landing scene module', () => {
  it('carries the marker of every world the build expects', async () => {
    const source = await readFile(fileURLToPath(new URL('../apps/web/src/ui/landing/scene.ts', import.meta.url)), 'utf8');
    for (const id of WORLD_IDS) expect(source).toContain(`${WORLD_MARKER_PREFIX}${id}`);
  });
});
