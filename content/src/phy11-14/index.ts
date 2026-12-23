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
export const marker = '__chapterModule:physics:phy11-14';

const t = (...names: string[]) => names.map((name) => `${CH}.${name}`);
const hw = (...ns: number[]) => ns.map((k) => `hw:${CH}:${String(k).padStart(2, '0')}`);

/**
 * XI-14 Waves: the 13-level ladder of master prompt §7.2, as in XI-2 to XI-12. Every level except the Entrance form draws only
 * cbse11 items. Entrance form is optional and holds the four generators without cbse11 (two loudspeakers, and three on the
 * Doppler effect, which JEE Advanced alone names) and the two entrance MCQs. Staged until its examiner signs it off. The Phase B
 * items (27 and 28 integer, 29 Statement I/II, 30 match, 31 and 32 one-or-more-correct) carry no cbse11 and join no level; the
 * case study (36–38) is cbse11 and joins no level either, as in XI-10 to XI-12. Chapter tests draw both.
 */
const ladder: LevelSpec[] = [
  { id: `${CH}.L01`, kind: 'discover', title: 'Discover: a wave on its way', count: 0, passMark: 1, source: {}, labId: `${CH}.lab.wave` },
  { id: `${CH}.L02`, kind: 'lesson', title: 'Lesson', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L03`, kind: 'cards', title: 'Cards', count: 0, passMark: 1, source: {} },
  { id: `${CH}.L04`, kind: 'recognition', title: 'Recognise the idea', count: 6, passMark: 0.67, source: { handwrittenIds: hw(1, 3, 4, 6, 7, 11, 13, 19, 22, 25), templateIds: t('wave-kind', 'wave-direction') } },
  {
    id: `${CH}.L05`,
    kind: 'easy',
    title: 'Easy practice',
    count: 6,
    passMark: 0.67,
    source: { templateIds: t('wave-kind', 'wave-direction', 'equation-values', 'string-speed', 'echo-distance', 'pulse-return', 'node-gap', 'sonometer-length', 'pipe-fundamental', 'beat-count') },
  },
  {
    id: `${CH}.L06`,
    kind: 'guided',
    title: 'Guided practice',
    count: 6,
    passMark: 0.67,
    hintsOpen: true,
    source: {
      templateIds: t('wave-displacement', 'wave-build', 'equation-values', 'snapshot-graph', 'medium-change', 'string-speed', 'sound-laplace', 'sound-temperature', 'resultant-amplitude', 'pulse-return', 'reflected-wave', 'node-gap', 'standing-equation', 'sonometer-length', 'string-harmonic', 'pipe-fundamental', 'pipe-overtone', 'tube-speed', 'beat-count', 'beat-tune'),
    },
  },
  {
    id: `${CH}.L07`,
    kind: 'medium',
    title: 'Medium practice',
    count: 8,
    passMark: 0.7,
    source: {
      templateIds: t('wave-displacement', 'particle-speed', 'wave-build', 'snapshot-graph', 'phase-difference', 'medium-change', 'string-change', 'sound-laplace', 'sound-temperature', 'resultant-amplitude', 'reflected-wave', 'standing-equation', 'standing-amplitude', 'string-harmonic', 'pipe-overtone', 'tube-speed', 'beat-tune'),
    },
  },
  { id: `${CH}.L08`, kind: 'complex', title: 'Complex problems', count: 6, passMark: 0.6, source: { templateIds: t('quake-distance', 'two-strings-time', 'sound-gases', 'neighbour-harmonics', 'string-two-changes', 'pipe-match', 'beat-pipes') } },
  { id: `${CH}.L09`, kind: 'board', title: 'Board form: derivations and long answers', count: 6, passMark: 0.6, source: { handwrittenIds: hw(2, 8, 9, 10, 12, 14, 15, 16, 18, 21, 24), stages: ['board'] } },
  {
    id: `${CH}.L10`,
    kind: 'entrance',
    title: 'Entrance form: two sources, and the Doppler effect for JEE Advanced',
    count: 5,
    passMark: 0.6,
    optional: true,
    source: { handwrittenIds: hw(33, 34), templateIds: t('speaker-silence', 'doppler-source', 'doppler-both', 'doppler-wall') },
  },
  { id: `${CH}.L11`, kind: 'mixed', title: 'Mixed practice', count: 8, passMark: 0.7, source: { handwrittenIds: hw(5, 17, 20, 23, 26, 35), stages: ['practice', 'board'] } },
  { id: `${CH}.L12`, kind: 'challenge', title: 'Challenge (45 s a question)', count: 6, passMark: 0.6, timerSeconds: 45, source: { stages: ['practice', 'board'], difficulty: ['medium', 'complex'], kinds: ['numeric', 'mcq'] } },
  {
    id: `${CH}.L13`,
    kind: 'checkpoint',
    title: 'Mastery checkpoint',
    count: 8,
    passMark: 0.8,
    source: {
      templateIds: t('quake-distance', 'wave-displacement', 'particle-speed', 'wave-build', 'snapshot-graph', 'phase-difference', 'medium-change', 'string-change', 'two-strings-time', 'sound-laplace', 'sound-temperature', 'sound-gases', 'resultant-amplitude', 'reflected-wave', 'standing-equation', 'standing-amplitude', 'string-harmonic', 'neighbour-harmonics', 'string-two-changes', 'pipe-overtone', 'tube-speed', 'pipe-match', 'beat-tune', 'beat-pipes'),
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
    { term: 'Wave', definition: 'A disturbance that runs on and carries energy, while the matter stays about its place.' },
    { term: 'Mechanical wave', definition: 'A wave that needs a medium, such as a wave on a string or sound.' },
    { term: 'Transverse wave', definition: 'A wave in which the particles swing at right angles to the way of the wave.' },
    { term: 'Longitudinal wave', definition: 'A wave in which the particles swing along the way of the wave.' },
    { term: 'Progressive wave', definition: 'A wave that runs on through the medium; also called a travelling wave.' },
    { term: 'Amplitude', definition: 'The largest displacement of a particle from its rest place.' },
    { term: 'Phase', definition: 'The angle, such as kx − ωt + φ, that tells how far a particle has come in its oscillation.' },
    { term: 'Wavelength', definition: 'The shortest distance between two particles of a wave that swing in step.' },
    { term: 'Angular wave number', definition: 'The change of the phase for each metre, k = 2π/λ.' },
    { term: 'Period and frequency', definition: 'The time of one oscillation, T, and the number of oscillations in a second, f = 1/T.' },
    { term: 'Mass per length', definition: 'The mass of one metre of a string, μ = m/L, in kg/m.' },
    { term: 'Superposition', definition: 'Where waves meet, the displacement is the sum of the displacements that each wave would cause alone.' },
    { term: 'Fixed end and free end', definition: 'An end that cannot move, where a pulse is turned over, and one that moves freely, where it comes back upright.' },
    { term: 'Standing wave', definition: 'The pattern of nodes and antinodes that two equal waves in opposite directions form; it does not run.' },
    { term: 'Node', definition: 'A place in a standing wave that is always at rest.' },
    { term: 'Antinode', definition: 'A place in a standing wave where the amplitude is largest, midway between two nodes.' },
    { term: 'Fundamental', definition: 'The lowest frequency of a string or an air column; the first harmonic.' },
    { term: 'Harmonic', definition: 'A frequency that is a whole-number multiple of the fundamental.' },
    { term: 'Overtone', definition: 'Each possible frequency above the fundamental; the first overtone is the next one that exists.' },
    { term: 'Resonance', definition: 'The strong oscillation of a string or an air column that is driven with one of its own frequencies.' },
    { term: 'End correction', definition: 'The small distance by which the antinode lies outside the open end of a pipe.' },
    { term: 'Beats', definition: 'The regular swelling and fading of the sound of two notes of nearly equal frequency.' },
    { term: 'Doppler effect', definition: 'The change of the frequency that is heard when source or listener moves (JEE Advanced).' },
  ],
  labs,
  quickSheet,
  syllabus,
};
