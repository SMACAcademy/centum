/**
 * The chapter pack model (master prompt §6). Adapted from CA_Foundation src/content/types.ts: subject-neutral,
 * with exam and depth tags (content-plan §3.3), learning stages, rich text with maths, and science question kinds.
 */
import type { ClassLevel, Difficulty, SubjectId } from '@centum/progress-store';

export type { ClassLevel, Difficulty, SubjectId };

export type ExamTag = 'cbse11' | 'cbse12' | 'jee-main' | 'jee-adv' | 'neet' | 'cuet' | 'other';
export type DepthTag = 'full' | 'qualitative' | 'statement-only' | 'formula-only' | 'derivation-required' | 'phasors-only';
export type LearningStage = 'foundation' | 'practice' | 'board' | 'entrance' | 'challenge';

/** Text with **bold**, $inline maths$, $$display maths$$, $\ce{chemistry}$ and line breaks. */
export type RichText = string;

export interface GraphFigure {
  type: 'graph';
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  x: [number, number];
  y: [number, number];
  series: { label: string; points: [number, number][]; style: 'solid' | 'dashed' }[];
  ariaSummary: string;
  gridStep?: [number, number];
}
export type Figure = GraphFigure;

export interface CommonError<V> {
  value: V;
  mistake: string;
  why: string;
  misconceptionId: string;
  key?: true;
}

export type QuestionKind = 'mcq' | 'ar' | 'numeric' | 'order' | 'long';
export type OptionId = 'a' | 'b' | 'c' | 'd';
export type ArOption = 'A' | 'B' | 'C' | 'D';

export interface QuestionBase {
  id: string;
  templateId: string | null;
  chapterId: string;
  conceptId: string;
  kind: QuestionKind;
  difficulty: Difficulty;
  learningStage: LearningStage;
  exams: ExamTag[];
  marks: number;
  prompt: RichText;
  figure?: Figure;
  conventions: string[];
  hints: string[];
  working: { title: string; text: RichText }[];
  explanation: RichText;
}

export interface McqQuestion extends QuestionBase {
  kind: 'mcq';
  options: { id: OptionId; text: RichText }[];
  answer: OptionId;
  errors: CommonError<OptionId>[];
}

export interface ArQuestion extends QuestionBase {
  kind: 'ar';
  assertion: RichText;
  reason: RichText;
  answer: ArOption;
  errors: CommonError<ArOption>[];
}

export interface NumericQuestion extends QuestionBase {
  kind: 'numeric';
  answer: number;
  /** The unrounded value, so the harness can refuse an exact-5 rounding boundary (house rules §4). */
  exact?: number;
  display: string;
  /** SI symbol shown with the answer; '1' for a dimensionless quantity. */
  unit: string;
  unitChoices?: string[];
  sigFigs?: number;
  tolerance?: { rel?: number; abs?: number };
  errors: CommonError<number>[];
}

export interface OrderQuestion extends QuestionBase {
  kind: 'order';
  items: { id: string; text: RichText }[];
  /** Item ids in the right order. */
  answer: string[];
  /** Each value is the id of an item commonly put out of place. */
  errors: CommonError<string>[];
}

export interface LongQuestion extends QuestionBase {
  kind: 'long';
  model: { text: RichText; marks: number }[];
}

export type Question = McqQuestion | ArQuestion | NumericQuestion | OrderQuestion | LongQuestion;

export type Response =
  | { kind: 'mcq'; option: OptionId }
  | { kind: 'ar'; option: ArOption }
  | { kind: 'numeric'; text: string; unit?: string }
  | { kind: 'order'; ids: string[] }
  | { kind: 'long'; ticked: number[] }
  | { kind: 'timeout' }
  | { kind: 'skip' };

export interface MarkResult {
  correct: boolean;
  score: number;
  maxScore: number;
  /** The answer could not be read as a number; it is not counted as an attempt. */
  unreadable?: true;
  /** What to ask the learner instead, when the answer was not complete enough to mark (for example, no unit chosen). */
  ask?: string;
  feedback?: { mistake: string; why: string; misconceptionId: string };
}

export interface Concept {
  id: string;
  title: string;
  oneLiner: string;
  /** Concept ids in this chapter, or `<chapterId>:<conceptId>` in another. */
  buildsOn: string[];
  exams: ExamTag[];
  depth: DepthTag;
  ncertSection: string;
  misconceptions: { id: string; text: string }[];
}

export type LessonBlock =
  | { type: 'text'; md: RichText }
  | { type: 'example'; title: string; md: RichText }
  | { type: 'steps'; title: string; steps: { title: string; md: RichText }[] }
  | { type: 'table'; caption?: string; head: string[]; rows: string[][] }
  | { type: 'figure'; figure: Figure }
  | { type: 'check'; question: Question }
  | { type: 'why'; md: RichText }
  | { type: 'exam'; md: RichText };

export interface Card {
  id: string;
  conceptId: string;
  kind: 'formula' | 'law' | 'definition' | 'rule' | 'exception' | 'mnemonic';
  front: RichText;
  back: RichText;
  example: RichText;
  usualMistake: RichText;
}

export type LevelKind =
  | 'lesson'
  | 'cards'
  | 'recognition'
  | 'easy'
  | 'guided'
  | 'medium'
  | 'complex'
  | 'board'
  | 'entrance'
  | 'mixed'
  | 'challenge'
  | 'lookback'
  | 'checkpoint';

export interface LevelSpec {
  id: string;
  kind: LevelKind;
  title: string;
  count: number;
  passMark: number;
  source: {
    templateIds?: string[];
    difficulty?: Difficulty[];
    kinds?: QuestionKind[];
    conceptIds?: string[];
    handwrittenIds?: string[];
    stages?: LearningStage[];
  };
  hintsOpen?: boolean;
  timerSeconds?: number;
}

export interface ChapterPack {
  chapter: {
    id: string;
    subject: SubjectId;
    classLevel: ClassLevel;
    number: number;
    title: string;
    summary: string;
    unitTitle: string;
    exams: ExamTag[];
  };
  concepts: Concept[];
  lessons: { conceptId: string; blocks: LessonBlock[] }[];
  cards: Card[];
  handwritten: Question[];
  ladder: LevelSpec[];
  glossary: { term: string; definition: RichText }[];
}

/** The four fixed assertion–reason options (CBSE 2026-27 sample paper key; docs/research/cbse-physics.md §5.3). */
export const AR_OPTIONS: Record<ArOption, string> = {
  A: 'Both A and R are true, and R is the correct explanation of A.',
  B: 'Both A and R are true, but R is not the correct explanation of A.',
  C: 'A is true, but R is false.',
  D: 'Both A and R are false.',
};
