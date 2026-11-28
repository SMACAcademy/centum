import { genId, type Difficulty, type ExamTag, type LearningStage, type Question } from '@centum/content-schema/lite';
import { makeRng, type Rng } from './rng';

/**
 * The template contract (master prompt §6.5), ported from CA_Foundation src/generators/api.ts. A template makes a
 * fresh question for every seed and checks its own answer a second way in `verify`.
 */
export type StaticKeys = 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks';

export interface GenContext {
  seed: number;
  attempt: number;
}

export interface Template<Q extends Question = Question> {
  id: string;
  chapterId: string;
  conceptId: string;
  kind: Q['kind'];
  difficulty: Difficulty;
  learningStage: LearningStage;
  exams: ExamTag[];
  /** Raise when the maths or wording of a released template changes. */
  version: number;
  marks: number;
  /** Return null to reject these numbers; the next attempt uses fresh randomness. */
  generate(rng: Rng, ctx: GenContext): Omit<Q, StaticKeys> | null;
  verify(q: Q): boolean;
}

export class SeedRejectedError extends Error {
  constructor(
    readonly templateId: string,
    readonly seed: number,
    readonly attempts: number,
  ) {
    super(`${templateId} rejected seed ${seed} on all ${attempts} attempts`);
    this.name = 'SeedRejectedError';
  }
}

/** Builds the question for a seed. Attempt n uses rng `${id}:${version}:${seed}:${n}`, so it is reproducible. */
export function buildQuestion(t: Template, seed: number, maxAttempts = 20): { question: Question; rejected: number } {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const body = t.generate(makeRng(`${t.id}:${t.version}:${seed}:${attempt}`), { seed, attempt });
    if (body === null) continue;
    const question = {
      ...body,
      id: genId(t.id, t.version, seed),
      templateId: t.id,
      chapterId: t.chapterId,
      conceptId: t.conceptId,
      kind: t.kind,
      difficulty: t.difficulty,
      learningStage: t.learningStage,
      exams: t.exams,
      marks: t.marks,
    } as Question;
    return { question, rejected: attempt };
  }
  throw new SeedRejectedError(t.id, seed, maxAttempts);
}
