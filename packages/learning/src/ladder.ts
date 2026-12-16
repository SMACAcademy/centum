import { parseGenId, type ChapterPack, type LevelKind, type LevelSpec, type Question } from '@centum/content-schema/lite';
import { SeedRejectedError, buildQuestion, makeRng, type Template } from '@centum/generators';
import { LEARNING_CONFIG } from './config';
import type { LevelProgress } from './progress';

/** Planning a level's questions and deciding what is open (ported in structure from CA_Foundation src/learning/ladder.ts). */
export interface SessionPlan {
  sessionId: string;
  levelId: string;
  chapterId: string;
  levelKind: LevelKind;
  seed: string;
  questions: Question[];
  hintsOpen: boolean;
  timerSeconds?: number;
  passMark: number;
}

const MAX_SEED = 2_147_483_646;

/** Templates a level draws from: the listed ids, or every template matching its filters. */
export function levelTemplates(level: LevelSpec, templates: Template[]): Template[] {
  const s = level.source;
  if (s.templateIds) return s.templateIds.map((id) => templates.find((t) => t.id === id)).filter((t): t is Template => t !== undefined);
  return templates.filter(
    (t) =>
      (!s.conceptIds || s.conceptIds.includes(t.conceptId)) &&
      (!s.difficulty || s.difficulty.includes(t.difficulty)) &&
      (!s.kinds || s.kinds.includes(t.kind)) &&
      (!s.stages || s.stages.includes(t.learningStage)),
  );
}

/**
 * The questions for one try at a level. The same learner, level and attempt number always give the same
 * questions (sessionId = seed = `${learnerId}:${levelId}:${attemptNo}`), so a reload resumes exactly. Hand-written
 * questions come first, then generated ones, going round the matching templates in a seeded order.
 */
export function planSession(pack: ChapterPack, templates: Template[], level: LevelSpec, learnerId: string, attemptNo: number): SessionPlan {
  const seed = `${learnerId}:${level.id}:${attemptNo}`;
  const rng = makeRng(seed);
  const reading = isReadingLevel(level.kind);
  const questions: Question[] = [];
  if (!reading) {
    const handwritten = (level.source.handwrittenIds ?? []).map((id) => pack.handwritten.find((q) => q.id === id)).filter((q): q is Question => q !== undefined);
    questions.push(...rng.shuffle(handwritten).slice(0, level.count));
    const order = rng.shuffle(levelTemplates(level, templates));
    const used = new Set(questions.map((q) => q.id));
    for (let i = 0, tries = 0; questions.length < level.count && order.length > 0 && tries < level.count * 20; tries++, i++) {
      const t = order[i % order.length]!;
      try {
        const q = buildQuestion(t, rng.int(1, MAX_SEED)).question;
        if (!used.has(q.id)) {
          used.add(q.id);
          questions.push(q);
        }
      } catch (error) {
        if (!(error instanceof SeedRejectedError)) throw error;
      }
    }
  }
  const plan: SessionPlan = {
    sessionId: seed,
    levelId: level.id,
    chapterId: pack.chapter.id,
    levelKind: level.kind,
    seed,
    questions,
    hintsOpen: level.hintsOpen ?? level.kind === 'guided',
    passMark: level.passMark,
  };
  if (level.timerSeconds !== undefined) plan.timerSeconds = level.timerSeconds;
  return plan;
}

/**
 * Questions back from their ids (to resume a session or show a mistake). A generated id whose template version
 * changed is listed under `changed` and not rebuilt: its answer may differ now (plan 1B Review Focus 3).
 */
export function rebuildQuestions(pack: ChapterPack, templates: Template[], ids: string[]): { questions: Question[]; missing: string[]; changed: string[] } {
  const questions: Question[] = [];
  const missing: string[] = [];
  const changed: string[] = [];
  for (const id of ids) {
    const gen = parseGenId(id);
    if (gen) {
      const t = templates.find((x) => x.id === gen.templateId);
      if (!t) missing.push(id);
      else if (t.version !== gen.version) changed.push(id);
      else questions.push(buildQuestion(t, gen.seed).question);
    } else {
      const q = pack.handwritten.find((x) => x.id === id);
      if (q) questions.push(q);
      else missing.push(id);
    }
  }
  return { questions, missing, changed };
}

/** Levels with no questions: the discover lab, the lesson and the cards. */
export function isReadingLevel(kind: LevelKind): boolean {
  return kind === 'discover' || kind === 'lesson' || kind === 'cards';
}

/**
 * Every level of the ladder is open (Phase A Ruling 1: no locks). The ladder order is a recommended order, which
 * `recommendNext` follows; a learner may start anywhere. False only for an id that is not in the ladder.
 */
export function isUnlocked(ladder: LevelSpec[], levelId: string): boolean {
  return ladder.some((l) => l.id === levelId);
}

/**
 * The levels a passed checkpoint tests out (Phase A Ruling 2): the unpassed question levels before the last passed
 * checkpoint. Reading levels (discover, lesson, cards) are never tested out. Derived from progress, never stored.
 */
export function testedOut(ladder: LevelSpec[], levels: Record<string, LevelProgress>): Set<string> {
  let checkpoint = -1;
  ladder.forEach((l, i) => {
    if (l.kind === 'checkpoint' && levels[l.id]?.passed) checkpoint = i;
  });
  return new Set(
    ladder
      .slice(0, Math.max(checkpoint, 0))
      .filter((l) => !isReadingLevel(l.kind) && !levels[l.id]?.passed)
      .map((l) => l.id),
  );
}

/**
 * Resumes an unfinished try from the question ids it stored, so content added to the level since (a new template,
 * a larger count) does not throw the try away (review I7). Asks to abandon it only when one of its own questions
 * changed or vanished, since its answers could no longer be marked the same way.
 */
export function resumePlan(
  pack: ChapterPack,
  templates: Template[],
  level: LevelSpec,
  open: { sessionId: string; questionIds: string[] },
): { plan: SessionPlan } | { abandon: string } {
  const rebuilt = rebuildQuestions(pack, templates, open.questionIds);
  if (rebuilt.changed.length > 0 || rebuilt.missing.length > 0) return { abandon: open.sessionId };
  const plan: SessionPlan = {
    sessionId: open.sessionId,
    levelId: level.id,
    chapterId: pack.chapter.id,
    levelKind: level.kind,
    seed: open.sessionId,
    questions: rebuilt.questions,
    hintsOpen: level.hintsOpen ?? level.kind === 'guided',
    passMark: level.passMark,
  };
  if (level.timerSeconds !== undefined) plan.timerSeconds = level.timerSeconds;
  return { plan };
}

/**
 * Another question from the same template for "Try a similar question": seeds from `start` up, skipping a seed the
 * template rejects and the question itself, at most `tries` seeds. Null when none of them gives one (backlog 1B).
 */
export function similarQuestion(t: Template, avoid: string, start: number, tries = LEARNING_CONFIG.similar.tries): Question | null {
  for (let seed = start; seed < start + tries; seed++) {
    try {
      const q = buildQuestion(t, seed).question;
      if (q.id !== avoid) return q;
    } catch (error) {
      if (!(error instanceof SeedRejectedError)) throw error;
    }
  }
  return null;
}
