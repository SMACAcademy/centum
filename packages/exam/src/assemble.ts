import type { ChapterPack, LearningStage, NumericQuestion, Question } from '@centum/content-schema/lite';
import { SeedRejectedError, buildQuestion, makeRng, type Template } from '@centum/generators';
import { MCQ_SUFFIX, baseQuestionId, numericAsMcq } from './asMcq';
import { forPaper } from './forPaper';
import { NON_EXAM_KINDS, type ExamPattern, type SectionSpec } from './patterns';

/**
 * Building a paper (ported in structure from QuantMaster's assemblePaper in src/mock/mockEngine.js). The app passes the
 * question pool; nothing here touches the DOM or the store. Phase B Ruling 4 sets where the questions come from.
 */

export interface ExamItem {
  question: Question;
  section: string;
}

/** Untagged questions may top up a sectional only from these stages (Ruling 4). */
const FALLBACK_STAGES: readonly LearningStage[] = ['practice', 'entrance'];

const MAX_SEED = 2_147_483_646;

/** The seed a template is built at for a pool: fixed by the pool's seed and the template, so a paper can be rebuilt. */
function seedFor(seed: number, templateId: string): number {
  return makeRng(`exam-pool:${seed}:${templateId}`).int(1, MAX_SEED);
}

/**
 * Every exam-ready question of the chapters: the hand-written ones, and each template built once at a seed derived
 * from `seed`. Each numeric question is followed by its MCQ twin when it has one. Long and order questions are left out.
 */
export function examPool(chapters: { pack: ChapterPack; templates: Template[] }[], seed: number): Question[] {
  const out: Question[] = [];
  const add = (q: Question) => {
    out.push(forPaper(q));
    if (q.kind === 'numeric') {
      const twin = numericAsMcq(q as NumericQuestion);
      if (twin) out.push(twin);
    }
  };
  for (const { pack, templates } of chapters) {
    for (const q of pack.handwritten) if (!NON_EXAM_KINDS.includes(q.kind)) add(q);
    for (const t of templates) {
      if (NON_EXAM_KINDS.includes(t.kind)) continue;
      try {
        add(buildQuestion(t, seedFor(seed, t.id)).question);
      } catch (error) {
        if (!(error instanceof SeedRejectedError)) throw error;
      }
    }
  }
  return out;
}

/** The case study a question belongs to (W2 adds `case` to every question), scoped to its chapter. */
function caseKey(q: Question): string | null {
  const id = (q as unknown as { case?: { id?: unknown } }).case?.id;
  return typeof id === 'string' ? `${q.chapterId}|${id}` : null;
}

/** True when the section may hold this question: its kind, or an MCQ twin where the section takes them. */
function fits(section: SectionSpec, q: Question): boolean {
  if (q.id.endsWith(MCQ_SUFFIX)) return section.asMcq && section.kinds.includes('mcq');
  return (section.kinds as string[]).includes(q.kind);
}

/**
 * The section's questions in units: a case study's questions as one unit, in pool order, placed where its first
 * question is; every other question alone. A question and its twin never share a unit (the first that fits stays).
 */
function unitsFor(section: SectionSpec, pool: Question[]): Question[][] {
  const units: Question[][] = [];
  const cases = new Map<string, Question[]>();
  for (const q of pool) {
    if (!fits(section, q)) continue;
    const key = caseKey(q);
    if (key === null) {
      units.push([q]);
      continue;
    }
    let unit = cases.get(key);
    if (!unit) {
      unit = [];
      cases.set(key, unit);
      units.push(unit);
    }
    if (!unit.some((x) => baseQuestionId(x.id) === baseQuestionId(q.id))) unit.push(q);
  }
  return units;
}

/**
 * A paper for the pattern. Each section is filled with questions tagged for the pattern's exam, then topped up with
 * untagged practice or entrance questions (a chapter test, with no exam, takes any). A case study comes whole or not at
 * all. No question (or its twin) and no template appears twice. `short` is how many places could not be filled; the
 * paper then runs shorter. The same pattern, pool and seed always give the same paper.
 */
export function assemblePaper(pattern: ExamPattern, pool: Question[], seed: number): { items: ExamItem[]; short: number } {
  const rng = makeRng(`exam-paper:${pattern.id}:${seed}`);
  const usedIds = new Set<string>();
  const usedTemplates = new Set<string>();
  const items: ExamItem[] = [];
  let short = 0;

  const tier = (unit: Question[]): 0 | 1 | 2 => {
    if (pattern.exam === null || unit.every((q) => q.exams.includes(pattern.exam!))) return 0;
    return unit.every((q) => q.exams.includes(pattern.exam!) || FALLBACK_STAGES.includes(q.learningStage)) ? 1 : 2;
  };
  const free = (unit: Question[]): boolean => {
    const ids = unit.map((q) => baseQuestionId(q.id));
    const templates = unit.map((q) => q.templateId).filter((t): t is string => t !== null);
    return (
      new Set(ids).size === ids.length &&
      new Set(templates).size === templates.length &&
      ids.every((id) => !usedIds.has(id)) &&
      templates.every((t) => !usedTemplates.has(t))
    );
  };

  for (const section of pattern.sections) {
    const units = unitsFor(section, pool);
    const ordered = [...rng.shuffle(units.filter((u) => tier(u) === 0)), ...rng.shuffle(units.filter((u) => tier(u) === 1))];
    const picked: Question[][] = [];
    let left = section.count;
    for (const unit of ordered) {
      if (left === 0) break;
      if (unit.length > left || !free(unit)) continue;
      for (const q of unit) {
        usedIds.add(baseQuestionId(q.id));
        if (q.templateId !== null) usedTemplates.add(q.templateId);
      }
      picked.push(unit);
      left -= unit.length;
    }
    short += left;
    for (const unit of rng.shuffle(picked)) for (const question of unit) items.push({ question, section: section.label });
  }
  return { items, short };
}
