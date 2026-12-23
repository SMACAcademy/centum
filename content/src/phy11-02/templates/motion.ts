import type { GraphFigure, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { NAMES, agrees, evalPoly, farFrom, kmh, march, meta, n, numeric, nt, readNumbers, readPoly, t3, texPoly, tidy, type Poly } from './kit';

/**
 * Describing motion (concepts `frame-position`, `average-velocity`, `x-t-graphs`, `instantaneous-velocity`,
 * `acceleration`, `v-t-graphs`, `calculus-motion`). `verify` reads the motion back from the prompt and re-solves it:
 * legs are walked one after another, a printed x(t) is differentiated numerically (central differences), and a
 * velocity or acceleration law is stepped through time with the kit's `march`. Every value table is filtered up front
 * so that no named mistake lands within 1.5% of the answer (XI-3 Ruling 6) and every answer works by hand (Ruling 3).
 */

const signed = 'Give the answer with its sign, to 3 significant figures.';

// ---------------------------------------------------------------- frame-position

const LEGS = [200, 250, 300, 350, 400, 450, 500, 600, 700, 800, 900].flatMap((a) =>
  [100, 150, 250, 300, 450, 500, 650, 750, 900, 1000, 1200].filter((b) => Math.abs(a - b) >= 50 && farFrom(a - b, [a + b, b - a])).map((b) => ({ a, b })),
);

export const displacementDistance: Template<NumericQuestion> = {
  ...meta('displacement-distance', 'frame-position', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { a, b } = rng.pick(LEGS);
    const who = rng.pick(NAMES);
    const x = a - b;
    return numeric({
      prompt: `${who} jogs ${a} m due east along a straight road, then turns and jogs ${b} m due west along the same road. Taking the starting point as the origin and east as positive, what is ${who}’s displacement for the whole jog, in m?`,
      conventions: ['East is positive.', signed],
      hints: ['Displacement is final position minus initial position, with its sign.', 'The path length is a different quantity.'],
      working: [
        { title: 'Positions', text: `Start at $x_1 = 0$; end at $x_2 = 0 + ${a} - ${b} = ${nt(x)}$ m` },
        { title: 'Displacement', text: `$\\Delta x = x_2 - x_1 = ${t3(x)}\\ \\text{m}$` },
      ],
      explanation: `The path length is ${a + b} m, but the displacement only compares the end with the start${x < 0 ? '; the minus sign says the jogger ends up west of the start' : ''}.`,
      exact: x,
      unit: 'm',
      errors: [
        { value: a + b, mistake: 'Gave the path length', why: 'The path length adds both legs; the displacement is the change in position.', key: true, misconceptionId: 'displacement-is-path' },
        { value: b - a, mistake: 'Reversed the sign', why: 'Displacement is final minus initial position, with east positive.', misconceptionId: 'sign-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    let x = 0;
    for (const leg of [a!, -b!]) x += leg;
    return agrees(q, x);
  },
};

// ---------------------------------------------------------------- average-velocity

const TIMES = [0.5, 1, 1.5, 2, 2.5, 3] as const;
const BUS = [30, 40, 45, 50, 60, 72, 80].flatMap((v1) =>
  [30, 40, 45, 50, 60, 72, 80].flatMap((v2) =>
    TIMES.flatMap((t1) =>
      TIMES.filter((t2) => {
        if (v1 === v2 || t1 === t2) return false;
        const avg = (v1 * t1 + v2 * t2) / (t1 + t2);
        return tidy(avg, 1) && farFrom(avg, [(v1 + v2) / 2, (v1 * t2 + v2 * t1) / (t1 + t2)]);
      }).map((t2) => ({ v1, v2, t1, t2 })),
    ),
  ),
);

export const averageSpeedTimes: Template<NumericQuestion> = {
  ...meta('average-speed-times', 'average-velocity', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { v1, v2, t1, t2 } = rng.pick(BUS);
    const d = v1 * t1 + v2 * t2;
    const avg = d / (t1 + t2);
    return numeric({
      prompt: `A bus travels along a straight highway at a steady ${v1} km/h for ${t1} h, then at a steady ${v2} km/h for ${t2} h, without turning back. What is its average speed for the whole journey, in km/h?`,
      hints: ['Average speed is total path length divided by total time.', 'Find the distance of each part first.'],
      working: [
        { title: 'Distances', text: `$${v1}\\times${t1} + ${v2}\\times${t2} = ${nt(v1 * t1)} + ${nt(v2 * t2)} = ${nt(d)}$ km` },
        { title: 'Average speed', text: `$\\bar{v} = \\dfrac{${nt(d)}\\ \\text{km}}{${nt(t1 + t2)}\\ \\text{h}} = ${t3(avg)}\\ \\text{km/h}$` },
      ],
      explanation: 'The bus spends longer at one of the speeds, so that speed counts for more: the mean of the two speeds is not the average speed.',
      exact: avg,
      unit: 'km/h',
      errors: [
        { value: (v1 + v2) / 2, mistake: 'Took the mean of the two speeds', why: 'The two parts last different times, so they do not count equally.', key: true, misconceptionId: 'mean-of-speeds' },
        { value: (v1 * t2 + v2 * t1) / (t1 + t2), mistake: 'Paired each speed with the other time', why: `The bus moves at ${v1} km/h for ${t1} h, not for ${t2} h.`, misconceptionId: 'legs-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [v1, t1, v2, t2] = readNumbers(q.prompt);
    const path = march(v1!, () => 0, t1!).path + march(v2!, () => 0, t2!).path;
    return agrees(q, path / (t1! + t2!));
  },
};

const ROUND = Array.from({ length: 17 }, (_, i) => 10 + 5 * i).flatMap((v1) =>
  Array.from({ length: 17 }, (_, i) => 10 + 5 * i)
    .filter((v2) => {
      if (v1 === v2) return false;
      const avg = (2 * v1 * v2) / (v1 + v2);
      return Number.isInteger(avg) && farFrom(avg, [(v1 + v2) / 2, (v1 * v2) / (v1 + v2)]);
    })
    .map((v2) => ({ v1, v2 })),
);

export const averageSpeedEqualDistances: Template<NumericQuestion> = {
  ...meta('average-speed-equal-distances', 'average-velocity', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { v1, v2 } = rng.pick(ROUND);
    const d = rng.pick([6, 8, 10, 12, 15, 20, 24, 30] as const);
    const who = rng.pick(NAMES);
    const avg = (2 * v1 * v2) / (v1 + v2);
    return numeric({
      prompt: `${who} drives ${d} km along a straight road from home to a lake at a steady ${v1} km/h, and returns home along the same road at a steady ${v2} km/h. What is the average speed for the round trip, in km/h?`,
      hints: ['Average speed is total path length over total time; the two legs take different times.', `For two equal distances, the average speed is $2v_1v_2/(v_1 + v_2)$.`],
      working: [
        { title: 'Times', text: `$t = \\dfrac{${d}}{${v1}} + \\dfrac{${d}}{${v2}}$ h, for a path length of $2\\times${d} = ${2 * d}$ km` },
        { title: 'Formula', text: `$\\bar{v} = \\dfrac{2d}{d/v_1 + d/v_2} = \\dfrac{2v_1v_2}{v_1 + v_2} = \\dfrac{2\\times${v1}\\times${v2}}{${v1 + v2}}$` },
        { title: 'Answer', text: `$\\bar{v} = ${t3(avg)}\\ \\text{km/h}$` },
      ],
      explanation: 'More time is spent on the slower leg, so the average speed is below the mean of the two speeds. The average velocity of the round trip is zero.',
      exact: avg,
      unit: 'km/h',
      errors: [
        { value: (v1 + v2) / 2, mistake: 'Took the mean of the two speeds', why: 'The slower leg takes longer, so it counts for more.', key: true, misconceptionId: 'mean-of-speeds' },
        { value: (v1 * v2) / (v1 + v2), mistake: 'Used one leg’s distance as the whole path', why: `The path length for the round trip is 2 × ${d} km.`, misconceptionId: 'total-distance-halved' },
        { value: 0, mistake: 'Gave the average velocity', why: 'The displacement of a round trip is zero, but the path length is not: speed uses the path length.', misconceptionId: 'round-trip-velocity' },
      ],
    });
  },
  verify: (q) => {
    const [d, v1, v2] = readNumbers(q.prompt);
    const time = d! / v1! + d! / v2!;
    return agrees(q, (2 * d!) / time);
  },
};

// ---------------------------------------------------------------- x-t-graphs

const XT = [2, 4, 5, 6, 8, 10, 12, 20].flatMap((x0) =>
  [-3, -2, -1.5, -1, 1, 1.5, 2, 2.5, 3, 4].flatMap((v) =>
    [4, 5, 6, 8, 10]
      .filter((T) => {
        const x1 = x0 + v * T;
        return x1 >= 0 && tidy(x1, 1) && farFrom(v, [x1 / T, T / (x1 - x0), -v]);
      })
      .map((T) => ({ x0, v, T })),
  ),
);

export const xtSlope: Template<NumericQuestion> = {
  ...meta('xt-slope', 'x-t-graphs', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { x0, v, T } = rng.pick(XT);
    const x1 = x0 + v * T;
    const top = Math.max(x0, x1);
    const figure: GraphFigure = {
      type: 'graph',
      xLabel: 't',
      yLabel: 'x',
      xUnit: 's',
      yUnit: 'm',
      x: [0, T + 1],
      y: [0, top + (top > 20 ? 5 : 2)],
      gridStep: [1, top > 20 ? 5 : 2],
      series: [{ label: 'Toy train', points: [[0, x0], [T, x1]], style: 'solid' }],
      ariaSummary: `Position against time for a toy train: a straight line from x = ${n(x0)} m at t = 0 to x = ${n(x1)} m at t = ${T} s.`,
    };
    return numeric({
      prompt: `The position–time graph of a toy train on a straight track is a straight line from x = ${n(x0)} m at t = 0 to x = ${n(x1)} m at t = ${T} s. What is the train’s velocity, in m/s?`,
      conventions: ['Positions are measured along the track; +x is positive.', signed],
      hints: ['The velocity is the slope of the x–t graph: Δx/Δt.', 'A line that falls has a negative slope.'],
      working: [
        { title: 'Slope', text: `$v = \\dfrac{\\Delta x}{\\Delta t} = \\dfrac{${nt(x1)} - ${nt(x0)}}{${T} - 0}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: v < 0 ? 'The line falls, so the train moves steadily in the −x direction; a straight line means a constant velocity.' : 'A straight x–t line has the same slope everywhere: the velocity is constant.',
      exact: v,
      unit: 'm/s',
      figure,
      errors: [
        { value: x1 / T, mistake: 'Divided the final position by the time', why: 'Velocity is the change in position over the time taken: subtract the starting position first.', key: true, misconceptionId: 'height-is-velocity' },
        { value: T / (x1 - x0), mistake: 'Took Δt/Δx', why: 'The slope of an x–t graph is the rise (Δx) over the run (Δt).', misconceptionId: 'slope-inverted' },
        ...(v < 0 ? [{ value: -v, mistake: 'Dropped the minus sign', why: 'The falling line means motion in the −x direction, so the velocity is negative.', misconceptionId: 'slope-ignores-sign' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [x0, , x1, T] = readNumbers(q.prompt);
    const line = (t: number) => x0! + ((x1! - x0!) * t) / T!;
    const h = 1e-4;
    return agrees(q, (line(T! / 2 + h) - line(T! / 2 - h)) / (2 * h), 1e-6);
  },
};

// ---------------------------------------------------------------- instantaneous-velocity

const derivative = (p: Poly): Poly => Object.fromEntries(Object.entries(p).filter(([k]) => Number(k) > 0).map(([k, c]) => [Number(k) - 1, Number(k) * c]));
const slipped = (p: Poly): Poly => Object.fromEntries(Object.entries(p).filter(([k]) => Number(k) > 0).map(([k, c]) => [Number(k) - 1, c]));
const numDiff = (f: (t: number) => number, t: number, h = 1e-4) => (f(t + h) - f(t - h)) / (2 * h);

const CART: { p: Poly; t: number }[] = [];
for (const b of [1, 2, 3, 4, 5, 6, 8, 10, 12])
  for (const c of [-3, -2, -1, 1, 2, 3, 4])
    for (const power of [2, 3])
      for (const a of power === 2 ? [0, 2, 3, 5, 8, 10] : [0])
        for (const t of [1, 2, 3, 4]) {
          const p: Poly = { 0: a, 1: b, [power]: c };
          const v = evalPoly(derivative(p), t);
          if (v !== 0 && Math.abs(v) <= 60 && farFrom(v, [evalPoly(p, t) / t, evalPoly(slipped(p), t), evalPoly(p, t)])) CART.push({ p, t });
        }

export const velocityFromX: Template<NumericQuestion> = {
  ...meta('velocity-from-x', 'instantaneous-velocity', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { p, t } = rng.pick(CART);
    const dp = derivative(p);
    const v = evalPoly(dp, t);
    const x = evalPoly(p, t);
    return numeric({
      prompt: `A test car moves along a straight track, its position given by $x = ${texPoly(p)}$, with x in metres and t in seconds. What is its velocity at t = ${t} s, in m/s?`,
      conventions: ['+x is positive.', signed],
      hints: ['The velocity at an instant is v = dx/dt.', 'd(ctⁿ)/dt = nctⁿ⁻¹, and a constant differentiates to zero.'],
      working: [
        { title: 'Differentiate', text: `$v = \\dfrac{dx}{dt} = ${texPoly(dp)}$` },
        { title: 'Substitute', text: `$v(${t}) = ${texPoly(dp).replace(/t/g, `(${t})`)}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'The instantaneous velocity is the slope of the x–t graph at that instant, found by differentiating, not by dividing x by t.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: x / t, mistake: 'Divided x by t', why: 'x/t is an average from the start of the clock, not the velocity at the instant.', key: true, misconceptionId: 'average-for-instant' },
        { value: evalPoly(slipped(p), t), mistake: 'Did not bring the power down', why: 'd(ctⁿ)/dt = nctⁿ⁻¹: the power multiplies the coefficient.', misconceptionId: 'derivative-slip' },
        { value: x, mistake: 'Gave the position at that time', why: 'Putting t into x(t) gives where the car is, not how fast it moves.', misconceptionId: 'position-for-velocity' },
      ],
    });
  },
  verify: (q) => {
    const p = readPoly(q.prompt, 'x');
    const t = Number(q.prompt.match(/at t = (\d+(?:\.\d+)?) s/)![1]);
    return agrees(q, numDiff((s) => evalPoly(p, s), t), 1e-6);
  },
};

// ---------------------------------------------------------------- acceleration

const KMH = [0, 18, 36, 54, 72, 90, 108] as const;
const CAR: { from: number; to: number; t: number }[] = [];
for (const from of KMH)
  for (const to of KMH)
    for (const t of [2, 4, 5, 8, 10, 12, 15, 20]) {
      if (from === to) continue;
      const a = (kmh(to) - kmh(from)) / t;
      if (tidy(a, 2) && Math.abs(a) >= 0.5 && Math.abs(a) <= 8 && farFrom(a, [(to - from) / t, kmh(to) / t, -a])) CAR.push({ from, to, t });
    }

export const averageAcceleration: Template<NumericQuestion> = {
  ...meta('average-acceleration', 'acceleration', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { from, to, t } = rng.pick(CAR);
    const a = (kmh(to) - kmh(from)) / t;
    const speeding = to > from;
    return numeric({
      prompt: speeding
        ? `A car moving in the +x direction along a straight road speeds up steadily from ${from} km/h to ${to} km/h in ${t} s. What is its average acceleration, in m/s²?`
        : `A car moving in the +x direction along a straight road slows down steadily from ${from} km/h to ${to} km/h in ${t} s. What is its average acceleration, in m/s²?`,
      conventions: ['+x is positive; 1 km/h = 5/18 m/s.', signed],
      hints: ['Convert both speeds to m/s first (multiply by 5/18).', 'Average acceleration = (final velocity − initial velocity)/time.'],
      working: [
        { title: 'Convert', text: `$${from}\\ \\text{km/h} = ${nt(kmh(from))}\\ \\text{m/s},\\quad ${to}\\ \\text{km/h} = ${nt(kmh(to))}\\ \\text{m/s}$` },
        { title: 'Formula', text: `$\\bar{a} = \\dfrac{v - u}{t} = \\dfrac{${nt(kmh(to))} - ${nt(kmh(from))}}{${t}}$` },
        { title: 'Answer', text: `$\\bar{a} = ${t3(a)}\\ \\text{m/s}^2$` },
      ],
      explanation: speeding ? 'Velocity and acceleration have the same sign, so the car speeds up.' : 'The acceleration is opposite to the velocity, so it is negative here and the car slows down.',
      exact: a,
      unit: 'm/s²',
      errors: [
        { value: (to - from) / t, mistake: 'Left the speeds in km/h', why: 'An answer in m/s² needs the velocities in m/s: multiply km/h by 5/18.', key: true, misconceptionId: 'unit-slip' },
        { value: kmh(to) / t, mistake: 'Divided the final velocity by the time', why: 'Acceleration is the change in velocity per second.', misconceptionId: 'velocity-over-time' },
        { value: -a, mistake: 'Got the sign wrong', why: speeding ? 'The velocity increases in the +x direction, so the acceleration is positive.' : 'The velocity decreases while the car moves in +x, so the acceleration is negative.', misconceptionId: 'sign-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [from, to, t] = readNumbers(q.prompt);
    const u = (from! * 1000) / 3600;
    const v = (to! * 1000) / 3600;
    // The steady acceleration that marches u to v in time t.
    const guess = (v - u) / t!;
    return near0(march(u, () => guess, t!).v - v) && agrees(q, guess, 1e-6);
  },
};
const near0 = (x: number) => Math.abs(x) < 1e-6;

const SLED: { p: Poly; t: number }[] = [];
for (const c3 of [-1, 1, 2, 3])
  for (const c2 of [-4, -3, -2, -1, 1, 2, 3, 4])
    for (const c1 of [0, 2, 4, 5, 6])
      for (const t of [1, 2, 3]) {
        const p: Poly = { 1: c1, 2: c2, 3: c3 };
        const a = 6 * c3 * t + 2 * c2;
        if (a !== 0 && farFrom(a, [evalPoly(derivative(p), t), c3 * t + c2])) SLED.push({ p, t });
      }

export const accelFromX: Template<NumericQuestion> = {
  ...meta('accel-from-x', 'acceleration', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { p, t } = rng.pick(SLED);
    const v = derivative(p);
    const ac = derivative(v);
    const a = evalPoly(ac, t);
    return numeric({
      prompt: `A test sled on a straight rail has position $x = ${texPoly(p)}$, with x in metres and t in seconds. What is its acceleration at t = ${t} s, in m/s²?`,
      conventions: ['+x is positive.', signed],
      hints: ['Differentiate twice: v = dx/dt, then a = dv/dt.'],
      working: [
        { title: 'Velocity', text: `$v = \\dfrac{dx}{dt} = ${texPoly(v)}$` },
        { title: 'Acceleration', text: `$a = \\dfrac{dv}{dt} = ${texPoly(ac)}$, so $a(${t}) = ${t3(a)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'Acceleration is the rate of change of velocity: the second derivative of the position.',
      exact: a,
      unit: 'm/s²',
      errors: [
        { value: evalPoly(v, t), mistake: 'Stopped after one derivative', why: 'dx/dt is the velocity; the acceleration needs a second derivative.', key: true, misconceptionId: 'accel-is-velocity' },
        { value: p[3]! * t + p[2]!, mistake: 'Did not bring the powers down', why: 'Each derivative multiplies by the power: d(t³)/dt = 3t², d(t²)/dt = 2t.', misconceptionId: 'power-not-brought-down' },
      ],
    });
  },
  verify: (q) => {
    const p = readPoly(q.prompt, 'x');
    const t = Number(q.prompt.match(/at t = (\d+(?:\.\d+)?) s/)![1]);
    const h = 1e-3;
    const f = (s: number) => evalPoly(p, s);
    return agrees(q, (f(t + h) - 2 * f(t) + f(t - h)) / (h * h), 1e-5);
  },
};

// ---------------------------------------------------------------- v-t-graphs

const TRIP: { V: number; t1: number; hold: number; td: number }[] = [];
for (const V of [4, 6, 8, 10, 12, 15, 20])
  for (const t1 of [2, 3, 4, 5])
    for (const hold of [3, 4, 5, 6, 8, 10])
      for (const td of [2, 3, 4, 5]) {
        const s = V * (t1 / 2 + hold + td / 2);
        const t3s = t1 + hold + td;
        if (t1 !== td && farFrom(s, [V * t3s, V * hold, (V * t3s) / 2])) TRIP.push({ V, t1, hold, td });
      }

export const vtArea: Template<NumericQuestion> = {
  ...meta('vt-area', 'v-t-graphs', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { V, t1, hold, td } = rng.pick(TRIP);
    const tEnd = t1 + hold + td;
    const s = V * (t1 / 2 + hold + td / 2);
    const figure: GraphFigure = {
      type: 'graph',
      xLabel: 't',
      yLabel: 'v',
      xUnit: 's',
      yUnit: 'm/s',
      x: [0, tEnd + 1],
      y: [0, V + (V > 10 ? 5 : 2)],
      gridStep: [1, V > 10 ? 5 : 2],
      series: [{ label: 'Scooter', points: [[0, 0], [t1, V], [t1 + hold, V], [tEnd, 0]], style: 'solid' }],
      ariaSummary: `Velocity against time for a scooter: a straight rise from 0 to ${V} m/s over the first ${t1} s, level at ${V} m/s for ${hold} s, then a straight fall to 0 at t = ${tEnd} s.`,
    };
    return numeric({
      prompt: `A delivery scooter starts from rest on a straight road, speeds up steadily to ${V} m/s in ${t1} s, keeps that speed for ${hold} s, and then slows steadily to rest in ${td} s. Its v–t graph is shown. How far does it travel, in m?`,
      hints: ['The displacement is the area under the v–t graph.', 'Split it into a triangle, a rectangle and another triangle.'],
      working: [
        { title: 'Areas', text: `$\\tfrac{1}{2}(${t1})(${V}) + (${hold})(${V}) + \\tfrac{1}{2}(${td})(${V}) = ${nt(0.5 * t1 * V)} + ${nt(hold * V)} + ${nt(0.5 * td * V)}$` },
        { title: 'Answer', text: `$s = ${t3(s)}\\ \\text{m}$` },
      ],
      explanation: 'Each thin strip under a v–t graph is v Δt, a small displacement; adding the strips gives the area.',
      exact: s,
      unit: 'm',
      figure,
      errors: [
        { value: V * tEnd, mistake: 'Multiplied the top speed by the whole time', why: 'The scooter moves more slowly while speeding up and slowing down: use the area, not a rectangle.', key: true, misconceptionId: 'peak-times-time' },
        { value: V * hold, mistake: 'Counted only the steady part', why: 'The scooter also moves while speeding up and slowing down: add the two triangles.', misconceptionId: 'flat-part-only' },
        { value: (V * tEnd) / 2, mistake: 'Treated the graph as one triangle', why: 'The level part makes the shape a trapezium, not a triangle.', misconceptionId: 'one-triangle' },
      ],
    });
  },
  verify: (q) => {
    const [V, t1, hold, td] = readNumbers(q.prompt);
    // Three stages, each stepped from where the last one ended.
    const up = march(0, () => V! / t1!, t1!);
    const level = march(up.v, () => 0, hold!, up.x);
    const down = march(level.v, () => -V! / td!, td!, level.x);
    return Math.abs(down.v) < 1e-6 && agrees(q, down.x, 1e-6);
  },
};

// ---------------------------------------------------------------- calculus-motion

const ROCKET: { k: number; u: number; T: number }[] = [];
for (const k of [0.5, 1, 1.5, 2, 3, 4])
  for (const u of [2, 3, 4, 5, 6, 8, 10])
    for (const T of [2, 3, 4, 5, 6]) {
      const v = u + (k * T * T) / 2;
      if (tidy(v, 2) && farFrom(v, [u + k * T * T, (k * T * T) / 2, u * T + (k * T ** 3) / 6])) ROCKET.push({ k, u, T });
    }

export const velocityFromAccel: Template<NumericQuestion> = {
  ...meta('velocity-from-accel', 'calculus-motion', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { k, u, T } = rng.pick(ROCKET);
    const v = u + (k * T * T) / 2;
    return numeric({
      prompt: `A rocket sled on a straight rail is moving at ${u} m/s at t = 0, and its motor then gives it an acceleration $a = ${texPoly({ 1: k })}$, with a in m/s² and t in seconds. What is its velocity at t = ${T} s, in m/s?`,
      hints: ['The acceleration changes with time, so v = u + at does not apply.', 'Integrate: v = u + ∫a dt from 0 to t.'],
      working: [
        { title: 'Integrate', text: `$v = u + \\int_0^t ${texPoly({ 1: k })}\\,dt = ${u} + ${texPoly({ 2: k / 2 })}$` },
        { title: 'Substitute', text: `$v(${T}) = ${u} + ${nt(k / 2)}\\times${T}^2$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'When the acceleration varies, the change in velocity is the area under the a–t graph, found by integrating.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: u + k * T * T, mistake: 'Used the final acceleration as if it were constant', why: `The acceleration only reaches ${nt(k * T)} m/s² at the end; integrating gives the ½.`, key: true, misconceptionId: 'constant-accel-assumed' },
        { value: (k * T * T) / 2, mistake: 'Left out the starting velocity', why: 'The constant of integration is the velocity at t = 0.', misconceptionId: 'initial-value-dropped' },
        { value: u * T + (k * T ** 3) / 6, mistake: 'Integrated twice', why: 'One integration of a gives v; a second gives the displacement.', misconceptionId: 'integrated-twice' },
      ],
    });
  },
  verify: (q) => {
    const u = readNumbers(q.prompt)[0]!;
    const a = readPoly(q.prompt, 'a');
    const T = Number(q.prompt.match(/velocity at t = (\d+(?:\.\d+)?) s/)![1]);
    return agrees(q, march(u, (t) => evalPoly(a, t), T).v, 1e-6);
  },
};

const ROBOT: { p: number; q: number; T: number }[] = [];
for (const p of [1, 2, 3, 4, 5, 6, 8])
  for (const q of [1.5, 3, 6])
    for (const T of [1, 2, 3, 4]) {
      const x = p * T + (q * T ** 3) / 3;
      if (tidy(x, 1) && farFrom(x, [(p + q * T * T) * T, ((2 * p + q * T * T) / 2) * T, 2 * q * T])) ROBOT.push({ p, q, T });
    }

export const displacementFromVelocity: Template<NumericQuestion> = {
  ...meta('displacement-from-velocity', 'calculus-motion', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { p, q, T } = rng.pick(ROBOT);
    const x = p * T + (q * T ** 3) / 3;
    const law = texPoly({ 0: p, 2: q });
    return numeric({
      prompt: `A floor-cleaning robot moves along a straight corridor with velocity $v = ${law}$, with v in m/s and t in seconds. How far does it move between t = 0 and t = ${T} s, in m?`,
      hints: ['The velocity changes, so distance is not speed × time.', 'Integrate: x = ∫v dt, with ∫tⁿ dt = tⁿ⁺¹/(n + 1).'],
      working: [
        { title: 'Integrate', text: `$x = \\int_0^{${T}} (${law})\\,dt = \\Big[${texPoly({ 1: p, 3: q / 3 })}\\Big]_0^{${T}}$` },
        { title: 'Substitute', text: `$x = ${p}\\times${T} + ${nt(q / 3)}\\times${T}^3$` },
        { title: 'Answer', text: `$x = ${t3(x)}\\ \\text{m}$` },
      ],
      explanation: 'The displacement is the area under the v–t graph; for a curved graph it is found by integration. Here v is never negative, so the distance equals the displacement.',
      exact: x,
      unit: 'm',
      errors: [
        { value: (p + q * T * T) * T, mistake: 'Multiplied the final velocity by the time', why: 'The robot was slower earlier on: integrate the velocity instead.', key: true, misconceptionId: 'endpoint-times-time' },
        { value: ((2 * p + q * T * T) / 2) * T, mistake: 'Averaged the first and last velocities', why: 'That works only when v changes steadily (constant acceleration); here v grows as t².', misconceptionId: 'constant-accel-assumed' },
        { value: 2 * q * T, mistake: 'Differentiated instead of integrating', why: 'dv/dt is the acceleration; the displacement is ∫v dt.', misconceptionId: 'derivative-for-integral' },
      ],
    });
  },
  verify: (q) => {
    const v = readPoly(q.prompt, 'v');
    const T = Number(q.prompt.match(/and t = (\d+(?:\.\d+)?) s/)![1]);
    const a = derivative(v);
    return agrees(q, march(v[0]!, (t) => evalPoly(a, t), T).x, 1e-6);
  },
};

export const motionTemplates: Template[] = [
  displacementDistance,
  averageSpeedTimes,
  averageSpeedEqualDistances,
  xtSlope,
  velocityFromX,
  averageAcceleration,
  accelFromX,
  vtArea,
  velocityFromAccel,
  displacementFromVelocity,
] as Template[];
