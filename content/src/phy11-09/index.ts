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
export const marker = '__chapterModule:physics:phy11-09';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-9 Mechanical Properties of Fluids: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-8. Every level except
 * Entrance form draws only cbse11 items. Entrance form is optional and holds the eight generators without cbse11 (two on
 * buoyancy; the range of a jet, the Venturi tube, a block on an oil film, a drop that divides, the ratio of two bubbles,
 * unequal capillaries) and the two entrance MCQs. Staged until its examiner signs it off. The Phase B items (9
 * one-or-more-correct, 18 Statement I/II, 20 match, 32 integer) carry no cbse11 and join no level; the case study (36–38)
 * is cbse11 and joins no level either, as in XI-8. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: pressure in a tank', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.tank` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 10, 19, 21, 24, 27, 30), templateIds: t('terminal-ratio', 'capillary-ratio') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('table-legs', 'piston-travel', 'pipe-speed', 'plate-drag', 'reynolds-number', 'film-pull', 'excess-pressure') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('depth-pressure', 'gauge-depth', 'brake-force', 'shower-head', 'level-pipe', 'efflux-speed', 'plate-drag', 'terminal-speed', 'reynolds-number', 'excess-pressure', 'capillary-rise') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('depth-pressure', 'gauge-depth', 'manometer', 'hydraulic-lift', 'brake-force', 'shower-head', 'level-pipe', 'efflux-speed', 'wing-lift', 'terminal-speed', 'terminal-ratio', 'critical-speed', 'bubble-work', 'capillary-rise', 'capillary-ratio'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('u-tube', 'rising-pipe', 'viscosity-from-fall', 'bubble-depth') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 4, 6, 7, 11, 12, 14, 15, 16, 22, 25, 26, 28, 29, 31, 33), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: jets, Venturi tubes, floating bodies, drops and unequal tubes',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(8, 23), templateIds: t('interface-float', 'liquid-density', 'jet-range', 'venturi', 'plate-slope', 'drop-split', 'bubble-ratio', 'level-difference') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(3, 5, 13, 17, 34, 35), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: {
      templateIds: t('depth-pressure', 'gauge-depth', 'u-tube', 'manometer', 'hydraulic-lift', 'brake-force', 'shower-head', 'level-pipe', 'rising-pipe', 'efflux-speed', 'wing-lift', 'terminal-speed', 'viscosity-from-fall', 'critical-speed', 'bubble-work', 'bubble-depth', 'capillary-rise'),
    },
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
    { term: 'Fluid', definition: 'A substance that flows: a liquid or a gas.' },
    { term: 'Pressure', definition: 'The force at right angles to a surface per unit area; in N/m² or pascal (Pa).' },
    { term: 'Density', definition: 'Mass per unit volume, in kg/m³.' },
    { term: 'Relative density', definition: 'The density of a substance divided by that of water at 4 °C; a pure number.' },
    { term: 'Absolute pressure', definition: 'The full pressure at a point, counted from a perfect vacuum.' },
    { term: 'Gauge pressure', definition: 'The absolute pressure minus the pressure of the atmosphere.' },
    { term: 'Barometer', definition: 'An instrument that measures the pressure of the atmosphere by the height of a column of mercury.' },
    { term: 'Manometer', definition: 'A U-tube with a liquid that compares the pressure of a gas with that of the air.' },
    { term: 'Pascal’s law', definition: 'A change of pressure applied to an enclosed fluid at rest is transmitted undiminished to every part of it and to the walls.' },
    { term: 'Upthrust', definition: 'The upward force of a fluid on a body in it; it equals the weight of the fluid displaced. Also called buoyant force.' },
    { term: 'Steady flow', definition: 'A flow in which the velocity at each fixed point does not change with time.' },
    { term: 'Streamline', definition: 'A curve whose tangent at each point gives the direction of the velocity of the fluid there.' },
    { term: 'Turbulent flow', definition: 'An irregular flow with eddies, in which the velocity at a point changes all the time.' },
    { term: 'Equation of continuity', definition: 'For a liquid in steady flow, area × speed is the same at every section of a tube of flow.' },
    { term: 'Bernoulli’s principle', definition: 'In the steady flow of a fluid without viscosity that cannot be compressed, P + ½ρv² + ρgh is constant along a streamline.' },
    { term: 'Speed of efflux', definition: 'The speed with which a liquid leaves a hole in a tank; √(2gh) for a small hole at the depth h.' },
    { term: 'Venturi tube', definition: 'A tube with a narrow throat, used to find the speed of a flow from a fall of pressure.' },
    { term: 'Dynamic lift', definition: 'The force on a body that moves through a fluid with different speeds on its two sides.' },
    { term: 'Magnus effect', definition: 'The dynamic lift on a spinning ball or cylinder.' },
    { term: 'Viscosity', definition: 'The internal friction between the layers of a fluid that slide over each other.' },
    { term: 'Coefficient of viscosity', definition: 'Shearing stress divided by strain rate, η; in Pa s.' },
    { term: 'Terminal velocity', definition: 'The constant velocity of a body that falls through a fluid when its weight is balanced by the upthrust and the drag.' },
    { term: 'Critical velocity', definition: 'The largest average velocity at which the flow of a liquid in a pipe can stay streamline.' },
    { term: 'Reynolds number', definition: 'The pure number ρvd/η, which compares the inertia of a flow with its viscosity.' },
    { term: 'Surface tension', definition: 'The force per unit length along the surface of a liquid, equal to the surface energy per unit area; in N/m or J/m².' },
    { term: 'Angle of contact', definition: 'The angle inside a liquid between a solid and the tangent to the liquid surface where they meet.' },
    { term: 'Meniscus', definition: 'The curved surface of a liquid in a tube.' },
    { term: 'Excess pressure', definition: 'The pressure on the inner side of a curved liquid surface minus that on its outer side.' },
    { term: 'Capillary rise', definition: 'The rise of a liquid that wets the wall of a narrow tube above the level outside.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
