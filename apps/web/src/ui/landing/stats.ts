import { CHAPTERS, type ChapterEntry } from '@centum/content';
import { SUBJECTS, type SubjectId } from '@centum/progress-store';

type ClassLevel = ChapterEntry['classLevel'];

export interface SubjectStats {
  chapters: number;
  concepts: number;
  labs: number;
  /** Live chapters with at least one lab. */
  withLabs: number;
  /** The classes with at least one live chapter, XI before XII. */
  classes: ClassLevel[];
  /** Titles of the first and last live chapter, in book order; absent when none is live. */
  first?: string;
  last?: string;
}

/** The landing page's numbers: real counts from the chapters that ship, worked out when the page is built. */
export interface LandingStats {
  chapters: number;
  concepts: number;
  labs: number;
  /** Question templates: each makes a fresh question with new numbers every time. */
  templates: number;
  /** Hand-written questions (board-style, case-based and long answers). */
  questions: number;
  /** The shortest and longest chapter ladder, in levels. */
  levels: { min: number; max: number };
  /** Live concepts tagged for each exam (a concept can count for several). */
  exams: Record<ExamKey, number>;
  subjects: Record<SubjectId, SubjectStats>;
}

export type ExamKey = 'board' | 'jeeMain' | 'jeeAdv' | 'neet';
/** The exam tags (content-schema `exams`) each landing exam counts. */
export const EXAM_TAGS: Record<ExamKey, readonly string[]> = { board: ['cbse11', 'cbse12'], jeeMain: ['jee-main'], jeeAdv: ['jee-adv'], neet: ['neet'] };

/**
 * Loads every chapter in `chapters` (the registry by default) and counts what is in them. Only the landing page's
 * server component calls this, while the site is built, so no chapter's content reaches the page's script: the page
 * receives these numbers and nothing else.
 */
export async function landingStats(chapters: readonly ChapterEntry[] = CHAPTERS): Promise<LandingStats> {
  const loaded = await Promise.all(chapters.map(async (entry) => ({ entry, ...(await entry.load()) })));
  const subjects = Object.fromEntries(
    SUBJECTS.map((s) => {
      const mine = loaded.filter(({ entry }) => entry.subject === s.id);
      const ordered = mine.map(({ entry }) => entry).sort((a, b) => (a.classLevel === b.classLevel ? a.number - b.number : a.classLevel === 'XI' ? -1 : 1));
      const classes = (['XI', 'XII'] as const).filter((level) => mine.some(({ entry }) => entry.classLevel === level));
      const stats: SubjectStats = {
        chapters: mine.length,
        concepts: mine.reduce((sum, { pack }) => sum + pack.concepts.length, 0),
        labs: mine.reduce((sum, { pack }) => sum + pack.labs.length, 0),
        withLabs: mine.filter(({ pack }) => pack.labs.length > 0).length,
        classes,
        ...(ordered.length > 0 ? { first: ordered[0]!.title, last: ordered.at(-1)!.title } : {}),
      };
      return [s.id, stats];
    }),
  ) as Record<SubjectId, SubjectStats>;
  const ladders = loaded.map(({ pack }) => pack.ladder.length);
  const concepts = loaded.flatMap(({ pack }) => pack.concepts);
  const exams = Object.fromEntries(
    (Object.keys(EXAM_TAGS) as ExamKey[]).map((key) => [key, concepts.filter((c) => c.exams.some((tag) => EXAM_TAGS[key].includes(tag))).length]),
  ) as Record<ExamKey, number>;
  return {
    chapters: loaded.length,
    concepts: loaded.reduce((sum, { pack }) => sum + pack.concepts.length, 0),
    labs: loaded.reduce((sum, { pack }) => sum + pack.labs.length, 0),
    templates: loaded.reduce((sum, { templates }) => sum + templates.length, 0),
    questions: loaded.reduce((sum, { pack }) => sum + pack.handwritten.length, 0),
    levels: ladders.length > 0 ? { min: Math.min(...ladders), max: Math.max(...ladders) } : { min: 0, max: 0 },
    exams,
    subjects,
  };
}
