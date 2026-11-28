import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { dipole, parallelPlate, potentialOfCharges, type PointCharge, type Vec3 } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import {
  CBSE,
  CHAPTER,
  E_CHARGE,
  E_NOTE,
  E_TEX,
  K,
  K_NOTE,
  K_TEX,
  NAMES,
  SIGN_NOTE,
  VACUUM,
  agrees,
  charges,
  chosen,
  energyUnit,
  mcq,
  n,
  numeric,
  precision,
  qTex,
  readNumbers,
  show,
  sign,
  signed,
  unitTex,
} from './kit';

/**
 * Potential energy (concepts `pe-system` and `pe-external`; reprint 2.7 and 2.8). The energy of a group of charges is
 * re-found in @centum/em-sim as the work of bringing them in one at a time (each charge times the potential of
 * those already placed, by superposition with the constant 'k'); the energy gained across a potential difference
 * as force × distance in the field of two plates; a dipole's energy from the potentials of its two charges.
 */

const at = (x: number, y = 0): Vec3 => [x, y, 0];
const V = (cs: PointCharge[], p: Vec3) => potentialOfCharges(cs, p, { constant: 'k' });
const scaleOf = (unit: string) => (unit === 'J' ? 1 : unit === 'mJ' ? 1e3 : 1e6);
const ZERO_FAR = 'Take the potential energy to be zero when the charges are very far apart.';

/** Two charges (µC) r (cm) apart: U = kq₁q₂/r. */
export const pairEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.pair-energy`,
  chapterId: CHAPTER,
  conceptId: 'pe-system',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const q1 = rng.pick([1, 2, 3, 4, 5, 6]) * rng.pick([1, -1]);
    const q2 = rng.pick([1, 2, 3, 4, 5, 6]) * rng.pick([1, -1]);
    const r = rng.pick([10, 15, 18, 20, 30, 45, 60, 90]);
    const U = (K * q1 * q2 * 1e-12) / (r / 100);
    const { unit, scale } = energyUnit(U);
    return numeric({
      prompt: `Point charges of ${signed(q1, 'µC')} and ${signed(q2, 'µC')} are held ${r} cm apart in air. What is the electrostatic potential energy of the pair?`,
      conventions: [K_NOTE, ZERO_FAR, SIGN_NOTE, precision(3, unit)],
      hints: ['U = kq₁q₂/r, with the signs of the charges kept.', 'Put r in metres and the charges in coulombs.'],
      working: [
        { title: 'Formula', text: '$U = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{q_1q_2}{r}$' },
        { title: 'Substitute', text: `$U = \\dfrac{${K_TEX}\\times${qTex(q1, -6)}\\times${qTex(q2, -6)}}{${n(r / 100)}}$` },
        { title: 'Answer', text: `$U = ${show(U * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: q1 * q2 > 0 ? 'Like charges repel, so work was done pushing them together: U is positive.' : 'Unlike charges attract, so work is needed to pull them apart: U is negative.',
      exact: U * scale,
      sig: 3,
      unit,
      errors: [
        { value: ((K * q1 * q2 * 1e-12) / (r / 100) ** 2) * scale, mistake: 'Divided by r², as in Coulomb’s law', why: 'The energy goes as 1/r; the force as 1/r².', misconceptionId: 'pe-inverse-square' },
        { value: -U * scale, mistake: 'Gave the energy the wrong sign', why: 'U has the sign of q₁q₂: negative for unlike charges.', misconceptionId: 'pe-sign-dropped' },
        { value: ((K * q1 * q2 * 1e-12) / r) * scale, mistake: 'Left r in centimetres', why: 'With k in N m² C⁻², r must be in metres.', misconceptionId: 'pe-cm-not-metres' },
      ],
    });
  },
  verify: (q) => {
    const [q1, q2, r] = readNumbers(q.prompt);
    // The work to bring q₂ in from infinity to r from q₁.
    return agrees(q, q2! * 1e-6 * V([{ q: q1! * 1e-6, at: at(0) }], at(r! / 100)) * scaleOf(q.unit));
  },
};

/** Three charges at the corners of an equilateral triangle: the work to assemble them. */
export const triangleEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.triangle-energy`,
  chapterId: CHAPTER,
  conceptId: 'pe-system',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const qs = Array.from({ length: 3 }, () => rng.pick([1, 2, 3, 4, 5]) * rng.pick([1, -1]));
    const [q1, q2, q3] = qs as [number, number, number];
    const pairs = q1 * q2 + q1 * q3 + q2 * q3;
    if (pairs === 0) return null;
    const a = rng.pick([10, 15, 18, 20, 30, 45, 60, 90]);
    const U = (K * pairs * 1e-12) / (a / 100);
    const { unit, scale } = energyUnit(U);
    const labels = { q1: signed(q1, 'µC'), q2: signed(q2, 'µC'), q3: signed(q3, 'µC'), a: `${a} cm` };
    const figure = charges('triangle', labels, `An equilateral triangle of side ${a} cm with ${labels.q1} at the top, ${labels.q2} bottom left and ${labels.q3} bottom right.`, { s1: sign(q1), s2: sign(q2), s3: sign(q3) });
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} wants to place point charges of ${signed(q1, 'µC')}, ${signed(q2, 'µC')} and ${signed(q3, 'µC')} at the corners of an equilateral triangle of side ${a} cm, bringing each in from very far away. How much work must be done in all?`,
      figure,
      conventions: [K_NOTE, ZERO_FAR, VACUUM, SIGN_NOTE, precision(3, unit)],
      hints: ['The work done is the potential energy of the finished arrangement.', 'Add kqᵢqⱼ/r for each of the three pairs, once each.'],
      working: [
        { title: 'Formula', text: '$U = \\dfrac{k}{a}\\left(q_1q_2 + q_1q_3 + q_2q_3\\right)$' },
        { title: 'Pairs', text: `$q_1q_2 + q_1q_3 + q_2q_3 = (${q1 * q2}) + (${q1 * q3}) + (${q2 * q3}) = ${pairs}\\ \\mu\\text{C}^2$` },
        { title: 'Substitute', text: `$U = \\dfrac{${K_TEX}\\times(${pairs})\\times10^{-12}}{${n(a / 100)}}$` },
        { title: 'Answer', text: `$W = U = ${show(U * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: 'The total does not depend on the order in which the charges are brought in: the electrostatic force is conservative.',
      exact: U * scale,
      sig: 3,
      unit,
      errors: [
        { value: ((K * (q1 * q2 + q1 * q3) * 1e-12) / (a / 100)) * scale, mistake: 'Left out the pair q₂q₃', why: 'Three charges make three pairs.', misconceptionId: 'pe-missing-pair' },
        { value: 2 * U * scale, mistake: 'Counted each pair twice', why: 'Each pair’s energy belongs to the pair, and is counted once.', misconceptionId: 'pe-double-counted' },
        { value: ((K * pairs * 1e-12) / (a / 100) ** 2) * scale, mistake: 'Divided by a²', why: 'The energy of a pair goes as 1/r.', misconceptionId: 'pe-inverse-square' },
      ],
    });
  },
  verify: (q) => {
    const [q1, q2, q3, a] = readNumbers(q.prompt);
    const side = a! / 100;
    const P1 = at(0, (side * Math.sqrt(3)) / 2);
    const P2 = at(-side / 2);
    const P3 = at(side / 2);
    // Bring q₁ (no work), then q₂ against q₁, then q₃ against both.
    const first: PointCharge[] = [{ q: q1! * 1e-6, at: P1 }];
    const W = q2! * 1e-6 * V(first, P2) + q3! * 1e-6 * V([...first, { q: q2! * 1e-6, at: P2 }], P3);
    return agrees(q, W * scaleOf(q.unit));
  },
};

/** The work to pull two charges from r₁ apart to r₂ apart (or to infinity): U₂ − U₁. */
export const separateWork: Template<NumericQuestion> = {
  id: `${CHAPTER}.separate-work`,
  chapterId: CHAPTER,
  conceptId: 'pe-system',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const q1 = rng.pick([1, 2, 3, 4, 5, 6]);
    const q2 = rng.pick([1, 2, 3, 4, 5, 6]) * rng.pick([1, -1]);
    const r1 = rng.pick([5, 10, 15, 20, 30]);
    const toInfinity = rng.bool(0.4);
    const r2 = toInfinity ? Infinity : rng.pick([2, 3, 4, 6]) * r1;
    const U1 = (K * q1 * q2 * 1e-12) / (r1 / 100);
    const U2 = toInfinity ? 0 : (K * q1 * q2 * 1e-12) / (r2 / 100);
    const W = U2 - U1;
    const { unit, scale } = energyUnit(W);
    return numeric({
      prompt: `Charges of +${q1} µC and ${signed(q2, 'µC')} are held ${r1} cm apart in air. How much work must an outside agent do to move them slowly until they are ${toInfinity ? 'infinitely far apart' : `${r2} cm apart`}?`,
      conventions: [K_NOTE, ZERO_FAR, SIGN_NOTE, precision(3, unit)],
      hints: ['The work done by the agent is the change in potential energy: W = U_final − U_initial.', 'U = kq₁q₂/r for each separation.'],
      working: [
        { title: 'Energies', text: `$U_1 = \\dfrac{kq_1q_2}{r_1} = ${show(U1, 4).tex}\\,\\text{J}, \\quad U_2 = ${toInfinity ? '0' : `\\dfrac{kq_1q_2}{r_2} = ${show(U2, 4).tex}\\,\\text{J}`}$` },
        { title: 'Work', text: '$W = U_2 - U_1$' },
        { title: 'Answer', text: `$W = ${show(W * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: q2 < 0 ? 'Unlike charges attract, so pulling them apart takes positive work.' : 'Like charges repel: they would fly apart on their own, so the agent’s work is negative (it holds them back).',
      exact: W * scale,
      sig: 3,
      unit,
      errors: [
        { value: U1 * scale, mistake: 'Gave the starting energy as the work', why: 'The work is the change, U_final − U_initial.', misconceptionId: 'separation-work-sign' },
        { value: -W * scale, mistake: 'Took U_initial − U_final', why: 'The work done on the system raises its energy from U₁ to U₂.', misconceptionId: 'separation-work-sign' },
        { value: toInfinity ? ((K * q1 * q2 * 1e-12) / (r1 / 100) ** 2) * scale : (U2 + U1) * scale, mistake: toInfinity ? 'Divided by r², as in Coulomb’s law' : 'Added the two energies', why: toInfinity ? 'The energy of a pair goes as 1/r.' : 'Subtract: the work is the change in energy.', misconceptionId: toInfinity ? 'pe-inverse-square' : 'separation-work-sign' },
      ],
    });
  },
  verify: (q) => {
    const [q1, q2, r1, r2] = readNumbers(q.prompt);
    const fixed: PointCharge[] = [{ q: q1! * 1e-6, at: at(0) }];
    const U1 = q2! * 1e-6 * V(fixed, at(r1! / 100));
    const U2 = q.prompt.includes('infinitely far') ? 0 : q2! * 1e-6 * V(fixed, at(r2! / 100));
    return agrees(q, (U2 - U1) * scaleOf(q.unit));
  },
};

const PARTICLES = {
  electron: { name: 'An electron', charge: 1, sign: -1 },
  proton: { name: 'A proton', charge: 1, sign: 1 },
  alpha: { name: 'An alpha particle', charge: 2, sign: 1 },
  ion: { name: 'A doubly charged positive ion', charge: 2, sign: 1 },
} as const;

/** A charge accelerated from rest across ΔV: it gains |q|ΔV of kinetic energy, in eV or J. */
export const acceleratedCharge: Template<NumericQuestion> = {
  id: `${CHAPTER}.accelerated-charge`,
  chapterId: CHAPTER,
  conceptId: 'pe-external',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const kind = rng.pick(['electron', 'proton', 'alpha', 'ion'] as const);
    const p = PARTICLES[kind];
    const dV = rng.pick([50, 100, 150, 200, 250, 400, 500, 1000, 2000]);
    const inJoules = rng.bool();
    const eV = p.charge * dV;
    const J = eV * E_CHARGE;
    const exact = inJoules ? J : eV;
    return numeric({
      prompt: `${p.name} starts from rest and is accelerated through a potential difference of ${dV} V in vacuum. What kinetic energy does it gain${inJoules ? ', in joules' : ', in electron volts'}?`,
      conventions: [...(inJoules ? [E_NOTE] : []), `The ${kind === 'alpha' ? 'alpha particle carries a charge of 2e' : kind === 'ion' ? 'ion carries a charge of 2e' : `${kind} carries a charge of size e`}.`, precision(3, inJoules ? 'J' : 'eV')],
      hints: ['The energy gained is |q|ΔV: the loss of electric potential energy.', '1 eV is the energy a charge e gains across 1 V.'],
      working: [
        { title: 'Formula', text: '$K = |q|\\,\\Delta V$' },
        { title: 'Substitute', text: inJoules ? `$K = ${p.charge === 2 ? '2\\times' : ''}${E_TEX}\\times${dV}$` : `$K = ${p.charge === 2 ? '2' : ''}e\\times${dV}\\,\\text{V}$` },
        { title: 'Answer', text: inJoules ? `$K = ${show(J, 3).tex}\\,\\text{J}$` : `$K = ${show(eV, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: p.charge === 2 ? 'A charge 2e gains twice as much energy as a charge e across the same potential difference.' : 'A charge e crossing 1 V gains 1 eV; the mass does not enter.',
      exact,
      sig: 3,
      unit: inJoules ? 'J' : 'eV',
      errors: [
        ...(p.charge === 2 ? [{ value: exact / 2, mistake: 'Used a charge of e instead of 2e', why: 'The energy gained is qΔV, and this particle carries 2e.', misconceptionId: 'ev-charge-ignored' }] : []),
        { value: inJoules ? eV : J, mistake: inJoules ? 'Gave the answer in electron volts' : 'Gave the answer in joules', why: '1 eV = 1.6 × 10⁻¹⁹ J.', misconceptionId: 'ev-is-volt' },
        { value: -exact, mistake: 'Gave the kinetic energy a negative sign', why: 'The particle speeds up: it gains kinetic energy as it loses potential energy.', misconceptionId: 'kinetic-energy-sign' },
      ],
    });
  },
  verify: (q) => {
    const [dV] = readNumbers(q.prompt);
    const charge = (/alpha|doubly/.test(q.prompt) ? 2 : 1) * E_CHARGE;
    // Work = force × distance across plates 1 cm apart holding the charge that gives them ΔV.
    const plates = parallelPlate({ A: 1, d: 0.01 });
    const work = charge * plates.fieldGap(plates.C * dV!) * 0.01;
    return agrees(q, q.unit === 'J' ? work : work / E_CHARGE);
  },
};

/** A dipole in a uniform field: its energy at θ, or the work to turn it from θ₁ to θ₂. */
export const dipoleEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.dipole-energy`,
  chapterId: CHAPTER,
  conceptId: 'pe-external',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const q = rng.pick([1, 2, 4, 5]);
    const d = rng.pick([2, 4, 5, 10]);
    const E = rng.pick([1, 2, 4, 5]) * 10 ** rng.pick([4, 5]);
    const p = q * 1e-6 * (d / 1000);
    const pE = p * E;
    const cos = (deg: number) => Math.round(Math.cos((deg * Math.PI) / 180) * 1e12) / 1e12;
    const turning = rng.bool();
    if (turning) {
      const [t1, t2] = rng.shuffle([0, 60, 90, 120, 180]).slice(0, 2) as [number, number];
      const W = pE * (cos(t1) - cos(t2));
      const { unit, scale } = energyUnit(W);
      return numeric({
        prompt: `A dipole is made of charges +${q} µC and −${q} µC held ${d} mm apart. It sits in a uniform electric field of ${show(E, 1).display} N/C, with its dipole moment at ${t1}° to the field. How much work must an outside agent do to turn it slowly until its moment is at ${t2}° to the field?`,
        conventions: [SIGN_NOTE, precision(3, unit)],
        hints: ['U = −pE cos θ.', 'The work done by the agent is U(θ₂) − U(θ₁) = pE(cos θ₁ − cos θ₂).'],
        working: [
          { title: 'Moment', text: `$p = q\\times2a = ${q}\\times10^{-6}\\times${n(d / 1000)} = ${show(p, 3).tex}\\,\\text{C m}$` },
          { title: 'Formula', text: `$W = pE(\\cos\\theta_1 - \\cos\\theta_2) = ${show(pE, 3).tex}\\times(\\cos${t1}^\\circ - \\cos${t2}^\\circ)$` },
          { title: 'Answer', text: `$W = ${show(W * scale, 3).tex}\\,${unitTex(unit)}$` },
        ],
        explanation: 'Turning a dipole away from the field raises its energy and takes positive work; turning it towards the field gives work back.',
        exact: W * scale,
        sig: 3,
        unit,
        errors: [
          { value: -W * scale, mistake: 'Took U(θ₁) − U(θ₂)', why: 'The work done on the dipole is the rise in its energy, U(θ₂) − U(θ₁).', misconceptionId: 'dipole-work-reversed' },
          { value: pE * (Math.sin((t2 * Math.PI) / 180) - Math.sin((t1 * Math.PI) / 180)) * scale, mistake: 'Used sin θ in the energy', why: 'U = −pE cos θ; pE sin θ is the torque.', misconceptionId: 'dipole-energy-sin' },
          { value: -pE * cos(t2) * scale, mistake: 'Gave the final energy as the work', why: 'The work is the change in energy, U(θ₂) − U(θ₁).', misconceptionId: 'dipole-work-reversed' },
        ],
      });
    }
    const theta = rng.pick([0, 60, 120, 180]);
    const U = -pE * cos(theta);
    const { unit, scale } = energyUnit(U);
    return numeric({
      prompt: `A dipole is made of charges +${q} µC and −${q} µC held ${d} mm apart. It sits in a uniform electric field of ${show(E, 1).display} N/C, with its dipole moment at ${theta}° to the field. What is its potential energy?`,
      conventions: ['Take the energy to be zero when the moment is at right angles to the field.', SIGN_NOTE, precision(3, unit)],
      hints: ['p = q × 2a.', 'U = −pE cos θ.'],
      working: [
        { title: 'Moment', text: `$p = ${q}\\times10^{-6}\\times${n(d / 1000)} = ${show(p, 3).tex}\\,\\text{C m}$` },
        { title: 'Formula', text: `$U = -pE\\cos\\theta = -${show(pE, 3).tex}\\times\\cos${theta}^\\circ$` },
        { title: 'Answer', text: `$U = ${show(U * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: 'The energy is least (most negative) with the moment along the field, and greatest against it.',
      exact: U * scale,
      sig: 3,
      unit,
      errors: [
        { value: -U * scale, mistake: 'Wrote U = +pE cos θ', why: 'The minus sign makes the aligned dipole the one of least energy.', misconceptionId: 'dipole-energy-sign' },
        { value: pE * (1 - cos(theta)) * scale, mistake: 'Took the energy as zero with the moment along the field', why: 'The convention here puts U = 0 at θ = 90°, giving U = −pE cos θ.', misconceptionId: 'dipole-zero-at-aligned' },
        ...(theta === 60 || theta === 120 ? [{ value: -pE * Math.sin((theta * Math.PI) / 180) * scale, mistake: 'Used sin θ', why: 'pE sin θ is the torque; the energy has cos θ.', misconceptionId: 'dipole-energy-sin' }] : []),
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [charge, , d, E, t1, t2] = nums as [number, number, number, number, number, number | undefined];
    const energy = (deg: number) => dipole({ q: charge * 1e-6, d: d / 1000, E, angle: (deg * Math.PI) / 180 }).energy;
    const value = t2 === undefined ? energy(t1) : energy(t2) - energy(t1);
    return agrees(q, value * scaleOf(q.unit), 1e-9);
  },
};

const ORIENTATIONS = { along: 'With p along E', against: 'With p opposite to E', across: 'With p at right angles to E', slant: 'With p at 45° to E' } as const;
type Orientation = keyof typeof ORIENTATIONS;
const ANGLE: Record<Orientation, number> = { along: 0, against: Math.PI, across: Math.PI / 2, slant: Math.PI / 4 };

/** Which orientation of a dipole in a uniform field has the least energy, the greatest, or zero energy. */
export const dipoleStable: Template<McqQuestion> = {
  id: `${CHAPTER}.dipole-stable`,
  chapterId: CHAPTER,
  conceptId: 'pe-external',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const ask = rng.pick(['stable', 'unstable', 'zero'] as const);
    const right: Orientation = ask === 'stable' ? 'along' : ask === 'unstable' ? 'against' : 'across';
    const question =
      ask === 'stable'
        ? 'In which position is the dipole in stable equilibrium, with the least potential energy?'
        : ask === 'unstable'
          ? 'In which position is the dipole in unstable equilibrium, with the greatest potential energy?'
          : 'In which position is the potential energy of the dipole zero?';
    const who = rng.pick(NAMES);
    return mcq(rng, {
      prompt: `${who} places an electric dipole of moment p in a uniform electric field E and turns it to different positions. ${question}`,
      conventions: ['The potential energy is taken as zero when p is at right angles to E.'],
      hints: ['U = −pE cos θ.', 'The torque pE sin θ is zero at θ = 0 and at θ = 180°.'],
      working: [{ title: 'Energy', text: `U = −pE cos θ: −pE at 0°, 0 at 90°, +pE at 180°. Answer: ${ORIENTATIONS[right]}.` }],
      explanation: 'Both 0° and 180° have no torque, but only at 0° does a small turn bring the dipole back.',
      correct: ORIENTATIONS[right],
      errors: [
        ask === 'stable'
          ? { value: ORIENTATIONS.against, mistake: 'Took the position against the field as stable', why: 'At 180° U is greatest; a small turn makes it swing away.', misconceptionId: 'dipole-stable-antiparallel', key: true }
          : ask === 'unstable'
            ? { value: ORIENTATIONS.along, mistake: 'Took the aligned position as unstable', why: 'At 0° U = −pE, the least: that is stable.', misconceptionId: 'dipole-stable-antiparallel', key: true }
            : { value: ORIENTATIONS.along, mistake: 'Took U = 0 with p along E', why: 'With this convention U = −pE cos θ, which is −pE at 0°.', misconceptionId: 'dipole-zero-at-aligned', key: true },
        ask === 'zero'
          ? { value: ORIENTATIONS.against, mistake: 'Thought zero torque means zero energy', why: 'At 180° the torque is zero but U = +pE.', misconceptionId: 'dipole-energy-sign' }
          : { value: ORIENTATIONS.across, mistake: 'Chose the position of greatest torque', why: 'At 90° the torque pE sin θ is greatest, so the dipole cannot stay there.', misconceptionId: 'dipole-energy-sin' },
        { value: ORIENTATIONS.slant, mistake: 'Chose a position halfway', why: 'At 45° there is a torque pE sin 45°, so it is not in equilibrium and U is not zero.', misconceptionId: 'dipole-energy-sin' },
      ],
    });
  },
  verify: (q) => {
    const energies = (Object.keys(ANGLE) as Orientation[]).map((o) => ({ o, U: dipole({ q: 1e-6, d: 1e-3, E: 1e4, angle: ANGLE[o] }).energy }));
    const want = q.prompt.includes('stable equilibrium, with the least')
      ? energies.reduce((a, b) => (b.U < a.U ? b : a))
      : q.prompt.includes('greatest')
        ? energies.reduce((a, b) => (b.U > a.U ? b : a))
        : energies.reduce((a, b) => (Math.abs(b.U) < Math.abs(a.U) ? b : a));
    return chosen(q) === ORIENTATIONS[want.o];
  },
};

export const energyTemplates = [pairEnergy, triangleEnergy, separateWork, acceleratedCharge, dipoleEnergy, dipoleStable];
