import type { CommonError, GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, areaUnder, Art, chosen, farFrom, fraction, G, G_NOTE, gOf, graphAt, handOk, lead, mcq, meta, motion, n, near, nt, numeric, printed, readNumbers, sig3, square, t3, tidy, trigNote } from './kit';

/**
 * Work, kinetic energy and the work–energy theorem (concepts `work-constant`, `variable-force`, `kinetic-energy`,
 * `work-energy-theorem`; reprint 5.2 to 5.6). Every prompt with g states 9.8 m/s² (house rules §2). CBSE items work by
 * hand (XI-3 Ruling 3): the sine and cosine are printed, speeds in km/h are multiples of 18 (whole m/s), and every
 * square root in an answer is of a perfect square. `verify` works each answer a second way: works by summing F·Δr in
 * small steps, areas by thin trapezia, and speeds and stopping distances by stepping F = ma through time (`motion`).
 */

// ---------------------------------------------------------------- work-constant

const PULLS = [
  { who: 'A worker', obj: 'a crate', it: 'the crate', surface: 'a level warehouse floor' },
  { who: 'A child', obj: 'a toy cart', it: 'the cart', surface: 'a level garden path' },
  { who: 'Two friends', obj: 'a loaded sledge', it: 'the sledge', surface: 'level snow' },
] as const;
/** Angles where sin and cos differ clearly (never 45°, where swapping them gives the right answer; XI-4 Ruling 5). */
const PULL_ANGLES = [25, 30, 35, 40, 50, 60] as const;
const ROPE: { F: number; d: number; th: number }[] = [];
for (const F of [20, 25, 40, 50, 60, 80, 120, 150])
  for (const d of [2, 3, 4, 5, 6, 8, 10, 12, 15])
    for (const th of PULL_ANGLES) {
      const W = F * d * Math.cos((th * Math.PI) / 180);
      if (handOk(W, F * d * printed('cos', th)) && farFrom(W, [F * d, F * d * printed('sin', th)])) ROPE.push({ F, d, th });
    }

export const workAngle: Template<NumericQuestion> = {
  ...meta('work-angle', 'work-constant', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { F, d, th } = rng.pick(ROPE);
    const p = rng.pick(PULLS);
    const c = printed('cos', th);
    const s = printed('sin', th);
    const W = F * d * Math.cos((th * Math.PI) / 180);
    return numeric({
      prompt: `${p.who} pulls ${p.obj} ${d} m across ${p.surface} with a rope that makes an angle of ${th}° with the horizontal. The tension in the rope is a steady ${F} N. How much work does the rope do on ${p.it}, in J?`,
      conventions: [trigNote([['sin', th], ['cos', th]]), sig3],
      hand: F * d * c,
      hints: ['Only the part of the pull along the displacement does work.', 'W = F·d = Fd cos θ, with θ the angle between the rope and the displacement.'],
      working: [
        { title: 'Formula', text: '$W = \\vec{F}\\cdot\\vec{d} = Fd\\cos\\theta$' },
        { title: 'Substitute', text: `$W = ${F}\\times${d}\\times${nt(c)}$` },
        { title: 'Answer', text: `$W = ${t3(W)}\\ \\text{J}$` },
      ],
      explanation: 'The upward part of the pull, F sin θ, is at right angles to the motion and does no work; it only eases the push of the ground.',
      exact: W,
      unit: 'J',
      errors: [
        { value: F * d, mistake: 'Left out the angle', why: 'The rope pulls at an angle, so only F cos θ acts along the motion: W = Fd cos θ.', key: true, misconceptionId: 'angle-ignored' },
        { value: F * d * s, mistake: 'Used sin θ instead of cos θ', why: 'θ is the angle between the force and the displacement, so the part along the motion is F cos θ.', misconceptionId: 'sin-for-cos' },
      ],
    });
  },
  verify: (q) => {
    const [d, th, F] = readNumbers(q.prompt);
    // Sum F·Δr over 1000 equal steps of the straight path along the floor (Δr has no vertical part).
    const force = { x: F! * Math.cos((th! * Math.PI) / 180), y: F! * Math.sin((th! * Math.PI) / 180) };
    const step = { x: d! / 1000, y: 0 };
    let W = 0;
    for (let k = 0; k < 1000; k++) W += force.x * step.x + force.y * step.y;
    return agrees(q, W, 1e-9);
  },
};

const HAT = ['i', 'j', 'k'] as const;
/** A vector in î, ĵ, k̂ as TeX, such as 3\hat{i} - 2\hat{j} + \hat{k}. */
const texVec = (v: number[]) =>
  v
    .map((c, i) => {
      const mag = Math.abs(c) === 1 ? '' : String(Math.abs(c));
      const sign = c < 0 ? '-' : '+';
      return i === 0 ? `${c < 0 ? '-' : ''}${mag}\\hat{${HAT[i]}}` : ` ${sign} ${mag}\\hat{${HAT[i]}}`;
    })
    .join('');
/** Reads a vector written by texVec back into its three components. */
const readVec = (tex: string): number[] => {
  const out = [0, 0, 0];
  for (const m of tex.matchAll(/([+-]?)\s*(\d*)\\hat\{([ijk])\}/g)) out[HAT.indexOf(m[3] as 'i')] = (m[1] === '-' ? -1 : 1) * (m[2] ? Number(m[2]) : 1);
  return out;
};
const COMPONENTS = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] as const;
const joules = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x)} J`;

export const dotWork: Template<McqQuestion> = {
  ...meta('dot-work', 'work-constant', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    for (let tries = 0; tries < 60; tries++) {
      const F = [rng.pick(COMPONENTS), rng.pick(COMPONENTS), rng.pick(COMPONENTS)];
      const d = [rng.pick(COMPONENTS), rng.pick(COMPONENTS), rng.pick(COMPONENTS)];
      const products = F.map((f, i) => f * d[i]!);
      const W = products.reduce((s, x) => s + x, 0);
      const unsigned = products.reduce((s, x) => s + Math.abs(x), 0);
      const xOnly = products[0]!;
      const sums = (F[0]! + F[1]! + F[2]!) * (d[0]! + d[1]! + d[2]!);
      if (Math.abs(W) < 4 || !products.some((x) => x < 0) || !apart([W, unsigned, xOnly, sums]) || [unsigned, xOnly, sums].includes(0)) continue;
      return mcq(
        rng,
        {
          prompt: `A constant force $\\vec{F} = (${texVec(F)})$ N acts on a particle while the particle is displaced by $\\vec{d} = (${texVec(d)})$ m. How much work does the force do?`,
          hints: ['Work is the scalar product W = F·d.', 'Multiply matching components and add the three products, keeping every sign.'],
          working: [
            { title: 'Formula', text: '$W = \\vec{F}\\cdot\\vec{d} = F_xd_x + F_yd_y + F_zd_z$' },
            { title: 'Substitute', text: `$W = (${F[0]})(${d[0]}) + (${F[1]})(${d[1]}) + (${F[2]})(${d[2]}) = ${products.map((x) => `(${x})`).join(' + ')}$` },
            { title: 'Answer', text: `$W = ${W}\\ \\text{J}$` },
          ],
          explanation: W < 0 ? 'The work is negative: overall the force acts against the displacement.' : 'Each component of the force does work only along its own axis; the three works add as numbers, with their signs.',
          correct: joules(W),
          errors: [
            { value: joules(unsigned), mistake: 'Dropped the minus signs', why: 'A component of the force opposite to the displacement along that axis does negative work; keep its sign.', key: true, misconceptionId: 'sign-dropped' },
            { value: joules(xOnly), mistake: 'Used only the x-components', why: 'The force does work along every axis on which the particle moves; add all three products.', misconceptionId: 'one-component' },
            { value: joules(sums), mistake: 'Added the components first, then multiplied', why: 'î·ĵ = 0 and so on, so only matching components multiply: W = FₓDₓ + F_yD_y + F_zD_z with D the displacement.', misconceptionId: 'sums-multiplied' },
          ],
        },
        { correct: W, of: lead },
      );
    }
    return null;
  },
  verify: (q) => {
    const F = readVec(q.prompt.match(/\\vec\{F\} = \(([^)]*)\)/)![1]!);
    const d = readVec(q.prompt.match(/\\vec\{d\} = \(([^)]*)\)/)![1]!);
    // Walk the displacement in 1000 equal steps and add F·Δr.
    let W = 0;
    for (let k = 0; k < 1000; k++) W += F[0]! * (d[0]! / 1000) + F[1]! * (d[1]! / 1000) + F[2]! * (d[2]! / 1000);
    return near(lead(chosen(q)), W, 1e-9);
  },
};

// ---------------------------------------------------------------- variable-force

/** Trapezium force–position graphs: a straight rise, a flat top and a straight fall, with clearly different mistakes. */
const SHAPES: { F1: number; x1: number; x2: number; x3: number }[] = [];
for (const F1 of [10, 15, 20, 30, 40, 50, 60, 80])
  for (const rise of [1, 2, 3])
    for (const flat of [1, 2, 3, 4])
      for (const fall of [1, 2, 3, 4]) {
        const x3 = rise + flat + fall;
        if (x3 > 9) continue;
        const W = F1 * (rise / 2 + flat + fall / 2);
        const wrong = [F1 * x3, F1 * flat, (F1 * x3) / 2];
        if (handOk(W) && apart([W, ...wrong])) SHAPES.push({ F1, x1: rise, x2: rise + flat, x3 });
      }

/** The force–position graph for a trapezium shape. */
function forceGraph(s: { F1: number; x1: number; x2: number; x3: number }, label: string): GraphFigure {
  const step = s.F1 >= 40 ? 10 : 5;
  return {
    type: 'graph',
    xLabel: 'x',
    yLabel: 'F',
    xUnit: 'm',
    yUnit: 'N',
    x: [0, s.x3 + 1],
    y: [0, s.F1 + 2 * step],
    gridStep: [1, step],
    series: [{ label, points: [[0, 0], [s.x1, s.F1], [s.x2, s.F1], [s.x3, 0]], style: 'solid' }],
    ariaSummary: `Force against position: the force rises in a straight line from 0 at x = 0 to ${s.F1} N at x = ${s.x1} m, stays at ${s.F1} N until x = ${s.x2} m, then falls in a straight line to 0 at x = ${s.x3} m.`,
  };
}

const BODIES = ['a trolley', 'a box sliding on a smooth floor', 'a sledge on smooth ice'] as const;

export const areaWork: Template<NumericQuestion> = {
  ...meta('area-work', 'variable-force', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const s = rng.pick(SHAPES);
    const body = rng.pick(BODIES);
    const { F1, x1, x2, x3 } = s;
    const W = F1 * (x1 / 2 + (x2 - x1) + (x3 - x2) / 2);
    return numeric({
      prompt: `The graph shows how a force F on ${body}, acting along its direction of motion, changes with its position x as it moves from x = 0 to x = ${x3} m. How much work does this force do over the whole ${x3} m, in J?`,
      figure: forceGraph(s, 'Force along the motion'),
      hints: ['The work done by a varying force is the area under its F–x graph.', 'Split the area into a triangle, a rectangle and a triangle.'],
      working: [
        { title: 'Area', text: '$W = \\text{area under the } F\\text{–}x \\text{ graph}$' },
        { title: 'Pieces', text: `$W = \\tfrac{1}{2}\\times${x1}\\times${F1} + ${x2 - x1}\\times${F1} + \\tfrac{1}{2}\\times${x3 - x2}\\times${F1}$` },
        { title: 'Answer', text: `$W = ${t3(W)}\\ \\text{J}$` },
      ],
      explanation: 'Each thin strip under the graph is F Δx, the work over that small step; the whole area adds them up.',
      exact: W,
      unit: 'J',
      errors: [
        { value: F1 * x3, mistake: 'Multiplied the greatest force by the whole distance', why: `The force is ${F1} N only on the flat part; on the rise and the fall it is less, so those parts are triangles.`, key: true, misconceptionId: 'peak-times-distance' },
        { value: F1 * (x2 - x1), mistake: 'Counted only the flat part', why: 'The force also does work while it rises and falls: add the two triangles.', misconceptionId: 'flat-part-only' },
        { value: (F1 * x3) / 2, mistake: 'Treated the whole area as one triangle', why: 'The graph has a flat top, so the area is a trapezium, not ½ × base × height.', misconceptionId: 'whole-as-triangle' },
      ],
    });
  },
  verify: (q) => q.figure?.type === 'graph' && agrees(q, areaUnder(q.figure.series[0]!.points as [number, number][]), 1e-6),
};

// ---------------------------------------------------------------- kinetic-energy

const MOVERS = [
  { what: 'car', masses: [800, 1000, 1200, 1500], kmh: [36, 54, 72, 90] },
  { what: 'motorcycle with its rider', masses: [200, 220, 250, 300], kmh: [36, 54, 72] },
  { what: 'cricket ball', masses: [0.16], kmh: [72, 90, 108, 126, 144] },
  { what: 'sprinter', masses: [50, 56, 64, 70], kmh: [18, 27, 36] },
] as const;
const MOVES = MOVERS.flatMap((mv) =>
  mv.masses.flatMap((m) =>
    mv.kmh.flatMap((kmh) => {
      const v = kmh / 3.6;
      const K = 0.5 * m * v * v;
      return handOk(K) && farFrom(K, [m * v * v, 0.5 * m * v, 0.5 * m * kmh * kmh]) ? [{ what: mv.what, m, kmh }] : [];
    }),
  ),
);

export const keBasic: Template<NumericQuestion> = {
  ...meta('ke-basic', 'kinetic-energy', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { what, m, kmh } = rng.pick(MOVES);
    const v = Number((kmh / 3.6).toFixed(6));
    const K = 0.5 * m * v * v;
    return numeric({
      prompt: `${Art(m)} ${m} kg ${what} moves at ${kmh} km/h. What is its kinetic energy, in J?`,
      hints: ['Change the speed to m/s first: 18 km/h = 5 m/s.', 'K = ½mv².'],
      working: [
        { title: 'Speed', text: `$v = \\dfrac{${kmh}}{3.6} = ${nt(v, 2)}\\ \\text{m/s}$` },
        { title: 'Formula', text: `$K = \\tfrac{1}{2}mv^2 = \\tfrac{1}{2}\\times${m}\\times${nt(v, 2)}^2$` },
        { title: 'Answer', text: `$K = ${t3(K)}\\ \\text{J}$` },
      ],
      explanation: 'Kinetic energy grows as the square of the speed: twice as fast means four times the energy.',
      exact: K,
      unit: 'J',
      errors: [
        { value: m * v * v, mistake: 'Left out the ½', why: 'Kinetic energy is ½mv², the work needed to bring the body from rest to v.', key: true, misconceptionId: 'half-dropped' },
        { value: 0.5 * m * v, mistake: 'Did not square the speed', why: 'K = ½mv²: the speed is squared.', misconceptionId: 'square-dropped' },
        { value: 0.5 * m * kmh * kmh, mistake: 'Left the speed in km/h', why: `Joules need the speed in m/s: ${kmh} km/h = ${n(v, 2)} m/s.`, misconceptionId: 'kmh-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [m, kmh] = readNumbers(q.prompt);
    // Through the momentum: p = mv, K = p²/(2m).
    const p = m! * (kmh! * 1000) / 3600;
    return agrees(q, (p * p) / (2 * m!));
  },
};

/** Mass pairs whose ratio is a perfect square, so √(m_A/m_B) is a simple fraction. */
const PAIRS: [number, number][] = [
  [4, 1], [1, 4], [9, 4], [4, 9], [16, 9], [9, 16], [25, 4], [4, 25], [25, 16], [16, 25], [36, 25], [25, 36], [12, 3], [3, 12], [18, 8], [8, 18], [27, 12], [12, 27], [50, 8], [8, 50],
];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** a/b in lowest terms as an option, such as “3/2”, or “2” for a whole number. */
const fracText = (a: number, b: number) => {
  const k = gcd(a, b);
  return b / k === 1 ? String(a / k) : `${a / k}/${b / k}`;
};

export const keRatio: Template<McqQuestion> = {
  ...meta('ke-ratio', 'kinetic-energy', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const [mA, mB] = rng.pick(PAIRS);
    const k = gcd(mA, mB);
    const a = Math.round(Math.sqrt(mA / k));
    const b = Math.round(Math.sqrt(mB / k));
    return mcq(
      rng,
      {
        prompt: `Two bodies A and B have the same kinetic energy. A has a mass of ${mA} kg and B a mass of ${mB} kg. What is the ratio $p_A/p_B$ of their momenta?`,
        hints: ['Write the kinetic energy in terms of the momentum: K = p²/(2m).', 'With K the same, p goes as √m.'],
        working: [
          { title: 'Relation', text: '$K = \\dfrac{p^2}{2m}$, so $p = \\sqrt{2mK}$' },
          { title: 'Ratio', text: `$\\dfrac{p_A}{p_B} = \\sqrt{\\dfrac{m_A}{m_B}} = \\sqrt{\\dfrac{${mA}}{${mB}}} = ${fracText(a, b)}$` },
        ],
        explanation: 'For the same kinetic energy the heavier body has the larger momentum, but only as the square root of the mass ratio.',
        correct: fracText(a, b),
        errors: [
          { value: fracText(mA, mB), mistake: 'Forgot the square root', why: 'p² goes as m, so p goes as √m.', key: true, misconceptionId: 'root-forgotten' },
          { value: fracText(b, a), mistake: 'Inverted the ratio', why: 'p = √(2mK): the heavier body has the larger momentum.', misconceptionId: 'ratio-inverted' },
          { value: '1', mistake: 'Thought equal kinetic energies mean equal momenta', why: 'K = p²/(2m) involves the mass too, so equal K with unequal masses gives unequal p.', misconceptionId: 'equal-ke-equal-p' },
        ],
      },
      { correct: a / b, of: fraction },
    );
  },
  verify: (q) => {
    const [mA, mB] = readNumbers(q.prompt);
    // Give both bodies 50 J and find each momentum from its speed.
    const vA = Math.sqrt((2 * 50) / mA!);
    const vB = Math.sqrt((2 * 50) / mB!);
    return near(fraction(chosen(q)), (mA! * vA) / (mB! * vB), 1e-9);
  },
};

// ---------------------------------------------------------------- work-energy-theorem

type Stop = { kind: 'ball' | 'car' | 'nail'; m: number; u: number; d: number };
const STOPS: Stop[] = [];
for (const u of [15, 20, 25, 30]) for (const d of [0.2, 0.25, 0.4, 0.5, 0.6, 0.8]) STOPS.push({ kind: 'ball', m: 0.16, u, d });
for (const m of [800, 1000, 1200, 1500]) for (const u of [36, 54, 72]) for (const d of [20, 25, 30, 40, 50]) STOPS.push({ kind: 'car', m, u, d });
for (const m of [0.4, 0.5, 0.6]) for (const u of [4, 5, 8]) for (const d of [1, 1.5, 2, 2.5]) STOPS.push({ kind: 'nail', m, u, d });

/** The stopping problem in SI units, its answer and its named mistakes. */
function stopCase(s: Stop) {
  const u = s.kind === 'car' ? s.u / 3.6 : s.u;
  const d = s.kind === 'nail' ? s.d / 100 : s.d;
  const F = (s.m * u * u) / (2 * d);
  const errors: CommonError<number>[] = [
    { value: (s.m * u * u) / d, mistake: 'Left out the ½', why: 'The kinetic energy taken away is ½mu², so F d = ½mu².', key: true, misconceptionId: 'half-dropped' },
    { value: (s.m * u) / (2 * d), mistake: 'Did not square the speed', why: 'The kinetic energy is ½mu²; the speed is squared.', misconceptionId: 'square-dropped' },
    { value: 0.5 * s.m * u * u, mistake: 'Gave the kinetic energy as the force', why: 'The work done, F d, equals the kinetic energy: divide by the distance to get F.', misconceptionId: 'ke-for-force' },
  ];
  if (s.kind === 'car') errors.push({ value: (s.m * s.u * s.u) / (2 * d), mistake: 'Left the speed in km/h', why: `${s.u} km/h is ${n(u, 2)} m/s.`, misconceptionId: 'kmh-not-converted' });
  if (s.kind === 'nail') errors.push({ value: (s.m * u * u) / (2 * s.d), mistake: 'Left the distance in centimetres', why: `${s.d} cm is ${n(d, 3)} m.`, misconceptionId: 'unit-slip' });
  return { u, d, F, errors };
}
const STOPS_OK = STOPS.filter((s) => {
  const { F, errors } = stopCase(s);
  return handOk(F) && farFrom(F, errors.map((e) => e.value));
});

export const stopForce: Template<NumericQuestion> = {
  ...meta('stop-force', 'work-energy-theorem', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const s = rng.pick(STOPS_OK);
    const { u, d, F, errors } = stopCase(s);
    const prompt =
      s.kind === 'ball'
        ? `A fielder catches a ${s.m} kg cricket ball moving at ${s.u} m/s, drawing the hands back ${s.d} m while stopping it. What average force do the hands exert on the ball, in N?`
        : s.kind === 'car'
          ? `${Art(s.m)} ${s.m} kg car moving at ${s.u} km/h brakes steadily and stops in ${s.d} m. What is the average braking force on the car, in N?`
          : `${Art(s.m)} ${s.m} kg hammer head moving at ${s.u} m/s strikes a nail and stops after driving it ${s.d} cm into a plank. What average force does the nail exert on the hammer head, in N?`;
    return numeric({
      prompt,
      hints: ['By the work–energy theorem, the work done by the stopping force equals the change in kinetic energy.', 'F d = ½mu², so F = mu²/(2d).'],
      working: [
        { title: 'Theorem', text: '$W = \\Delta K$: $\\;Fd = \\tfrac{1}{2}mu^2$, so $F = \\dfrac{mu^2}{2d}$' },
        { title: 'Substitute', text: `$F = \\dfrac{${s.m}\\times${nt(u, 2)}^2}{2\\times${nt(d, 3)}}$` },
        { title: 'Answer', text: `$F = ${t3(F)}\\ \\text{N}$` },
      ],
      explanation: 'For the same kinetic energy, a longer stopping distance means a smaller force: that is why hands are drawn back in a catch.',
      exact: F,
      unit: 'N',
      errors,
    });
  },
  verify: (q) => {
    // Every context prints the mass, the speed and the distance in that order.
    const [m = NaN, uRaw = NaN, dRaw = NaN] = readNumbers(q.prompt);
    const u = q.prompt.includes('km/h') ? uRaw / 3.6 : uRaw;
    const d = q.prompt.includes(' cm ') ? dRaw / 100 : dRaw;
    const F = q.exact ?? NaN;
    // Step the slowing body under the answer's force and check it stops in the stated distance.
    const T = (m * u) / F;
    const end = motion(m, u, () => -F, (_x, v) => v <= 0, T / 20000);
    return near(end.x, d, 1e-4) && agrees(q, F);
  },
};

/**
 * Boxes pulled over a rough floor, built backwards from a whole-number final speed: the pull F = μmg + mv²/(2d) is
 * kept when it has at most one decimal and is a believable push (up to 200 N), so v² comes out a perfect square.
 */
const PULLED: { m: number; F: number; mu: number; d: number }[] = [];
for (const m of [4, 5, 8, 10, 12, 15, 20, 25])
  for (const mu of [0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5])
    for (const d of [2, 2.5, 3, 4, 5, 8, 10])
      for (const v of [2, 3, 4, 5, 6, 7, 8]) {
        const f = mu * m * G;
        const F = Number((f + (m * v * v) / (2 * d)).toFixed(9));
        if (!tidy(F, 1) || F > 200 || F < 1.25 * f || !tidy(f, 2)) continue;
        const v2 = (2 * (F - f) * d) / m;
        if (square(v2, 0) && handOk(v) && farFrom(v, [Math.sqrt((2 * F * d) / m), v2, Math.sqrt(((F - f) * d) / m), Math.sqrt((2 * (F - mu * m) * d) / m)])) PULLED.push({ m, F, mu, d });
      }

export const frictionSpeed: Template<NumericQuestion> = {
  ...meta('friction-speed', 'work-energy-theorem', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, F, mu, d } = rng.pick(PULLED);
    const f = mu * m * G;
    const v2 = (2 * (F - f) * d) / m;
    const v = Math.sqrt(v2);
    return numeric({
      prompt: `${Art(m)} ${m} kg box starts from rest on a level floor and is pulled by a steady horizontal force of ${F} N. The coefficient of kinetic friction between the box and the floor is ${mu}. What is the speed of the box after it has moved ${d} m, in m/s?`,
      conventions: [G_NOTE, sig3],
      hints: ['The net work on the box is the work of the pull minus the work against friction.', 'Friction is μmg; then (F − μmg)d = ½mv².'],
      working: [
        { title: 'Friction', text: `$f = \\mu mg = ${mu}\\times${m}\\times${G} = ${nt(f, 2)}\\ \\text{N}$` },
        { title: 'Theorem', text: `$(F - f)d = \\tfrac{1}{2}mv^2$: $\\;(${F} - ${nt(f, 2)})\\times${d} = \\tfrac{1}{2}\\times${m}\\times v^2$, so $v^2 = ${nt(v2, 2)}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'The work–energy theorem uses the net work: every force on the body, with its sign.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: Math.sqrt((2 * F * d) / m), mistake: 'Left out the work done against friction', why: 'Friction does negative work −μmg d, so the net work is (F − μmg)d.', key: true, misconceptionId: 'friction-ignored' },
        { value: v2, mistake: 'Forgot the square root', why: `The theorem gives v² = ${n(v2, 2)} m²/s².`, misconceptionId: 'root-forgotten' },
        { value: Math.sqrt(((F - f) * d) / m), mistake: 'Left out the ½ in the kinetic energy', why: 'K = ½mv², so v² = 2W/m.', misconceptionId: 'half-dropped' },
        { value: Math.sqrt((2 * (F - mu * m) * d) / m), mistake: 'Took friction as μm instead of μmg', why: 'The normal force is the weight mg, in newtons, so friction is μmg.', misconceptionId: 'mass-for-weight' },
      ],
    });
  },
  verify: (q) => {
    const [m, F, mu, d] = readNumbers(q.prompt);
    const g = gOf(q);
    const a = (F! - mu! * m! * g) / m!;
    // Step F = ma through time from rest until the box has moved d.
    const end = motion(m!, 0, () => F! - mu! * m! * g, (x) => x >= d!, Math.sqrt((2 * d!) / a) / 20000);
    return agrees(q, end.v, 1e-4) && near(end.v, q.exact ?? NaN, 1e-4);
  },
};

/** Carts that enter a trapezium force graph at u and leave it at a whole-number speed. */
const PUSHED: { m: number; u: number; shape: (typeof SHAPES)[number] }[] = [];
for (const m of [4, 5, 8, 10, 16, 20, 25])
  for (const u of [1, 2, 3, 4, 5])
    for (const shape of SHAPES) {
      const W = shape.F1 * (shape.x1 / 2 + (shape.x2 - shape.x1) + (shape.x3 - shape.x2) / 2);
      const v2 = u * u + (2 * W) / m;
      if (!square(v2, 0) || Math.sqrt(v2) > 20) continue;
      const v = Math.sqrt(v2);
      const wrong = [Math.sqrt((2 * W) / m), u + Math.sqrt((2 * W) / m), v2, Math.sqrt(u * u + W / m)];
      if (handOk(v) && farFrom(v, wrong)) PUSHED.push({ m, u, shape });
    }

export const graphSpeed: Template<NumericQuestion> = {
  ...meta('graph-speed', 'work-energy-theorem', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, u, shape } = rng.pick(PUSHED);
    const { F1, x1, x2, x3 } = shape;
    const W = F1 * (x1 / 2 + (x2 - x1) + (x3 - x2) / 2);
    const v2 = u * u + (2 * W) / m;
    const v = Math.sqrt(v2);
    return numeric({
      prompt: `${Art(m)} ${m} kg cart moves along a straight, smooth, level track at ${u} m/s as it passes the mark x = 0. From there a net force F acts on it along its motion, changing with x as the graph shows, until x = ${x3} m. What is the speed of the cart at x = ${x3} m, in m/s?`,
      figure: forceGraph(shape, 'Net force on the cart'),
      hints: ['The work done by the force is the area under the F–x graph.', 'By the work–energy theorem, W = ½mv² − ½mu².'],
      working: [
        { title: 'Work', text: `$W = \\tfrac{1}{2}\\times${x1}\\times${F1} + ${x2 - x1}\\times${F1} + \\tfrac{1}{2}\\times${x3 - x2}\\times${F1} = ${nt(W, 2)}\\ \\text{J}$` },
        { title: 'Theorem', text: `$W = \\tfrac{1}{2}mv^2 - \\tfrac{1}{2}mu^2$: $\\;v^2 = ${u}^2 + \\dfrac{2\\times${nt(W, 2)}}{${m}} = ${nt(v2, 2)}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'The theorem holds for a varying force too: the area gives the work, and the work gives the change in kinetic energy.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: Math.sqrt((2 * W) / m), mistake: 'Left out the starting kinetic energy', why: `The cart already had ½mu² at x = 0; the work adds to it: v² = u² + 2W/m.`, key: true, misconceptionId: 'initial-ke-dropped' },
        { value: u + Math.sqrt((2 * W) / m), mistake: 'Added speeds instead of energies', why: 'Kinetic energies add, not speeds: v² = u² + 2W/m.', misconceptionId: 'speeds-added' },
        { value: v2, mistake: 'Forgot the square root', why: `The theorem gives v² = ${n(v2, 2)} m²/s².`, misconceptionId: 'root-forgotten' },
        { value: Math.sqrt(u * u + W / m), mistake: 'Left out the ½ in the kinetic energy', why: 'W = ½m(v² − u²), so v² = u² + 2W/m.', misconceptionId: 'half-dropped' },
      ],
    });
  },
  verify: (q) => {
    if (q.figure?.type !== 'graph') return false;
    const [m, u] = readNumbers(q.prompt);
    const pts = q.figure.series[0]!.points as [number, number][];
    const F = graphAt(pts);
    const xEnd = pts[pts.length - 1]![0];
    // Step F(x) = ma through time from x = 0 at speed u until the cart reaches the end of the graph.
    const end = motion(m!, u!, (x) => F(x), (x) => x >= xEnd, xEnd / u! / 40000);
    return near(end.v, q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- variable-force: entrance

const FRACTION_WORD: Record<number, string> = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth' };
const CHAINS: { M: number; L: number; k: number }[] = [];
for (const M of [1, 1.5, 3, 4, 5, 6])
  for (const L of [1, 1.2, 1.5, 1.8, 2.4, 3])
    for (const k of [2, 3, 4, 5]) {
      const W = (M * G * L) / (2 * k * k);
      if (handOk(W) && farFrom(W, [(M * G * L) / (k * k), (M * G * L) / (2 * k)])) CHAINS.push({ M, L, k });
    }

export const chainPull: Template<NumericQuestion> = {
  ...meta('chain-pull', 'variable-force', 'complex', true),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { M, L, k } = rng.pick(CHAINS);
    const W = (M * G * L) / (2 * k * k);
    return numeric({
      prompt: `A uniform chain of mass ${M} kg and length ${L} m lies on a smooth horizontal table with one ${FRACTION_WORD[k]} of its length hanging straight down over the edge. How much work must be done to pull the hanging part slowly back onto the table, in J?`,
      conventions: [G_NOTE, sig3],
      hints: ['The pull needed grows as more chain hangs, so the force varies: think of the hanging part as a whole.', 'The hanging part has mass M/n, and its centre of mass is L/(2n) below the table top.'],
      working: [
        { title: 'Hanging part', text: `mass $\\dfrac{M}{n} = \\dfrac{${M}}{${k}}$ kg, centre of mass $\\dfrac{L}{2n} = \\dfrac{${L}}{${2 * k}}$ m below the table` },
        { title: 'Work', text: `$W = \\dfrac{M}{n}\\,g\\,\\dfrac{L}{2n} = \\dfrac{MgL}{2n^2} = \\dfrac{${M}\\times${G}\\times${L}}{2\\times${k}^2}$` },
        { title: 'Answer', text: `$W = ${t3(W)}\\ \\text{J}$` },
      ],
      explanation: 'Pulled slowly, the work done equals the gain in potential energy of the part that was hanging.',
      exact: W,
      unit: 'J',
      errors: [
        { value: (M * G * L) / (k * k), mistake: 'Raised the hanging part by its whole length', why: 'Only its lowest link rises L/n; on average the hanging part rises by its centre of mass, L/(2n).', key: true, misconceptionId: 'centre-not-used' },
        { value: (M * G * L) / (2 * k), mistake: 'Used the mass of the whole chain', why: 'Only the hanging part, of mass M/n, is raised.', misconceptionId: 'whole-mass-raised' },
      ],
    });
  },
  verify: (q) => {
    const [M, L] = readNumbers(q.prompt);
    const k = Number(Object.entries(FRACTION_WORD).find(([, w]) => q.prompt.includes(`one ${w} `))![0]);
    // Lift the hanging part link by link: a slice at depth y, of mass (M/L)dy, rises y.
    const h = L! / k;
    const slices = 20000;
    const gravity = gOf(q); // read once: it is parsed from the question
    let W = 0;
    for (let s = 0; s < slices; s++) {
      const y = ((s + 0.5) * h) / slices;
      W += (M! / L!) * (h / slices) * gravity * y;
    }
    return agrees(q, W, 1e-6);
  },
};

export const workTemplates: Template[] = [workAngle, dotWork, areaWork, keBasic, keRatio, stopForce, frictionSpeed, graphSpeed, chainPull] as Template[];
