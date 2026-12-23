import type { GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, chosen, handOk, lead, mcq, meta, n, near, NO_ADVANCED, nt, numeric, ok, PI, PI_NOTE, piTex, piText, readNumbers, readPi, sig3, t3, tidy, timeTo } from './kit';

/**
 * Periodic motion, the equation of SHM, phase, the circle behind it, and velocity and acceleration (reprint 13.2 to 13.5).
 * JEE Advanced names SHM but not periodic motion in general, so the three items on periodic motion leave its tag out. Phases
 * are in radians and written with a cosine, unless a question says otherwise.
 */

// ---------------------------------------------------------------- periodic-motion

const REPEATS = [
  { what: 'The needle of a sewing machine goes down and up again', it: 'the needle', cases: [[900, 1.5], [1500, 2], [2100, 2.5], [1350, 1.5], [1440, 4], [1080, 1.2]] },
  { what: 'A garden swing goes forward and back', it: 'the swing', cases: [[45, 2.5], [54, 2.4], [72, 3], [48, 2], [63, 3.5], [36, 1.6]] },
  { what: 'The wiper of a bus goes across the window and back', it: 'the wiper', cases: [[84, 1.5], [96, 2], [70, 2], [150, 2.5], [126, 3], [63, 1.5]] },
  { what: 'The piston of a pump goes out and in', it: 'the piston', cases: [[600, 2.5], [480, 1.6], [540, 3], [810, 4.5], [660, 2], [330, 2.2]] },
] as const;
type Ask = 'period' | 'frequency';
const COUNTS: { r: (typeof REPEATS)[number]; N: number; m: number; ask: Ask }[] = [];
const countErrors = (N: number, m: number, ask: Ask) => (ask === 'period' ? [N / (60 * m), m / N, (30 * m) / N] : [(60 * m) / N, N / m, N / (30 * m)]);
for (const r of REPEATS)
  for (const [N, m] of r.cases)
    for (const ask of ['period', 'frequency'] as const) if (ok(ask === 'period' ? (60 * m) / N : N / (60 * m), countErrors(N, m, ask))) COUNTS.push({ r, N, m, ask });

export const periodCount: Template<NumericQuestion> = {
  ...meta('period-count', 'periodic-motion', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { r, N, m, ask } = rng.pick(COUNTS);
    const t = 60 * m;
    const x = ask === 'period' ? t / N : N / t;
    const [other, minutes, half] = countErrors(N, m, ask);
    return numeric({
      prompt: `${r.what} ${N} times in ${n(m)} minutes. ${ask === 'period' ? `What is the period of ${r.it}, in seconds?` : `What is the frequency of ${r.it}, in hertz?`}`,
      conventions: [sig3],
      hints: ['One oscillation is there and back.', ask === 'period' ? 'The period is the time of one oscillation.' : 'The frequency is the number of oscillations in one second.'],
      working: [
        { title: 'Seconds', text: `$${nt(m)}\\times60 = ${nt(t)}$ s` },
        { title: ask === 'period' ? 'Period' : 'Frequency', text: ask === 'period' ? `$T = \\dfrac{${nt(t)}}{${N}} = ${t3(x)}$ s` : `$f = \\dfrac{${N}}{${nt(t)}} = ${t3(x)}$ Hz` },
      ],
      explanation: 'Period and frequency say the same thing in two ways: f = 1/T.',
      exact: x,
      unit: ask === 'period' ? 's' : 'Hz',
      errors: [
        { value: other!, mistake: ask === 'period' ? 'Gave the frequency' : 'Gave the period', why: ask === 'period' ? 'The period is a time: seconds for one oscillation, not oscillations in one second.' : 'The frequency is a number for each second: oscillations divided by seconds.', key: true, misconceptionId: 'period-frequency-mixed' },
        { value: minutes!, mistake: 'Left the time in minutes', why: `${n(m)} minutes are ${n(t)} seconds.`, misconceptionId: 'minutes-left' },
        { value: half!, mistake: 'Counted the way there and the way back as two oscillations', why: 'One oscillation is the whole way, there and back.', misconceptionId: 'half-for-whole' },
      ],
    });
  },
  verify: (q) => {
    const [N, m] = readNumbers(q.prompt);
    // Follow the events: after N periods the clock must show the given minutes.
    const T = q.unit === 's' ? q.exact! : 1 / q.exact!;
    return near((N! * T) / 60, m!, 1e-9) && agrees(q, q.exact!);
  },
};

const PAIRS = [[4, 6], [6, 9], [8, 12], [10, 15], [3, 5], [6, 10], [4, 10], [12, 20], [9, 15], [8, 10], [12, 18], [10, 25], [15, 25], [20, 30], [18, 30], [14, 21], [6, 14], [10, 14], [9, 24]] as const;
const hcf = (a: number, b: number): number => (b === 0 ? a : hcf(b, a % b));
const repeatErrors = (p: number, q: number) => [2 / Math.max(p, q), 2 / Math.min(p, q), 2 / p + 2 / q];
const REPEAT_TIMES = PAIRS.flatMap(([a, b]) => [[a, b], [b, a]] as [number, number][]).filter(([p, q]) => ok(2 / hcf(p, q), repeatErrors(p, q)));

export const repeatTime: Template<NumericQuestion> = {
  ...meta('repeat-time', 'periodic-motion', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const [p, q] = rng.pick(REPEAT_TIMES);
    const [a, b] = [rng.int(2, 6), rng.int(7, 9)];
    const T = 2 / hcf(p, q);
    const [fast, slow, sum] = repeatErrors(p, q);
    const [kp, kq] = [p / hcf(p, q), q / hcf(p, q)];
    return numeric({
      prompt: `The displacement of a body is x = ${a} sin(${p}πt) + ${b} cos(${q}πt), with x in cm and t in s. After what shortest time does the whole motion repeat itself?`,
      conventions: ['The angles are in radians.', 'Give the answer in seconds to 3 significant figures.'],
      hints: ['Find the period of each part from 2π divided by the factor of t.', 'The whole motion repeats when a whole number of periods of both parts is over.'],
      working: [
        { title: 'Period of each part', text: `$T_1 = \\dfrac{2\\pi}{${p}\\pi} = \\dfrac{2}{${p}}$ s, $\\ T_2 = \\dfrac{2\\pi}{${q}\\pi} = \\dfrac{2}{${q}}$ s` },
        { title: 'First common time', text: `$${kp}\\,T_1 = ${kq}\\,T_2 = \\dfrac{2}{${hcf(p, q)}} = ${t3(T)}$ s, and no shorter time holds a whole number of both.` },
      ],
      explanation: 'The sum is periodic, but it is not simple harmonic: the two parts have different frequencies.',
      exact: T,
      unit: 's',
      errors: [
        { value: fast!, mistake: 'Took the period of the faster part', why: 'After this time the slower part has not yet finished an oscillation.', key: true, misconceptionId: 'sum-period' },
        { value: slow!, mistake: 'Took the period of the slower part', why: 'After this time the faster part is not back at its start: it has done no whole number of oscillations.', misconceptionId: 'sum-period' },
        { value: sum!, mistake: 'Added the two periods', why: 'Both parts run at the same time, not one after the other.', misconceptionId: 'sum-period' },
      ],
    });
  },
  verify: (q) => {
    const m = /x = (\d+) sin\((\d+)πt\) \+ (\d+) cos\((\d+)πt\)/.exec(q.prompt);
    if (!m) return false;
    const [a, p, b, r] = m.slice(1).map(Number) as [number, number, number, number];
    const x = (t: number) => a * Math.sin(p * Math.PI * t) + b * Math.cos(r * Math.PI * t);
    // Try whole numbers of periods of the first part until the displacement repeats at five moments.
    for (let k = 1; k <= 40; k++) {
      const T = (2 * k) / p;
      if ([0.013, 0.11, 0.27, 0.41, 0.77].every((t) => Math.abs(x(t + T) - x(t)) < 1e-9)) return agrees(q, T, 1e-9);
    }
    return false;
  },
};

/** One and a half to two and a half oscillations of A cos(2πt/T) or A sin(2πt/T). */
function waveGraph(A: number, T: number, sine: boolean, end: number): GraphFigure {
  const points = Array.from({ length: 65 }, (_, i): [number, number] => {
    const t = (end * i) / 64; // a point stands on every zero and every crest
    return [Number(t.toFixed(4)), Number((A * (sine ? Math.sin((2 * Math.PI * t) / T) : Math.cos((2 * Math.PI * t) / T))).toFixed(3))];
  });
  return {
    type: 'graph',
    xLabel: 'time t',
    yLabel: 'displacement x',
    xUnit: 's',
    yUnit: 'cm',
    x: [0, end],
    y: [-A - 1, A + 1],
    gridStep: [Number((T / 4).toFixed(3)), 1],
    series: [{ label: '', points, style: 'solid' }],
    ariaSummary: `Displacement against time: a ${sine ? 'sine' : 'cosine'} curve between ${A} cm and −${A} cm. It crosses zero at ${[0, 1, 2].map((k) => `${n((sine ? k + 1 : k + 0.5) * (T / 2))} s`).join(', ')}.`,
  };
}
type GraphAsk = 'period' | 'frequency' | 'amplitude';
const GRAPHS: { A: number; T: number; sine: boolean; ask: GraphAsk }[] = [];
for (const [A, T] of [[2, 0.4], [3, 0.8], [5, 1.2], [4, 1.6], [6, 2], [3, 2.4], [5, 4], [2, 6]] as const) for (const sine of [true, false]) for (const ask of ['period', 'frequency', 'amplitude'] as const) GRAPHS.push({ A, T, sine, ask });

export const graphRead: Template<McqQuestion> = {
  ...meta('graph-read', 'periodic-motion', 'easy', NO_ADVANCED),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { A, T, sine, ask } = rng.pick(GRAPHS);
    const f = (x: number) => `${n(x)} Hz`;
    const s = (x: number) => `${n(x)} s`;
    const cm = (x: number) => `${n(x)} cm`;
    const set = {
      period: {
        q: 'What is its period?',
        correct: s(T),
        errors: [
          { value: s(T / 2), mistake: 'Took the time between two neighbouring zeros', why: 'Between two neighbouring zeros the body does only half an oscillation.', key: true as const, misconceptionId: 'half-for-whole' },
          { value: s(T / 4), mistake: 'Took the time between a zero and the next end of the swing', why: 'This is only a quarter of the oscillation.', misconceptionId: 'half-for-whole' },
          { value: s(2 * T), mistake: 'Took two waves for one', why: 'One crest and one trough make a whole oscillation.', misconceptionId: 'half-for-whole' },
        ],
        last: `One crest and one trough take $${nt(T)}$ s.`,
      },
      frequency: {
        q: 'What is its frequency?',
        correct: f(1 / T),
        errors: [
          { value: f(2 / T), mistake: 'Took the time between two neighbouring zeros for the period', why: 'Between two neighbouring zeros the body does only half an oscillation.', key: true as const, misconceptionId: 'half-for-whole' },
          { value: f(T), mistake: 'Gave the period', why: `The period is ${n(T)} s. The frequency is 1 divided by it.`, misconceptionId: 'period-frequency-mixed' },
          { value: f(1 / (2 * T)), mistake: 'Took two waves for one', why: 'One crest and one trough make a whole oscillation.', misconceptionId: 'half-for-whole' },
        ],
        last: `One crest and one trough take $${nt(T)}$ s, so $f = \\dfrac{1}{${nt(T)}} = ${nt(1 / T)}$ Hz.`,
      },
      amplitude: {
        q: 'What is its amplitude?',
        correct: cm(A),
        errors: [
          { value: cm(2 * A), mistake: 'Took the width from end to end', why: 'The amplitude is counted from the middle position to one end.', key: true as const, misconceptionId: 'peak-to-peak' },
          { value: cm(A / 2), mistake: 'Halved the distance once too often', why: 'The curve itself is drawn from the middle position. Its greatest height is the amplitude.', misconceptionId: 'peak-to-peak' },
          { value: cm(4 * A), mistake: 'Took the whole way of one oscillation', why: 'In one oscillation the body covers four amplitudes.', misconceptionId: 'peak-to-peak' },
        ],
        last: `The curve reaches from $-${A}$ cm to $${A}$ cm, so $A = ${A}$ cm.`,
      },
    }[ask];
    return mcq(rng, {
      prompt: `The graph shows the displacement of an oscillating body from its middle position. ${set.q}`,
      figure: waveGraph(A, T, sine, 2 * T),
      hints: [ask === 'amplitude' ? 'Measure from the middle line.' : 'A whole oscillation is one crest and one trough.'],
      working: [{ title: 'Read the graph', text: set.last }],
      explanation: 'Heights in such a graph give the amplitude, widths give the period.',
      correct: set.correct,
      errors: set.errors,
    });
  },
  verify: (q) => {
    if (q.figure?.type !== 'graph') return false;
    const pts = q.figure.series[0]!.points;
    if (q.prompt.includes('amplitude?')) return near(lead(chosen(q)), Math.max(...pts.map((p) => p[1])), 1e-3);
    // Zeros of the drawn curve: two neighbouring ones are half a period apart. A zero drawn on a point counts once.
    const zeros: number[] = [];
    pts.forEach(([t, x], i) => {
      const next = pts[i + 1];
      if (Math.abs(x) < 1e-9) zeros.push(t);
      else if (next && Math.abs(next[1]) >= 1e-9 && x * next[1] < 0) zeros.push(t + ((next[0] - t) * x) / (x - next[1]));
    });
    const T = 2 * (zeros[1]! - zeros[0]!);
    return near(lead(chosen(q)), q.prompt.includes('period?') ? T : 1 / T, 4e-3);
  },
};

// ---------------------------------------------------------------- shm-equation

const PHASES = [[1, 3], [1, 4], [-1, 6], [2, 5], [-3, 4]] as const;
const phaseText = (num: number, den: number) => `${num < 0 ? '−' : '+'} ${piText(Math.abs(num), den)}`;
const EQUATIONS: { k: number; ask: Ask }[] = [];
const equationErrors = (k: number, ask: Ask) => (ask === 'period' ? [k / 2, 1 / k, 1 / (k * PI)] : [2 / k, k, k * PI]);
for (const k of [0.4, 0.8, 1.5, 2.5, 3, 5, 6, 7, 12, 15, 16, 25, 40, 50]) for (const ask of ['period', 'frequency'] as const) if (ok(ask === 'period' ? 2 / k : k / 2, equationErrors(k, ask))) EQUATIONS.push({ k, ask });

export const equationPeriod: Template<NumericQuestion> = {
  ...meta('equation-period', 'shm-equation', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { k, ask } = rng.pick(EQUATIONS);
    const [num, den] = rng.pick(PHASES);
    const A = rng.pick([2, 3, 6, 7, 9]);
    const x = ask === 'period' ? 2 / k : k / 2;
    const [other, half, omega] = equationErrors(k, ask);
    return numeric({
      prompt: `A body moves with x = ${A} cos(${piText(k)}t ${phaseText(num, den)}), where x is in cm and t in s. What is the ${ask} of the motion, in ${ask === 'period' ? 'seconds' : 'hertz'}?`,
      conventions: ['The phase is in radians.', sig3],
      hints: ['The factor of t is the angular frequency ω.', ask === 'period' ? 'ω = 2π/T.' : 'ω = 2πf.'],
      working: [
        { title: 'Compare', text: `With $x = A\\cos(\\omega t + \\varphi)$: $\\omega = ${piTex(k)}$ rad/s.` },
        ask === 'period' ? { title: 'Period', text: `$T = \\dfrac{2\\pi}{\\omega} = \\dfrac{2}{${nt(k)}} = ${t3(x)}$ s` } : { title: 'Frequency', text: `$f = \\dfrac{\\omega}{2\\pi} = \\dfrac{${nt(k)}}{2} = ${t3(x)}$ Hz` },
      ],
      explanation: 'Neither the amplitude nor the phase at the start has a say in the period.',
      exact: x,
      unit: ask === 'period' ? 's' : 'Hz',
      errors: [
        { value: omega!, mistake: ask === 'period' ? 'Took ω for the frequency' : 'Gave ω for the frequency', why: 'ω counts radians in a second. One oscillation has 2π of them.', key: true, misconceptionId: 'omega-as-frequency' },
        { value: half!, mistake: 'Took π for a whole oscillation', why: 'The cosine repeats after 2π. After π it only changes its sign.', misconceptionId: 'half-turn-for-whole' },
        { value: other!, mistake: ask === 'period' ? 'Gave the frequency' : 'Gave the period', why: 'T = 2π/ω is a time, f = ω/2π the number of oscillations in a second.', misconceptionId: 'omega-as-frequency' },
      ],
    });
  },
  verify: (q) => {
    const m = /cos\((\S+)t/.exec(q.prompt);
    const w = readPi(m![1]!);
    // The time in which the phase grows by one full turn, found by adding up small steps of the phase.
    let turns = 0;
    for (let i = 0; i < 1000; i++) turns += (w * 0.001) / (2 * Math.PI);
    return agrees(q, q.unit === 's' ? 1 / turns : turns, 1e-9);
  },
};

/** cos and sin of the phases that the table below allows, as the question prints them. */
const TRIG_NOTE = 'cos(π/3) = 0.5, cos(π/4) = 0.707, cos(π/6) = 0.866.';
const byHand = (c: number) => Math.sign(c) * [0, 0.5, 0.707, 0.866, 1].reduce((best, v) => (Math.abs(v - Math.abs(c)) < Math.abs(best - Math.abs(c)) ? v : best), 0);
const PLACES: { A: number; w: [number, number]; f: [number, number]; t: number; th: [number, number] }[] = [];
const placeErrors = (A: number, w: [number, number], f: [number, number], t: number) => {
  const angle = ((w[0] * t) / w[1] + f[0] / f[1]) * Math.PI;
  return [A * Math.cos((angle * Math.PI) / 180), A * Math.sin(angle), A * Math.cos((w[0] * t * Math.PI) / w[1])];
};
for (const A of [3, 4, 5, 6, 8, 12])
  for (const w of [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 6]] as [number, number][])
    for (const f of [[1, 6], [1, 4], [1, 3], [-1, 6], [-1, 4], [-1, 3]] as [number, number][])
      for (const t of [1, 2, 3, 4, 5]) {
        const den = 12;
        const num = (den * w[0] * t) / w[1] + (den * f[0]) / f[1];
        const c = Math.cos((num * Math.PI) / den);
        // Phases at which the cosine is 0.5, 0.707 or 0.866 in size, and not the lab's own case (6 cm, 3 s, π/6, 1 s).
        if (![0.5, Math.SQRT1_2, Math.sqrt(3) / 2].some((v) => Math.abs(Math.abs(c) - v) < 1e-9)) continue;
        if (A === 6 && w[0] === 2 && f[0] / f[1] === 1 / 6 && t === 1) continue;
        const g = hcf(Math.round(num), den);
        if (ok(A * c, placeErrors(A, w, f, t), A * byHand(c))) PLACES.push({ A, w, f, t, th: [Math.round(num) / g, den / g] });
      }

export const placeAtTime: Template<NumericQuestion> = {
  ...meta('place-at-time', 'shm-equation', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { A, w, f, t, th } = rng.pick(PLACES);
    const angle = (th[0] * Math.PI) / th[1];
    const x = A * Math.cos(angle);
    const [degrees, sine, noPhase] = placeErrors(A, w, f, t);
    const g = hcf(w[0] * t, w[1]);
    return numeric({
      prompt: `A body oscillates with x = ${A} cos(${w[0] === 1 ? '' : w[0]}πt/${w[1]} ${phaseText(f[0], f[1])}), with x in cm and t in s. Where is it at t = ${t} s? Give x in cm, with its sign.`,
      conventions: ['The phase is in radians.', TRIG_NOTE, sig3],
      hints: ['Put in t and add the two parts of the phase.', 'In which quarter of the circle does this angle lie?'],
      working: [
        { title: 'Phase', text: `$${piTex((w[0] * t) / g, w[1] / g)} ${f[0] < 0 ? '-' : '+'} ${piTex(Math.abs(f[0]), f[1])} = ${piTex(th[0], th[1])}$` },
        { title: 'Displacement', text: `$x = ${A}\\cos\\left(${piTex(th[0], th[1])}\\right) = ${A}\\times${x < 0 ? `(${byHand(Math.cos(angle))})` : byHand(Math.cos(angle))} = ${t3(x)}$ cm` },
      ],
      explanation: x < 0 ? 'The minus sign says that the body is on the negative side of the middle.' : 'The body is on the positive side of the middle.',
      exact: x,
      hand: A * byHand(Math.cos(angle)),
      unit: 'cm',
      errors: [
        { value: degrees!, mistake: 'Read the phase in degrees', why: 'The phase is in radians: π stands for 180°, not for 3.14°.', key: true, misconceptionId: 'degrees-for-radians' },
        { value: sine!, mistake: 'Took the sine of the phase', why: 'The equation of this motion has a cosine.', misconceptionId: 'sine-for-cosine' },
        { value: noPhase!, mistake: 'Left out the phase at the start', why: `At t = 0 the phase is ${piText(f[0], f[1])}, not zero.`, misconceptionId: 'phase-left-out' },
      ],
    });
  },
  verify: (q) => {
    const m = /x = (\d+) cos\((\d*)πt\/(\d+) ([+−]) (\S+)\), .* at t = (\d+) s/.exec(q.prompt);
    if (!m) return false;
    const A = Number(m[1]);
    const w = (Number(m[2] || 1) * Math.PI) / Number(m[3]);
    const f = (m[4] === '−' ? -1 : 1) * readPi(m[5]!);
    // A point on the circle, turned in 1000 small steps; its shadow is x.
    let [x, y] = [A * Math.cos(f), A * Math.sin(f)];
    const d = (w * Number(m[6])) / 1000;
    for (let i = 0; i < 1000; i++) [x, y] = [x * Math.cos(d) - y * Math.sin(d), x * Math.sin(d) + y * Math.cos(d)];
    return agrees(q, x, 1e-9);
  },
};

const WAYS: { A: number; T: number; k: number }[] = [];
const wayErrors = (A: number, k: number) => [(k * A) / 2, 2 * k * A, k % 2 ? A : 2 * A];
for (const [A, T] of [[3, 0.8], [4, 1.2], [6, 2], [7, 1.6], [9, 2.4], [12, 4]] as const) for (const k of [3, 5, 6, 7, 9, 10, 14]) if (ok(k * A, wayErrors(A, k))) WAYS.push({ A, T, k });

export const wayCovered: Template<NumericQuestion> = {
  ...meta('way-covered', 'shm-equation', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { A, T, k } = rng.pick(WAYS);
    const t = (k * T) / 4;
    const [oneWay, doubled, place] = wayErrors(A, k);
    return numeric({
      prompt: `A block does simple harmonic motion with an amplitude of ${A} cm and a period of ${n(T)} s. At t = 0 it is at one end of its swing. How long is the whole way that it covers in the first ${n(t)} s, in cm?`,
      conventions: [sig3],
      hints: ['How far does it go in a quarter of a period?', `How many quarter periods are ${n(t)} s?`],
      working: [
        { title: 'Quarter periods', text: `$\\dfrac{T}{4} = ${nt(T / 4)}$ s, and $${nt(t)}$ s are ${k} of them.` },
        { title: 'Way', text: `From an end to the middle, and from the middle to an end, the block covers one amplitude: $${k}\\times${A} = ${t3(k * A)}$ cm` },
      ],
      explanation: 'This works only for whole quarters that start at an end or in the middle, because the speed changes within a quarter.',
      exact: k * A,
      unit: 'cm',
      errors: [
        { value: oneWay!, mistake: 'Took two amplitudes for one period', why: 'In one period the block goes there and back: four amplitudes.', key: true, misconceptionId: 'way-for-place' },
        { value: doubled!, mistake: 'Took the width of the swing for the amplitude', why: 'The amplitude is counted from the middle to one end, not from end to end.', misconceptionId: 'amplitude-misread' },
        { value: place!, mistake: 'Gave the distance from the starting place', why: 'The way adds up everything the block has run, there and back.', misconceptionId: 'way-for-place' },
      ],
    });
  },
  verify: (q) => {
    const [A, T, , t] = readNumbers(q.prompt);
    // Add up the small pieces of the way.
    let [way, x] = [0, A!];
    for (let i = 1; i <= 2000; i++) {
      const next = A! * Math.cos((2 * Math.PI * t! * i) / (2000 * T!));
      way += Math.abs(next - x);
      x = next;
    }
    return agrees(q, way, 1e-4);
  },
};

const TRIPLES = [[5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15], [20, 21, 29], [12, 16, 20], [10, 24, 26], [15, 20, 25], [6, 8, 10], [9, 40, 41], [12, 35, 37], [16, 30, 34]] as const;
const sumErrors = (a: number, b: number) => [a + b, Math.abs(a - b), Math.max(a, b)];
const SUMS = TRIPLES.flatMap(([a, b, c]) => [{ a, b, c }, { a: b, b: a, c }]).filter(({ a, b, c }) => ok(c, sumErrors(a, b)));

export const sumAmplitude: Template<NumericQuestion> = {
  ...meta('sum-amplitude', 'shm-equation', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { a, b, c } = rng.pick(SUMS);
    const w = rng.pick([3, 5, 6, 12, 20]);
    const [added, less, larger] = sumErrors(a, b);
    return numeric({
      prompt: `The displacement of a body is x = ${a} sin(${w}t) + ${b} cos(${w}t), with x in mm and t in s. This is simple harmonic motion. What is its amplitude, in mm?`,
      conventions: ['The angles are in radians.', sig3],
      hints: ['Both parts have the same ω, but one is a sine and the other one a cosine.', `Write x = A sin(${w}t + φ) and compare the factors of sin and cos.`],
      working: [
        { title: 'Compare', text: `$A\\sin(${w}t + \\varphi) = A\\cos\\varphi\\,\\sin ${w}t + A\\sin\\varphi\\,\\cos ${w}t$, so $A\\cos\\varphi = ${a}$ and $A\\sin\\varphi = ${b}$` },
        { title: 'Square and add', text: `$A = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${t3(c)}$ mm` },
      ],
      explanation: 'The two parts reach their greatest values a quarter of a period apart, so their amplitudes combine like the two sides of a right angle.',
      exact: c,
      unit: 'mm',
      errors: [
        { value: added!, mistake: 'Added the two amplitudes', why: 'Sine and cosine are never greatest at the same moment.', key: true, misconceptionId: 'amplitudes-added' },
        { value: less!, mistake: 'Took the difference of the two amplitudes', why: 'This would be right for two motions in opposite phase. Here they are a quarter of a period apart.', misconceptionId: 'amplitudes-added' },
        { value: larger!, mistake: 'Kept the larger part only', why: 'On one side of the peak of the larger part the other one adds to it, so the sum rises higher.', misconceptionId: 'amplitudes-added' },
      ],
    });
  },
  verify: (q) => {
    const [a, , b] = readNumbers(q.prompt.replace(/(\d+)t\)/g, ' $1 '));
    // The greatest displacement in a whole turn of the angle.
    let top = 0;
    for (let i = 0; i < 3600; i++) top = Math.max(top, a! * Math.sin((i * Math.PI) / 1800) + b! * Math.cos((i * Math.PI) / 1800));
    return agrees(q, top, 1e-6);
  },
};

// ---------------------------------------------------------------- phase

/** Phases at the start, in twelfths of π. The lab shows π/3 and ±π/2, and its exam card π/6: they are left out. */
const STARTS = [-8, 8, -3, 3, -9, 9, -2, 10, -10, -4].flatMap((k) => [4, 6, 8, 10].map((A) => ({ k, A })));
const wrap = (k: number) => ((((k + 11) % 24) + 24) % 24) - 11;
const twelfths = (k: number) => {
  const g = hcf(Math.abs(k), 12);
  return k === 0 ? '0' : piText(k / g, 12 / g);
};

export const phaseFromStart: Template<McqQuestion> = {
  ...meta('phase-from-start', 'phase', 'medium'),
  kind: 'mcq',
  marks: 2,
  generate(rng) {
    const { k, A } = rng.pick(STARTS);
    const c = byHand(Math.cos((k * Math.PI) / 12));
    const right = c > 0;
    const toRight = k < 0;
    return mcq(rng, {
      prompt: `A block oscillates to the left and right of the point O with an amplitude of ${A} cm. At t = 0 it is ${n(Math.abs(A * c))} cm to the ${right ? 'right' : 'left'} of O and moves to the ${toRight ? 'right' : 'left'}. Its motion is written x = A cos(ωt + φ), with x positive to the right. What is φ?`,
      conventions: ['φ is in radians, between −π and π.', TRIG_NOTE],
      hints: ['Put t = 0: x/A = cos φ. Two angles fit.', 'The velocity at t = 0 is −ωA sin φ. Which sign must sin φ have?'],
      working: [
        { title: 'Place', text: `$\\cos\\varphi = \\dfrac{x}{A} = ${n(c).replace('−', '-')}$, so $\\varphi = \\pm${twelfths(Math.abs(k)).replace(/^(\d*)π\/(\d+)$/, '\\dfrac{$1\\pi}{$2}')}$` },
        { title: 'Direction', text: `The block moves to the ${toRight ? 'right, so v is positive and sin φ negative' : 'left, so v is negative and sin φ positive'}: φ = ${twelfths(k)}.` },
      ],
      explanation: 'The place alone never fixes the phase. On the circle, two points lie above and below the same place of the diameter.',
      correct: twelfths(k),
      errors: [
        { value: twelfths(wrap(-k)), mistake: 'Did not look at the direction of motion', why: `With this phase the block would be at the same place, but it would move to the ${toRight ? 'left' : 'right'}.`, key: true, misconceptionId: 'direction-ignored' },
        { value: twelfths(wrap(k + 6)), mistake: 'Found the phase for x = A sin(ωt + φ)', why: 'The question writes the motion with a cosine. The sine of the same motion has a phase that is larger by π/2.', misconceptionId: 'sine-for-cosine' },
        { value: twelfths(wrap(12 - k)), mistake: 'Put the block on the other side of O', why: `The cosine of this angle is ${right ? 'negative' : 'positive'}, but the block starts to the ${right ? 'right' : 'left'} of O.`, misconceptionId: 'side-mixed' },
        { value: twelfths(wrap(k + 12)), mistake: 'Turned both the side and the direction round', why: 'This is the block half a period later, on the other side of O.', misconceptionId: 'side-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [A, , x0] = readNumbers(q.prompt.replace('t = 0', 't = 0 '));
    const x = q.prompt.includes('to the right of O') ? x0! : -x0!;
    const phi = readPi(chosen(q));
    // Place at t = 0, and the place a moment later, for the chosen phase and for no other option.
    const fits = (f: number) => Math.abs(A! * Math.cos(f) - x) < 0.01 && Math.cos(f + 1e-3) > Math.cos(f) === q.prompt.includes('moves to the right');
    return fits(phi) && q.options.filter((o) => fits(readPi(o.text))).length === 1;
  },
};

const LAGS: { T: number; tau: number }[] = [];
const lagErrors = (T: number, tau: number) => [(360 * tau) / T, (Math.PI * tau) / T, tau / T];
for (const T of [0.8, 1.2, 1.5, 1.6, 2.4, 2.5, 3.2, 4])
  for (const part of [0.05, 0.1, 0.15, 0.2, 0.3, 0.35, 0.4, 0.45]) if (tidy(T * part) && ok(2 * Math.PI * part, lagErrors(T, T * part), 2 * PI * part)) LAGS.push({ T, tau: T * part });

export const phaseLag: Template<NumericQuestion> = {
  ...meta('phase-lag', 'phase', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { T, tau } = rng.pick(LAGS);
    const x = (2 * Math.PI * tau) / T;
    const [degrees, half, share] = lagErrors(T, tau);
    return numeric({
      prompt: `Two equal blocks on equal springs oscillate side by side, each with a period of ${n(T)} s. The second block passes its middle position ${n(tau)} s after the first one, in the same direction. By how many radians does its phase lag behind?`,
      conventions: [PI_NOTE, sig3],
      hints: ['In one period the phase grows by 2π.', `Which part of the period are ${n(tau)} s?`],
      working: [
        { title: 'Part of a period', text: `$\\dfrac{${nt(tau)}}{${nt(T)}} = ${nt(tau / T)}$` },
        { title: 'Phase', text: `$2\\pi\\times${nt(tau / T)} = 6.28\\times${nt(tau / T)} = ${t3(x)}$ rad` },
      ],
      explanation: 'A delay of half a period would be a phase difference of π: opposite phase.',
      exact: x,
      hand: (2 * PI * tau) / T,
      unit: 'rad',
      errors: [
        { value: half!, mistake: 'Took π for a whole period', why: 'In a whole period the phase grows by 2π. After π the block is on the other side.', key: true, misconceptionId: 'half-turn-for-whole' },
        { value: degrees!, mistake: 'Gave the phase in degrees', why: '360° are 2π radians, and the question asks for radians.', misconceptionId: 'lag-not-share' },
        { value: share!, mistake: 'Gave the share of the period', why: 'This share still has to be multiplied by 2π to become an angle.', misconceptionId: 'lag-not-share' },
      ],
    });
  },
  verify: (q) => {
    const [T, tau] = readNumbers(q.prompt);
    // Two shadows on the diameter: the angle between their points, from the sine and the cosine of the difference.
    const w = (2 * Math.PI) / T!;
    return agrees(q, Math.atan2(Math.sin(w * tau!), Math.cos(w * tau!)), 1e-9);
  },
};

// ---------------------------------------------------------------- shm-circle

const ANGLES = [[1, 6], [1, 5], [1, 8], [2, 5], [3, 8], [3, 5], [5, 8], [3, 4], [4, 5], [7, 8], [7, 6], [6, 5], [9, 8], [5, 4], [7, 5], [11, 8], [8, 5], [13, 8], [5, 3], [7, 4], [9, 5], [11, 6]] as const;
const side = (right: boolean, toRight: boolean) => `${right ? 'Right' : 'Left'} of O, and it moves to the ${toRight ? 'right' : 'left'}`;

export const pointOnCircle: Template<McqQuestion> = {
  ...meta('point-on-circle', 'shm-circle', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const [num, den] = rng.pick(ANGLES);
    const th = (num * Math.PI) / den;
    const right = Math.cos(th) > 0;
    const toRight = Math.sin(th) < 0;
    const half = toRight ? 'lower' : 'upper';
    return mcq(rng, {
      prompt: `A point goes round a circle with the centre O anticlockwise at a steady speed. Light from above throws its shadow on the horizontal diameter. At some moment the line from O to the point makes the angle ${piText(num, den)} with the direction to the right. Where is the shadow, and which way does it move?`,
      conventions: ['The angle is in radians and is measured anticlockwise. The circle stands upright.'],
      hints: ['Draw the circle and mark the point.', 'In the upper half a point that goes anticlockwise moves to the left.'],
      working: [
        { title: 'Place', text: `The angle is ${n((num * 180) / den, 1)}°. The point is in the ${right ? 'right' : 'left'} half of the circle, so the shadow is ${right ? 'right' : 'left'} of O.` },
        { title: 'Direction', text: `The point is in the ${half} half. There it moves to the ${toRight ? 'right' : 'left'}, and so does its shadow.` },
      ],
      explanation: 'The angle of the point is the phase of the shadow. It holds both answers: the place and the direction.',
      correct: side(right, toRight),
      errors: [
        { value: side(right, !toRight), mistake: 'Let the point go round clockwise', why: `Going anticlockwise, a point in the ${half} half moves to the ${toRight ? 'right' : 'left'}.`, key: true, misconceptionId: 'direction-ignored' },
        { value: side(!right, toRight), mistake: 'Put the point into the wrong half of the circle', why: `The cosine of this angle is ${right ? 'positive' : 'negative'}, so the shadow is ${right ? 'right' : 'left'} of O.`, misconceptionId: 'side-mixed' },
        { value: side(!right, !toRight), mistake: 'Turned both the side and the direction round', why: 'This is the shadow half a turn later.', misconceptionId: 'side-mixed' },
      ],
    });
  },
  verify: (q) => {
    const th = readPi(/the angle (\S+) with/.exec(q.prompt)![1]!);
    const [now, later] = [Math.cos(th), Math.cos(th + 1e-3)];
    return chosen(q) === side(now > 0, later > now);
  },
};

/** Way from one place to another without a turn, in twelfths and eighths of T; from A to A/2 is the lab's case and left out. */
const LEGS = [
  { from: 0, to: 0.5, part: 1 / 12 },
  { from: 0, to: 0.707, part: 1 / 8 },
  { from: 0, to: 0.866, part: 1 / 6 },
  { from: 1, to: 0.866, part: 1 / 12 },
  { from: 1, to: 0.707, part: 1 / 8 },
  { from: 1, to: -0.5, part: 1 / 3 },
  { from: -0.5, to: 0.5, part: 1 / 6 },
  { from: -0.707, to: 0.707, part: 1 / 4 },
  { from: 0.5, to: -1, part: 1 / 3 },
] as const;
const legErrors = (from: number, to: number, part: number, T: number) => [(Math.abs(from - to) * T) / 4, part * T * 2, from === 0 || from === 1 ? Math.abs(0.25 - part) * T : 0];
const TRAVELS: { leg: (typeof LEGS)[number]; A: number; T: number }[] = [];
for (const leg of LEGS) for (const [A, T] of [[10, 1.2], [10, 3.6], [20, 2.4], [20, 4.8], [10, 0.96], [20, 1.8]] as const) if (ok(leg.part * T, legErrors(leg.from, leg.to, leg.part, T).filter((x) => x > 1e-9))) TRAVELS.push({ leg, A, T });
const spot = (x: number, A: number) => (x === 0 ? 'the middle' : x === 1 ? 'the right end' : x === -1 ? 'the left end' : `a place ${n(Math.abs(x * A), 2)} cm ${x > 0 ? 'right' : 'left'} of the middle`);
const degreesOf = (c: number) => Math.round((Math.acos(c === 0.707 ? Math.SQRT1_2 : c === -0.707 ? -Math.SQRT1_2 : c === 0.866 ? Math.sqrt(3) / 2 : c) * 180) / Math.PI);

export const travelTime: Template<NumericQuestion> = {
  ...meta('travel-time', 'shm-circle', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { leg, A, T } = rng.pick(TRAVELS);
    const x = leg.part * T;
    const [steady, half, complement] = legErrors(leg.from, leg.to, leg.part, T);
    const [d1, d2] = [degreesOf(leg.from), degreesOf(leg.to)];
    const turned = Math.abs(d1 - d2);
    return numeric({
      prompt: `A block does simple harmonic motion between two ends ${2 * A} cm apart, with a period of ${n(T)} s. What is the shortest time in which it gets from ${spot(leg.from, A)} to ${spot(leg.to, A)}, in seconds?`,
      conventions: [TRIG_NOTE, sig3],
      hints: ['Put the block on the circle: the shadow of a point that goes round once in a period.', 'cos(angle) = x/A gives the angle of the point at each of the two places.'],
      working: [
        { title: 'Amplitude', text: `$A = ${A}$ cm` },
        { title: 'Angles on the circle', text: `$\\cos\\theta = \\dfrac{x}{A}$: $\\theta_1 = ${d1}^\\circ$ and $\\theta_2 = ${d2}^\\circ$, so the point turns by $${turned}^\\circ$` },
        { title: 'Time', text: `$t = \\dfrac{${turned}}{360}\\times${nt(T)} = ${t3(x)}$ s` },
      ],
      explanation: 'The block is slow near the ends and fast in the middle, so equal ways do not take equal times. Equal angles do.',
      exact: x,
      unit: 's',
      errors: [
        { value: steady!, mistake: 'Took the time as proportional to the way', why: 'The speed of the block is not steady. Only the point on the circle moves steadily.', key: true, misconceptionId: 'equal-times' },
        { value: half!, mistake: 'Took half a turn for a whole period', why: 'In one period the point goes round the whole circle, 360°.', misconceptionId: 'half-turn-for-whole' },
        ...(complement! > 1e-9 ? [{ value: complement!, mistake: 'Measured the angle from the wrong axis', why: `The angle with cos θ = x/A is counted from the right end of the swing, the one with sin θ = x/A from the middle. The point turns by ${turned}°.`, misconceptionId: 'complement-angle' }] : []),
      ],
    });
  },
  verify: (q) => {
    const width = readNumbers(q.prompt)[0]!;
    const T = Number(/period of (\S+) s/.exec(q.prompt)![1]);
    const read = (text: string) => {
      if (text === 'the middle') return 0;
      if (text.includes('end')) return text.includes('right') ? width / 2 : -width / 2;
      return (text.includes('right') ? 1 : -1) * readNumbers(text)[0]!;
    };
    const m = /gets from (.+?) to (.+?), in seconds/.exec(q.prompt)!;
    const [a, b] = [read(m[1]!), read(m[2]!)];
    const w = (2 * Math.PI) / T;
    // Step the motion from the first place to the second one. The printed places are rounded, so 0.2% is allowed.
    const v = Math.sign(b - a) * w * Math.sqrt(Math.max(0, (width / 2) ** 2 - a * a));
    const t = Math.abs(b) >= width / 2 ? timeTo((x) => -w * w * x, b, 0, a, 0.01 / w) : timeTo((x) => -w * w * x, a, v, b, 0.01 / w);
    return agrees(q, t, 2e-3);
  },
};

// ---------------------------------------------------------------- shm-velocity-acceleration

type Top = 'speed' | 'acceleration';
const TOPS: { A: number; w: number; ask: Top }[] = [];
const topErrors = (A: number, w: number, ask: Top) => (ask === 'speed' ? [A * w, (w * w * A) / 100, A / 100 / w] : [A * w * w, (w * A) / 100, A / 100 / (w * w)]);
for (const A of [2, 3, 5, 6, 7])
  for (const w of [5, 6, 10, 12, 20, 25])
    for (const ask of ['speed', 'acceleration'] as const) if (ok(ask === 'speed' ? (A * w) / 100 : (A * w * w) / 100, topErrors(A, w, ask))) TOPS.push({ A, w, ask });

export const greatestSpeed: Template<NumericQuestion> = {
  ...meta('greatest-speed', 'shm-velocity-acceleration', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { A, w, ask } = rng.pick(TOPS);
    const [num, den] = rng.pick(PHASES);
    const x = (A * (ask === 'speed' ? w : w * w)) / 100;
    const [cm, power, divided] = topErrors(A, w, ask);
    return numeric({
      prompt: `A body moves with x = ${A} sin(${w}t ${phaseText(num, den)}), where x is in cm and t in s. How large is its greatest ${ask === 'speed' ? 'speed, in m/s' : 'acceleration, in m/s²'}?`,
      conventions: ['The phase is in radians.', sig3],
      hints: ['Read off A and ω first.', ask === 'speed' ? 'The greatest speed is ωA.' : 'The greatest acceleration is ω²A.'],
      working: [
        { title: 'Read off', text: `$A = ${A}\\ \\text{cm} = ${nt(A / 100)}$ m, $\\ \\omega = ${w}$ rad/s` },
        ask === 'speed' ? { title: 'Greatest speed', text: `$\\omega A = ${w}\\times${nt(A / 100)} = ${t3(x)}$ m/s` } : { title: 'Greatest acceleration', text: `$\\omega^2A = ${w}^2\\times${nt(A / 100)} = ${t3(x)}\\ \\text{m/s}^2$` },
      ],
      explanation: ask === 'speed' ? 'The body has this speed when it passes the middle.' : 'The body has this acceleration at the two ends, where it stops for a moment.',
      exact: x,
      unit: ask === 'speed' ? 'm/s' : 'm/s²',
      errors: [
        { value: cm!, mistake: 'Left the amplitude in centimetres', why: `The answer is asked in metres: ${A} cm = ${n(A / 100)} m.`, key: true, misconceptionId: 'units-not-matched' },
        { value: power!, mistake: ask === 'speed' ? 'Gave the greatest acceleration' : 'Gave the greatest speed', why: 'Each slope brings in one factor ω: ωA for the speed, ω²A for the acceleration.', misconceptionId: 'omega-power' },
        { value: divided!, mistake: ask === 'speed' ? 'Divided by ω' : 'Divided by ω²', why: 'A faster oscillation with the same amplitude has a greater speed and a greater acceleration, so ω stands on top.', misconceptionId: 'omega-power' },
      ],
    });
  },
  verify: (q) => {
    const m = /x = (\d+) sin\((\d+)t/.exec(q.prompt)!;
    const [A, w] = [Number(m[1]) / 100, Number(m[2])];
    const place = (t: number) => A * Math.sin(w * t);
    const h = 1e-3 / w;
    // Slopes of x, taken over a small step: at the middle for v, at the end for a.
    const end = Math.PI / (2 * w);
    const x = q.unit === 'm/s' ? (place(h) - place(-h)) / (2 * h) : Math.abs(place(end + h) - 2 * place(end) + place(end - h)) / (h * h);
    return agrees(q, x, 1e-5);
  },
};

// Not 15 rad/s with 4 cm: the exam form of the spring lab prints 15² × 0.040 = 9.0 m/s².
const PULLS: { A: number; x: number; w: number }[] = [];
const pullErrors = (A: number, x: number, w: number) => [(w * w * A) / 100, (w * x) / 100, w * w * x];
for (const [A, xs] of [[5, [2, 3]], [6, [2, 4]], [8, [3, 5]], [9, [4, 7]], [12, [5, 7]]] as const) for (const x of xs) for (const w of [5, 6, 10, 12, 15, 20]) if (!(w === 15 && x === 4) && ok((w * w * x) / 100, pullErrors(A, x, w))) PULLS.push({ A, x, w });

export const accelerationAt: Template<NumericQuestion> = {
  ...meta('acceleration-at', 'shm-velocity-acceleration', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { A, x, w } = rng.pick(PULLS);
    const a = (w * w * x) / 100;
    const [end, once, cm] = pullErrors(A, x, w);
    const where = rng.pick(['left', 'right']);
    return numeric({
      prompt: `A platform moves to the left and right in simple harmonic motion with ω = ${w} rad/s and an amplitude of ${A} cm. How large is its acceleration at the moment when it is ${x} cm to the ${where} of the middle? Answer in m/s².`,
      conventions: ['Only the size of the acceleration is asked.', sig3],
      hints: ['How does the acceleration depend on the place?', 'a = −ω²x, with x in metres.'],
      working: [
        { title: 'Metres', text: `$x = ${nt(x / 100)}$ m` },
        { title: 'Acceleration', text: `$\\omega^2x = ${w}^2\\times${nt(x / 100)} = ${t3(a)}\\ \\text{m/s}^2$, towards the middle` },
      ],
      explanation: 'The amplitude is not needed: at a given place the acceleration is the same for a wide and for a narrow swing.',
      exact: a,
      unit: 'm/s²',
      errors: [
        { value: end!, mistake: 'Gave the acceleration at the end', why: `ω²A holds at the end of the swing. Here the platform is only ${x} cm from the middle.`, key: true, misconceptionId: 'amplitude-for-place' },
        { value: once!, mistake: 'Did not square ω', why: 'The acceleration is ω²x. The product ωx is a speed.', misconceptionId: 'omega-power' },
        { value: cm!, mistake: 'Left the place in centimetres', why: `The answer is asked in m/s²: ${x} cm = ${n(x / 100)} m.`, misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [w, A, x] = readNumbers(q.prompt);
    // Second difference of A cos(ωt) at the moment when the platform is at x.
    const t = Math.acos(x! / A!) / w!;
    const h = 1e-3 / w!;
    const place = (s: number) => (A! / 100) * Math.cos(w! * s);
    return agrees(q, Math.abs(place(t + h) - 2 * place(t) + place(t - h)) / (h * h), 1e-5);
  },
};

type FromTops = 'amplitude' | 'period';
const MAXIMA: { v: number; a: number; ask: FromTops }[] = [];
const maximaErrors = (v: number, a: number, ask: FromTops) => (ask === 'amplitude' ? [(100 * v) / a, (100 * a) / (v * v), (v * v) / a] : [(2 * Math.PI * a) / v, v / a, (2 * Math.PI * v * v) / a]);
for (const v of [0.2, 0.3, 0.4, 0.5, 0.75, 0.9, 1.2, 1.5])
  for (const w of [4, 5, 6, 10, 12, 20])
    for (const ask of ['amplitude', 'period'] as const) {
      const a = v * w;
      const [exact, hand] = ask === 'amplitude' ? [(100 * v) / w, (100 * v) / w] : [(2 * Math.PI) / w, (2 * PI) / w];
      if (v === 0.5 && w === 20) continue; // the coin on the plate in the hand-written questions
      if (tidy(a, 1) && v / w <= 0.25 && ok(exact, maximaErrors(v, a, ask), hand)) MAXIMA.push({ v, a, ask });
    }

export const maxima: Template<NumericQuestion> = {
  ...meta('maxima', 'shm-velocity-acceleration', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { v, a, ask } = rng.pick(MAXIMA);
    const w = a / v;
    const amp = ask === 'amplitude';
    const x = amp ? (100 * v) / w : (2 * Math.PI) / w;
    const [e1, e2, e3] = maximaErrors(v, a, ask);
    return numeric({
      prompt: `In a simple harmonic motion the greatest speed is ${n(v)} m/s and the greatest acceleration is ${n(a)} m/s². What is the ${amp ? 'amplitude, in cm' : 'period, in seconds'}?`,
      conventions: amp ? [sig3] : [PI_NOTE, sig3],
      hints: ['Write both greatest values with A and ω.', 'Divide one by the other to get ω.'],
      working: [
        { title: 'Angular frequency', text: `$\\omega = \\dfrac{\\omega^2A}{\\omega A} = \\dfrac{${nt(a)}}{${nt(v)}} = ${nt(w)}$ rad/s` },
        amp ? { title: 'Amplitude', text: `$A = \\dfrac{v_{max}}{\\omega} = \\dfrac{${nt(v)}}{${nt(w)}} = ${nt(v / w, 5)}\\ \\text{m} = ${t3(x)}$ cm` } : { title: 'Period', text: `$T = \\dfrac{2\\pi}{\\omega} = \\dfrac{6.28}{${nt(w)}} = ${t3(x)}$ s` },
      ],
      explanation: 'Two greatest values are enough to know the whole motion, but for its start.',
      exact: x,
      hand: amp ? x : (2 * PI) / w,
      unit: amp ? 'cm' : 's',
      errors: amp
        ? [
            { value: e1!, mistake: 'Took speed divided by acceleration for the amplitude', why: 'This quotient is 1/ω, a time. Multiply it by the greatest speed once more.', key: true, misconceptionId: 'omega-power' },
            { value: e2!, mistake: 'Turned the quotient upside down', why: '(ωA)² ÷ (ω²A) = A, so the square of the speed stands on top.', misconceptionId: 'ratio-inverted' },
            { value: e3!, mistake: 'Gave the amplitude in metres', why: 'The question asks for centimetres.', misconceptionId: 'units-not-matched' },
          ]
        : [
            { value: e1!, mistake: 'Turned the quotient upside down', why: 'Acceleration divided by speed is ω. The period is 2π divided by ω.', key: true, misconceptionId: 'ratio-inverted' },
            { value: e2!, mistake: 'Left out 2π', why: 'Speed divided by acceleration is 1/ω, the time for one radian. A whole oscillation has 2π.', misconceptionId: 'omega-power' },
            { value: e3!, mistake: 'Used the amplitude for 1/ω', why: 'v²/a is the amplitude. The period needs v/a.', misconceptionId: 'omega-power' },
          ],
    });
  },
  verify: (q) => {
    const [v, a] = readNumbers(q.prompt);
    // Bisection: the ω for which a motion with the greatest speed v has the greatest acceleration a.
    let [low, high] = [0.01, 1000];
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) / 2;
      if (v! * mid < a!) low = mid;
      else high = mid;
    }
    return agrees(q, q.unit === 'cm' ? (100 * v!) / low : (2 * Math.PI) / low, 1e-9);
  },
};

const TWO: { x1: number; x2: number; v1: number; v2: number; w: number }[] = [];
const twoErrors = (x1: number, x2: number, v1: number, v2: number) => [(v1 - v2) / (x2 - x1), Math.sqrt((v1 * v1 - v2 * v2) / (x1 * x1 + x2 * x2)), (v1 * v1 - v2 * v2) / (x2 * x2 - x1 * x1)];
for (const [legs, A] of [[[7, 15, 20, 24], 25], [[3, 4], 5], [[5, 12], 13], [[8, 15], 17], [[6, 8], 10], [[10, 24], 26]] as const)
  for (const x1 of legs)
    for (const x2 of legs)
      for (const w of [2, 3, 4, 5, 6, 8]) {
        const [v1, v2] = [w * Math.round(Math.sqrt(A * A - x1 * x1)), w * Math.round(Math.sqrt(A * A - x2 * x2))];
        if (x1 < x2 && v1 <= 160 && ok(w, twoErrors(x1, x2, v1, v2))) TWO.push({ x1, x2, v1, v2, w });
      }

export const twoSpeeds: Template<NumericQuestion> = {
  ...meta('two-speeds', 'shm-velocity-acceleration', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { x1, x2, v1, v2, w } = rng.pick(TWO);
    const [linear, added, square] = twoErrors(x1, x2, v1, v2);
    const [dv, dx] = [v1 * v1 - v2 * v2, x2 * x2 - x1 * x1];
    return numeric({
      prompt: `A body in simple harmonic motion has a speed of ${v1} cm/s when it is ${x1} cm from the middle, and of ${v2} cm/s when it is ${x2} cm from the middle. What is its angular frequency, in rad/s?`,
      conventions: [sig3],
      hints: ['v² = ω²(A² − x²) holds at both places.', 'Subtract the two equations. What becomes of A?'],
      working: [
        { title: 'Two equations', text: `$${v1}^2 = \\omega^2(A^2 - ${x1}^2)$ and $${v2}^2 = \\omega^2(A^2 - ${x2}^2)$` },
        { title: 'Subtract', text: `$${v1}^2 - ${v2}^2 = \\omega^2(${x2}^2 - ${x1}^2)$: $\\ ${dv} = \\omega^2\\times${dx}$` },
        { title: 'Result', text: `$\\omega = \\sqrt{\\dfrac{${dv}}{${dx}}} = \\sqrt{${nt(dv / dx)}} = ${t3(w)}$ rad/s` },
      ],
      explanation: 'The amplitude drops out in the subtraction. With ω known, one of the two equations gives it.',
      exact: w,
      unit: 'rad/s',
      errors: [
        { value: linear!, mistake: 'Divided the difference of the speeds by the difference of the places', why: 'v and x are linked by their squares: v² = ω²(A² − x²).', key: true, misconceptionId: 'squares-forgotten' },
        { value: added!, mistake: 'Added the squares of the places', why: 'In the subtraction the two x² have opposite signs, so their difference is left.', misconceptionId: 'squares-forgotten' },
        { value: square!, mistake: 'Gave ω² for ω', why: 'The quotient is ω². Take the root.', misconceptionId: 'omega-power' },
      ],
    });
  },
  verify: (q) => {
    const [v1, x1, v2, x2] = readNumbers(q.prompt);
    // Energy for one kilogram and any k: ½v² + ½ω²x² must be the same at both places.
    const w = q.answer;
    const e = (v: number, x: number) => v * v + w * w * x * x;
    return near(e(v1!, x1!), e(v2!, x2!), 1e-9) && agrees(q, w) && handOk(w);
  },
};

export const motionTemplates: Template[] = [periodCount, repeatTime, graphRead, equationPeriod, placeAtTime, wayCovered, sumAmplitude, phaseFromStart, phaseLag, pointOnCircle, travelTime, greatestSpeed, accelerationAt, maxima, twoSpeeds];
