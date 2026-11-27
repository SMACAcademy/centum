import { PACK_RULES } from '@centum/content-schema';
import type { ChapterEntry } from '../registry';

/**
 * Test-only chapters. Only test-mode code imports this module (NEXT_PUBLIC_TEST_MODE === '1'), so production builds
 * never contain it; scripts/check-no-test-code.mjs fails the release if the marker "centum-fixture" leaks.
 */
export const FIXTURE_RULES = { ...PACK_RULES, minConcepts: 2, minCards: 3 };

export const FIXTURE_CHAPTERS: ChapterEntry[] = [
  {
    id: 'phy12-99',
    subject: 'physics',
    classLevel: 'XII',
    number: 99,
    title: 'Demo chapter (test only)',
    load: async () => {
      const [{ pack }, { templates }] = await Promise.all([import('./demo/pack'), import('./demo/templates')]);
      return { pack, templates };
    },
  },
];
