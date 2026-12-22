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
export const marker = '__chapterModule:physics:phy11-02';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-2 Motion in a Straight Line: the 13-level ladder of master prompt §7.2, as in XI-3. Every level except Entrance
 * form draws only cbse11 items, so relative velocity never reaches a board level or the checkpoint. Entrance form is
 * optional. Staged until its examiner signs it off. The Phase B items (23 Statement I/II, 27 integer, 33
 * one-or-more-correct, 34 match) carry no cbse11 and join no level; the case study (28–30) is cbse11 and joins no
 * level either, as in XI-3. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: position, velocity and acceleration', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.motion` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 3, 4, 7, 10, 12, 15, 24), templateIds: t('odd-ratio', 'stopping-ratio') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('displacement-distance', 'average-speed-times', 'xt-slope', 'average-acceleration', 'final-velocity', 'distance-accelerating', 'drop-time', 'throw-up') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('average-speed-times', 'xt-slope', 'average-acceleration', 'final-velocity', 'distance-accelerating', 'drop-time', 'throw-up', 'v-squared') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('average-speed-equal-distances', 'velocity-from-x', 'accel-from-x', 'vt-area', 'velocity-from-accel', 'v-squared', 'stopping-distance', 'odd-ratio', 'stopping-ratio') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('displacement-from-velocity', 'nth-second', 'ball-from-roof', 'reaction-distance') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 5, 8, 11, 13, 16, 17, 18, 19, 21, 25, 31, 35), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET): relative velocity',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(32), templateIds: t('trains-cross', 'overtake', 'catch-up') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(6, 9, 14, 20, 22, 26), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('average-speed-equal-distances', 'velocity-from-x', 'average-acceleration', 'vt-area', 'velocity-from-accel', 'distance-accelerating', 'v-squared', 'drop-time', 'ball-from-roof', 'stopping-distance') },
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
    { term: 'Frame of reference', definition: 'An origin, an axis with a chosen positive direction, and a clock, from which positions and times are measured.' },
    { term: 'Point object', definition: 'A body treated as a single point because its size is small next to the distance it moves.' },
    { term: 'Position', definition: 'The signed coordinate x of a body on a straight line, measured from the origin of a frame.' },
    { term: 'Displacement', definition: 'The change in position, $\\Delta x = x_2 - x_1$; it can be positive, negative or zero.' },
    { term: 'Path length', definition: 'The total distance covered along the path; never negative and never less than the size of the displacement.' },
    { term: 'Uniform motion', definition: 'Motion with equal displacements in every pair of equal time intervals.' },
    { term: 'Average velocity', definition: 'Displacement divided by the time taken, $\\Delta x/\\Delta t$.' },
    { term: 'Average speed', definition: 'Path length divided by the time taken.' },
    { term: 'Instantaneous velocity', definition: 'The limit of $\\Delta x/\\Delta t$ as $\\Delta t \\to 0$, $v = dx/dt$: the slope of the x–t graph.' },
    { term: 'Acceleration', definition: 'The rate of change of velocity, $a = dv/dt$, in m s⁻².' },
    { term: 'Uniformly accelerated motion', definition: 'Straight-line motion with a constant acceleration; its v–t graph is a straight line.' },
    { term: 'Free fall', definition: 'Motion under gravity alone, with acceleration g = 9.8 m s⁻² downwards when air resistance is negligible.' },
    { term: 'Reaction time', definition: 'The time between seeing a signal and acting on it, during which a vehicle keeps its speed.' },
    { term: 'Stopping distance', definition: 'The reaction distance $u\\,t_r$ plus the braking distance $u^2/(2a)$.' },
    { term: 'Relative velocity (Entrance)', definition: 'The velocity of A as seen from B: $v_{AB} = v_A - v_B$.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
