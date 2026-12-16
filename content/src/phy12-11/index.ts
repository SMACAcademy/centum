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
export const marker = '__chapterModule:physics:phy12-11';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-11 Dual Nature of Radiation and Matter (plan 2D Task 4): the 13-level ladder of master prompt §7.2, as in
 * XII-10. Every level except Entrance form draws only cbse12 items (content.test.ts, chapter.test.ts), so the force of
 * light and the speed-ratio problem never reach a CBSE level or the checkpoint. Entrance form is optional. Staged
 * until its examiner signs it off. Phase B: the integer, Statement I/II, match and multi items (30–33) carry no
 * cbse12 and join no level (Entrance form would fill with them and never draw its generators): chapter tests and the
 * sectionals draw them. The case study (34–36) is cbse12 and joins Mixed practice.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: light on a metal', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.photoelectric` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 2, 3, 7, 13, 14, 15, 28), templateIds: t('photon-change', 'debroglie-change', 'photocurrent-change') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('electron-volt', 'stopping-from-kmax', 'kmax-from-stopping', 'threshold-frequency', 'threshold-wavelength', 'photon-energy-frequency', 'photon-energy-wavelength', 'photon-momentum', 'planck-from-slope', 'debroglie-electron', 'debroglie-object') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('kmax-from-light', 'stopping-potential', 'emission-check', 'photon-rate', 'photon-wavelength', 'debroglie-voltage', 'debroglie-kinetic', 'graph-stopping') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('kmax-from-light', 'stopping-potential', 'emission-check', 'max-speed', 'work-function-from-stopping', 'frequency-change', 'photon-rate', 'photon-wavelength', 'graph-stopping', 'debroglie-speed', 'debroglie-voltage', 'debroglie-kinetic') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('saturation-current', 'wavelength-for-stopping', 'threshold-from-speed', 'two-readings', 'debroglie-ratio', 'photon-electron-energy') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(4, 5, 6, 8, 9, 10, 11, 12, 16, 17, 18, 19, 20, 21, 22, 26, 27, 29), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(23, 24, 25), templateIds: t('light-force', 'speed-ratio-work-function') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(10, 11, 34, 35, 36), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('kmax-from-light', 'stopping-potential', 'threshold-wavelength', 'two-readings', 'photon-rate', 'debroglie-voltage', 'saturation-current', 'emission-check') },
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
    { term: 'Work function', definition: 'The least energy needed to free an electron from a metal surface, $\\phi_0$, usually in eV.' },
    { term: 'Electronvolt', definition: 'The energy an electron gains across a potential difference of 1 V: $1.6\\times10^{-19}$ J.' },
    { term: 'Photoelectron', definition: 'An electron freed from a surface by light.' },
    { term: 'Photocurrent', definition: 'The current carried by photoelectrons from the emitter to the collector.' },
    { term: 'Saturation current', definition: 'The largest photocurrent, when every freed electron reaches the collector.' },
    { term: 'Stopping potential', definition: 'The retarding potential $V_0$ that just stops the fastest photoelectrons: $eV_0 = K_{\\max}$.' },
    { term: 'Threshold frequency', definition: 'The lowest frequency, $\\nu_0 = \\phi_0/h$, that frees electrons from a given metal.' },
    { term: 'Photon', definition: 'A quantum of light, with energy $h\\nu$ and momentum $h/\\lambda$.' },
    { term: 'de Broglie wavelength', definition: 'The wavelength $\\lambda = h/p$ of a moving particle of momentum $p$.' },
    { term: 'Radiation pressure (Entrance)', definition: 'The force per unit area of light on a surface, $I/c$ when absorbed and $2I/c$ when reflected.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
