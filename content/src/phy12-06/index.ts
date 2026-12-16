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
export const marker = '__chapterModule:physics:phy12-06';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-6 Electromagnetic Induction (plan 2B Task 5): the 13-level ladder of master prompt §7.2, as in XII-3. Every
 * level except Entrance form draws only cbse12 items (content.test.ts): eddy currents, LR circuits, the charge q = NΔΦ/R
 * in entrance form, and the generator (CBSE Ch 7) appear only there. Motional emf is a CBSE item (rulings-2-phy12-06
 * R2-01) and is practised in the CBSE levels. Entrance form is optional, so it never blocks the levels after it.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: flux, Faraday, Lenz and inductance', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.induction` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 2, 6, 8, 10, 13, 22, 23, 28), templateIds: t('lenz-magnet', 'back-emf-sense') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('flux-tilt', 'flux-linkage', 'emf-field-change', 'mutual-emf', 'mutual-flux', 'self-emf', 'inductor-energy', 'lenz-magnet', 'motional-emf') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('emf-current', 'emf-rotate', 'emf-graph', 'self-find-l', 'solenoid-l', 'energy-current', 'lenz-loop', 'rod-force', 'rod-polarity') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('emf-current', 'emf-rotate', 'emf-graph', 'coaxial-coils', 'self-find-l', 'solenoid-l', 'l-scaling', 'energy-current', 'lenz-loop', 'back-emf-sense', 'rod-force', 'rod-polarity', 'rotating-rod', 'loop-exit') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('loop-in-solenoid', 'mutual-solenoids', 'solenoid-energy', 'coaxial-coils', 'emf-rotate', 'l-scaling') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(3, 5, 7, 9, 11, 14, 15, 16, 17, 18, 19, 20, 21, 29) } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(24, 25, 26, 27, 30, 31, 32, 33), templateIds: t('induced-charge', 'lr-growth', 'lr-time-constant', 'generator-peak', 'generator-instant') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(4, 12, 34, 35, 36), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('emf-rotate', 'emf-current', 'loop-in-solenoid', 'lenz-loop', 'mutual-solenoids', 'solenoid-l', 'self-find-l', 'solenoid-energy') },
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
    { term: 'Electromagnetic induction', definition: 'The production of an emf in a circuit by a changing magnetic flux through it.' },
    { term: 'Magnetic flux', definition: 'Φ = B·A = BA cos θ, the field times the area it meets square on; unit the weber, 1 Wb = 1 T m².' },
    { term: 'Flux linkage', definition: 'NΦ, the flux through all N turns of a coil.' },
    { term: 'Lenz’s law', definition: 'The induced current flows so as to oppose the change of flux that produces it.' },
    { term: 'Motional emf', definition: 'The emf Blv across a conductor moving through a magnetic field (NCERT 6.6).' },
    { term: 'Eddy currents', definition: 'Loops of induced current in a bulk conductor in a changing flux (Entrance).' },
    { term: 'Mutual inductance', definition: 'The flux linkage of one coil per ampere in another: N₁Φ₁ = MI₂.' },
    { term: 'Self-inductance', definition: 'The flux linkage of a coil per ampere of its own current: NΦ = LI.' },
    { term: 'Back emf', definition: 'The self-induced emf −L dI/dt, which opposes any change of current in a coil.' },
    { term: 'Henry', definition: 'The unit of inductance: 1 H = 1 Wb A⁻¹ = 1 V s A⁻¹.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
