import type { MarkResult, Question, Response } from '@centum/content-schema/lite';
import { mark } from '@centum/play';
import type { ExamItem } from './assemble';
import { paperMs, type ExamPattern } from './patterns';

/**
 * One sitting of a paper: where the learner is, what they answered and marked, and the time on each question (ported
 * from QuantMaster's src/mock/mockEngine.js, made immutable over plain arrays and records so it saves as JSON). The
 * deadline is absolute: closing the app never pauses the clock (Phase B Ruling 1).
 */
export interface Attempt {
  id: string;
  patternId: string;
  items: ExamItem[];
  current: number;
  responses: Record<string, Response>;
  /** Question ids marked for review. */
  marked: string[];
  /** Question ids shown at least once. */
  visited: string[];
  timeMs: Record<string, number>;
  startedAt: number;
  /** When the current question was shown. */
  shownAt: number;
  endsAt: number;
  finishedAt: number | null;
}

export type PaletteState = 'not-visited' | 'not-answered' | 'answered' | 'marked' | 'answered-marked';

/** A fresh attempt, on the first question. A short paper gets its share of the pattern's time. */
export function startAttempt(pattern: ExamPattern, items: ExamItem[], now: number): Attempt {
  const first = items[0]?.question.id;
  return {
    id: `exam:${pattern.id}:${now}`,
    patternId: pattern.id,
    items,
    current: 0,
    responses: {},
    marked: [],
    visited: first === undefined ? [] : [first],
    timeMs: {},
    startedAt: now,
    shownAt: now,
    endsAt: now + paperMs(pattern, items.length),
    finishedAt: null,
  };
}

/** Adds the time spent on the shown question (none past the deadline), then shows question `index`. */
export function goTo(a: Attempt, index: number, now: number): Attempt {
  if (a.finishedAt !== null) return a;
  const timeMs = { ...a.timeMs };
  const shown = a.items[a.current]?.question.id;
  if (shown !== undefined) timeMs[shown] = (timeMs[shown] ?? 0) + Math.max(0, Math.min(now, a.endsAt) - a.shownAt);
  const current = Math.max(0, Math.min(index, a.items.length - 1));
  const id = a.items[current]?.question.id;
  return { ...a, timeMs, current, shownAt: now, visited: id === undefined || a.visited.includes(id) ? a.visited : [...a.visited, id] };
}

/** True when a response says nothing: a blank typed answer, no options ticked, or a skip or timeout. */
function isEmpty(r: Response): boolean {
  const loose = r as { kind: string; text?: unknown; options?: unknown };
  if (loose.kind === 'skip' || loose.kind === 'timeout') return true;
  if (typeof loose.text === 'string') return loose.text.trim() === '';
  if (Array.isArray(loose.options)) return loose.options.length === 0;
  return false;
}

/** Saves an answer; null or an empty answer clears it. */
export function setResponse(a: Attempt, questionId: string, r: Response | null): Attempt {
  if (a.finishedAt !== null) return a;
  const responses = { ...a.responses };
  if (r === null || isEmpty(r)) delete responses[questionId];
  else responses[questionId] = r;
  return { ...a, responses };
}

export function toggleMark(a: Attempt, questionId: string): Attempt {
  if (a.finishedAt !== null) return a;
  return { ...a, marked: a.marked.includes(questionId) ? a.marked.filter((id) => id !== questionId) : [...a.marked, questionId] };
}

/** The saved answer when it is non-empty and of the question's own kind (whether or not it can be read). */
function given(a: Attempt, q: Question): Response | null {
  const r = a.responses[q.id];
  return r !== undefined && r.kind === q.kind && !isEmpty(r) ? r : null;
}

/**
 * When the saved answer cannot be read as the marker reads it (an integer typed as 12.0 or 12 m, a number typed as
 * 3,2): what to ask, the marker's own words, or null for the screen's usual "couldn't read that number". Null when the
 * answer can be read or there is none. Says nothing of right or wrong.
 */
export function unreadableAnswer(a: Attempt, q: Question): { ask: string | null } | null {
  const r = given(a, q);
  if (r === null) return null;
  // A kind the marker does not know (none in content) cannot be read either.
  const result = mark(q, r) as MarkResult | undefined;
  return !result || result.unreadable ? { ask: result?.ask ?? null } : null;
}

/** True when the question has a non-empty answer of its own kind that the marker can read: only such an answer is scored. */
export function isAnswered(a: Attempt, q: Question): boolean {
  return given(a, q) !== null && unreadableAnswer(a, q) === null;
}

export function paletteState(a: Attempt, q: Question): PaletteState {
  const answered = isAnswered(a, q);
  if (a.marked.includes(q.id)) return answered ? 'answered-marked' : 'marked';
  if (answered) return 'answered';
  return a.visited.includes(q.id) ? 'not-answered' : 'not-visited';
}

export function counts(a: Attempt): { answered: number; notAnswered: number; marked: number; notVisited: number } {
  const states = a.items.map(({ question }) => paletteState(a, question));
  const count = (...names: PaletteState[]) => states.filter((s) => names.includes(s)).length;
  return {
    answered: count('answered', 'answered-marked'),
    notAnswered: count('not-answered'),
    marked: count('marked', 'answered-marked'),
    notVisited: count('not-visited'),
  };
}

/** Ends the attempt, adding the time on the shown question. Past the deadline it ends at the deadline. Finishing twice changes nothing. */
export function finishAttempt(a: Attempt, now: number): Attempt {
  if (a.finishedAt !== null) return a;
  const end = Math.min(now, a.endsAt);
  return { ...goTo(a, a.current, end), finishedAt: end };
}

export function expired(a: Attempt, now: number): boolean {
  return now >= a.endsAt;
}

/**
 * Opens a saved attempt again. The time away from the app is not charged to the question that was shown: it is charged
 * only up to `savedAt` (the last save, made at the last activity or on leaving), and its clock restarts at `now`. The
 * deadline does not move: the clock never pauses (Ruling 1). Unknown `savedAt` (an older save) leaves it as saved.
 */
export function resumeAttempt(a: Attempt, savedAt: number | null, now: number): Attempt {
  if (a.finishedAt !== null || savedAt === null) return a;
  const timeMs = { ...a.timeMs };
  const shown = a.items[a.current]?.question.id;
  const charge = Math.max(0, Math.min(savedAt, a.endsAt) - a.shownAt);
  if (shown !== undefined && charge > 0) timeMs[shown] = (timeMs[shown] ?? 0) + charge;
  return { ...a, timeMs, shownAt: now };
}
