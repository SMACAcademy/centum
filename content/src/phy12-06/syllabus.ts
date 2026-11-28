import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.induction`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as const;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extras, with the pack items that cover them (master prompt §5.3). Levels: L01 Discover lab, L02 lesson, L03 cards,
 * L10 entrance form. The AC generator is a CBSE line of Ch 7 (XII-7); here it is listed only as an entrance item.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'EMI', exams: [...CBSE], covers: ['induction-experiments', LAB, L(1), L(2), L(3)] },
  { line: "Faraday's laws", exams: [...CBSE], covers: ['magnetic-flux', 'faraday-law', LAB, L(1), L(2), L(3)] },
  { line: 'induced emf and current', exams: [...CBSE], covers: ['faraday-law', LAB, L(1), L(2), L(3)] },
  { line: "Lenz's law", exams: [...CBSE], covers: ['lenz-law', LAB, L(1), L(2), L(3)] },
  { line: 'self and mutual induction', exams: [...CBSE], covers: ['self-inductance', 'mutual-inductance', 'inductor-energy', 'sb-self-solenoid', 'sb-mutual-solenoids', 'sb-inductor-energy', LAB, L(1), L(2), L(3)] },
  { line: 'Motional emf (Entrance; NCERT 6.6, not named in the CBSE 2026-27 list)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['motional-emf', 'sb-motional-emf', LAB, L(2), L(10)] },
  { line: 'Eddy currents (Entrance: JEE Main, NEET; not in the 2026-27 reprint)', exams: ['jee-main', 'neet'], covers: ['eddy-currents', LAB, L(2), L(10)] },
  { line: 'Growth and decay of current in an LR circuit (Entrance: JEE Advanced; not in the 2026-27 reprint)', exams: ['jee-adv'], covers: ['lr-circuits', L(2), L(10)] },
  { line: 'AC generator (JEE, NEET; NCERT 6.8; taught for CBSE in XII-7)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['ac-generator', LAB, L(2), L(10)] },
];
