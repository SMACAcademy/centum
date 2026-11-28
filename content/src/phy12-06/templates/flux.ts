import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, agrees, cosDeg, giveIn, n, numeric, readNumbers, show } from './kit';

/**
 * Magnetic flux and flux linkage (concept `magnetic-flux`). Verify forms the flux as the dot product of the field
 * vector with the area vector, built from the angle the prompt prints (normal or plane), never from BA cos θ.
 */

const deg = (x: number) => (x * Math.PI) / 180;
/** Φ = B·A for a field along x and an area vector at `normalAngle` (degrees) to it, in the x–y plane. */
const dotFlux = (B: number, A: number, normalAngle: number) => {
  const field = [B, 0, 0];
  const area = [A * Math.cos(deg(normalAngle)), A * Math.sin(deg(normalAngle)), 0];
  const phi = field[0]! * area[0]! + field[1]! * area[1]! + field[2]! * area[2]!;
  return Math.abs(phi) < 1e-15 ? 0 : phi;
};

const FIELDS = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8];
const AREAS = [20, 40, 50, 60, 80, 120, 150, 200];

export const fluxTilt: Template<NumericQuestion> = {
  id: `${CHAPTER}.flux-tilt`,
  chapterId: CHAPTER,
  conceptId: 'magnetic-flux',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const B = rng.pick(FIELDS);
    const A = rng.pick(AREAS);
    // The angle is given either to the normal or to the plane; the plane at 30° puts the normal at 60°.
    const form = rng.pick(['normal-0', 'normal-60', 'plane-30', 'plane-90'] as const);
    const normalAngle = form === 'normal-0' || form === 'plane-90' ? 0 : 60;
    const placed =
      form === 'normal-0'
        ? 'with the normal to its plane along the field'
        : form === 'normal-60'
          ? 'with the normal to its plane at 60° to the field'
          : form === 'plane-30'
            ? 'with its plane at 30° to the field'
            : 'with its plane at 90° to the field';
    const phi = B * A * 1e-4 * cosDeg(normalAngle);
    const mWb = phi * 1000;
    const planeAngle = form.startsWith('plane') ? Number(form.split('-')[1]) : null;
    return numeric({
      prompt: `A flat coil of one turn and area ${A} cm² is held in a uniform magnetic field of ${n(B)} T, ${placed}. Find the magnetic flux through the coil.`,
      conventions: [giveIn('mWb')],
      hints: ['Φ = BA cos θ, where θ is the angle between B and the normal to the coil (the area vector).', `Convert the area: 1 cm² = 10⁻⁴ m².${planeAngle !== null ? ' The normal is at 90° to the plane.' : ''}`],
      working: [
        { title: 'Angle with the normal', text: planeAngle !== null ? `$\\theta = 90^\\circ - ${planeAngle}^\\circ = ${normalAngle}^\\circ$` : `$\\theta = ${normalAngle}^\\circ$` },
        { title: 'Formula', text: '$\\Phi = BA\\cos\\theta$' },
        { title: 'Substitute', text: `$\\Phi = ${n(B)}\\,\\text{T}\\times${A}\\times10^{-4}\\,\\text{m}^2\\times\\cos ${normalAngle}^\\circ$` },
        { title: 'Answer', text: `$\\Phi = ${show(phi, 3).tex}\\,\\text{Wb} = ${show(mWb, 3).tex}\\,\\text{mWb}$` },
      ],
      explanation: 'The field counts only the part of the area it meets square on, A cos θ. Face the coil to the field and Φ = BA; turn it edge on and Φ = 0.',
      exact: mWb,
      sig: 3,
      unit: 'mWb',
      errors: [
        ...(planeAngle !== null
          ? [{ value: B * A * 1e-4 * cosDeg(planeAngle) * 1000, mistake: 'Used the angle with the plane', why: 'θ in BA cos θ is measured from the normal, which is at 90° to the plane.', misconceptionId: 'angle-from-plane' }]
          : [{ value: B * A * 1e-4 * Math.sin(deg(normalAngle)) * 1000, mistake: 'Used sin θ', why: 'The flux is greatest when the normal lies along B, so it goes as cos θ.', misconceptionId: 'flux-sin' }]),
        { value: B * A * cosDeg(normalAngle) * 1000, mistake: 'Left the area in cm²', why: '1 cm² = 10⁻⁴ m²; the weber is a tesla times a square metre.', misconceptionId: 'area-cm2' },
      ],
    });
  },
  verify: (q) => {
    const [A, B, angle] = readNumbers(q.prompt);
    const normalAngle = q.prompt.includes('with its plane at') ? 90 - angle! : (angle ?? 0);
    return agrees(q, dotFlux(B!, A! * 1e-4, normalAngle) * 1000);
  },
};

/** Rectangular coils (cm × cm) and turns whose flux linkage lands between 0.02 and 2 Wb. */
const SIDES = [
  [5, 4],
  [8, 5],
  [10, 4],
  [10, 6],
  [12, 5],
  [15, 8],
  [20, 10],
] as const;

export const fluxLinkage: Template<NumericQuestion> = {
  id: `${CHAPTER}.flux-linkage`,
  chapterId: CHAPTER,
  conceptId: 'magnetic-flux',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const [a, b] = rng.pick(SIDES);
    const N = rng.pick([50, 100, 200, 250, 400, 500]);
    const B = rng.pick([0.1, 0.2, 0.3, 0.4, 0.5]);
    const tilted = rng.bool(0.4);
    const normalAngle = tilted ? 60 : 0;
    const area = a * b * 1e-4;
    const linkage = N * B * area * cosDeg(normalAngle);
    if (linkage < 0.02 || linkage > 5) return null;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} winds ${N} turns of insulated wire on a rectangular frame ${a} cm by ${b} cm and places it in a uniform magnetic field of ${n(B)} T, ${tilted ? 'with the normal to the frame at 60° to the field' : 'with the field perpendicular to the plane of the frame'}. Find the flux linkage of the coil.`,
      conventions: [giveIn('Wb')],
      hints: ['The flux through one turn is BA cos θ, with θ measured from the normal.', 'The flux linkage of N turns is NΦ.'],
      working: [
        { title: 'Area', text: `$A = ${a}\\times${b}\\,\\text{cm}^2 = ${show(area, 3).tex}\\,\\text{m}^2$` },
        { title: 'One turn', text: `$\\Phi = BA\\cos\\theta = ${n(B)}\\times${show(area, 3).tex}\\times\\cos ${normalAngle}^\\circ = ${show(linkage / N, 3).tex}\\,\\text{Wb}$` },
        { title: 'Answer', text: `$N\\Phi = ${N}\\times${show(linkage / N, 3).tex} = ${show(linkage, 3).tex}\\,\\text{Wb}$` },
      ],
      explanation: 'Each turn of a closely wound coil links the same flux, so the coil links N times as much.',
      exact: linkage,
      sig: 3,
      unit: 'Wb',
      errors: [
        { value: linkage / N, mistake: 'Gave the flux through one turn', why: 'Flux linkage counts every turn: NΦ.', misconceptionId: 'linkage-no-n' },
        { value: linkage * 1e4, mistake: 'Left the area in cm²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'area-cm2' },
        ...(tilted ? [{ value: N * B * area * Math.sin(deg(normalAngle)), mistake: 'Used sin θ', why: 'With θ measured from the normal, Φ = BA cos θ.', misconceptionId: 'flux-sin' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [N, a, b, B] = readNumbers(q.prompt);
    const normalAngle = q.prompt.includes('at 60° to the field') ? 60 : 0;
    return agrees(q, N! * dotFlux(B!, a! * b! * 1e-4, normalAngle));
  },
};

export const fluxTemplates = [fluxTilt, fluxLinkage] as Template[];
