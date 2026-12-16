import type { MarkResult, Question, Response } from '@centum/content-schema';
import type { SessionPlan } from '@centum/learning';
import { PLAY_CONFIG } from './config';
import { mark, maxScoreOf } from './marking';

/**
 * One try at a level, as a pure reducer (ported in structure from CA_Foundation src/play/session.ts). Screens dispatch
 * actions with the current time; nothing here reads the clock, so it is fully testable.
 */
export interface SessionAttempt {
  questionId: string;
  response: Response;
  result: MarkResult;
  hintsUsed: number;
  ms: number;
  at: number;
  /** The first answer was wrong and this is the second try (Phase A Ruling 4): no first-try bonus. */
  retried?: boolean;
}

export interface SessionState {
  plan: SessionPlan;
  index: number;
  phase: 'answering' | 'feedback' | 'done';
  attempts: SessionAttempt[];
  hintsShown: number;
  questionStartedAt: number;
  timer: { remainingMs: number; running: boolean; lastAt: number } | null;
  timerEnabled: boolean;
  /** The last answer could not be read; ask again without counting it. */
  unreadable: boolean;
  /** What to ask instead (for example, choose a unit); null means the default "couldn't read that number". */
  ask: string | null;
  /** The wrong first answer's result while the learner tries once more; null when there is no retry pending. */
  retry: MarkResult | null;
  /** The wrong first answer itself, so sending it unchanged again does not use up the retry (review Important 2). */
  retryResponse: Response | null;
  /** "Try a similar question": never scored, never written. `unreadable` holds what to ask when its answer could not be read. */
  practice?: { question: Question; result?: MarkResult; unreadable?: string };
}

export type SessionAction =
  | { type: 'answer'; response: Response; now: number }
  | { type: 'hint'; now: number }
  | { type: 'next'; now: number }
  | { type: 'timeout'; now: number }
  | { type: 'pause'; now: number }
  | { type: 'resume'; now: number }
  | { type: 'tick'; now: number }
  | { type: 'try_similar'; question: Question; now: number }
  | { type: 'practice_answer'; response: Response; now: number }
  | { type: 'stop'; now: number };

/** 3 stars at 100%, 2 at 85% or more, 1 at the pass mark, 0 below it. */
export function starsFor(score: number, max: number, passMark: number): 0 | 1 | 2 | 3 {
  if (max <= 0) return 3;
  const share = score / max;
  if (share < passMark - 1e-9) return 0;
  if (share >= 1 - 1e-9) return 3;
  if (share >= 0.85 - 1e-9) return 2;
  return 1;
}

/** One more try before the reveal (Phase A Ruling 4): early levels only, and only kinds a second guess suits. */
const RETRY_LEVELS: ReadonlySet<SessionPlan['levelKind']> = new Set(['recognition', 'easy', 'guided']);
const RETRY_KINDS: ReadonlySet<Question['kind']> = new Set(['mcq', 'ar', 'numeric', 'integer', 'statements', 'match']);

function mayRetry(s: SessionState, q: Question, result: MarkResult): boolean {
  return !result.correct && s.retry === null && RETRY_LEVELS.has(s.plan.levelKind) && RETRY_KINDS.has(q.kind);
}

function timerFor(plan: SessionPlan, q: Question | undefined, enabled: boolean, now: number): SessionState['timer'] {
  if (!q || plan.levelKind !== 'challenge' || !enabled) return null;
  const seconds = plan.timerSeconds ?? PLAY_CONFIG.timerByKind[q.kind];
  return seconds === null || seconds === undefined ? null : { remainingMs: seconds * 1000, running: true, lastAt: now };
}

/**
 * A try at a level, resumed at its first unanswered question. `opts.timerRemainingMs` continues that question's saved
 * challenge countdown (clamped to the full time), so a reload does not start the clock again (backlog 1B).
 */
export function createSession(plan: SessionPlan, timerEnabled: boolean, now: number, resumeAttempts: SessionAttempt[] = [], opts: { timerRemainingMs?: number } = {}): SessionState {
  const index = Math.min(resumeAttempts.length, plan.questions.length);
  const done = index >= plan.questions.length;
  const timer = done ? null : timerFor(plan, plan.questions[index], timerEnabled, now);
  if (timer && opts.timerRemainingMs !== undefined) timer.remainingMs = Math.min(timer.remainingMs, Math.max(0, opts.timerRemainingMs));
  return {
    plan,
    index,
    phase: done ? 'done' : 'answering',
    attempts: [...resumeAttempts],
    hintsShown: 0,
    questionStartedAt: now,
    timer,
    timerEnabled,
    unreadable: false,
    ask: null,
    retry: null,
    retryResponse: null,
  };
}

function record(s: SessionState, response: Response, result: MarkResult, now: number): SessionState {
  const q = s.plan.questions[s.index]!;
  // A retry counts as one hint, for XP and mastery alike (Phase A Ruling 4).
  const retried = s.retry !== null;
  const attempt: SessionAttempt = { questionId: q.id, response, result, hintsUsed: (s.plan.hintsOpen ? 0 : s.hintsShown) + (retried ? 1 : 0), ms: now - s.questionStartedAt, at: now };
  if (retried) attempt.retried = true;
  return { ...s, attempts: [...s.attempts, attempt], phase: 'feedback', unreadable: false, ask: null, retry: null, retryResponse: null, timer: s.timer ? { ...s.timer, running: false } : null };
}

/** Key order does not matter: a response built by spreading an edited draft compares equal to the same answer. */
function canonical(r: Response): string {
  return JSON.stringify(r, Object.keys(r).sort());
}

/** True while a retry is pending and `response` is the wrong first answer unchanged. */
export function sameAsRetry(s: SessionState, response: Response): boolean {
  return s.retryResponse !== null && canonical(s.retryResponse) === canonical(response);
}

export function reduce(s: SessionState, a: SessionAction): SessionState {
  const q = s.plan.questions[s.index];
  switch (a.type) {
    case 'answer': {
      if (s.phase !== 'answering' || !q) return s;
      // The same wrong answer sent again (a double tap, a held Enter) is not the second try.
      if (sameAsRetry(s, a.response)) return s;
      const result = mark(q, a.response);
      if (result.unreadable) return { ...s, unreadable: true, ask: result.ask ?? null };
      // A wrong first answer on an early level is not recorded yet: the learner tries once more.
      if (mayRetry(s, q, result)) return { ...s, retry: result, retryResponse: a.response, unreadable: false, ask: null };
      return record(s, a.response, result, a.now);
    }
    case 'timeout':
      return s.phase === 'answering' && q ? record(s, { kind: 'timeout' }, mark(q, { kind: 'timeout' }), a.now) : s;
    case 'hint':
      return q && s.phase === 'answering' ? { ...s, hintsShown: Math.min(q.hints.length, s.hintsShown + 1) } : s;
    case 'next': {
      if (s.phase !== 'feedback') return s;
      const index = s.index + 1;
      const done = index >= s.plan.questions.length;
      const next: SessionState = { ...s, index, phase: done ? 'done' : 'answering', hintsShown: 0, retry: null, retryResponse: null, questionStartedAt: a.now, timer: done ? null : timerFor(s.plan, s.plan.questions[index], s.timerEnabled, a.now) };
      delete next.practice;
      return next;
    }
    case 'pause':
      return s.timer?.running ? { ...s, timer: { remainingMs: s.timer.remainingMs - (a.now - s.timer.lastAt), running: false, lastAt: a.now } } : s;
    case 'resume':
      return s.timer && !s.timer.running && s.phase === 'answering' ? { ...s, timer: { ...s.timer, running: true, lastAt: a.now } } : s;
    case 'tick': {
      if (!s.timer?.running) return s;
      const remainingMs = s.timer.remainingMs - (a.now - s.timer.lastAt);
      return remainingMs <= 0 ? reduce({ ...s, timer: { ...s.timer, remainingMs: 0 } }, { type: 'timeout', now: a.now }) : { ...s, timer: { remainingMs, running: true, lastAt: a.now } };
    }
    case 'try_similar':
      return { ...s, practice: { question: a.question } };
    case 'practice_answer': {
      if (!s.practice) return s;
      const result = mark(s.practice.question, a.response);
      if (result.unreadable) return { ...s, practice: { question: s.practice.question, unreadable: result.ask ?? '' } };
      return { ...s, practice: { question: s.practice.question, result } };
    }
    case 'stop':
      return { ...s, phase: 'done', timer: null };
  }
}

export function summary(s: SessionState): { score: number; max: number; passed: boolean; stars: 0 | 1 | 2 | 3 } {
  const score = s.attempts.reduce((sum, a) => sum + a.result.score, 0);
  // A multi-correct question counts out of its correct options, as markMulti scores it (maxScoreOf).
  const max = s.plan.questions.reduce((sum, q) => sum + maxScoreOf(q), 0);
  const passed = max === 0 || score / max >= s.plan.passMark - 1e-9;
  return { score, max, passed, stars: starsFor(score, max, s.plan.passMark) };
}
