import type { ChapterPack, ClassLevel, SubjectId } from '@centum/content-schema';
import type { Template } from '@centum/generators';

/** A chapter the app can show. `load` is a dynamic import, so each chapter is its own lazily loaded chunk. */
export interface ChapterEntry {
  id: string;
  subject: SubjectId;
  classLevel: ClassLevel;
  number: number;
  title: string;
  load(): Promise<{ pack: ChapterPack; templates: Template[] }>;
}

/**
 * Chapters that ship to students. A chapter is added here only after its independent examiner has signed it off
 * (master prompt §2.3, §10). XII-3 was examined in Phase 1C: "sound after corrections" (docs/plans/rulings-1.md).
 */
export const CHAPTERS: ChapterEntry[] = [
  { id: 'phy12-03', subject: 'physics', classLevel: 'XII', number: 3, title: 'Current Electricity', load: () => import('./phy12-03') },
];
