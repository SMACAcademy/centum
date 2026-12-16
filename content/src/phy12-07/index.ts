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
export const marker = '__chapterModule:physics:phy12-07';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-7 Alternating Current (plan 2B Task 5): the 13-level ladder of master prompt §7.2, as in XII-3. Every level
 * except Entrance form draws only cbse12 items (content.test.ts); the sharpness of resonance and LC oscillations
 * appear only there. Entrance form is optional, so it never blocks the levels after it. Staged until its examiner
 * signs it off.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: phase, resonance, power and the transformer', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.lcr` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(2, 3, 5, 9, 17), templateIds: t('phase-single', 'frequency-change', 'resonance-side') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('rms-peak', 'ac-equation', 'generator-peak', 'inductive-reactance', 'capacitive-reactance', 'lcr-impedance', 'power-factor', 'resonant-frequency', 'transformer-voltage') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('rms-heating', 'inductor-current', 'capacitor-current', 'voltmeter-supply', 'average-power', 'transformer-current', 'generator-instant') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('rms-heating', 'generator-instant', 'inductor-current', 'capacitor-current', 'lcr-phase', 'voltmeter-supply', 'average-power', 'wattless-current', 'tuning', 'resonance-side', 'transformer-current') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('lcr-current', 'element-voltages', 'resonance-voltage', 'transmission-loss') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(31, 32, 33, 34, 35, 36, 37), templateIds: t('quality-factor', 'bandwidth', 'lc-current') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(7, 11, 38, 39, 40), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('lcr-current', 'element-voltages', 'resonance-voltage', 'transmission-loss', 'average-power', 'generator-peak', 'lcr-phase', 'transformer-current') },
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
    { term: 'Alternating current', definition: 'A current that reverses direction periodically, varying as a sine function of time: $i = i_m\\sin\\omega t$.' },
    { term: 'Peak value', definition: 'The largest value of an alternating voltage or current in a cycle, $v_m$ or $i_m$.' },
    { term: 'rms value', definition: 'The steady value with the same heating effect: $I = i_m/\\sqrt{2}$, $V = v_m/\\sqrt{2}$.' },
    { term: 'Phasor', definition: 'An arrow turning at ω whose length is the peak value and whose projection is the instantaneous value.' },
    { term: 'Reactance', definition: 'The opposition of an inductor ($X_L = \\omega L$) or a capacitor ($X_C = 1/\\omega C$) to an alternating current, in ohms.' },
    { term: 'Impedance', definition: 'The whole opposition of an AC circuit: $Z = V/I$; for series LCR, $\\sqrt{R^2 + (X_L - X_C)^2}$.' },
    { term: 'Resonance', definition: 'In a series LCR circuit, the state X_L = X_C at $\\omega_0 = 1/\\sqrt{LC}$, where Z = R and the current is greatest.' },
    { term: 'Power factor', definition: 'cos φ = R/Z, the factor in $P = VI\\cos\\varphi$.' },
    { term: 'Wattless current', definition: 'The component of the current at π/2 to the voltage, which takes no average power.' },
    { term: 'Transformer', definition: 'Two coils on one iron core that change an alternating voltage by mutual induction: $V_s/V_p = N_s/N_p$.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
