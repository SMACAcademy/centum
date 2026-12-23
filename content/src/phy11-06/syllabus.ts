import type { SyllabusLine } from '@centum/content-schema';
import { CH } from './concepts';

const L = (n: number) => `${CH}.L${String(n).padStart(2, '0')}`;
const CBSE = ['cbse11', 'jee-main', 'jee-adv', 'neet'] as SyllabusLine['exams'];

/**
 * Every CBSE 2026-27 content line of the chapter (docs/research/cbse-physics.md §2.1, Class XI row 6), with the pack
 * items that cover them (master prompt §5.3), then the two Entrance extras of content-plan §3.1 row 6. Levels: L01
 * discover, L02 lesson, L03 cards, L04 recognition, L05 easy, L07 medium, L08 complex, L09 board form, L10 entrance
 * form, L13 checkpoint. The lab ids are added when the chapter's labs are merged.
 */
export const syllabus: SyllabusLine[] = [
  { line: 'Centre of mass of a two-particle system', exams: CBSE, covers: ['centre-of-mass', L(1), L(2), L(4), L(5), L(9)] },
  { line: 'Momentum conservation and centre of mass motion', exams: CBSE, covers: ['cm-motion', 'sb-cm-motion', L(2), L(4), L(5), L(8), L(9), L(10)] },
  { line: 'Centre of mass of a rigid body', exams: CBSE, covers: ['centre-of-mass', L(2), L(4), L(9), L(10)] },
  { line: 'Centre of mass of a uniform rod', exams: CBSE, covers: ['centre-of-mass', L(2), L(7)] },
  { line: 'Moment of a force, torque', exams: CBSE, covers: ['torque', L(2), L(4), L(5), L(7)] },
  { line: 'Angular momentum, law of conservation of angular momentum and its applications', exams: CBSE, covers: ['angular-momentum', 'angular-momentum-conservation', 'sb-dl-dt', L(2), L(4), L(5), L(7), L(8), L(9), L(10)] },
  { line: 'Equilibrium of rigid bodies', exams: CBSE, covers: ['rigid-equilibrium', L(2), L(5), L(7), L(8), L(9)] },
  { line: 'Rigid body rotation and equations of rotational motion', exams: CBSE, covers: ['angular-velocity', 'rotational-kinematics', 'rotational-dynamics', 'sb-torque-alpha', L(2), L(4), L(5), L(7), L(8), L(9)] },
  { line: 'Comparison of linear and rotational motions', exams: CBSE, covers: ['rotational-kinematics', 'rotational-dynamics', L(2)] },
  { line: 'Moment of inertia', exams: CBSE, covers: ['moment-of-inertia', 'sb-rot-ke', L(2), L(3), L(4), L(5), L(9)] },
  { line: 'Radius of gyration', exams: CBSE, covers: ['moment-of-inertia', L(2), L(3), L(7), L(11)] },
  { line: 'Values of moments of inertia for simple geometrical objects (no derivation)', exams: CBSE, covers: ['moment-of-inertia', L(2), L(3), L(4)] },
  { line: 'Entrance extra: parallel and perpendicular axes theorems and their applications', exams: ['jee-main', 'jee-adv', 'neet'], covers: ['axes-theorems', L(2), L(3), L(10)] },
  { line: 'Entrance extra: rolling without slipping', exams: ['jee-adv'], covers: ['rolling', L(2), L(3), L(10)] },
];
