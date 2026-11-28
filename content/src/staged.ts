import type { ChapterEntry } from './registry';

/**
 * Chapters written but not yet examined (plan 1C Task 9). Tests and content scripts check them exactly like
 * registered chapters, but they never ship: a chapter moves to CHAPTERS after its examiner's verdict.
 */
export const STAGED: ChapterEntry[] = [
  { id: 'phy12-01', subject: 'physics', classLevel: 'XII', number: 1, title: 'Electric Charges and Fields', load: () => import('./phy12-01') },
  { id: 'phy12-02', subject: 'physics', classLevel: 'XII', number: 2, title: 'Electrostatic Potential and Capacitance', load: () => import('./phy12-02') },
];
