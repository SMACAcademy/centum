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
export const marker = '__chapterModule:physics:phy12-03';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-3 Current Electricity (plan 1C Tasks 9–11): the 13-level ladder of master prompt §7.2. Every level except
 * Entrance form draws only cbse12 items (content.test.ts). Entrance form is optional, so it never blocks the levels
 * after it. Staged until its examiner signs it off.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: a real cell', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.cell` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(2, 5, 10, 12, 14, 15), templateIds: t('drift-change', 'bridge-balanced', 'cell-reversed') } },
  { id: `${CH}.L05`, kind: 'easy', title: 'Easy practice', count: 6, passMark: 0.67, source: { templateIds: t('charge-time', 'ohm-v-ir', 'conductivity', 'power-v2r', 'terminal-voltage', 'junction', 'bridge-unknown', 'energy-cost') } },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('electron-count', 'wire-resistance', 'drift-speed', 'mobility', 'temp-resistance', 'heater-voltage', 'charging', 'cells-series', 'loop-two-cells', 'potential-difference') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('temp-alpha', 'internal-resistance', 'drift-speed', 'mobility', 'heater-voltage', 'cells-series', 'loop-two-cells', 'potential-difference', 'drift-change', 'cell-reversed', 'bridge-balanced') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('relaxation-time', 'temp-find-t', 'line-loss', 'cells-parallel', 'two-loop', 'internal-resistance') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26) } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(27, 28, 29, 30, 31, 32), templateIds: t('stretched-wire', 'bulbs-series', 'max-power', 'mixed-grouping', 'series-parallel', 'mixed-network', 'bridge-current', 'metre-bridge', 'metre-swap') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(1, 13, 33, 34, 35), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  { id: `${CH}.L13`, kind: 'checkpoint', title: 'Mastery checkpoint', count: 8, passMark: 0.8, source: { templateIds: t('two-loop', 'cells-parallel', 'internal-resistance', 'temp-alpha', 'drift-speed', 'heater-voltage', 'bridge-unknown', 'potential-difference') } },
];

export const pack: ChapterPack = {
  chapter,
  concepts,
  lessons,
  cards,
  handwritten,
  ladder,
  glossary: [
    { term: 'Drift velocity', definition: 'The small average velocity of free electrons along a conductor when a field acts on them.' },
    { term: 'Relaxation time', definition: 'The average time between successive collisions of a free electron, $\\tau$.' },
    { term: 'Mobility', definition: 'Drift speed per unit field, $\\mu = v_d/E$.' },
    { term: 'Emf', definition: 'The potential difference between a cell’s terminals when no current flows.' },
    { term: 'Internal resistance', definition: 'The resistance of the inside of a cell, $r$.' },
    { term: 'Ohmic', definition: 'Obeying $V = IR$ with a constant $R$.' },
    { term: 'Galvanometer', definition: 'A sensitive meter that detects small currents and their direction.' },
  ],
  labs,
  quickSheet,
  syllabus,
};

