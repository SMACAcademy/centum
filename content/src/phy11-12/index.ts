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
export const marker = '__chapterModule:physics:phy11-12';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-12 Kinetic Theory: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-11. Every level except the Entrance form
 * draws only cbse11 items. Entrance form is optional and holds the three generators without cbse11 (joined vessels, the heat
 * capacity of a mixture, a vibrating molecule) and the two entrance MCQs. Staged until its examiner signs it off. The Phase B
 * items (10 and 27 integer, 16 Statement I/II, 17 match, 26 one-or-more-correct) carry no cbse11 and join no level; the case
 * study (34–36) is cbse11 and joins no level either, as in XI-10 and XI-11. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: a box full of molecules', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.box` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 3, 5, 12, 14, 18, 21, 28), templateIds: t('law-graph', 'count-freedom') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: {
      templateIds: t('molecule-count', 'law-graph', 'avogadro-volume', 'number-density', 'partial-share', 'wall-momentum', 'molecule-energy', 'rms-of-few', 'rms-heavier', 'count-freedom', 'average-energy', 'collision-rate'),
    },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: {
      templateIds: t('molecule-room', 'avogadro-volume', 'balloon-volume', 'number-density', 'gas-mass', 'partial-share', 'mixture-pressure', 'pressure-density', 'molecule-energy', 'gas-energy', 'rms-of-few', 'rms-value', 'average-energy', 'gas-internal', 'heat-from-freedom', 'gamma-freedom', 'free-path', 'free-path-change', 'collision-rate'),
    },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('molecule-room', 'balloon-volume', 'gas-mass', 'molar-mass', 'mixture-pressure', 'pressure-density', 'energy-ratio', 'gas-energy', 'rms-value', 'rms-temperature', 'total-freedom', 'gas-internal', 'heat-from-freedom', 'gamma-freedom', 'free-path', 'free-path-change'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('gas-drawn', 'tap-opened', 'beam-pressure', 'equal-speeds', 'molar-from-heat', 'mix-temperature', 'free-path-pressure') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 7, 8, 11, 13, 15, 20, 23, 25, 30, 31), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: joined vessels, mixtures and vibrating molecules',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(32, 33), templateIds: t('joined-vessels', 'mixture-capacity', 'vibration-heat') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(4, 6, 9, 19, 22, 24, 29), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: {
      templateIds: t('molecule-room', 'balloon-volume', 'gas-mass', 'molar-mass', 'gas-drawn', 'mixture-pressure', 'tap-opened', 'pressure-density', 'beam-pressure', 'energy-ratio', 'gas-energy', 'rms-value', 'rms-temperature', 'equal-speeds', 'total-freedom', 'gas-internal', 'heat-from-freedom', 'gamma-freedom', 'molar-from-heat', 'mix-temperature', 'free-path', 'free-path-change', 'free-path-pressure'),
    },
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
    { term: 'Kinetic theory', definition: 'The explanation of the properties of a gas by the motion of its molecules.' },
    { term: 'Mole', definition: 'The amount of a substance that contains 6.02 × 10²³ molecules.' },
    { term: 'Avogadro’s number', definition: 'The number of molecules in one mole, N_A = 6.02 × 10²³ per mole.' },
    { term: 'Molar mass', definition: 'The mass of one mole of a substance.' },
    { term: 'Boyle’s law', definition: 'For a fixed amount of a thin gas at a constant temperature the product of pressure and volume is constant.' },
    { term: 'Charles’s law', definition: 'For a fixed amount of a thin gas at a constant pressure the volume is proportional to the absolute temperature.' },
    { term: 'Avogadro’s law', definition: 'Equal volumes of ideal gases at the same temperature and pressure contain equally many molecules.' },
    { term: 'Ideal gas', definition: 'A gas that follows PV = μRT at all pressures and temperatures; real gases only come near to it.' },
    { term: 'Boltzmann’s constant', definition: 'The gas constant divided by Avogadro’s number, k_B = 1.38 × 10⁻²³ J/K.' },
    { term: 'Number density', definition: 'The number of molecules in a unit volume, n.' },
    { term: 'Partial pressure', definition: 'The pressure that one gas of a mixture would have if it filled the vessel alone at the same temperature.' },
    { term: 'Dalton’s law', definition: 'The pressure of a mixture of ideal gases that do not react is the sum of their partial pressures.' },
    { term: 'Elastic collision', definition: 'A collision in which the total kinetic energy is the same before and after.' },
    { term: 'Mean square speed', definition: 'The average of the squares of the speeds of the molecules.' },
    { term: 'rms speed', definition: 'The root of the mean square speed; √(3RT/M) for an ideal gas.' },
    { term: 'Translational motion', definition: 'Motion of a molecule as a whole from place to place.' },
    { term: 'Degrees of freedom', definition: 'The independent ways in which a molecule can move and take up energy.' },
    { term: 'Rigid molecule', definition: 'A molecule whose atoms keep fixed distances: it does not vibrate.' },
    { term: 'Equipartition of energy', definition: 'In thermal equilibrium every active degree of freedom has the same average energy, ½k_BT.' },
    { term: 'Monatomic gas', definition: 'A gas whose molecules are single atoms, such as helium.' },
    { term: 'Diatomic gas', definition: 'A gas whose molecules have two atoms, such as nitrogen.' },
    { term: 'Mean free path', definition: 'The average distance that a molecule travels between two collisions.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
