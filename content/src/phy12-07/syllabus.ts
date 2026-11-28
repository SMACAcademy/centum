import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.lcr`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as const;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extras, with the pack items that cover them (master prompt §5.3). Levels: L01 Discover lab, L02 lesson, L03 cards,
 * L10 Entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'AC', exams: [...CBSE], covers: ['alternating', LAB, L(1), L(2), L(3)] },
  { line: 'peak and rms values', exams: [...CBSE], covers: ['rms', 'sb-rms', LAB, L(2), L(3)] },
  { line: 'reactance and impedance', exams: [...CBSE], covers: ['inductor', 'capacitor', 'lcr-series', LAB, L(2), L(3)] },
  { line: 'LCR series circuit (phasors only)', exams: [...CBSE], covers: ['lcr-series', 'sb-lcr-impedance', LAB, L(1), L(2), L(3)] },
  { line: 'resonance', exams: [...CBSE], covers: ['resonance', LAB, L(1), L(2), L(3)] },
  { line: 'power in AC circuits', exams: [...CBSE], covers: ['ac-power', LAB, L(2), L(3)] },
  { line: 'power factor', exams: [...CBSE], covers: ['ac-power', LAB, L(2), L(3)] },
  { line: 'wattless current', exams: [...CBSE], covers: ['wattless', LAB, L(2), L(3)] },
  { line: 'AC generator', exams: [...CBSE], covers: ['generator', 'sb-generator-emf', L(2), L(3)] },
  { line: 'transformer', exams: [...CBSE], covers: ['transformer', 'sb-transformer', LAB, L(1), L(2), L(3)] },
  { line: 'Sharpness of resonance: quality factor and bandwidth (Entrance; the 2026-27 text has Q only in its summary table)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['sharpness', L(10)] },
  { line: 'LC oscillations (JEE Advanced; no section in the 2026-27 text, which keeps one exercise on their angular frequency)', exams: ['jee-adv'], covers: ['lc-oscillations', L(10)] },
];
