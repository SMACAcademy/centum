import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.atom`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extra, with the pack items that cover them (master prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards,
 * L08 complex, L09 board form, L10 entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Alpha-particle scattering', exams: CBSE, covers: ['alpha-scattering', 'alpha-trajectory', 'sb-closest-approach', L(2), L(3), L(9)] },
  { line: "Rutherford's model", exams: CBSE, covers: ['nuclear-model', 'rutherford-failure', L(2), L(4), L(9)] },
  { line: 'Bohr model of hydrogen', exams: CBSE, covers: ['bohr-postulates', 'debroglie-orbits', 'bohr-limitations', 'sb-debroglie-orbit', LAB, L(1), L(2), L(9)] },
  { line: 'expressions for the radius of the nth orbit and the velocity and energy of the electron in it', exams: CBSE, covers: ['bohr-orbits', 'bohr-energy', 'energy-levels', 'sb-bohr-radius', 'sb-bohr-energy', LAB, L(1), L(5), L(8), L(9)] },
  { line: 'hydrogen line spectra (qualitative only)', exams: CBSE, covers: ['line-spectra', 'energy-levels', LAB, L(1), L(2), L(3)] },
  { line: 'Hydrogen series wavelengths, series limits and hydrogen-like ions (Entrance: JEE, NEET; not in the CBSE syllabus)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['rydberg-series', L(2), L(10)] },
];
