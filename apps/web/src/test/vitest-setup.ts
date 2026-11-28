import { configure } from '@testing-library/react';

/**
 * Testing Library waits up to 1 s by default for findBy/waitFor. Under a full parallel run, with four chapters to
 * load, screens sometimes take longer and tests failed at random (plan 2A review, Minor 3). 5 s keeps a real
 * failure quick to report while removing that noise.
 */
configure({ asyncUtilTimeout: 5000 });
