import { runHarness } from '@centum/generators';
import { expect, it } from 'vitest';
import { CHAPTERS, type ChapterEntry } from '../registry';
import { STAGED } from '../staged';

/**
 * The 300-seed test of every chapter's generators, split over files that Vitest runs side by side (23 Dec): in one file
 * it took 109 s of a 116 s run. content.test.ts checks that each share has its file and that no chapter is left out.
 */
export const SHARES = 6;
const ALL = [...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id))];
export const shareOf = (k: number): ChapterEntry[] => ALL.filter((_, i) => i % SHARES === k - 1);

export function testShare(k: number): void {
  it.each(shareOf(k).map((c) => [c.id, c] as const))('%s templates pass the harness at 300 seeds', async (_id, entry) => {
    const { templates } = await entry.load();
    expect(templates.length).toBeGreaterThan(0);
    expect(runHarness(templates, { seeds: 300 }).issues).toEqual([]);
  }, 60_000);
}
