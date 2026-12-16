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
export const marker = '__chapterModule:physics:phy12-13';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-13 Nuclei (plan 2D Task 4): the 13-level ladder of master prompt §7.2, as in XII-11. Every level except Entrance
 * form draws only cbse12 items (content.test.ts, chapter.test.ts), so radioactivity, controlled fusion and the
 * neutron separation energy never reach a CBSE level or the checkpoint. Entrance form is optional. Staged until its
 * examiner signs it off. Phase B: the integer, Statement I/II, match and multi items (31–34) carry no cbse12 and join
 * no level (chapter tests and the sectionals draw them); the case study (35–37) is cbse12 and stays out of Mixed practice, which would otherwise never draw generated practice (content/src/ladderMix.test.ts); chapter tests draw it.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: inside the nucleus', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.nucleus` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 3, 8, 13), templateIds: t('size-change', 'releases-energy', 'q-sign') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('radius-from-a', 'radius-ratio', 'mass-energy-joules', 'defect-to-mev', 'mass-defect', 'size-change') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('mass-number-from-radius', 'nuclear-density', 'binding-energy', 'binding-joules', 'q-value', 'fusion-estimate') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('mass-number-from-radius', 'nuclear-density', 'mass-from-power', 'binding-energy', 'binding-joules', 'most-stable', 'q-value', 'q-sign', 'fusion-estimate', 'releases-energy') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('binding-per-nucleon', 'binding-nuclear-mass', 'fission-q', 'fission-estimate', 'fuel-energy') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 17, 18, 20, 21, 23, 24, 25, 26), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(28, 29, 30), templateIds: t('neutron-separation', 'decay-product') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(5, 16, 19, 22, 27), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('binding-per-nucleon', 'binding-nuclear-mass', 'q-value', 'fission-estimate', 'nuclear-density', 'mass-energy-joules', 'releases-energy', 'radius-ratio') },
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
    { term: 'Nucleon', definition: 'A proton or a neutron, the particles that make up a nucleus.' },
    { term: 'Atomic mass unit', definition: 'One twelfth of the mass of a carbon-12 atom: $1\\ \\text{u} = 1.660539\\times10^{-27}$ kg, equivalent to 931.5 MeV.' },
    { term: 'Mass number', definition: 'The number of nucleons in a nucleus, $A = Z + N$.' },
    { term: 'Isotopes, isobars, isotones', definition: 'Nuclides with the same $Z$, the same $A$, and the same $N$ respectively.' },
    { term: 'Mass defect', definition: 'How much lighter a nucleus is than its free nucleons: $\\Delta M = [Zm_p + (A - Z)m_n] - M$.' },
    { term: 'Binding energy', definition: 'The energy needed to separate a nucleus into its free nucleons, $E_b = \\Delta Mc^2$.' },
    { term: 'Binding energy per nucleon', definition: '$E_b/A$: how tightly each nucleon is held. It peaks near $A = 56$.' },
    { term: 'Nuclear force', definition: 'The strong, short-range, charge-independent attraction between nucleons, repulsive closer than about 0.8 fm.' },
    { term: 'Q-value', definition: 'The energy released in a reaction, (mass before − mass after) $c^2$; negative when energy must be supplied.' },
    { term: 'Nuclear fission', definition: 'The splitting of a heavy nucleus into two middle-mass nuclei, about 200 MeV for uranium-235.' },
    { term: 'Nuclear fusion', definition: 'The joining of light nuclei into a heavier one; in the Sun, four protons become a helium-4 nucleus.' },
    { term: 'Radioactivity (NCERT only)', definition: 'The spontaneous change of an unstable nucleus with the emission of α, β or γ radiation.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
