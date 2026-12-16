import type { ChapterPack } from '@centum/content-schema';
import type { Progress } from '@centum/learning';
import type { StoredEvent } from '@centum/progress-store';
import { fullMarksItems } from '@/ui/learn/fullMarks';

/**
 * Home's Full-Marks ring (Phase A Ruling 7): the mean, over the learner's chapters, of the share of each chapter's six
 * Full-Marks items ticked, as 0–100. A chapter the learner has not started (no item ticked, no level tried, no mistake) counts 0: its
 * "No open mistakes" item is true only because nothing was tried, so a new learner's ring reads 0.
 */
export function fullMarksPercent(packs: ChapterPack[], progress: Progress, events: StoredEvent[]): number {
  if (packs.length === 0) return 0;
  const shares = packs.map((pack) => {
    const items = fullMarksItems(pack, progress, events);
    const started =
      items.some((i) => i.id !== 'mistakes' && i.done) ||
      pack.ladder.some((l) => progress.levels[l.id] !== undefined) ||
      progress.mistakes.some((m) => m.chapterId === pack.chapter.id);
    return started ? items.filter((i) => i.done).length / items.length : 0;
  });
  return Math.round((100 * shares.reduce((a, b) => a + b, 0)) / packs.length);
}
