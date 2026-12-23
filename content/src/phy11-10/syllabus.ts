import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const ENTRANCE = ['jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 10), with the pack
 * items that cover them (master prompt §5.3), then what the reprint or the entrance papers add. Levels: L01 discover, L02
 * lesson, L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form, L11 mixed.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Heat, temperature', exams: ['cbse11', 'jee-main', 'neet'], covers: ['temperature', L(2), L(3), L(4), L(5), L(7)] },
  { line: 'Thermal expansion of solids', exams: CBSE, covers: ['solid-expansion', 'thermal-stress', 'sb-gamma', 'sb-stress', L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Thermal expansion of liquids', exams: CBSE, covers: ['liquid-expansion', L(2), L(7), L(8)] },
  { line: 'Thermal expansion of gases', exams: CBSE, covers: ['gas-temperature', 'sb-gas', L(2), L(5), L(7), L(9)] },
  { line: 'Anomalous expansion of water', exams: CBSE, covers: ['liquid-expansion', L(2), L(3), L(9), L(11)] },
  { line: 'Specific heat capacity', exams: CBSE, covers: ['specific-heat', L(2), L(4), L(5), L(7), L(9)] },
  { line: 'Cp, Cv', exams: CBSE, covers: ['specific-heat', L(2), L(3), L(7), L(9)] },
  { line: 'Calorimetry', exams: CBSE, covers: ['calorimetry', L(2), L(5), L(7), L(8), L(9)] },
  { line: 'Change of state, latent heat capacity', exams: CBSE, covers: ['latent-heat', L(1), L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Heat transfer: conduction, convection and radiation', exams: CBSE, covers: ['conduction', 'convection', 'radiation', 'sb-junction', L(2), L(4), L(7), L(9), L(11)] },
  { line: 'Thermal conductivity', exams: CBSE, covers: ['conduction', 'sb-junction', L(2), L(5), L(7), L(8), L(9)] },
  { line: 'Qualitative ideas of blackbody radiation, Wien’s displacement law, Stefan’s law', exams: ['cbse11', 'jee-adv'], covers: ['radiation', L(2), L(3), L(4), L(9)] },
  { line: 'In the reprint, not in the CBSE theory line: ideal-gas equation and absolute temperature', exams: CBSE, covers: ['gas-temperature', L(2), L(5), L(7)] },
  { line: 'In the reprint, not in the CBSE theory line: Newton’s law of cooling (its cooling curve is in the practicals)', exams: ['cbse11', 'jee-adv'], covers: ['newton-cooling', L(2), L(10), L(11)] },
  { line: 'Entrance extra: rods with a constant difference, pendulum clocks, a constant empty space, equivalent conductivity, growth of ice', exams: ENTRANCE, covers: ['solid-expansion', 'liquid-expansion', 'conduction', L(2), L(10)] },
  { line: 'Entrance extra: numericals on Wien’s, Stefan’s and Kirchhoff’s laws and on Newton’s law of cooling', exams: ['jee-adv'], covers: ['radiation', 'newton-cooling', L(2), L(10)] },
];
