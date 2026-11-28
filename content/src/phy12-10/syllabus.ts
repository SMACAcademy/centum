import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.ydse`;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extras, with the pack items that cover them (master prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards,
 * L09 board form, L10 entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: "Wavefront and Huygens' principle", exams: ['cbse12', 'jee-main', 'neet'], covers: ['wavefront', L(2), L(3)] },
  { line: 'reflection and refraction of a plane wave at a plane surface using wavefronts', exams: ['cbse12', 'jee-main', 'neet'], covers: ['huygens-refraction', 'huygens-reflection', LAB, L(1), L(2)] },
  { line: "proof of the laws of reflection and refraction by Huygens' principle", exams: ['cbse12', 'jee-main', 'neet'], covers: ['huygens-refraction', 'huygens-reflection', 'sb-huygens-refraction', 'sb-huygens-reflection', L(9)] },
  { line: 'interference', exams: ['cbse12', 'jee-main', 'neet'], covers: ['superposition', LAB, L(1), L(2), L(3)] },
  { line: 'YDSE and fringe width (no derivation, final expression only)', exams: ['cbse12', 'jee-main', 'neet'], covers: ['ydse', 'fringe-pattern', 'sb-ydse', LAB, L(1), L(2)] },
  { line: 'coherent sources and sustained interference', exams: ['cbse12', 'jee-main', 'neet'], covers: ['coherence', LAB, L(1), L(2)] },
  { line: 'diffraction at a single slit', exams: ['cbse12', 'jee-main', 'neet'], covers: ['single-slit', LAB, L(1), L(2)] },
  { line: 'width of central maximum (qualitative only)', exams: ['cbse12', 'jee-main', 'neet'], covers: ['central-maximum', LAB, L(1), L(2)] },
  { line: 'Polarisation and Malus’s law (Entrance; NCERT 10.7, not in the CBSE theory syllabus)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['polarisation', L(2), L(10)] },
  { line: 'Brewster’s law (Entrance: JEE Main, NEET; not in the 2026-27 reprint)', exams: ['jee-main', 'neet'], covers: ['brewster', L(2), L(10)] },
];
