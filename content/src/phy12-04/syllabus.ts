import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.lorentz`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as const;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extras, with the pack items that cover them (master prompt §5.3). Levels: L01 Discover lab, L02 lesson, L03 cards.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Concept of magnetic field', exams: [...CBSE], covers: ['magnetic-field', LAB, L(1), L(2), L(3)] },
  { line: "Oersted's experiment", exams: [...CBSE], covers: ['magnetic-field', L(2), L(3), L(4)] },
  { line: 'Biot-Savart law applied to a circular loop', exams: [...CBSE], covers: ['biot-savart', 'circular-loop', 'sb-loop-axis', LAB, L(2), L(3)] },
  { line: "Ampere's law applied to an infinitely long straight wire", exams: [...CBSE], covers: ['ampere-law', 'sb-ampere-wire', LAB, L(2), L(3)] },
  { line: 'straight solenoid (only qualitative treatment)', exams: [...CBSE], covers: ['solenoid', LAB, L(2), L(3)] },
  { line: 'force on a moving charge in uniform magnetic and electric fields', exams: [...CBSE], covers: ['lorentz-force', LAB, L(1), L(2), L(3)] },
  { line: 'force on a current-carrying conductor in a uniform field', exams: [...CBSE], covers: ['force-on-conductor', LAB, L(1), L(2), L(3)] },
  { line: 'force between two parallel currents and the definition of the ampere', exams: [...CBSE], covers: ['parallel-currents', 'sb-parallel-force', LAB, L(2), L(3)] },
  { line: 'torque on a current loop in a uniform field', exams: [...CBSE], covers: ['torque-loop', 'sb-torque-loop', LAB, L(2), L(3)] },
  { line: 'current loop as a magnetic dipole and its moment', exams: [...CBSE], covers: ['magnetic-dipole', LAB, L(2), L(3)] },
  { line: 'moving coil galvanometer: current sensitivity and conversion to ammeter and voltmeter', exams: [...CBSE], covers: ['galvanometer', 'sb-meters', LAB, L(2), L(3)] },
  { line: 'Motion of a charge in a uniform magnetic field: circle, period and helix (Entrance)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['charge-motion', LAB, L(10)] },
  { line: 'Field inside a long solenoid, B = μ₀nI (Entrance)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['solenoid', L(10)] },
];
