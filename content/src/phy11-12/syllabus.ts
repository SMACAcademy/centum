import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const NO_ADVANCED = ['cbse11', 'jee-main', 'neet'] as SyllabusLine['exams'];
const ENTRANCE = ['jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 12), with the pack
 * items that cover them (master prompt §5.3), then what the entrance papers add and what stands in the reprint only. Levels:
 * L01 discover, L02 lesson, L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form,
 * L11 mixed.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Equation of state of a perfect gas', exams: CBSE, covers: ['gas-laws', 'ideal-gas-equation', L(1), L(2), L(3), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Work done in compressing a gas (taught and practised in Thermodynamics, chapter 11; recalled here)', exams: CBSE, covers: ['ideal-gas-equation', L(2)] },
  { line: 'Kinetic theory of gases: assumptions', exams: NO_ADVANCED, covers: ['kinetic-pressure', 'sb-gas-pressure', L(2), L(3), L(9)] },
  { line: 'Concept of pressure', exams: NO_ADVANCED, covers: ['kinetic-pressure', 'sb-gas-pressure', L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Kinetic interpretation of temperature', exams: NO_ADVANCED, covers: ['kinetic-temperature', 'sb-temperature', L(2), L(4), L(5), L(7), L(9)] },
  { line: 'rms speed of gas molecules', exams: NO_ADVANCED, covers: ['rms-speed', L(2), L(3), L(4), L(5), L(7), L(8), L(9), L(11)] },
  { line: 'Degrees of freedom', exams: NO_ADVANCED, covers: ['degrees-of-freedom', L(2), L(3), L(4), L(5), L(7), L(11)] },
  { line: 'Law of equipartition of energy (statement only)', exams: NO_ADVANCED, covers: ['equipartition', L(2), L(3), L(5), L(7), L(9), L(11)] },
  { line: 'Application of the law to specific heat capacities of gases', exams: NO_ADVANCED, covers: ['gas-heat-capacities', L(2), L(3), L(7), L(8), L(9)] },
  { line: 'Concept of mean free path', exams: NO_ADVANCED, covers: ['mean-free-path', L(2), L(4), L(5), L(7), L(8), L(9), L(11)] },
  { line: 'Avogadro’s number', exams: NO_ADVANCED, covers: ['molecular-nature', L(2), L(3), L(4), L(5), L(7)] },
  { line: 'Extra, in the textbook but in no physics syllabus line: partial pressures (items use the equation of state)', exams: CBSE, covers: ['partial-pressures', L(2), L(3), L(5), L(7), L(8), L(11)] },
  { line: 'JEE Advanced: ideal gas laws; Cᵥ and Cₚ of monatomic and diatomic gases', exams: ['jee-adv'], covers: ['gas-laws', 'ideal-gas-equation', 'gas-heat-capacities', L(2), L(7), L(8), L(10)] },
  { line: 'Entrance papers: joined vessels, heat capacities of a mixture of a monatomic and a diatomic gas', exams: ENTRANCE, covers: ['ideal-gas-equation', 'gas-heat-capacities', L(2), L(10)] },
  { line: 'Extra, named in no syllabus line: an active vibration in the law of equipartition (entrance items)', exams: ['jee-main', 'neet'], covers: ['equipartition', 'gas-heat-capacities', L(2), L(10)] },
  { line: 'In the reprint, in no syllabus line: specific heat capacity of solids (a short part of one lesson, no question)', exams: ['cbse11'], covers: ['gas-heat-capacities', L(2)] },
];
