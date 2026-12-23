import type { GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, chosen, ENTRANCE, G10, G10_NOTE, given, lead, LIGHT_SPRING, mcq, meta, n, near, nt, numeric, ok, periodOf, PI, PI_NOTE, readNumbers, sig3, t3, tidy, timeTo } from './kit';

/**
 * The force law of SHM, the block on a spring, two springs, and energy in SHM (reprint 13.6 and 13.7). XI-5 asks for the
 * energy ½kx² of a stretched spring; it is not asked again here. Springs in series and pieces of a spring are named by no
 * syllabus line: they are entrance forms. Two springs that both act on the block are Hooke's law used twice, and keep all tags.
 */

const TWO_PI = 2 * Math.PI;
/** A spring and a mass that the labs show, in presets, predictions or exam cards, never stand in a question. */
const LAB_PAIRS = [[0.2, 45], [0.2, 80], [0.25, 100], [0.64, 16], [0.64, 100], [0.6, 12], [0.6, 20], [0.6, 30], [0.6, 50], [0.6, 60]];
const free = (m: number, k: number) => ![0.5, 1, 2].includes(m) && !LAB_PAIRS.some(([a, b]) => a === m && b === k);

// ---------------------------------------------------------------- shm-force-law

const LAWS: { m: number; c: number }[] = [];
const lawErrors = (m: number, c: number) => [c / m, Math.sqrt(m / c), Math.sqrt(c)];
for (const m of [0.15, 0.35, 0.4, 0.7, 0.8, 1.5, 2.5, 3])
  for (const w of [2, 3, 4, 5, 6, 7, 9, 11, 12]) {
    const c = Number((m * w * w).toFixed(6));
    if (tidy(c, 1) && free(m, c) && ok(w, lawErrors(m, c))) LAWS.push({ m, c });
  }

export const forceOmega: Template<NumericQuestion> = {
  ...meta('force-omega', 'shm-force-law', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { m, c } = rng.pick(LAWS);
    const w = Math.sqrt(c / m);
    const [square, inverted, massless] = lawErrors(m, c);
    return numeric({
      prompt: `The only force that moves a body of ${n(m)} kg along the x-axis is F = −${n(c)}x, with F in N and x in m. What is the angular frequency of its motion, in rad/s?`,
      conventions: [sig3],
      hints: ['Put F = ma.', 'Compare a = −(k/m)x with a = −ω²x.'],
      working: [
        { title: 'Acceleration', text: `$a = \\dfrac{F}{m} = -\\dfrac{${nt(c)}}{${nt(m)}}\\,x = -${nt(c / m)}\\,x$` },
        { title: 'Compare', text: `$\\omega^2 = ${nt(c / m)}$, so $\\omega = ${t3(w)}$ rad/s` },
      ],
      explanation: 'It does not matter what makes the force: a spring, water under a floating block, or gravity. The law F = −kx is enough.',
      exact: w,
      unit: 'rad/s',
      errors: [
        { value: square!, mistake: 'Gave ω² for ω', why: 'k/m is the square of the angular frequency. Take the root.', key: true, misconceptionId: 'root-forgotten' },
        { value: inverted!, mistake: 'Turned the quotient upside down', why: 'A heavier body oscillates more slowly, so the mass stands below the line.', misconceptionId: 'ratio-inverted' },
        { value: massless!, mistake: 'Left out the mass', why: 'The force alone does not fix the acceleration: a = F/m.', misconceptionId: 'mass-left-out' },
      ],
    });
  },
  verify: (q) => {
    const [m, c] = readNumbers(q.prompt.replace('−', ''));
    return agrees(q, TWO_PI / periodOf((x) => (-c! * x) / m!), 1e-5);
  },
};

const LINES: { w: number; X: number }[] = [];
const lineErrors = (w: number) => [TWO_PI / (w * w), TWO_PI * w, 1 / w];
for (const w of [2, 3, 4, 5, 6, 7, 10, 12, 15, 20]) for (const X of [0.02, 0.05, 0.1, 0.2]) if (w * w * X >= 0.8 && w * w * X <= 40 && ok(TWO_PI / w, lineErrors(w), (2 * PI) / w)) LINES.push({ w, X });
function forceLine(w: number, X: number): GraphFigure {
  const top = Number((w * w * X).toFixed(3));
  const step = top > 20 ? 10 : top > 8 ? 5 : top > 3 ? 2 : top > 1.5 ? 1 : 0.5;
  const high = Math.ceil((top * 1.1) / step) * step;
  return {
    type: 'graph',
    xLabel: 'displacement x',
    yLabel: 'acceleration a',
    xUnit: 'm',
    yUnit: 'm/s²',
    x: [Number((-1.5 * X).toFixed(4)), Number((1.5 * X).toFixed(4))], // in steps of X/2, so that zero is on the axis
    y: [-high, high],
    gridStep: [X / 2, step],
    series: [{ label: '', points: [[-X, top], [X, -top]], style: 'solid' }],
    ariaSummary: `Acceleration against displacement: a straight line through zero that falls to the right. It runs from ${n(top)} m/s² at −${n(X)} m to −${n(top)} m/s² at ${n(X)} m.`,
  };
}

export const accelerationGraph: Template<NumericQuestion> = {
  ...meta('acceleration-graph', 'shm-force-law', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { w, X } = rng.pick(LINES);
    const top = w * w * X;
    const T = TWO_PI / w;
    const [slope, inverted, radian] = lineErrors(w);
    return numeric({
      prompt: `The graph shows the acceleration of a body against its displacement. The line ends at −${n(X)} m, where the acceleration is ${n(top)} m/s², and at ${n(X)} m. What is the period of the motion, in seconds?`,
      conventions: [PI_NOTE, sig3],
      figure: forceLine(w, X),
      hints: ['A straight line through zero that falls: a = −ω²x.', 'The steepness of the line is ω², not ω.'],
      working: [
        { title: 'Steepness', text: `$\\omega^2 = \\dfrac{${nt(top)}}{${nt(X)}} = ${w * w}\\ \\text{s}^{-2}$, so $\\omega = ${w}$ rad/s` },
        { title: 'Period', text: `$T = \\dfrac{2\\pi}{\\omega} = \\dfrac{6.28}{${w}} = ${t3(T)}$ s` },
      ],
      explanation: 'This graph is the test for SHM: a straight line through zero with a negative slope. A curve, or a rising line, is no SHM.',
      exact: T,
      hand: (2 * PI) / w,
      unit: 's',
      errors: [
        { value: slope!, mistake: 'Took the steepness for ω', why: 'a = −ω²x, so the steepness is ω². Take the root first.', key: true, misconceptionId: 'root-forgotten' },
        { value: inverted!, mistake: 'Multiplied 2π by ω', why: 'A larger ω means a shorter period, so ω stands below the line.', misconceptionId: 'ratio-inverted' },
        { value: radian!, mistake: 'Gave 1/ω for the period', why: 'In the time 1/ω the phase grows by one radian only. A whole oscillation has 2π.', misconceptionId: 'period-for-omega' },
      ],
    });
  },
  verify: (q) => {
    if (q.figure?.type !== 'graph') return false;
    const [[x1, a1], [x2, a2]] = q.figure.series[0]!.points as [[number, number], [number, number]];
    return agrees(q, periodOf((x) => ((a2 - a1) / (x2 - x1)) * x), 1e-5);
  },
};

// ---------------------------------------------------------------- spring-oscillator

const BLOCKS: { m: number; k: number }[] = [];
const blockErrors = (m: number, k: number) => [TWO_PI * Math.sqrt(k / m), Math.sqrt(m / k), (TWO_PI * m) / k];
for (const m of [0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.8, 1.2, 1.5, 2.5])
  for (const w of [2, 4, 5, 6, 7, 10, 12, 15, 20]) {
    const k = Number((m * w * w).toFixed(6));
    if (tidy(k, 0) && k >= 5 && k <= 400 && free(m, k) && ok(TWO_PI / w, blockErrors(m, k), (2 * PI) / w)) BLOCKS.push({ m, k });
  }

export const springPeriod: Template<NumericQuestion> = {
  ...meta('spring-period', 'spring-oscillator', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { m, k } = rng.pick(BLOCKS);
    const w = Math.sqrt(k / m);
    const T = TWO_PI / w;
    const [inverted, radian, rootless] = blockErrors(m, k);
    const A = rng.pick([3, 6, 7]);
    return numeric({
      prompt: `A block of ${n(m)} kg slides on a smooth table and is held by a spring of ${n(k)} N/m. It is pulled out by ${A} cm and let go. What is the period of its oscillation, in seconds?`,
      conventions: [LIGHT_SPRING, PI_NOTE, sig3],
      hints: ['Which of the three given values does the period not depend on?', 'T = 2π√(m/k).'],
      working: [
        { title: 'Under the root', text: `$\\dfrac{m}{k} = \\dfrac{${nt(m)}}{${nt(k)}} = \\dfrac{1}{${nt(k / m)}}\\ \\text{s}^2$, with the root $\\dfrac{1}{${nt(w)}}$ s` },
        { title: 'Period', text: `$T = 2\\pi\\sqrt{\\dfrac{m}{k}} = \\dfrac{6.28}{${nt(w)}} = ${t3(T)}$ s` },
      ],
      explanation: `The ${A} cm are not needed. A wider swing has a longer way and a greater force, and both effects cancel exactly.`,
      exact: T,
      hand: (2 * PI) / w,
      unit: 's',
      errors: [
        { value: inverted!, mistake: 'Turned m/k upside down', why: 'A heavier block is slower and a stiffer spring makes it faster, so m stands on top.', key: true, misconceptionId: 'ratio-inverted' },
        { value: radian!, mistake: 'Left out 2π', why: '√(m/k) is the time in which the phase grows by one radian, not by a whole turn.', misconceptionId: 'two-pi-lost' },
        { value: rootless!, mistake: 'Forgot the square root', why: 'm/k is a time squared. Only its root is a time.', misconceptionId: 'root-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [m, k, cm] = readNumbers(q.prompt);
    return agrees(q, periodOf((x) => (-k! * x) / m!, cm! / 100), 1e-5);
  },
};

/** What is changed, the factor of T, and what a learner without the root would say. */
const CHANGES = [
  ...[[9, 3], [16, 4], [25, 5], [2.25, 1.5], [6.25, 2.5], [0.16, 0.4], [0.36, 0.6], [0.64, 0.8], [0.49, 0.7]].map(([r, f]) => ({ what: 'mass' as const, r: r!, f: f! })),
  ...[[16, 0.25], [25, 0.2], [6.25, 0.4], [0.16, 2.5], [0.04, 5], [0.64, 1.25]].map(([r, f]) => ({ what: 'spring' as const, r: r!, f: f! })),
];
const SWINGS = [{ text: 'three times as far', a: 3 }, { text: 'half as far', a: 0.5 }, { text: 'twice as far', a: 2 }];
const longer = (x: number) => `It becomes ${n(x, 2)} times as long.`;

export const springChange: Template<McqQuestion> = {
  ...meta('spring-change', 'spring-oscillator', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { what, r, f } = rng.pick(CHANGES);
    const s = rng.pick(SWINGS);
    const mass = what === 'mass';
    const straight = mass ? r : 1 / r;
    return mcq(
      rng,
      {
        prompt: `A block oscillates on a spring. Then the ${mass ? `block is replaced by one of ${n(r)} times the mass` : `spring is replaced by one with ${n(r)} times the force constant`}, and the block is pulled out ${s.text} as before. What happens to the period?`,
        conventions: [LIGHT_SPRING],
        hints: ['T = 2π√(m/k).', 'Does the amplitude stand in this formula?'],
        working: [
          { title: 'Root', text: `T goes with ${mass ? '√m' : '1/√k'}, and $${mass ? `\\sqrt{${nt(r)}}` : `\\dfrac{1}{\\sqrt{${nt(r)}}}`} = ${nt(f)}$.` },
          { title: 'Amplitude', text: 'It does not change the period as long as the spring follows Hooke’s law.' },
        ],
        explanation: 'Always ask first what stands under the root, and what does not stand in the formula at all.',
        correct: longer(f),
        errors: [
          { value: longer(straight), mistake: 'Forgot the square root', why: `The period goes with the root of m/k, so ${mass ? 'the factor of the mass' : 'the factor of the force constant'} counts only with its root.`, key: true, misconceptionId: 'root-forgotten' },
          { value: longer(1 / f), mistake: 'Turned the effect round', why: mass ? 'A greater mass makes the oscillation slower, a smaller one makes it faster.' : 'A stiffer spring makes the oscillation faster, a softer one makes it slower.', misconceptionId: 'ratio-inverted' },
          { value: longer(f * s.a), mistake: 'Let the amplitude change the period', why: 'With a wider swing the way and the force grow alike, so the time stays.', misconceptionId: 'amplitude-changes-period' },
          { value: 'It stays the same.', mistake: 'Took “independent of the amplitude” for “always the same”', why: `The period depends on m and k, and the ${mass ? 'mass' : 'force constant'} has changed.`, misconceptionId: 'amplitude-changes-period' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const r = readNumbers(q.prompt)[0]!;
    const wide = q.prompt.includes('three times') ? 3 : q.prompt.includes('half') ? 0.5 : 2;
    const before = periodOf((x) => -x);
    const after = periodOf((x) => (q.prompt.includes('mass') ? -x / r : -r * x), wide);
    return near(lead(chosen(q)), after / before, 1e-5);
  },
};

const SAGS: { m: number; s: number }[] = [];
const sagErrors = (s: number) => [TWO_PI * Math.sqrt(s / G10), Math.sqrt(s / 100 / G10), TWO_PI * Math.sqrt(G10 / (s / 100))];
for (const s of [2.5, 3.6, 4.9, 6.4, 8.1, 12.1, 14.4, 16.9, 19.6, 22.5, 25.6, 28.9, 32.4, 36.1, 40]) if (ok(TWO_PI * Math.sqrt(s / 1000), sagErrors(s), 2 * PI * Math.sqrt(s / 1000))) for (const m of [0.3, 0.7, 1.4]) SAGS.push({ m, s });

export const hangingPeriod: Template<NumericQuestion> = {
  ...meta('hanging-period', 'spring-oscillator', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, s } = rng.pick(SAGS);
    const root = Math.sqrt(s / 1000);
    const T = TWO_PI * root;
    const [cm, radian, inverted] = sagErrors(s);
    return numeric({
      prompt: `A load of ${n(m)} kg is hung on a spring. When it is at rest, the spring is ${n(s)} cm longer than when it was empty. The load is then pulled down a little more and let go. What is the period of its oscillation, in seconds?`,
      conventions: [LIGHT_SPRING, G10_NOTE, PI_NOTE, sig3],
      hints: ['At rest the pull of the spring equals the weight. What does this say about m/k?', 'mg = ks, so m/k = s/g.'],
      working: [
        { title: 'At rest', text: `$mg = ks$, so $\\dfrac{m}{k} = \\dfrac{s}{g} = \\dfrac{${nt(s / 100)}}{${G10}} = ${nt(s / 1000, 5)}\\ \\text{s}^2$` },
        { title: 'Period', text: `$T = 2\\pi\\sqrt{${nt(s / 1000, 5)}} = 6.28\\times${nt(root)} = ${t3(T)}$ s` },
      ],
      explanation: 'Neither the mass nor the force constant has to be known: their quotient is enough. The load oscillates about its rest position.',
      exact: T,
      hand: 2 * PI * root,
      unit: 's',
      errors: [
        { value: cm!, mistake: 'Left the stretch in centimetres', why: `g is in m/s², so the stretch must be in metres: ${n(s / 100)} m.`, key: true, misconceptionId: 'units-not-matched' },
        { value: radian!, mistake: 'Left out 2π', why: '√(m/k) is the time in which the phase grows by one radian, not by a whole turn.', misconceptionId: 'two-pi-lost' },
        { value: inverted!, mistake: 'Turned the quotient under the root upside down', why: 'A soft spring stretches far and oscillates slowly, so the stretch stands on top.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [m, s] = readNumbers(q.prompt);
    const g = given(q, 'g =');
    // Weight and spring act together; step the motion from 1 cm below the rest position back to it.
    const k = (m! * g) / (s! / 100);
    const acc = (y: number) => g - (k * y) / m!;
    const rest = s! / 100;
    return agrees(q, 4 * timeTo(acc, rest + 0.01, 0, rest, 1e-3), 1e-4);
  },
};

const ADDED: { a: number; b: number; T1: number; T2: number; d: number }[] = [];
const addedErrors = (a: number, b: number, d: number) => [(d * a) / (b - a), (d * b * b) / (b * b - a * a), (d * a * a) / (b * b)];
for (const [a, b] of [[2, 3], [3, 4], [4, 5], [3, 5], [5, 6], [5, 7], [4, 7]] as const)
  for (const u of [0.2, 0.3])
    for (const d of [70, 90, 110, 140, 160, 180, 250, 330]) if (ok((d * a * a) / (b * b - a * a), addedErrors(a, b, d))) ADDED.push({ a, b, T1: Number((a * u).toFixed(2)), T2: Number((b * u).toFixed(2)), d });

export const addedMass: Template<NumericQuestion> = {
  ...meta('added-mass', 'spring-oscillator', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { a, b, T1, T2, d } = rng.pick(ADDED);
    const m = (d * a * a) / (b * b - a * a);
    const [linear, total, small] = addedErrors(a, b, d);
    return numeric({
      prompt: `A box on a spring oscillates with a period of ${n(T1)} s. When a load of ${d} g is put into it, the period becomes ${n(T2)} s. What is the mass of the empty box, in grams?`,
      conventions: [LIGHT_SPRING, sig3],
      hints: ['T² is proportional to the mass on the spring.', 'Divide the squares of the two periods: k drops out.'],
      working: [
        { title: 'Squares of the periods', text: `$\\dfrac{T_2^2}{T_1^2} = \\left(\\dfrac{${nt(T2)}}{${nt(T1)}}\\right)^2 = \\dfrac{${b * b}}{${a * a}} = \\dfrac{m + ${d}}{m}$` },
        { title: 'Solve', text: `$${b * b}\\,m = ${a * a}\\,(m + ${d})$, so $m = \\dfrac{${a * a}\\times${d}}{${b * b - a * a}} = ${t3(m)}$ g` },
      ],
      explanation: 'In this way a mass can be found without a balance, even in a spacecraft where nothing has weight.',
      exact: m,
      unit: 'g',
      errors: [
        { value: linear!, mistake: 'Took the period as proportional to the mass', why: 'T goes with the root of the mass, so it is T² that is proportional to it.', key: true, misconceptionId: 'root-forgotten' },
        { value: total!, mistake: 'Gave the mass of box and load together', why: `The question asks for the empty box. Take off the ${d} g.`, misconceptionId: 'total-for-part' },
        { value: small!, mistake: 'Multiplied the load by the ratio of the squares', why: 'The ratio of the squares compares the box with box and load, not with the load alone.', misconceptionId: 'total-for-part' },
      ],
    });
  },
  verify: (q) => {
    const [T1, d, T2] = readNumbers(q.prompt);
    // Bisection on the mass: a heavier box makes the two periods more alike.
    let [low, high] = [0.1, 1e5];
    for (let i = 0; i < 80; i++) {
      const mid = (low + high) / 2;
      if (Math.sqrt((mid + d!) / mid) > T2! / T1!) low = mid;
      else high = mid;
    }
    return agrees(q, low, 1e-6);
  },
};

type Fall = 'depth' | 'speed';
const DROPS: { m: number; k: number; ask: Fall }[] = [];
const dropErrors = (m: number, k: number, ask: Fall) => {
  const e = (m * G10) / k;
  const w = Math.sqrt(k / m);
  return ask === 'depth' ? [100 * e, 2 * e, 400 * e] : [Math.sqrt(2) * (G10 / w), 2 * e * w, e * w * w];
};
for (const m of [0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 1.2]) {
  for (const k of [16, 24, 25, 40, 48, 60, 75, 80, 90, 120, 150]) if (free(m, k) && (m * G10) / k <= 0.25 && ok((200 * m * G10) / k, dropErrors(m, k, 'depth'))) DROPS.push({ m, k, ask: 'depth' });
  for (const w of [8, 10, 12.5, 16, 20]) {
    const k = Number((m * w * w).toFixed(6));
    if (tidy(k, 1) && free(m, k) && ok(G10 / w, dropErrors(m, k, 'speed'))) DROPS.push({ m, k, ask: 'speed' });
  }
}

export const releaseDepth: Template<NumericQuestion> = {
  ...meta('release-depth', 'spring-oscillator', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, k, ask } = rng.pick(DROPS);
    const e = (m * G10) / k;
    const w = Math.sqrt(k / m);
    const depth = ask === 'depth';
    const x = depth ? 200 * e : G10 / w;
    const [e1, e2, e3] = dropErrors(m, k, ask);
    return numeric({
      prompt: `A spring of ${n(k)} N/m hangs from a hook. A body of ${n(m)} kg is fixed to its lower end and held so that the spring is not yet stretched. Then it is let go. ${depth ? 'How far does it sink before it turns back, in cm?' : 'What is the greatest speed that it reaches, in m/s?'}`,
      conventions: [LIGHT_SPRING, G10_NOTE, sig3],
      hints: ['Where would the body hang at rest? This is the middle of the swing.', 'It is let go at rest, so it starts at one end of the swing. How large is the amplitude?'],
      working: [
        { title: 'Middle and amplitude', text: `$A = \\dfrac{mg}{k} = \\dfrac{${nt(m)}\\times${G10}}{${nt(k)}} = ${t3(e)}$ m: the start is one end, the rest position the middle` },
        depth
          ? { title: 'Lowest place', text: `The other end is two amplitudes below the start: $2A = ${t3(x)}$ cm` }
          : { title: 'Greatest speed', text: `$\\omega = \\sqrt{\\dfrac{k}{m}} = ${nt(w)}$ rad/s, and in the middle $v = \\omega A = ${t3(x)}$ m/s` },
      ],
      explanation: 'Gravity only shifts the middle of the swing. At the lowest place the spring pulls with twice the weight, so the body turns back.',
      exact: x,
      unit: depth ? 'cm' : 'm/s',
      errors: depth
        ? [
            { value: e1!, mistake: 'Took the rest position for the lowest place', why: 'At the rest position the body is fastest. It runs on and sinks as far again.', key: true, misconceptionId: 'end-for-middle' },
            { value: e2!, mistake: 'Gave the answer in metres', why: 'The question asks for centimetres.', misconceptionId: 'units-not-matched' },
            { value: e3!, mistake: 'Gave the whole way there and back', why: 'Up to the turning point the body covers two amplitudes, not four.', misconceptionId: 'end-for-middle' },
          ]
        : [
            { value: e1!, mistake: 'Turned all the lost height energy into motion', why: 'On its way down the body also stretches the spring, and this takes half of that energy.', key: true, misconceptionId: 'energy-left-out' },
            { value: e2!, mistake: 'Took the whole way down for the amplitude', why: 'The amplitude is half of the way between the two ends of the swing.', misconceptionId: 'end-for-middle' },
            { value: e3!, mistake: 'Gave the acceleration at the start', why: 'ω²A is an acceleration, here g. The greatest speed is ωA.', misconceptionId: 'end-for-middle' },
          ],
    });
  },
  verify: (q) => {
    const [k, m] = readNumbers(q.prompt);
    const g = given(q, 'g =');
    // Energy only: ½v² = gx − ½(k/m)x². The lowest place is its second zero, the greatest speed its top.
    const half = (x: number) => g * x - (0.5 * k! * x * x) / m!;
    let [low, high] = [((m! * g) / k!) * 1.0001, 100];
    for (let i = 0; i < 80; i++) {
      const mid = (low + high) / 2;
      if (half(mid) > 0) low = mid;
      else high = mid;
    }
    if (q.unit === 'cm') return agrees(q, 100 * low, 1e-9);
    let top = 0;
    for (let i = 1; i < 2000; i++) top = Math.max(top, half((low * i) / 2000));
    return agrees(q, Math.sqrt(2 * top), 1e-6);
  },
};

// ---------------------------------------------------------------- spring-combinations

const BOTH: { m: number; k1: number; k2: number }[] = [];
const bothErrors = (m: number, k1: number, k2: number) => [(k1 * k2) / (k1 + k2), k1, (k1 + k2) / 2].map((k) => TWO_PI * Math.sqrt(m / k));
for (const m of [0.3, 0.4, 0.8, 1.5, 2.5, 3])
  for (const w of [4, 5, 6, 10, 12, 15])
    for (const part of [0.3, 0.35, 0.4, 0.45, 0.6, 0.7]) {
      const sum = Number((m * w * w).toFixed(6));
      const [k1, k2] = [Number((sum * part).toFixed(6)), Number((sum * (1 - part)).toFixed(6))];
      if (tidy(k1, 0) && tidy(k2, 0) && k1 >= 9 && k2 >= 9 && sum <= 500 && ![10, 20, 30, 60].includes(k1) && ![10, 20, 30, 60].includes(k2) && ok(TWO_PI / w, bothErrors(m, k1, k2), (2 * PI) / w)) BOTH.push({ m, k1, k2 });
    }

export const springsBoth: Template<NumericQuestion> = {
  ...meta('springs-both', 'spring-combinations', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, k1, k2 } = rng.pick(BOTH);
    const beside = rng.bool();
    const w = Math.sqrt((k1 + k2) / m);
    const T = TWO_PI / w;
    const [series, one, mean] = bothErrors(m, k1, k2);
    return numeric({
      prompt: beside
        ? `A block of ${n(m)} kg on a smooth table is held by two springs that lie side by side and both join it to the same wall. Their force constants are ${n(k1)} N/m and ${n(k2)} N/m. The block is pulled away from the wall and let go. What is its period, in seconds?`
        : `A block of ${n(m)} kg on a smooth table is held between two walls. A spring of ${n(k1)} N/m joins it to the left wall and a spring of ${n(k2)} N/m to the right wall. The block is moved a little along the springs and let go. What is its period, in seconds?`,
      conventions: ['Both springs follow Hooke’s law for stretch and squeeze and have no mass. There is no friction.', PI_NOTE, sig3],
      hints: ['Move the block by x. By how much does each spring change its length?', 'In which direction does each spring act on the block?'],
      working: [
        { title: 'Force', text: `Both springs change their length by x, and both act back to the middle: $F = -(${nt(k1)} + ${nt(k2)})\\,x = -${nt(k1 + k2)}\\,x$` },
        { title: 'Period', text: `$T = 2\\pi\\sqrt{\\dfrac{${nt(m)}}{${nt(k1 + k2)}}} = \\dfrac{6.28}{${nt(w)}} = ${t3(T)}$ s` },
      ],
      explanation: 'It does not matter whether the springs lie side by side or on opposite sides: when one pulls, the other one pushes or pulls the same way.',
      exact: T,
      hand: (2 * PI) / w,
      unit: 's',
      errors: [
        { value: series!, mistake: 'Used the rule for springs in series', why: 'In series one spring hangs on the end of the other. Here each spring acts on the block itself, so the forces add.', key: true, misconceptionId: 'series-parallel-swapped' },
        { value: one!, mistake: 'Counted only one of the springs', why: 'When the block moves, both springs change their length and both act on it.', misconceptionId: 'one-spring-only' },
        { value: mean!, mistake: 'Took the average of the two force constants', why: 'Two springs together are stiffer than one of them. The forces add, they are not averaged.', misconceptionId: 'mean-of-springs' },
      ],
    });
  },
  verify: (q) => {
    const [m, k1, k2] = readNumbers(q.prompt);
    return agrees(q, periodOf((x) => (-k1! * x - k2! * x) / m!, 0.05), 1e-5);
  },
};

const CHAINS: { m: number; k1: number; k2: number; k: number }[] = [];
const chainErrors = (m: number, k1: number, k2: number) => [k1 + k2, Math.min(k1, k2), (k1 + k2) / 2].map((k) => TWO_PI * Math.sqrt(m / k));
for (const [k1, k2] of [[40, 60], [60, 90], [50, 75], [100, 150], [12, 36], [15, 30], [24, 48], [40, 120], [75, 150], [45, 90], [36, 45], [120, 180], [90, 180], [18, 36]] as const)
  for (const w of [4, 5, 6, 10, 12]) {
    const k = (k1 * k2) / (k1 + k2);
    const m = Number((k / (w * w)).toFixed(6));
    if (tidy(m) && m >= 0.1 && m <= 3 && free(m, k) && ok(TWO_PI / w, chainErrors(m, k1, k2), (2 * PI) / w)) CHAINS.push({ m, k1, k2, k });
  }

export const springsSeries: Template<NumericQuestion> = {
  ...meta('springs-series', 'spring-combinations', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { m, k1, k2, k } = rng.pick(CHAINS);
    const w = Math.sqrt(k / m);
    const T = TWO_PI / w;
    const [sum, weak, mean] = chainErrors(m, k1, k2);
    return numeric({
      prompt: `The end of a spring of ${k1} N/m is hooked to the end of a spring of ${k2} N/m. The pair hangs from a ceiling and carries a body of ${n(m)} kg, which is pulled down a little and let go. What is the period, in seconds?`,
      conventions: ['The springs have no mass and follow Hooke’s law.', PI_NOTE, sig3],
      hints: ['Both springs feel the same force. What happens to their stretches?', '1/k = 1/k₁ + 1/k₂.'],
      working: [
        { title: 'One spring for two', text: `The stretches add: $\\dfrac{F}{k} = \\dfrac{F}{${k1}} + \\dfrac{F}{${k2}}$, so $k = \\dfrac{${k1}\\times${k2}}{${k1 + k2}} = ${nt(k)}$ N/m` },
        { title: 'Period', text: `$T = 2\\pi\\sqrt{\\dfrac{${nt(m)}}{${nt(k)}}} = \\dfrac{6.28}{${nt(w)}} = ${t3(T)}$ s` },
      ],
      explanation: 'A chain of springs is softer than its softest link, so the period is longer than with either spring alone.',
      exact: T,
      hand: (2 * PI) / w,
      unit: 's',
      errors: [
        { value: sum!, mistake: 'Added the force constants', why: 'Constants add when both springs act on the body itself. Here the stretches add, and the pair is softer.', key: true, misconceptionId: 'series-parallel-swapped' },
        { value: weak!, mistake: 'Counted only the softer spring', why: 'The stiffer spring stretches too, and this makes the pair softer still.', misconceptionId: 'one-spring-only' },
        { value: mean!, mistake: 'Took the average of the two force constants', why: 'The pair stretches more than each spring alone, so its constant is smaller than both, not between them.', misconceptionId: 'mean-of-springs' },
      ],
    });
  },
  verify: (q) => {
    const [k1, k2, m] = readNumbers(q.prompt);
    // Find the place of the joint at which both springs pull alike, by bisection, for a stretch x of the pair.
    const pull = (x: number) => {
      let [low, high] = [0, 1];
      for (let i = 0; i < 50; i++) {
        const mid = (low + high) / 2;
        if (k1! * mid < k2! * (1 - mid)) low = mid;
        else high = mid;
      }
      return k1! * low * x;
    };
    const stiff = pull(1);
    return agrees(q, periodOf((x) => (-stiff * x) / m!, 0.05), 1e-5);
  },
};

const CUTS: { T: number; p: number; q: number; root: number }[] = [];
const cutErrors = (T: number, p: number, q: number) => [T, (T * p) / q, T / Math.sqrt(p / q)];
for (const [p, q] of [[1, 4], [1, 9], [4, 9], [9, 16], [16, 25], [9, 25], [4, 25], [25, 36], [25, 49]] as const)
  for (const T of [0.63, 0.84, 1.05, 1.26, 1.44, 1.68]) if (ok(T * Math.sqrt(p / q), cutErrors(T, p, q))) CUTS.push({ T, p, q, root: Math.sqrt(p / q) });

export const cutSpring: Template<NumericQuestion> = {
  ...meta('cut-spring', 'spring-combinations', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { T, p, q, root } = rng.pick(CUTS);
    const x = T * root;
    const [same, rootless, inverted] = cutErrors(T, p, q);
    const [rp, rq] = [Math.round(Math.sqrt(p)), Math.round(Math.sqrt(q))];
    return numeric({
      prompt: `A block on an even spring has a period of ${n(T)} s. The spring is cut, and the same block is fixed to a piece that has ${p}/${q} of the length of the whole spring. What is the period now, in seconds?`,
      conventions: ['All turns of the spring are alike. The spring has no mass.', sig3],
      hints: ['The same force stretches a shorter piece less. So is the piece softer or stiffer?', 'k is proportional to 1/length.'],
      working: [
        { title: 'Force constant', text: `The same force stretches the piece only by $\\dfrac{${p}}{${q}}$ of what it stretches the whole, so $k' = \\dfrac{${q}}{${p}}\\,k$` },
        { title: 'Period', text: `$T' = T\\sqrt{\\dfrac{k}{k'}} = ${nt(T)}\\times\\sqrt{\\dfrac{${p}}{${q}}} = ${nt(T)}\\times\\dfrac{${rp}}{${rq}} = ${t3(x)}$ s` },
      ],
      explanation: 'Think of the whole spring as many short springs in series. With fewer of them there is less stretch for the same force.',
      exact: x,
      unit: 's',
      errors: [
        { value: same!, mistake: 'Let the piece be as stiff as the whole spring', why: 'With the same force a piece stretches less than the whole spring. So it has a larger force constant.', key: true, misconceptionId: 'piece-is-softer' },
        { value: inverted!, mistake: 'Took the piece for softer than the whole', why: 'A shorter piece is stiffer, so the period becomes shorter, not longer.', misconceptionId: 'piece-is-softer' },
        { value: rootless!, mistake: 'Forgot the square root', why: 'The period goes with 1/√k, so only the root of the length ratio counts.', misconceptionId: 'root-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const T = readNumbers(q.prompt)[0]!;
    const [p, whole] = /has (\d+)\/(\d+) of/.exec(q.prompt)!.slice(1).map(Number) as [number, number];
    // The spring as `whole` equal links in series: each link has the constant 1, so the whole has 1/whole and the piece 1/p.
    const stretch = (links: number) => Array.from({ length: links }, () => 1).reduce((a, b) => a + b, 0);
    const before = periodOf((x) => -x / stretch(whole));
    const after = periodOf((x) => -x / stretch(p));
    return agrees(q, (T * after) / before, 1e-5);
  },
};

// ---------------------------------------------------------------- shm-energy

const TOTALS: { m: number; w: number; A: number }[] = [];
const totalErrors = (m: number, w: number, A: number) => {
  const [kg, a] = [m / 1000, A / 100];
  return [kg * w * w * a * a, 0.5 * kg * w * w * a, 0.5 * kg * w * a * a];
};
for (const m of [100, 150, 250, 300, 400, 600]) for (const w of [6, 10, 12, 20, 30]) for (const A of [3, 4, 5, 6]) if ((0.5 * m * w * w * A * A) / 1e7 >= 0.015 && ok((0.5 * m * w * w * A * A) / 1e7, totalErrors(m, w, A))) TOTALS.push({ m, w, A });

export const totalEnergy: Template<NumericQuestion> = {
  ...meta('total-energy', 'shm-energy', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, w, A } = rng.pick(TOTALS);
    const E = (0.5 * m * w * w * A * A) / 1e7;
    const [twice, linear, once] = totalErrors(m, w, A);
    const v = (w * A) / 100;
    return numeric({
      prompt: `A body of ${m} g does simple harmonic motion with an angular frequency of ${w} rad/s and an amplitude of ${A} cm. What is its total energy, in joules?`,
      conventions: ['The potential energy is counted from the middle position.', sig3],
      hints: ['In the middle all the energy is kinetic.', 'The speed there is ωA.'],
      working: [
        { title: 'Speed in the middle', text: `$\\omega A = ${w}\\times${nt(A / 100)} = ${nt(v)}$ m/s` },
        { title: 'Energy', text: `$E = \\tfrac{1}{2}m\\omega^2A^2 = \\tfrac{1}{2}\\times${nt(m / 1000)}\\times${nt(v)}^2 = ${t3(E)}$ J` },
      ],
      explanation: 'The total is the same at every place, so work it out where it is easiest.',
      exact: E,
      unit: 'J',
      errors: [
        { value: twice!, mistake: 'Left out the factor ½', why: 'Kinetic energy is ½mv², in the middle ½m(ωA)².', key: true, misconceptionId: 'half-forgotten' },
        { value: linear!, mistake: 'Did not square the amplitude', why: 'Energy goes with the square of the speed, and the speed is ωA. So A is squared too.', misconceptionId: 'energy-linear' },
        { value: once!, mistake: 'Did not square ω', why: 'The speed in the middle is ωA, and it is squared as a whole.', misconceptionId: 'omega-power' },
      ],
    });
  },
  verify: (q) => {
    const [m, w, A] = readNumbers(q.prompt);
    const k = (m! / 1000) * w! * w!;
    // The work done against the force kx on the way from the middle to the end, in 1000 strips.
    let work = 0;
    const dx = A! / 100 / 1000;
    for (let i = 0; i < 1000; i++) work += k * (i + 0.5) * dx * dx;
    return agrees(q, work, 1e-6);
  },
};

type Share = 'kinetic' | 'potential';
const SHARES: { E: number; A: number; x: number; ask: Share }[] = [];
const shareErrors = (E: number, f: number, ask: Share) => (ask === 'kinetic' ? [E * (1 - f), E * f * f, E * Math.sqrt(1 - f * f)] : [E * f, E * (1 - f * f), E * f * f * f]);
for (const E of [0.3, 0.4, 0.6, 0.8, 1.5, 2.4])
  for (const [A, x] of [[5, 1], [10, 2], [10, 3], [5, 2], [10, 7], [20, 14], [10, 9], [8, 2], [12, 9], [8, 6], [20, 6], [15, 6]] as const)
    for (const ask of ['kinetic', 'potential'] as const) {
      const f = x / A;
      if (ok(E * (ask === 'kinetic' ? 1 - f * f : f * f), shareErrors(E, f, ask))) SHARES.push({ E, A, x, ask });
    }

export const energyAtPlace: Template<NumericQuestion> = {
  ...meta('energy-at-place', 'shm-energy', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { E, A, x, ask } = rng.pick(SHARES);
    const f = x / A;
    const pe = E * f * f;
    const kinetic = ask === 'kinetic';
    const [linear, other, third] = shareErrors(E, f, ask);
    return numeric({
      prompt: `A block on a spring oscillates with an amplitude of ${A} cm and a total energy of ${n(E)} J. How large is its ${ask} energy when it is ${x} cm from the middle, in joules?`,
      conventions: [LIGHT_SPRING, sig3],
      hints: ['The potential energy is ½kx², the total energy ½kA². What is their quotient?', 'Square the quotient of the two lengths.'],
      working: [
        { title: 'Potential energy', text: `$\\dfrac{PE}{E} = \\dfrac{x^2}{A^2} = \\left(\\dfrac{${x}}{${A}}\\right)^2 = ${nt(f * f, 4)}$, so $PE = ${nt(f * f, 4)}\\times${nt(E)} = ${t3(pe)}$ J` },
        ...(kinetic ? [{ title: 'Kinetic energy', text: `$KE = E - PE = ${nt(E)} - ${nt(pe, 5)} = ${t3(E - pe)}$ J` }] : []),
      ],
      explanation: 'Neither k nor m has to be known. The shares depend only on how far out the block is, compared with the amplitude.',
      exact: kinetic ? E - pe : pe,
      unit: 'J',
      errors: [
        { value: linear!, mistake: 'Took the potential energy as proportional to x', why: 'The potential energy of the spring goes with the square of x.', key: true, misconceptionId: 'energy-linear' },
        { value: other!, mistake: kinetic ? 'Gave the potential energy' : 'Gave the kinetic energy', why: 'Close to the middle most of the energy is kinetic, close to the ends most of it is potential.', misconceptionId: 'kinetic-potential-swapped' },
        kinetic
          ? { value: third!, mistake: 'Took the share of the speed for the share of the energy', why: 'The speed is √(1 − x²/A²) of its greatest value. The kinetic energy goes with its square.', misconceptionId: 'energy-linear' }
          : { value: third!, mistake: 'Took the third power of x/A', why: 'PE = ½kx² has the square of x.', misconceptionId: 'energy-linear' },
      ],
    });
  },
  verify: (q) => {
    const [A, E, x] = readNumbers(q.prompt);
    // Let the block run from the end: at the moment when it is at x, its speed against the greatest one gives the kinetic share.
    const t = timeTo((y) => -y, A!, 0, x!, 0.01);
    const kinetic = E! * Math.sin(t) ** 2;
    return agrees(q, q.prompt.includes('kinetic') ? kinetic : E! - kinetic, 1e-5);
  },
};

const RUNS: { m: number; k: number; w: number; A: number; x: number; o: number }[] = [];
const runErrors = (w: number, A: number, x: number) => [(w * A) / 100, (w * x) / 100, (w * (A - x)) / 100];
for (const [m, w] of [[0.3, 10], [0.4, 5], [0.4, 10], [0.8, 5], [0.8, 10], [1.5, 4], [1.5, 10], [2.5, 4], [0.25, 12]] as const)
  for (const [A, x, o] of [[13, 5, 12], [13, 12, 5], [17, 8, 15], [17, 15, 8], [10, 8, 6], [15, 12, 9], [25, 7, 24], [25, 24, 7], [6.5, 2.5, 6], [8.5, 4, 7.5], [7.5, 6, 4.5]] as const) if (ok((w * o) / 100, runErrors(w, A, x))) RUNS.push({ m, k: Number((m * w * w).toFixed(6)), w, A, x, o });

export const energySpeed: Template<NumericQuestion> = {
  ...meta('energy-speed', 'shm-energy', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, k, w, A, x, o } = rng.pick(RUNS);
    const v = (w * o) / 100;
    const [top, place, linear] = runErrors(w, A, x);
    const left = A * A - x * x;
    return numeric({
      prompt: `A block of ${n(m)} kg on a spring of ${n(k)} N/m oscillates on a smooth table with an amplitude of ${n(A)} cm. How fast is it when it is ${n(x)} cm from the middle, in m/s?`,
      conventions: [LIGHT_SPRING, sig3],
      hints: ['The total energy ½kA² is the same everywhere.', '½mv² = ½k(A² − x²).'],
      working: [
        { title: 'Energy', text: `$\\tfrac{1}{2}mv^2 = \\tfrac{1}{2}kA^2 - \\tfrac{1}{2}kx^2$, so $v = \\sqrt{\\dfrac{k}{m}}\\,\\sqrt{A^2 - x^2}$` },
        { title: 'Two roots', text: `$\\sqrt{\\dfrac{${nt(k)}}{${nt(m)}}} = ${nt(w)}\\ \\text{s}^{-1}$ and $\\sqrt{${nt(A)}^2 - ${nt(x)}^2} = \\sqrt{${nt(left)}} = ${nt(o)}\\ \\text{cm} = ${nt(o / 100)}$ m` },
        { title: 'Speed', text: `$v = ${nt(w)}\\times${nt(o / 100)} = ${t3(v)}$ m/s` },
      ],
      explanation: 'With energies neither the time nor the phase is needed. The block passes this place with the same speed in both directions.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: top!, mistake: 'Gave the greatest speed', why: `The block has the speed ωA only in the middle. At ${n(x)} cm a part of the energy is in the spring.`, key: true, misconceptionId: 'greatest-for-now' },
        { value: linear!, mistake: 'Subtracted the lengths and not their squares', why: 'The energies go with A² and x². The root of A² − x² is not A − x.', misconceptionId: 'energy-linear' },
        { value: place!, mistake: 'Turned the potential energy into a speed', why: 'The kinetic energy is what is left when ½kx² is taken off, not ½kx² itself.', misconceptionId: 'kinetic-potential-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [m, k, A, x] = readNumbers(q.prompt);
    // Time from the end to a place just before and just after x: the way between them, divided by the time.
    const acc = (y: number) => (-k! * y) / m!;
    const dt = 0.005 / Math.sqrt(k! / m!);
    const h = 1e-3 * A!;
    const [t1, t2] = [timeTo(acc, A!, 0, x! + h, dt), timeTo(acc, A!, 0, x! - h, dt)];
    return agrees(q, (2 * h) / 100 / (t2 - t1), 1e-3);
  },
};

const PARTS: { p: number; q: number; x: number; K: number; U: number }[] = [];
const partErrors = (x: number, K: number, U: number) => [(x * (K + U)) / U, x * Math.sqrt(K / U), x * Math.sqrt((K + U) / K)];
for (const [p, q] of [[3, 2], [4, 3], [6, 5], [7, 5], [5, 2], [3, 1], [7, 4], [7, 6], [9, 5], [8, 5], [7, 3], [8, 3]] as const)
  for (const x of [2, 3, 4, 5, 6])
    for (const e of [1, 2, 3]) {
      const [K, U] = [(p * p - q * q) * e, q * q * e];
      if ((x * p) / q <= 16 && K <= 200 && ok((x * p) / q, partErrors(x, K, U))) PARTS.push({ p, q, x, K, U });
    }

export const amplitudeFromEnergies: Template<NumericQuestion> = {
  ...meta('amplitude-from-energies', 'shm-energy', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { p, q, x, K, U } = rng.pick(PARTS);
    const A = (x * p) / q;
    const [rootless, kinetic, swapped] = partErrors(x, K, U);
    return numeric({
      prompt: `A block on a spring oscillates on a smooth table. When it is ${x} cm from the middle, its kinetic energy is ${K} mJ and the spring holds ${U} mJ. What is the amplitude, in cm?`,
      conventions: [LIGHT_SPRING, sig3],
      hints: ['At the end of the swing the spring holds all the energy.', 'Compare ½kA² with ½kx².'],
      working: [
        { title: 'Total energy', text: `$E = ${K} + ${U} = ${K + U}$ mJ` },
        { title: 'Compare', text: `$\\dfrac{A^2}{x^2} = \\dfrac{E}{PE} = \\dfrac{${K + U}}{${U}}$, so $\\dfrac{A}{x} = \\dfrac{${p}}{${q}}$` },
        { title: 'Amplitude', text: `$A = \\dfrac{${p}}{${q}}\\times${x} = ${t3(A)}$ cm` },
      ],
      explanation: 'The force constant is the same at both places, so it cancels.',
      exact: A,
      unit: 'cm',
      errors: [
        { value: rootless!, mistake: 'Took the energy as proportional to the distance', why: 'The energies are in the ratio of the squares of the distances. Take the root of the ratio.', key: true, misconceptionId: 'energy-linear' },
        { value: kinetic!, mistake: 'Compared the kinetic with the potential energy', why: 'At the end of the swing the spring holds the sum of both.', misconceptionId: 'greatest-for-now' },
        { value: swapped!, mistake: 'Mixed up the two energies', why: 'The energy of the spring belongs to the place x. The kinetic energy belongs to the way that is still to go.', misconceptionId: 'kinetic-potential-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [x, K, U] = readNumbers(q.prompt);
    // Follow the block outwards in small steps until the work against the spring has used up the kinetic energy.
    const k = (2 * U!) / (x! * x!);
    let [low, high] = [x!, 100 * x!];
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) / 2;
      if (((k * (x! + mid)) / 2) * (mid - x!) < K!) low = mid;
      else high = mid;
    }
    return agrees(q, low, 1e-9);
  },
};

export const springTemplates: Template[] = [forceOmega, accelerationGraph, springPeriod, springChange, hangingPeriod, addedMass, releaseDepth, springsBoth, springsSeries, cutSpring, totalEnergy, energyAtPlace, energySpeed, amplitudeFromEnergies];
