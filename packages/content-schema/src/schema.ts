import { LabSpecSchema } from '@centum/lab/spec';
import { SUBJECT_IDS } from '@centum/progress-store';
import { z } from 'zod';
import { checkRules } from './rules';
import type { ChapterPack } from './types';

/**
 * Shape checks for a chapter pack (Zod 4 strict objects), then the cross-field rules in rules.ts.
 * Ported from CA_Foundation src/content/schema.ts and widened for science (master prompt §6).
 */

/** Minimums from master prompt §5.2 (5–12 concepts), §6.2 (15+ cards) and §7.2 (3–6 lesson blocks per concept). */
export const PACK_RULES = { minConcepts: 5, maxConcepts: 12, minCards: 15, minBlocks: 3, maxBlocks: 6 };
export type PackRules = typeof PACK_RULES;

const text = z.string().min(1);
const exam = z.enum(['cbse11', 'cbse12', 'jee-main', 'jee-adv', 'neet', 'cuet', 'other']);
const difficulty = z.enum(['easy', 'medium', 'complex']);
const stage = z.enum(['foundation', 'practice', 'board', 'entrance', 'challenge']);

const graph = z.strictObject({
  type: z.literal('graph'),
  xLabel: text,
  yLabel: text,
  xUnit: z.string(),
  yUnit: z.string(),
  x: z.tuple([z.number(), z.number()]),
  y: z.tuple([z.number(), z.number()]),
  series: z.array(z.strictObject({ label: z.string(), points: z.array(z.tuple([z.number(), z.number()])).min(2), style: z.enum(['solid', 'dashed']) })).min(1),
  ariaSummary: text,
  gridStep: z.tuple([z.number().positive(), z.number().positive()]).optional(),
});

const circuit = z.strictObject({
  type: z.literal('circuit'),
  scene: text,
  params: z.record(z.string(), z.number().finite()),
  labels: z.record(z.string(), text),
  ariaSummary: text,
});
const optics = z.strictObject({
  type: z.literal('optics'),
  scene: text,
  params: z.record(z.string(), z.number().finite()),
  labels: z.record(z.string(), text),
  ariaSummary: text,
});
const charges = z.strictObject({
  type: z.literal('charges'),
  scene: text,
  params: z.record(z.string(), z.number().finite()),
  labels: z.record(z.string(), text),
  ariaSummary: text,
});
const levels = z.strictObject({
  type: z.literal('levels'),
  scene: text,
  params: z.record(z.string(), z.number().finite()),
  labels: z.record(z.string(), text),
  ariaSummary: text,
});
const curve = z.strictObject({
  type: z.literal('curve'),
  scene: text,
  params: z.record(z.string(), z.number().finite()),
  labels: z.record(z.string(), text),
  ariaSummary: text,
});
const figure = z.discriminatedUnion('type', [graph, circuit, optics, charges, levels, curve]);

const error = <T extends z.ZodType>(value: T) =>
  z.strictObject({ value, mistake: text, why: text, misconceptionId: text, key: z.literal(true).optional() });

const caseStudy = z.strictObject({ id: text, title: text, text, figure: figure.optional() });

const base = {
  id: text,
  templateId: z.string().nullable(),
  chapterId: text,
  conceptId: text,
  difficulty,
  learningStage: stage,
  exams: z.array(exam).min(1),
  marks: z.number().positive(),
  prompt: text,
  figure: figure.optional(),
  case: caseStudy.optional(),
  conventions: z.array(z.string()),
  hints: z.array(text),
  working: z.array(z.strictObject({ title: text, text })),
  explanation: z.string(),
};

const optionId = z.enum(['a', 'b', 'c', 'd']);
const arOption = z.enum(['A', 'B', 'C', 'D']);

export const questionSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    ...base,
    kind: z.literal('mcq'),
    options: z.array(z.strictObject({ id: optionId, text })).length(4, 'an MCQ needs exactly 4 options'),
    answer: optionId,
    errors: z.array(error(optionId)),
  }),
  z.strictObject({ ...base, kind: z.literal('ar'), assertion: text, reason: text, answer: arOption, errors: z.array(error(arOption)) }),
  z.strictObject({
    ...base,
    kind: z.literal('numeric'),
    answer: z.number().finite(),
    exact: z.number().finite().optional(),
    display: text,
    unit: z.string(),
    unitChoices: z.array(text).min(2).optional(),
    sigFigs: z.number().int().positive().optional(),
    tolerance: z.strictObject({ rel: z.number().nonnegative().optional(), abs: z.number().nonnegative().optional() }).optional(),
    errors: z.array(error(z.number().finite())),
  }),
  z.strictObject({
    ...base,
    kind: z.literal('order'),
    items: z.array(z.strictObject({ id: text, text })).min(2),
    answer: z.array(text).min(2),
    errors: z.array(error(text)),
  }),
  z.strictObject({ ...base, kind: z.literal('long'), model: z.array(z.strictObject({ text, marks: z.number().positive(), figure: figure.optional() })).min(1) }),
  z.strictObject({ ...base, kind: z.literal('integer'), answer: z.number().int(), unit: z.string(), errors: z.array(error(z.number().int())) }),
  z.strictObject({ ...base, kind: z.literal('statements'), statements: z.tuple([text, text]), answer: arOption, errors: z.array(error(arOption)) }),
  z.strictObject({
    ...base,
    kind: z.literal('match'),
    listI: z.array(z.strictObject({ id: text, text })).length(4, 'a match needs exactly 4 items in listI'),
    listII: z.array(z.strictObject({ id: text, text })).length(4, 'a match needs exactly 4 items in listII'),
    options: z.array(z.strictObject({ id: optionId, pairs: z.record(z.string(), text) })).length(4, 'a match needs exactly 4 options'),
    answer: optionId,
    errors: z.array(error(optionId)),
  }),
  z.strictObject({
    ...base,
    kind: z.literal('multi'),
    options: z.array(z.strictObject({ id: optionId, text })).length(4, 'a multi-correct question needs exactly 4 options'),
    answer: z.array(optionId).min(1, 'a multi-correct answer needs at least one option').max(4),
    errors: z.array(error(optionId)),
  }),
]);

/** The question kinds, for a level's `source.kinds`. */
const questionKind = z.enum(['mcq', 'ar', 'numeric', 'order', 'long', 'integer', 'statements', 'match', 'multi']);

const lessonBlock = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('text'), md: text }),
  z.strictObject({ type: z.literal('example'), title: text, md: text, figure: figure.optional() }),
  z.strictObject({ type: z.literal('steps'), title: text, steps: z.array(z.strictObject({ title: text, md: text })).min(1) }),
  z.strictObject({ type: z.literal('table'), caption: z.string().optional(), head: z.array(z.string()).min(1), rows: z.array(z.array(z.string())).min(1) }),
  z.strictObject({ type: z.literal('figure'), figure }),
  z.strictObject({ type: z.literal('lab'), labId: text, mode: text.optional() }),
  z.strictObject({
    type: z.literal('storyboard'),
    id: text,
    title: text,
    steps: z.array(z.strictObject({ md: text, changed: z.array(text), marks: z.number().positive().optional() })).min(1),
  }),
  z.strictObject({ type: z.literal('check'), question: questionSchema }),
  z.strictObject({ type: z.literal('why'), md: text }),
  z.strictObject({ type: z.literal('exam'), md: text }),
]);

const level = z.strictObject({
  id: text,
  kind: z.enum(['discover', 'lesson', 'cards', 'recognition', 'easy', 'guided', 'medium', 'complex', 'board', 'entrance', 'mixed', 'challenge', 'lookback', 'checkpoint']),
  title: text,
  count: z.number().int().nonnegative(),
  passMark: z.number(),
  source: z.strictObject({
    templateIds: z.array(text).optional(),
    difficulty: z.array(difficulty).optional(),
    kinds: z.array(questionKind).optional(),
    conceptIds: z.array(text).optional(),
    handwrittenIds: z.array(text).optional(),
    stages: z.array(stage).optional(),
  }),
  hintsOpen: z.boolean().optional(),
  timerSeconds: z.number().positive().optional(),
  labId: text.optional(),
  optional: z.literal(true).optional(),
});

export const chapterPackSchema = z.strictObject({
  chapter: z.strictObject({
    id: text,
    subject: z.enum(SUBJECT_IDS),
    classLevel: z.enum(['XI', 'XII']),
    number: z.number().int().positive(),
    title: text,
    summary: text,
    unitTitle: text,
    exams: z.array(exam).min(1),
  }),
  concepts: z.array(
    z.strictObject({
      id: text,
      title: text,
      oneLiner: text,
      buildsOn: z.array(text),
      exams: z.array(exam).min(1),
      depth: z.enum(['full', 'qualitative', 'statement-only', 'formula-only', 'derivation-required', 'phasors-only']),
      ncertSection: text,
      misconceptions: z.array(z.strictObject({ id: text, text })),
    }),
  ),
  lessons: z.array(z.strictObject({ conceptId: text, blocks: z.array(lessonBlock) })),
  cards: z.array(
    z.strictObject({
      id: text,
      conceptId: text,
      kind: z.enum(['formula', 'law', 'definition', 'rule', 'exception', 'mnemonic']),
      front: text,
      back: text,
      example: text,
      usualMistake: text,
    }),
  ),
  handwritten: z.array(questionSchema),
  ladder: z.array(level),
  glossary: z.array(z.strictObject({ term: text, definition: text })),
  labs: z.array(LabSpecSchema),
  quickSheet: z.strictObject({
    formulas: z.array(z.strictObject({ id: text, name: text, tex: text, symbols: text, validity: text, why: text })),
    derivations: z.array(z.strictObject({ title: text, storyboardId: text })),
    diagrams: z.array(z.strictObject({ title: text, labels: z.array(text).min(1) })),
    traps: z.array(text),
  }),
  syllabus: z.array(z.strictObject({ line: text, exams: z.array(exam).min(1), covers: z.array(text).min(1) })),
});

/** Shape first, then the cross-field rules. Every problem is listed, so an author can fix them in one pass. */
export function validatePack(pack: unknown, rules: PackRules = PACK_RULES): { ok: true; pack: ChapterPack } | { ok: false; errors: string[] } {
  const parsed = chapterPackSchema.safeParse(pack);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}${i.path.includes('options') ? ' (options)' : ''}`) };
  }
  const errors = checkRules(parsed.data as ChapterPack, rules);
  return errors.length === 0 ? { ok: true, pack: parsed.data as ChapterPack } : { ok: false, errors };
}
