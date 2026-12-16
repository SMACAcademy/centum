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
export const marker = '__chapterModule:physics:phy12-05';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-5 Magnetism and Matter (plan 2B Task 5): the 13-level ladder of master prompt §7.2, as in XII-3. Every level
 * except Entrance form draws only cbse12 items (content.test.ts, chapter.test.ts): the dipole and torque numericals,
 * H and susceptibility, and Curie's law appear only there. Entrance form is optional, so it never blocks the levels
 * after it. Staged until its examiner signs it off.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: magnets, closed field lines and materials', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.magnets` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 2, 3, 4, 5, 6, 7, 22), templateIds: t('field-lines', 'material-class', 'bar-magnet', 'dipole-direction') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('field-lines', 'bar-magnet', 'solenoid-equivalent', 'dipole-direction', 'torque-orientation', 'gauss-closed', 'material-class', 'magnetisation') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('magnetisation', 'gauss-surface', 'material-behaviour', 'temperature-effect', 'gauss-closed') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('gauss-surface', 'material-behaviour', 'temperature-effect', 'magnetisation', 'solenoid-equivalent', 'torque-orientation', 'dipole-direction') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('gauss-tilted', 'materials-identify', 'magnetisation-atoms') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: reasoning and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21) } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE Main, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(23, 24, 25, 26, 27, 28, 29, 30), templateIds: t('axial-field', 'equatorial-field', 'dipole-compare', 'magnet-torque', 'magnet-work', 'solenoid-torque', 'bhm', 'curie-law') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(10, 13, 16, 31, 32, 33), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('gauss-surface', 'gauss-tilted', 'magnetisation', 'magnetisation-atoms', 'material-behaviour', 'materials-identify', 'temperature-effect', 'torque-orientation', 'dipole-direction') },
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
    { term: 'Magnetic dipole', definition: 'A pair of equal and opposite poles, or a current loop, described by its magnetic moment m, pointing from S to N.' },
    { term: 'Magnetic monopole', definition: 'An isolated N or S pole. None has ever been found.' },
    { term: 'Magnetic field line', definition: 'A curve whose tangent at each point is the direction of B; magnetic field lines are closed loops.' },
    { term: 'Magnetic flux', definition: 'For a small area, $\\Delta\\Phi = \\vec B\\cdot\\Delta\\vec S$; unit weber, $1\\,\\text{Wb} = 1\\,\\text{T m}^2$.' },
    { term: 'Magnetisation', definition: 'Net magnetic moment per unit volume, in A m⁻¹.' },
    { term: 'Magnetic intensity H', definition: '$\\vec B/\\mu_0 - \\vec M$, set by the free currents; nI in a solenoid (NCERT only).' },
    { term: 'Susceptibility χ', definition: 'M/H for a linear material; no unit (NCERT only).' },
    { term: 'Domain', definition: 'A region of a ferromagnet in which the atomic moments are lined up with one another.' },
    { term: 'Curie temperature', definition: 'The temperature above which a ferromagnet becomes paramagnetic.' },
    { term: 'Meissner effect', definition: 'The complete expulsion of a magnetic field by a superconductor, a perfect diamagnet.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
