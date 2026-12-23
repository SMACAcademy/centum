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
export const marker = '__chapterModule:physics:phy11-10';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-10 Thermal Properties of Matter: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-9. Every level except the
 * Entrance form draws only cbse11 items. Entrance form is optional and holds the ten generators without cbse11 (rods with a
 * constant difference, clocks, a constant empty space, equivalent conductivity; Wien, Stefan, net radiation, Kirchhoff and
 * two on Newton's law of cooling) and the two entrance MCQs. Staged until its examiner signs it off. The Phase B items (2
 * and 18 integer, 15 match, 22 one-or-more-correct, 28 Statement I/II) carry no cbse11 and join no level; the case study
 * (36–38) is cbse11 and joins no level either, as in XI-9. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: heating ice, water and steam', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.heating` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 6, 11, 19, 23, 27, 32), templateIds: t('expansion-ratio', 'heat-share') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('scale-convert', 'scale-difference', 'gas-heating', 'rod-expansion', 'heat-needed', 'mix-water', 'melt-warm', 'heat-current') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('scale-convert', 'gas-heating', 'gas-law', 'rod-expansion', 'area-expansion', 'overflow', 'clamped-force', 'heat-needed', 'heater-time', 'mix-water', 'melt-warm', 'ice-melted', 'heat-current', 'junction-temperature') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('wrong-marks', 'gas-law', 'area-expansion', 'ring-fit', 'overflow', 'clamped-force', 'heater-time', 'gas-heat', 'find-capacity', 'ice-melted', 'rod-ratio', 'junction-temperature'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('thermometer-thread', 'gap-stress', 'mix-metal', 'ice-in-water', 'steam-heating', 'ice-box') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(5, 7, 8, 10, 12, 14, 17, 21, 24, 25, 31, 33, 39, 40), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: clocks, plates, radiation and cooling',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: {
      handwrittenIds: hw(26, 35),
      templateIds: t('constant-gap', 'clock-loss', 'constant-space', 'equivalent-conductivity', 'wien-shift', 'stefan-ratio', 'net-radiation', 'kirchhoff-emission', 'cooling-time', 'cooling-steps'),
    },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(9, 13, 16, 20, 29, 30, 34), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: {
      templateIds: t('wrong-marks', 'gas-law', 'area-expansion', 'ring-fit', 'overflow', 'thermometer-thread', 'clamped-force', 'gap-stress', 'heater-time', 'gas-heat', 'find-capacity', 'mix-metal', 'ice-melted', 'ice-in-water', 'steam-heating', 'junction-temperature', 'ice-box'),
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
    { term: 'Temperature', definition: 'A measure of how hot a body is; it decides the direction in which heat passes.' },
    { term: 'Heat', definition: 'Energy that passes from one body to another because their temperatures differ; in joules.' },
    { term: 'Ice point and steam point', definition: 'The temperatures at which pure water freezes and boils at standard atmospheric pressure.' },
    { term: 'Absolute zero', definition: 'The lowest temperature, 0 K = −273.15 °C, at which the pressure of an ideal gas would become zero.' },
    { term: 'Ideal gas', definition: 'A gas that follows PV = μRT; real gases do so when they are thin.' },
    { term: 'Coefficient of linear expansion', definition: 'The fraction by which a length grows for each kelvin, α; in K⁻¹.' },
    { term: 'Coefficient of volume expansion', definition: 'The fraction by which a volume grows for each kelvin, γ; for a solid 3α.' },
    { term: 'Anomalous expansion of water', definition: 'The shrinking of water when it is warmed from 0 °C to 4 °C.' },
    { term: 'Bimetallic strip', definition: 'Two strips of different metals joined face to face; it bends when its temperature changes.' },
    { term: 'Thermal stress', definition: 'The stress in a body whose expansion or contraction is prevented.' },
    { term: 'Heat capacity', definition: 'The heat that warms a body by one kelvin.' },
    { term: 'Specific heat capacity', definition: 'The heat that warms one kilogram of a substance by one kelvin.' },
    { term: 'Molar specific heat capacity', definition: 'The heat that warms one mole by one kelvin; for a gas Cₚ at constant pressure and Cᵥ at constant volume.' },
    { term: 'Calorimeter', definition: 'An insulated vessel in which amounts of heat are measured.' },
    { term: 'Water equivalent', definition: 'The mass of water that has the same heat capacity as a given body.' },
    { term: 'Latent heat', definition: 'The heat per unit mass that changes the state of a substance at a constant temperature.' },
    { term: 'Fusion', definition: 'Melting: the change from solid to liquid.' },
    { term: 'Vaporisation', definition: 'The change from liquid to vapour.' },
    { term: 'Sublimation', definition: 'The change from solid to vapour without a liquid state.' },
    { term: 'Regelation', definition: 'The melting of ice under pressure and its freezing again when the pressure is taken away.' },
    { term: 'Conduction', definition: 'The transfer of heat through matter that itself does not flow.' },
    { term: 'Steady state', definition: 'A state in which the temperature at each point no longer changes with time.' },
    { term: 'Thermal conductivity', definition: 'The heat per second through a unit area for a unit temperature gradient, K.' },
    { term: 'Convection', definition: 'The transfer of heat by the flow of a liquid or a gas.' },
    { term: 'Radiation', definition: 'The transfer of heat by electromagnetic waves, for which no matter is needed.' },
    { term: 'Blackbody', definition: 'A body that absorbs all the radiation that falls on it, at all wavelengths.' },
    { term: 'Emissivity', definition: 'The power radiated by a surface divided by that of a blackbody at the same temperature.' },
    { term: 'Wien’s displacement law', definition: 'The wavelength at which a blackbody radiates most is inversely proportional to its absolute temperature.' },
    { term: 'Stefan’s law', definition: 'The power radiated by each unit of area of a blackbody is proportional to the fourth power of its absolute temperature.' },
    { term: 'Newton’s law of cooling', definition: 'The rate of cooling of a body is proportional to its excess of temperature over the surroundings, if this excess is small.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
