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
export const marker = '__chapterModule:physics:phy12-02';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XII-2 Electrostatic Potential and Capacitance (plan 2C Task 4): the 13-level ladder of master prompt §7.2, as in
 * XII-4. Every level except Entrance form draws only cbse12 items (content.test.ts, chapter.test.ts): the
 * derivation of the energy stored in a capacitor, the battery's work, metal and side-by-side slabs and the force
 * between the plates appear only there. Entrance form is optional, so it never blocks the levels after it. Staged
 * until its examiner signs it off.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: potential, plates and combinations', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.capacitors` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  {
    id: `${CH}.L04`,
    kind: 'recognition',
    title: 'Recognise the idea',
    count: 6,
    passMark: 0.67,
    source: { handwrittenIds: hw(1, 2, 3, 5, 8, 11, 14, 15, 17, 18), templateIds: t('potential-sign', 'dipole-stable') },
  },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('point-potential', 'work-from-infinity', 'pair-energy', 'accelerated-charge', 'parallel-plate', 'plate-charge', 'dielectric-fill', 'series-combo', 'parallel-combo', 'stored-energy') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: { templateIds: t('point-potential', 'work-from-infinity', 'pair-energy', 'plate-charge', 'series-combo', 'stored-energy', 'work-a-to-b', 'line-potential', 'dipole-energy', 'series-voltage') },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('work-a-to-b', 'line-potential', 'zero-potential', 'square-potential', 'dipole-potential', 'field-from-potential', 'conductor-potential', 'separate-work', 'dipole-energy', 'dielectric-battery', 'series-voltage', 'energy-dielectric', 'energy-density'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('triangle-energy', 'partial-slab', 'mixed-network', 'share-charge', 'dielectric-battery', 'conductor-potential') } },
  // `stages` as well as the list: a source with no template filter reads as every template, Entrance ones included,
  // should the hand-written list ever fall below the count (rulings-2-phy12-04 R2-05).
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(4, 7, 10, 13, 16, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form (JEE, NEET)',
    count: 6,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(34, 35, 36, 37, 38, 39, 40, 41), templateIds: t('metal-slab', 'battery-work', 'side-by-side') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(6, 9, 12, 20, 42, 43, 44), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: { templateIds: t('mixed-network', 'series-voltage', 'share-charge', 'partial-slab', 'line-potential', 'triangle-energy', 'dipole-energy', 'conductor-potential', 'energy-dielectric', 'dielectric-battery') },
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
    { term: 'Electrostatic potential', definition: 'The work done by an outside agent in bringing a unit positive charge, without acceleration, from infinity to a point; unit the volt, 1 V = 1 J C⁻¹.' },
    { term: 'Potential difference', definition: 'The work done per unit positive charge in carrying a charge from one point to another: $V_P - V_R = W_{RP}/q$.' },
    { term: 'Equipotential surface', definition: 'A surface on which the potential is the same at every point; the field crosses it at right angles.' },
    { term: 'Electron volt', definition: 'The energy gained by a charge e across a potential difference of 1 V: 1 eV = 1.6 × 10⁻¹⁹ J.' },
    { term: 'Electrostatic shielding', definition: 'The field inside a charge-free cavity of a conductor is zero, whatever the charges and fields outside.' },
    { term: 'Free and bound charges', definition: 'Free charges (the valence electrons of a metal) move through a material in a field; bound charges stay with their atoms and molecules, shifting only slightly.' },
    { term: 'Dielectric', definition: 'An insulating material, which a field polarises but through which no charge flows.' },
    { term: 'Polarisation', definition: 'The dipole moment per unit volume of a dielectric, $\\vec P = \\varepsilon_0\\chi_e\\vec E$ for a linear isotropic one.' },
    { term: 'Dielectric constant', definition: 'K = C/C₀ = ε/ε₀, the factor by which a dielectric filling the gap raises a capacitor’s capacitance.' },
    { term: 'Capacitance', definition: 'C = Q/V, the charge stored per volt of potential difference; unit the farad, 1 F = 1 C V⁻¹.' },
    { term: 'Dielectric strength', definition: 'The largest field a dielectric can stand without breaking down; about 3 × 10⁶ V m⁻¹ for air.' },
    { term: 'Energy density', definition: 'The energy stored per unit volume in an electric field, $u = \\tfrac12\\varepsilon_0E^2$.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
