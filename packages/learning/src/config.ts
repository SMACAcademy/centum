/**
 * Every learning tunable (master prompt §7.5, §7.9). Values from CA_Foundation src/learning/config.ts, except the
 * spaced-repetition ladder, which is QuantMaster's (master prompt §7.5 names 1 → 3 → 7 → 14 → 30 → 60 days).
 */
export const LEARNING_CONFIG = {
  mastery: {
    gain: { easy: 8, medium: 12, complex: 16 },
    hintFactors: [1, 0.75, 0.5, 0],
    wrongPenalty: 10,
    decayGraceDays: 14,
    decayPerDay: 1,
    decayFloorRatio: 0.6,
    labels: { learning: 40, familiar: 70, proficient: 90 },
    weak: { minAttempts: 3, below: 55 },
  },
  srs: {
    ladder: [1, 3, 7, 14, 30, 60],
    initialEase: 2.3,
    minEase: 1.4,
    maxEase: 2.8,
    easeUp: 0.12,
    easyFactor: 1.5,
    hardDown: 0.15,
    easeDown: 0.22,
    lapseStepBack: 2,
    newPerSession: 10,
  },
  /** `cardPerDay`: how many reviews of one card earn card XP in a day (backlog 1B: Again must not farm XP). */
  xp: { answer: 10, firstTry: 5, hint: -2, levelPass: 50, challengePass: 80, card: 2, cardPerDay: 1, mistakeFixed: 14 },
  streak: { qualifyingXp: 10, startingFreezes: 1, maxFreezes: 2, freezeEveryDays: 7, repairMinLength: 3, repairWindowDays: 3, repairQuestions: 15 },
  ranks: [
    ['Aspirant', 0],
    ['Scholar', 500],
    ['Achiever', 1500],
    ['Topper', 3500],
    ['Ranker', 7000],
    ['Centurion', 12000],
  ] as [string, number][],
  recommend: { mistakes: 3, dueCards: 5 },
  /** "Try a similar question": seeds tried before saying there is none this time (backlog 1B). */
  similar: { tries: 5 },
};
