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
export const marker = '__chapterModule:physics:phy11-06';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-6 Systems of Particles and Rotational Motion: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-5.
 * Every level except Entrance form draws only cbse11 items. Entrance form is optional and holds the entrance-form
 * generators (a hole in a disc, a bursting shell, a jump on to a platform, the axes theorems, rolling) and the two
 * entrance MCQs. Staged until its examiner signs it off. The Phase B items (31 integer, 32 Statement I/II, 33 match,
 * 34 one-or-more-correct) carry no cbse11 and join no level; the case study (28–30) is cbse11 and joins no level
 * either, as in XI-5. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: the balance point', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.com` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 4, 8, 10, 12, 17, 23, 25), templateIds: t('omega-cross') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('cm-two', 'cm-velocity', 'rim-speed', 'torque-spanner', 'see-saw', 'mi-particles', 'rot-alpha', 'shaft-power', 'l-spin', 'arms-in') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('cm-two', 'cm-velocity', 'rim-speed', 'torque-spanner', 'see-saw', 'mi-particles', 'rot-alpha', 'shaft-power', 'arms-in', 'cord-wheel') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('cm-rod-load', 'omega-cross', 'torque-vector', 'l-particle', 'beam-reaction', 'gyration', 'rev-count', 'rot-stop', 'cord-wheel', 'disc-drop') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('boat-walk', 'ladder', 'block-pulley', 'arms-work') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 3, 6, 7, 9, 11, 13, 15, 16, 18, 19, 22, 24, 26, 27), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: axes theorems, rolling and more',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(35, 36), templateIds: t('cm-hole', 'burst-range', 'child-jump', 'axis-parallel', 'sheet-axis', 'roll-ke', 'roll-speed') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(5, 14, 20, 21), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('cm-rod-load', 'boat-walk', 'torque-spanner', 'l-particle', 'beam-reaction', 'ladder', 'mi-particles', 'rev-count', 'cord-wheel', 'block-pulley', 'disc-drop', 'arms-work') },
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
    { term: 'System of particles', definition: 'A group of particles considered together; forces between them are internal, all others external.' },
    { term: 'Centre of mass', definition: 'The mass-weighted average position of a system, X = Σmx/Σm; it moves as if all the mass and all the external force were there.' },
    { term: 'Rigid body', definition: 'A body whose particles keep fixed distances from one another.' },
    { term: 'Internal force', definition: 'A force that one part of a system exerts on another part of it; internal forces add to zero.' },
    { term: 'Translation', definition: 'Motion in which all the particles of a body have the same velocity at each instant.' },
    { term: 'Axis of rotation', definition: 'The fixed line about which every particle of a turning body moves in a circle.' },
    { term: 'Angular velocity', definition: 'The rate of change of the angle turned, ω = dθ/dt, in rad/s; a vector along the axis by the right-hand rule.' },
    { term: 'Angular acceleration', definition: 'The rate of change of angular velocity, α = dω/dt, in rad/s².' },
    { term: 'Torque', definition: 'The turning effect of a force about a point, τ = r × F, also called the moment of the force; in N m.' },
    { term: 'Moment arm', definition: 'The perpendicular distance of the line of action of a force from the axis or point.' },
    { term: 'Couple', definition: 'Two equal and opposite forces along different parallel lines; it has a torque but no net force.' },
    { term: 'Angular momentum', definition: 'l = r × p for a particle about a point; L = Iω for a body about a fixed axis; in kg m²/s.' },
    { term: 'Conservation of angular momentum', definition: 'With no external torque, the total angular momentum of a system does not change.' },
    { term: 'Mechanical equilibrium', definition: 'The state of a body whose linear and angular momenta are both constant: no net force and no net torque.' },
    { term: 'Principle of moments', definition: 'For a balanced lever, load × load arm = effort × effort arm.' },
    { term: 'Fulcrum', definition: 'The pivot about which a lever turns.' },
    { term: 'Centre of gravity', definition: 'The point about which the weights of all the parts of a body have no total torque; with uniform g it is the centre of mass.' },
    { term: 'Moment of inertia', definition: 'I = Σmr² about an axis; the rotational partner of mass, in kg m².' },
    { term: 'Radius of gyration', definition: 'The distance k from the axis at which the whole mass of a body could sit and give the same moment of inertia: I = Mk².' },
    { term: 'Flywheel', definition: 'A heavy wheel with a large moment of inertia that evens out the speed of a machine.' },
    { term: 'Parallel axes theorem', definition: 'I = I_cm + Md², for any body and an axis at a distance d from the parallel axis through the centre of mass (JEE, NEET).' },
    { term: 'Perpendicular axes theorem', definition: 'I_z = Iₓ + I_y for a flat body, with x and y in its plane and z at right angles to it (JEE, NEET).' },
    { term: 'Rolling without slipping', definition: 'Motion in which the point of contact is at rest for an instant, so that v = ωR for the centre (JEE Advanced).' },
  ],
  labs,
  quickSheet,
  syllabus,
};
