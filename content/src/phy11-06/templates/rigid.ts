import type { CommonError, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, farFrom, G, G_NOTE, gOf, handOk, inertiaBySlices, meta, near, nt, numeric, PI_HAND, PI_NOTE, readNumbers, sig3, spin, square, t3, tidy } from './kit';

/**
 * Equilibrium of rigid bodies, moment of inertia, and rotation about a fixed axis (concepts `rigid-equilibrium`,
 * `moment-of-inertia`, `rotational-kinematics`, `rotational-dynamics`; reprint 6.8 to 6.11). Every moment of inertia is
 * given in the question or stated as a standard result (CBSE: values without derivation). Roots are whole, ladder
 * distances are tidy, and g and π are stated. No table holds a lab's opening case (the see-saw of 24 kg and 36 kg; the 4 kg disc of radius 0.5 m).
 * `verify` steps the motion through time (`spin`) or sums moments about another point, never the closed formula.
 */

// ---------------------------------------------------------------- rigid-equilibrium

type SeeSaw = { m1: number; d1: number; m2: number };
const SEESAWS: SeeSaw[] = [];
const seeSawErrors = ({ m1, d1, m2 }: SeeSaw) => [(m2 * d1) / m1, d1, (m1 * d1) / (m1 + m2)];
for (const m1 of [20, 24, 25, 28, 30, 32, 35, 36, 40, 45])
  for (const m2 of [20, 24, 25, 28, 30, 32, 35, 36, 40, 45])
    for (const d1 of [1.2, 1.4, 1.5, 1.6, 1.8, 2]) {
      const d2 = (m1 * d1) / m2;
      // 24 kg against 36 kg is the equilibrium lab's opening pair.
      if (m1 === m2 || d2 > 2.4 || d2 < 0.8 || (m1 + m2 === 60 && Math.min(m1, m2) === 24)) continue;
      if (tidy(d2, 3) && handOk(d2) && farFrom(d2, seeSawErrors({ m1, d1, m2 }))) SEESAWS.push({ m1, d1, m2 });
    }

export const seeSaw: Template<NumericQuestion> = {
  ...meta('see-saw', 'rigid-equilibrium', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const c = rng.pick(SEESAWS);
    const { m1, d1, m2 } = c;
    const d2 = (m1 * d1) / m2;
    const [inverted, equal, total] = seeSawErrors(c);
    return numeric({
      prompt: `A uniform see-saw is pivoted at its middle. A child of mass ${m1} kg sits ${d1} m from the pivot on one side. How far from the pivot, on the other side, must a child of mass ${m2} kg sit to balance the see-saw level, in m?`,
      hints: ['Take moments about the pivot; the see-saw’s own weight acts there and has no moment.', 'Principle of moments: (first weight) × (its arm) = (second weight) × (its arm); g cancels.'],
      working: [
        { title: 'Moments about the pivot', text: '$m_1g\\,d_1 = m_2g\\,d_2$' },
        { title: 'Substitute', text: `$d_2 = \\dfrac{m_1d_1}{m_2} = \\dfrac{${m1}\\times${d1}}{${m2}}$` },
        { title: 'Answer', text: `$d_2 = ${t3(d2)}\\ \\text{m}$` },
      ],
      explanation: 'The heavier child sits nearer the pivot.',
      exact: d2,
      unit: 'm',
      errors: [
        { value: inverted!, mistake: 'Turned the ratio of the masses upside down', why: 'The products mass × arm must be equal, so the larger mass goes with the smaller arm.', key: true, misconceptionId: 'arms-inverted' },
        { value: equal!, mistake: 'Made the two distances equal', why: 'Equal arms balance only equal weights.', misconceptionId: 'equal-arms' },
        { value: total!, mistake: 'Divided by the total mass', why: 'That is the form of a centre-of-mass sum; here the moment m₁d₁ is balanced by the second child’s mass alone.', misconceptionId: 'total-mass-used' },
      ],
    });
  },
  verify: (q) => {
    const [m1, d1, m2] = readNumbers(q.prompt);
    // Balanced on the pivot means the centre of mass of the two children is at the pivot.
    const x = q.exact ?? NaN;
    return Math.abs((m2! * x - m1! * d1!) / (m1! + m2!)) < 1e-9 && agrees(q, x);
  },
};

type Beam = { M: number; L: number; m: number; x: number; ask: 'near' | 'far' };
const BEAMS: Beam[] = [];
/** Force from support A (near, x from the person) or B (far), and the named mistakes for that support. */
function beamCase({ M, L, m, x, ask }: Beam) {
  const far = G * (M / 2 + (m * x) / L);
  const nearA = G * (M / 2 + (m * (L - x)) / L);
  const answer = ask === 'far' ? far : nearA;
  const load = ask === 'far' ? (G * m * x) / L : (G * m * (L - x)) / L;
  return { answer, load, half: (G * (M + m)) / 2, other: ask === 'far' ? nearA : far, whole: load + G * M };
}
for (const M of [10, 16, 20, 24, 30, 40])
  for (const L of [4, 5, 6])
    for (const m of [50, 60, 70, 75])
      for (const x of [1, 1.5, 2, 2.5])
        for (const ask of ['near', 'far'] as const) {
          if (x >= L / 2) continue;
          const b = beamCase({ M, L, m, x, ask });
          if (tidy((m * x) / L, 2) && handOk(b.answer) && farFrom(b.answer, [b.load, b.half, b.other, b.whole])) BEAMS.push({ M, L, m, x, ask });
        }

export const beamReaction: Template<NumericQuestion> = {
  ...meta('beam-reaction', 'rigid-equilibrium', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const c = rng.pick(BEAMS);
    const { M, L, m, x, ask } = c;
    const b = beamCase(c);
    const far = ask === 'far';
    const arm = far ? x : L - x;
    return numeric({
      prompt: `A uniform plank AB, ${L} m long and of mass ${M} kg, rests level on two trestles, one under each end. A painter of mass ${m} kg stands on it ${x} m from the end A. What upward force does the trestle at ${far ? 'B' : 'A'} exert on the plank, in N?`,
      conventions: [G_NOTE, sig3],
      hints: [`Take moments about the end ${far ? 'A' : 'B'}: the force there then has no moment.`, 'The plank is uniform, so its weight acts at its middle.'],
      working: [
        { title: `Moments about ${far ? 'A' : 'B'}`, text: `$R\\times${L} = Mg\\times\\dfrac{L}{2} + mg\\times${nt(arm, 2)}$, with the painter ${nt(arm, 2)} m from ${far ? 'A' : 'B'}` },
        { title: 'Substitute', text: `$R = ${G}\\left(\\dfrac{${M}}{2} + \\dfrac{${m}\\times${nt(arm, 2)}}{${L}}\\right) = ${G}\\times${nt(M / 2 + (m * arm) / L, 3)}$` },
        { title: 'Answer', text: `$R = ${t3(b.answer)}\\ \\text{N}$` },
      ],
      explanation: 'The two upward forces add up to the total weight, but the trestle nearer the painter carries more of it.',
      exact: b.answer,
      unit: 'N',
      errors: [
        { value: b.load, mistake: 'Left out the weight of the plank', why: 'The plank’s own weight acts at its middle, and each trestle carries half of it.', key: true, misconceptionId: 'beam-weight-ignored' },
        { value: b.half, mistake: 'Shared the total weight equally', why: 'The painter is not at the middle, so the moments make the two forces different.', misconceptionId: 'shared-equally' },
        { value: b.other, mistake: 'Found the force at the other trestle', why: `The force asked for is at ${far ? 'B' : 'A'}: take moments about ${far ? 'A' : 'B'} to find it directly.`, misconceptionId: 'other-support' },
        { value: b.whole, mistake: 'Took the plank’s weight as acting at the far end', why: 'A uniform plank’s weight acts at its middle, so its arm is L/2, not L.', misconceptionId: 'weight-not-at-middle' },
      ],
    });
  },
  verify: (q) => {
    const [L, M, m, x] = readNumbers(q.prompt);
    const g = gOf(q);
    const askB = q.prompt.includes('trestle at B');
    const R = q.exact ?? NaN;
    // Moments about the middle of the plank, with the other force from the balance of vertical forces.
    const other = (M! + m!) * g - R;
    const [RA, RB] = askB ? [other, R] : [R, other];
    return Math.abs(RB * (L! / 2) - RA * (L! / 2) + m! * g * (L! / 2 - x!)) < 1e-6 && agrees(q, R);
  },
};

type Ladder = { M: number; b: number; h: number };
const LADDERS: Ladder[] = [];
const ladderErrors = ({ M, b, h }: Ladder) => [(M * G * b) / h, (M * G * h) / (2 * b), M * G];
for (const M of [8, 10, 12, 15, 16, 18])
  for (const [b, h] of [[1.2, 1.6], [1.5, 2], [1.8, 2.4], [2.4, 3.2], [1.5, 3.6], [2, 4.8], [1.4, 4.8], [1.2, 3.5]] as const) {
    const F = (M * G * b) / (2 * h);
    if (handOk(F) && farFrom(F, ladderErrors({ M, b, h }))) LADDERS.push({ M, b, h });
  }

export const ladder: Template<NumericQuestion> = {
  ...meta('ladder', 'rigid-equilibrium', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const c = rng.pick(LADDERS);
    const { M, b, h } = c;
    const F = (M * G * b) / (2 * h);
    const [end, swapped, normal] = ladderErrors(c);
    return numeric({
      prompt: `A uniform ladder of mass ${M} kg rests with its top against a smooth vertical wall, ${h} m above a rough level floor. Its foot is ${b} m from the wall. What horizontal force does the wall exert on the ladder, in N?`,
      conventions: [G_NOTE, sig3],
      hints: ['A smooth wall can only push at right angles to itself: its force is horizontal, at a height h.', 'Take moments about the foot; the weight acts at the middle of the ladder, a horizontal distance b/2 from the foot.'],
      working: [
        { title: 'Moments about the foot', text: '$F\\,h = Mg\\,\\dfrac{b}{2}$' },
        { title: 'Substitute', text: `$F = \\dfrac{${M}\\times${G}\\times${b}}{2\\times${h}}$` },
        { title: 'Answer', text: `$F = ${t3(F)}\\ \\text{N}$` },
      ],
      explanation: 'Friction at the foot is equal and opposite to this push, and the floor’s normal force equals the weight; about the foot neither has a moment.',
      exact: F,
      unit: 'N',
      errors: [
        { value: end!, mistake: 'Took the weight as acting at the top of the ladder', why: 'A uniform ladder’s weight acts at its middle, b/2 from the foot, not b.', key: true, misconceptionId: 'weight-not-at-middle' },
        { value: swapped!, mistake: 'Swapped the height and the distance of the foot from the wall', why: 'The wall’s force is horizontal, so its arm about the foot is the height h; the weight is vertical, so its arm is half the distance of the foot from the wall, b/2.', misconceptionId: 'arms-inverted' },
        { value: normal!, mistake: 'Gave the weight, the size of the floor’s normal force', why: 'Mg balances the vertical forces; the wall’s push comes from the moments.', misconceptionId: 'forces-only' },
      ],
    });
  },
  verify: (q) => {
    const [M, h, b] = readNumbers(q.prompt);
    const g = gOf(q);
    const F = q.exact ?? NaN;
    // With friction F at the foot and N = Mg there, moments about the middle of the ladder must also cancel.
    return Math.abs(F * (h! / 2) + F * (h! / 2) - M! * g * (b! / 2)) < 1e-6 && agrees(q, F);
  },
};

// ---------------------------------------------------------------- moment-of-inertia

type Bar = { m1: number; m2: number; L: number; a: number };
const BARS: Bar[] = [];
const barErrors = ({ m1, m2, L, a }: Bar) => [m1 * a + m2 * (L - a), (m1 + m2) * L * L, (m1 + m2) * (L / 2) ** 2, m1 * a * a];
for (const m1 of [0.5, 1, 1.5, 2, 2.5, 3])
  for (const m2 of [0.5, 1, 1.5, 2, 2.5, 3])
    for (const L of [0.8, 1, 1.2, 1.5])
      for (const a of [0.2, 0.3, 0.4, 0.5, 0.6]) {
        const I = m1 * a * a + m2 * (L - a) ** 2;
        if (m1 === m2 || Math.abs(L - 2 * a) < 0.05 || L - a < 0.15) continue;
        if (tidy(I, 3) && handOk(I) && farFrom(I, barErrors({ m1, m2, L, a }))) BARS.push({ m1, m2, L, a });
      }

export const miParticles: Template<NumericQuestion> = {
  ...meta('mi-particles', 'moment-of-inertia', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const c = rng.pick(BARS);
    const { m1, m2, L, a } = c;
    const far = L - a;
    const I = m1 * a * a + m2 * far * far;
    const [notSquared, whole, middle, one] = barErrors(c);
    return numeric({
      prompt: `Two small balls, of masses ${m1} kg and ${m2} kg, are fixed to the ends of a light rod ${L} m long. The rod turns about an axis at right angles to it, through a point ${a} m from the ${m1} kg ball. What is the moment of inertia of the arrangement about this axis, in kg m²?`,
      hints: ['I = Σmr², with r the distance of each ball from the axis.', `The ${m2} kg ball is ${nt(L, 2)} − ${nt(a, 2)} = ${nt(far, 2)} m from the axis.`],
      working: [
        { title: 'Distances', text: `$r_1 = ${a}$ m, $r_2 = ${L} - ${a} = ${nt(far, 2)}$ m` },
        { title: 'Add mr²', text: `$I = ${m1}\\times${a}^2 + ${m2}\\times${nt(far, 2)}^2 = ${nt(m1 * a * a, 4)} + ${nt(m2 * far * far, 4)}$` },
        { title: 'Answer', text: `$I = ${t3(I)}\\ \\text{kg m}^2$` },
      ],
      explanation: 'The rod is light, so only the balls count; the ball farther from the axis counts for more, because the distance is squared.',
      exact: I,
      unit: 'kg m²',
      errors: [
        { value: notSquared!, mistake: 'Did not square the distances', why: 'Moment of inertia is Σmr²; Σmr is the sum used for a centre of mass.', key: true, misconceptionId: 'distance-not-squared' },
        { value: whole!, mistake: 'Used the whole length of the rod for both balls', why: 'Each r is measured from the axis, not from the other ball.', misconceptionId: 'whole-length-used' },
        { value: middle!, mistake: 'Took the axis at the middle of the rod', why: 'The axis is where the question puts it; moving it changes every distance r.', misconceptionId: 'axis-ignored' },
        { value: one!, mistake: 'Counted only the first ball', why: 'Every mass adds its own mr²; none of them cancels.', misconceptionId: 'one-mass-counted' },
      ],
    });
  },
  verify: (q) => {
    const [m1, m2, L, a] = readNumbers(q.prompt);
    // At ω = 1 rad/s the kinetic energy of the two balls is ½I.
    const K = 0.5 * m1! * (1 * a!) ** 2 + 0.5 * m2! * (1 * (L! - a!)) ** 2;
    return agrees(q, 2 * K, 1e-9);
  },
};

type Gyr = { M: number; k: number; ask: 'k' | 'I' };
const GYRS: Gyr[] = [];
/** The answer and named mistakes of one part: k from I and M, or I from k and M. */
function gyrCase({ M, k, ask }: Gyr): { answer: number; errors: CommonError<number>[] } {
  const I = M * k * k;
  if (ask === 'k')
    return {
      answer: k,
      errors: [
        { value: k * k, mistake: 'Forgot the square root', why: 'I = Mk², so I/M is k²; take its square root.', key: true, misconceptionId: 'root-forgotten' },
        { value: Math.sqrt(2) * k, mistake: 'Used the formula for a disc', why: 'I = ½MR² gives the radius of a disc with this moment of inertia; the radius of gyration is defined by I = Mk² for any body.', misconceptionId: 'disc-formula-used' },
        { value: Math.sqrt(M / I), mistake: 'Turned I/M upside down', why: 'k² = I/M; M/I is not even in square metres.', misconceptionId: 'ratio-inverted' },
      ],
    };
  return {
    answer: I,
    errors: [
      { value: M * k, mistake: 'Did not square the radius of gyration', why: 'I = Mk², as if all the mass were at the distance k from the axis.', key: true, misconceptionId: 'distance-not-squared' },
      { value: (M * k * k) / 2, mistake: 'Used the formula for a disc', why: 'The ½ belongs to ½MR² with the outer radius R; the radius of gyration already allows for the shape.', misconceptionId: 'disc-formula-used' },
    ],
  };
}
for (const M of [2, 4, 5, 8, 10, 12, 15, 20, 25])
  for (const k of [0.15, 0.2, 0.25, 0.3, 0.4, 0.6])
    for (const ask of ['k', 'I'] as const) {
      const I = M * k * k;
      const { answer, errors } = gyrCase({ M, k, ask });
      if (tidy(I, 3) && square(I / M, 2) && handOk(answer) && farFrom(answer, errors.map((e) => e.value))) GYRS.push({ M, k, ask });
    }

export const gyration: Template<NumericQuestion> = {
  ...meta('gyration', 'moment-of-inertia', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const c = rng.pick(GYRS);
    const { M, k, ask } = c;
    const I = M * k * k;
    const { answer, errors } = gyrCase(c);
    const findK = ask === 'k';
    return numeric({
      prompt: findK
        ? `A flywheel of mass ${M} kg has a moment of inertia of ${nt(I, 4)} kg m² about its axle. What is its radius of gyration about the axle, in m?`
        : `A flywheel of mass ${M} kg has a radius of gyration of ${k} m about its axle. What is its moment of inertia about the axle, in kg m²?`,
      hints: ['The radius of gyration k is the distance from the axis at which the whole mass could sit and give the same I.', 'I = Mk².'],
      working: findK
        ? [
            { title: 'Definition', text: '$I = Mk^2$, so $k = \\sqrt{\\dfrac{I}{M}}$' },
            { title: 'Substitute', text: `$k = \\sqrt{\\dfrac{${nt(I, 4)}}{${M}}} = \\sqrt{${nt(k * k, 4)}}$` },
            { title: 'Answer', text: `$k = ${t3(k)}\\ \\text{m}$` },
          ]
        : [
            { title: 'Definition', text: '$I = Mk^2$' },
            { title: 'Substitute', text: `$I = ${M}\\times${k}^2 = ${M}\\times${nt(k * k, 4)}$` },
            { title: 'Answer', text: `$I = ${t3(I)}\\ \\text{kg m}^2$` },
          ],
      explanation: 'The radius of gyration depends on the shape of the body and on the axis, not on how heavy the body is.',
      exact: answer,
      unit: findK ? 'm' : 'kg m²',
      errors,
    });
  },
  verify: (q) => {
    const [M, given] = readNumbers(q.prompt);
    // A thin ring of the same mass, with the radius of gyration as its radius, must have the same moment of inertia.
    const x = q.exact ?? NaN;
    return q.unit === 'm' ? near(inertiaBySlices('ring', M!, x), given!, 1e-9) && agrees(q, x) : near(inertiaBySlices('ring', M!, given!), x, 1e-9) && agrees(q, x);
  },
};

// ---------------------------------------------------------------- rotational-kinematics

type Change = { w1: number; w2: number; t: number };
const CHANGES: Change[] = [];
/** Named mistakes on each branch: speeding up from w1, or slowing down (a negative answer). */
function changeErrors({ w1, w2, t }: Change): CommonError<number>[] {
  const up = w2 > w1;
  const ignored: CommonError<number> = { value: w2 / t, mistake: 'Left out the angular speed at the start', why: 'α is the change in angular speed divided by the time: (ω₂ − ω₁)/t.', misconceptionId: 'start-ignored', ...(up ? { key: true as const } : {}) };
  const errors: CommonError<number>[] = [
    ignored,
    { value: (w1 + w2) / t, mistake: 'Added the two angular speeds', why: 'The change in angular speed is the final value minus the starting value.', misconceptionId: 'speeds-added' },
    { value: w2 - w1, mistake: 'Did not divide by the time', why: 'ω₂ − ω₁ is the whole change; the acceleration is the change per second.', misconceptionId: 'time-forgotten' },
  ];
  if (!up) errors.unshift({ value: (w1 - w2) / t, mistake: 'Dropped the minus sign', why: 'The wheel slows down, so its angular acceleration is opposite to its rotation: negative here.', key: true, misconceptionId: 'sign-dropped' });
  return errors;
}
for (const w1 of [5, 8, 10, 12, 15, 20, 24, 30, 36, 40, 50, 60])
  for (const w2 of [5, 8, 10, 12, 15, 20, 24, 30, 36, 40, 50, 60])
    for (const t of [2.5, 4, 5, 6, 8, 10]) {
      const a = (w2 - w1) / t;
      if (w1 === w2 || Math.abs(a) < 0.5) continue;
      if (tidy(a, 2) && handOk(a) && farFrom(a, changeErrors({ w1, w2, t }).map((e) => e.value))) CHANGES.push({ w1, w2, t });
    }

export const rotAlpha: Template<NumericQuestion> = {
  ...meta('rot-alpha', 'rotational-kinematics', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const c = rng.pick(CHANGES);
    const { w1, w2, t } = c;
    const a = (w2 - w1) / t;
    return numeric({
      prompt: `A wheel turns about a fixed axle. Its angular speed changes at a uniform rate from ${w1} rad/s to ${w2} rad/s in ${t} s, always turning the same way. What is its angular acceleration, in rad/s²?`,
      conventions: ['Take the direction in which the wheel turns as positive, and give the answer with its sign.', sig3],
      hints: ['ω = ω₀ + αt, just like v = u + at.', 'α = (final angular speed − starting angular speed)/time.'],
      working: [
        { title: 'Formula', text: '$\\alpha = \\dfrac{\\omega - \\omega_0}{t}$' },
        { title: 'Substitute', text: `$\\alpha = \\dfrac{${w2} - ${w1}}{${t}}$` },
        { title: 'Answer', text: `$\\alpha = ${t3(a)}\\ \\text{rad/s}^2$` },
      ],
      explanation: a > 0 ? 'A positive value: the wheel turns faster and faster.' : 'A negative value: the wheel slows down while still turning the same way.',
      exact: a,
      unit: 'rad/s²',
      errors: changeErrors(c),
    });
  },
  verify: (q) => {
    const [w1, w2, t] = readNumbers(q.prompt);
    // Turn the wheel at this acceleration for the given time: it must reach the final angular speed.
    const a = q.exact ?? NaN;
    const end = spin(w1!, () => a, (_th, _w, time) => time >= t!, 1e-2);
    return near(end.w, w2!, 1e-6) && agrees(q, a);
  },
};

type Revs = { n1: number; n2: number; t: number };
const REVS: Revs[] = [];
const revErrors = ({ n1, n2, t }: Revs) => [(n2 * t) / 60, (Math.abs(n2 - n1) * t) / 120, (n1 * t) / 60, (Math.PI * (n1 + n2) * t) / 60];
for (const n1 of [120, 180, 240, 300, 360, 480, 600, 900, 1200, 1500])
  for (const n2 of [120, 180, 240, 300, 360, 480, 600, 900, 1200, 1500, 1800])
    for (const t of [4, 5, 6, 8, 10, 12, 15, 20]) {
      const N = ((n1 + n2) * t) / 120;
      if (n1 === n2 || Math.abs(n1 - n2) < 100) continue;
      if (tidy(N, 1) && handOk(N) && farFrom(N, revErrors({ n1, n2, t }))) REVS.push({ n1, n2, t });
    }

export const revCount: Template<NumericQuestion> = {
  ...meta('rev-count', 'rotational-kinematics', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const c = rng.pick(REVS);
    const { n1, n2, t } = c;
    const N = ((n1 + n2) * t) / 120;
    const [final, difference, first, radians] = revErrors(c);
    return numeric({
      prompt: `The rotor of a machine ${n2 > n1 ? 'speeds up' : 'slows down'} at a uniform rate from ${n1} to ${n2} revolutions per minute in ${t} s. How many revolutions does it make in this time?`,
      hints: ['At a uniform angular acceleration, the average angular speed is half the sum of the first and the last.', 'Keep the speeds in revolutions, but change per minute to per second.'],
      working: [
        { title: 'Average speed', text: `$\\bar{n} = \\dfrac{${n1} + ${n2}}{2} = ${nt((n1 + n2) / 2)}$ rev/min $= ${nt((n1 + n2) / 120, 3)}$ rev/s` },
        { title: 'Revolutions', text: `$N = \\bar{n}\\,t = \\dfrac{${nt((n1 + n2) / 2)}\\times${t}}{60}$` },
        { title: 'Answer', text: `$N = ${t3(N)}$ revolutions` },
      ],
      explanation: 'θ = ½(ω₀ + ω)t works in revolutions as well as in radians, as long as θ and ω use the same unit of angle.',
      exact: N,
      unit: 'rev',
      errors: [
        { value: final!, mistake: 'Used the final speed for the whole time', why: 'The rotor has the final speed only at the end; use the average of the first and the last.', key: true, misconceptionId: 'final-speed-used' },
        { value: difference!, mistake: 'Halved the change in speed instead of the sum', why: 'The average of two values is half their sum, not half their difference.', misconceptionId: 'difference-for-average' },
        { value: first!, mistake: 'Used the starting speed for the whole time', why: 'The speed changes from the first moment; use the average of the first and the last.', misconceptionId: 'start-speed-used' },
        { value: radians!, mistake: 'Gave the angle in radians', why: 'One revolution is 2π rad: divide by 2π to count revolutions.', misconceptionId: 'radians-for-revs' },
      ],
    });
  },
  verify: (q) => {
    const [n1, n2, t] = readNumbers(q.prompt);
    const w1 = (2 * Math.PI * n1!) / 60;
    const w2 = (2 * Math.PI * n2!) / 60;
    const end = spin(w1, () => (w2 - w1) / t!, (_th, _w, time) => time >= t!, 1e-2);
    return near(end.theta / (2 * Math.PI), q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

type Stop = { w: number; a: number };
const STOPS: Stop[] = [];
const stopErrors = ({ w, a }: Stop) => [(w * w) / a, w / a, w / (2 * a)];
for (const w of [6, 8, 10, 12, 15, 18, 20, 24, 30, 40, 50, 60])
  for (const a of [0.5, 0.8, 1.5, 2, 2.5, 3, 4, 5]) {
    const th = (w * w) / (2 * a);
    if (tidy(th, 2) && handOk(th) && farFrom(th, stopErrors({ w, a }))) STOPS.push({ w, a });
  }

export const rotStop: Template<NumericQuestion> = {
  ...meta('rot-stop', 'rotational-kinematics', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const c = rng.pick(STOPS);
    const { w, a } = c;
    const th = (w * w) / (2 * a);
    const [half, time, notSquared] = stopErrors(c);
    return numeric({
      prompt: `A wheel turning at ${w} rad/s about a fixed axle is braked so that it slows down uniformly, at ${a} rad/s², until it stops. Through what angle does it turn while it is being braked, in rad?`,
      hints: ['The time is not given or asked: use the equation without t.', 'ω² = ω₀² + 2αθ, with ω = 0 and α negative.'],
      working: [
        { title: 'Formula', text: '$\\omega^2 = \\omega_0^2 + 2\\alpha\\theta$, with $\\omega = 0$ and $\\alpha$ negative' },
        { title: 'Substitute', text: `$\\theta = \\dfrac{\\omega_0^2}{2\\,|\\alpha|} = \\dfrac{${w}^2}{2\\times${a}}$` },
        { title: 'Answer', text: `$\\theta = ${t3(th)}\\ \\text{rad}$` },
      ],
      explanation: `Divide by 2π to count turns: about ${t3(th / (2 * Math.PI))} revolutions.`,
      exact: th,
      unit: 'rad',
      errors: [
        { value: half!, mistake: 'Left out the 2', why: 'The equation is ω² = ω₀² + 2αθ, so θ = ω₀²/(2α).', key: true, misconceptionId: 'two-dropped' },
        { value: time!, mistake: 'Gave the time to stop', why: 'ω₀/α is a time, in seconds; the angle is the average speed ½ω₀ times that time.', misconceptionId: 'time-for-angle' },
        { value: notSquared!, mistake: 'Did not square the angular speed', why: 'θ = ω₀²/(2α): twice the angular speed needs four times the angle to stop.', misconceptionId: 'omega-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [w, a] = readNumbers(q.prompt);
    const end = spin(w!, () => -a!, (_th, now) => now <= 0, 1e-3);
    return near(end.theta, q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- rotational-dynamics

type Cord = { M: number; R: number; F: number };
const CORDS: Cord[] = [];
const cordErrors = ({ M, R, F }: Cord) => [F / (M * R), (2 * F) / (M * R * R), F * R];
for (const M of [4, 5, 8, 10, 12, 16, 25])
  for (const R of [0.1, 0.15, 0.2, 0.25, 0.3])
    for (const F of [5, 6, 8, 9, 10, 12, 15, 18, 24, 30]) {
      const a = (2 * F) / (M * R);
      if (a > 60) continue;
      if (tidy(a, 2) && tidy((M * R * R) / 2, 5) && handOk(a) && farFrom(a, cordErrors({ M, R, F }))) CORDS.push({ M, R, F });
    }

export const cordWheel: Template<NumericQuestion> = {
  ...meta('cord-wheel', 'rotational-dynamics', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const c = rng.pick(CORDS);
    const { M, R, F } = c;
    const I = (M * R * R) / 2;
    const a = (2 * F) / (M * R);
    const [ring, force, torque] = cordErrors(c);
    return numeric({
      prompt: `A light cord is wound round the rim of a uniform solid disc of mass ${M} kg and radius ${R} m, which can turn without friction about a fixed axle through its centre, at right angles to its plane. The cord is pulled with a steady force of ${F} N along a tangent. What is the angular acceleration of the disc, in rad/s²?`,
      conventions: ['About this axle the moment of inertia of the disc is ½MR².', sig3],
      hints: ['The torque about the axle is τ = FR.', 'Then τ = Iα, the rotational form of F = ma.'],
      working: [
        { title: 'Torque', text: `$\\tau = FR = ${F}\\times${R} = ${nt(F * R, 4)}\\ \\text{N m}$` },
        { title: 'Moment of inertia', text: `$I = \\tfrac{1}{2}MR^2 = \\tfrac{1}{2}\\times${M}\\times${R}^2 = ${nt(I, 5)}\\ \\text{kg m}^2$` },
        { title: 'Answer', text: `$\\alpha = \\dfrac{\\tau}{I} = \\dfrac{${nt(F * R, 4)}}{${nt(I, 5)}} = ${t3(a)}\\ \\text{rad/s}^2$` },
      ],
      explanation: 'The disc speeds up at this steady rate for as long as the pull lasts.',
      exact: a,
      unit: 'rad/s²',
      errors: [
        { value: ring!, mistake: 'Used MR² for the disc', why: 'MR² is the moment of inertia of a ring; the disc’s mass is spread from the axle to the rim, so it is ½MR².', key: true, misconceptionId: 'factor-dropped' },
        { value: force!, mistake: 'Used the force as the torque', why: 'The turning effect is force times arm: τ = FR.', misconceptionId: 'force-for-torque' },
        { value: torque!, mistake: 'Gave the torque', why: 'FR is the torque in N m; divide it by I for the angular acceleration.', misconceptionId: 'torque-for-alpha' },
      ],
    });
  },
  verify: (q) => {
    const [M, R, F] = readNumbers(q.prompt);
    // Energy route: after the cord has come off through 1 rad, the work F × R must be the kinetic energy ½Iω² = I α θ.
    const I = inertiaBySlices('disc', M!, R!);
    const w2 = (2 * F! * R!) / I;
    return near(w2 / 2, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

type Shaft = { tau: number; N: number };
const SHAFTS: Shaft[] = [];
const shaftErrors = ({ tau, N }: Shaft) => [tau * N, (tau * N) / 60, 2 * Math.PI * tau * N];
for (const tau of [1.5, 2, 2.5, 4, 5, 6, 8, 10, 12, 15])
  for (const N of [120, 240, 300, 600, 900, 1200, 1500]) {
    const P = (2 * Math.PI * N * tau) / 60;
    if (P > 3000 || P < 60) continue;
    // The answer also survives rounding ω to 3 figures on the way, as the working prints it.
    const viaOmega = Number(((2 * PI_HAND * N) / 60).toPrecision(3)) * tau;
    if (handOk(P, (2 * PI_HAND * N * tau) / 60) && handOk(P, viaOmega) && farFrom(P, shaftErrors({ tau, N }))) SHAFTS.push({ tau, N });
  }

export const shaftPower: Template<NumericQuestion> = {
  ...meta('shaft-power', 'rotational-dynamics', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const c = rng.pick(SHAFTS);
    const { tau, N } = c;
    const P = (2 * Math.PI * N * tau) / 60;
    const [asRad, noTwoPi, minutes] = shaftErrors(c);
    return numeric({
      prompt: `An electric motor turns its shaft steadily at ${N} revolutions per minute and delivers a torque of ${tau} N m about the axis of the shaft. What power does it deliver, in W?`,
      conventions: [PI_NOTE, sig3],
      hand: (2 * PI_HAND * N * tau) / 60,
      hints: ['Power in rotation is P = τω, the partner of P = Fv.', 'ω must be in rad/s: multiply by 2π and divide by 60.'],
      working: [
        { title: 'Angular speed', text: `$\\omega = \\dfrac{2\\pi\\times${N}}{60} = ${t3((2 * PI_HAND * N) / 60)}\\ \\text{rad/s}$` },
        { title: 'Power', text: `$P = \\tau\\omega = ${tau}\\times${t3((2 * PI_HAND * N) / 60)}$` },
        { title: 'Answer', text: `$P = ${t3(P)}\\ \\text{W}$` },
      ],
      explanation: 'At a steady speed all of this power goes to the machine the shaft drives, not into the shaft’s own kinetic energy.',
      exact: P,
      unit: 'W',
      errors: [
        { value: asRad!, mistake: 'Used revolutions per minute as if they were radians per second', why: 'P = τω gives watts only when ω is in rad/s.', key: true, misconceptionId: 'rpm-as-rad' },
        { value: noTwoPi!, mistake: 'Left out the 2π', why: 'N/60 is in revolutions per second; each revolution is 2π radians.', misconceptionId: 'two-pi-dropped' },
        { value: minutes!, mistake: 'Did not change minutes to seconds', why: '2πN is the angle turned in a minute; a watt is a joule per second, so divide by 60.', misconceptionId: 'minute-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [N, tau] = readNumbers(q.prompt);
    // Work done in one minute, torque × angle turned, over 60 s, with the angle added turn by turn.
    let angle = 0;
    for (let k = 0; k < N!; k++) angle += 2 * Math.PI;
    return near((tau! * angle) / 60, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

type Block = { m: number; M: number; R: number };
const BLOCKS: Block[] = [];
const blockErrors = ({ m, M }: Block) => [G, (m * G) / (m + M), (2 * m * G) / M];
for (const m of [0.5, 1, 1.5, 2, 3, 4, 5, 6])
  for (const M of [1, 2, 3, 4, 5, 6, 8])
    for (const R of [0.1, 0.15, 0.2]) {
      const a = (m * G) / (m + M / 2);
      if (tidy(a, 3) && handOk(a) && farFrom(a, blockErrors({ m, M, R }))) BLOCKS.push({ m, M, R });
    }

export const blockPulley: Template<NumericQuestion> = {
  ...meta('block-pulley', 'rotational-dynamics', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const c = rng.pick(BLOCKS);
    const { m, M, R } = c;
    const a = (m * G) / (m + M / 2);
    const [free, ring, weight] = blockErrors(c);
    return numeric({
      prompt: `A block of mass ${m} kg hangs from a light cord wound round a uniform solid disc of mass ${M} kg and radius ${R} m. The disc turns without friction about a fixed horizontal axle through its centre, and the cord does not slip. When the block is let go, what is its downward acceleration, in m/s²?`,
      conventions: [G_NOTE, 'About this axle the moment of inertia of the disc is ½MR².', sig3],
      hints: ['Write the second law twice: mg − T = ma for the block, TR = Iα for the disc.', 'The cord does not slip, so a = Rα; then the radius cancels.'],
      working: [
        { title: 'Block and disc', text: '$mg - T = ma$; $\\;TR = \\tfrac{1}{2}MR^2\\,\\alpha$ with $\\alpha = \\dfrac{a}{R}$, so $T = \\tfrac{1}{2}Ma$' },
        { title: 'Add', text: `$a = \\dfrac{mg}{m + \\tfrac{1}{2}M} = \\dfrac{${m}\\times${G}}{${m} + ${nt(M / 2, 2)}}$` },
        { title: 'Answer', text: `$a = ${t3(a)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'Part of the block’s weight goes into making the disc turn, so the block falls more slowly than freely.',
      exact: a,
      unit: 'm/s²',
      errors: [
        { value: free!, mistake: 'Ignored the turning of the disc', why: 'The disc has a moment of inertia, so a tension is needed to turn it, and that tension slows the block.', key: true, misconceptionId: 'pulley-inertia-ignored' },
        { value: ring!, mistake: 'Used MR² for the disc', why: 'MR² is for a ring; a uniform disc has ½MR².', misconceptionId: 'factor-dropped' },
        { value: weight!, mistake: 'Took the tension as equal to the weight', why: 'The block accelerates downwards, so the tension is less than mg.', misconceptionId: 'tension-is-weight' },
      ],
    });
  },
  verify: (q) => {
    const [m, M, R] = readNumbers(q.prompt);
    const g = gOf(q);
    // Energy route: falling 1 m, mg turns into ½mv² + ½I(v/R)², and v² = 2a.
    const I = inertiaBySlices('disc', M!, R!);
    const v2 = (m! * g) / (0.5 * m! + (0.5 * I) / (R! * R!));
    return near(v2 / 2, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

export const rigidTemplates: Template[] = [seeSaw, beamReaction, ladder, miParticles, gyration, rotAlpha, revCount, rotStop, cordWheel, shaftPower, blockPulley] as Template[];
