import type { CommonError, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, art, Art, CALCULATOR_NOTE, chosen, farFrom, G, G_NOTE, gOf, handOk, lead, mcq, meta, motion, n, NAMES, near, nt, numeric, readNumbers, sig3, square, t3, tidy, zeroAt } from './kit';

/**
 * Potential energy, springs, the conservation of mechanical energy and power (concepts `potential-energy`, `spring`,
 * `energy-conservation`, `power`; reprint 5.7 to 5.10). Every prompt with g states 9.8 m/s², and every answer that
 * uses gravitational potential energy states where its zero is. CBSE items work by hand: heights are chosen so that
 * 2gh is a perfect square, spring constants and masses so that √(m/k) is a tidy number, and speeds in km/h are
 * multiples of 18. `verify` re-solves each a second way: potential energies with a different zero, springs by summing
 * kx Δx or stepping the block through time, slides and throws by stepping F = ma, and power as −(forces)·v.
 */

// ---------------------------------------------------------------- potential-energy

const LIFTS: { m: number; h1: number; h2: number }[] = [];
for (const m of [1.5, 2.5, 4, 5, 6, 8, 12])
  for (const h1 of [0.75, 0.8, 0.9, 1])
    for (const h2 of [1.8, 2, 2.2, 2.5]) {
      const dU = m * G * (h2 - h1);
      if (handOk(dU) && farFrom(dU, [m * G * h2, m * (h2 - h1), m * G * (h1 + h2)])) LIFTS.push({ m, h1, h2 });
    }

export const peChange: Template<NumericQuestion> = {
  ...meta('pe-change', 'potential-energy', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { m, h1, h2 } = rng.pick(LIFTS);
    const dU = m * G * (h2 - h1);
    const thing = rng.pick(['carton of books', 'box of tiles', 'suitcase'] as const);
    return numeric({
      prompt: `${Art(m)} ${m} kg ${thing} is lifted from a table top ${h1} m above the floor onto a shelf ${h2} m above the floor. By how much does its gravitational potential energy increase, in J?`,
      conventions: [G_NOTE, zeroAt('the floor'), sig3],
      hints: ['Near the Earth, U = mgh, with h measured up from the chosen zero.', 'The increase is U on the shelf minus U on the table: mg(h₂ − h₁).'],
      working: [
        { title: 'Formula', text: '$\\Delta U = mgh_2 - mgh_1 = mg(h_2 - h_1)$' },
        { title: 'Substitute', text: `$\\Delta U = ${m}\\times${G}\\times(${h2} - ${h1})$` },
        { title: 'Answer', text: `$\\Delta U = ${t3(dU)}\\ \\text{J}$` },
      ],
      explanation: 'A change in potential energy does not depend on where the zero is put; only the rise h₂ − h₁ matters.',
      exact: dU,
      unit: 'J',
      errors: [
        { value: m * G * h2, mistake: 'Used the height of the shelf above the floor', why: `The ${thing} starts on the table, ${h1} m up, so it rises only h₂ − h₁.`, key: true, misconceptionId: 'final-height-only' },
        { value: m * (h2 - h1), mistake: 'Left out g', why: 'U = mgh: the weight mg, in newtons, times the height.', misconceptionId: 'g-dropped' },
        { value: m * G * (h1 + h2), mistake: 'Added the two heights', why: 'The gain is the difference of the two potential energies, mg(h₂ − h₁).', misconceptionId: 'heights-added' },
      ],
    });
  },
  verify: (q) => {
    const [m, h1, h2] = readNumbers(q.prompt);
    const g = gOf(q);
    // Put the zero at a ceiling 3 m up instead: U = −mg(3 − h). The change must be the same.
    const U = (h: number) => -m! * g * (3 - h);
    return agrees(q, U(h2!) - U(h1!));
  },
};

const newtons = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x)} N`;

export const forceFromPe: Template<McqQuestion> = {
  ...meta('force-from-pe', 'potential-energy', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    for (let tries = 0; tries < 60; tries++) {
      const a = rng.int(2, 5);
      const b = rng.int(2, 24);
      const x0 = rng.int(1, 4);
      const F = b - 2 * a * x0;
      const wrong = [2 * a * x0 - b, a * x0 * x0 - b * x0, b - a * x0];
      if (F === 0 || wrong.includes(0) || !apart([F, ...wrong])) continue;
      return mcq(
        rng,
        {
          prompt: `A particle moves along the x-axis in a region where its potential energy is $U = ${a}x^2 - ${b}x$, with U in joules and x in metres. What is the force on the particle at x = ${x0} m? A positive force points along +x.`,
          hints: ['For a conservative force, F = −dU/dx.', `dU/dx = ${2 * a}x − ${b}.`],
          working: [
            { title: 'Formula', text: `$F = -\\dfrac{dU}{dx} = -(${2 * a}x - ${b})$` },
            { title: 'Substitute', text: `$F = -(${2 * a}\\times${x0} - ${b})$` },
            { title: 'Answer', text: `$F = ${F}\\ \\text{N}$` },
          ],
          explanation: F < 0 ? 'The force points along −x, the way U decreases: a conservative force pushes a body towards lower potential energy.' : 'The force points along +x, the way U decreases: a conservative force pushes a body towards lower potential energy.',
          correct: newtons(F),
          errors: [
            { value: newtons(-F), mistake: 'Left out the minus sign in F = −dU/dx', why: 'The force points the way the potential energy falls, so F = −dU/dx.', key: true, misconceptionId: 'sign-dropped' },
            { value: newtons(a * x0 * x0 - b * x0), mistake: 'Gave the potential energy at that point', why: 'The force depends on how steeply U changes there, its slope, not on the value of U.', misconceptionId: 'pe-for-force' },
            { value: newtons(b - a * x0), mistake: 'Differentiated x² as x', why: `d(${a}x²)/dx = ${2 * a}x: bring the power down.`, misconceptionId: 'derivative-slip' },
          ],
        },
        { correct: F, of: lead },
      );
    }
    return null;
  },
  verify: (q) => {
    const [a, b, x0] = readNumbers(q.prompt);
    const U = (x: number) => a! * x * x - b! * x;
    // A central difference for the slope of U.
    const h = 1e-4;
    return near(lead(chosen(q)), -(U(x0! + h) - U(x0! - h)) / (2 * h), 1e-6);
  },
};

// ---------------------------------------------------------------- spring

const SPRING_USES = [
  { what: 'a toy dart gun', ks: [100, 200, 250, 400, 500] },
  { what: 'a door closer', ks: [400, 500, 800, 1000] },
  { what: 'a weighing machine', ks: [1000, 1200, 1500, 2000] },
] as const;
const SQUEEZES = SPRING_USES.flatMap((s) =>
  s.ks.flatMap((k) =>
    [2, 3, 4, 5, 6, 8, 10, 12, 15].flatMap((x) => {
      const U = 0.5 * k * (x / 100) ** 2;
      return U >= 0.05 && U <= 50 && handOk(U) && farFrom(U, [k * (x / 100) ** 2, 0.5 * k * (x / 100), 0.5 * k * x * x]) ? [{ what: s.what, k, x }] : [];
    }),
  ),
);

export const springPe: Template<NumericQuestion> = {
  ...meta('spring-pe', 'spring', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { what, k, x } = rng.pick(SQUEEZES);
    const xm = x / 100;
    const U = 0.5 * k * xm * xm;
    return numeric({
      prompt: `The spring of ${what} has a spring constant of ${k} N/m. How much elastic potential energy does it store when it is compressed by ${x} cm, in J?`,
      hints: ['Change the compression to metres first.', 'U = ½kx².'],
      working: [
        { title: 'Formula', text: '$U = \\tfrac{1}{2}kx^2$' },
        { title: 'Substitute', text: `$U = \\tfrac{1}{2}\\times${k}\\times${nt(xm, 3)}^2$` },
        { title: 'Answer', text: `$U = ${t3(U)}\\ \\text{J}$` },
      ],
      explanation: 'The energy grows as the square of the compression: squeeze twice as far and four times as much is stored.',
      exact: U,
      unit: 'J',
      errors: [
        { value: k * xm * xm, mistake: 'Left out the ½', why: 'The spring force grows from 0 to kx, so the work stored is the area of a triangle, ½kx².', key: true, misconceptionId: 'half-dropped' },
        { value: 0.5 * k * xm, mistake: 'Did not square the compression', why: 'U = ½kx²: the compression is squared.', misconceptionId: 'square-dropped' },
        { value: 0.5 * k * x * x, mistake: 'Left the compression in centimetres', why: `${x} cm is ${n(xm, 3)} m.`, misconceptionId: 'cm-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [k, x] = readNumbers(q.prompt);
    // Sum the spring force times each small step of the compression.
    const xm = x! / 100;
    const steps = 10000;
    let W = 0;
    for (let s = 0; s < steps; s++) W += k! * (((s + 0.5) * xm) / steps) * (xm / steps);
    return agrees(q, W, 1e-6);
  },
};

const STRETCHES: { k: number; x1: number; x2: number }[] = [];
for (const k of [200, 300, 400, 500, 600, 800, 1000])
  for (const x1 of [2, 3, 4, 5])
    for (const dx of [2, 3, 4, 5, 6, 7, 8]) {
      const x2 = x1 + dx;
      if (x2 > 12) continue;
      const W = (0.5 * k * (x2 * x2 - x1 * x1)) / 1e4;
      if (handOk(W) && apart([W, (0.5 * k * dx * dx) / 1e4, (0.5 * k * x2 * x2) / 1e4, (k * (x2 * x2 - x1 * x1)) / 1e4])) STRETCHES.push({ k, x1, x2 });
    }

export const springExtra: Template<NumericQuestion> = {
  ...meta('spring-extra', 'spring', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { k, x1, x2 } = rng.pick(STRETCHES);
    const a = x1 / 100;
    const b = x2 / 100;
    const W = 0.5 * k * (b * b - a * a);
    return numeric({
      prompt: `A spring of spring constant ${k} N/m is already stretched by ${x1} cm. How much work must be done to stretch it slowly from there to an extension of ${x2} cm, in J?`,
      hints: ['The work done is the gain in the spring’s potential energy.', 'W = ½kx₂² − ½kx₁², with both extensions in metres.'],
      working: [
        { title: 'Formula', text: '$W = \\tfrac{1}{2}kx_2^2 - \\tfrac{1}{2}kx_1^2 = \\tfrac{1}{2}k(x_2^2 - x_1^2)$' },
        { title: 'Substitute', text: `$W = \\tfrac{1}{2}\\times${k}\\times(${nt(b, 3)}^2 - ${nt(a, 3)}^2)$` },
        { title: 'Answer', text: `$W = ${t3(W)}\\ \\text{J}$` },
      ],
      explanation: 'The second few centimetres take more work than the first, because the spring already pulls back harder.',
      exact: W,
      unit: 'J',
      errors: [
        { value: 0.5 * k * (b - a) ** 2, mistake: 'Squared the extra stretch', why: 'The spring was already pulling back with kx₁; the work is ½k(x₂² − x₁²), not ½k(x₂ − x₁)².', key: true, misconceptionId: 'difference-squared' },
        { value: 0.5 * k * b * b, mistake: 'Started from the natural length', why: `The spring was already stretched ${x1} cm; subtract the energy it had then.`, misconceptionId: 'start-ignored' },
        { value: k * (b * b - a * a), mistake: 'Left out the ½', why: 'U = ½kx² at each extension.', misconceptionId: 'half-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [k, x1, x2] = readNumbers(q.prompt);
    const a = x1! / 100;
    const b = x2! / 100;
    const steps = 10000;
    let W = 0;
    for (let s = 0; s < steps; s++) W += k! * (a + ((s + 0.5) * (b - a)) / steps) * ((b - a) / steps);
    return agrees(q, W, 1e-6);
  },
};

/** Masses and spring constants with √(m/k) a tidy number of metres per (m/s). */
const BUFFERS: [number, number][] = [
  [0.25, 100], [0.5, 200], [1, 400], [1.5, 600], [3, 1200], [0.4, 250], [0.8, 500], [0.5, 50], [1, 100], [4, 400], [0.2, 500], [0.9, 1000], [0.6, 1500],
];
const RUNS: { m: number; k: number; v: number }[] = [];
for (const [m, k] of BUFFERS)
  for (const v of [1, 1.5, 2, 2.5, 3, 4, 5]) {
    const x = 100 * v * Math.sqrt(m / k);
    if (x >= 2 && x <= 40 && tidy(x, 2) && handOk(x) && farFrom(x, [x * Math.SQRT2, x / Math.SQRT2])) RUNS.push({ m, k, v });
  }

export const springCompression: Template<NumericQuestion> = {
  ...meta('spring-compression', 'spring', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, k, v } = rng.pick(RUNS);
    const root = Math.sqrt(m / k);
    const x = 100 * v * root;
    return numeric({
      prompt: `${Art(m)} ${m} kg block slides at ${v} m/s along a smooth, level floor and runs into a light spring of spring constant ${k} N/m fixed to a wall. What is the greatest compression of the spring, in cm?`,
      hints: ['At the greatest compression the block is momentarily at rest: all its kinetic energy is in the spring.', '½mv² = ½kx², so x = v√(m/k).'],
      working: [
        { title: 'Energy', text: '$\\tfrac{1}{2}mv^2 = \\tfrac{1}{2}kx^2$, so $x = v\\sqrt{\\dfrac{m}{k}}$' },
        { title: 'Substitute', text: `$x = ${v}\\times\\sqrt{\\dfrac{${m}}{${k}}} = ${v}\\times${nt(root, 4)} = ${nt(x / 100, 4)}\\ \\text{m}$` },
        { title: 'Answer', text: `$x = ${t3(x)}\\ \\text{cm}$` },
      ],
      explanation: 'The spring then pushes the block back out; with no friction it leaves at the same speed.',
      exact: x,
      unit: 'cm',
      errors: [
        { value: x * Math.SQRT2, mistake: 'Left out the ½ in the kinetic energy', why: 'Both energies carry a ½: ½mv² = ½kx².', key: true, misconceptionId: 'half-dropped' },
        { value: x / Math.SQRT2, mistake: 'Left out the ½ in the spring’s energy', why: 'The spring stores ½kx², not kx².', misconceptionId: 'half-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [m, v, k] = readNumbers(q.prompt);
    // Step the block into the spring (force −kx) until it stops.
    const quarter = (Math.PI / 2) * Math.sqrt(m! / k!);
    const end = motion(m!, v!, (x) => -k! * x, (_x, vv) => vv <= 0, quarter / 20000);
    return near(end.x * 100, q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

const ROUGH: { m: number; k: number; v: number; mu: number }[] = [];
for (const m of [0.5, 1, 1.5, 2.5])
  for (const k of [100, 200, 400, 500])
    for (const v of [2, 3, 4, 5])
      for (const mu of [0.1, 0.2, 0.25, 0.3]) {
        const f = mu * m * G;
        const x = (-f + Math.sqrt(f * f + k * m * v * v)) / k;
        const wrong = [v * Math.sqrt(m / k), (f + Math.sqrt(f * f + k * m * v * v)) / k];
        if (x * 100 >= 2 && handOk(x * 100) && farFrom(x, wrong)) ROUGH.push({ m, k, v, mu });
      }

export const springFriction: Template<NumericQuestion> = {
  ...meta('spring-friction', 'spring', 'complex', true),
  // v2 (examiner, XI-5): the speed is stated at the moment the block meets the spring, not "slides at" on a rough floor.
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { m, k, v, mu } = rng.pick(ROUGH);
    const f = mu * m * G;
    const disc = f * f + k * m * v * v;
    const x = (-f + Math.sqrt(disc)) / k;
    return numeric({
      prompt: `${Art(m)} ${m} kg block sliding along a rough, level floor is moving at ${v} m/s at the moment it meets a light spring of spring constant ${k} N/m, fixed to a wall. The coefficient of kinetic friction between the block and the floor is ${mu}. What is the greatest compression of the spring, in cm?`,
      conventions: [G_NOTE, CALCULATOR_NOTE, sig3],
      hints: ['While the spring is compressed by x, friction takes away μmg x as heat.', '½mv² = ½kx² + μmg x: solve the quadratic for the positive root.'],
      working: [
        { title: 'Energy', text: `$\\tfrac{1}{2}mv^2 = \\tfrac{1}{2}kx^2 + \\mu mgx$: $\\;${nt(0.5 * k, 2)}x^2 + ${nt(f, 3)}x - ${nt(0.5 * m * v * v, 3)} = 0$` },
        { title: 'Root', text: `$x = \\dfrac{-\\mu mg + \\sqrt{(\\mu mg)^2 + kmv^2}}{k} = \\dfrac{-${nt(f, 3)} + \\sqrt{${nt(disc, 3)}}}{${k}} = ${nt(x, 5)}\\ \\text{m}$` },
        { title: 'Answer', text: `$x = ${t3(x * 100)}\\ \\text{cm}$` },
      ],
      explanation: 'Friction acts all through the compression, so the spring is squeezed less than on a smooth floor.',
      exact: x * 100,
      unit: 'cm',
      errors: [
        { value: 100 * v * Math.sqrt(m / k), mistake: 'Left out the work done against friction', why: 'On a rough floor part of the kinetic energy becomes heat while the spring is squeezed: ½mv² = ½kx² + μmg x.', key: true, misconceptionId: 'friction-ignored' },
        { value: (100 * (f + Math.sqrt(disc))) / k, mistake: 'Took friction as adding energy', why: 'Friction opposes the motion and takes energy away: + μmg x goes on the same side as ½kx².', misconceptionId: 'friction-helps' },
      ],
    });
  },
  verify: (q) => {
    const [m, v, k, mu] = readNumbers(q.prompt);
    const g = gOf(q);
    // Step the block into the spring with friction against its motion until it stops.
    const end = motion(m!, v!, (x) => -k! * x - mu! * m! * g, (_x, vv) => vv <= 0, ((Math.PI / 2) * Math.sqrt(m! / k!)) / 20000);
    return near(end.x * 100, q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- energy-conservation

/** Heights h = n²/10 m, so that 2gh = (1.4n)² with g = 9.8 m/s². */
const SLIDES: { h: number; L: number }[] = [];
for (const k of [3, 4, 5, 6, 7, 8, 9, 10])
  for (const stretch of [1.5, 2, 2.5, 3]) {
    const h = (k * k) / 10;
    const L = Number((h * stretch).toFixed(2));
    const v = Math.sqrt(2 * G * h);
    if (tidy(L, 2) && handOk(v) && farFrom(v, [Math.sqrt(2 * G * L), Math.sqrt(G * h), 2 * G * h])) SLIDES.push({ h, L });
  }
const CHUTES = [
  { start: 'A child starts from rest at the top of a smooth, curved water slide and slides to the bottom.', who: 'the child', zero: 'the bottom of the slide', what: 'slide' },
  { start: 'A parcel is let go from rest at the top of a smooth, curved chute in a sorting office and slides to the bottom.', who: 'the parcel', zero: 'the bottom of the chute', what: 'chute' },
] as const;

export const slideSpeed: Template<NumericQuestion> = {
  ...meta('slide-speed', 'energy-conservation', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { h, L } = rng.pick(SLIDES);
    const c = rng.pick(CHUTES);
    const v = Math.sqrt(2 * G * h);
    return numeric({
      prompt: `${c.start} The top is ${h} m above the bottom, and the ${c.what} is ${L} m long. Ignoring air resistance, with what speed does ${c.who} reach the bottom, in m/s?`,
      conventions: [G_NOTE, zeroAt(c.zero), sig3],
      hints: ['With no friction, mechanical energy is conserved: the loss of potential energy becomes kinetic energy.', 'mgh = ½mv², and only the drop in height matters, not the length or shape of the path.'],
      working: [
        { title: 'Conservation', text: '$mgh = \\tfrac{1}{2}mv^2$, so $v = \\sqrt{2gh}$' },
        { title: 'Substitute', text: `$v = \\sqrt{2\\times${G}\\times${h}} = \\sqrt{${nt(2 * G * h, 2)}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'Gravity is conservative: its work depends only on the drop in height, so every smooth path from the same height gives the same speed.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: Math.sqrt(2 * G * L), mistake: 'Used the length of the path instead of its height', why: 'Gravity does work mg × (drop in height); the length along the curve does not enter.', key: true, misconceptionId: 'length-for-height' },
        { value: Math.sqrt(G * h), mistake: 'Left out the ½ in the kinetic energy', why: 'mgh = ½mv², so v² = 2gh.', misconceptionId: 'half-dropped' },
        { value: 2 * G * h, mistake: 'Forgot the square root', why: `2gh = ${n(2 * G * h, 2)} m²/s² is v².`, misconceptionId: 'root-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [h, L] = readNumbers(q.prompt);
    const g = gOf(q);
    // Slide down a straight smooth ramp of the same height and length instead: a = g h/L along it.
    const a = (g * h!) / L!;
    const end = motion(1, 0, () => a, (x) => x >= L!, Math.sqrt((2 * L!) / a) / 20000);
    return agrees(q, end.v, 1e-4) && near(end.v, q.exact ?? NaN, 1e-4);
  },
};

const THROWS: { h: number; u: number }[] = [];
for (const u of [3, 4, 5, 7, 8, 9, 10, 12, 14])
  for (let k = 2; k <= 80; k++) {
    const h = k / 2;
    const v2 = u * u + 2 * G * h;
    if (!square(v2, 1) || Math.sqrt(v2) > 40) continue;
    const v = Math.sqrt(v2);
    if (handOk(v) && farFrom(v, [Math.sqrt(2 * G * h), u + Math.sqrt(2 * G * h), v2])) THROWS.push({ h, u });
  }
const LAUNCHES = [
  { from: 'from a balcony', thing: 'A ball', zero: 'the ground' },
  { from: 'from the edge of a cliff', thing: 'A stone', zero: 'the ground at the foot of the cliff' },
] as const;

export const speedAtHeight: Template<NumericQuestion> = {
  ...meta('speed-at-height', 'energy-conservation', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { h, u } = rng.pick(THROWS);
    const l = rng.pick(LAUNCHES);
    const angle = rng.pick([25, 30, 40, 50, 60] as const);
    const v2 = u * u + 2 * G * h;
    const v = Math.sqrt(v2);
    return numeric({
      prompt: `${l.thing} is thrown ${l.from} ${h} m above the ground with a speed of ${u} m/s, at ${angle}° above the horizontal. Ignoring air resistance, with what speed does it hit the ground, in m/s?`,
      conventions: [G_NOTE, zeroAt(l.zero), sig3],
      hints: ['Mechanical energy is conserved: ½mu² + mgh = ½mv².', 'The direction of the throw does not change the energy.'],
      working: [
        { title: 'Conservation', text: '$\\tfrac{1}{2}mu^2 + mgh = \\tfrac{1}{2}mv^2$, so $v^2 = u^2 + 2gh$' },
        { title: 'Substitute', text: `$v^2 = ${u}^2 + 2\\times${G}\\times${h} = ${nt(v2, 2)}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'Thrown up, down or sideways at the same speed from the same height, the body lands at the same speed; only the time and place differ.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: Math.sqrt(2 * G * h), mistake: 'Left out the starting kinetic energy', why: `The body already had ½mu² at the start; it adds to the energy gained from the fall.`, key: true, misconceptionId: 'initial-ke-dropped' },
        { value: u + Math.sqrt(2 * G * h), mistake: 'Added speeds instead of energies', why: 'Energies add, not speeds: v² = u² + 2gh.', misconceptionId: 'speeds-added' },
        { value: v2, mistake: 'Forgot the square root', why: `u² + 2gh = ${n(v2, 2)} m²/s² is v².`, misconceptionId: 'root-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [h, u, angle] = readNumbers(q.prompt);
    const g = gOf(q);
    // Follow the vertical motion as a projectile until the body has fallen h below its start; the horizontal part stays.
    const ux = u! * Math.cos((angle! * Math.PI) / 180);
    const uy = u! * Math.sin((angle! * Math.PI) / 180);
    const end = motion(1, uy, () => -g, (y) => y <= -h!, 1e-4);
    return near(Math.hypot(ux, end.v), q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

const ROUGH_SLIDES: { m: number; h: number; v: number }[] = [];
for (const m of [20, 25, 30, 35, 40])
  for (const h of [2, 2.5, 3, 3.5, 4])
    for (const v of [3, 4, 5, 7]) {
      if (0.5 * v * v > 0.8 * G * h) continue;
      const loss = m * (G * h - 0.5 * v * v);
      if (handOk(loss) && farFrom(loss, [0.5 * m * v * v, m * G * h, m * G * h + 0.5 * m * v * v])) ROUGH_SLIDES.push({ m, h, v });
    }

export const frictionLoss: Template<NumericQuestion> = {
  ...meta('friction-loss', 'energy-conservation', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, h, v } = rng.pick(ROUGH_SLIDES);
    const U = m * G * h;
    const K = 0.5 * m * v * v;
    return numeric({
      prompt: `${Art(m)} ${m} kg child starts from rest at the top of a playground slide ${h} m high and reaches the bottom at ${v} m/s. How much mechanical energy is turned into heat by friction on the way down, in J?`,
      conventions: [G_NOTE, zeroAt('the bottom of the slide'), sig3],
      hints: ['At the top the mechanical energy is all potential, mgh; at the bottom it is all kinetic, ½mv².', 'The energy lost to friction is the difference.'],
      working: [
        { title: 'Energies', text: `$U_{\\text{top}} = mgh = ${m}\\times${G}\\times${h} = ${nt(U, 2)}$ J; $\\;K_{\\text{bottom}} = \\tfrac{1}{2}\\times${m}\\times${v}^2 = ${nt(K, 2)}$ J` },
        { title: 'Loss', text: `$\\Delta E = mgh - \\tfrac{1}{2}mv^2 = ${nt(U, 2)} - ${nt(K, 2)}$` },
        { title: 'Answer', text: `$\\Delta E = ${t3(U - K)}\\ \\text{J}$` },
      ],
      explanation: 'Friction is non-conservative: the mechanical energy it takes away is not stored, it heats the slide and the clothes.',
      exact: U - K,
      unit: 'J',
      errors: [
        { value: K, mistake: 'Gave the kinetic energy at the bottom', why: 'That is the energy the child still has; the loss is what is missing from mgh.', key: true, misconceptionId: 'ke-for-loss' },
        { value: U, mistake: 'Gave the potential energy at the top', why: 'Not all of mgh is lost: ½mv² of it is still there as kinetic energy.', misconceptionId: 'pe-for-loss' },
        { value: U + K, mistake: 'Added the two energies', why: 'Energy lost = energy at the start − energy at the end.', misconceptionId: 'energies-added' },
      ],
    });
  },
  verify: (q) => {
    const [m, h, v] = readNumbers(q.prompt);
    const g = gOf(q);
    // Put the zero at the top instead: E_top = 0, E_bottom = −mgh + ½mv².
    const eTop = 0;
    const eBottom = -m! * g * h! + 0.5 * m! * v! * v!;
    return agrees(q, eTop - eBottom);
  },
};

// ---------------------------------------------------------------- power

type Climb = { kind: 'crane' | 'stairs'; m: number; h: number; t: number };
const CLIMBS: Climb[] = [];
for (const m of [200, 250, 400, 500, 800, 1000]) for (const h of [5, 8, 10, 12, 15, 20]) for (const t of [10, 15, 20, 25, 40]) CLIMBS.push({ kind: 'crane', m, h, t });
for (const m of [45, 50, 55, 60]) for (const h of [3, 4.5, 6, 9]) for (const t of [5, 6, 8, 10, 12]) CLIMBS.push({ kind: 'stairs', m, h, t });
const CLIMBS_OK = CLIMBS.filter(({ m, h, t }) => {
  const P = (m * G * h) / t;
  return handOk(P) && farFrom(P, [m * G * h, (m * h) / t, m * G * h * t]);
});

export const powerLift: Template<NumericQuestion> = {
  ...meta('power-lift', 'power', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { kind, m, h, t } = rng.pick(CLIMBS_OK);
    const name = rng.pick(NAMES);
    const P = (m * G * h) / t;
    return numeric({
      prompt:
        kind === 'crane'
          ? `A crane lifts ${art(m)} ${m} kg load of bricks ${h} m straight up at a steady speed in ${t} s. What power does the crane deliver to the load, in W?`
          : `${name}, whose mass is ${m} kg, runs up a flight of stairs ${h} m high in ${t} s. What average power does ${name} develop against gravity, in W?`,
      conventions: [G_NOTE, sig3],
      hints: ['The work done against gravity is mgh.', 'Power is work done per second: P = W/t.'],
      working: [
        { title: 'Formula', text: '$P = \\dfrac{W}{t} = \\dfrac{mgh}{t}$' },
        { title: 'Substitute', text: `$P = \\dfrac{${m}\\times${G}\\times${h}}{${t}}$` },
        { title: 'Answer', text: `$P = ${t3(P)}\\ \\text{W}$` },
      ],
      explanation: 'The same work done in half the time needs twice the power.',
      exact: P,
      unit: 'W',
      errors: [
        { value: m * G * h, mistake: 'Gave the work done instead of the power', why: 'mgh is the energy, in J; divide by the time for the power, in W.', key: true, misconceptionId: 'energy-for-power' },
        { value: (m * h) / t, mistake: 'Left out g', why: 'The force needed is the weight mg, in newtons.', misconceptionId: 'g-dropped' },
        { value: m * G * h * t, mistake: 'Multiplied by the time', why: 'Power is work per unit time: divide by t.', misconceptionId: 'time-multiplied' },
      ],
    });
  },
  verify: (q) => {
    const [m, h, t] = readNumbers(q.prompt);
    // P = F·v at the steady speed v = h/t, with F = mg upwards.
    return agrees(q, m! * gOf(q) * (h! / t!));
  },
};

const HILLS: { m: number; k: number; kmh: number; f: number }[] = [];
for (const m of [800, 1000, 1200, 1500])
  for (const k of [10, 20, 25, 40, 49, 50])
    for (const kmh of [18, 36, 54, 72])
      for (const f of [200, 300, 400, 500, 600, 800]) {
        const v = kmh / 3.6;
        const P = ((f + (m * G) / k) * v) / 1000;
        const wrong = [(f * v) / 1000, ((m * G) / k) * (v / 1000), ((f + m * G) * v) / 1000, ((f + (m * G) / k) * kmh) / 1000];
        if (handOk(P) && tidy((m * G) / k, 2) && farFrom(P, wrong)) HILLS.push({ m, k, kmh, f });
      }

export const powerSlope: Template<NumericQuestion> = {
  ...meta('power-slope', 'power', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, k, kmh, f } = rng.pick(HILLS);
    const v = kmh / 3.6;
    const along = (m * G) / k;
    const F = f + along;
    const P = (F * v) / 1000;
    const errors: CommonError<number>[] = [
      { value: (f * v) / 1000, mistake: 'Left out the pull of gravity down the slope', why: 'Climbing, the engine must also balance mg sin θ = mg/k down the slope.', key: true, misconceptionId: 'slope-ignored' },
      { value: (along * v) / 1000, mistake: 'Left out the resistance', why: `Air resistance and rolling friction (${f} N) also oppose the motion.`, misconceptionId: 'resistance-ignored' },
      { value: ((f + m * G) * v) / 1000, mistake: 'Used the whole weight instead of its part along the slope', why: 'Only mg sin θ acts along the road; with sin θ = 1/k that is mg/k.', misconceptionId: 'whole-weight' },
      { value: (F * kmh) / 1000, mistake: 'Left the speed in km/h', why: `${kmh} km/h is ${n(v, 2)} m/s.`, misconceptionId: 'kmh-not-converted' },
    ];
    return numeric({
      prompt: `${Art(m)} ${m} kg car climbs a straight hill road that rises 1 m for every ${k} m travelled along it, at a steady ${kmh} km/h. Air resistance and rolling friction together oppose its motion with a force of ${f} N. What power must the engine deliver to the wheels, in kW?`,
      conventions: [G_NOTE, sig3],
      hints: ['At a steady speed the driving force balances the resistance and the part of the weight along the slope, mg sin θ.', 'sin θ = 1/k; then P = Fv with v in m/s.'],
      working: [
        { title: 'Force', text: `$F = f + mg\\sin\\theta = ${f} + \\dfrac{${m}\\times${G}}{${k}} = ${f} + ${nt(along, 2)} = ${nt(F, 2)}\\ \\text{N}$` },
        { title: 'Power', text: `$P = Fv = ${nt(F, 2)}\\times${nt(v, 2)} = ${nt(F * v, 1)}\\ \\text{W}$` },
        { title: 'Answer', text: `$P = ${t3(P)}\\ \\text{kW}$` },
      ],
      explanation: 'Going uphill, much of the engine’s power goes into raising the car’s potential energy.',
      exact: P,
      unit: 'kW',
      errors,
    });
  },
  verify: (q) => {
    const [m, , k, kmh, f] = readNumbers(q.prompt);
    const g = gOf(q);
    const th = Math.asin(1 / k!);
    const v = kmh! / 3.6;
    // The engine's force balances the weight and the resistance; its power is −(weight + resistance)·v.
    const vel = { x: v * Math.cos(th), y: v * Math.sin(th) };
    const weight = { x: 0, y: -m! * g };
    const resist = { x: -f! * Math.cos(th), y: -f! * Math.sin(th) };
    const P = -((weight.x + resist.x) * vel.x + (weight.y + resist.y) * vel.y);
    return agrees(q, P / 1000);
  },
};

export const energyTemplates: Template[] = [peChange, forceFromPe, springPe, springExtra, springCompression, springFriction, slideSpeed, speedAtHeight, frictionLoss, powerLift, powerSlope] as Template[];
