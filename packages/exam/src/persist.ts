import { parseGenId, type ChapterPack, type NumericQuestion, type Question } from '@centum/content-schema/lite';
import { SeedRejectedError, buildQuestion, type Template } from '@centum/generators';
import { MCQ_SUFFIX, baseQuestionId, numericAsMcq } from './asMcq';
import type { Attempt } from './attempt';
import { forPaper } from './forPaper';

/**
 * Saving a test in progress (Phase B Ruling 1: in localStorage on this device, never in the event log). Questions are
 * stored by id and rebuilt from the chapters, so a saved test stays small and always shows the current wording.
 */

type Chapters = { pack: ChapterPack; templates: Template[] }[];

/** One question from its id: hand-written by id, generated from its template at its seed (same version only), a twin from its numeric. */
function rebuildOne(chapters: Chapters, id: string): Question | null {
  const base = baseQuestionId(id);
  let q: Question | null = null;
  const gen = parseGenId(base);
  if (gen) {
    const t = chapters.flatMap((c) => c.templates).find((x) => x.id === gen.templateId);
    if (!t || t.version !== gen.version) return null;
    try {
      q = buildQuestion(t, gen.seed).question;
    } catch (error) {
      if (!(error instanceof SeedRejectedError)) throw error;
      return null;
    }
  } else {
    q = chapters.flatMap((c) => c.pack.handwritten).find((x) => x.id === base) ?? null;
  }
  if (!q || q.id !== base) return null;
  if (id === base) return forPaper(q);
  return q.kind === 'numeric' && id === `${base}${MCQ_SUFFIX}` ? numericAsMcq(q as NumericQuestion) : null;
}

/** The questions for these ids, in order. An id that cannot be rebuilt (removed, or its template changed) is left out. */
export function rebuildPaper(chapters: Chapters, ids: string[]): Question[] {
  return ids.map((id) => rebuildOne(chapters, id)).filter((q): q is Question => q !== null);
}

interface Saved extends Omit<Attempt, 'items'> {
  v: 1;
  items: { id: string; section: string }[];
  /** When it was saved: the last activity, or leaving the app. Saves from before this was kept have none. */
  savedAt?: number;
}

/** The attempt as JSON, its questions by id, with the time of the save (`at`, now by default). */
export function saveAttempt(a: Attempt, at: number = Date.now()): string {
  const saved: Saved = { v: 1, ...a, items: a.items.map((i) => ({ id: i.question.id, section: i.section })), savedAt: at };
  return JSON.stringify(saved);
}

const isNumber = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isStrings = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string');

function isSaved(x: unknown): x is Saved {
  if (!isRecord(x) || x.v !== 1) return false;
  return (
    typeof x.id === 'string' &&
    typeof x.patternId === 'string' &&
    Number.isInteger(x.current) &&
    Array.isArray(x.items) &&
    x.items.every((i) => isRecord(i) && typeof i.id === 'string' && typeof i.section === 'string') &&
    isRecord(x.responses) &&
    Object.values(x.responses).every((r) => isRecord(r) && typeof r.kind === 'string') &&
    isStrings(x.marked) &&
    isStrings(x.visited) &&
    isRecord(x.timeMs) &&
    Object.values(x.timeMs).every(isNumber) &&
    isNumber(x.startedAt) &&
    isNumber(x.shownAt) &&
    isNumber(x.endsAt) &&
    (x.finishedAt === null || isNumber(x.finishedAt)) &&
    (x.savedAt === undefined || isNumber(x.savedAt))
  );
}

/** The chapter a question id belongs to: `hw:<chapterId>:<nn>`, or a generated id whose template is `<chapterId>.<name>`; twins as their numeric. */
export function questionChapterId(id: string): string | null {
  const base = baseQuestionId(id);
  const gen = parseGenId(base);
  if (gen) return gen.templateId.split('.')[0] || null;
  return /^hw:([^:]+):/.exec(base)?.[1] ?? null;
}

/**
 * A saved test read back. `removed` questions could not be rebuilt because the content changed (a question removed,
 * or its template's version moved on): they are left out with their answers, so the paper is shorter and its maximum
 * lower. `unavailable`: a question that could not be rebuilt belongs to a chapter that could not be loaded, so nothing
 * is left out and the saved test should be kept for another try. `invalid`: the text is not a saved test. `savedAt` is
 * when it was last saved (null for an older save), for resumeAttempt.
 */
export type LoadedAttempt = { ok: true; attempt: Attempt; removed: number; savedAt: number | null } | { ok: false; reason: 'invalid' | 'unavailable' };

/** The saved attempt, its questions rebuilt from the chapters given; `unavailable` names chapters that failed to load. */
export function loadAttempt(text: string, chapters: Chapters, unavailable: readonly string[] = []): LoadedAttempt {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  if (!isSaved(raw)) return { ok: false, reason: 'invalid' };
  const questions = raw.items.map((i) => rebuildOne(chapters, i.id));
  const missing = raw.items.filter((_, n) => questions[n] === null);
  if (missing.some((i) => unavailable.includes(questionChapterId(i.id) ?? ''))) return { ok: false, reason: 'unavailable' };

  const { v: _v, items: savedItems, savedAt, ...rest } = raw;
  const items = savedItems.flatMap((i, n) => (questions[n] ? [{ question: questions[n], section: i.section }] : []));
  const kept = new Set(items.map((i) => i.question.id));
  const keep = <T>(record: Record<string, T>) => Object.fromEntries(Object.entries(record).filter(([id]) => kept.has(id)));
  // The question shown, or the last one kept before it (the first, when none was).
  const keptBefore = questions.slice(0, rest.current + 1).filter((q) => q !== null).length;
  return {
    ok: true,
    removed: missing.length,
    savedAt: savedAt ?? null,
    attempt: {
      ...rest,
      items,
      current: Math.max(0, Math.min(keptBefore - 1, items.length - 1)),
      responses: keep(rest.responses),
      marked: rest.marked.filter((id) => kept.has(id)),
      visited: rest.visited.filter((id) => kept.has(id)),
      timeMs: keep(rest.timeMs),
    },
  };
}
