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
export const marker = '__chapterModule:physics:phy12-10';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-10 Wave Optics (plan 2A Task 4): the 13-level ladder of master prompt §7.2, as in XII-3. Every level except
 * Entrance form draws only cbse12 items (content.test.ts, chapter.test.ts), so polarisation and Brewster's law never
 * reach a CBSE level or the checkpoint. Entrance form is optional. Staged until its examiner signs it off.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: two slits and one', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.ydse` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 3, 6, 10, 12, 13, 15, 17), templateIds: t('bright-or-dark', 'intensity-cases', 'central-width-change') } },
  { id: `${CH}.L05`, kind: 'easy', title: 'Easy practice', count: 6, passMark: 0.67, source: { templateIds: t('speed-in-medium', 'wavelength-in-medium', 'path-phase', 'fringe-width', 'nth-bright', 'slit-minimum-angle', 'bright-or-dark', 'intensity-cases') } },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('frequency-in-medium', 'huygens-construction', 'nth-dark', 'fringe-in-medium', 'intensity-at-point', 'minimum-on-screen', 'angular-fringe-width', 'wavelength-from-fringes') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('wavelength-from-fringes', 'fringe-change', 'nth-dark', 'intensity-at-point', 'huygens-construction', 'minimum-on-screen', 'angular-fringe-width', 'frequency-in-medium', 'fringe-in-medium', 'central-width-change') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('coinciding-fringes', 'fringe-separation', 'intensity-at-height', 'fringe-change', 'wavelength-from-fringes', 'huygens-construction') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: proofs and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 4, 5, 7, 8, 9, 11, 14, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26) } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(27, 28, 29, 30, 31, 32), templateIds: t('unequal-slits', 'sheet-shift', 'central-width', 'malus', 'three-polaroids', 'brewster-angle', 'brewster-speed') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(2, 9, 37, 38, 39), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  { id: `${CH}.L13`, kind: 'checkpoint', title: 'Mastery checkpoint', count: 8, passMark: 0.8, source: { templateIds: t('coinciding-fringes', 'fringe-width', 'nth-dark', 'wavelength-from-fringes', 'fringe-in-medium', 'intensity-at-point', 'huygens-construction', 'minimum-on-screen') } },
];

export const pack: ChapterPack = {
  chapter,
  concepts,
  lessons,
  cards,
  handwritten,
  ladder,
  glossary: [
    { term: 'Wavefront', definition: 'A surface on which every point of a wave oscillates in the same phase.' },
    { term: 'Secondary wavelet', definition: 'In Huygens’ construction, the small spherical wave sent out by each point of a wavefront.' },
    { term: 'Coherent sources', definition: 'Sources with a constant phase difference, which give a steady interference pattern.' },
    { term: 'Path difference', definition: 'The difference between the distances two waves travel to a point, $\\Delta$; the phase difference is $2\\pi\\Delta/\\lambda$.' },
    { term: 'Fringe width', definition: 'The distance between neighbouring bright (or dark) fringes, $\\beta = \\lambda D/d$.' },
    { term: 'Diffraction', definition: 'The spreading of a wave round an obstacle or through an opening into the region of geometrical shadow.' },
    { term: 'Central maximum', definition: 'The broad bright band at the centre of a single-slit pattern, between the first minima.' },
    { term: 'Polaroid (Entrance)', definition: 'A sheet that passes only the component of the electric field along its pass-axis.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
