import type { Difficulty } from '@centum/progress-store';
import { LEARNING_CONFIG } from './config';

/** Concept mastery 0–100 (master prompt §7.5). Formulas ported from CA_Foundation src/learning/mastery.ts. */

export type MasteryLabel = 'Not started' | 'Learning' | 'Familiar' | 'Proficient' | 'Mastered';

const DAY_MS = 86_400_000;
const clamp = (v: number) => Math.min(100, Math.max(0, v));

/** credit = score / maxScore. Gains shrink as mastery grows and with each hint; a miss costs up to 10. */
export function applyAttempt(m: number, a: { credit: number; difficulty: Difficulty; hintsUsed: number }): number {
  const c = LEARNING_CONFIG.mastery;
  const hintFactor = c.hintFactors[a.hintsUsed] ?? 0;
  return clamp(m + c.gain[a.difficulty] * hintFactor * (1 - m / 200) * a.credit - c.wrongPenalty * (1 - a.credit));
}

/** After 14 idle days mastery fades by 1 a day, never below 60% of its value. */
export function decay(m: number, days: number): number {
  const c = LEARNING_CONFIG.mastery;
  return Math.max(m * c.decayFloorRatio, m - Math.max(0, Math.floor(days) - c.decayGraceDays) * c.decayPerDay);
}

export function fading(lastAt: number, now: number): boolean {
  return (now - lastAt) / DAY_MS > LEARNING_CONFIG.mastery.decayGraceDays;
}

export function masteryLabel(value: number, attempts: number): MasteryLabel {
  const l = LEARNING_CONFIG.mastery.labels;
  if (attempts === 0) return 'Not started';
  if (value < l.learning) return 'Learning';
  if (value < l.familiar) return 'Familiar';
  if (value < l.proficient) return 'Proficient';
  return 'Mastered';
}

/** Rank name for a learner's total XP. */
export function rankFor(xp: number): string {
  let name = LEARNING_CONFIG.ranks[0]?.[0] ?? '';
  for (const [rank, from] of LEARNING_CONFIG.ranks) if (xp >= from) name = rank;
  return name;
}
