import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 3), plus the entrance
 * extra, with the pack items that cover them (master prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards,
 * L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form. The lab ids are added when the
 * chapter's labs are merged.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Scalars and vectors', exams: CBSE, covers: ['scalars-vectors', L(2), L(3), L(4)] },
  { line: 'position and displacement vectors', exams: CBSE, covers: ['scalars-vectors', L(2), L(4)] },
  { line: 'general vectors and notation', exams: CBSE, covers: ['scalars-vectors', 'resolution', L(2), L(3)] },
  { line: 'equality of vectors', exams: CBSE, covers: ['scalars-vectors', L(2), L(4)] },
  { line: 'multiplication by a real number', exams: CBSE, covers: ['vector-algebra', L(2), L(3)] },
  { line: 'addition and subtraction', exams: CBSE, covers: ['vector-algebra', 'analytical-addition', 'sb-resultant', L(2), L(5), L(7), L(9)] },
  { line: 'unit vector', exams: CBSE, covers: ['resolution', L(2), L(3)] },
  { line: 'resolution in a plane', exams: CBSE, covers: ['resolution', L(2), L(5)] },
  { line: 'rectangular components', exams: CBSE, covers: ['resolution', L(2), L(5)] },
  { line: 'scalar and vector product of vectors', exams: CBSE, covers: ['scalar-product', 'vector-product', L(2), L(3), L(5), L(7)] },
  { line: 'motion in a plane', exams: CBSE, covers: ['plane-kinematics', L(2), L(7)] },
  { line: 'uniform velocity and uniform acceleration cases', exams: CBSE, covers: ['constant-acceleration', L(2), L(7), L(8)] },
  { line: 'projectile motion', exams: CBSE, covers: ['projectile', 'projectile-range', 'sb-trajectory', 'sb-range', L(1), L(2), L(5), L(7), L(8), L(9)] },
  { line: 'uniform circular motion', exams: CBSE, covers: ['circular-motion', 'sb-centripetal', L(2), L(5), L(7), L(9)] },
  { line: 'Relative velocity in two dimensions (Entrance: JEE Main, JEE Advanced, NEET; not in the CBSE syllabus)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['relative-velocity', L(2), L(10)] },
];
