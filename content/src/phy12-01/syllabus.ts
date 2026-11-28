import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.fields`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as const;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the NCERT-only
 * section and the entrance extras, with the pack items that cover them (master prompt §5.3). Levels: L01 Discover
 * lab, L02 lesson, L03 cards, L10 Entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Electric charges', exams: [...CBSE], covers: ['charge', L(2), L(3)] },
  { line: 'conservation of charge', exams: [...CBSE], covers: ['charge', L(2), L(3)] },
  { line: "Coulomb's law", exams: [...CBSE], covers: ['coulomb', LAB, L(1), L(2), L(3)] },
  { line: 'forces between multiple charges', exams: [...CBSE], covers: ['superposition', LAB, L(1), L(2), L(3)] },
  { line: 'superposition principle', exams: [...CBSE], covers: ['superposition', 'field', LAB, L(1), L(2), L(3)] },
  { line: 'continuous charge distribution', exams: [...CBSE], covers: ['continuous', L(2), L(3)] },
  { line: 'electric field', exams: [...CBSE], covers: ['field', LAB, L(1), L(2), L(3)] },
  { line: 'field of a point charge', exams: [...CBSE], covers: ['field', LAB, L(1), L(2), L(3)] },
  { line: 'field lines', exams: [...CBSE], covers: ['field', LAB, L(2), L(3)] },
  { line: 'electric dipole', exams: [...CBSE], covers: ['dipole', LAB, L(1), L(2), L(3)] },
  { line: 'field due to a dipole', exams: [...CBSE], covers: ['dipole', 'sb-dipole-axial', 'sb-dipole-equatorial', LAB, L(1), L(2), L(3)] },
  { line: 'torque on a dipole in a uniform field', exams: [...CBSE], covers: ['dipole-torque', 'sb-dipole-torque', LAB, L(1), L(2), L(3)] },
  { line: 'electric flux', exams: [...CBSE], covers: ['flux', LAB, L(1), L(2), L(3)] },
  {
    line: "statement of Gauss's theorem and its applications to an infinitely long straight wire, a uniformly charged infinite plane sheet and a uniformly charged thin spherical shell (field inside and outside)",
    exams: [...CBSE],
    covers: ['gauss-law', 'gauss-applications', 'sb-gauss-line', 'sb-gauss-sheet', 'sb-gauss-shell', LAB, L(1), L(2), L(3)],
  },
  { line: 'Additivity and quantisation of charge (NCERT only: in the 2026-27 text, not named in the CBSE syllabus)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['quantisation', L(2), L(10)] },
  { line: 'Field of a ring on its axis, and a charge fired across a uniform field (Entrance; no section in the 2026-27 text)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['beyond', L(10)] },
];
