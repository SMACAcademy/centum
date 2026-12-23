import type { ChapterEntry } from './registry';

/**
 * Chapters written but not yet examined (plan 1C Task 9). Tests and content scripts check them exactly like
 * registered chapters, but they never ship: a chapter moves to CHAPTERS after its examiner's verdict.
 */
export const STAGED: ChapterEntry[] = [{ id: 'phy11-09', subject: 'physics', classLevel: 'XI', number: 9, title: 'Mechanical Properties of Fluids', load: () => import('./phy11-09') }];
