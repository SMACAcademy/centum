import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 7), with the pack
 * items that cover them (master prompt §5.3), then the Entrance extra of content-plan §3.1 row 7. The shells and the
 * measurement of G (reprint 7.4 and 7.5) are not lines of their own; they serve the law and the acceleration due to
 * gravity. Levels: L01 discover, L02 lesson, L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09 board
 * form, L10 entrance form, L13 checkpoint.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Kepler’s laws of planetary motion', exams: CBSE, covers: ['kepler', 'sb-areas', L(1), L(2), L(4), L(5), L(7), L(9)] },
  { line: 'Universal law of gravitation', exams: CBSE, covers: ['universal-law', 'shell-results', 'gravitational-constant', L(2), L(4), L(5), L(7), L(9), L(11)] },
  { line: 'Acceleration due to gravity and its variation with altitude and depth', exams: CBSE, covers: ['g-surface', 'g-height', 'g-depth', 'sb-g-depth', L(2), L(5), L(7), L(9), L(10), L(11)] },
  { line: 'Gravitational potential energy and gravitational potential', exams: CBSE, covers: ['gravitational-pe', 'potential-field', 'sb-pe', L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Escape speed', exams: CBSE, covers: ['escape-speed', 'sb-escape', L(2), L(4), L(5), L(7), L(8), L(9), L(10)] },
  { line: 'Orbital velocity of a satellite', exams: CBSE, covers: ['satellites', 'sb-orbit', L(1), L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Energy of an orbiting satellite', exams: CBSE, covers: ['satellite-energy', L(2), L(5), L(7), L(8)] },
  { line: 'Entrance extra: geostationary orbits', exams: ['jee-adv'], covers: ['satellites', L(2), L(3), L(10)] },
];
