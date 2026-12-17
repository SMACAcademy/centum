import type { ChapterPack, CommonError, McqQuestion, NumericQuestion, Question, QuestionBase } from '@centum/content-schema';
import type { Template } from '@centum/generators';

/** Small hand-made questions, templates and packs for the exam engine's tests (never shipped: index.ts does not export it). */

export const base = (over: Partial<QuestionBase> = {}): Omit<QuestionBase, 'kind'> => ({
  id: 'q',
  templateId: null,
  chapterId: 'phy12-99',
  conceptId: 'speed',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: ['cbse12'],
  marks: 1,
  prompt: 'A car covers 100 m in 10 s. Find its speed.',
  conventions: [],
  hints: ['Divide distance by time.'],
  working: [{ title: 'Speed', text: '100 / 10 = 10' }],
  explanation: 'Speed is distance over time.',
  ...over,
});

const err = (value: number, misconceptionId: string, key?: true): CommonError<number> => ({
  value,
  mistake: `Mistake ${misconceptionId}`,
  why: `Why ${misconceptionId}`,
  misconceptionId,
  ...(key ? { key } : {}),
});

export const numeric = (over: Partial<NumericQuestion> = {}): NumericQuestion => ({
  ...base(),
  id: 'hw:phy12-99:10',
  kind: 'numeric',
  answer: 10,
  display: '10.0',
  unit: 'm/s',
  sigFigs: 3,
  errors: [err(0.1, 'inverted', true), err(1000, 'product'), err(20, 'doubled'), err(5, 'halved')],
  ...over,
});

export const mcq = (id: string, over: Partial<McqQuestion> = {}): McqQuestion => ({
  ...base(),
  id,
  kind: 'mcq',
  options: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
    { id: 'c', text: 'C' },
    { id: 'd', text: 'D' },
  ],
  answer: 'b',
  errors: [{ value: 'a', mistake: 'Picked A', why: 'A is wrong.', misconceptionId: 'pick-a' }],
  ...over,
});

/** A question with only the fields a test needs, of any kind (even one the marker does not know); the engine reads it by `kind`. */
export const loose = (id: string, kind: string, over: Record<string, unknown> = {}): Question => ({ ...base(), id, kind, ...over }) as unknown as Question;

/** A template that builds `make(seed)`; versioned like a real one. */
export function template(id: string, kind: Question['kind'], make: (seed: number) => Record<string, unknown> | null, over: Partial<Template> = {}): Template {
  return {
    id,
    chapterId: 'phy12-99',
    conceptId: 'speed',
    kind,
    difficulty: 'medium',
    learningStage: 'practice',
    exams: ['jee-main'],
    version: 1,
    marks: 1,
    generate: (_rng, ctx) => make(ctx.seed) as never,
    verify: () => true,
    ...over,
  };
}

/** A numeric template: the answer grows with the seed, with four named wrong values. */
export const numericTemplate = (id: string, over: Partial<Template> = {}) =>
  template(
    id,
    'numeric',
    (seed) => {
      const answer = 10 + seed;
      return {
        prompt: `A car covers ${answer * 10} m in 10 s. Find its speed.`,
        conventions: [],
        hints: ['Divide.'],
        working: [{ title: 'Speed', text: 'd / t' }],
        explanation: 'Speed is distance over time.',
        answer,
        display: answer.toFixed(1),
        unit: 'm/s',
        sigFigs: 3,
        errors: [err(answer * 2, 'doubled'), err(answer / 2, 'halved'), err(answer * 10, 'times-ten')],
      };
    },
    over,
  );

/** An MCQ template. */
export const mcqTemplate = (id: string, over: Partial<Template> = {}) =>
  template(
    id,
    'mcq',
    (seed) => ({
      prompt: `Pick the speed for seed ${seed}.`,
      conventions: [],
      hints: ['Think.'],
      working: [{ title: 'W', text: 'W' }],
      explanation: 'E',
      options: [
        { id: 'a', text: 'one' },
        { id: 'b', text: 'two' },
        { id: 'c', text: 'three' },
        { id: 'd', text: 'four' },
      ],
      answer: 'a',
      errors: [{ value: 'b', mistake: 'M', why: 'W', misconceptionId: 'm' }],
    }),
    over,
  );

/** A chapter pack with only what the exam engine reads: its id and hand-written questions. */
export const pack = (chapterId: string, handwritten: Question[]): ChapterPack =>
  ({ chapter: { id: chapterId }, handwritten, concepts: [], lessons: [], cards: [], ladder: [], glossary: [], labs: [], syllabus: [] }) as unknown as ChapterPack;
