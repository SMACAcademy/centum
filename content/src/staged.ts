import type { ChapterEntry } from './registry';

/**
 * Chapters written but not yet examined (plan 1C Task 9). Tests and content scripts check them exactly like
 * registered chapters, but they never ship: a chapter moves to CHAPTERS after its examiner's verdict.
 */
export const STAGED: ChapterEntry[] = [
  { id: 'phy12-08', subject: 'physics', classLevel: 'XII', number: 8, title: 'Electromagnetic Waves', load: () => import('./phy12-08') },
  { id: 'phy12-09', subject: 'physics', classLevel: 'XII', number: 9, title: 'Ray Optics and Optical Instruments', load: () => import('./phy12-09') },
  { id: 'phy12-10', subject: 'physics', classLevel: 'XII', number: 10, title: 'Wave Optics', load: () => import('./phy12-10') },
];
