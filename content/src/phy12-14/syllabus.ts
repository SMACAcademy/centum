import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.semiconductor`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extra, with the pack items that cover them (master prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards,
 * L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Energy bands in conductors, semiconductors and insulators (qualitative only)', exams: CBSE, covers: ['classification', 'energy-bands', LAB, L(1), L(2), L(3), L(9)] },
  { line: 'intrinsic and extrinsic (p and n type) semiconductors', exams: CBSE, covers: ['intrinsic', 'extrinsic', LAB, L(1), L(2), L(4), L(9)] },
  { line: 'p-n junction', exams: CBSE, covers: ['pn-junction', LAB, L(1), L(2), L(9)] },
  { line: 'diode I-V characteristics in forward and reverse bias', exams: CBSE, covers: ['diode-bias', 'diode-iv', 'diode-circuits', LAB, L(1), L(2), L(5), L(7), L(8)] },
  { line: 'diode as a rectifier', exams: CBSE, covers: ['half-wave', 'full-wave', 'filter', 'sb-half-wave', 'sb-full-wave', LAB, L(1), L(2), L(5), L(7), L(8), L(9)] },
  { line: 'Average output of a rectifier, and the centre-tap rectifier’s peak inverse voltage (Entrance: JEE; not in the CBSE syllabus)', exams: ['jee-main', 'jee-adv'], covers: ['rectifier-values', L(2), L(10)] },
];
