import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const LAB = `${CH}.lab.mirrors-lenses`;
const CBSE = ['cbse12', 'jee-main', 'neet'] as const;

/**
 * Every CBSE 2026-27 content line of the chapter (copied in content/src/syllabus/cbse12-physics.ts), plus the entrance
 * extras, with the pack items that cover them (master prompt §5.3). Levels: L01 Discover lab, L02 lesson, L03 cards.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Reflection', exams: [...CBSE], covers: ['mirrors', LAB, L(1), L(2), L(3)] },
  { line: 'spherical mirrors', exams: [...CBSE], covers: ['mirrors', LAB, L(1), L(2), L(3)] },
  { line: 'mirror formula', exams: [...CBSE], covers: ['mirror-equation', 'sb-mirror-equation', LAB, L(2), L(3)] },
  { line: 'refraction', exams: [...CBSE], covers: ['refraction', LAB, L(2), L(3)] },
  { line: 'TIR and optical fibres', exams: [...CBSE], covers: ['tir', LAB, L(2), L(3)] },
  { line: 'refraction at spherical surfaces', exams: [...CBSE], covers: ['spherical-surface', 'sb-refraction-surface', L(2), L(3)] },
  { line: 'lenses', exams: [...CBSE], covers: ['thin-lens', LAB, L(2), L(3)] },
  { line: 'thin lens formula', exams: [...CBSE], covers: ['thin-lens', 'sb-lens-maker', LAB, L(2), L(3)] },
  { line: "lens maker's formula", exams: [...CBSE], covers: ['lens-maker', 'sb-lens-maker', LAB, L(2), L(3)] },
  { line: 'magnification', exams: [...CBSE], covers: ['mirror-equation', 'thin-lens', LAB, L(2), L(3)] },
  { line: 'power of a lens', exams: [...CBSE], covers: ['power-combination', LAB, L(2), L(3)] },
  { line: 'thin lenses in contact', exams: [...CBSE], covers: ['power-combination', LAB, L(2), L(3)] },
  { line: 'refraction through a prism', exams: [...CBSE], covers: ['prism', 'sb-prism-minimum', LAB, L(2), L(3)] },
  { line: 'microscopes and astronomical telescopes (reflecting and refracting) and their magnifying powers', exams: [...CBSE], covers: ['microscope', 'telescope', LAB, L(2), L(3)] },
  { line: 'Systems of separated lenses and the displacement method (Entrance)', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['lens-systems', L(10)] },
];
