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
export const marker = '__chapterModule:physics:phy12-04';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-4 Moving Charges and Magnetism (plan 2B Task 5): the 13-level ladder of master prompt §7.2, as in XII-3. Every
 * level except Entrance form draws only cbse12 items (content.test.ts, chapter.test.ts): charge motion in B and the
 * solenoid's arithmetic appear only there. Entrance form is optional, so it never blocks the levels after it. Staged
 * until its examiner signs it off.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: forces on charges and currents', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.lorentz` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  {
    id: `${CH}.L04`,
    kind: 'recognition',
    title: 'Recognise the idea',
    count: 6,
    passMark: 0.67,
    source: { handwrittenIds: hw(1, 2, 3, 6, 8, 11, 12, 14, 15), templateIds: t('charge-force-direction', 'wire-force-direction', 'wire-field-direction') },
  },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('charge-force', 'wire-force', 'element-field', 'wire-field', 'loop-centre', 'parallel-force', 'torque', 'moment', 'shunt', 'series-resistance') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('charge-force', 'wire-force', 'wire-field', 'loop-centre', 'torque', 'moment', 'shunt', 'series-resistance', 'crossed-fields', 'loop-axis') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('crossed-fields', 'levitate-wire', 'two-wires-field', 'loop-axis', 'torque-plane-angle', 'dipole-far-field', 'sensitivity', 'charge-force-direction', 'wire-field-direction') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('three-wires', 'loop-axis-distance', 'ammeter-resistance', 'voltmeter-range', 'levitate-wire', 'two-wires-field') } },
  // `stages` as well as the list: a source with no template filter reads as every template, Entrance ones included,
  // should the hand-written list ever fall below the count (rulings-2-phy12-04 R2-05).
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(4, 10, 16, 18, 20, 22, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(35, 36, 37, 38, 39, 40, 41), templateIds: t('charge-sense', 'charge-radius', 'charge-period', 'helix', 'radius-from-voltage', 'solenoid-field') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(5, 9, 42, 43, 44), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('wire-field', 'loop-centre', 'loop-axis', 'two-wires-field', 'torque-plane-angle', 'crossed-fields', 'voltmeter-range', 'ammeter-resistance', 'three-wires', 'loop-axis-distance') },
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
    { term: 'Magnetic field', definition: 'A vector field B, made by moving charges and currents, that pushes on moving charges; its unit is the tesla (T).' },
    { term: 'Tesla', definition: 'The field in which a charge of 1 C moving at 1 m/s at right angles to it feels 1 N: $1\\,\\text{T} = 1\\,\\text{N s C}^{-1}\\text{m}^{-1}$. 1 gauss = 10⁻⁴ T.' },
    { term: 'Lorentz force', definition: 'The total force on a moving charge, $q(\\vec E + \\vec v\\times\\vec B)$.' },
    { term: 'Current element', definition: 'A short length dl of a wire carrying a current I, written $I\\,d\\vec l$.' },
    { term: 'Permeability of free space', definition: 'μ₀ = 4π × 10⁻⁷ T m/A, the constant in the Biot–Savart law (as μ₀/4π).' },
    { term: 'Amperian loop', definition: 'A closed path chosen, by symmetry, so that B is tangent to it and constant (or zero, or at right angles to it) for Ampère’s law.' },
    { term: 'Solenoid', definition: 'A long wire wound in a tight helix; inside a long one the field is uniform and along the axis.' },
    { term: 'Magnetic moment', definition: 'For a plane loop, m = NIA, along its normal by the right-hand thumb rule; unit A m².' },
    { term: 'Radial field', definition: 'A field pointing along the radii of the core in a galvanometer, so the plane of the coil always lies along B.' },
    { term: 'Current sensitivity', definition: 'Deflection per unit current of a galvanometer, NAB/k.' },
    { term: 'Shunt', definition: 'A small resistance joined in parallel with a galvanometer to make an ammeter.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
