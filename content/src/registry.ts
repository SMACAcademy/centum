import type { ChapterPack, ClassLevel, SubjectId } from '@centum/content-schema';
import type { Template } from '@centum/generators';

/** A chapter the app can show. `load` is a dynamic import, so each chapter is its own lazily loaded chunk. */
export interface ChapterEntry {
  id: string;
  subject: SubjectId;
  classLevel: ClassLevel;
  number: number;
  title: string;
  load(): Promise<{ pack: ChapterPack; templates: Template[] }>;
}

/**
 * Chapters that ship to students. A chapter is added here only after its independent examiner has signed it off
 * (master prompt §2.3, §10). XII-3 was examined in Phase 1C: "sound after corrections" (docs/plans/rulings-1.md).
 * XII-4 to XII-10 were examined in Phases 2A and 2B: each "sound after corrections" (docs/plans/rulings-2-<id>.md).
 * XI-3, the first Class 11 chapter, was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-3.md).
 * XI-2 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-2.md).
 * XI-4 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-4.md).
 * XI-5 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-5.md).
 * XI-6 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-6.md).
 * XI-7 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-7.md).
 * XI-8 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-8.md).
 * XI-9 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-9.md).
 * XI-10 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-10.md).
 * XI-11 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-11.md).
 * XI-12 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-12.md).
 * XI-13 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-13.md).
 * XI-14 was examined once on 23 Dec 2026: READY (docs/plans/rulings-xi-14.md).
 */
export const CHAPTERS: ChapterEntry[] = [
  { id: 'phy11-02', subject: 'physics', classLevel: 'XI', number: 2, title: 'Motion in a Straight Line', load: () => import('./phy11-02') },
  { id: 'phy11-03', subject: 'physics', classLevel: 'XI', number: 3, title: 'Motion in a Plane', load: () => import('./phy11-03') },
  { id: 'phy11-04', subject: 'physics', classLevel: 'XI', number: 4, title: 'Laws of Motion', load: () => import('./phy11-04') },
  { id: 'phy11-05', subject: 'physics', classLevel: 'XI', number: 5, title: 'Work, Energy and Power', load: () => import('./phy11-05') },
  { id: 'phy11-06', subject: 'physics', classLevel: 'XI', number: 6, title: 'Systems of Particles and Rotational Motion', load: () => import('./phy11-06') },
  { id: 'phy11-07', subject: 'physics', classLevel: 'XI', number: 7, title: 'Gravitation', load: () => import('./phy11-07') },
  { id: 'phy11-08', subject: 'physics', classLevel: 'XI', number: 8, title: 'Mechanical Properties of Solids', load: () => import('./phy11-08') },
  { id: 'phy11-09', subject: 'physics', classLevel: 'XI', number: 9, title: 'Mechanical Properties of Fluids', load: () => import('./phy11-09') },
  { id: 'phy11-10', subject: 'physics', classLevel: 'XI', number: 10, title: 'Thermal Properties of Matter', load: () => import('./phy11-10') },
  { id: 'phy11-11', subject: 'physics', classLevel: 'XI', number: 11, title: 'Thermodynamics', load: () => import('./phy11-11') },
  { id: 'phy11-12', subject: 'physics', classLevel: 'XI', number: 12, title: 'Kinetic Theory', load: () => import('./phy11-12') },
  { id: 'phy11-13', subject: 'physics', classLevel: 'XI', number: 13, title: 'Oscillations', load: () => import('./phy11-13') },
  { id: 'phy11-14', subject: 'physics', classLevel: 'XI', number: 14, title: 'Waves', load: () => import('./phy11-14') },
  { id: 'phy12-01', subject: 'physics', classLevel: 'XII', number: 1, title: 'Electric Charges and Fields', load: () => import('./phy12-01') },
  { id: 'phy12-02', subject: 'physics', classLevel: 'XII', number: 2, title: 'Electrostatic Potential and Capacitance', load: () => import('./phy12-02') },
  { id: 'phy12-03', subject: 'physics', classLevel: 'XII', number: 3, title: 'Current Electricity', load: () => import('./phy12-03') },
  { id: 'phy12-04', subject: 'physics', classLevel: 'XII', number: 4, title: 'Moving Charges and Magnetism', load: () => import('./phy12-04') },
  { id: 'phy12-05', subject: 'physics', classLevel: 'XII', number: 5, title: 'Magnetism and Matter', load: () => import('./phy12-05') },
  { id: 'phy12-06', subject: 'physics', classLevel: 'XII', number: 6, title: 'Electromagnetic Induction', load: () => import('./phy12-06') },
  { id: 'phy12-07', subject: 'physics', classLevel: 'XII', number: 7, title: 'Alternating Current', load: () => import('./phy12-07') },
  { id: 'phy12-08', subject: 'physics', classLevel: 'XII', number: 8, title: 'Electromagnetic Waves', load: () => import('./phy12-08') },
  { id: 'phy12-09', subject: 'physics', classLevel: 'XII', number: 9, title: 'Ray Optics and Optical Instruments', load: () => import('./phy12-09') },
  { id: 'phy12-10', subject: 'physics', classLevel: 'XII', number: 10, title: 'Wave Optics', load: () => import('./phy12-10') },
  { id: 'phy12-11', subject: 'physics', classLevel: 'XII', number: 11, title: 'Dual Nature of Radiation and Matter', load: () => import('./phy12-11') },
  { id: 'phy12-12', subject: 'physics', classLevel: 'XII', number: 12, title: 'Atoms', load: () => import('./phy12-12') },
  { id: 'phy12-13', subject: 'physics', classLevel: 'XII', number: 13, title: 'Nuclei', load: () => import('./phy12-13') },
  { id: 'phy12-14', subject: 'physics', classLevel: 'XII', number: 14, title: 'Semiconductor Electronics: Materials, Devices and Simple Circuits', load: () => import('./phy12-14') },
];
