import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extras, with the pack items that cover them (master prompt §5.3). Levels: L01 lesson, L02 cards, L09 entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Basic idea of displacement current', exams: ['cbse12', 'jee-main', 'neet'], covers: ['displacement-current', 'sb-displacement-current', L(1), L(2)] },
  { line: 'EM waves and their characteristics', exams: ['cbse12', 'jee-main', 'neet'], covers: ['em-sources', 'em-wave-speed', 'field-amplitudes', L(1), L(2)] },
  { line: 'transverse nature (qualitative only)', exams: ['cbse12', 'jee-main', 'neet'], covers: ['em-wave-nature', L(1), L(2)] },
  { line: 'EM spectrum (radio, micro, IR, visible, UV, X, gamma) with elementary facts about their uses', exams: ['cbse12', 'jee-main', 'neet'], covers: ['em-spectrum', 'spectrum-uses', L(1), L(2)] },
  { line: 'Displacement current in a charging capacitor and the magnetic field between its plates (Entrance)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['displacement-current-calc', L(1), L(9)] },
  { line: 'Energy density and intensity of electromagnetic waves (Entrance)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['em-energy', L(1), L(9)] },
];
