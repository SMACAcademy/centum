import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fieldOfLoop, torqueOnLoop } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, ENTRANCE, K, K_NOTE, NAMES, TRIG, agrees, answerText, dipoleByLoop, mcq, n, numeric, rad, readNumbers, show, tex, trig, type Vec3 } from './kit';

/**
 * The bar magnet as a dipole: its field on the axis and the equator (concept `dipole-field`) and the torque and
 * energy in a uniform field (`dipole-in-field`), with the torque on a solenoid (`equivalent-solenoid`). All three
 * lines are qualitative for CBSE, so the CBSE items here are direction and orientation MCQs; the numericals are
 * entrance items (JEE Main, NEET). Fields are checked by Biot–Savart round a tiny current loop (em-sim's loop on the
 * axis, the kit's anywhere), torques and energies by em-sim's torqueOnLoop.
 */

// ── Directions (CBSE, qualitative) ───────────────────────────────────────────────────────────────────────────────

const COMPASS = ['North', 'East', 'South', 'West'] as const;
type Dir = (typeof COMPASS)[number];
const turn = (d: Dir, quarter: number): Dir => COMPASS[(COMPASS.indexOf(d) + quarter + 4) % 4]!;

const WHERE = {
  'axis-n': 'on its axis, beyond its N pole',
  'axis-s': 'on its axis, beyond its S pole',
  equator: 'on its equator (the perpendicular bisector of its length), off to one side',
} as const;
type Where = keyof typeof WHERE;

export const dipoleDirection: Template<McqQuestion> = {
  id: `${CHAPTER}.dipole-direction`,
  chapterId: CHAPTER,
  conceptId: 'dipole-field',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const m = rng.pick(COMPASS);
    const where = rng.pick(['axis-n', 'axis-s', 'equator', 'equator'] as const);
    // On the equator, which side of the magnet P is on: a quarter-turn from m one way or the other.
    const side = turn(m, rng.pick([1, -1]));
    const placed = where === 'equator' ? `due ${side.toLowerCase()} of its centre, on its equator (the perpendicular bisector of its length)` : WHERE[where];
    const correct: Dir = where === 'equator' ? turn(m, 2) : m;
    const errors =
      where === 'equator'
        ? [
            { value: m, mistake: 'Took the equatorial field along m', why: 'On the equator the field runs parallel to the magnet from its N end towards its S end: against m.', misconceptionId: 'equator-along-m', key: true as const },
            { value: side, mistake: 'Pointed the field straight away from the magnet', why: 'At the equator the field is parallel to the magnet’s length, not along the line to it.', misconceptionId: 'radial-field' },
            { value: turn(side, 2), mistake: 'Pointed the field straight at the magnet', why: 'At the equator the field is parallel to the magnet’s length, not along the line to it.', misconceptionId: 'radial-field' },
          ]
        : [
            { value: turn(m, 2), mistake: where === 'axis-n' ? 'Pointed the field back into the N pole' : 'Pointed the field away from the S pole', why: 'On the axis, on either side, the field points along m: out of the N pole and into the S pole.', misconceptionId: 'axis-against-m', key: true as const },
            { value: turn(m, 1), mistake: 'Took the field at right angles to the axis', why: 'On the axis the field lies along the axis itself.', misconceptionId: 'field-perpendicular' },
            { value: turn(m, -1), mistake: 'Took the field at right angles to the axis', why: 'On the axis the field lies along the axis itself.', misconceptionId: 'field-perpendicular' },
          ];
    return mcq(rng, {
      prompt: `A short bar magnet lies flat on a table with its N pole pointing ${m.toLowerCase()}. Considering only the magnet’s own field, which way does the field point at a point P ${placed}?`,
      hints: ['Outside a magnet, field lines run from its N pole round to its S pole.', 'Trace one closed field line through P.'],
      working: [
        { title: 'Rule', text: 'Along the axis (either side) B points along m, from S to N; on the equator B points against m.' },
        { title: 'Here', text: `m points ${m.toLowerCase()}, and P is ${where === 'equator' ? 'on the equator' : 'on the axis'}, so B points ${correct.toLowerCase()}.` },
      ],
      explanation: 'The lines leave the N pole, loop round the side of the magnet (where they run from the N end towards the S end) and enter the S pole.',
      correct,
      errors,
    });
  },
  verify: (q) => {
    const m = COMPASS.find((d) => q.prompt.includes(`N pole pointing ${d.toLowerCase()}`))!;
    const where: Where = q.prompt.includes('beyond its N pole') ? 'axis-n' : q.prompt.includes('beyond its S pole') ? 'axis-s' : 'equator';
    // In the magnet's own frame m is along +x; put P 30 cm away and sum Biot–Savart round a tiny current loop.
    const point: Vec3 = where === 'axis-n' ? [0.3, 0, 0] : where === 'axis-s' ? [-0.3, 0, 0] : [0, 0.3, 0];
    const B = dipoleByLoop(1, point);
    const along = B[0] > 0;
    const sideways = Math.abs(B[1]) + Math.abs(B[2]) < 1e-6 * Math.abs(B[0]);
    return sideways && answerText(q) === (along ? m : turn(m, 2));
  },
};

const STATE = {
  0: 'No torque acts, and the magnet is in stable equilibrium',
  180: 'No torque acts, but the magnet is in unstable equilibrium',
  90: 'The torque on the magnet is the largest it can be',
} as const;
const FORCE = 'A net force pulls the magnet along the field';
const ENERGY_AT = {
  0: 'With m along B (θ = 0°)',
  180: 'With m opposite to B (θ = 180°)',
  90: 'With m at right angles to B (θ = 90°)',
} as const;
const ENERGY_SAME = 'Its energy is the same however it points';

export const torqueOrientation: Template<McqQuestion> = {
  id: `${CHAPTER}.torque-orientation`,
  chapterId: CHAPTER,
  conceptId: 'dipole-in-field',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    if (rng.bool(0.6)) {
      const angle = rng.pick([0, 90, 180] as const);
      const errors =
        angle === 0
          ? [
              { value: STATE[90], mistake: 'Put the largest torque where m lies along B', why: 'τ = mB sin θ is zero at θ = 0.', misconceptionId: 'torque-max-aligned', key: true as const },
              { value: STATE[180], mistake: 'Swapped stable and unstable', why: 'At θ = 0 the energy −mB cos θ is least, so a small turn brings the magnet back: stable.', misconceptionId: 'stable-antiparallel' },
              { value: FORCE, mistake: 'Expected a net force', why: 'In a uniform field the forces on the two ends are equal and opposite: no net force.', misconceptionId: 'uniform-field-force' },
            ]
          : angle === 180
            ? [
                { value: STATE[0], mistake: 'Called the reversed magnet stable', why: 'At θ = 180° the energy is greatest; a small turn lets the torque swing it right round.', misconceptionId: 'stable-antiparallel', key: true as const },
                { value: STATE[90], mistake: 'Put the largest torque where m is opposite to B', why: 'τ = mB sin θ is zero at θ = 180°.', misconceptionId: 'torque-max-aligned' },
                { value: FORCE, mistake: 'Expected a net force', why: 'In a uniform field the forces on the two ends are equal and opposite: no net force.', misconceptionId: 'uniform-field-force' },
              ]
            : [
                { value: STATE[0], mistake: 'Used cos θ for the torque', why: 'τ = mB sin θ, which is largest, not zero, at θ = 90°.', misconceptionId: 'torque-cos', key: true as const },
                { value: STATE[180], mistake: 'Used cos θ for the torque', why: 'τ = mB sin θ, which is largest, not zero, at θ = 90°.', misconceptionId: 'torque-cos' },
                { value: FORCE, mistake: 'Expected a net force', why: 'In a uniform field the forces on the two ends are equal and opposite: no net force.', misconceptionId: 'uniform-field-force' },
              ];
      return mcq(rng, {
        prompt: `A bar magnet can turn freely in a uniform magnetic field B. Its magnetic moment m makes an angle of ${angle}° with B. Which statement is correct?`,
        hints: ['The torque is τ = m × B, of size mB sin θ.', 'The energy is U = −mB cos θ: least at θ = 0, greatest at 180°.'],
        working: [
          { title: 'Torque', text: `$\\tau = mB\\sin ${angle}^\\circ$ ${angle === 90 ? '= mB$, its largest value' : '= 0$'}` },
          { title: 'Equilibrium', text: angle === 90 ? 'Not in equilibrium: the torque turns m towards B.' : angle === 0 ? 'U = −mB is the least: stable.' : 'U = +mB is the greatest: unstable.' },
        ],
        explanation: 'A uniform field only turns a magnet; it never pushes it along as a whole.',
        correct: STATE[angle],
        errors,
      });
    }
    const least = rng.bool();
    const errors = least
      ? [
          { value: ENERGY_AT[180], mistake: 'Got the sign of the energy wrong', why: 'U = −mB cos θ: at θ = 0 it is −mB, the least.', misconceptionId: 'energy-sign', key: true as const },
          { value: ENERGY_AT[90], mistake: 'Took U = 0 as the least energy', why: 'U is −mB at θ = 0, which is less than 0.', misconceptionId: 'energy-at-ninety' },
          { value: ENERGY_SAME, mistake: 'Thought the energy does not depend on direction', why: 'U = −mB cos θ changes with θ.', misconceptionId: 'no-energy-change' },
        ]
      : [
          { value: ENERGY_AT[0], mistake: 'Got the sign of the energy wrong', why: 'U = −mB cos θ: at θ = 180° it is +mB, the greatest.', misconceptionId: 'energy-sign', key: true as const },
          { value: ENERGY_AT[90], mistake: 'Put the greatest energy where the torque is greatest', why: 'At θ = 90° the torque is greatest but U = 0; U is +mB at 180°.', misconceptionId: 'energy-follows-torque' },
          { value: ENERGY_SAME, mistake: 'Thought the energy does not depend on direction', why: 'U = −mB cos θ changes with θ.', misconceptionId: 'no-energy-change' },
        ];
    return mcq(rng, {
      prompt: `A bar magnet of magnetic moment m is free to turn in a uniform magnetic field B. In which position is its potential energy the ${least ? 'least' : 'greatest'}?`,
      hints: ['U = −m·B = −mB cos θ.'],
      working: [
        { title: 'Energy', text: '$U = -mB\\cos\\theta$: $-mB$ at 0°, 0 at 90°, $+mB$ at 180°.' },
        { title: 'Answer', text: least ? 'Least at θ = 0°: the stable position.' : 'Greatest at θ = 180°: the unstable position.' },
      ],
      explanation: 'The zero of energy is taken at θ = 90°; the magnet settles where its energy is least.',
      correct: least ? ENERGY_AT[0] : ENERGY_AT[180],
      errors,
    });
  },
  verify: (q) => {
    // em-sim works out the torque and energy of a current loop of moment 1 A m² in 1 T at 0°, 90° and 180°.
    const at = (deg: number) => torqueOnLoop({ I: 1e4, N: 1, A: 1e-4, B: 1, angle: rad(deg) });
    const [u0, u90, u180] = [at(0).energy, at(90).energy, at(180).energy];
    if (q.prompt.includes('potential energy')) {
      const least = q.prompt.includes('the least');
      const pick = least ? (u0 < Math.min(u90, u180) ? 0 : u180 < u90 ? 180 : 90) : u180 > Math.max(u0, u90) ? 180 : u0 > u90 ? 0 : 90;
      return answerText(q) === ENERGY_AT[pick as 0 | 90 | 180];
    }
    const [angle] = readNumbers(q.prompt) as [0 | 90 | 180];
    const t = at(angle).magnitude;
    const biggest = t >= Math.max(at(0).magnitude, at(180).magnitude) && t > 1e-6;
    const expected = biggest ? STATE[90] : at(angle).energy <= Math.min(u0, u90, u180) ? STATE[0] : STATE[180];
    return answerText(q) === expected;
  },
};

// ── Field numericals (Entrance) ──────────────────────────────────────────────────────────────────────────────────

/** Moments in A m² and distances in cm, chosen away from the reprint's own exercise. */
const MOMENTS = [0.2, 0.25, 0.4, 0.5, 0.6, 0.8, 1.2, 2.0, 2.5];
const DISTANCES = [10, 12, 15, 20, 25, 30];

const fieldWorking = (axis: boolean, m: number, rCm: number, B: number) => [
  { title: 'Formula', text: axis ? '$B_A = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{2m}{r^3}$ (along m)' : '$B_E = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{m}{r^3}$ (against m)' },
  { title: 'Substitute', text: `$B = 10^{-7}\\times\\dfrac{${axis ? '2\\times' : ''}${n(m)}}{(${n(rCm / 100)})^3}$ T` },
  { title: 'Answer', text: `$B = ${show(B * 1e-6, 3).tex}$ T $= ${show(B, 3).tex}$ µT, ${axis ? 'along m' : 'against m'}` },
];

function fieldTemplate(axis: boolean): Template<NumericQuestion> {
  return {
    id: `${CHAPTER}.${axis ? 'axial-field' : 'equatorial-field'}`,
    chapterId: CHAPTER,
    conceptId: 'dipole-field',
    kind: 'numeric',
    difficulty: 'medium',
    learningStage: 'entrance',
    exams: ENTRANCE,
    version: 2,
    marks: 2,
    generate(rng) {
      const m = rng.pick(MOMENTS);
      const rCm = rng.pick(DISTANCES);
      const r = rCm / 100;
      const B = ((K * (axis ? 2 : 1) * m) / r ** 3) * 1e6;
      return numeric({
        prompt: `The magnetic moment of a short bar magnet is ${n(m)} A m². Find the size of its magnetic field at a point ${rCm} cm from its centre, on its ${axis ? 'axis' : 'equator (its perpendicular bisector)'}.`,
        conventions: [K_NOTE, 'Give the answer in µT, to 3 significant figures.'],
        hints: ['The point is far away compared with the magnet’s length, so use the short-magnet (dipole) formula.', axis ? 'On the axis: (μ₀/4π)·2m/r³.' : 'On the equator: (μ₀/4π)·m/r³, half the axial value.'],
        working: fieldWorking(axis, m, rCm, B),
        explanation: axis ? 'On the axis the field is twice the equatorial field at the same distance, and points along m.' : 'On the equator the field is half the axial field at the same distance, and points against m.',
        exact: B,
        sig: 3,
        unit: 'µT',
        errors: [
          { value: axis ? B / 2 : 2 * B, mistake: axis ? 'Used the equatorial formula' : 'Used the axial formula', why: axis ? 'On the axis there is a factor 2: (μ₀/4π)·2m/r³.' : 'The factor 2 belongs to the axis; on the equator it is (μ₀/4π)·m/r³.', misconceptionId: axis ? 'axis-equator-equal' : 'equator-double' },
          { value: B * r, mistake: 'Used 1/r² instead of 1/r³', why: 'A dipole’s far field falls as the cube of the distance.', misconceptionId: 'inverse-square' },
          { value: B * 4 * Math.PI, mistake: 'Used μ₀ in place of μ₀/4π', why: 'The formula has μ₀/4π = 10⁻⁷ T m A⁻¹, not μ₀.', misconceptionId: 'k-not-mu0-over-4pi' },
          { value: (K * (axis ? 2 : 1) * m) / rCm ** 3 * 1e6, mistake: 'Put r in centimetres', why: 'r must be in metres: ' + n(r) + ' m.', misconceptionId: 'cm-not-m' },
        ],
      });
    },
    verify: (q) => {
      const [m, rCm] = readNumbers(q.prompt);
      const r = rCm! / 100;
      if (axis) {
        // em-sim's numerical Biot–Savart round a loop of radius r/10⁴ carrying m/πR² (along +x on the axis).
        const R = r * 1e-4;
        return agrees(q, fieldOfLoop({ I: m! / (Math.PI * R * R), R, x: r })[0] * 1e6, 1e-6);
      }
      const B = dipoleByLoop(m!, [0, r, 0]);
      return B[0] < 0 && agrees(q, Math.abs(B[0]) * 1e6, 1e-6);
    },
  };
}

export const axialField = fieldTemplate(true);
export const equatorialField = fieldTemplate(false);

/** Axial and equatorial distances in cm. */
const PAIRS = [
  [10, 20],
  [20, 10],
  [10, 15],
  [15, 10],
  [20, 30],
  [30, 15],
  [12, 18],
  [25, 20],
  [20, 40],
] as const;

export const dipoleCompare: Template<NumericQuestion> = {
  id: `${CHAPTER}.dipole-compare`,
  chapterId: CHAPTER,
  conceptId: 'dipole-field',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 3,
  generate(rng) {
    const [ra, re] = rng.pick(PAIRS);
    const ratio = 2 * (re / ra) ** 3;
    if (rng.bool()) {
      return numeric({
        prompt: `Point P is on the axis of a short bar magnet, ${ra} cm from its centre, and point Q is on its equator, ${re} cm from its centre. Find the ratio of the size of the magnetic field at P to that at Q.`,
        conventions: ['Both points are far from the magnet compared with its length.', 'Give the ratio to 3 significant figures.'],
        hints: ['Write the axial and equatorial fields of a short magnet and divide: μ₀/4π and m cancel.'],
        working: [
          { title: 'Ratio', text: '$\\dfrac{B_P}{B_Q} = \\dfrac{2m/r_P^3}{m/r_Q^3} = 2\\left(\\dfrac{r_Q}{r_P}\\right)^3$' },
          { title: 'Substitute', text: `$\\dfrac{B_P}{B_Q} = 2\\left(\\dfrac{${re}}{${ra}}\\right)^3$` },
          { title: 'Answer', text: `$\\dfrac{B_P}{B_Q} = ${show(ratio, 3).tex}$` },
        ],
        explanation: 'The factor 2 comes from the axis; the cube from the 1/r³ fall of a dipole field.',
        exact: ratio,
        sig: 3,
        unit: '1',
        errors: [
          { value: (re / ra) ** 3, mistake: 'Left out the factor 2', why: 'At equal distances the axial field is twice the equatorial field.', misconceptionId: 'axis-equator-equal' },
          { value: 0.5 * (re / ra) ** 3, mistake: 'Put the factor 2 on the equator', why: 'The 2 belongs to the axial field.', misconceptionId: 'equator-double' },
          { value: 2 * (re / ra) ** 2, mistake: 'Used 1/r²', why: 'A dipole’s far field falls as 1/r³.', misconceptionId: 'inverse-square' },
          { value: 2 * (ra / re) ** 3, mistake: 'Turned the distance ratio upside down', why: 'The nearer point has the stronger field: B ∝ 1/r³.', misconceptionId: 'ratio-inverted' },
        ],
      });
    }
    const bp = rng.pick([16, 24, 40, 54, 80, 120]);
    const bq = bp / ratio;
    return numeric({
      prompt: `A short bar magnet produces a field of ${bp} µT at point P on its axis, ${ra} cm from its centre. Find the size of its field at point Q on its equator, ${re} cm from its centre.`,
      conventions: ['Both points are far from the magnet compared with its length.', 'Give the answer in µT, to 3 significant figures.'],
      hints: ['B_P = (μ₀/4π)·2m/r_P³ and B_Q = (μ₀/4π)·m/r_Q³: divide one by the other.'],
      working: [
        { title: 'Ratio', text: '$B_Q = B_P\\cdot\\dfrac{1}{2}\\left(\\dfrac{r_P}{r_Q}\\right)^3$' },
        { title: 'Substitute', text: `$B_Q = ${bp}\\times\\dfrac{1}{2}\\left(\\dfrac{${ra}}{${re}}\\right)^3$ µT` },
        { title: 'Answer', text: `$B_Q = ${show(bq, 3).tex}$ µT` },
      ],
      explanation: 'The magnet’s moment need not be found: it cancels in the ratio.',
      exact: bq,
      sig: 3,
      unit: 'µT',
      errors: [
        { value: bp * (ra / re) ** 3, mistake: 'Left out the factor 2', why: 'At equal distances the equatorial field is half the axial field.', misconceptionId: 'axis-equator-equal' },
        { value: 2 * bp * (ra / re) ** 3, mistake: 'Put the factor 2 on the equator', why: 'The 2 belongs to the axial field.', misconceptionId: 'equator-double' },
        { value: 0.5 * bp * (ra / re) ** 2, mistake: 'Used 1/r²', why: 'A dipole’s far field falls as 1/r³.', misconceptionId: 'inverse-square' },
        { value: 0.5 * bp * (re / ra) ** 3, mistake: 'Turned the distance ratio upside down', why: 'The farther point has the weaker field: B ∝ 1/r³.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const ratioForm = q.prompt.includes('ratio');
    const [ra, re] = ratioForm ? [nums[0]!, nums[1]!] : [nums[1]!, nums[2]!];
    // A 1 A m² dipole as a tiny loop: em-sim on the axis, the kit's Biot–Savart sum on the equator.
    const R = (ra / 100) * 1e-4;
    const bp = fieldOfLoop({ I: 1 / (Math.PI * R * R), R, x: ra / 100 })[0];
    const bq = Math.abs(dipoleByLoop(1, [0, re / 100, 0])[0]);
    return agrees(q, ratioForm ? bp / bq : (nums[0]! * bq) / bp, 1e-6);
  },
};

// ── Torque and energy numericals (Entrance) ──────────────────────────────────────────────────────────────────────

const TORQUE_ANGLES = [37, 53, 60, 90] as const;
/** em-sim's torque on a loop of moment m (A m²) at θ to B: a single turn of area 1 cm² carrying m × 10⁴ A. */
const loopOf = (m: number, B: number, deg: number) => torqueOnLoop({ I: m * 1e4, N: 1, A: 1e-4, B, angle: rad(deg) });

export const magnetTorque: Template<NumericQuestion> = {
  id: `${CHAPTER}.magnet-torque`,
  chapterId: CHAPTER,
  conceptId: 'dipole-in-field',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 1,
  generate(rng) {
    const m = rng.pick([0.2, 0.4, 0.5, 0.75, 0.9, 1.2, 2.5]);
    const B = rng.pick([0.04, 0.05, 0.12, 0.2, 0.3, 0.4, 0.6]);
    const theta = rng.pick(TORQUE_ANGLES);
    const s = trig(theta, 'sin');
    const c = trig(theta, 'cos');
    const trigText = theta === 90 ? '' : ` Take sin ${theta}° = ${TRIG[theta]!.sin} and cos ${theta}° = ${TRIG[theta]!.cos}.`;
    if (rng.bool(0.6)) {
      const tau = m * B * s;
      return numeric({
        prompt: `A bar magnet of magnetic moment ${n(m)} A m² lies in a uniform magnetic field of ${n(B)} T, with its axis at ${theta}° to the field.${trigText} Find the size of the torque on it.`,
        conventions: ['Give the answer in N m, to 3 significant figures.'],
        hints: ['τ = mB sin θ, with θ the angle between m and B.'],
        working: [
          { title: 'Formula', text: '$\\tau = mB\\sin\\theta$' },
          { title: 'Substitute', text: `$\\tau = ${n(m)}\\times${n(B)}\\times${TRIG[theta]!.sin}$` },
          { title: 'Answer', text: `$\\tau = ${show(tau, 3).tex}$ N m` },
        ],
        explanation: 'The torque turns the magnet towards the field; there is no net force in a uniform field.',
        exact: tau,
        sig: 3,
        unit: 'N m',
        errors: [
          { value: m * B * c, mistake: 'Used cos θ', why: 'τ = mB sin θ: zero along the field, largest across it.', misconceptionId: 'torque-cos' },
          { value: m * B, mistake: 'Left out sin θ', why: 'mB is the largest torque, reached only at 90°.', misconceptionId: 'no-sin' },
        ],
      });
    }
    const tau = Number((m * B * s).toPrecision(3));
    const moment = tau / (B * s);
    return numeric({
      prompt: `A bar magnet held at ${theta}° to a uniform magnetic field of ${n(B)} T feels a torque of $${tex(tau)}$ N m.${trigText} Find its magnetic moment.`,
      conventions: ['Give the answer in A m², to 3 significant figures.'],
      hints: ['τ = mB sin θ, so m = τ/(B sin θ).'],
      working: [
        { title: 'Formula', text: '$m = \\dfrac{\\tau}{B\\sin\\theta}$' },
        { title: 'Substitute', text: `$m = \\dfrac{${tex(tau)}}{${n(B)}\\times${TRIG[theta]!.sin}}$` },
        { title: 'Answer', text: `$m = ${show(moment, 3).tex}$ A m²` },
      ],
      explanation: 'The moment is the torque the magnet would feel in a 1 T field at right angles to it.',
      exact: moment,
      sig: 3,
      unit: 'A m²',
      errors: [
        { value: c === 0 ? Number.NaN : tau / (B * c), mistake: 'Used cos θ', why: 'τ = mB sin θ.', misconceptionId: 'torque-cos' },
        { value: tau / B, mistake: 'Left out sin θ', why: 'm = τ/(B sin θ); τ/B is right only at 90°.', misconceptionId: 'no-sin' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (q.prompt.startsWith('A bar magnet of')) {
      const [m, B, theta] = nums;
      return agrees(q, loopOf(m!, B!, theta === 90 ? 90 : theta!).magnitude * (theta === 90 ? 1 : trig(theta!, 'sin') / Math.sin(rad(theta!))));
    }
    const [theta, B, tau] = nums;
    // The printed sine stands for the angle: scale em-sim's torque by it so the check uses the same data.
    const perMoment = loopOf(1, B!, theta!).magnitude * (theta === 90 ? 1 : trig(theta!, 'sin') / Math.sin(rad(theta!)));
    return agrees(q, tau! / perMoment);
  },
};

/** Turns from θ₁ to θ₂, in degrees (cosines printed). */
const TURNS = [
  [0, 60],
  [0, 90],
  [0, 120],
  [0, 180],
  [60, 180],
  [90, 180],
  [60, 120],
] as const;

export const magnetWork: Template<NumericQuestion> = {
  id: `${CHAPTER}.magnet-work`,
  chapterId: CHAPTER,
  conceptId: 'dipole-in-field',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 2,
  marks: 2,
  generate(rng) {
    const m = rng.pick([0.4, 0.5, 0.8, 1.2, 2.0, 2.5]);
    const B = rng.pick([0.05, 0.1, 0.2, 0.25, 0.3, 0.4]);
    const [a, b] = rng.pick(TURNS);
    const cos = (d: number) => (d === 0 ? 1 : trig(d, 'cos'));
    const work = m * B * (cos(a) - cos(b));
    const start = a === 0 ? 'lies along' : `makes ${a}° with`;
    return numeric({
      prompt: `A bar magnet of magnetic moment ${n(m)} A m² ${start} a uniform magnetic field of ${n(B)} T. How much work must an external torque do to turn it slowly until its moment makes ${b}° with the field?`,
      conventions: [`Take cos 60° = 0.5, cos 90° = 0, cos 120° = −0.5 and cos 180° = −1.`, 'Give the answer in J, to 3 significant figures.'],
      hints: ['The work done equals the rise in potential energy, U = −mB cos θ.'],
      working: [
        { title: 'Formula', text: '$W = U_2 - U_1 = mB(\\cos\\theta_1 - \\cos\\theta_2)$' },
        { title: 'Substitute', text: `$W = ${n(m)}\\times${n(B)}\\times(${cos(a)} - (${cos(b)}))$` },
        { title: 'Answer', text: `$W = ${show(work, 3).tex}$ J` },
      ],
      explanation: 'Turning the magnet away from the field raises its energy; the external torque supplies that energy.',
      exact: work,
      sig: 3,
      unit: 'J',
      errors: [
        { value: -m * B * cos(b), mistake: 'Gave the final energy as the work', why: 'Work is the change in energy, U₂ − U₁, not U₂ alone.', misconceptionId: 'work-is-energy' },
        { value: m * B * (Math.sin(rad(b)) - Math.sin(rad(a))), mistake: 'Took the energy as mB sin θ, so W = mB(sin θ₂ − sin θ₁)', why: 'The energy is −mB cos θ; mB sin θ is the torque.', misconceptionId: 'torque-cos' },
        { value: m * B * (cos(b) - cos(a)), mistake: 'Took U₁ − U₂', why: 'Turning away from the field raises the energy, so the work is positive.', misconceptionId: 'energy-sign' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    // "lies along a field of B T … makes b°" or "makes a° with a field of B T … makes b°".
    const [m, a, B, b] = q.prompt.includes('lies along') ? [nums[0]!, 0, nums[1]!, nums[2]!] : [nums[0]!, nums[1]!, nums[2]!, nums[3]!];
    // The rise in em-sim's energy −m·B of an equivalent current loop.
    return agrees(q, loopOf(m!, B!, b).energy - loopOf(m!, B!, a).energy, 1e-6);
  },
};

export const solenoidTorque: Template<NumericQuestion> = {
  id: `${CHAPTER}.solenoid-torque`,
  chapterId: CHAPTER,
  conceptId: 'equivalent-solenoid',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 2,
  marks: 3,
  generate(rng) {
    const N = rng.pick([300, 400, 500, 600, 1200, 1500]);
    const Acm = rng.pick([1.2, 2.0, 3.0, 4.0, 5.0]);
    const I = rng.pick([0.5, 1.5, 2.5, 5.0]);
    const B = rng.pick([0.02, 0.05, 0.08, 0.12, 0.2]);
    const theta = rng.pick([37, 53, 60] as const);
    const s = trig(theta, 'sin');
    const c = trig(theta, 'cos');
    const m = N * I * Acm * 1e-4;
    const tau = m * B * s;
    return numeric({
      prompt: `${rng.pick(NAMES)} hangs a solenoid of ${N} tightly packed turns, each enclosing ${n(Acm)} cm², from a thread tied at its middle, so that it can swing round a vertical line. A current of ${n(I)} A flows in it. A uniform magnetic field of ${n(B)} T, parallel to the floor, makes an angle of ${theta}° with its axis. Take sin ${theta}° = ${TRIG[theta]!.sin} and cos ${theta}° = ${TRIG[theta]!.cos}. Find the size of the torque on the solenoid.`,
      conventions: ['Give the answer in N m, to 3 significant figures.'],
      hints: ['The solenoid acts as a bar magnet of moment m = NIA, along its axis.', 'Then τ = mB sin θ.'],
      working: [
        { title: 'Moment', text: `$m = NIA = ${N}\\times${n(I)}\\times${tex(Acm * 1e-4)} = ${show(m, 3).tex}$ A m²` },
        { title: 'Torque', text: `$\\tau = mB\\sin\\theta = ${show(m, 3).tex}\\times${n(B)}\\times${TRIG[theta]!.sin}$` },
        { title: 'Answer', text: `$\\tau = ${show(tau, 3).tex}$ N m` },
      ],
      explanation: 'A current-carrying solenoid is an equivalent bar magnet: its moment is NIA, pointing along the axis by the right-hand rule.',
      exact: tau,
      sig: 3,
      unit: 'N m',
      errors: [
        { value: m * B * c, mistake: 'Used cos θ', why: 'θ is the angle between the axis (m) and B, and τ = mB sin θ.', misconceptionId: 'solenoid-torque-cos' },
        { value: tau / N, mistake: 'Left out the number of turns', why: 'Every turn adds its moment: m = NIA.', misconceptionId: 'turns-ignored' },
        { value: tau * 1e4, mistake: 'Used the area in cm²', why: `A = ${n(Acm)} cm² = ${tex(Acm * 1e-4)} m².`, misconceptionId: 'area-cm2' },
      ],
    });
  },
  verify: (q) => {
    const [N, Acm, I, B, theta] = readNumbers(q.prompt);
    const t = torqueOnLoop({ I: I!, N: N!, A: Acm! * 1e-4, B: B!, angle: rad(theta!) });
    // The printed sine stands for the angle.
    return agrees(q, (t.magnitude * trig(theta!, 'sin')) / Math.sin(rad(theta!)));
  },
};

export const dipoleTemplates = [dipoleDirection, torqueOrientation, axialField, equatorialField, dipoleCompare, magnetTorque, magnetWork, solenoidTorque] as Template[];
