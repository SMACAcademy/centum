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
export const marker = '__chapterModule:physics:phy11-11';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-11 Thermodynamics: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-10. Every level except the Entrance form
 * draws only cbse11 items. Entrance form is optional and holds the ten generators without cbse11 (heat at a constant
 * pressure and at a constant volume; the bulk modulus of a gas; three on engines and refrigerators; four on Carnot) and the
 * two JEE Advanced MCQs. Staged until its examiner signs it off. The Phase B items (10 and 22 integer, 20 Statement I/II, 21
 * match, 24 one-or-more-correct) carry no cbse11 and join no level; the case study (36–38) is cbse11 and joins no level
 * either, as in XI-10. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: a gas, a piston and a flame', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.gas` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 3, 6, 11, 14, 17, 23, 30), templateIds: t('heat-direction', 'energy-change') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('heat-direction', 'energy-change', 'work-constant-pressure', 'piston-work', 'isothermal-pressure', 'adiabatic-change', 'capacity-difference', 'cycle-heat') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: {
      templateIds: t('contact-temperature', 'state-of-gas', 'energy-of-state', 'first-law-find', 'work-constant-pressure', 'piston-work', 'work-line', 'isothermal-pressure', 'isothermal-work', 'adiabatic-change', 'capacity-difference', 'cycle-heat', 'cycle-area', 'free-expansion'),
    },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('contact-temperature', 'state-of-gas', 'energy-of-state', 'two-paths', 'first-law-find', 'stirred-tank', 'work-line', 'isothermal-work', 'isothermal-heat', 'isothermal-steps', 'adiabatic-work', 'cycle-area', 'law-check', 'free-expansion'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('vapour-energy', 'path-difference', 'adiabatic-pressure', 'adiabatic-temperature', 'adiabatic-expansion', 'cycle-return') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 7, 9, 13, 15, 16, 18, 19, 26, 28, 29, 31, 32), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: shares of heat, engines and Carnot',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: {
      handwrittenIds: hw(33, 34),
      templateIds: t('isobaric-share', 'isochoric-heat', 'gas-bulk-modulus', 'engine-efficiency', 'engine-waste', 'fridge-heat', 'carnot-efficiency', 'carnot-source', 'carnot-heat', 'carnot-fridge'),
    },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(4, 5, 8, 12, 25, 27, 35), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: {
      templateIds: t('contact-temperature', 'state-of-gas', 'energy-of-state', 'two-paths', 'first-law-find', 'stirred-tank', 'vapour-energy', 'work-line', 'path-difference', 'isothermal-work', 'isothermal-heat', 'isothermal-steps', 'adiabatic-work', 'adiabatic-pressure', 'adiabatic-temperature', 'adiabatic-expansion', 'cycle-area', 'cycle-return', 'law-check', 'free-expansion'),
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
    { term: 'Thermodynamics', definition: 'The study of heat, work and internal energy and of how they change into one another.' },
    { term: 'Thermal equilibrium', definition: 'The state of two systems that could exchange heat but do not, because their temperatures are equal.' },
    { term: 'Diathermic wall', definition: 'A wall that lets heat pass.' },
    { term: 'Adiabatic wall', definition: 'A wall that lets no heat pass.' },
    { term: 'Zeroth law', definition: 'Two systems, each in thermal equilibrium with a third one, are in thermal equilibrium with each other.' },
    { term: 'Internal energy', definition: 'The energy of the random motion of the molecules of a system and of the forces between them, U.' },
    { term: 'State variable', definition: 'A quantity that has one value in each state of equilibrium, whatever the path to it: P, V, T, U.' },
    { term: 'Extensive variable', definition: 'A state variable that is halved when the system is halved, such as U or V.' },
    { term: 'Intensive variable', definition: 'A state variable that stays the same when the system is halved, such as P or T.' },
    { term: 'Equation of state', definition: 'The relation between the state variables of a system; for an ideal gas PV = μRT.' },
    { term: 'First law of thermodynamics', definition: 'The heat given to a system is the growth of its internal energy plus the work done by it.' },
    { term: 'Isothermal process', definition: 'A process at a constant temperature.' },
    { term: 'Adiabatic process', definition: 'A process in which no heat passes.' },
    { term: 'Isochoric process', definition: 'A process at a constant volume.' },
    { term: 'Isobaric process', definition: 'A process at a constant pressure.' },
    { term: 'Cyclic process', definition: 'A series of changes after which the system is back in its first state.' },
    { term: 'Reservoir', definition: 'A body so large that it gives or takes heat without a change of its temperature.' },
    { term: 'Second law of thermodynamics', definition: 'No process has as its only result that heat is turned completely into work, or that heat passes from cold to hot.' },
    { term: 'Quasi-static process', definition: 'A process so slow that the system is always as good as in equilibrium.' },
    { term: 'Reversible process', definition: 'A process that can be turned back so that the system and its surroundings are both as before.' },
    { term: 'Free expansion', definition: 'The expansion of a gas into an empty space; it does no work.' },
    { term: 'Heat engine', definition: 'A machine that takes in heat in each cycle, turns a part of it into work and gives out the rest.' },
    { term: 'Working substance', definition: 'The gas or liquid that goes through the cycle in an engine or a refrigerator.' },
    { term: 'Efficiency', definition: 'The work done by an engine divided by the heat that it takes in, η.' },
    { term: 'Coefficient of performance', definition: 'The heat taken out of the cold space by a refrigerator divided by the work put in, α.' },
    { term: 'Carnot engine', definition: 'A reversible engine between two temperatures: two isothermal and two adiabatic steps.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
