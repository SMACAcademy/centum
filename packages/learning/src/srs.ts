import type { CardGrade } from '@centum/progress-store';
import { LEARNING_CONFIG } from './config';

/** Spaced repetition for cards (master prompt §7.5), after QuantMaster src/services/spacedRepetition.js. */
export interface CardState {
  step: number;
  ease: number;
  /** Days until the next review; 0 when the card is due again now. */
  interval: number;
  due: number;
  lapses: number;
}

const DAY_MS = 86_400_000;

/**
 * Again is a lapse: the card steps back two rungs and is due now. Hard, Good and Easy move one rung up the ladder
 * (1, 3, 7, 14, 30, 60 days); Hard ignores the ease bonus and lowers ease, Easy raises it. The pass after a lapse
 * (interval 0) relearns on the stepped-back rung instead of climbing past it, so a forgotten card restarts small
 * (backlog 1B). A pass on a card that is not yet due changes nothing: an early review must not stretch the schedule.
 */
export function nextReview(prev: CardState | undefined, grade: CardGrade, now: number): CardState {
  const c = LEARNING_CONFIG.srs;
  const clampEase = (e: number) => Math.min(c.maxEase, Math.max(c.minEase, e));
  const ease0 = prev?.ease ?? c.initialEase;
  if (prev && grade !== 'again' && now < prev.due) return { ...prev };
  if (grade === 'again') {
    return {
      step: Math.max(0, (prev?.step ?? 0) - c.lapseStepBack),
      ease: clampEase(ease0 - c.easeDown),
      interval: 0,
      due: now,
      lapses: (prev?.lapses ?? 0) + (prev ? 1 : 0),
    };
  }
  const relearning = prev !== undefined && prev.interval === 0;
  const step = prev ? Math.min(c.ladder.length - 1, prev.step + (relearning ? 0 : 1)) : 0;
  const ease = clampEase(grade === 'easy' ? ease0 + c.easeUp * c.easyFactor : grade === 'hard' ? ease0 - c.hardDown : ease0);
  const rung = c.ladder[step] ?? c.ladder[c.ladder.length - 1] ?? 1;
  const interval = Math.max(1, Math.round(rung * (grade === 'hard' ? 1 : ease / c.initialEase)));
  return { step, ease, interval, due: now + interval * DAY_MS, lapses: prev?.lapses ?? 0 };
}

/** New cards in pack order (at most `newPerSession`), then due cards, earliest first. */
export function dueCards(states: Record<string, CardState>, cardIds: string[], now: number, limit = LEARNING_CONFIG.srs.newPerSession): string[] {
  const fresh = cardIds.filter((id) => !states[id]).slice(0, limit);
  const due = cardIds
    .filter((id) => states[id] && states[id].due <= now)
    .sort((a, b) => (states[a]?.due ?? 0) - (states[b]?.due ?? 0));
  return [...fresh, ...due];
}
