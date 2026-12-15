import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.photoelectric`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extra, with the pack items that cover them (master prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards,
 * L09 board form, L10 entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Dual nature of radiation', exams: CBSE, covers: ['photon', 'matter-waves', L(2), L(3)] },
  { line: 'photoelectric effect', exams: CBSE, covers: ['electron-emission', 'photocurrent', LAB, L(1), L(2)] },
  { line: "Hertz's and Lenard's observations", exams: CBSE, covers: ['photoelectric-observations', L(2), L(4)] },
  { line: "Einstein's equation and the particle nature of light", exams: CBSE, covers: ['einstein-equation', 'stopping-line', 'photon', 'wave-theory-failure', 'sb-stopping-line', LAB, L(1), L(9)] },
  { line: 'experimental study of the photoelectric effect', exams: CBSE, covers: ['photocurrent', 'frequency-effect', 'stopping-line', LAB, L(1), L(2)] },
  { line: 'matter waves', exams: CBSE, covers: ['matter-waves', L(2), L(5)] },
  { line: 'de Broglie relation', exams: CBSE, covers: ['matter-waves', 'debroglie-energy', 'sb-debroglie-voltage', L(2), L(9)] },
  { line: 'Force of a light beam from photon momentum (Entrance: JEE; not in the CBSE syllabus)', exams: ['jee-main', 'jee-adv'], covers: ['radiation-pressure', L(2), L(10)] },
];
