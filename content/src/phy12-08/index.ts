import type { ChapterPack, LevelSpec } from '@centum/content-schema';
import { cards } from './cards';
import { CH, chapter, concepts } from './concepts';
import { handwritten } from './handwritten';
import { lessons } from './lessons';
import { quickSheet } from './quick-sheet';
import { syllabus } from './syllabus';
import { templates } from './templates';

export { templates };

/**
 * Lets the build find this chapter's code chunks for its offline pack (scripts/build-sw.mjs, plan 1D Task 2). It
 * stays in the bundle because the registry's `load()` hands the whole module on; nothing else may name it.
 */
export const marker = '__chapterModule:physics:phy12-08';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-8 Electromagnetic Waves (plan 2A Task 4): the standard ladder without a Discover level, because the chapter has
 * a storyboard instead of a lab. The lesson and cards lead, and are always open (isUnlocked). Every level except
 * Entrance form draws only cbse12 items (content.test.ts); Entrance form is optional, so it never blocks the levels
 * after it. Staged until its examiner signs it off. Board form names `stages: ['board']` as well as its hand-written
 * items: a source with no template filter matches every template, Entrance ones included, whenever the hand-written
 * list falls short of the count (rulings-2-phy12-08 R2-03).
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L02`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(2, 5, 8, 12, 13), templateIds: t('band-use', 'band-from-wavelength', 'source-frequency') } },
  { id: `${CH}.L04`, kind: 'easy', title: 'Easy practice', count: 6, passMark: 0.67, source: { templateIds: t('wavelength-from-frequency', 'frequency-from-wavelength', 'source-frequency', 'b-from-e', 'band-from-wavelength', 'band-use') } },
  {
    id: `${CH}.L05`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('e-from-b', 'wave-equation', 'medium-speed', 'radar-echo', 'band-from-frequency', 'e-b-direction', 'spectrum-order') },
  },
  {
    id: `${CH}.L06`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('e-from-b', 'wave-equation', 'medium-speed', 'radar-echo', 'band-from-frequency', 'e-b-direction', 'spectrum-order', 'b-from-e') },
  },
  { id: `${CH}.L07`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('tuning-band', 'wave-equation-band', 'field-vector', 'wave-equation', 'medium-speed', 'e-from-b') } },
  { id: `${CH}.L08`, kind: 'board', title: 'Board form: explanations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(1, 3, 4, 6, 7, 9, 11, 14, 15, 16, 17, 18, 19, 20, 21), stages: ['board'] } },
  {
    id: `${CH}.L09`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(22, 23, 24), templateIds: t('id-field-rate', 'id-capacitor', 'b-between-plates', 'c-from-constants', 'energy-density', 'intensity') },
  },
  { id: `${CH}.L10`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(10, 13), stages: ['practice', 'board'] } },
  { id: `${CH}.L11`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  { id: `${CH}.L12`, kind: 'checkpoint', title: 'Mastery checkpoint', count: 8, passMark: 0.8, source: { templateIds: t('e-from-b', 'wave-equation', 'medium-speed', 'tuning-band', 'field-vector', 'band-from-frequency', 'spectrum-order', 'wave-equation-band') } },
];

export const pack: ChapterPack = {
  chapter,
  concepts,
  lessons,
  cards,
  handwritten,
  ladder,
  glossary: [
    { term: 'Displacement current', definition: 'ε₀ times the rate of change of electric flux, $i_d = \\varepsilon_0\\,d\\Phi_E/dt$; a source of magnetic field.' },
    { term: 'Conduction current', definition: 'The current carried by moving charges in a conductor.' },
    { term: 'Ampère–Maxwell law', definition: 'Ampère’s circuital law with the displacement current added to the conduction current.' },
    { term: 'Transverse wave', definition: 'A wave whose oscillations are at right angles to its direction of travel.' },
    { term: 'Wave number', definition: '$k = 2\\pi/\\lambda$, the phase change per metre.' },
    { term: 'Electromagnetic spectrum', definition: 'The whole range of electromagnetic waves, ordered by wavelength or frequency.' },
    { term: 'Intensity', definition: 'Energy crossing unit area per second, in W m⁻².' },
  ],
  labs: [],
  quickSheet,
  syllabus,
};
