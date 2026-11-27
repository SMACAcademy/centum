import { LEARNING_CONFIG } from './config';

/** XP for one answer (CA_Foundation src/learning/xp.ts): 10 if right, +5 on the first try, −2 per hint, never below 0. */
export function xpForAttempt(correct: boolean, hintsUsed: number, firstTry: boolean): number {
  const x = LEARNING_CONFIG.xp;
  return Math.max(0, (correct ? x.answer + (firstTry ? x.firstTry : 0) : 0) + hintsUsed * x.hint);
}
