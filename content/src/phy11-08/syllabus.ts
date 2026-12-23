import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const BOARD_ONLY = ['cbse11'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 8), with the pack
 * items that cover them (master prompt §5.3), then the entrance numericals on the shear modulus, which CBSE keeps
 * qualitative. Levels: L01 discover, L02 lesson, L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09
 * board form, L10 entrance form, L11 mixed, L13 checkpoint.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Elasticity', exams: CBSE, covers: ['elasticity', L(2), L(3), L(4), L(9)] },
  { line: 'Stress–strain relationship', exams: CBSE, covers: ['stress', 'strain', 'stress-strain-curve', 'sb-curve', L(2), L(4), L(5), L(7), L(9)] },
  { line: 'Hooke’s law', exams: CBSE, covers: ['hookes-law', L(1), L(2), L(4), L(5), L(9)] },
  { line: 'Young’s modulus', exams: CBSE, covers: ['youngs-modulus', L(1), L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Bulk modulus', exams: CBSE, covers: ['bulk-modulus', L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Shear modulus of rigidity (qualitative idea only)', exams: CBSE, covers: ['shear-modulus', L(2), L(3), L(4), L(9)] },
  { line: 'Poisson’s ratio', exams: BOARD_ONLY, covers: ['poissons-ratio', L(2), L(3), L(7), L(11)] },
  { line: 'Elastic energy', exams: BOARD_ONLY, covers: ['elastic-energy', 'sb-energy', L(2), L(5), L(7), L(8), L(9)] },
  { line: 'Applications of elastic behaviour of materials (qualitative idea only)', exams: BOARD_ONLY, covers: ['applications', 'sb-beam', L(2), L(3), L(9), L(11)] },
  { line: 'Entrance extra: numericals on the shear modulus', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['shear-modulus', L(2), L(10)] },
];
