import type { QuestionKind } from '@centum/content-schema';

/** Play tunables (master prompt §7.2, §7.3; CA_Foundation src/play/session.ts TIMER_BY_KIND, adapted). */
export const PLAY_CONFIG = {
  /** A self-marked long answer passes at 60% of its marks. */
  longPassFraction: 0.6,
  /** Default relative tolerance for numeric answers (house rules §5). */
  defaultRelTolerance: 0.01,
  /** Seconds per question on challenge levels; null means no countdown for that kind. */
  timerByKind: { mcq: 45, ar: 45, numeric: 90, order: 90, long: null, integer: 90, statements: 60, match: 90, multi: 90 } as Record<QuestionKind, number | null>,
};
