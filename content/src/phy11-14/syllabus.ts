import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];
const NO_ADVANCED = ['cbse11', 'jee-main', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line on waves (docs/research/cbse-physics.md, Class XI Unit X), with the pack items that cover
 * them (master prompt §5.3), then what the entrance papers add and what no line names. Levels: L01 discover, L02 lesson,
 * L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance form, L11 mixed.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Wave motion: transverse and longitudinal waves', exams: CBSE, covers: ['wave-types', L(1), L(2), L(3), L(4), L(5), L(8), L(9)] },
  { line: 'Speed of a travelling wave: v = fλ; the change of medium', exams: CBSE, covers: ['wavelength-frequency', L(1), L(2), L(3), L(4), L(5), L(7)] },
  { line: 'Speed of a travelling wave: transverse waves on a stretched string', exams: NO_ADVANCED, covers: ['wave-speed-string', L(2), L(3), L(4), L(5), L(7), L(8)] },
  { line: 'Speed of a travelling wave: sound in solids, liquids and gases', exams: CBSE, covers: ['sound-speed', L(2), L(3), L(4), L(7), L(8), L(9)] },
  { line: 'Displacement relation for a progressive wave', exams: CBSE, covers: ['progressive-wave', L(1), L(2), L(3), L(4), L(5), L(7), L(11)] },
  { line: 'Principle of superposition of waves', exams: CBSE, covers: ['superposition', L(2), L(3), L(4), L(7), L(9)] },
  { line: 'Reflection of waves', exams: NO_ADVANCED, covers: ['reflection', L(2), L(3), L(4), L(5), L(7), L(9)] },
  { line: 'Standing waves in strings', exams: CBSE, covers: ['standing-waves', 'string-harmonics', 'sb-standing-wave', L(2), L(3), L(4), L(5), L(7), L(8), L(9), L(11)] },
  { line: 'Standing waves in organ pipes', exams: CBSE, covers: ['pipe-harmonics', 'sb-closed-pipe', L(2), L(3), L(4), L(5), L(7), L(8), L(9), L(11)] },
  { line: 'Fundamental mode and harmonics', exams: CBSE, covers: ['string-harmonics', 'pipe-harmonics', L(2), L(3), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Beats', exams: CBSE, covers: ['beats', 'sb-beats', L(2), L(3), L(4), L(5), L(7), L(8), L(9), L(11)] },
  { line: 'Experimental skill in all four syllabuses: speed of sound with a resonance tube (two resonance positions)', exams: CBSE, covers: ['pipe-harmonics', L(2), L(3), L(7), L(11)] },
  { line: 'Entrance papers: two sources with a path difference (an application of superposition); a pipe partly under water', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['superposition', 'pipe-harmonics', L(2), L(10)] },
  { line: 'JEE Advanced: speed of sound in gases; resonance', exams: ['jee-adv'], covers: ['sound-speed', 'string-harmonics', 'pipe-harmonics', L(2), L(7), L(8)] },
  { line: 'JEE Advanced: Doppler effect in sound (not in the textbook)', exams: ['jee-adv'], covers: ['doppler', L(2), L(3), L(10)] },
];
