import type { ChapterEntry } from './registry';

/**
 * Chapters written but not yet examined (plan 1C Task 9). Tests and content scripts check them exactly like
 * registered chapters, but they never ship: a chapter moves to CHAPTERS after its examiner's verdict.
 */
export const STAGED: ChapterEntry[] = [
  { id: 'phy12-04', subject: 'physics', classLevel: 'XII', number: 4, title: 'Moving Charges and Magnetism', load: () => import('./phy12-04') },
  { id: 'phy12-05', subject: 'physics', classLevel: 'XII', number: 5, title: 'Magnetism and Matter', load: () => import('./phy12-05') },
  { id: 'phy12-06', subject: 'physics', classLevel: 'XII', number: 6, title: 'Electromagnetic Induction', load: () => import('./phy12-06') },
  { id: 'phy12-07', subject: 'physics', classLevel: 'XII', number: 7, title: 'Alternating Current', load: () => import('./phy12-07') },
];
