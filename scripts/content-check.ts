// Validates every chapter pack (full rules for real chapters, relaxed for fixtures) and runs the harness on every
// template at 300 seeds. Prints each issue and exits 1 if there are any. Usage: pnpm content:check
//
// Templates do not depend on each other, so they are shared out over a few processes (one after another they took
// close to two minutes: a few templates check their answers by stepping through a motion, at 11 s each). Whole chapters
// would share out badly, since three of them hold most of the work. A worker is this same script with its share in
// CONTENT_CHECK_SHARE, as "2/6".
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { validatePack } from '@centum/content-schema';
import { checkQuestion, runHarness } from '@centum/generators';
import { FIXTURE_CHAPTERS } from '../content/src/fixtures';
import { FIXTURE_RULES } from '../content/src/fixtures/rules';
import { CHAPTERS, type ChapterEntry } from '../content/src/registry';
import { STAGED } from '../content/src/staged';

interface Tally {
  problems: number;
  chapters: number;
  templates: number;
}
const tally: Tally = { problems: 0, chapters: 0, templates: 0 };
const share = /^(\d+)\/(\d+)$/.exec(process.env['CONTENT_CHECK_SHARE'] ?? '');
const real = [...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id))];
const entries: { entry: ChapterEntry; relaxed: boolean }[] = [...real.map((entry) => ({ entry, relaxed: false })), ...FIXTURE_CHAPTERS.map((entry) => ({ entry, relaxed: true }))];

function report(text: string) {
  tally.problems++;
  console.error(text);
}

if (share) {
  const [k, of] = [Number(share[1]), Number(share[2])];
  let next = 0; // counts every template of every chapter, so each worker takes every sixth one
  for (const [i, { entry, relaxed }] of entries.entries()) {
    const { pack, templates } = await entry.load();
    const mine = templates.filter(() => next++ % of === k);
    tally.templates += mine.length;
    const issues = runHarness(mine, { seeds: 300 }).issues;
    if (i % of === k) {
      tally.chapters++;
      const result = relaxed ? validatePack(pack, FIXTURE_RULES) : validatePack(pack);
      if (!result.ok) for (const e of result.errors) report(`${entry.id}: ${e}`);
      const authored = [...pack.handwritten, ...pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])))];
      issues.push(...authored.flatMap((q) => checkQuestion(q)));
    }
    for (const issue of issues) report(`${issue.templateId} seed ${issue.seed}: ${issue.rule}: ${issue.detail}`);
  }
  process.send?.(tally);
} else {
  const workers = Math.min(6, availableParallelism());
  const results = await Promise.all(
    Array.from(
      { length: workers },
      (_, k) =>
        new Promise<Tally>((resolve, reject) => {
          let result: Tally | undefined;
          const child = fork(import.meta.filename, { env: { ...process.env, CONTENT_CHECK_SHARE: `${k}/${workers}` } });
          child.on('message', (m) => (result = m as Tally));
          child.on('error', reject);
          child.on('exit', (code) => (result && code === 0 ? resolve(result) : reject(new Error(`content:check worker ${k} stopped early (exit ${code})`))));
        }),
    ),
  );
  const sum = (key: keyof Tally) => results.reduce((n, r) => n + r[key], 0);
  const problems = sum('problems');
  // A chapter or template no worker took would pass unseen.
  const allTemplates = (await Promise.all(entries.map(async ({ entry }) => (await entry.load()).templates.length))).reduce((a, b) => a + b, 0);
  if (sum('chapters') !== entries.length || sum('templates') !== allTemplates) {
    throw new Error(`content:check read ${sum('chapters')} of ${entries.length} chapters and ${sum('templates')} of ${allTemplates} templates`);
  }
  console.log(`content:check ${CHAPTERS.length} chapters, ${STAGED.length} staged, ${FIXTURE_CHAPTERS.length} fixtures, ${allTemplates} templates, ${problems} issues`);
  process.exit(problems > 0 ? 1 : 0);
}
