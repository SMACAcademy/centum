import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extras, with the pack items that cover them (master prompt §5.3). Levels: L02 lesson, L03 cards.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Electric current', exams: ['cbse12', 'jee-main', 'neet'], covers: ['current', L(2), L(3)] },
  { line: 'flow of charges in a metallic conductor', exams: ['cbse12', 'jee-main', 'neet'], covers: ['current', 'drift', L(2)] },
  { line: 'drift velocity, mobility and their relation with current', exams: ['cbse12', 'jee-main', 'neet'], covers: ['drift', 'sb-drift', L(2), L(3)] },
  { line: "Ohm's law", exams: ['cbse12', 'jee-main', 'neet'], covers: ['ohm-resistivity', L(2), L(3)] },
  { line: 'V-I characteristics (linear and non-linear)', exams: ['cbse12', 'jee-main', 'neet'], covers: ['ohm-limits', L(2), L(3)] },
  { line: 'electrical energy and power', exams: ['cbse12', 'jee-main', 'neet'], covers: ['power', `${CH}.lab.cell`, L(2), L(3)] },
  { line: 'resistivity and conductivity', exams: ['cbse12', 'jee-main', 'neet'], covers: ['ohm-resistivity', L(2), L(3)] },
  { line: 'temperature dependence of resistance', exams: ['cbse12', 'jee-main', 'neet'], covers: ['temperature', L(2), L(3)] },
  { line: 'internal resistance', exams: ['cbse12', 'jee-main', 'neet'], covers: ['cell', `${CH}.lab.cell`, L(1), L(2)] },
  { line: 'potential difference and emf of a cell', exams: ['cbse12', 'jee-main', 'neet'], covers: ['cell', `${CH}.lab.cell`, L(1), L(2)] },
  { line: 'cells in series and in parallel', exams: ['cbse12', 'jee-main', 'neet'], covers: ['cell-combination', 'sb-cells-parallel', `${CH}.lab.cell`, L(2)] },
  { line: "Kirchhoff's rules", exams: ['cbse12', 'jee-main', 'neet'], covers: ['kirchhoff', `${CH}.lab.kirchhoff`, L(2)] },
  { line: 'Wheatstone bridge', exams: ['cbse12', 'jee-main', 'neet'], covers: ['wheatstone', 'sb-wheatstone', `${CH}.lab.bridge`, L(2)] },
  { line: 'Series and parallel combinations of resistors (Entrance)', exams: ['jee-main', 'neet'], covers: ['resistor-combination', L(2)] },
  { line: 'Metre bridge (Entrance)', exams: ['jee-main', 'neet'], covers: ['metre-bridge', L(2)] },
];
