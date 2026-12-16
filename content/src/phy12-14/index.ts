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
export const marker = '__chapterModule:physics:phy12-14';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-14 Semiconductor Electronics (plan 2D Task 4): the 13-level ladder of master prompt §7.2, as in XII-11. Every
 * level except Entrance form draws only cbse12 items (content.test.ts, chapter.test.ts), so the rectifier's average
 * output and peak inverse voltage never reach a CBSE level or the checkpoint. Entrance form is optional. Staged
 * until its examiner signs it off. Phase B: the integer, Statement I/II and match items (33–35) carry no cbse12 and
 * join no level (chapter tests and the sectionals draw them); item 36, a JEE Advanced multi, was withdrawn
 * (rulings-b-3: no semiconductor devices in that syllabus). The case study (37–39) is cbse12 and stays out of Mixed
 * practice (see below); chapter tests draw it.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: from bands to a rectifier', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.semiconductor` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 2, 3, 4, 5, 6, 8), templateIds: t('reverse-series', 'half-wave-reversed', 'output-polarity') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('series-ideal', 'series-knee', 'resistor-voltage', 'reverse-series', 'half-wave-frequency', 'full-wave-frequency', 'half-wave-peak', 'half-wave-reversed') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('series-knee', 'resistor-voltage', 'reverse-diode-voltage', 'limiting-resistor', 'forward-drop', 'half-wave-peak', 'centre-tap-peak', 'pulse-interval') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('reverse-diode-voltage', 'limiting-resistor', 'forward-drop', 'dynamic-resistance', 'two-diodes-series', 'opposed-diodes', 'bias-from-potentials', 'pulse-interval', 'pulses-in-time', 'centre-tap-peak', 'conducting-diode', 'output-polarity'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('breakdown-rating', 'half-wave-load-current', 'centre-tap-load-current', 'two-diodes-series', 'dynamic-resistance') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: rectifiers in order and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 5, 7, 8, 9, 10, 12, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 30, 31), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(27, 28), templateIds: t('average-output', 'centre-tap-piv', 'parallel-branches') },
  },
  // The case study (hw 37–39) is not in Mixed practice: with it the level would be all hand-written and never draw
  // generated practice (content/src/ladderMix.test.ts). Chapter tests draw it.
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(11, 13, 15, 25, 29, 32), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('series-knee', 'limiting-resistor', 'two-diodes-series', 'opposed-diodes', 'half-wave-peak', 'centre-tap-peak', 'conducting-diode', 'breakdown-rating') },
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
    { term: 'Energy band', definition: 'A range of very closely spaced energy levels that the electrons of a crystal can have.' },
    { term: 'Energy gap', definition: 'The range of energies, $E_g$, between the top of the valence band and the bottom of the conduction band.' },
    { term: 'Hole', definition: 'The vacancy left in a covalent bond when an electron is freed; it acts as a carrier of charge $+e$.' },
    { term: 'Intrinsic semiconductor', definition: 'A pure semiconductor, with $n_e = n_h = n_i$.' },
    { term: 'Doping', definition: 'Adding a tiny, controlled amount of a suitable impurity to a semiconductor.' },
    { term: 'Donor', definition: 'A pentavalent impurity atom (As, Sb, P) that gives a free electron: makes n-type.' },
    { term: 'Acceptor', definition: 'A trivalent impurity atom (In, B, Al) that takes an electron from a bond, leaving a hole: makes p-type.' },
    { term: 'Majority carriers', definition: 'The more numerous carriers: electrons in n-type, holes in p-type.' },
    { term: 'Depletion layer', definition: 'The region at a p-n junction left with fixed ions only, free of mobile carriers.' },
    { term: 'Barrier potential', definition: 'The potential difference $V_0$ across the depletion layer, with the n side higher, that opposes the diffusion of majority carriers.' },
    { term: 'Forward bias', definition: 'p side to the positive terminal: the barrier falls and a current of milliamperes flows.' },
    { term: 'Reverse bias', definition: 'p side to the negative terminal: the barrier rises and only a tiny reverse current flows.' },
    { term: 'Cut-in voltage', definition: 'The forward voltage beyond which a diode’s current rises steeply: about 0.2 V (Ge) and 0.7 V (Si).' },
    { term: 'Dynamic resistance', definition: 'The ratio $\\Delta V/\\Delta I$ of a small change in a diode’s voltage to the change in its current.' },
    { term: 'Rectifier', definition: 'A circuit that turns an alternating voltage into a one-way (pulsating direct) voltage.' },
    { term: 'Ripple', definition: 'The rise and fall left in a rectifier’s output; a capacitor filter makes it smaller.' },
    { term: 'Peak inverse voltage (Entrance)', definition: 'The largest reverse voltage across a blocking rectifier diode: $V_m$ half-wave, $2V_m$ centre-tap.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
