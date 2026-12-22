import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 4), plus the entrance
 * extra, with the pack items that cover them (master prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards,
 * L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form. The lab ids are added when the
 * chapter's labs are merged.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Intuitive concept of force', exams: CBSE, covers: ['force-inertia', L(1), L(2), L(3)] },
  { line: 'Inertia', exams: CBSE, covers: ['force-inertia', L(2), L(3), L(4)] },
  { line: "Newton's first law of motion", exams: CBSE, covers: ['force-inertia', L(2), L(4), L(9)] },
  { line: 'momentum and Newton’s second law of motion', exams: CBSE, covers: ['second-law', L(2), L(5), L(9)] },
  { line: 'impulse', exams: CBSE, covers: ['impulse', L(2), L(4), L(5), L(7)] },
  { line: "Newton's third law of motion", exams: CBSE, covers: ['third-law', L(2), L(4), L(9)] },
  { line: 'Law of conservation of linear momentum and its applications', exams: CBSE, covers: ['momentum-conservation', 'sb-momentum', L(2), L(5), L(7), L(9)] },
  { line: 'Equilibrium of concurrent forces', exams: CBSE, covers: ['equilibrium', L(2), L(4), L(7), L(9)] },
  { line: 'Static and kinetic friction', exams: CBSE, covers: ['friction', L(2), L(4), L(5), L(7)] },
  { line: 'laws of friction', exams: CBSE, covers: ['friction', L(2), L(3), L(9)] },
  { line: 'rolling friction', exams: CBSE, covers: ['friction', L(2), L(3), L(4)] },
  { line: 'lubrication', exams: CBSE, covers: ['friction', L(2), L(3)] },
  { line: 'Dynamics of uniform circular motion: Centripetal force', exams: CBSE, covers: ['circular-dynamics', L(2), L(4), L(5), L(7)] },
  { line: 'examples of circular motion (vehicle on a level circular road, vehicle on a banked road)', exams: CBSE, covers: ['circular-dynamics', 'banked-road', 'sb-level-road', 'sb-banked', L(2), L(7), L(8), L(9)] },
  { line: 'Applying the laws (reprint 4.11, not a separate CBSE line): free-body diagrams, connected bodies and apparent weight', exams: CBSE, covers: ['common-forces', 'connected-bodies', L(2), L(5), L(7), L(8)] },
  { line: 'Pseudo forces in accelerating frames (Entrance: JEE Advanced; not in the CBSE syllabus)', exams: ['jee-adv'], covers: ['pseudo-force', L(2), L(10)] },
];
