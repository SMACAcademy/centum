import type { ChapterEntry } from './registry';

/**
 * Chapters written but not yet examined (plan 1C Task 9). Tests and content scripts check them exactly like
 * registered chapters, but they never ship: a chapter moves to CHAPTERS after its examiner's verdict.
 */
export const STAGED: ChapterEntry[] = [{ id: 'phy11-02', subject: 'physics', classLevel: 'XI', number: 2, title: 'Motion in a Straight Line', load: () => import('./phy11-02') }];
