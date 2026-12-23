import type { GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { ADVANCED, agrees, CALCULATOR_NOTE, chosen, G, G10, G10_NOTE, G_NOTE, given, lead, mcq, meta, n, near, nt, numeric, ok, periodOf, PI, PI_NOTE, readNumbers, sig3, SMALL, t3, tidy } from './kit';

/**
 * The simple pendulum (reprint 13.8), then what JEE Advanced alone names: damped and driven oscillations, and bodies that turn
 * to and fro. The last two have no reprint section; their four generators carry jee-adv only.
 */

const TWO_PI = 2 * Math.PI;

// ---------------------------------------------------------------- simple-pendulum

const LENGTHS = [[9, 3], [16, 4], [2.25, 1.5], [1.44, 1.2], [6.25, 2.5], [0.36, 0.6], [0.64, 0.8], [0.81, 0.9], [0.49, 0.7], [0.16, 0.4]].map(([r, f]) => ({ r: r!, f: f! }));
const BOBS = [{ text: 'twice as heavy', r: 2 }, { text: 'three times as heavy', r: 3 }, { text: 'only half as heavy', r: 0.5 }];
const longer = (x: number) => `It becomes ${n(x, 2)} times as long.`;

export const pendulumChange: Template<McqQuestion> = {
  ...meta('pendulum-change', 'simple-pendulum', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { r, f } = rng.pick(LENGTHS);
    const bob = rng.pick(BOBS);
    return mcq(
      rng,
      {
        prompt: `A simple pendulum gets a new thread, so that it is ${n(r)} times as long as before, and a new bob that is ${bob.text}. What happens to its period?`,
        conventions: [SMALL],
        hints: ['T = 2π√(L/g).', 'Does the mass of the bob stand in this formula?'],
        working: [
          { title: 'Length', text: `T goes with √L, and $\\sqrt{${nt(r)}} = ${nt(f)}$.` },
          { title: 'Bob', text: 'The mass cancels: a heavier bob is pulled more strongly, but it is also harder to move.' },
        ],
        explanation: 'Only the length and g decide on the period of small swings.',
        correct: longer(f),
        errors: [
          { value: longer(r), mistake: 'Forgot the square root', why: 'The period goes with the root of the length, not with the length itself.', key: true, misconceptionId: 'root-forgotten' },
          { value: longer(f * Math.sqrt(bob.r)), mistake: 'Let the mass of the bob count, as for a block on a spring', why: 'For a pendulum the force that pulls back grows with the mass as well, so the mass cancels.', misconceptionId: 'mass-changes-period' },
          { value: longer(1 / f), mistake: 'Turned the effect round', why: 'A longer pendulum swings more slowly, a shorter one faster.', misconceptionId: 'ratio-inverted' },
          { value: 'It stays the same.', mistake: 'Let neither the length nor the mass count', why: 'Only the mass has no effect. The length stands under the root.', misconceptionId: 'mass-changes-period' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const r = readNumbers(q.prompt)[0]!;
    return near(lead(chosen(q)), periodOf((x) => -x / r) / periodOf((x) => -x), 1e-5);
  },
};

const THREADS: { N: number; t: number; r: number; L: number; hand: number }[] = [];
const threadErrors = (L: number, r: number) => [L, L + r, L / 4 - r];
for (const u of [0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45])
  for (const N of [25, 40, 50, 100])
    for (const r of [1.5, 2, 2.5, 3]) {
      const t = Number((2 * PI * u * N).toFixed(6));
      const L = 100 * G * (t / N / TWO_PI) ** 2;
      const hand = 100 * G * u * u;
      if (tidy(t, 1) && ok(L - r, threadErrors(L, r), hand - r)) THREADS.push({ N, t, r, L, hand });
    }

export const pendulumLength: Template<NumericQuestion> = {
  ...meta('pendulum-length', 'simple-pendulum', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { N, t, r, L, hand } = rng.pick(THREADS);
    const T = t / N;
    const [top, added, half] = threadErrors(L, r);
    return numeric({
      prompt: `A ball with a radius of ${n(r)} cm hangs on a thin thread and makes ${N} oscillations in ${n(t)} s. How long is the thread, from the support to the top of the ball, in cm?`,
      conventions: [SMALL, G_NOTE, PI_NOTE, sig3],
      hints: ['Find the period first, then L = g(T/2π)².', 'To which point of the ball does L go?'],
      working: [
        { title: 'Period', text: `$T = \\dfrac{${nt(t)}}{${N}} = ${nt(T, 4)}$ s, so $\\dfrac{T}{2\\pi} = \\dfrac{${nt(T, 4)}}{6.28} = ${nt(T / (2 * PI), 4)}$ s` },
        { title: 'Length of the pendulum', text: `$L = g\\left(\\dfrac{T}{2\\pi}\\right)^2 = ${G}\\times${nt(T / (2 * PI), 4)}^2 = ${t3(hand / 100)}\\ \\text{m} = ${t3(hand)}$ cm` },
        { title: 'Thread', text: `L goes to the centre of the ball: $${t3(hand)} - ${nt(r)} = ${t3(L - r)}$ cm` },
      ],
      explanation: 'The length of a simple pendulum is counted from the support to the centre of the bob.',
      exact: L - r,
      hand: hand - r,
      unit: 'cm',
      errors: [
        { value: top!, mistake: 'Took the thread for the whole length of the pendulum', why: 'L goes to the centre of the ball, one radius below the end of the thread.', key: true, misconceptionId: 'length-to-top' },
        { value: added!, mistake: 'Added the radius', why: 'The thread is shorter than L, because L also holds one radius of the ball.', misconceptionId: 'length-to-top' },
        { value: half!, mistake: 'Counted each way as an oscillation', why: 'One oscillation is there and back. With half the period the length would come out four times too small.', misconceptionId: 'half-for-whole' },
      ],
    });
  },
  verify: (q) => {
    const [r, N, t] = readNumbers(q.prompt);
    const g = given(q, 'g =');
    const L = (q.exact! + r!) / 100;
    return near(N! * periodOf((x) => (-g * x) / L), t!, 1e-5) && agrees(q, q.exact!);
  },
};

const RIDES = [
  { text: 'speeds up on its way upwards', up: 1 },
  { text: 'slows down on its way downwards', up: 1 },
  { text: 'speeds up on its way downwards', up: -1 },
  { text: 'slows down on its way upwards', up: -1 },
] as const;
const LIFTS: { ride: (typeof RIDES)[number]; a: number; T: number }[] = [];
const liftErrors = (T: number, a: number, up: number) => [T * Math.sqrt(G10 / (G10 - up * a)), T, (T * G10) / (G10 + up * a)];
for (const ride of RIDES)
  for (const [a, f, Ts] of ride.up > 0 ? ([[2.1, 1.1, [1.1, 1.32, 1.54, 1.65, 1.76, 1.98]], [4.4, 1.2, [1.2, 1.44, 1.5, 1.8, 2.1]]] as const) : ([[1.9, 0.9, [1.08, 1.26, 1.35, 1.62, 1.8]], [3.6, 0.8, [1.2, 1.44, 1.52, 1.76, 2]]] as const))
    for (const T of Ts) if (ok(T / f, liftErrors(T, a, ride.up))) LIFTS.push({ ride, a, T });

export const pendulumLift: Template<NumericQuestion> = {
  ...meta('pendulum-lift', 'simple-pendulum', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { ride, a, T } = rng.pick(LIFTS);
    const g = G10 + ride.up * a;
    const x = T * Math.sqrt(G10 / g);
    const [wrongWay, same, rootless] = liftErrors(T, a, ride.up);
    return numeric({
      prompt: `A simple pendulum hangs in the cage of a fast test lift. While the cage stands still, its period is ${n(T)} s. What is the period, in seconds, while the cage ${ride.text}, with an acceleration of ${n(a)} m/s² in size?`,
      conventions: [SMALL, G10_NOTE, sig3],
      hints: ['In which direction does the acceleration of the cage point?', ride.up > 0 ? 'With an upward acceleration everything in the cage is heavier: g + a.' : 'With a downward acceleration everything in the cage is lighter: g − a.'],
      working: [
        { title: 'Direction', text: `The acceleration points ${ride.up > 0 ? 'upwards' : 'downwards'}, so in the cage $g' = ${G10} ${ride.up > 0 ? '+' : '-'} ${nt(a)} = ${nt(g)}\\ \\text{m/s}^2$ stands for g.` },
        { title: 'Period', text: `$T' = T\\sqrt{\\dfrac{g}{g'}} = ${nt(T)}\\times\\sqrt{\\dfrac{${G10}}{${nt(g)}}} = \\dfrac{${nt(T)}}{${nt(Math.sqrt(g / G10))}} = ${t3(x)}$ s` },
      ],
      explanation: 'What counts is the direction of the acceleration, not that of the motion. At a steady speed the period is the usual one.',
      exact: x,
      unit: 's',
      errors: [
        { value: wrongWay!, mistake: 'Turned the direction of the acceleration round', why: `The cage ${ride.text}, so its acceleration points ${ride.up > 0 ? 'upwards and the bob seems heavier' : 'downwards and the bob seems lighter'}.`, key: true, misconceptionId: 'lift-sign' },
        { value: same!, mistake: 'Let the lift have no effect', why: 'Only a lift with a steady speed leaves the period as it is. This one is accelerated.', misconceptionId: 'lift-sign' },
        { value: rootless!, mistake: 'Forgot the square root', why: 'T goes with 1/√g, not with 1/g.', misconceptionId: 'root-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const T = readNumbers(q.prompt)[0]!;
    const a = readNumbers(q.prompt)[1]!;
    const g = given(q, 'g =');
    const up = /speeds up on its way upwards|slows down on its way downwards/.test(q.prompt) ? 1 : -1;
    // Length of the pendulum from the period at rest, then a swing under the changed weight.
    const L = g * (T / TWO_PI) ** 2;
    return agrees(q, periodOf((x) => (-(g + up * a) * x) / L), 1e-5);
  },
};

const FOUR_PI2 = 39.5;
const PLANETS: { s: number; L: number }[] = [];
const planetErrors = (s: number) => [4 * Math.PI ** 2 * s, (2 * Math.PI ** 2) / s, 1 / s];
for (const s of [2.5, 3, 3.5, 5, 6, 7.5, 8, 10, 12.5, 16, 20]) for (const L of [0.8, 1.2, 1.6]) if (ok((4 * Math.PI ** 2) / s, planetErrors(s), FOUR_PI2 / s)) PLANETS.push({ s, L });
function planetGraph(s: number, L: number): GraphFigure {
  const top = s * L;
  const step = top > 16 ? 4 : top > 8 ? 2 : top > 4 ? 1 : 0.5;
  return {
    type: 'graph',
    xLabel: 'length L',
    yLabel: 'T²',
    xUnit: 'm',
    yUnit: 's²',
    x: [0, Number((L * 1.25).toFixed(2))],
    y: [0, Math.ceil((top * 1.1) / step) * step],
    gridStep: [L / 4, step],
    series: [{ label: '', points: [[0, 0], [L, Number(top.toFixed(3))]], style: 'solid' }],
    ariaSummary: `The square of the period against the length: a straight line from zero to the point ${n(L)} m, ${n(top)} s².`,
  };
}

export const gravityGraph: Template<NumericQuestion> = {
  ...meta('gravity-graph', 'simple-pendulum', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { s, L } = rng.pick(PLANETS);
    const g = (4 * Math.PI ** 2) / s;
    const [inverted, noFour, bare] = planetErrors(s);
    return numeric({
      prompt: `On a far planet a probe times pendulums of different lengths. The graph shows the square of the period against the length. The line goes through zero and through the point (${n(L)} m, ${n(s * L)} s²). How large is the acceleration of free fall on this planet, in m/s²?`,
      conventions: [SMALL, `Take 4π² = ${FOUR_PI2}.`, sig3],
      figure: planetGraph(s, L),
      hints: ['Square T = 2π√(L/g). What stands in front of L?', 'The slope of the line is 4π²/g.'],
      working: [
        { title: 'Slope', text: `$\\dfrac{${nt(s * L)}}{${nt(L)}} = ${nt(s)}\\ \\text{s}^2/\\text{m}$` },
        { title: 'Free fall', text: `$T^2 = \\dfrac{4\\pi^2}{g}\\,L$, so $g = \\dfrac{4\\pi^2}{\\text{slope}} = \\dfrac{${FOUR_PI2}}{${nt(s)}} = ${t3(g)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'T² against L is a straight line, T against L is not. This is why the square is plotted.',
      exact: g,
      hand: FOUR_PI2 / s,
      unit: 'm/s²',
      errors: [
        { value: bare!, mistake: 'Left out 4π²', why: 'The slope is 4π²/g and not 1/g.', key: true, misconceptionId: 'slope-misread' },
        { value: noFour!, mistake: 'Squared only the π of 2π', why: '(2π)² is 4π², not π².', misconceptionId: 'slope-misread' },
        { value: inverted!, mistake: 'Multiplied by the slope', why: 'Where g is small a pendulum is slow, so the line is steep. A steep line means a small g.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    if (q.figure?.type !== 'graph') return false;
    const [L, T2] = q.figure.series[0]!.points[1]!;
    return near(periodOf((x) => (-q.exact! * x) / L) ** 2, T2, 1e-4) && agrees(q, q.exact!);
  },
};

const DAY = 86400;
const CLOCKS = [
  { story: (p: string) => `In the hot season the pendulum of a clock becomes ${p}% longer.`, ask: 'loses', sign: 1, why: 'T goes with √L' },
  { story: (p: string) => `In a cold winter the pendulum of a clock becomes ${p}% shorter.`, ask: 'gains', sign: -1, why: 'T goes with √L' },
  { story: (p: string) => `A pendulum clock is taken to a hill station, where g is ${p}% smaller.`, ask: 'loses', sign: 1, why: 'T goes with 1/√g' },
] as const;
const clockErrors = (p: number) => [(DAY * p) / 100, (DAY * 2 * p) / 100, (3600 * p) / 200];
// A metal rod changes by no more than about 0.06% between the seasons, and g by no more than that up to a hill station.
const RATES = [0.02, 0.025, 0.03, 0.035, 0.04, 0.045, 0.05, 0.055, 0.06].filter((p) => ok((DAY * p) / 200, clockErrors(p)));

export const clockError: Template<NumericQuestion> = {
  ...meta('clock-error', 'simple-pendulum', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const p = rng.pick(RATES);
    const c = rng.pick(CLOCKS);
    const x = (DAY * p) / 200;
    const [whole, twice, hour] = clockErrors(p);
    return numeric({
      prompt: `${c.story(n(p))} Before this the clock was right. How many seconds does it ${c.ask === 'loses' ? 'lose' : 'gain'} in one day?`,
      conventions: ['The changes are small, so a root changes by half as many per cent as the number under it.', `One day has ${DAY} s.`, sig3],
      hints: [`${c.why}. By how many per cent does T change?`, 'The clock counts oscillations. If each takes a little longer, it counts fewer.'],
      working: [
        { title: 'Period', text: `${c.why}, so T changes by $\\tfrac{1}{2}\\times${nt(p)}\\% = ${nt(p / 2, 4)}\\%$` },
        { title: 'One day', text: `$${DAY}\\times\\dfrac{${nt(p / 2, 4)}}{100} = ${t3(x)}$ s` },
      ],
      explanation: `The clock ${c.ask} time because its pendulum swings more ${c.sign > 0 ? 'slowly' : 'quickly'} than it should.`,
      exact: x,
      unit: 's',
      errors: [
        { value: whole!, mistake: 'Let the period change by the full percentage', why: 'The root halves a small percentage: 1% more under the root is ½% more in T.', key: true, misconceptionId: 'half-lost' },
        { value: twice!, mistake: 'Doubled the percentage', why: 'A square would double it. Here there is a root.', misconceptionId: 'half-lost' },
        { value: hour!, mistake: 'Gave the error of one hour', why: `The question asks for a whole day, ${DAY} s.`, misconceptionId: 'half-for-whole' },
      ],
    });
  },
  verify: (q) => {
    const p = readNumbers(q.prompt)[0]! / 100;
    // Count the oscillations in a day without the approximation; the small terms that it drops are below 0.2%.
    const factor = q.prompt.includes('longer') ? 1 + p : q.prompt.includes('shorter') ? 1 - p : 1 / (1 - p);
    const shown = DAY * (1 / Math.sqrt(factor));
    return agrees(q, Math.abs(DAY - shown), 3e-3);
  },
};

// ---------------------------------------------------------------- damped-forced

type Fading = 'amplitude' | 'energy';
const FADES: { A: number; r: number; t: number; k: number; ask: Fading }[] = [];
const fadeErrors = (A: number, r: number, k: number, ask: Fading) => (ask === 'amplitude' ? [A * (1 - k * (1 - r)), A * r ** (2 * k), (A * r) / k] : [100 * r ** k, 100 * (1 - k * (1 - r * r)), 100 * r * r]);
for (const [A, A1] of [[10, 9], [10, 8], [10, 7], [12, 9], [15, 12], [6, 5.4], [5, 4.5], [20, 14]] as const)
  for (const t of [5, 8, 12])
    for (const k of [2, 3])
      for (const ask of ['amplitude', 'energy'] as const) {
        const r = A1 / A;
        const x = ask === 'amplitude' ? A * r ** k : 100 * r ** (2 * k);
        const wrong = fadeErrors(A, r, k, ask);
        if (wrong.every((e) => e > 0) && ok(x, wrong)) FADES.push({ A, r, t, k, ask });
      }

export const dampedFall: Template<NumericQuestion> = {
  ...meta('damped-fall', 'damped-forced', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { A, r, t, k, ask } = rng.pick(FADES);
    const amp = ask === 'amplitude';
    const x = amp ? A * r ** k : 100 * r ** (2 * k);
    const [e1, e2, e3] = fadeErrors(A, r, k, ask);
    return numeric({
      prompt: `A block on a spring swings in a liquid that slows it with a force proportional to its speed. In the first ${t} s its amplitude falls from ${A} cm to ${n(A * r)} cm. ${amp ? `What is the amplitude ${k * t} s after the start, in cm?` : `What percentage of the energy that it had at the start is left ${k * t} s after the start?`}`,
      conventions: ['The drag is weak.', CALCULATOR_NOTE, sig3],
      hints: ['In equal times the amplitude falls by the same factor.', amp ? `How many times ${t} s are ${k * t} s?` : 'The energy goes with the square of the amplitude.'],
      working: [
        { title: 'Factor', text: `In each ${t} s the amplitude is multiplied by $\\dfrac{${nt(A * r)}}{${A}} = ${nt(r)}$.` },
        amp
          ? { title: 'Amplitude', text: `$${A}\\times${nt(r)}^${k} = ${t3(x)}$ cm` }
          : { title: 'Energy', text: `The amplitude is multiplied by $${nt(r)}^${k}$, the energy by the square of this: $\\left(${nt(r)}^${k}\\right)^2 = ${nt(r ** (2 * k), 4)}$, which is $${t3(x)}\\%$` },
      ],
      explanation: 'A equals A₀e^(−bt/2m): equal steps in time are equal factors, never equal lengths.',
      exact: x,
      unit: amp ? 'cm' : '%',
      errors: amp
        ? [
            { value: e1!, mistake: 'Took off the same length each time', why: 'The smaller the swing, the smaller the drag. So the loss becomes smaller too.', key: true, misconceptionId: 'linear-decay' },
            { value: e2!, mistake: 'Used the factor of the energy', why: 'The energy falls with the square of this factor, the amplitude with the factor itself.', misconceptionId: 'energy-as-amplitude' },
            { value: e3!, mistake: 'Divided by the number of time steps', why: 'In every step the amplitude is multiplied by the same factor once more.', misconceptionId: 'linear-decay' },
          ]
        : [
            { value: e1!, mistake: 'Gave the share of the amplitude', why: 'The energy ½kA² goes with the square of the amplitude.', key: true, misconceptionId: 'energy-as-amplitude' },
            { value: e2!, mistake: 'Took off the same amount of energy each time', why: 'In equal times the energy falls by the same factor, not by the same amount.', misconceptionId: 'linear-decay' },
            { value: e3!, mistake: 'Counted the first time step only', why: `${k * t} s are ${k} such steps.`, misconceptionId: 'linear-decay' },
          ],
    });
  },
  verify: (q) => {
    const [t1, A0, A1, t2] = readNumbers(q.prompt);
    // Let the amplitude shrink in very many small steps, at a rate fitted to the first time.
    const steps = 2000;
    const rate = Math.expm1(Math.log(A1! / A0!) / steps);
    let A = A0!;
    for (let i = 0; i < Math.round((steps * t2!) / t1!); i++) A += rate * A;
    return agrees(q, q.unit === 'cm' ? A : 100 * (A / A0!) ** 2, 1e-6);
  },
};

const DRIVEN: { m: number; w0: number; w: number; b: number; F: number; h: number }[] = [];
const drivenErrors = (m: number, w0: number, w: number, b: number, F: number) => {
  const [p, q] = [Math.abs(m * (w0 * w0 - w * w)), b * w];
  return (w === w0 ? [m * w0 * w0, b, b * w0 * w0] : [m * w0 * w0, p, q, p + q]).map((d) => (100 * F) / d);
};
for (const m of [0.2, 0.4, 0.8, 1.2, 1.5])
  for (const w0 of [5, 8, 10, 12])
    for (const w of [4, 5, 6, 8, 9, 10, 11, 12, 13])
      for (const b of [0.3, 0.6, 0.8, 1.2, 1.5, 2, 2.4])
        for (const F of [0.3, 0.6, 1.2]) {
          const [p, q] = [m * (w0 * w0 - w * w), b * w];
          const h = Math.hypot(p, q);
          const damped = b * b < m * m * w0 * w0; // weak enough for a clear peak
          if (damped && (w === w0 || (tidy(h, 2) && Math.abs(p) > 0.3 * q && q > 0.3 * Math.abs(p))) && (100 * F) / h >= 1 && (100 * F) / h <= 12 && ok((100 * F) / h, drivenErrors(m, w0, w, b, F))) DRIVEN.push({ m, w0, w, b, F, h });
        }
/** Equal numbers of cases at the natural frequency and beside it. */
const AT = DRIVEN.filter((d) => d.w === d.w0);
const BESIDE = DRIVEN.filter((d) => d.w !== d.w0);

export const drivenAmplitude: Template<NumericQuestion> = {
  ...meta('driven-amplitude', 'damped-forced', 'complex', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { m, w0, w, b, F, h } = rng.pick(rng.bool() ? AT : BESIDE);
    const k = m * w0 * w0;
    const x = (100 * F) / h;
    const at = w === w0;
    const e = drivenErrors(m, w0, w, b, F);
    const p = m * (w0 * w0 - w * w);
    return numeric({
      prompt: `A block of ${n(m)} kg on a spring of ${n(k)} N/m feels a drag of ${n(b)} N for each m/s of its speed. A force that varies as cos ωt, with a greatest value of ${n(F)} N and ω = ${w} rad/s, drives it for a long time. With what amplitude does the block swing in the end, in cm?`,
      conventions: ['With ω₀ = √(k/m) and the drag −bv, the steady amplitude is F₀/√(m²(ω₀² − ω²)² + b²ω²).', CALCULATOR_NOTE, sig3],
      hints: ['Find ω₀ first and compare it with ω.', at ? 'Which part under the root is zero here?' : 'Work out the two parts under the root one after the other.'],
      working: [
        { title: 'Natural frequency', text: `$\\omega_0 = \\sqrt{\\dfrac{${nt(k)}}{${nt(m)}}} = ${w0}$ rad/s${at ? ', the same as ω' : ''}` },
        at
          ? { title: 'Amplitude', text: `$\\dfrac{F_0}{b\\omega_0} = \\dfrac{${nt(F)}}{${nt(b)}\\times${w0}} = ${nt(F / h, 5)}\\ \\text{m} = ${t3(x)}$ cm` }
          : { title: 'Two parts', text: `$m(\\omega_0^2 - \\omega^2) = ${nt(p)}$ N/m and $b\\omega = ${nt(b * w)}$ N/m; the root of the sum of their squares is $${nt(h)}$ N/m` },
        ...(at ? [] : [{ title: 'Amplitude', text: `$\\dfrac{${nt(F)}}{${nt(h)}} = ${nt(F / h, 5)}\\ \\text{m} = ${t3(x)}$ cm` }]),
      ],
      explanation: at ? 'At the natural frequency spring and inertia cancel, and only the drag limits the swing.' : 'Away from the natural frequency the force has to work against spring and inertia as well, not only against the drag.',
      exact: x,
      unit: 'cm',
      errors: at
        ? [
            { value: e[0]!, mistake: 'Gave the stretch under a steady force', why: 'F₀/k holds for a force that does not vary. This one varies with the natural frequency.', key: true, misconceptionId: 'steady-stretch' },
            { value: e[1]!, mistake: 'Left out ω₀ beside b', why: 'The drag is b times the speed, and the greatest speed is ω₀ times the amplitude.', misconceptionId: 'drag-left-out' },
            { value: e[2]!, mistake: 'Took the acceleration for the speed in the drag', why: 'The drag goes with the speed ω₀A, not with ω₀²A.', misconceptionId: 'drag-left-out' },
          ]
        : [
            { value: e[0]!, mistake: 'Gave the stretch under a steady force', why: 'F₀/k holds for a force that does not vary. This one varies in time.', key: true, misconceptionId: 'steady-stretch' },
            { value: e[1]!, mistake: 'Left out the drag', why: 'At this frequency the part bω is not small beside the other one.', misconceptionId: 'drag-left-out' },
            { value: e[2]!, mistake: 'Counted the drag only', why: 'This would be right at the natural frequency. Here ω is another one.', misconceptionId: 'drag-left-out' },
            { value: e[3]!, mistake: 'Added the two parts', why: 'They are a quarter of an oscillation apart, so their squares add.', misconceptionId: 'drag-left-out' },
          ],
    });
  },
  verify: (q) => {
    const [m, k, b, , F, w] = readNumbers(q.prompt.replace('m/s of', 'm/s 1 of'));
    // The steady swing x = p cos ωt + s sin ωt must satisfy the equation of motion at every moment: two equations for p and s.
    const [d, e] = [k! - m! * w! * w!, b! * w!];
    const s = (F! * e) / (d * d + e * e);
    const p = Math.abs(e) > 1e-12 ? (F! - e * s) / (d || Infinity) : F! / d;
    const amplitude = Math.hypot(p, s);
    const x = (t: number) => p * Math.cos(w! * t) + s * Math.sin(w! * t);
    const v = (t: number) => w! * (-p * Math.sin(w! * t) + s * Math.cos(w! * t));
    const right = [0, 0.1, 0.27].every((t) => Math.abs(-m! * w! * w! * x(t) + b! * v(t) + k! * x(t) - F! * Math.cos(w! * t)) < 1e-9);
    return right && agrees(q, 100 * amplitude, 1e-9);
  },
};

// ---------------------------------------------------------------- angular-shm

const PLATES: { I: number; a: number; b: number; T1: number; T2: number }[] = [];
const plateErrors = (I: number, a: number, b: number) => [(I * (b - a)) / a, (I * b * b) / (a * a), (I * a * a) / (b * b - a * a)];
for (const [a, b] of [[2, 3], [4, 5], [3, 4], [5, 6], [5, 7], [4, 7], [3, 5]] as const)
  for (const I of [2, 2.4, 3.6, 4.5, 6, 7.5])
    for (const u of [0.3, 0.4]) if (ok((I * (b * b - a * a)) / (a * a), plateErrors(I, a, b))) PLATES.push({ I, a, b, T1: Number((a * u).toFixed(2)), T2: Number((b * u).toFixed(2)) });

export const torsionAdded: Template<NumericQuestion> = {
  ...meta('torsion-added', 'angular-shm', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { I, a, b, T1, T2 } = rng.pick(PLATES);
    const x = (I * (b * b - a * a)) / (a * a);
    const [linear, total, inverted] = plateErrors(I, a, b);
    return numeric({
      prompt: `A round plate hangs level from a wire at its centre and turns to and fro with a period of ${n(T1)} s. Its moment of inertia about the wire is ${n(I)} g m². A gear wheel is laid on it, centred on the wire, and the period becomes ${n(T2)} s. What is the moment of inertia of the gear wheel about the wire, in g m²?`,
      conventions: ['The torque of the wire is proportional to the twist. 1 g m² = 10⁻³ kg m².', sig3],
      hints: ['T = 2π√(I/κ), and κ belongs to the wire.', 'Moments of inertia about the same axis add.'],
      working: [
        { title: 'Squares of the periods', text: `$\\dfrac{I_1 + I_2}{I_1} = \\left(\\dfrac{${nt(T2)}}{${nt(T1)}}\\right)^2 = \\dfrac{${b * b}}{${a * a}}$` },
        { title: 'Solve', text: `$I_2 = I_1\\left(\\dfrac{${b * b}}{${a * a}} - 1\\right) = ${nt(I)}\\times\\dfrac{${b * b - a * a}}{${a * a}} = ${t3(x)}\\ \\text{g m}^2$` },
      ],
      explanation: 'This is how the moment of inertia of a body with an awkward shape is measured. The stiffness of the wire need not be known.',
      exact: x,
      unit: 'g m²',
      errors: [
        { value: linear!, mistake: 'Took the period as proportional to the moment of inertia', why: 'T goes with the root of I, so the squares of the periods must be compared.', key: true, misconceptionId: 'root-forgotten' },
        { value: total!, mistake: 'Gave the moment of inertia of both bodies', why: 'The plate is still there. Take off its own share.', misconceptionId: 'total-for-part' },
        { value: inverted!, mistake: 'Turned the last quotient upside down', why: 'The more the period grows, the larger the added moment of inertia must be.', misconceptionId: 'total-for-part' },
      ],
    });
  },
  verify: (q) => {
    const [T1, I, T2] = readNumbers(q.prompt.replace(/ g m²/g, ' gram'));
    // The wire from the first period, then the period with both bodies by stepping the turning motion.
    const kappa = (I! * TWO_PI ** 2) / (T1! * T1!);
    return near(periodOf((x) => (-kappa * x) / (I! + q.exact!)), T2!, 1e-5) && agrees(q, q.exact!);
  },
};

/** Length of the simple pendulum with the same period, as a part of the size, and the parts that the mistakes give. */
const BODIES = {
  ring: { story: (s: string) => `A thin ring with a radius of ${s} cm hangs over a nail and swings in its own plane.`, equal: [2, 1], wrong: [1, 1], point: null, size: null, I: 'I = mR^2 + mR^2 = 2mR^2', d: 'd = R', sizes: [20, 25, 30, 35, 40, 45, 50, 60] },
  disc: { story: (s: string) => `An even round disc with a radius of ${s} cm swings in its own plane about a nail through a point at its edge.`, equal: [3, 2], wrong: [1, 2], point: [1, 1], size: [2, 1], I: 'I = \\tfrac{1}{2}mR^2 + mR^2 = \\tfrac{3}{2}mR^2', d: 'd = R', sizes: [15, 25, 30, 40, 45, 50, 60] },
  rod: { story: (s: string) => `A thin even rod ${s} cm long swings about a pin that goes through it at a quarter of its length from the upper end.`, equal: [7, 12], wrong: [1, 3], point: [1, 4], size: [3, 4], I: 'I = \\tfrac{1}{12}mL^2 + m\\left(\\tfrac{L}{4}\\right)^2 = \\tfrac{7}{48}mL^2', d: 'd = \\tfrac{L}{4}', sizes: [80, 90, 120, 140, 180, 200, 240] },
} as const;
type Body = keyof typeof BODIES;
const swingT = (part: readonly [number, number], cm: number) => TWO_PI * Math.sqrt((part[0] * cm) / part[1] / 100 / G);
const bodyErrors = (body: Body, cm: number) => {
  const { equal, wrong, point, size } = BODIES[body];
  return [swingT(wrong, cm), swingT(equal, cm) / TWO_PI, ...(point ? [swingT(point, cm)] : []), ...(size ? [swingT(size, cm)] : [])];
};
const HANGING: { body: Body; cm: number }[] = [];
for (const body of ['ring', 'disc', 'rod'] as const) for (const cm of BODIES[body].sizes) if (ok(swingT(BODIES[body].equal, cm), bodyErrors(body, cm), (swingT(BODIES[body].equal, cm) * PI) / Math.PI)) HANGING.push({ body, cm });

export const swingingBody: Template<NumericQuestion> = {
  ...meta('swinging-body', 'angular-shm', 'complex', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { body, cm } = rng.pick(HANGING);
    const { story, equal, point, size, I, d } = BODIES[body];
    const T = swingT(equal, cm);
    const Leq = (equal[0] * cm) / equal[1] / 100;
    const e = bodyErrors(body, cm);
    const letter = body === 'rod' ? 'L' : 'R';
    return numeric({
      prompt: `${story(String(cm))} What is the period of small swings, in seconds?`,
      conventions: ['There is no friction at the axis.', G_NOTE, PI_NOTE, CALCULATOR_NOTE, sig3],
      hints: ['T = 2π√(I/(mgd)), with d from the axis to the centre of mass.', 'I is taken about the axis of turning. The parallel-axes theorem gives it.'],
      working: [
        { title: 'Moment of inertia about the axis', text: `$${I}$, and $${d}$` },
        { title: 'Period', text: `$T = 2\\pi\\sqrt{\\dfrac{I}{mgd}} = 2\\pi\\sqrt{\\dfrac{${equal[1] === 1 ? equal[0] : `${equal[0]}`}${letter}}{${equal[1] === 1 ? '' : equal[1]}g}} = 6.28\\times\\sqrt{\\dfrac{${nt(Leq, 4)}}{${G}}} = ${t3(T)}$ s` },
      ],
      explanation: `The body swings like a simple pendulum with a length of ${n(Leq * 100, 1)} cm. Its mass cancels.`,
      exact: T,
      hand: (T * PI) / Math.PI,
      unit: 's',
      errors: [
        { value: e[0]!, mistake: 'Took the moment of inertia about the centre of mass', why: 'The body turns about the axis at the nail or pin, so md² has to be added.', key: true, misconceptionId: 'wrong-axis' },
        { value: e[1]!, mistake: 'Left out 2π', why: '√(I/(mgd)) is the time in which the phase grows by one radian, not by a whole turn.', misconceptionId: 'two-pi-lost' },
        ...(point ? [{ value: e[2]!, mistake: 'Put the whole mass into the centre of mass', why: 'The body also turns about its own centre while it swings, and this makes it slower than a small bob.', misconceptionId: 'body-as-point' }] : []),
        ...(size ? [{ value: e[3]!, mistake: 'Took the distance from the axis to the lowest point for the length of a simple pendulum', why: 'Only a small part of the mass is that far down. Most of it is closer to the axis.', misconceptionId: 'body-as-point' }] : []),
      ],
    });
  },
  verify: (q) => {
    const s = readNumbers(q.prompt)[0]! / 100;
    const g = given(q, 'g =');
    // The body as many equal bits: distance r² from the axis and depth y below it.
    const bits: [number, number][] = [];
    if (q.prompt.includes('ring')) for (let i = 0; i < 360; i++) bits.push([2 * s * s * (1 + Math.cos((i * Math.PI) / 180)), s * (1 + Math.cos((i * Math.PI) / 180))]);
    else if (q.prompt.includes('rod')) for (let i = 0; i < 1000; i++) bits.push([(((i + 0.5) / 1000 - 0.25) * s) ** 2, ((i + 0.5) / 1000 - 0.25) * s]);
    else for (let j = 0; j < 100; j++) { const r = s * Math.sqrt((j + 0.5) / 100); for (let i = 0; i < 60; i++) { const c = Math.cos((i * Math.PI) / 30); bits.push([s * s + r * r + 2 * s * r * c, s + r * c]); } }
    const [I, md] = bits.reduce(([a, b], [r2, y]) => [a + r2, b + y] as [number, number], [0, 0] as [number, number]);
    return agrees(q, periodOf((x) => (-g * md * x) / I), 1e-4);
  },
};

export const swingTemplates: Template[] = [pendulumChange, pendulumLength, pendulumLift, gravityGraph, clockError, dampedFall, drivenAmplitude, torsionAdded, swingingBody];
