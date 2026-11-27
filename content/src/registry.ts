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
 * (master prompt §2.3, §10). Empty until Phase 1C adds XII-3 Current Electricity.
 */
export const CHAPTERS: ChapterEntry[] = [];
