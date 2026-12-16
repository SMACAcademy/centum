import type { StoredEvent } from '@centum/progress-store';
import { LEARNING_CONFIG } from './config';
import { dayKey } from './progress';

/**
 * XP for one answer (CA_Foundation src/learning/xp.ts): 10 if right, +5 on the first try, −2 for each hint after the
 * first, which is free (Phase A Ruling 5), never below 0.
 */
export function xpForAttempt(correct: boolean, hintsUsed: number, firstTry: boolean): number {
  const x = LEARNING_CONFIG.xp;
  return Math.max(0, (correct ? x.answer + (firstTry ? x.firstTry : 0) : 0) + Math.max(0, hintsUsed - 1) * x.hint);
}

/**
 * True when reviewing this card now still earns card XP: fewer than `xp.cardPerDay` reviews of it today (the
 * device's day, or `tz`). Again puts a card back in the queue, so without this a learner could farm XP (backlog 1B).
 */
export function cardXpDue(events: StoredEvent[], cardId: string, now: number, tz?: string): boolean {
  const today = dayKey(now, tz);
  let reviews = 0;
  for (const e of events) {
    if (e.type === 'card_review' && (e.payload as { cardId?: unknown }).cardId === cardId && dayKey(e.at, tz) === today) reviews += 1;
  }
  return reviews < LEARNING_CONFIG.xp.cardPerDay;
}
