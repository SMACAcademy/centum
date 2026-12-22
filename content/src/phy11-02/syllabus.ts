import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 2), plus the entrance
 * extra, with the pack items that cover them (master prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards,
 * L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form. The lab ids are added when the
 * chapter's labs are merged.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Frame of reference', exams: CBSE, covers: ['frame-position', L(2), L(3), L(4)] },
  { line: 'motion in a straight line', exams: CBSE, covers: ['frame-position', 'average-velocity', L(1), L(2), L(5)] },
  { line: 'elementary concepts of differentiation and integration for describing motion', exams: CBSE, covers: ['instantaneous-velocity', 'calculus-motion', 'sb-calculus', L(2), L(7), L(8), L(9)] },
  { line: 'uniform and non-uniform motion', exams: CBSE, covers: ['average-velocity', 'x-t-graphs', L(2), L(4)] },
  { line: 'average speed', exams: CBSE, covers: ['average-velocity', L(2), L(5), L(7)] },
  { line: 'average velocity', exams: CBSE, covers: ['average-velocity', L(2), L(5)] },
  { line: 'instantaneous velocity', exams: CBSE, covers: ['instantaneous-velocity', L(2), L(7)] },
  { line: 'uniformly accelerated motion', exams: CBSE, covers: ['acceleration', 'kinematic-equations', 'free-fall', 'stopping-distance', L(2), L(5), L(7), L(8)] },
  { line: 'v-t and x-t graphs', exams: CBSE, covers: ['x-t-graphs', 'v-t-graphs', L(2), L(4), L(5), L(7)] },
  { line: 'relations for uniformly accelerated motion (graphical and calculus treatment)', exams: CBSE, covers: ['kinematic-equations', 'calculus-motion', 'sb-graphical', 'sb-calculus', L(2), L(5), L(7), L(8), L(9)] },
  { line: 'Relative velocity in one dimension (Entrance: JEE Main, JEE Advanced, NEET; not in the CBSE syllabus)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['relative-velocity-1d', L(2), L(10)] },
];
