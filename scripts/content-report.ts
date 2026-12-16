// Writes docs/reports/<chapterId>.md for examiners: seeds 1-3 of every template with the prompt, options (✓ marks
// the answer), every wrong option's mistake and why, hints and working (master prompt §6.5, §10).
// Usage: pnpm content:report phy12-03 [more ids]. Ported in spirit from CA_Foundation scripts/content-report.ts.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Question } from '@centum/content-schema';
import { buildQuestion } from '@centum/generators';
import { FIXTURE_CHAPTERS } from '../content/src/fixtures';
import { CHAPTERS } from '../content/src/registry';
import { STAGED } from '../content/src/staged';

function render(q: Question): string {
  const lines = [`**${q.id}** · ${q.kind} · ${q.difficulty} · ${q.learningStage} · ${q.marks} mark(s) · ${q.exams.join(', ')}`, '', q.prompt, ''];
  if (q.conventions.length) lines.push(`Conventions: ${q.conventions.join(' ')}`, '');
  if (q.case) lines.push(`Case study ${q.case.id}: ${q.case.title}. ${q.case.text}`, '');
  if (q.kind === 'mcq') for (const o of q.options) lines.push(`- ${o.id === q.answer ? '✓' : ' '} (${o.id}) ${o.text}`);
  if (q.kind === 'ar') lines.push(`A: ${q.assertion}`, `R: ${q.reason}`, `Answer: ${q.answer}`);
  if (q.kind === 'numeric') lines.push(`Answer: ${q.display} ${q.unit}${q.sigFigs ? ` (${q.sigFigs} s.f.)` : ''}`);
  if (q.kind === 'order') lines.push(`Order: ${q.answer.join(' → ')}`);
  if (q.kind === 'long') for (const m of q.model) lines.push(`- [${m.marks}] ${m.text}`);
  if (q.kind === 'integer') lines.push(`Answer: ${q.answer} ${q.unit}`);
  if (q.kind === 'statements') lines.push(`I: ${q.statements[0]}`, `II: ${q.statements[1]}`, `Answer: ${q.answer}`);
  if (q.kind === 'match') {
    lines.push(...q.listI.map((i) => `List I ${i.id}: ${i.text}`), ...q.listII.map((i) => `List II ${i.id}: ${i.text}`));
    for (const o of q.options) lines.push(`- ${o.id === q.answer ? '✓' : ' '} (${o.id}) ${q.listI.map((i) => `${i.id}–${o.pairs[i.id] ?? '?'}`).join(', ')}`);
  }
  if (q.kind === 'multi') for (const o of q.options) lines.push(`- ${q.answer.includes(o.id) ? '✓' : ' '} (${o.id}) ${o.text}`);
  if ('errors' in q) for (const e of q.errors) lines.push(`  - wrong ${String(e.value)}: ${e.mistake} — ${e.why} (${e.misconceptionId})${e.key ? ' [key]' : ''}`);
  lines.push('', `Hints: ${q.hints.join(' | ')}`, `Working: ${q.working.map((w) => `${w.title}: ${w.text}`).join(' | ')}`, '', '---', '');
  return lines.join('\n');
}

const wanted = process.argv.slice(2);
const entries = [...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id)), ...FIXTURE_CHAPTERS].filter((c) => wanted.length === 0 || wanted.includes(c.id));
const dir = join(import.meta.dirname, '..', 'docs', 'reports');
mkdirSync(dir, { recursive: true });
for (const entry of entries) {
  const { pack, templates } = await entry.load();
  const parts = [`# Content report: ${entry.id} ${pack.chapter.title}`, ''];
  for (const t of templates) {
    parts.push(`## ${t.id} (v${t.version})`, '');
    for (const seed of [1, 2, 3]) parts.push(render(buildQuestion(t, seed).question));
  }
  writeFileSync(join(dir, `${entry.id}.md`), parts.join('\n'));
  console.log(`content:report wrote docs/reports/${entry.id}.md`);
}
