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
export const marker = '__chapterModule:physics:phy11-05';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-5 Work, Energy and Power: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-4. Every level except
 * Entrance form draws only cbse11 items. Entrance form is optional and holds the entrance-form generators (the
 * hanging chain, a spring with friction, the string going slack) and the rod-or-string MCQ. Staged until its examiner
 * signs it off. The Phase B items (32 integer, 33 Statement I/II, 34 match, 35 one-or-more-correct) carry no cbse11
 * and join no level; the case study (29–31) is cbse11 and joins no level either, as in XI-4. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: energy on a slope', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.energy` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 6, 12, 16, 18, 21, 22, 26), templateIds: t('ke-ratio') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('work-angle', 'ke-basic', 'stop-force', 'pe-change', 'spring-pe', 'slide-speed', 'power-lift') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('work-angle', 'ke-basic', 'stop-force', 'pe-change', 'spring-pe', 'slide-speed', 'power-lift', 'friction-speed') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('dot-work', 'area-work', 'ke-ratio', 'friction-speed', 'force-from-pe', 'spring-extra', 'spring-compression', 'speed-at-height', 'friction-loss', 'elastic-1d', 'stick-ke-loss', 'vc-least-speed'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('graph-speed', 'power-slope', 'collision-2d', 'vc-top-tension') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 3, 5, 7, 8, 9, 11, 13, 14, 17, 19, 20, 23, 24, 27, 28), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: chains, springs and slack strings',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(36), templateIds: t('chain-pull', 'spring-friction', 'string-slack') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(4, 10, 15, 25), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('work-angle', 'area-work', 'friction-speed', 'spring-compression', 'speed-at-height', 'power-slope', 'elastic-1d', 'stick-ke-loss', 'collision-2d', 'vc-least-speed') },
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
    { term: 'Work', definition: 'The scalar product of a force and the displacement of the body it acts on, W = F·d = Fd cos θ; in joules, 1 J = 1 N m.' },
    { term: 'Joule', definition: 'The SI unit of work and energy: the work done when a force of 1 N moves a body 1 m along itself.' },
    { term: 'Scalar product', definition: 'A·B = AB cos θ = AₓBₓ + A_yB_y + A_zB_z; a scalar.' },
    { term: 'Force–displacement graph', definition: 'A graph of the force along the motion against position; the area under it is the work done.' },
    { term: 'Energy', definition: 'The capacity to do work, in joules.' },
    { term: 'Kinetic energy', definition: 'The energy of motion, ½mv² = p²/(2m).' },
    { term: 'Work–energy theorem', definition: 'The net work done on a body equals the change in its kinetic energy.' },
    { term: 'Potential energy', definition: 'Energy stored because of position or configuration, defined for a conservative force by ΔU = −W; mgh near the Earth, from a chosen zero.' },
    { term: 'Conservative force', definition: 'A force whose work depends only on the start and end points, so it is zero round any closed path.' },
    { term: 'Non-conservative force', definition: 'A force, such as friction, whose work depends on the path and turns mechanical energy into heat.' },
    { term: 'Mechanical energy', definition: 'The sum K + U of kinetic and potential energy; constant when only conservative forces work.' },
    { term: 'Spring constant', definition: 'The force per unit stretch of a spring, k in F = −kx; in N/m.' },
    { term: 'Elastic potential energy', definition: 'The energy stored in a stretched or compressed spring, ½kx².' },
    { term: 'Power', definition: 'The rate of doing work, P = W/t = F·v; in watts, 1 W = 1 J/s.' },
    { term: 'Kilowatt hour', definition: 'A unit of energy: 1 kW for one hour, 3.6 × 10⁶ J.' },
    { term: 'Horsepower', definition: 'An older unit of power, about 746 W.' },
    { term: 'Collision', definition: 'A short, strong interaction between bodies, during which their total momentum is conserved.' },
    { term: 'Elastic collision', definition: 'A collision in which the total kinetic energy is conserved as well as momentum.' },
    { term: 'Inelastic collision', definition: 'A collision in which some kinetic energy becomes heat, sound or deformation.' },
    { term: 'Perfectly inelastic collision', definition: 'An inelastic collision in which the bodies stick together; the kinetic-energy loss is greatest.' },
    { term: 'Head-on collision', definition: 'A collision in which the bodies move along the same straight line before and after.' },
    { term: 'Vertical circle', definition: 'Circular motion in a vertical plane, in which gravity changes the speed; a string needs at least √(gr) at the top.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
