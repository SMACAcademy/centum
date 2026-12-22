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
export const marker = '__chapterModule:physics:phy11-03';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-3 Motion in a Plane: the 13-level ladder of master prompt §7.2, as in XII-14. Every level except Entrance form
 * draws only cbse11 items, so relative velocity in a plane never reaches a board level or the checkpoint. Entrance
 * form is optional. Staged until its examiner signs it off. The Phase B items (30 integer, 31 Statement I/II, 32
 * match, 33 one-or-more-correct) carry no cbse11 and join no level; the case study (34–36) is cbse11 and stays out of
 * Mixed practice, so that level still draws generated questions. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: launch a projectile', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.projectile` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 2, 3, 4, 5, 6, 19, 25), templateIds: t('complementary-angle', 'cross-components') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('perpendicular-resultant', 'component', 'magnitude-components', 'sum-difference', 'dot-angle', 'cross-magnitude', 'time-of-flight', 'max-height', 'range', 'angular-speed', 'linear-speed', 'centripetal') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('perpendicular-resultant', 'resultant-angle', 'component', 'time-of-flight', 'max-height', 'range', 'horizontal-distance', 'centripetal-period') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('resultant-angle', 'angle-between', 'cross-components', 'velocity-from-position', 'accel-velocity', 'max-range', 'complementary-angle', 'horizontal-distance', 'centripetal-period') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('resultant-direction', 'accel-displacement', 'impact-speed', 'speed-at-time', 'height-at-distance') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 5, 7, 8, 10, 11, 14, 15, 17, 18, 20, 21, 22, 23, 26, 27), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET): relative velocity in a plane',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(29), templateIds: t('river-drift', 'river-straight', 'rain-tilt') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(9, 12, 13, 16, 24, 28), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('resultant-angle', 'component', 'angle-between', 'cross-components', 'velocity-from-position', 'time-of-flight', 'range', 'horizontal-distance', 'speed-at-time', 'centripetal') },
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
    { term: 'Scalar', definition: 'A quantity with size only, which adds as an ordinary number: mass, time, speed, work.' },
    { term: 'Vector', definition: 'A quantity with size and direction that adds by the triangle law: displacement, velocity, force.' },
    { term: 'Position vector', definition: 'The vector $\\vec{r}$ from a chosen origin to the point where a body is.' },
    { term: 'Displacement', definition: 'The change in position, $\\Delta\\vec{r}$: the straight arrow from the starting point to the end point.' },
    { term: 'Null vector', definition: 'The vector of zero magnitude, $\\vec{0} = \\vec{A} - \\vec{A}$; its direction is not defined.' },
    { term: 'Unit vector', definition: 'A vector of magnitude 1 that marks a direction: î, ĵ, k̂ along the axes, $\\hat{A} = \\vec{A}/A$ along A.' },
    { term: 'Rectangular components', definition: 'The parts $A_x = A\\cos\\theta$ and $A_y = A\\sin\\theta$ of a vector along two perpendicular axes.' },
    { term: 'Resultant', definition: 'The single vector equal to the sum of two or more vectors.' },
    { term: 'Scalar (dot) product', definition: '$\\vec{A}\\cdot\\vec{B} = AB\\cos\\theta$, a scalar; zero for perpendicular vectors.' },
    { term: 'Vector (cross) product', definition: '$\\vec{A}\\times\\vec{B}$, of magnitude $AB\\sin\\theta$, perpendicular to both by the right-hand rule.' },
    { term: 'Instantaneous velocity', definition: 'The limit of $\\Delta\\vec{r}/\\Delta t$ as $\\Delta t \\to 0$, $\\vec{v} = d\\vec{r}/dt$, along the tangent to the path.' },
    { term: 'Projectile', definition: 'A body thrown into the air and then moving under gravity alone.' },
    { term: 'Time of flight', definition: 'The time a projectile spends in the air: $2u\\sin\\theta/g$ on level ground.' },
    { term: 'Horizontal range', definition: 'The horizontal distance a projectile covers before returning to its launch level: $u^2\\sin 2\\theta/g$.' },
    { term: 'Angular speed', definition: 'The angle swept per second by the radius, $\\omega = 2\\pi/T$, in rad/s.' },
    { term: 'Centripetal acceleration', definition: 'The acceleration $v^2/R$ of uniform circular motion, directed towards the centre.' },
    { term: 'Relative velocity (Entrance)', definition: 'The velocity of A as seen from B: $\\vec{v}_{AB} = \\vec{v}_A - \\vec{v}_B$.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
