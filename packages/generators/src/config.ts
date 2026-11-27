/** Harness thresholds (master prompt §6.5; CA_Foundation harness settings plus the science rules). */
export const HARNESS_DEFAULTS = {
  seeds: 300,
  maxRejectRate: 0.25,
  denylist: [] as string[],
  /** Two numeric options closer than 3% are too easy to confuse (house rules §6). */
  minOptionGap: 0.03,
  /** Each answer position must hold between 10% and 40% of answers over the seeds. */
  answerPositionShare: [0.1, 0.4] as [number, number],
  /** Fewer samples than this cannot judge answer positions. */
  minPositionSamples: 40,
  maxPromptChars: 1200,
};
export type HarnessOptions = typeof HARNESS_DEFAULTS;
