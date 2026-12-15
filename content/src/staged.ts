import type { ChapterEntry } from './registry';

/**
 * Chapters written but not yet examined (plan 1C Task 9). Tests and content scripts check them exactly like
 * registered chapters, but they never ship: a chapter moves to CHAPTERS after its examiner's verdict.
 */
export const STAGED: ChapterEntry[] = [
  { id: 'phy12-11', subject: 'physics', classLevel: 'XII', number: 11, title: 'Dual Nature of Radiation and Matter', load: () => import('./phy12-11') },
  { id: 'phy12-12', subject: 'physics', classLevel: 'XII', number: 12, title: 'Atoms', load: () => import('./phy12-12') },
  { id: 'phy12-13', subject: 'physics', classLevel: 'XII', number: 13, title: 'Nuclei', load: () => import('./phy12-13') },
  { id: 'phy12-14', subject: 'physics', classLevel: 'XII', number: 14, title: 'Semiconductor Electronics: Materials, Devices and Simple Circuits', load: () => import('./phy12-14') },
];
