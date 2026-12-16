import type { ChapterPack, LevelSpec } from '@centum/content-schema';
import { cards } from './cards';
import { CH, chapter, concepts } from './concepts';
import { handwritten } from './handwritten';
import { labs } from './lab';
import { lessons } from './lessons';
import { quickSheet } from './quick-sheet';
import { syllabus } from './syllabus';
import { templates } from './templates';

export { templates };

/**
 * Lets the build find this chapter's code chunks for its offline pack (scripts/build-sw.mjs, plan 1D Task 2). It
 * stays in the bundle because the registry's `load()` hands the whole module on; nothing else may name it.
 */
export const marker = '__chapterModule:physics:phy12-01';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-1 Electric Charges and Fields (plan 2C Task 4): the 13-level ladder of master prompt §7.2, as in XII-4 and
 * XII-7. Every level except Entrance form draws only cbse12 items (content.test.ts, chapter.test.ts): quantisation,
 * the ring and the charge fired across a field appear only there. Entrance form is optional, so it never blocks the
 * levels after it. Staged until its examiner signs it off.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: forces, fields, the dipole and Gauss’s theorem', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.fields` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(2, 5, 9, 15, 19), templateIds: t('force-direction', 'dipole-field-direction', 'torque-direction') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('coulomb-force', 'coulomb-scale', 'point-field', 'field-force', 'dipole-moment', 'dipole-torque', 'plane-flux', 'gauss-flux', 'line-field') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('coulomb-scale', 'point-field', 'field-force', 'dipole-torque', 'line-field', 'coulomb-distance', 'midpoint-field', 'shell-field', 'torque-angle') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('coulomb-distance', 'line-force', 'force-direction', 'balance-point', 'midpoint-field', 'dipole-far-field', 'dipole-field-direction', 'torque-angle', 'torque-direction', 'cube-face-flux', 'sheet-charge', 'shell-field') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('triangle-force', 'null-point', 'square-field', 'dipole-exact', 'wire-density') } },
  // `stages` as well as the list: a source with no template filter reads as every template, Entrance ones included,
  // should the hand-written list ever fall below the count (rulings-2-phy12-04 R2-05).
  {
    id: `${CH}.L09`,
    kind: 'board',
    title: 'Board form: derivations and long answers',
    count: 6,
    passMark: 0.6,
    source: { handwrittenIds: hw(1, 3, 6, 8, 10, 12, 14, 16, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30), stages: ['board'] },
  },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(31, 32, 33, 34), templateIds: t('electron-count', 'ring-axis', 'plate-deflection') },
  },
  // The case study (hw 39–41) is not in Mixed practice: with it the level would be all hand-written and never draw
  // generated practice (content/src/ladderMix.test.ts). Chapter tests draw it.
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(4, 7, 11, 13, 17), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('line-force', 'triangle-force', 'null-point', 'dipole-exact', 'torque-angle', 'cube-face-flux', 'shell-field', 'wire-density') },
  },
];

export const pack: ChapterPack = {
  chapter,
  concepts,
  lessons,
  cards,
  handwritten,
  ladder,
  glossary: [
    { term: 'Electric charge', definition: 'The property of matter that makes it push or pull on other charged matter; of two kinds, positive and negative. Like charges repel, unlike attract.' },
    { term: 'Conservation of charge', definition: 'The total charge of an isolated system never changes.' },
    { term: 'Coulomb’s law', definition: 'Two point charges act on each other with $F = k|q_1q_2|/r^2$ along the line joining them, $k = 1/4\\pi\\varepsilon_0 \\approx 9\\times10^{9}$ N m² C⁻².' },
    { term: 'Superposition', definition: 'The force (or field) of several charges is the vector sum of the forces (or fields) of each.' },
    { term: 'Electric field', definition: 'The force per unit positive test charge at a point, $\\mathbf E = \\mathbf F/q_0$, in N/C.' },
    { term: 'Field line', definition: 'A curve whose tangent at every point is along E; lines start on + charges, end on − charges and never cross.' },
    { term: 'Electric flux', definition: 'The field through a surface, $\\Phi = \\mathbf E\\cdot\\mathbf A = EA\\cos\\theta$, in N m² C⁻¹.' },
    { term: 'Electric dipole', definition: 'Equal and opposite charges a small distance 2a apart, with moment $\\mathbf p = q\\times2a$ from −q to +q.' },
    { term: 'Charge density', definition: 'Charge per unit length (λ), area (σ) or volume (ρ) of a spread-out charge.' },
    { term: 'Gauss’s theorem', definition: 'The flux of E out of any closed surface is the charge enclosed divided by ε₀.' },
    { term: 'Gaussian surface', definition: 'A closed surface chosen to apply Gauss’s theorem, usually matching the symmetry of the charge.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
