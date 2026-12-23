import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const NO_ADVANCED = ['cbse11', 'jee-main', 'neet'] as SyllabusLine['exams'];
const ENTRANCE = ['jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 11), with the pack
 * items that cover them (master prompt §5.3), then what the reprint or the entrance papers add. Levels: L01 discover, L02
 * lesson, L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form, L11 mixed.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Thermal equilibrium and definition of temperature', exams: NO_ADVANCED, covers: ['thermal-equilibrium', L(2), L(3), L(4), L(5), L(7)] },
  { line: 'Zeroth law of thermodynamics', exams: NO_ADVANCED, covers: ['thermal-equilibrium', L(2), L(3), L(4), L(9)] },
  { line: 'Heat, work and internal energy', exams: CBSE, covers: ['internal-energy', 'work-pv', L(2), L(4), L(5), L(7), L(8)] },
  { line: 'First law of thermodynamics', exams: CBSE, covers: ['first-law', L(2), L(3), L(5), L(7), L(8), L(9)] },
  { line: 'Second law of thermodynamics', exams: CBSE, covers: ['second-law', L(2), L(3), L(7), L(9), L(11)] },
  { line: 'Thermodynamic state variables and equation of state', exams: CBSE, covers: ['internal-energy', L(2), L(3), L(7), L(11)] },
  { line: 'Change of state: isothermal process', exams: CBSE, covers: ['isothermal', 'sb-isothermal', L(1), L(2), L(4), L(5), L(7), L(9)] },
  { line: 'Change of state: adiabatic process', exams: CBSE, covers: ['adiabatic', 'sb-adiabatic', L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Change of state: reversible and irreversible processes', exams: CBSE, covers: ['reversible', L(2), L(3), L(4), L(7), L(9), L(11)] },
  { line: 'Change of state: cyclic processes', exams: CBSE, covers: ['cyclic', L(2), L(5), L(7), L(8), L(9), L(11)] },
  { line: 'In the reprint, not in this chapter’s CBSE theory line: Cₚ − Cᵥ = R (CBSE names “Cp, Cv” one chapter earlier)', exams: CBSE, covers: ['isobaric-isochoric', 'sb-cp-cv', L(2), L(3), L(4), L(5), L(9)] },
  { line: 'In the reprint, not in the CBSE theory line: numericals on isochoric and isobaric processes', exams: ENTRANCE, covers: ['isobaric-isochoric', L(2), L(10)] },
  { line: 'JEE Advanced: isothermal and adiabatic bulk modulus of a gas', exams: ['jee-adv'], covers: ['adiabatic', L(2), L(10)] },
  { line: 'In the reprint, not in the CBSE theory line: heat engines, refrigerators, the Carnot engine and its efficiency', exams: ['jee-adv'], covers: ['heat-engine', 'carnot', L(2), L(3), L(10)] },
];
