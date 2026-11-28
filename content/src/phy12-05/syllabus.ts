import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.magnets`;
const CBSE = ['cbse12', 'jee-main', 'neet'] as const;
const ENTRANCE = ['jee-main', 'neet'] as const;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus Gauss's law
 * (not named by CBSE but asked by its sample paper), the NCERT-only section 5.4 and the entrance extras, with the pack
 * items that cover them (master prompt §5.3). Levels: L01 Discover lab, L02 lesson, L03 cards.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Bar magnet', exams: [...CBSE], covers: ['bar-magnet', LAB, L(1), L(2), L(3), L(4)] },
  { line: 'bar magnet as an equivalent solenoid (qualitative only)', exams: [...CBSE], covers: ['equivalent-solenoid', 'sb-equivalent-solenoid', LAB, L(2), L(3), L(9)] },
  { line: 'field of a magnetic dipole along its axis and perpendicular to it (qualitative only)', exams: [...CBSE], covers: ['dipole-field', LAB, L(1), L(2), L(3), L(5)] },
  { line: 'torque on a bar magnet in a uniform field (qualitative only)', exams: [...CBSE], covers: ['dipole-in-field', LAB, L(1), L(2), L(3), L(5)] },
  { line: 'magnetic field lines', exams: [...CBSE], covers: ['field-lines', LAB, L(2), L(3), L(4)] },
  { line: 'para-, dia- and ferromagnetic substances with examples', exams: [...CBSE], covers: ['materials', 'ferromagnetism', LAB, L(2), L(3), L(7), L(8)] },
  { line: 'magnetisation of materials', exams: [...CBSE], covers: ['magnetisation', LAB, L(2), L(3), L(5), L(8)] },
  { line: 'effect of temperature on magnetic properties', exams: [...CBSE], covers: ['temperature', LAB, L(2), L(3), L(7)] },
  { line: 'Gauss’s law for magnetism (not named by CBSE; asked by the 2026-27 sample paper)', exams: [...CBSE], covers: ['gauss-magnetism', 'sb-gauss-magnetism', LAB, L(2), L(3), L(6), L(8)] },
  { line: 'Magnetic intensity H, susceptibility and permeability (NCERT only; not in the CBSE 2026-27 theory syllabus)', exams: [...ENTRANCE], covers: ['intensity-susceptibility', L(2), L(10)] },
  { line: 'Dipole-field, torque and equivalent-solenoid numericals (Entrance)', exams: [...ENTRANCE], covers: ['dipole-field', 'dipole-in-field', 'equivalent-solenoid', L(10)] },
  { line: 'Curie’s law (Entrance)', exams: [...ENTRANCE], covers: ['temperature', L(10)] },
];
