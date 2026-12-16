import type { Question } from '@centum/content-schema/lite';

/**
 * Exam patterns: the shape of a real paper, so a learner practises under its clock and marking (ported in idea from
 * QuantMaster's src/mock/patterns.js). Phase B Rulings 5 and 6 set the marking and the time budget.
 */

/**
 * Every kind an exam paper can hold. W2 adds integer, statements, match and multi to the schema; until it merges they
 * are named here as strings, and the engine treats them by `kind` alone.
 */
export type ExamQuestionKind = Question['kind'] | 'integer' | 'statements' | 'match' | 'multi';

export interface SectionSpec {
  label: string;
  count: number;
  kinds: ExamQuestionKind[];
  /** Numeric questions may appear here as their MCQ twins (Ruling 3); the section must also allow 'mcq'. */
  asMcq: boolean;
  /** Marks for a right answer, a wrong choice, and a wrong typed (integer or numeric) answer. Multi-correct follows MULTI_MARKS. */
  marks: { correct: number; wrong: number; typedWrong: number };
}

export interface ExamPattern {
  id: string;
  title: string;
  minutes: number;
  exam: 'jee-main' | 'neet' | null;
  sections: SectionSpec[];
}

/** Multi-correct marking (Ruling 5): full marks for exactly right, +1 a right option when no wrong one is chosen, −2 for any wrong one. */
export const MULTI_MARKS = { perOption: 1, wrong: -2 } as const;

/** Kinds answered by typing. */
export const TYPED_KINDS: readonly ExamQuestionKind[] = ['numeric', 'integer'];

/** Kinds answered by picking one option. */
export const CHOICE_KINDS: ExamQuestionKind[] = ['mcq', 'ar', 'statements', 'match'];

/** Kinds no exam paper holds: they are self-marked or need dragging (the pool leaves them out). */
export const NON_EXAM_KINDS: readonly string[] = ['long', 'order'];

export const JEE_MAIN_PHYSICS: ExamPattern = {
  id: 'jee-main-physics',
  title: 'JEE Main Physics sectional',
  minutes: 60,
  exam: 'jee-main',
  sections: [
    { label: 'Section A', count: 20, kinds: CHOICE_KINDS, asMcq: true, marks: { correct: 4, wrong: -1, typedWrong: -1 } },
    { label: 'Section B', count: 5, kinds: ['integer', 'numeric'], asMcq: false, marks: { correct: 4, wrong: -1, typedWrong: -1 } },
  ],
};

export const NEET_PHYSICS: ExamPattern = {
  id: 'neet-physics',
  title: 'NEET Physics sectional',
  minutes: 45,
  exam: 'neet',
  sections: [{ label: 'Physics', count: 45, kinds: CHOICE_KINDS, asMcq: true, marks: { correct: 4, wrong: -1, typedWrong: -1 } }],
};

/** The id prefix of a chapter test's pattern: `chapter:<chapterId>`. */
export const CHAPTER_TEST_PREFIX = 'chapter:';

/** A chapter test: 20 questions of every exam kind in 24 minutes; a wrong typed answer costs nothing (Ruling 5). */
export function chapterTestPattern(chapterId: string, title: string): ExamPattern {
  return {
    id: `${CHAPTER_TEST_PREFIX}${chapterId}`,
    title: `Chapter test: ${title}`,
    minutes: 24,
    exam: null,
    sections: [
      {
        label: 'Questions',
        count: 20,
        kinds: ['mcq', 'ar', 'statements', 'match', 'multi', 'integer', 'numeric'],
        asMcq: true,
        marks: { correct: 4, wrong: -1, typedWrong: 0 },
      },
    ],
  };
}

/** The questions a full paper of this pattern holds. */
export function questionCount(pattern: ExamPattern): number {
  return pattern.sections.reduce((n, s) => n + s.count, 0);
}

/** The time budget per question (Ruling 6): minutes × 60 000 / questions. */
export function budgetMs(pattern: ExamPattern): number {
  const count = questionCount(pattern);
  return count > 0 ? (pattern.minutes * 60_000) / count : 0;
}

/** The time for a paper of `items` questions: a short paper gets its share of the pattern's minutes, so the budget stays the same. */
export function paperMs(pattern: ExamPattern, items: number): number {
  return Math.round(budgetMs(pattern) * Math.min(items, questionCount(pattern)));
}
