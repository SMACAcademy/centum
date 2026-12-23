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
export const marker = '__chapterModule:physics:phy11-07';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-7 Gravitation: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-6. Every level except Entrance form draws
 * only cbse11 items. Entrance form is optional and holds the four entrance-form generators (g from a density, a depth
 * and a height with the same g, the greatest height of a fast body, a synchronous orbit) and the two entrance MCQs.
 * Staged until its examiner signs it off. The Phase B items (31 integer, 32 Statement I/II, 33 match, 34
 * one-or-more-correct) carry no cbse11 and join no level; the case study (28–30) is cbse11 and joins no level either, as
 * in XI-6. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: throw a body into orbit', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.orbits` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 4, 9, 17, 22, 25), templateIds: t('force-change', 'orbit-ratio', 'energy-shares') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('kepler-period', 'force-spheres', 'force-change', 'planet-g', 'small-height', 'g-depth', 'potential-two', 'escape-planet', 'orbit-ratio', 'energy-shares') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('kepler-period', 'force-spheres', 'planet-g', 'small-height', 'g-depth', 'potential-two', 'escape-planet', 'orbit-ratio', 'g-height', 'orbit-speed') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('ellipse-speed', 'net-force', 'shell-core', 'planet-mass', 'g-height', 'height-for-g', 'pe-system', 'potential-height', 'escape-ratio', 'orbit-speed', 'satellite-energy') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('pe-raise', 'null-point', 'leftover-speed', 'orbit-period', 'mass-from-orbit', 'raise-orbit') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 3, 5, 7, 8, 10, 11, 14, 15, 16, 18, 19, 21, 23, 24, 26, 27), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: density, depth, great heights and 24-hour orbits',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(35, 36), templateIds: t('density-g', 'depth-height', 'rise-height', 'synchronous') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(6, 12, 13, 20), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('kepler-period', 'net-force', 'shell-core', 'planet-mass', 'planet-g', 'height-for-g', 'g-depth', 'pe-raise', 'null-point', 'escape-ratio', 'orbit-period', 'satellite-energy') },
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
    { term: 'Gravitation', definition: 'The attraction of every particle of matter for every other, F = Gm₁m₂/r² along the line joining them.' },
    { term: 'Universal gravitational constant', definition: 'G = 6.67 × 10⁻¹¹ N m²/kg², the same for all bodies, distances and places.' },
    { term: 'Ellipse', definition: 'A closed oval curve; the sum of the distances of each of its points from two fixed points, the foci, is the same.' },
    { term: 'Focus', definition: 'One of the two fixed points that define an ellipse; the Sun is at one focus of a planet’s orbit.' },
    { term: 'Semi-major axis', definition: 'Half of the longest line through an ellipse; for a circle it is the radius.' },
    { term: 'Perihelion', definition: 'The point of a planet’s orbit nearest the Sun, where the planet is fastest.' },
    { term: 'Aphelion', definition: 'The point of a planet’s orbit farthest from the Sun, where the planet is slowest.' },
    { term: 'Central force', definition: 'A force that always points towards or away from one fixed point; it has no torque about that point.' },
    { term: 'Principle of superposition', definition: 'The force of many bodies on one is the vector sum of the forces that each would exert alone.' },
    { term: 'Spherical shell', definition: 'A thin hollow sphere; if uniform, it pulls outside bodies as if its mass were at the centre and inside bodies not at all.' },
    { term: 'Acceleration due to gravity', definition: 'The acceleration g of a freely falling body, GM/R² at the surface of a planet; in m/s².' },
    { term: 'Weight', definition: 'The pull of a planet on a body, mg, in newtons; it changes with g, while the mass does not.' },
    { term: 'Gravitational field', definition: 'The gravitational force on a unit mass at a point, in N/kg; a vector.' },
    { term: 'Gravitational potential energy', definition: 'The energy that masses have because of their distance from one another, U = −GMm/r with the zero at infinity.' },
    { term: 'Gravitational potential', definition: 'The gravitational potential energy of a unit mass at a point, V = −GM/r with the zero at infinity; in J/kg.' },
    { term: 'Escape speed', definition: 'The smallest speed with which a body thrown from a place never falls back, √(2gR) from the surface of a planet.' },
    { term: 'Satellite', definition: 'A body, natural or artificial, that goes round a planet under the planet’s pull.' },
    { term: 'Period', definition: 'The time a body takes to go once round its orbit.' },
    { term: 'Weightlessness', definition: 'The state of a body on which no surface presses because it and its surroundings fall with the same acceleration.' },
    { term: 'Bound body', definition: 'A body whose total energy is negative, with the zero at infinity, so that it cannot escape by itself.' },
    { term: 'Geostationary satellite', definition: 'A satellite above the equator that goes round from west to east in 24 hours and so stays above one place (JEE Advanced).' },
  ],
  labs,
  quickSheet,
  syllabus,
};
