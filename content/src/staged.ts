import type { ChapterEntry } from './registry';

/**
 * Chapters written but not yet examined (plan 1C Task 9). Tests and content scripts check them exactly like
 * registered chapters, but they never ship: a chapter moves to CHAPTERS after its examiner's verdict.
 */
export const STAGED: ChapterEntry[] = [
  { id: 'phy11-06', subject: 'physics', classLevel: 'XI', number: 6, title: 'Systems of Particles and Rotational Motion', load: () => import('./phy11-06') },
];
