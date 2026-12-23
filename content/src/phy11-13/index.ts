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
export const marker = '__chapterModule:physics:phy11-13';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-13 Oscillations: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-12. Every level except the Entrance form
 * draws only cbse11 items. Entrance form is optional and holds the six generators without cbse11 (springs in series, a piece of
 * a spring, damped, driven and angular oscillations) and the five entrance MCQs. Staged until its examiner signs it off. The
 * Phase B items (16 and 22 integer, 26 Statement I/II, 29 match, 30 and 31 one-or-more-correct) carry no cbse11 and join no
 * level; the case study (34–36) is cbse11 and joins no level either, as in XI-10 to XI-12. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: a block on a spring', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.spring` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 3, 6, 9, 18, 19, 24), templateIds: t('graph-read', 'point-on-circle') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: {
      templateIds: t('period-count', 'graph-read', 'equation-period', 'way-covered', 'phase-lag', 'point-on-circle', 'greatest-speed', 'acceleration-at', 'force-omega', 'spring-period', 'spring-change', 'total-energy', 'pendulum-change'),
    },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: {
      templateIds: t('repeat-time', 'equation-period', 'place-at-time', 'sum-amplitude', 'phase-from-start', 'phase-lag', 'acceleration-at', 'maxima', 'force-omega', 'acceleration-graph', 'spring-period', 'hanging-period', 'springs-both', 'total-energy', 'energy-at-place', 'energy-speed', 'pendulum-length', 'gravity-graph'),
    },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('repeat-time', 'place-at-time', 'sum-amplitude', 'phase-from-start', 'maxima', 'acceleration-graph', 'hanging-period', 'springs-both', 'energy-at-place', 'energy-speed', 'pendulum-length', 'gravity-graph'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('travel-time', 'two-speeds', 'added-mass', 'release-depth', 'amplitude-from-energies', 'pendulum-lift', 'clock-error') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 7, 8, 11, 13, 15, 20, 21, 27, 28, 37), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: springs in series, damped, driven and angular oscillations',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(17, 23, 25, 32, 33), templateIds: t('springs-series', 'cut-spring', 'damped-fall', 'driven-amplitude', 'torsion-added', 'swinging-body') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(4, 5, 10, 12, 14), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: {
      templateIds: t('repeat-time', 'place-at-time', 'sum-amplitude', 'phase-from-start', 'travel-time', 'maxima', 'two-speeds', 'acceleration-graph', 'hanging-period', 'added-mass', 'release-depth', 'springs-both', 'energy-at-place', 'energy-speed', 'amplitude-from-energies', 'pendulum-length', 'pendulum-lift', 'gravity-graph', 'clock-error'),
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
    { term: 'Periodic motion', definition: 'A motion that repeats itself after a fixed time.' },
    { term: 'Period', definition: 'The shortest time after which a motion repeats itself.' },
    { term: 'Frequency', definition: 'The number of oscillations in one second; unit hertz.' },
    { term: 'Oscillation', definition: 'A motion to and fro about a middle position.' },
    { term: 'Displacement', definition: 'The distance from the middle position, with a sign for the side.' },
    { term: 'Amplitude', definition: 'The greatest distance of an oscillating body from its middle position.' },
    { term: 'Simple harmonic motion', definition: 'An oscillation in which the acceleration is proportional to the displacement and directed to the middle.' },
    { term: 'Angular frequency', definition: 'The phase in radians that is gone through in one second, ω = 2π/T.' },
    { term: 'Phase', definition: 'The angle ωt + φ, which tells the place and the direction of motion in an oscillation.' },
    { term: 'Opposite phase', definition: 'A phase difference of π: the two bodies are always on opposite sides of the middle, equally far out if their amplitudes are equal.' },
    { term: 'Projection', definition: 'The foot of the perpendicular from a point to a line; here the shadow of a point on a diameter.' },
    { term: 'Restoring force', definition: 'A force that is directed back to the position of equilibrium.' },
    { term: 'Force constant', definition: 'The force for each metre of displacement, k in F = −kx; unit N/m.' },
    { term: 'Springs in series', definition: 'Springs joined end to end, so that the same force acts in each.' },
    { term: 'Simple pendulum', definition: 'A small heavy bob on a light string that does not stretch.' },
    { term: 'Bob', definition: 'The small heavy body at the end of a pendulum.' },
    { term: 'Damped oscillation', definition: 'An oscillation whose amplitude falls because friction or drag takes energy away.' },
    { term: 'Driven oscillation', definition: 'An oscillation that is kept up by a force that varies with a frequency of its own; also called a forced oscillation.' },
    { term: 'Natural frequency', definition: 'The frequency with which a body oscillates when it is left to itself.' },
    { term: 'Resonance', definition: 'The large amplitude of a driven oscillation when the frequency of the force is close to the natural frequency.' },
    { term: 'Angular SHM', definition: 'A turning motion to and fro in which the torque is proportional to the angle and turns the body back.' },
  ],
  labs,
  quickSheet,
  syllabus,
};
