import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CALCULATOR_NOTE, agrees, atanD, meta, numeric, readNumbers, sig3, sinD, t3 } from './kit';

/**
 * Uniform circular motion (concept `circular-motion`, reprint 3.10) and the entrance extra on relative velocity in a
 * plane (concept `relative-velocity`, no reprint section; JEE Main, JEE Advanced, NEET). `verify` takes a second
 * route from the printed numbers: through the period and the distance round the circle, or by adding the velocity
 * vectors and following the motion.
 */

export const angularSpeed: Template<NumericQuestion> = {
  ...meta('angular-speed', 'circular-motion', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const N = rng.pick([20, 30, 45, 60, 90, 120, 150] as const);
    const t = rng.pick([10, 15, 20, 30, 40, 60] as const);
    const w = (2 * Math.PI * N) / t;
    return numeric({
      prompt: `The drum of a washing machine turns steadily through ${N} revolutions in ${t} s. What is its angular speed, in rad/s?`,
      hints: ['One revolution is 2π radians.', 'ω = 2πN/t.'],
      working: [
        { title: 'Formula', text: '$\\omega = \\dfrac{2\\pi N}{t}$' },
        { title: 'Substitute', text: `$\\omega = \\dfrac{2\\pi\\times${N}}{${t}\\ \\text{s}}$` },
        { title: 'Answer', text: `$\\omega = ${t3(w)}\\ \\text{rad/s}$` },
      ],
      explanation: 'Angular speed counts radians per second, and each revolution is 2π radians.',
      exact: w,
      unit: 'rad/s',
      errors: [
        { value: N / t, mistake: 'Gave revolutions per second', why: 'N/t is the frequency ν; ω = 2πν.', key: true, misconceptionId: 'forgot-2pi' },
        { value: (2 * Math.PI * t) / N, mistake: 'Divided the time by the revolutions', why: 't/N is the period T; ω = 2π/T.', misconceptionId: 'inverted-ratio' },
      ],
    });
  },
  verify: (q) => {
    const [N, t] = readNumbers(q.prompt);
    const period = t! / N!;
    return agrees(q, (2 * Math.PI) / period);
  },
};

export const linearSpeed: Template<NumericQuestion> = {
  ...meta('linear-speed', 'circular-motion', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const r = rng.pick([12, 15, 18, 20, 24, 25, 30, 35, 40] as const);
    const w = rng.pick([2, 3, 4, 5, 6, 8, 10, 12] as const);
    const v = (w * r) / 100;
    return numeric({
      prompt: `A potter’s wheel of radius ${r} cm turns steadily at ${w} rad/s. How fast is a point on its rim moving, in m/s?`,
      hints: ['v = ωR, with R in metres.'],
      working: [
        { title: 'Formula', text: '$v = \\omega R$' },
        { title: 'Substitute', text: `$v = ${w}\\ \\text{rad/s}\\times${r / 100}\\ \\text{m}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'The rim covers one circumference, 2πR, in each period 2π/ω, so its speed is ωR.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: w * r, mistake: 'Left the radius in centimetres', why: `${r} cm is ${r / 100} m.`, key: true, misconceptionId: 'cm-slip' },
        { value: w / (r / 100), mistake: 'Divided ω by the radius', why: 'A point farther out moves faster: v = ωR.', misconceptionId: 'divided-radius' },
      ],
    });
  },
  verify: (q) => {
    const [r, w] = readNumbers(q.prompt);
    const R = r! / 100;
    return agrees(q, (2 * Math.PI * R) / ((2 * Math.PI) / w!));
  },
};

export const centripetal: Template<NumericQuestion> = {
  ...meta('centripetal', 'circular-motion', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const v = rng.pick([6, 8, 10, 12, 15, 18, 20, 24] as const);
    const R = rng.pick([20, 25, 30, 40, 50, 60, 80, 100] as const);
    const a = (v * v) / R;
    return numeric({
      prompt: `A cyclist rides round a circular track of radius ${R} m at a steady ${v} m/s. What is the cyclist’s centripetal acceleration, in m/s²?`,
      hints: ['a_c = v²/R, directed towards the centre.'],
      working: [
        { title: 'Formula', text: '$a_c = \\dfrac{v^2}{R}$' },
        { title: 'Substitute', text: `$a_c = \\dfrac{(${v}\\ \\text{m/s})^2}{${R}\\ \\text{m}}$` },
        { title: 'Answer', text: `$a_c = ${t3(a)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'The speed is steady, but the direction of motion keeps turning: that turning is the acceleration, towards the centre.',
      exact: a,
      unit: 'm/s²',
      errors: [
        { value: v / R, mistake: 'Used v/R', why: 'v/R is the angular speed ω; the acceleration is v²/R = ω²R.', key: true, misconceptionId: 'forgot-square' },
        { value: v * v * R, mistake: 'Multiplied by the radius', why: 'A tighter circle (smaller R) gives a larger acceleration: divide by R.', misconceptionId: 'multiplied-radius' },
      ],
    });
  },
  verify: (q) => {
    const [R, v] = readNumbers(q.prompt);
    const w = v! / R!;
    return agrees(q, w * w * R!);
  },
};

export const centripetalPeriod: Template<NumericQuestion> = {
  ...meta('centripetal-period', 'circular-motion', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const R = rng.pick([2, 3, 4, 5, 6, 8] as const);
    const T = rng.pick([4, 5, 6, 8, 10, 12] as const);
    const a = (4 * Math.PI * Math.PI * R) / (T * T);
    return numeric({
      prompt: `A child sits ${R} m from the centre of a merry-go-round that turns once every ${T} s. What is the child’s centripetal acceleration, in m/s²?`,
      hints: ['First the speed: v = 2πR/T.', 'Then a_c = v²/R, which is 4π²R/T².'],
      working: [
        { title: 'Formula', text: '$a_c = \\omega^2R = \\dfrac{4\\pi^2R}{T^2}$' },
        { title: 'Substitute', text: `$a_c = \\dfrac{4\\pi^2\\times${R}\\ \\text{m}}{(${T}\\ \\text{s})^2}$` },
        { title: 'Answer', text: `$a_c = ${t3(a)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'The angular speed is 2π/T, and a_c = ω²R.',
      exact: a,
      unit: 'm/s²',
      errors: [
        { value: (2 * Math.PI * R) / T, mistake: 'Gave the speed', why: '2πR/T is v, in m/s; the acceleration is v²/R.', key: true, misconceptionId: 'speed-for-accel' },
        { value: (2 * Math.PI * R) / (T * T), mistake: 'Used 2πR/T²', why: 'ω = 2π/T must be squared as well: (2π)² = 4π².', misconceptionId: 'forgot-square-2pi' },
      ],
    });
  },
  verify: (q) => {
    const [R, T] = readNumbers(q.prompt);
    const v = (2 * Math.PI * R!) / T!;
    return agrees(q, (v * v) / R!);
  },
};

/** Ground-frame velocity of a boat heading at `heading` degrees upstream of straight across. x: downstream, y: across. */
const ground = (boat: number, current: number, heading: number) => ({ x: current - boat * sinD(heading), y: boat * Math.cos((heading * Math.PI) / 180) });

export const riverDrift: Template<NumericQuestion> = {
  ...meta('river-drift', 'relative-velocity', 'medium', true),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const d = rng.pick([40, 60, 80, 100, 120, 150, 200] as const);
    const v = rng.pick([2, 2.5, 3, 4, 5] as const);
    const u = rng.pick([0.5, 1, 1.2, 1.5, 2] as const);
    if (u >= v) return null;
    const drift = (u * d) / v;
    return numeric({
      prompt: `A ferry crosses a river ${d} m wide, always pointing straight across at ${v} m/s relative to the water. The current flows at ${u} m/s. How far downstream of the starting point does it land on the far bank, in m?`,
      hints: ['The time to cross depends only on the velocity across: t = d/v.', 'In that time the current carries it u t downstream.'],
      working: [
        { title: 'Time', text: `$t = \\dfrac{d}{v} = \\dfrac{${d}}{${v}}\\ \\text{s}$` },
        { title: 'Drift', text: `$x = ut = ${u}\\times\\dfrac{${d}}{${v}}\\ \\text{m}$` },
        { title: 'Answer', text: `$x = ${t3(drift)}\\ \\text{m}$` },
      ],
      explanation: 'The current is at right angles to the heading, so it changes where the ferry lands but not how long it takes.',
      exact: drift,
      unit: 'm',
      errors: [
        { value: (v * d) / u, mistake: 'Inverted the ratio of the speeds', why: 'The drift is the current’s speed times the crossing time: u d/v.', key: true, misconceptionId: 'ratio-inverted' },
        { value: (u * d) / Math.hypot(u, v), mistake: 'Used the resultant speed for the crossing time', why: 'Only the velocity across the river, v, carries it across: t = d/v.', misconceptionId: 'current-slows-crossing' },
      ],
    });
  },
  verify: (q) => {
    const [d, v, u] = readNumbers(q.prompt);
    const g = ground(v!, u!, 0);
    return agrees(q, g.x * (d! / g.y));
  },
};

export const riverStraight: Template<NumericQuestion> = {
  ...meta('river-straight', 'relative-velocity', 'medium', true),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const v = rng.pick([2, 2.5, 3, 4, 5] as const);
    const u = rng.pick([0.5, 1, 1.2, 1.5, 2] as const);
    if (u >= 0.85 * v) return null;
    const alpha = Math.asin(u / v) / (Math.PI / 180);
    return numeric({
      prompt: `A motorboat moves at ${v} m/s relative to the water and must cross a river flowing at ${u} m/s so as to land straight opposite the start. At what angle upstream of the straight-across direction must it head, in degrees?`,
      conventions: [CALCULATOR_NOTE, sig3],
      hints: ['The upstream part of the boat’s velocity, v sin α, must cancel the current u.'],
      working: [
        { title: 'Condition', text: '$v\\sin\\alpha = u$' },
        { title: 'Substitute', text: `$\\sin\\alpha = \\dfrac{${u}}{${v}}$` },
        { title: 'Answer', text: `$\\alpha = ${t3(alpha)}^\\circ$ upstream` },
      ],
      explanation: 'The boat’s velocity relative to the water is the hypotenuse; its upstream component cancels the current.',
      exact: alpha,
      unit: '°',
      errors: [
        { value: atanD(u / v), mistake: 'Used tan α = u/v', why: 'The boat’s speed v relative to the water is the hypotenuse of the velocity triangle, so sin α = u/v.', key: true, misconceptionId: 'tan-for-sin' },
        { value: Math.acos(u / v) / (Math.PI / 180), mistake: 'Used cos α = u/v', why: 'α is measured from straight across, so the upstream part is v sin α.', misconceptionId: 'cos-for-sin' },
      ],
    });
  },
  verify: (q) => {
    const [v, u] = readNumbers(q.prompt);
    // Bisect for the heading whose ground velocity has no downstream part.
    let lo = 0;
    let hi = 90;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (ground(v!, u!, mid).x > 0) lo = mid;
      else hi = mid;
    }
    return agrees(q, (lo + hi) / 2, 1e-6);
  },
};

export const rainTilt: Template<NumericQuestion> = {
  ...meta('rain-tilt', 'relative-velocity', 'medium', true),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const r = rng.pick([6, 8, 9, 10, 12, 15] as const);
    const p = rng.pick([2, 3, 4, 5] as const);
    const angle = atanD(p / r);
    return numeric({
      prompt: `Rain falls vertically at ${r} m/s on a still day. A student cycles due east at ${p} m/s. At what angle to the vertical should the student hold an umbrella, in degrees?`,
      conventions: [CALCULATOR_NOTE, sig3],
      hints: ['Find the rain’s velocity relative to the student: v_rain − v_student.', 'Its horizontal part is the student’s speed, pointing back towards the student.'],
      working: [
        { title: 'Relative velocity', text: `Relative to the student, the rain moves ${p} m/s westward and ${r} m/s downward.` },
        { title: 'Angle', text: `$\\tan\\theta = \\dfrac{${p}}{${r}}$` },
        { title: 'Answer', text: `$\\theta = ${t3(angle)}^\\circ$ from the vertical, tilted forward (east)` },
      ],
      explanation: 'The rain seems to come from ahead, so the umbrella tilts forward, towards the direction of motion.',
      exact: angle,
      unit: '°',
      errors: [{ value: atanD(r / p), mistake: 'Gave the angle with the horizontal', why: 'The question asks for the angle with the vertical: tan θ = v_cycle/v_rain.', key: true, misconceptionId: 'angle-from-horizontal' }],
    });
  },
  verify: (q) => {
    const [r, p] = readNumbers(q.prompt);
    const rel = { x: 0 - p!, y: -r! - 0 };
    return agrees(q, Math.atan2(Math.abs(rel.x), Math.abs(rel.y)) / (Math.PI / 180));
  },
};

export const circularTemplates: Template[] = [angularSpeed, linearSpeed, centripetal, centripetalPeriod] as Template[];
export const relativeTemplates: Template[] = [riverDrift, riverStraight, rainTilt] as Template[];
