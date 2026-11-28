// Validates every chapter pack (full rules for real chapters, relaxed for fixtures) and runs the harness on every
// template at 300 seeds. Prints each issue and exits 1 if there are any. Usage: pnpm content:check
import { validatePack } from '@centum/content-schema';
import { checkQuestion, runHarness } from '@centum/generators';
import { FIXTURE_CHAPTERS } from '../content/src/fixtures';
import { FIXTURE_RULES } from '../content/src/fixtures/rules';
import { CHAPTERS, type ChapterEntry } from '../content/src/registry';
import { STAGED } from '../content/src/staged';

let problems = 0;
async function check(entries: ChapterEntry[], relaxed: boolean) {
  for (const entry of entries) {
    const { pack, templates } = await entry.load();
    const result = relaxed ? validatePack(pack, FIXTURE_RULES) : validatePack(pack);
    if (!result.ok) {
      for (const e of result.errors) {
        problems++;
        console.error(`${entry.id}: ${e}`);
      }
    }
    const authored = [...pack.handwritten, ...pack.lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'check' ? [b.question] : [])))];
    for (const issue of [...runHarness(templates, { seeds: 300 }).issues, ...authored.flatMap((q) => checkQuestion(q))]) {
      problems++;
      console.error(`${issue.templateId} seed ${issue.seed}: ${issue.rule}: ${issue.detail}`);
    }
  }
}
await check([...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id))], false);
await check(FIXTURE_CHAPTERS, true);
console.log(`content:check ${CHAPTERS.length} chapters, ${STAGED.length} staged, ${FIXTURE_CHAPTERS.length} fixtures, ${problems} issues`);
process.exit(problems > 0 ? 1 : 0);
