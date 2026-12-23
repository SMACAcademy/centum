import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const NO_ADVANCED = ['cbse11', 'jee-main', 'neet'] as SyllabusLine['exams'];
const ENTRANCE = ['jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const ADVANCED = ['jee-adv'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 13), with the pack
 * items that cover them (master prompt §5.3), then what JEE Advanced adds and what stands in no line. Levels: L01 discover,
 * L02 lesson, L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form, L11 mixed.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Periodic motion: period, frequency, displacement as a function of time, periodic functions', exams: NO_ADVANCED, covers: ['periodic-motion', L(1), L(2), L(3), L(4), L(5), L(7), L(9)] },
  { line: 'Simple harmonic motion and its equation', exams: CBSE, covers: ['shm-equation', 'shm-velocity-acceleration', 'shm-force-law', L(1), L(2), L(3), L(4), L(5), L(7), L(8), L(9), L(11)] },
  { line: 'Phase', exams: CBSE, covers: ['phase', L(2), L(3), L(5), L(7), L(11)] },
  { line: 'SHM and uniform circular motion', exams: CBSE, covers: ['shm-circle', L(2), L(3), L(4), L(5), L(8), L(9)] },
  { line: 'Oscillations of a loaded spring: restoring force and force constant', exams: CBSE, covers: ['shm-force-law', 'spring-oscillator', 'spring-combinations', L(1), L(2), L(3), L(4), L(5), L(7), L(8), L(9), L(11)] },
  { line: 'Energy in SHM: kinetic and potential energies', exams: CBSE, covers: ['shm-energy', 'sb-shm-energy', L(2), L(3), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Simple pendulum: derivation of the expression for its time period', exams: CBSE, covers: ['simple-pendulum', 'sb-pendulum-period', L(2), L(3), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'JEE Advanced: damped and forced oscillation (in one dimension), resonance', exams: ADVANCED, covers: ['damped-forced', L(2), L(3), L(10)] },
  { line: 'JEE Advanced: angular simple harmonic motion', exams: ADVANCED, covers: ['angular-shm', L(2), L(3), L(10)] },
  { line: 'Extra, named in no syllabus line: springs in series and a piece of a spring (entrance items)', exams: ENTRANCE, covers: ['spring-combinations', L(2), L(3), L(10)] },
];
