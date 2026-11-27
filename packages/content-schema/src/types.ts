/**
 * The chapter pack model (master prompt §6). Adapted from CA_Foundation src/content/types.ts: subject-neutral,
 * with exam and depth tags (content-plan §3.3), learning stages, rich text with maths, and science question kinds.
 */
import type { LabSpec } from '@centum/lab';
import type { ClassLevel, Difficulty, SubjectId } from '@centum/progress-store';

export type { ClassLevel, Difficulty, LabSpec, SubjectId };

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
/**
 * A circuit diagram drawn by the lab renderer from one of its scenes, with fixed values (plan 1C). Only `labels`
 * are printed, so a figure can never show a value the question asks for (harness rule figure-reveals-answer).
 */
export interface CircuitFigure {
  type: 'circuit';
  /** A `dccircuit` scene id, such as `wheatstone`. */
  scene: string;
  params: Record<string, number>;
  /** Element id → printed label, such as `{ r1: '10 Ω' }`. */
  labels: Record<string, string>;
  ariaSummary: string;
}
export type Figure = GraphFigure | CircuitFigure;

/**
 * The circuit diagrams a question can show, and the element ids each one can label (plan 1C Task 5). Node letters
 * (A, B, …) are always drawn; elements are labelled only when the figure gives a label.
 * - `cell-load`: a cell E with internal resistance r driving a load R.
 * - `two-cells-loop`: one loop with cells E1 and E2 and a resistor R; param `aiding` 1 (default) or 0 (opposing).
 * - `junction`: four wires meeting at O; param `d1`…`d4` is +1 for a current into O, −1 for out (default +1, +1, −1, −1).
 * - `branch`: A —R1— E —R2— B with current I from A to B; param `plusRight` 1 (default) or 0.
 * - `two-loop`: E1 with R1 on the left, R3 in the middle, E2 with R2 on the right (Kirchhoff).
 * - `wheatstone`: the textbook bridge, R2 = AB, R4 = BC, R1 = AD, R3 = DC, galvanometer G from B to D, cell E.
 * - `metre-bridge`: gaps `left` and `right`, 100 cm wire with the balance point `l`, galvanometer G, cell E.
 * - `series`, `parallel`, `mixed` (R1 in series with R2 ∥ R3), each across a cell E.
 */
export const CIRCUIT_SCENES = {
  'cell-load': ['E', 'r', 'R'],
  'two-cells-loop': ['E1', 'E2', 'R'],
  junction: ['I1', 'I2', 'I3', 'I4'],
  branch: ['R1', 'E', 'R2', 'I'],
  'two-loop': ['E1', 'R1', 'E2', 'R2', 'R3'],
  wheatstone: ['R1', 'R2', 'R3', 'R4', 'G', 'E'],
  'metre-bridge': ['left', 'right', 'l', 'G', 'E'],
  series: ['R1', 'R2', 'R3', 'E'],
  parallel: ['R1', 'R2', 'R3', 'E'],
  mixed: ['R1', 'R2', 'R3', 'E'],
} as const satisfies Record<string, readonly string[]>;
export type CircuitScene = keyof typeof CIRCUIT_SCENES;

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
  | { type: 'lab'; labId: string; mode?: string }
  | { type: 'storyboard'; id: string; title: string; steps: StoryStep[] }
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

/** One step of a derivation storyboard: what is written, what changed, and the marks it earns. */
export interface StoryStep {
  md: RichText;
  changed: string[];
  marks?: number;
}

export type LevelKind =
  | 'discover'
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
  /** Required for a `discover` level: the lab it opens. */
  labId?: string;
  /** An optional level (such as entrance form) never blocks the levels after it. */
  optional?: true;
}

/** The chapter's one-page revision sheet (master prompt §7.6). */
export interface QuickSheet {
  formulas: { id: string; name: string; tex: string; symbols: RichText; validity: RichText; why: RichText }[];
  derivations: { title: string; storyboardId: string }[];
  diagrams: { title: string; labels: string[] }[];
  traps: RichText[];
}

/** One syllabus line and the pack items (concept, level, lab or storyboard ids) that cover it (master prompt §5.3). */
export interface SyllabusLine {
  line: string;
  exams: ExamTag[];
  covers: string[];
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
  labs: LabSpec[];
  quickSheet: QuickSheet;
  syllabus: SyllabusLine[];
}

/** The four fixed assertion–reason options (CBSE 2026-27 sample paper key; docs/research/cbse-physics.md §5.3). */
export const AR_OPTIONS: Record<ArOption, string> = {
  A: 'Both A and R are true, and R is the correct explanation of A.',
  B: 'Both A and R are true, but R is not the correct explanation of A.',
  C: 'A is true, but R is false.',
  D: 'Both A and R are false.',
};
