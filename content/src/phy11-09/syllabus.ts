import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const NO_ADVANCED = ['cbse11', 'jee-main', 'neet'] as SyllabusLine['exams'];
const ENTRANCE = ['jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 9), with the pack
 * items that cover them (master prompt §5.3), then what only the entrance papers set. Levels: L01 discover, L02 lesson,
 * L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form, L11 mixed, L13
 * checkpoint.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Pressure due to a fluid column', exams: CBSE, covers: ['fluid-pressure', 'sb-depth', L(1), L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Pascal’s law and its applications (hydraulic lift and hydraulic brakes)', exams: CBSE, covers: ['pascals-law', L(2), L(5), L(7), L(9), L(11)] },
  { line: 'Effect of gravity on fluid pressure', exams: CBSE, covers: ['fluid-pressure', 'sb-depth', L(1), L(2), L(7), L(9)] },
  { line: 'Viscosity', exams: CBSE, covers: ['viscosity', L(2), L(4), L(5)] },
  { line: 'Stokes’ law, terminal velocity', exams: CBSE, covers: ['stokes-law', 'sb-terminal', L(2), L(4), L(7), L(8), L(9)] },
  { line: 'Streamline and turbulent flow', exams: CBSE, covers: ['continuity', 'critical-velocity', L(2), L(4), L(5), L(7), L(9)] },
  { line: 'Critical velocity', exams: NO_ADVANCED, covers: ['critical-velocity', L(2), L(4), L(5), L(7), L(9)] },
  { line: 'Bernoulli’s theorem and its simple applications (Torricelli’s law and dynamic lift)', exams: CBSE, covers: ['bernoulli', 'bernoulli-uses', 'sb-bernoulli', 'sb-efflux', L(2), L(7), L(8), L(9), L(11)] },
  { line: 'Surface energy and surface tension', exams: CBSE, covers: ['surface-tension', L(2), L(4), L(5), L(7), L(9)] },
  { line: 'Angle of contact', exams: CBSE, covers: ['capillary-rise', L(2), L(3), L(11)] },
  { line: 'Excess of pressure across a curved surface', exams: CBSE, covers: ['drops-bubbles', 'sb-excess', L(2), L(5), L(8), L(9)] },
  { line: 'Application of surface tension ideas to drops, bubbles and capillary rise', exams: CBSE, covers: ['drops-bubbles', 'capillary-rise', 'sb-capillary', L(2), L(4), L(7), L(8), L(9)] },
  { line: 'Entrance extra: range of a jet, Venturi tube, a block on an oil film, drops that divide, unequal capillaries', exams: ENTRANCE, covers: ['bernoulli-uses', 'viscosity', 'surface-tension', 'capillary-rise', L(2), L(10)] },
  { line: 'Entrance extra: buoyancy', exams: ['jee-adv'], covers: ['buoyancy', L(2), L(10)] },
];
