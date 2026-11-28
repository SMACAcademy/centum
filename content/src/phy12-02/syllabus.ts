import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.capacitors`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as const;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extras, with the pack items that cover them (master prompt §5.3). Levels: L01 Discover lab, L02 lesson, L03 cards,
 * L09 board form, L10 Entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Potential', exams: [...CBSE], covers: ['potential', LAB, L(1), L(2), L(3)] },
  { line: 'potential difference', exams: [...CBSE], covers: ['potential', LAB, L(1), L(2), L(3)] },
  { line: 'potential due to a point charge, a dipole and a system of charges', exams: [...CBSE], covers: ['point-potential', 'dipole-potential', 'system-potential', 'sb-point-potential', 'sb-dipole-potential', LAB, L(2), L(3)] },
  { line: 'equipotential surfaces', exams: [...CBSE], covers: ['equipotentials', 'sb-field-potential', LAB, L(1), L(2), L(3)] },
  { line: 'PE of a system of two point charges and of a dipole in an electrostatic field', exams: [...CBSE], covers: ['pe-system', 'pe-external', 'sb-dipole-energy', LAB, L(2), L(3)] },
  { line: 'conductors and insulators', exams: [...CBSE], covers: ['conductors', L(2), L(3)] },
  { line: 'free and bound charges inside a conductor', exams: [...CBSE], covers: ['conductors', 'dielectrics', L(2), L(3)] },
  { line: 'dielectrics and electric polarisation', exams: [...CBSE], covers: ['dielectrics', LAB, L(2), L(3)] },
  { line: 'capacitors and capacitance', exams: [...CBSE], covers: ['capacitance', LAB, L(1), L(2), L(3)] },
  { line: 'series and parallel combination', exams: [...CBSE], covers: ['combinations', 'sb-series', 'sb-parallel', LAB, L(1), L(2), L(3)] },
  { line: 'capacitance of a parallel plate capacitor with and without a dielectric', exams: [...CBSE], covers: ['capacitance', 'sb-parallel-plate', 'sb-dielectric-slab', LAB, L(1), L(2), L(3)] },
  { line: 'energy stored in a capacitor (no derivation, formulae only)', exams: [...CBSE], covers: ['capacitor-energy', LAB, L(1), L(2), L(3)] },
  { line: 'Energy stored in a capacitor: the derivation of U = Q²/2C and the work done by the battery (Entrance; CBSE asks the formula only)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['capacitor-energy', L(10)] },
  { line: 'A metal slab, or two dielectrics side by side, between the plates (Entrance; not in the 2026-27 text)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['capacitance', L(10)] },
  { line: 'A conducting sphere in a steady outside field, the lab’s conductor view (Entrance; beyond the 2026-27 text)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['conductors', LAB] },
];
