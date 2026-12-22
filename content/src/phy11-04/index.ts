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
export const marker = '__chapterModule:physics:phy11-04';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-4 Laws of Motion: the 13-level ladder of master prompt §7.2, as in XI-2 and XI-3. Every level except Entrance
 * form draws only cbse11 items, so pseudo forces never reach a board level or the checkpoint. Entrance form is
 * optional. Staged until its examiner signs it off. The Phase B items (32 integer, 33 Statement I/II, 34 match,
 * 35 one-or-more-correct) carry no cbse11 and join no level; the case study (29–31) is cbse11 and joins no level
 * either, as in XI-2. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: forces, friction and motion', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.forces` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 3, 6, 8, 11, 15, 18, 19, 21, 23, 28), templateIds: t('force-ratio') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('force-from-accel', 'impulse-rebound', 'recoil', 'incline-normal', 'slide-distance', 'centripetal-force', 'lift-reading') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('force-from-accel', 'impulse-rebound', 'recoil', 'incline-normal', 'slide-distance', 'centripetal-force', 'lift-reading', 'level-road-speed') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: { templateIds: t('bat-force', 'stick-together', 'two-strings', 'friction-force', 'repose-plank', 'level-road-speed', 'banking-speed', 'banking-angle', 'contact-force', 'atwood', 'force-ratio') },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('incline-slide', 'banked-max-speed', 'table-pulley') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 5, 7, 9, 12, 13, 14, 16, 17, 20, 22, 24, 25, 26), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE Advanced): pseudo forces',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(36), templateIds: t('pendulum-car', 'wedge-hold') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(3, 4, 10, 19, 21, 27), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('force-from-accel', 'bat-force', 'stick-together', 'two-strings', 'friction-force', 'incline-slide', 'level-road-speed', 'banking-speed', 'atwood', 'lift-reading') },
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
    { term: 'Force', definition: 'A push or a pull; a net force changes a body’s velocity. Unit: the newton, 1 N = 1 kg m s⁻².' },
    { term: 'Inertia', definition: 'The tendency of a body to keep its velocity; its measure is the body’s mass.' },
    { term: 'Momentum', definition: 'Mass times velocity, $\\vec{p} = m\\vec{v}$, in kg m s⁻¹.' },
    { term: 'Impulse', definition: 'Force times the time it acts, equal to the change in momentum; the area under an F–t graph, in N s.' },
    { term: 'Action and reaction', definition: 'The two equal and opposite forces that two bodies exert on each other, one on each body.' },
    { term: 'Recoil', definition: 'The backward motion of a gun or thrower, set by the conservation of momentum.' },
    { term: 'Equilibrium', definition: 'The state of a particle with zero net force on it: at rest or moving at a constant velocity.' },
    { term: 'Free-body diagram', definition: 'A sketch of one body showing every force on it, and only those.' },
    { term: 'Normal force', definition: 'The push of a surface on a body, at right angles to the surface.' },
    { term: 'Tension', definition: 'The pull of a string or rope along its length.' },
    { term: 'Static friction', definition: 'Friction between surfaces that are not sliding; it matches the applied force up to the limit μs N.' },
    { term: 'Kinetic friction', definition: 'Friction between sliding surfaces, μk N, usually smaller than the limit of static friction.' },
    { term: 'Angle of repose', definition: 'The angle of a slope at which a body on it just starts to slide; tan θ = μs.' },
    { term: 'Rolling friction', definition: 'The resistance to a body rolling without slipping; much smaller than sliding friction.' },
    { term: 'Lubrication', definition: 'Putting oil or grease between surfaces to keep them apart and cut friction.' },
    { term: 'Centripetal force', definition: 'The net force towards the centre needed for circular motion, mv²/r, supplied by a real force.' },
    { term: 'Banking', definition: 'Tilting a curved road inwards so that the normal force helps turn vehicles.' },
    { term: 'Apparent weight', definition: 'The reading of a scale, which is the normal force on the body; m(g + a) in a lift accelerating upwards at a.' },
    { term: 'Pseudo force (Entrance)', definition: 'The force −m a₀ added to every body when working in a frame that accelerates at a₀.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
