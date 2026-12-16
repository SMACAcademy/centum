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
export const marker = '__chapterModule:physics:phy12-09';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-9 Ray Optics and Optical Instruments (plan 2A Task 4): the 13-level ladder of master prompt §7.2, as in XII-3.
 * Every level except Entrance form draws only cbse12 items (content.test.ts). Entrance form is optional, so it never
 * blocks the levels after it. Staged until its examiner signs it off.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: mirrors, lenses and prisms', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.mirrors-lenses` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(2, 4, 7, 10, 12, 14, 17), templateIds: t('mirror-nature', 'lens-nature', 'tir-check') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('mirror-focal', 'light-speed', 'critical-index', 'lens-focal-uv', 'lens-power', 'prism-deviation', 'thin-prism', 'magnifier', 'telescope') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('mirror-image', 'lens-image', 'apparent-depth', 'surface-image', 'lens-maker-f', 'contact-pair', 'microscope') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('mirror-image', 'mirror-height', 'apparent-depth', 'slab-shift', 'tir-check', 'surface-image', 'lens-image', 'lens-height', 'lens-maker-f', 'contact-pair', 'prism-index', 'microscope', 'telescope-near') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('mirror-object', 'lens-maker-n', 'contact-image', 'microscope-object', 'telescope-image') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28) } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(29, 30), templateIds: t('light-circle', 'lens-in-liquid', 'two-lens', 'displacement') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(5, 13, 35, 36, 37), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('mirror-image', 'lens-image', 'contact-image', 'microscope-object', 'telescope-image', 'mirror-object', 'prism-index', 'lens-maker-f') },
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
    { term: 'Pole', definition: 'The middle point of a spherical mirror, from which its distances are measured.' },
    { term: 'Principal focus', definition: 'The point where rays parallel and close to the axis meet, or seem to come from, after reflection or refraction.' },
    { term: 'Paraxial rays', definition: 'Rays close to the principal axis and at small angles to it.' },
    { term: 'Real image', definition: 'An image where the light really meets; it can be caught on a screen.' },
    { term: 'Virtual image', definition: 'An image the light only seems to come from.' },
    { term: 'Critical angle', definition: 'The angle of incidence in the denser medium for which the angle of refraction is 90°: $\\sin C = 1/n$ into air.' },
    { term: 'Dioptre', definition: 'The unit of the power of a lens: $1\\,\\text{D} = 1\\,\\text{m}^{-1}$.' },
    { term: 'Angle of minimum deviation', definition: 'The least angle through which a prism turns a ray, when it passes symmetrically.' },
    { term: 'Normal adjustment', definition: 'An instrument set so that the final image is at infinity, for a relaxed eye.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
