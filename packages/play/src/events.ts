import type { SessionPlan } from '@centum/learning';
import { LEARNING_CONFIG, xpForAttempt, type CardState } from '@centum/learning';
import type { CardGrade, NewEvent } from '@centum/progress-store';
import { summary, type SessionState } from './session';

/**
 * The events each moment of play writes (ported in structure from CA_Foundation src/play/session.ts and
 * completion.ts). Each function's events go to the store in one appendEvents call: one transaction.
 */
const xp = (learnerId: string, at: number, amount: number, reason: string): NewEvent => ({ type: 'xp', learnerId, at, payload: { amount, reason } });

export function eventsForStart(plan: SessionPlan, learnerId: string, now: number): NewEvent[] {
  return [
    {
      type: 'session_started',
      learnerId,
      at: now,
      payload: { sessionId: plan.sessionId, levelId: plan.levelId, chapterId: plan.chapterId, seed: plan.seed, questionIds: plan.questions.map((q) => q.id) },
    },
  ];
}

export function eventsForAttempt(s: SessionState, learnerId: string, index: number, opts: { fixesMistake: boolean; firstTry: boolean }): NewEvent[] {
  const a = s.attempts[index];
  const q = s.plan.questions.find((x) => x.id === a?.questionId);
  if (!a || !q) return [];
  const result: Record<string, unknown> = { correct: a.result.correct, score: a.result.score, maxScore: a.result.maxScore };
  if (a.result.feedback) result.mistakeId = a.result.feedback.misconceptionId;
  const out: NewEvent[] = [
    {
      type: 'attempt',
      learnerId,
      at: a.at,
      payload: {
        sessionId: s.plan.sessionId,
        levelId: s.plan.levelId,
        // The question's own chapter: a mistake review can mix chapters (review I2).
        chapterId: q.chapterId,
        questionId: q.id,
        templateId: q.templateId,
        conceptId: q.conceptId,
        kind: q.kind,
        difficulty: q.difficulty,
        response: a.response,
        result,
        hintsUsed: a.hintsUsed,
        ms: a.ms,
      },
    },
  ];
  // A second try earns no first-try bonus (Phase A Ruling 4).
  const amount = xpForAttempt(a.result.correct, a.hintsUsed, opts.firstTry && !a.retried);
  if (amount > 0) out.push(xp(learnerId, a.at, amount, 'answer'));
  if (a.result.correct && opts.fixesMistake) out.push(xp(learnerId, a.at, LEARNING_CONFIG.xp.mistakeFixed, 'mistake_fixed'));
  return out;
}

export function eventsForCompletion(s: SessionState, learnerId: string, alreadyPassed: boolean, now: number): NewEvent[] {
  const sum = summary(s);
  const out: NewEvent[] = [
    {
      type: 'level_result',
      learnerId,
      at: now,
      payload: { sessionId: s.plan.sessionId, levelId: s.plan.levelId, chapterId: s.plan.chapterId, score: sum.score, max: sum.max, passed: sum.passed, stars: sum.stars, questionIds: s.plan.questions.map((q) => q.id) },
    },
  ];
  if (sum.passed && !alreadyPassed) {
    const challenge = s.plan.levelKind === 'challenge';
    out.push(xp(learnerId, now, challenge ? LEARNING_CONFIG.xp.challengePass : LEARNING_CONFIG.xp.levelPass, challenge ? 'challenge_pass' : 'level_pass'));
  }
  return out;
}

/**
 * A lesson, cards or discover (lab) level read to the end: passed at 1/1 with 3 stars, with level XP. Only the first
 * pass is recorded. Each finish has its own session id, so after a reload a second finish could not be told apart by
 * session; a reading level always scores 1/1, so a later result would add nothing but a duplicate (backlog-1c).
 */
export function eventsForReading(levelId: string, chapterId: string, learnerId: string, now: number, alreadyPassed: boolean): NewEvent[] {
  if (alreadyPassed) return [];
  return [
    { type: 'level_result', learnerId, at: now, payload: { sessionId: `${learnerId}:${levelId}:read:${now}`, levelId, chapterId, score: 1, max: 1, passed: true, stars: 3, questionIds: [] } },
    xp(learnerId, now, LEARNING_CONFIG.xp.levelPass, 'level_pass'),
  ];
}

/** A card graded. `opts.xp` false (see @centum/learning cardXpDue) writes the review without card XP. */
export function eventsForCardReview(cardId: string, chapterId: string, grade: CardGrade, state: CardState, learnerId: string, now: number, opts: { xp: boolean } = { xp: true }): NewEvent[] {
  const review: NewEvent = { type: 'card_review', learnerId, at: now, payload: { cardId, chapterId, grade, ...state } };
  return opts.xp ? [review, xp(learnerId, now, LEARNING_CONFIG.xp.card, 'card')] : [review];
}
