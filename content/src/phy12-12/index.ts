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
export const marker = '__chapterModule:physics:phy12-12';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-12 Atoms (plan 2D Task 4): the 13-level ladder of master prompt §7.2, as in XII-11. Every level except Entrance
 * form draws only cbse12 items (chapter.test.ts), so series wavelengths, series limits and hydrogen-like ions never
 * reach a CBSE level or the checkpoint. Entrance form is optional. Staged until its examiner signs it off. Phase B: the
 * integer, Statement I/II, match and multi items (26–29) carry no cbse12 and join no level (chapter tests and the
 * sectionals draw them); the case study (30–32) is cbse12 and stays out of Mixed practice, which would otherwise never draw generated practice (content/src/ladderMix.test.ts); chapter tests draw it.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: the Bohr atom', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.atom` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 5, 7, 24), templateIds: t('closest-approach-change', 'bohr-change') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('orbit-radius', 'orbit-speed', 'angular-momentum', 'level-energy', 'ionisation-energy', 'excitation-energy') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('closest-approach', 'orbit-number', 'orbit-debroglie', 'kinetic-potential', 'level-from-energy', 'emitted-photon-energy', 'line-count') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('closest-approach', 'orbit-number', 'orbit-debroglie', 'kinetic-potential', 'level-from-energy', 'emitted-photon-energy', 'transition-frequency', 'line-count') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('alpha-energy', 'radius-from-constants', 'speed-from-constants', 'energy-from-constants', 'electron-impact') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 4, 6, 8, 9, 10, 11, 14, 16, 17, 18, 19, 20, 23, 25), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(21), templateIds: t('series-wavelength', 'series-limit', 'hydrogenic-ion', 'series-region') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(3, 10, 11, 12, 13, 15, 22), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('closest-approach', 'radius-from-constants', 'kinetic-potential', 'level-from-energy', 'emitted-photon-energy', 'transition-frequency', 'energy-from-constants', 'electron-impact') },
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
    { term: 'Alpha particle', definition: 'A helium nucleus: two protons and two neutrons, charge $+2e$.' },
    { term: 'Impact parameter', definition: 'The perpendicular distance from a nucleus to the line along which an alpha particle approaches it.' },
    { term: 'Distance of closest approach', definition: 'How near a head-on alpha particle gets to a nucleus before turning back, $d = 2Ze^2/(4\\pi\\varepsilon_0 K)$; an upper limit on the nuclear size.' },
    { term: 'Nucleus', definition: 'The tiny, dense centre of an atom, $10^{-15}$ to $10^{-14}$ m across, holding all its positive charge and nearly all its mass.' },
    { term: 'Stationary state', definition: 'An allowed orbit of Bohr’s atom, in which the electron does not radiate.' },
    { term: 'Bohr radius', definition: 'The radius of hydrogen’s ground-state orbit, $a_0 \\approx 5.3\\times10^{-11}$ m.' },
    { term: 'Ground state', definition: 'The lowest energy level, $n = 1$; the others are excited states.' },
    { term: 'Ionisation energy', definition: 'The least energy that frees the electron from the ground state: 13.6 eV for hydrogen.' },
    { term: 'Line spectrum', definition: 'Light at a few sharp wavelengths only, given out or absorbed by a rarefied gas; each element has its own.' },
    { term: 'Spectral series', definition: 'A family of hydrogen’s lines that all end on one level: Lyman (ultraviolet), Balmer (partly visible), Paschen (infrared).' },
  ],
  labs,
  quickSheet,
  syllabus,
};
