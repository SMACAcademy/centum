import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.nucleus`;
const CBSE = ['cbse12', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const NCERT_ONLY = ['jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), the two NCERT
 * sections the CBSE theory syllabus leaves out, and the entrance extra, with the pack items that cover them (master
 * prompt §5.3). Levels: L01 discover, L02 lesson, L03 cards, L09 board form, L10 entrance form.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Composition and size of the nucleus', exams: CBSE, covers: ['composition', 'nuclear-size', 'sb-nuclear-density', LAB, L(1), L(2), L(5)] },
  { line: 'nuclear force', exams: CBSE, covers: ['nuclear-force', L(2), L(9)] },
  { line: 'mass-energy relation', exams: CBSE, covers: ['mass-energy', 'q-value', L(2), L(5)] },
  { line: 'mass defect', exams: CBSE, covers: ['mass-defect', 'sb-binding-energy', LAB, L(1), L(7), L(9)] },
  { line: 'binding energy per nucleon and its variation with mass number', exams: CBSE, covers: ['mass-defect', 'binding-curve', LAB, L(1), L(8), L(9)] },
  { line: 'fission', exams: CBSE, covers: ['fission', 'sb-fission-energy', LAB, L(8), L(9)] },
  { line: 'fusion', exams: CBSE, covers: ['fusion', LAB, L(2), L(7)] },
  { line: 'Radioactivity: alpha, beta and gamma decay (NCERT only; not in the CBSE 2026-27 theory syllabus)', exams: NCERT_ONLY, covers: ['radioactivity', L(2), L(10)] },
  { line: 'Controlled thermonuclear fusion (NCERT only; not in the CBSE 2026-27 theory syllabus)', exams: NCERT_ONLY, covers: ['controlled-fusion', L(2), L(10)] },
  { line: 'Neutron separation energy from atomic masses (Entrance: JEE; not in the CBSE syllabus)', exams: ['jee-main', 'jee-adv'], covers: ['mass-defect', L(10)] },
];
