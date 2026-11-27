import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SyllabusLine } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { coverageGaps } from './coverage';
import { CBSE12_PHYSICS } from './syllabus/cbse12-physics';

const here = dirname(fileURLToPath(import.meta.url));
const research = readFileSync(join(here, '..', '..', 'docs', 'research', 'cbse-physics.md'), 'utf8');

/** The CBSE content lines of one Class XII chapter, from docs/research/cbse-physics.md §3.1. */
function researchLines(number: number): string[] {
  const start = research.indexOf('### 3.1 Class XII chapter content lines');
  const section = research.slice(start, research.indexOf('\n### ', start + 1));
  const row = section.split('\n').find((l) => l.startsWith(`| ${number} `));
  if (!row) throw new Error(`no §3.1 row for chapter ${number}`);
  return row.split('|')[2]!.split(';').map((s) => s.replace(/\*\*/g, '').trim()).filter(Boolean);
}

const line = (text: string): SyllabusLine => ({ line: text, exams: ['cbse12'], covers: ['c1'] });

describe('syllabus coverage (plan 1C Task 8)', () => {
  it('the CBSE line list is an exact copy of the research table', () => {
    for (const [chapterId, lines] of Object.entries(CBSE12_PHYSICS)) expect(lines, chapterId).toEqual(researchLines(Number(chapterId.slice(-2))));
  });

  it('coverage fails when a chapter misses a CBSE line', () => {
    const lines = CBSE12_PHYSICS['phy12-03']!;
    const pack = { chapter: { id: 'phy12-03' }, syllabus: lines.slice(1).map(line) };
    expect(coverageGaps(pack)).toEqual([lines[0]]);
  });

  it('coverage passes when every CBSE line is present, whatever the case and spacing', () => {
    const lines = CBSE12_PHYSICS['phy12-03']!;
    const pack = { chapter: { id: 'phy12-03' }, syllabus: lines.map((l) => line(`  ${l.toUpperCase()} `)) };
    expect(coverageGaps(pack)).toEqual([]);
  });

  it('a chapter with no CBSE list (a fixture) has no gaps', () => {
    expect(coverageGaps({ chapter: { id: 'phy12-99' }, syllabus: [] })).toEqual([]);
  });
});
