import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fieldOfCharges, norm, parallelPlate, potentialOfCharges, type PointCharge, type Vec3 } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { roundSig } from '@centum/units';
import {
  CBSE,
  CHAPTER,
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
  near,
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
 * Potential and its field (concepts `potential`, `point-potential`, `dipole-potential`, `system-potential`,
 * `equipotentials` and `conductors`; reprint 2.1–2.6 and 2.9). Every answer is re-found in @centum/em-sim by
 * superposition of point charges with the constant the prompt states ('k'): a dipole as its two charges, a charged
 * sphere as a cloud of point charges spread evenly over its surface, a uniform field as the field of two plates.
 */

const ZERO_AT_INFINITY = 'Take the potential to be zero at infinity.';
const at = (x: number, y = 0): Vec3 => [x, y, 0];
const V = (cs: PointCharge[], p: Vec3) => potentialOfCharges(cs, p, { constant: 'k' });
/** k for a charge in nC and a distance in cm: V = KNC × q/r volts (900 with k = 9 × 10⁹). */
const KNC = K * 1e-9 * 100;

/** A charge q (nC) at r (cm), and the potential there, in volts: kq/r. */
export const pointPotential: Template<NumericQuestion> = {
  id: `${CHAPTER}.point-potential`,
  chapterId: CHAPTER,
  conceptId: 'point-potential',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const q = rng.pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]) * rng.pick([1, -1]);
    const r = rng.pick([3, 4, 5, 6, 9, 10, 12, 15, 18, 20, 30, 45]);
    const exact = (K * q * 1e-9) / (r / 100);
    return numeric({
      prompt: `A small sphere carrying a charge of ${signed(q, 'nC')} is held fixed in air. What is the electric potential at a point ${r} cm from its centre?`,
      conventions: [K_NOTE, ZERO_AT_INFINITY, SIGN_NOTE, precision(3, 'V')],
      hints: ['V = (1/4πε₀) q/r, with q in coulombs and r in metres.', 'The potential has the sign of the charge.'],
      working: [
        { title: 'Formula', text: '$V = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{q}{r}$' },
        { title: 'Substitute', text: `$V = ${K_TEX}\\times\\dfrac{${qTex(q, -9)}}{${n(r / 100)}}$` },
        { title: 'Answer', text: `$V = ${show(exact, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The potential of a point charge falls as 1/r, more gently than its field, and is negative near a negative charge.',
      exact,
      sig: 3,
      unit: 'V',
      errors: [
        { value: (K * q * 1e-9) / (r / 100) ** 2, mistake: 'Divided by r²', why: 'The field of a point charge goes as 1/r²; its potential goes as 1/r.', misconceptionId: 'potential-inverse-square' },
        { value: (K * q * 1e-9) / r, mistake: 'Left r in centimetres', why: 'With k in N m² C⁻², r must be in metres.', misconceptionId: 'cm-not-metres' },
        { value: -exact, mistake: 'Gave the potential the wrong sign', why: 'V = kq/r has the sign of q.', misconceptionId: 'potential-sign-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [charge, r] = readNumbers(q.prompt);
    return agrees(q, V([{ q: charge! * 1e-9, at: at(0) }], at(r! / 100)));
  },
};

/** The work to bring a test charge q (nC) from infinity to r (cm) from a fixed Q (µC): qV. */
export const workFromInfinity: Template<NumericQuestion> = {
  id: `${CHAPTER}.work-from-infinity`,
  chapterId: CHAPTER,
  conceptId: 'potential',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const Q = rng.pick([1, 2, 3, 4, 5, 6, 8]);
    const q = rng.pick([1, 2, 3, 4, 5, 6, 10]) * rng.pick([1, -1]);
    const r = rng.pick([10, 15, 20, 30, 40, 45, 60, 90]);
    const Vp = (K * Q * 1e-6) / (r / 100);
    const W = q * 1e-9 * Vp;
    const { unit, scale } = energyUnit(W);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `A charge of +${Q} µC is fixed at a point O in air. ${who} brings a small charge of ${signed(q, 'nC')} slowly, without any change in its speed, from very far away to a point P, ${r} cm from O. How much work does ${who} do?`,
      conventions: [K_NOTE, ZERO_AT_INFINITY, SIGN_NOTE, precision(3, unit)],
      hints: ['First find the potential at P due to the fixed charge.', 'The work by the outside agent from infinity is W = qV_P.'],
      working: [
        { title: 'Potential at P', text: `$V_P = \\dfrac{kQ}{r} = \\dfrac{${K_TEX}\\times ${Q}\\times10^{-6}}{${n(r / 100)}} = ${show(Vp, 4).tex}\\,\\text{V}$` },
        { title: 'Work', text: `$W = qV_P = ${qTex(q, -9)}\\times ${show(Vp, 4).tex}$` },
        { title: 'Answer', text: `$W = ${show(W * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: q > 0 ? 'A positive charge is pushed away by +Q, so the agent must do positive work against the field.' : 'A negative charge is pulled in by +Q, so the field does the work and the agent’s work is negative.',
      exact: W * scale,
      sig: 3,
      unit,
      errors: [
        { value: -W * scale, mistake: 'Gave the work done by the field instead', why: 'The field does −qV_P; the agent does +qV_P.', misconceptionId: 'work-sign-agent-field' },
        { value: Vp, mistake: 'Gave the potential at P as the work', why: 'V_P is the work per coulomb; multiply by the charge carried.', misconceptionId: 'work-forgets-charge' },
        { value: Math.abs(W) * scale * (q < 0 ? 1 : 1e3), mistake: q < 0 ? 'Dropped the sign of the negative charge' : 'Read nC as µC', why: q < 0 ? 'W = qV_P keeps the sign of q.' : '1 nC = 10⁻⁹ C, a thousandth of a microcoulomb.', misconceptionId: q < 0 ? 'negative-charge-sign' : 'micro-nano-prefix' },
      ],
    });
  },
  verify: (q) => {
    const [Q, charge, r] = readNumbers(q.prompt);
    const scale = q.unit === 'J' ? 1 : q.unit === 'mJ' ? 1e3 : 1e6;
    return agrees(q, charge! * 1e-9 * V([{ q: Q! * 1e-6, at: at(0) }], at(r! / 100)) * scale);
  },
};

/** Work to carry q (nC) from A to B near a fixed Q (µC), by a curved path: q(V_B − V_A). */
export const workAToB: Template<NumericQuestion> = {
  id: `${CHAPTER}.work-a-to-b`,
  chapterId: CHAPTER,
  conceptId: 'potential',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const Q = rng.pick([1, 2, 3, 4, 5, 6]) * rng.pick([1, -1]);
    const q = rng.pick([1, 2, 3, 4, 5]) * rng.pick([1, -1]);
    const [rA, rB] = rng.shuffle([10, 15, 20, 30, 45, 60, 90]).slice(0, 2) as [number, number];
    const VA = (K * Q * 1e-6) / (rA / 100);
    const VB = (K * Q * 1e-6) / (rB / 100);
    const W = q * 1e-9 * (VB - VA);
    const { unit, scale } = energyUnit(W);
    return numeric({
      prompt: `A charge of ${signed(Q, 'µC')} is fixed at O in air. A small charge of ${signed(q, 'nC')} is carried slowly along a curved path from a point A, ${rA} cm from O, to a point B, ${rB} cm from O. How much work does the outside agent do?`,
      conventions: [K_NOTE, ZERO_AT_INFINITY, SIGN_NOTE, precision(3, unit)],
      hints: ['The electrostatic force is conservative: only the end points matter, not the path.', 'W = q(V_B − V_A).'],
      working: [
        { title: 'Potentials', text: `$V_A = \\dfrac{kQ}{r_A} = ${show(VA, 4).tex}\\,\\text{V}, \\quad V_B = \\dfrac{kQ}{r_B} = ${show(VB, 4).tex}\\,\\text{V}$` },
        { title: 'Work', text: `$W = q(V_B - V_A) = ${qTex(q, -9)}\\times(${show(VB - VA, 4).tex})$` },
        { title: 'Answer', text: `$W = ${show(W * scale, 3).tex}\\,${unitTex(unit)}$, whatever the path` },
      ],
      explanation: 'The curved path is a distraction: the work depends only on the potentials at A and B.',
      exact: W * scale,
      sig: 3,
      unit,
      errors: [
        { value: -W * scale, mistake: 'Took V_A − V_B', why: 'The work from A to B is q(V_end − V_start) = q(V_B − V_A).', misconceptionId: 'pd-order-reversed' },
        { value: (VB - VA), mistake: 'Gave the potential difference as the work', why: 'Multiply the potential difference by the charge carried.', misconceptionId: 'work-forgets-charge' },
        { value: q * 1e-9 * VB * scale, mistake: 'Used only the potential at B', why: 'A is not at infinity: subtract V_A.', misconceptionId: 'potential-absolute' },
      ],
    });
  },
  verify: (q) => {
    const [Q, charge, rA, rB] = readNumbers(q.prompt);
    const scale = q.unit === 'J' ? 1 : q.unit === 'mJ' ? 1e3 : 1e6;
    const field: PointCharge[] = [{ q: Q! * 1e-6, at: at(0) }];
    // B is placed off the line OA, as the curved path suggests: only the distances matter.
    const W = charge! * 1e-9 * (V(field, at(0, rB! / 100)) - V(field, at(rA! / 100)));
    return agrees(q, W * scale);
  },
};

const SIGNS = { positive: 'Positive', negative: 'Negative', zero: 'Zero', path: 'It depends on the path taken' } as const;

/** The sign of a potential difference, or of the work an agent does, near one point charge. */
export const potentialSign: Template<McqQuestion> = {
  id: `${CHAPTER}.potential-sign`,
  chapterId: CHAPTER,
  conceptId: 'potential',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const Q = rng.pick([1, -1]);
    const [rP, rQ] = rng.shuffle([5, 10, 20, 40]).slice(0, 2) as [number, number];
    const testSign = rng.pick([1, -1]);
    const askWork = rng.bool();
    const dV = Q * (1 / rP - 1 / rQ);
    const value = askWork ? testSign * dV : dV;
    const correct = value > 0 ? SIGNS.positive : SIGNS.negative;
    const opposite = value > 0 ? SIGNS.negative : SIGNS.positive;
    const source = Q > 0 ? 'positive' : 'negative';
    return mcq(rng, {
      prompt: askWork
        ? `A ${source} point charge is fixed at O. A small ${testSign > 0 ? 'positive' : 'negative'} test charge is carried slowly from a point Q, ${rQ} cm from O, to a point P, ${rP} cm from O. What is the sign of the work done by the outside agent?`
        : `A ${source} point charge is fixed at O. Point P is ${rP} cm from O and point Q is ${rQ} cm from O. What is the sign of the potential difference V_P − V_Q?`,
      conventions: [ZERO_AT_INFINITY],
      hints: ['V = kq/r: near a positive charge V is higher closer in; near a negative charge it is lower closer in.', askWork ? 'W = q_test (V_P − V_Q).' : 'Compare the two potentials.'],
      working: [
        { title: 'Potentials', text: `V ∝ ${Q > 0 ? '+' : '−'}1/r, so V is ${dV > 0 ? 'higher' : 'lower'} at P (${rP} cm) than at Q (${rQ} cm): V_P − V_Q is ${dV > 0 ? 'positive' : 'negative'}.` },
        ...(askWork ? [{ title: 'Work', text: `W = q(V_P − V_Q) with q ${testSign > 0 ? 'positive' : 'negative'}: W is ${value > 0 ? 'positive' : 'negative'}.` }] : []),
      ],
      explanation: 'The sign follows from V = kq/r and W = q ΔV; the work does not depend on the path.',
      correct,
      errors: [
        { value: opposite, mistake: askWork ? 'Lost a sign: of the charge, or of the order of the end points' : 'Took V_Q − V_P, or forgot the sign of the source', why: askWork ? 'W = q(V_end − V_start), keeping the sign of q.' : 'ΔV is V_P − V_Q, and V has the sign of the source charge.', misconceptionId: askWork ? 'negative-charge-sign' : 'pd-order-reversed', key: true },
        { value: SIGNS.zero, mistake: askWork ? 'Thought no work is done when the charge is moved slowly' : 'Took the potential difference as zero', why: askWork ? 'Moving slowly keeps the kinetic energy fixed, but the agent still works against the field.' : 'P and Q are at different distances, so on different equipotentials.', misconceptionId: askWork ? 'work-zero-at-rest' : 'potential-absolute' },
        { value: SIGNS.path, mistake: 'Thought the answer depends on the path', why: 'The electrostatic force is conservative: the work depends only on the end points.', misconceptionId: 'work-path-dependent' },
      ],
    });
  },
  verify: (q) => {
    const negativeSource = q.prompt.startsWith('A negative');
    const [rP, rQ] = q.prompt.includes('What is the sign of the work')
      ? (() => {
          const [first, second] = readNumbers(q.prompt);
          return [second!, first!];
        })()
      : (readNumbers(q.prompt) as [number, number]);
    const field: PointCharge[] = [{ q: negativeSource ? -1e-9 : 1e-9, at: at(0) }];
    let value = V(field, at(rP! / 100)) - V(field, at(0, rQ! / 100));
    if (q.prompt.includes('What is the sign of the work')) value *= q.prompt.includes('small negative test') ? -1 : 1;
    return chosen(q) === (value > 0 ? SIGNS.positive : SIGNS.negative);
  },
};

/** Two charges on a line and a point P on that line: V = k(q₁/r₁ + q₂/r₂). */
export const linePotential: Template<NumericQuestion> = {
  id: `${CHAPTER}.line-potential`,
  chapterId: CHAPTER,
  conceptId: 'system-potential',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const q1 = rng.pick([2, 3, 4, 5, 6, 8, 10]) * rng.pick([1, -1]);
    const q2 = rng.pick([2, 3, 4, 5, 6, 8, 10]) * rng.pick([1, -1]);
    const d = rng.pick([6, 8, 10, 12, 15, 20]);
    const beyond = rng.bool(0.35);
    const p = beyond ? d + rng.pick([3, 5, 10]) : rng.int(1, d - 1);
    const r1 = p;
    const r2 = Math.abs(d - p);
    const exact = KNC * (q1 / r1 + q2 / r2);
    if (Math.abs(exact) < 20) return null;
    const figure = charges('line', { q1: signed(q1, 'nC'), q2: signed(q2, 'nC'), d12: `${d} cm`, P: 'P' }, `Two point charges on a line, ${signed(q1, 'nC')} on the left and ${signed(q2, 'nC')} on the right, ${d} cm apart, and a point P on the same line.`, { n: 2, d12: d, p, s1: sign(q1), s2: sign(q2) });
    return numeric({
      prompt: `Point charges of ${signed(q1, 'nC')} and ${signed(q2, 'nC')} are held ${d} cm apart in air. P is on the line through them, ${r1} cm from the first charge and ${r2} cm from the second${beyond ? ' (beyond the second charge)' : ' (between them)'}. Find the electric potential at P.`,
      figure,
      conventions: [K_NOTE, ZERO_AT_INFINITY, SIGN_NOTE, precision(3, 'V')],
      hints: ['Find each charge’s potential at P, with its sign.', 'Potential is a scalar: add the two as plain numbers.'],
      working: [
        { title: 'Formula', text: '$V = \\dfrac{1}{4\\pi\\varepsilon_0}\\left(\\dfrac{q_1}{r_1} + \\dfrac{q_2}{r_2}\\right)$' },
        { title: 'Substitute', text: `$V = ${K_TEX}\\left(\\dfrac{${qTex(q1, -9)}}{${n(r1 / 100)}} + \\dfrac{${qTex(q2, -9)}}{${n(r2 / 100)}}\\right) = ${n(KNC * (q1 / r1), 2)} + (${n(KNC * (q2 / r2), 2)})$` },
        { title: 'Answer', text: `$V = ${show(exact, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'No directions are needed: each charge adds kq/r, positive or negative, to the total.',
      exact,
      sig: 3,
      unit: 'V',
      errors: [
        { value: KNC * (Math.abs(q1) / r1 + Math.abs(q2) / r2), mistake: 'Ignored the signs of the charges', why: 'A negative charge contributes a negative potential.', misconceptionId: 'potential-signs-ignored' },
        { value: KNC * (q1 / r1 - q2 / r2), mistake: 'Subtracted the second potential, as if the two pointed opposite ways', why: 'Potentials have no direction; they are added with the signs of their charges.', misconceptionId: 'potential-added-as-vectors' },
        { value: KNC * 1e-2 * (q1 / r1 + q2 / r2), mistake: 'Left the distances in centimetres', why: 'With k in N m² C⁻², distances must be in metres.', misconceptionId: 'system-cm-not-metres' },
      ],
    });
  },
  verify: (q) => {
    const [q1, q2, d, r1] = readNumbers(q.prompt);
    const field: PointCharge[] = [
      { q: q1! * 1e-9, at: at(0) },
      { q: q2! * 1e-9, at: at(d! / 100) },
    ];
    return agrees(q, V(field, at(r1! / 100)));
  },
};

/** The point of zero potential between (or beyond) a positive and a negative charge. */
export const zeroPotential: Template<NumericQuestion> = {
  id: `${CHAPTER}.zero-potential`,
  chapterId: CHAPTER,
  conceptId: 'system-potential',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const a = rng.pick([1, 2, 3, 4, 5, 6, 7]);
    const b = rng.pick([1, 2, 3, 4, 5, 6, 7]);
    if (a === b) return null;
    const unit = rng.pick([1, 2]);
    const [qa, qb] = [a * unit, b * unit];
    const d = rng.pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 24, 30]);
    // Never the reprint's own pairs (a 3 : 2 ratio 15 cm apart, a 5 : 3 ratio 16 cm apart): the same question with
    // the charges scaled would have the same answer (rulings-2-phy12-02 R2-07).
    if ((2 * a === 3 * b && d === 15) || (3 * a === 5 * b && d === 16)) return null;
    const outside = rng.bool(0.35) && qa > qb;
    const exact = outside ? (qb * d) / (qa - qb) : (qa * d) / (qa + qb);
    const fromWrong = outside ? d + exact : d - exact;
    return numeric({
      prompt: outside
        ? `Charges of +${qa} nC and −${qb} nC are held ${d} cm apart in air. Besides a point between them, the potential is zero at one point on the line through them outside the pair, beyond the −${qb} nC charge. How far is that point from the −${qb} nC charge?`
        : `Charges of +${qa} nC and −${qb} nC are held ${d} cm apart in air. At what distance from the +${qa} nC charge, on the line between the two, is the electric potential zero?`,
      conventions: [ZERO_AT_INFINITY, precision(3, 'cm')],
      hints: ['At the point, kq₁/r₁ + kq₂/r₂ = 0, so q₁/r₁ = |q₂|/r₂.', outside ? 'Let the point be y beyond the negative charge: r₁ = d + y and r₂ = y.' : 'Let the point be x from the positive charge: r₁ = x and r₂ = d − x.'],
      working: outside
        ? [
            { title: 'Condition', text: `$\\dfrac{${qa}}{${d} + y} = \\dfrac{${qb}}{y}$` },
            { title: 'Solve', text: `$${qa}y = ${qb}(${d} + y) \\Rightarrow y = \\dfrac{${qb}\\times${d}}{${qa} - ${qb}}$` },
            { title: 'Answer', text: `$y = ${show(exact, 3).tex}\\,\\text{cm}$ beyond the −${qb} nC charge` },
          ]
        : [
            { title: 'Condition', text: `$\\dfrac{${qa}}{x} = \\dfrac{${qb}}{${d} - x}$` },
            { title: 'Solve', text: `$${qa}(${d} - x) = ${qb}x \\Rightarrow x = \\dfrac{${qa}\\times${d}}{${qa} + ${qb}}$` },
            { title: 'Answer', text: `$x = ${show(exact, 3).tex}\\,\\text{cm}$ from the +${qa} nC charge` },
          ],
      explanation: 'The zero of potential lies nearer the smaller charge; k cancels, so only the ratio of the charges matters.',
      exact,
      sig: 3,
      unit: 'cm',
      errors: [
        { value: fromWrong, mistake: 'Measured from the other charge', why: 'Read again which charge the distance is asked from.', misconceptionId: 'zero-potential-wrong-charge' },
        { value: outside ? (Math.sqrt(qb) * d) / (Math.sqrt(qa) - Math.sqrt(qb)) : (Math.sqrt(qa) * d) / (Math.sqrt(qa) + Math.sqrt(qb)), mistake: 'Used 1/r², the condition for zero field', why: 'The potential of each charge goes as 1/r, not 1/r².', misconceptionId: 'zero-potential-inverse-square' },
        { value: d / 2, mistake: 'Took the midpoint', why: 'The midpoint has zero potential only for equal and opposite charges.', misconceptionId: 'zero-potential-midpoint' },
      ],
    });
  },
  verify: (q) => {
    const [qa, qb, d] = readNumbers(q.prompt);
    const field: PointCharge[] = [
      { q: qa! * 1e-9, at: at(0) },
      { q: qb! * 1e-9, at: at(d! / 100) },
    ];
    const x = q.prompt.includes('outside the pair') ? d! + q.exact! : q.exact!;
    const scale = Math.abs(V([{ q: qa! * 1e-9, at: at(0) }], at(d! / 100)));
    const zero = Math.abs(V(field, at(x / 100))) <= 1e-9 * scale;
    return zero && x > 0 && (q.prompt.includes('outside the pair') ? x > d! : x < d!) && q.answer === roundSig(q.exact!, 3);
  },
};

/** Four charges at the corners of a square, each r from the centre: V at the centre is kΣq/r. */
export const squarePotential: Template<NumericQuestion> = {
  id: `${CHAPTER}.square-potential`,
  chapterId: CHAPTER,
  conceptId: 'system-potential',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const qs = Array.from({ length: 4 }, () => rng.pick([1, 2, 3, 4, 5, 6]) * rng.pick([1, 1, -1]));
    const total = qs.reduce((s, x) => s + x, 0);
    if (total === 0) return null;
    const r = rng.pick([3, 5, 6, 9, 10, 15]);
    const exact = KNC * (total / r);
    const labels = { q1: signed(qs[0]!, 'nC'), q2: signed(qs[1]!, 'nC'), q3: signed(qs[2]!, 'nC'), q4: signed(qs[3]!, 'nC'), P: 'O' };
    const figure = charges('square', labels, `A square with a point charge at each corner: ${labels.q1} top left, ${labels.q2} top right, ${labels.q3} bottom right, ${labels.q4} bottom left, and its centre O.`, { s1: sign(qs[0]!), s2: sign(qs[1]!), s3: sign(qs[2]!), s4: sign(qs[3]!) });
    return numeric({
      prompt: `Charges of ${qs.map((x) => signed(x, 'nC')).join(', ')} sit at the four corners of a square, in order round it. Each diagonal of the square is ${2 * r} cm long. Find the electric potential at the centre O of the square.`,
      figure,
      conventions: [K_NOTE, ZERO_AT_INFINITY, VACUUM, SIGN_NOTE, precision(3, 'V')],
      hints: ['Every corner is half a diagonal from the centre.', 'Add the four potentials as signed numbers: V = kΣq/r.'],
      working: [
        { title: 'Distance', text: `$r = \\tfrac12\\times${2 * r}\\,\\text{cm} = ${n(r / 100)}\\,\\text{m}$ for every corner` },
        { title: 'Sum', text: `$V = \\dfrac{k}{r}\\sum q = \\dfrac{${K_TEX}\\times(${total})\\times10^{-9}}{${n(r / 100)}}$` },
        { title: 'Answer', text: `$V = ${show(exact, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'With all four charges the same distance from O, only their algebraic sum matters, wherever each one sits.',
      exact,
      sig: 3,
      unit: 'V',
      errors: [
        { value: exact / Math.SQRT2, mistake: 'Used the side of the square as the distance', why: 'The corners are half a diagonal, not a side, from the centre.', misconceptionId: 'centre-distance-side' },
        { value: (KNC * qs.reduce((s, x) => s + Math.abs(x), 0)) / r, mistake: 'Ignored the signs of the charges', why: 'Negative charges give negative potentials.', misconceptionId: 'potential-signs-ignored' },
        { value: exact / 2, mistake: 'Used the whole diagonal as the distance', why: 'The centre is halfway along each diagonal.', misconceptionId: 'centre-distance-side' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [a, b, c, d, diagonal] = nums as [number, number, number, number, number];
    const h = diagonal / 2 / 100 / Math.SQRT2;
    const corners: PointCharge[] = [
      { q: a * 1e-9, at: at(-h, h) },
      { q: b * 1e-9, at: at(h, h) },
      { q: c * 1e-9, at: at(h, -h) },
      { q: d * 1e-9, at: at(-h, -h) },
    ];
    return agrees(q, V(corners, at(0)));
  },
};

/** A short dipole, ±q (nC) 2a (mm) apart, and a point r (cm) away at θ to p: V = kp cos θ/r². */
export const dipolePotential: Template<NumericQuestion> = {
  id: `${CHAPTER}.dipole-potential`,
  chapterId: CHAPTER,
  conceptId: 'dipole-potential',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const q = rng.pick([2, 4, 5, 6, 8, 10, 12, 15]);
    const sep = rng.pick([1, 2]);
    const r = rng.pick([10, 12, 15, 20, 30]);
    const theta = rng.pick([0, 60, 120, 180]);
    const p = q * 1e-9 * (sep / 1000);
    const cos = Math.cos((theta * Math.PI) / 180);
    const exact = (K * p * cos) / (r / 100) ** 2;
    const axial = theta === 0;
    const figure = axial ? charges('dipole', { q1: `−${q} nC`, q2: `+${q} nC`, d: `${sep} mm`, P: 'P', r: `${r} cm`, p: 'p' }, `A short dipole, −${q} nC on the left and +${q} nC on the right, ${sep} mm apart, and a point P on its axis beyond the positive charge, ${r} cm from the centre.`) : undefined;
    return numeric({
      prompt: `An electric dipole is made of charges +${q} nC and −${q} nC held ${sep} mm apart. Point P is ${r} cm from the centre of the dipole, and the line from the centre to P makes an angle of ${theta}° with the dipole moment p (which points from −q to +q). Find the electric potential at P.`,
      ...(figure ? { figure } : {}),
      conventions: [K_NOTE, 'Treat the dipole as short: P is far away compared with its length.', ZERO_AT_INFINITY, SIGN_NOTE, precision(3, 'V')],
      hints: ['p = q × (separation).', 'For a short dipole V = kp cos θ/r².'],
      working: [
        { title: 'Dipole moment', text: `$p = q\\times2a = ${q}\\times10^{-9}\\times${n(sep / 1000)} = ${show(p, 3).tex}\\,\\text{C m}$` },
        { title: 'Formula', text: `$V = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{p\\cos\\theta}{r^2} = \\dfrac{${K_TEX}\\times${show(p, 3).tex}\\times\\cos${theta}^\\circ}{(${n(r / 100)})^2}$` },
        { title: 'Answer', text: `$V = ${show(exact, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'A dipole’s potential falls as 1/r² and depends on the direction through cos θ: positive on the side of +q, negative on the side of −q, zero on the equatorial plane.',
      exact,
      sig: 3,
      unit: 'V',
      errors: [
        { value: (K * p * cos) / (r / 100), mistake: 'Divided by r, as for a single charge', why: 'The potentials of +q and −q nearly cancel, leaving kp cos θ/r².', misconceptionId: 'dipole-potential-inverse-r' },
        { value: (K * p * cos) / (r / 100) ** 3, mistake: 'Divided by r³, as for the dipole’s field', why: 'The field goes as 1/r³; the potential as 1/r².', misconceptionId: 'dipole-potential-inverse-cube' },
        { value: exact / 2, mistake: 'Took p = q × half the separation', why: 'p is q times the whole distance between the charges.', misconceptionId: 'dipole-moment-half' },
        ...(theta === 60 || theta === 120 ? [{ value: (K * p * Math.sin((theta * Math.PI) / 180)) / (r / 100) ** 2, mistake: 'Used sin θ', why: 'V depends on the component of r̂ along p: cos θ.', misconceptionId: 'dipole-uses-sin' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [charge, , sep, r, theta] = readNumbers(q.prompt);
    const a = sep! / 1000 / 2;
    // +q on the +x side, so p points along +x; P at angle θ from +x.
    const dipoleCharges: PointCharge[] = [
      { q: charge! * 1e-9, at: at(a) },
      { q: -charge! * 1e-9, at: at(-a) },
    ];
    const t = (theta! * Math.PI) / 180;
    const exactV = V(dipoleCharges, at((r! / 100) * Math.cos(t), (r! / 100) * Math.sin(t)));
    // The short-dipole formula drops terms of order (a/r)², here at most 10⁻⁴ of the answer (a = 1 mm at r = 10 cm,
    // on the axis): 2 × 10⁻⁴ bounds that with a factor of 2 and stays well inside the 3 s.f. rounding.
    return near(q.exact!, exactV, 2e-4) && q.answer === roundSig(q.exact!, 3);
  },
};

/** E from V: between parallel equipotential planes (ΔV/d), or at a point near one charge (V/r). */
export const fieldFromPotential: Template<NumericQuestion> = {
  id: `${CHAPTER}.field-from-potential`,
  chapterId: CHAPTER,
  conceptId: 'equipotentials',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    if (rng.bool()) {
      const V1 = rng.pick([40, 60, 80, 100, 120, 150, 200]);
      const V2 = rng.pick([0, 10, 20, 30, 50]);
      const d = rng.pick([2, 4, 5, 8, 10, 25]);
      if (V2 >= V1) return null;
      const exact = (V1 - V2) / (d / 100);
      return numeric({
        prompt: `In a region of uniform electric field, two flat equipotential surfaces at ${V1} V and ${V2} V are parallel and ${d} cm apart. Find the size of the electric field between them.`,
        conventions: [precision(3, 'V/m')],
        hints: ['E = −dV/dl along the normal to the equipotentials.', 'For a uniform field E = ΔV/d, with d in metres.'],
        working: [
          { title: 'Formula', text: '$E = \\dfrac{|\\Delta V|}{d}$' },
          { title: 'Substitute', text: `$E = \\dfrac{${V1} - ${V2}}{${n(d / 100)}}$` },
          { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{V/m}$, from the ${V1} V surface towards the ${V2} V surface` },
        ],
        explanation: 'The field is at right angles to the equipotentials and points the way the potential falls.',
        exact,
        sig: 3,
        unit: 'V/m',
        errors: [
          { value: (V1 - V2) * (d / 100), mistake: 'Multiplied by the spacing', why: 'E is the potential difference per unit distance: divide.', misconceptionId: 'field-is-v-times-d' },
          { value: (V1 - V2) / d, mistake: 'Left the spacing in centimetres', why: 'V/m needs d in metres.', misconceptionId: 'field-spacing-cm' },
          { value: (V1 + V2) / (d / 100), mistake: 'Added the two potentials', why: 'Only the difference between the surfaces sets the field.', misconceptionId: 'field-from-sum' },
        ],
      });
    }
    const Vp = rng.pick([150, 300, 450, 600, 900, 1200, 1800]);
    const r = rng.pick([5, 10, 15, 20, 30, 45, 60]);
    const exact = Vp / (r / 100);
    return numeric({
      prompt: `The electric potential at a point P, ${r} cm from a small charged sphere, is ${Vp} V. Find the size of the electric field at P.`,
      conventions: [ZERO_AT_INFINITY, 'The sphere acts as a point charge at its centre.', precision(3, 'V/m')],
      hints: ['V = kq/r and E = kq/r².', 'Divide one by the other: E = V/r.'],
      working: [
        { title: 'Relation', text: '$V = \\dfrac{kq}{r},\\ E = \\dfrac{kq}{r^2} \\Rightarrow E = \\dfrac{V}{r}$' },
        { title: 'Substitute', text: `$E = \\dfrac{${Vp}}{${n(r / 100)}}$` },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{V/m}$` },
      ],
      explanation: 'For a point charge E = −dV/dr = kq/r² = V/r: no value of k is needed.',
      exact,
      sig: 3,
      unit: 'V/m',
      errors: [
        { value: Vp / (r / 100) ** 2, mistake: 'Divided V by r²', why: 'E = kq/r² and V = kq/r, so E = V/r.', misconceptionId: 'field-from-potential-r2' },
        { value: Vp * (r / 100), mistake: 'Multiplied V by r', why: 'E is V divided by r.', misconceptionId: 'field-is-v-times-d' },
        { value: Vp / r, mistake: 'Left r in centimetres', why: 'V/m needs r in metres.', misconceptionId: 'field-spacing-cm' },
      ],
    });
  },
  verify: (q) => {
    if (q.prompt.startsWith('In a region of uniform')) {
      const [V1, V2, d] = readNumbers(q.prompt);
      // Two large plates d apart holding the charge that gives them this potential difference.
      const plates = parallelPlate({ A: 1, d: d! / 100 });
      return agrees(q, plates.fieldGap(plates.C * (V1! - V2!)));
    }
    const [r, Vp] = readNumbers(q.prompt);
    const charge = (Vp! * (r! / 100)) / K;
    return agrees(q, norm(fieldOfCharges([{ q: charge, at: at(0) }], at(r! / 100), { constant: 'k' })));
  },
};

/** Points spread evenly over a sphere (a Fibonacci lattice), each carrying an equal share of Q. */
function sphereCharges(Q: number, R: number, count = 4000): PointCharge[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const z = 1 - (2 * (i + 0.5)) / count;
    const s = Math.sqrt(1 - z * z);
    return { q: Q / count, at: [R * s * Math.cos(golden * i), R * s * Math.sin(golden * i), R * z] as Vec3 };
  });
}

/** A charged hollow metal sphere: kQ/R everywhere inside, kQ/r outside. */
export const conductorPotential: Template<NumericQuestion> = {
  id: `${CHAPTER}.conductor-potential`,
  chapterId: CHAPTER,
  conceptId: 'conductors',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const R = rng.pick([5, 6, 9, 10, 12, 15, 18, 20]);
    const Q = rng.pick([1, 2, 3, 4, 5, 6, 8, 10]) * rng.pick([1, 1, -1]);
    const where = rng.pick(['centre', 'inside', 'outside', 'outside'] as const);
    const r = where === 'centre' ? 0 : where === 'inside' ? R / 2 : rng.pick([2, 3]) * R;
    const VR = (K * Q * 1e-9) / (R / 100);
    const exact = r <= R ? VR : (K * Q * 1e-9) / (r / 100);
    const point = where === 'centre' ? 'at its centre' : `at a point ${n(r)} cm from its centre`;
    return numeric({
      prompt: `A hollow metal sphere of radius ${R} cm, in air, is given a charge of ${signed(Q, 'nC')}. What is the electric potential ${point}?`,
      conventions: [K_NOTE, ZERO_AT_INFINITY, SIGN_NOTE, precision(3, 'V')],
      hints: ['The charge spreads over the outer surface, and the field inside the metal and the cavity is zero.', r <= R ? 'With no field inside, no work is done moving a charge there: V inside equals V on the surface.' : 'Outside, the sphere acts as a point charge at its centre.'],
      working: [
        { title: 'Rule', text: r <= R ? 'E = 0 inside, so V is the same everywhere inside as on the surface: $V = \\dfrac{kQ}{R}$' : 'Outside: $V = \\dfrac{kQ}{r}$' },
        { title: 'Substitute', text: `$V = \\dfrac{${K_TEX}\\times${qTex(Q, -9)}}{${n((r <= R ? R : r) / 100)}}$` },
        { title: 'Answer', text: `$V = ${show(exact, 3).tex}\\,\\text{V}$` },
      ],
      explanation: r <= R ? 'Zero field inside does not mean zero potential: the potential is constant there, at its surface value.' : 'Beyond the surface the potential falls as 1/r, as for a point charge.',
      exact,
      sig: 3,
      unit: 'V',
      errors:
        r <= R
          ? [
              { value: 0, mistake: 'Took the potential inside as zero because the field is zero', why: 'E = 0 means V does not change inside; it stays at its surface value kQ/R.', misconceptionId: 'conductor-potential-zero-inside' },
              ...(where === 'inside' ? [{ value: (K * Q * 1e-9) / (r / 100), mistake: 'Used the distance from the centre, as for a point charge', why: 'Inside the sphere V is constant at kQ/R.', misconceptionId: 'shell-inside-uses-r' }] : []),
              { value: (K * Q * 1e-9) / (R / 100) ** 2, mistake: 'Gave kQ/R², the size of the field just outside the surface', why: 'The field is kQ/R² just outside and zero inside; the potential is kQ/R.', misconceptionId: 'conductor-field-inside' },
            ]
          : [
              { value: VR, mistake: 'Used the radius instead of the distance', why: 'Outside, V = kQ/r with r from the centre.', misconceptionId: 'shell-outside-uses-radius' },
              { value: (K * Q * 1e-9) / (r / 100 - R / 100), mistake: 'Measured from the surface', why: 'The sphere acts as a point charge at its centre.', misconceptionId: 'shell-outside-uses-radius' },
              { value: (K * Q * 1e-9) / (r / 100) ** 2, mistake: 'Divided by r²', why: 'The field goes as 1/r²; the potential as 1/r.', misconceptionId: 'sphere-potential-inverse-square' },
            ],
    });
  },
  verify: (q) => {
    const [R, Q, rRead] = readNumbers(q.prompt);
    const r = q.prompt.includes('at its centre') ? 0 : rRead!;
    const shell = sphereCharges(Q! * 1e-9, R! / 100);
    // The point is placed off every lattice axis (a unit direction); 4000 points give the potential to within
    // 1.5 × 10⁻⁶ at R/2, 2R and 3R, and exactly at the centre, so 10⁻⁵ is tight and well inside the 3 s.f. rounding.
    const p: Vec3 = r === 0 ? [0, 0, 0] : [(r / 100) * 0.6, (r / 100) * 0.48, (r / 100) * 0.64];
    return near(q.exact!, V(shell, p), 1e-5) && q.answer === roundSig(q.exact!, 3);
  },
};

export const potentialTemplates = [pointPotential, workFromInfinity, workAToB, potentialSign, linePotential, zeroPotential, squarePotential, dipolePotential, fieldFromPotential, conductorPotential];
