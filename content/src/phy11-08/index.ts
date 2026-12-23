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
export const marker = '__chapterModule:physics:phy11-08';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-8 Mechanical Properties of Solids: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-7. Every level except
 * Entrance form draws only cbse11 items. Entrance form is optional and holds the four entrance-form generators (the
 * length of a cord without a load, a wire stretched by its own weight, a wire in a lift, a sheared pad) and the two
 * entrance MCQs. Staged until its examiner signs it off. The Phase B items (5 match, 31 integer, 32 Statement I/II, 33
 * one-or-more-correct) carry no cbse11 and join no level; the case study (28–30) is cbse11 and joins no level either, as
 * in XI-7. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: load a wire', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.wire` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 6, 8, 16, 18, 20, 23), templateIds: t('stress-ratio', 'two-lines', 'wire-ratio') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('stress-area', 'stress-ratio', 'strain-length', 'hooke-scale', 'graph-modulus', 'volume-change', 'wire-energy') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('stress-area', 'stress-diameter', 'strain-length', 'hooke-scale', 'graph-modulus', 'extension', 'volume-change', 'lateral-contraction', 'wire-energy') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('stress-diameter', 'volume-strain', 'breaking-load', 'two-lines', 'extension', 'young-from-load', 'wire-ratio', 'bulk-from-percent', 'lateral-contraction', 'poisson-from-data', 'energy-density'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('end-to-end', 'shared-load', 'depth-compression', 'further-work') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 4, 7, 9, 10, 11, 14, 15, 17, 19, 21, 22, 26), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: hanging wires, lifts, cords and sheared blocks',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(34, 35), templateIds: t('natural-length', 'own-weight', 'lift-wire', 'shear-shift') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(3, 12, 13, 24, 25, 27), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: {
      templateIds: t('stress-diameter', 'volume-strain', 'hooke-scale', 'breaking-load', 'two-lines', 'extension', 'young-from-load', 'wire-ratio', 'end-to-end', 'shared-load', 'bulk-from-percent', 'depth-compression', 'lateral-contraction', 'further-work'),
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
    { term: 'Deforming force', definition: 'A force that changes the size or the shape of a body.' },
    { term: 'Restoring force', definition: 'The force inside a deformed body that tends to bring back its size and shape; at rest it is equal and opposite to the deforming force.' },
    { term: 'Elasticity', definition: 'The property of a body by which it regains its original size and shape when the deforming force is removed.' },
    { term: 'Plasticity', definition: 'The property of a body by which it keeps the change when the deforming force is removed.' },
    { term: 'Stress', definition: 'The restoring force per unit area, F/A; in N/m² or pascal (Pa).' },
    { term: 'Tensile stress', definition: 'The stress in a body that is pulled at right angles to its section.' },
    { term: 'Compressive stress', definition: 'The stress in a body that is pushed at right angles to its section.' },
    { term: 'Shearing stress', definition: 'The stress of forces that act along the faces of a body; it changes the shape and not the volume.' },
    { term: 'Hydraulic stress', definition: 'The stress in a body that a fluid presses equally from all sides; its size is the pressure.' },
    { term: 'Strain', definition: 'The change in size or shape divided by the original size; a pure number.' },
    { term: 'Hooke’s law', definition: 'For small deformations, stress is proportional to strain.' },
    { term: 'Modulus of elasticity', definition: 'The ratio stress/strain, a constant of the material within the proportional limit; in N/m² or Pa.' },
    { term: 'Yield point', definition: 'The point of the stress–strain curve beyond which a body no longer returns completely; also called the elastic limit.' },
    { term: 'Permanent set', definition: 'The strain that stays when the load has been removed.' },
    { term: 'Ultimate tensile strength', definition: 'The greatest stress that a material can bear when it is pulled.' },
    { term: 'Ductile', definition: 'Able to stretch a lot after yielding and before breaking, as copper is.' },
    { term: 'Brittle', definition: 'Breaking soon after the greatest stress, with little plastic change, as glass does.' },
    { term: 'Elastomer', definition: 'A material, such as rubber, that returns even after a very large strain but does not follow Hooke’s law.' },
    { term: 'Young’s modulus', definition: 'Longitudinal stress divided by longitudinal strain, Y = FL/(AΔL).' },
    { term: 'Shear modulus', definition: 'Shearing stress divided by shearing strain; also called the modulus of rigidity, G.' },
    { term: 'Bulk modulus', definition: 'Hydraulic stress divided by volume strain, B = −p/(ΔV/V).' },
    { term: 'Compressibility', definition: 'The reciprocal of the bulk modulus: the fractional decrease in volume for each unit increase in pressure.' },
    { term: 'Poisson’s ratio', definition: 'Lateral strain divided by longitudinal strain for a body stretched along one direction; a pure number (CBSE).' },
    { term: 'Buckling', definition: 'The sideways bending of a deep, thin beam or of a long, thin pillar under a load.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
