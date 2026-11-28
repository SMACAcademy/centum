import { PACK_RULES } from '@centum/content-schema';

/** The relaxed pack rules the demo chapter is checked against. Kept apart from the fixture chapters, which test-mode screens load. */
export const FIXTURE_RULES = { ...PACK_RULES, minConcepts: 2, minCards: 3 };
