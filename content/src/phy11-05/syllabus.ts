import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 5), with the pack
 * items that cover them (master prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards, L04 recognition, L05 easy,
 * L07 medium, L08 complex, L09 board form, L10 entrance form. The scalar product is a CBSE line of Chapter 3; it is
 * used here for work and listed as a note. The lab ids are added when the chapter's labs are merged.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Work done by a constant force (with the scalar product, taught in XI-3)', exams: CBSE, covers: ['work-constant', L(1), L(2), L(4), L(5), L(7)] },
  { line: 'Work done by a variable force', exams: CBSE, covers: ['variable-force', L(2), L(7), L(9), L(10)] },
  { line: 'Kinetic energy', exams: CBSE, covers: ['kinetic-energy', L(2), L(3), L(4), L(5), L(7)] },
  { line: 'Work-energy theorem', exams: CBSE, covers: ['work-energy-theorem', 'sb-we-theorem', L(2), L(5), L(7), L(8), L(9)] },
  { line: 'Power', exams: CBSE, covers: ['power', L(2), L(4), L(5), L(8)] },
  { line: 'Notion of potential energy', exams: CBSE, covers: ['potential-energy', L(2), L(4), L(5), L(7), L(9)] },
  { line: 'Potential energy of a spring', exams: CBSE, covers: ['spring', 'sb-spring', L(2), L(5), L(7), L(9), L(10)] },
  { line: 'Conservative forces: non-conservative forces', exams: CBSE, covers: ['potential-energy', L(2), L(3), L(4), L(9)] },
  { line: 'Conservation of mechanical energy (reprint 5.8; not a separate CBSE line, it is taught under the potential-energy lines; JEE and NEET name it)', exams: CBSE, covers: ['energy-conservation', L(1), L(2), L(5), L(7), L(9)] },
  { line: 'Motion in a vertical circle', exams: CBSE, covers: ['vertical-circle', 'sb-vertical-circle', L(2), L(4), L(7), L(8), L(9), L(10)] },
  { line: 'Elastic and inelastic collisions in one dimension', exams: CBSE, covers: ['collisions-elastic', 'collisions-inelastic', 'sb-elastic', L(2), L(4), L(7), L(9)] },
  { line: 'Elastic and inelastic collisions in two dimensions', exams: CBSE, covers: ['collisions-2d', L(2), L(8), L(11)] },
];
