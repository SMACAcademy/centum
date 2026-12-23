import { configure } from '@testing-library/react';

/**
 * Testing Library waits up to 1 s by default for findBy/waitFor. Under a full parallel run, with four chapters to
 * load, screens sometimes take longer and tests failed at random (plan 2A review, Minor 3). The limit only has to catch
 * a screen that never comes, and stays under the 20 s a test may take (vitest.config.ts).
 */
configure({ asyncUtilTimeout: 15_000 });
