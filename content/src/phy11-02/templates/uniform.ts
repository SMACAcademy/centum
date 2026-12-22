import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { G, G_NOTE, NAMES, agrees, chosen, farFrom, gOf, kmh, lead, march, mcq, meta, n, near, numeric, nt, ord, readNumbers, sig3, t3, tidy, timeToReach, untilStop } from './kit';

/**
 * Uniformly accelerated motion (concepts `kinematic-equations`, `free-fall`, `stopping-distance`; reprint 2.4). Every
 * free-fall prompt states g = 9.8 m/s² and that air resistance is ignored (house rules §2). `verify` steps each motion
 * through time with the kit's solvers (`march`, `timeToReach`, `untilStop`) from the printed numbers; it never uses
 * the three equations the generator used. Values are chosen so the answers work by hand: h = 4.9t² for whole t,
 * speeds that are multiples of 4.9 m/s or of 18 km/h, and perfect squares under every root (XI-3 Ruling 3).
 */

const conventions = [G_NOTE, sig3];

// ---------------------------------------------------------------- kinematic-equations

const SPEEDS_UP: { u: number; a: number; t: number }[] = [];
for (const u of [2, 4, 5, 6, 8, 10, 12, 15])
  for (const a of [0.5, 1, 1.5, 2, 2.5, 3])
    for (const t of [2, 3, 4, 5, 6, 8, 10, 12]) if (u + a * t <= 30 && farFrom(u + a * t, [a * t, u + 0.5 * a * t])) SPEEDS_UP.push({ u, a, t });
const BRAKES: { u: number; a: number; t: number }[] = [];
for (const u of [15, 20, 25, 30])
  for (const a of [1, 1.5, 2, 2.5, 3])
    for (const t of [2, 3, 4, 5, 6, 8]) if (u - a * t > 0 && farFrom(u - a * t, [u + a * t, u - 0.5 * a * t])) BRAKES.push({ u, a, t });

export const finalVelocity: Template<NumericQuestion> = {
  ...meta('final-velocity', 'kinematic-equations', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const braking = rng.bool();
    const { u, a, t } = rng.pick(braking ? BRAKES : SPEEDS_UP);
    const v = braking ? u - a * t : u + a * t;
    return numeric({
      prompt: braking
        ? `A truck moving at ${u} m/s along a straight road brakes with a constant deceleration of ${a} m/s². What is its speed ${t} s after the brakes are applied, in m/s?`
        : `A car moving at ${u} m/s along a straight road speeds up with a constant acceleration of ${a} m/s². What is its speed after ${t} s, in m/s?`,
      hints: ['Use v = u + at.', braking ? 'Slowing down: with the motion positive, a is negative.' : 'The acceleration is along the motion, so a is positive.'],
      working: [
        { title: 'Formula', text: '$v = u + at$' },
        { title: 'Substitute', text: `$v = ${u} + (${braking ? '-' : ''}${a})(${t})$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: braking ? 'A deceleration takes a m/s off the speed every second.' : 'Each second the speed grows by a m/s.',
      exact: v,
      unit: 'm/s',
      errors: braking
        ? [
            { value: u + a * t, mistake: 'Added the deceleration', why: 'The truck is slowing: with the motion positive, a is negative.', key: true, misconceptionId: 'sign-of-a' },
            { value: u - 0.5 * a * t, mistake: 'Put a ½ into v = u + at', why: 'The ½ belongs to the distance equation, x = ut + ½at².', misconceptionId: 'half-misplaced' },
          ]
        : [
            { value: a * t, mistake: 'Left out the starting speed', why: 'at is only the gain in speed; add it to u.', key: true, misconceptionId: 'u-dropped' },
            { value: u + 0.5 * a * t, mistake: 'Put a ½ into v = u + at', why: 'The ½ belongs to the distance equation, x = ut + ½at².', misconceptionId: 'half-misplaced' },
          ],
    });
  },
  verify: (q) => {
    const [u, a, t] = readNumbers(q.prompt);
    const acc = q.prompt.includes('brakes') ? -a! : a!;
    return agrees(q, march(u!, () => acc, t!).v, 1e-6);
  },
};

const BIKE: { u: number; a: number; t: number }[] = [];
for (const u of [2, 3, 4, 5, 6, 8, 10])
  for (const a of [0.5, 1, 1.5, 2, 3, 4])
    for (const t of [2, 3, 4, 5, 6, 8, 10]) {
      const s = u * t + 0.5 * a * t * t;
      if (u + a * t <= 30 && farFrom(s, [u * t + a * t * t, u * t, 0.5 * a * t * t])) BIKE.push({ u, a, t });
    }

export const distanceAccelerating: Template<NumericQuestion> = {
  ...meta('distance-accelerating', 'kinematic-equations', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { u, a, t } = rng.pick(BIKE);
    const s = u * t + 0.5 * a * t * t;
    return numeric({
      prompt: `A motorcycle moving at ${u} m/s on a straight road accelerates uniformly at ${a} m/s² for ${t} s. How far does it travel in that time, in m?`,
      hints: ['Use x = ut + ½at².'],
      working: [
        { title: 'Formula', text: '$x = ut + \\tfrac{1}{2}at^2$' },
        { title: 'Substitute', text: `$x = (${u})(${t}) + \\tfrac{1}{2}(${a})(${t})^2 = ${nt(u * t)} + ${nt(0.5 * a * t * t)}$` },
        { title: 'Answer', text: `$x = ${t3(s)}\\ \\text{m}$` },
      ],
      explanation: 'ut is the distance at the starting speed; ½at² is the extra distance the acceleration adds.',
      exact: s,
      unit: 'm',
      errors: [
        { value: u * t + a * t * t, mistake: 'Left out the ½', why: 'The extra distance is ½at², the triangle on top of the v–t graph.', key: true, misconceptionId: 'half-dropped' },
        { value: u * t, mistake: 'Ignored the acceleration', why: 'The speed keeps rising, so the motorcycle covers more than ut.', misconceptionId: 'ut-only' },
        { value: 0.5 * a * t * t, mistake: 'Left out the starting speed', why: 'The motorcycle was already moving at u: add ut.', misconceptionId: 'u-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [u, a, t] = readNumbers(q.prompt);
    return agrees(q, march(u!, () => a!, t!).x, 1e-6);
  },
};

const SLOPE: { u: number; v: number; a: number }[] = [];
for (const u of [2, 3, 4, 5, 6, 8, 10, 12, 15])
  for (let v = u + 2; v <= 40; v++)
    for (const a of [0.5, 1, 1.5, 2, 2.5, 4, 5]) {
      const s = (v * v - u * u) / (2 * a);
      if (tidy(s, 1) && s <= 400) SLOPE.push({ u, v, a });
    }
const FIND_V = SLOPE.filter(({ u, v, a }) => {
  const s = (v * v - u * u) / (2 * a);
  return farFrom(v, [v * v, Math.sqrt(u * u + a * s), u + Math.sqrt(2 * a * s)]);
});
const FIND_S = SLOPE.filter(({ u, v, a }) => {
  const s = (v * v - u * u) / (2 * a);
  return farFrom(s, [(v * v - u * u) / a, ((v - u) * (v - u)) / (2 * a)]);
});

export const vSquared: Template<NumericQuestion> = {
  ...meta('v-squared', 'kinematic-equations', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const findV = rng.bool();
    const { u, v, a } = rng.pick(findV ? FIND_V : FIND_S);
    const s = (v * v - u * u) / (2 * a);
    if (findV) {
      return numeric({
        prompt: `A cyclist rolling at ${u} m/s down a straight slope gains speed with a constant acceleration of ${a} m/s². What is the cyclist’s speed after rolling ${n(s, 1)} m, in m/s?`,
        hints: ['No time is given: use v² = u² + 2ax.', 'Take the square root at the end.'],
        working: [
          { title: 'Formula', text: '$v^2 = u^2 + 2ax$' },
          { title: 'Substitute', text: `$v^2 = ${u}^2 + 2(${a})(${nt(s, 1)}) = ${u * u} + ${nt(2 * a * s)} = ${v * v}$` },
          { title: 'Answer', text: `$v = \\sqrt{${v * v}} = ${t3(v)}\\ \\text{m/s}$` },
        ],
        explanation: 'v² = u² + 2ax links speed and distance directly, without the time.',
        exact: v,
        unit: 'm/s',
        errors: [
          { value: v * v, mistake: 'Forgot the square root', why: `The equation gives v² = ${v * v} m²/s²; the speed is its square root.`, key: true, misconceptionId: 'root-forgotten' },
          { value: Math.sqrt(u * u + a * s), mistake: 'Left out the 2 in 2ax', why: 'The equation is v² = u² + 2ax.', misconceptionId: 'two-dropped' },
          { value: u + Math.sqrt(2 * a * s), mistake: 'Took the square root term by term', why: '√(u² + 2ax) is not u + √(2ax): add first, then take the root.', misconceptionId: 'roots-added' },
        ],
      });
    }
    return numeric({
      prompt: `A car on a straight road speeds up uniformly from ${u} m/s to ${v} m/s with an acceleration of ${a} m/s². How far does it travel while doing so, in m?`,
      hints: ['No time is given: use v² = u² + 2ax and solve for x.'],
      working: [
        { title: 'Formula', text: '$x = \\dfrac{v^2 - u^2}{2a}$' },
        { title: 'Substitute', text: `$x = \\dfrac{${v}^2 - ${u}^2}{2\\times${a}} = \\dfrac{${v * v - u * u}}{${nt(2 * a)}}$` },
        { title: 'Answer', text: `$x = ${t3(s)}\\ \\text{m}$` },
      ],
      explanation: 'v² = u² + 2ax links speed and distance directly, without the time.',
      exact: s,
      unit: 'm',
      errors: [
        { value: (v * v - u * u) / a, mistake: 'Left out the 2 in 2ax', why: 'Dividing by a instead of 2a doubles the distance.', key: true, misconceptionId: 'two-dropped' },
        { value: ((v - u) * (v - u)) / (2 * a), mistake: 'Used (v − u)² for v² − u²', why: 'v² − u² = (v − u)(v + u), not (v − u)².', misconceptionId: 'difference-squared' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (q.prompt.includes('rolling at')) {
      const [u, a, s] = nums;
      const t = timeToReach(u!, a!, s!);
      return agrees(q, march(u!, () => a!, t).v, 1e-6);
    }
    const [u, v, a] = nums;
    // March until the speed reaches v, by bisection on the time.
    let lo = 0;
    let hi = 1000;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (march(u!, () => a!, mid, 0, 200).v < v!) lo = mid;
      else hi = mid;
    }
    return agrees(q, march(u!, () => a!, lo).x, 1e-6);
  },
};

const NTH: { u: number; a: number; k: number }[] = [];
for (const u of [0, 1, 2, 3, 4, 5])
  for (const a of [0.5, 1, 1.5, 2, 3, 4])
    for (const k of [3, 4, 5, 6, 7, 8, 9, 10]) {
      const sn = u + (a * (2 * k - 1)) / 2;
      if (u + a * k <= 25 && farFrom(sn, [u * k + 0.5 * a * k * k, u * (k - 1) + 0.5 * a * (k - 1) ** 2, u + a * k])) NTH.push({ u, a, k });
    }

export const nthSecond: Template<NumericQuestion> = {
  ...meta('nth-second', 'kinematic-equations', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { u, a, k } = rng.pick(NTH);
    const total = (t: number) => u * t + 0.5 * a * t * t;
    const sn = total(k) - total(k - 1);
    const start = u === 0 ? 'starts from rest' : `starts at ${u} m/s`;
    return numeric({
      prompt: `A car ${start} along a straight test track and accelerates uniformly at ${a} m/s². How far does it travel during the ${ord(k)} second of its motion, in m?`,
      hints: [`The ${ord(k)} second runs from t = ${k - 1} s to t = ${k} s.`, 'Subtract the distance covered in the first (n − 1) seconds from that in the first n seconds.'],
      working: [
        { title: 'Distances from the start', text: `$x(${k}) = ${u}(${k}) + \\tfrac{1}{2}(${a})(${k})^2 = ${nt(total(k))}$ m; $x(${k - 1}) = ${nt(total(k - 1))}$ m` },
        { title: `During the ${ord(k)} second`, text: `$s_{${k}} = x(${k}) - x(${k - 1}) = u + \\tfrac{a}{2}(2n - 1) = ${t3(sn)}\\ \\text{m}$` },
      ],
      explanation: 'Under constant acceleration each second covers a more than the one before.',
      exact: sn,
      unit: 'm',
      errors: [
        { value: total(k), mistake: `Gave the distance in the first ${k} seconds`, why: `The question asks only for the ${ord(k)} second, from t = ${k - 1} s to t = ${k} s.`, key: true, misconceptionId: 'nth-second-total' },
        { value: total(k - 1), mistake: `Gave the distance up to the start of the ${ord(k)} second`, why: 'That is what is subtracted, not the answer.', misconceptionId: 'previous-total' },
        { value: u + a * k, mistake: `Gave the speed at t = ${k} s`, why: 'u + an is a velocity, not the distance covered in that second.', misconceptionId: 'velocity-for-distance' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [u, a, k] = q.prompt.includes('from rest') ? [0, ...nums] : nums;
    return agrees(q, march(u!, () => a!, k!).x - march(u!, () => a!, k! - 1).x, 1e-6);
  },
};

// ---------------------------------------------------------------- free-fall

const DROPS = [
  { text: (h: string) => `A coconut comes loose and falls from rest from the top of a palm tree, ${h} m above the ground.`, times: [2] },
  { text: (h: string) => `A stone is dropped from rest into a dry well, ${h} m deep.`, times: [1, 2, 3] },
  { text: (h: string) => `A small camera slips from a drone hovering ${h} m above a field and falls from rest.`, times: [2, 3, 4, 5, 6] },
  { text: (h: string) => `A pebble is let go from rest at the edge of a sea cliff ${h} m above the water.`, times: [3, 4, 5] },
] as const;

export const dropTime: Template<NumericQuestion> = {
  ...meta('drop-time', 'free-fall', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const askTime = rng.bool();
    const scene = rng.pick(DROPS);
    const t = rng.pick(scene.times.filter((x) => !askTime || x > 1));
    // h = ½gt² for a whole number of seconds, so the root comes out by hand (XI-3 Ruling 3).
    const h = Number((0.5 * G * t * t).toFixed(2));
    const v = Math.sqrt(2 * G * h);
    const lands = scene.text(n(h, 2)).includes('water') ? 'reach the water' : scene.text('').includes('well') ? 'reach the bottom' : 'reach the ground';
    if (askTime) {
      return numeric({
        prompt: `${scene.text(n(h, 2))} How long does it take to ${lands}, in s?`,
        conventions,
        hints: ['From rest, h = ½gt².', 't = √(2h/g).'],
        working: [
          { title: 'Formula', text: '$t = \\sqrt{\\dfrac{2h}{g}}$' },
          { title: 'Substitute', text: `$t = \\sqrt{\\dfrac{2\\times${nt(h, 2)}}{${G}}} = \\sqrt{${t * t}}$` },
          { title: 'Answer', text: `$t = ${t3(t)}\\ \\text{s}$` },
        ],
        explanation: 'Every body falls with the same g when air resistance is negligible, whatever its mass.',
        exact: t,
        unit: 's',
        errors: [
          { value: (2 * h) / G, mistake: 'Forgot the square root', why: '2h/g is t², not t.', key: true, misconceptionId: 'no-root' },
          { value: Math.sqrt(h / G), mistake: 'Left out the 2', why: 'h = ½gt², so t² = 2h/g.', misconceptionId: 'forgot-two' },
        ],
      });
    }
    return numeric({
      prompt: `${scene.text(n(h, 2))} How fast is it moving just before it ${lands.replace('reach', 'reaches')}, in m/s?`,
      conventions,
      hints: ['From rest, v² = 2gh.'],
      working: [
        { title: 'Formula', text: '$v = \\sqrt{2gh}$' },
        { title: 'Substitute', text: `$v = \\sqrt{2\\times${G}\\times${nt(h, 2)}} = \\sqrt{${nt(v * v, 2)}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'The speed grows by 9.8 m/s every second of the fall, so it is also g × (time of fall).',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: 2 * G * h, mistake: 'Forgot the square root', why: '2gh is v², not v.', key: true, misconceptionId: 'no-root' },
        { value: Math.sqrt(G * h), mistake: 'Left out the 2', why: 'From rest, v² = 2gh.', misconceptionId: 'forgot-two' },
      ],
    });
  },
  verify: (q) => {
    const h = readNumbers(q.prompt)[0]!;
    const g = gOf(q);
    const t = timeToReach(0, g, h);
    return agrees(q, q.unit === 's' ? t : g * t, 1e-5);
  },
};

const THROWS = [7, 9.8, 14, 19.6, 21, 28, 35] as const;
const RETURNS = [4.9, 9.8, 14.7, 19.6, 24.5] as const;

export const throwUp: Template<NumericQuestion> = {
  ...meta('throw-up', 'free-fall', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const who = rng.pick(NAMES);
    if (rng.bool()) {
      const u = rng.pick(THROWS);
      const H = (u * u) / (2 * G);
      return numeric({
        prompt: `${who} throws a ball straight up at ${u} m/s. How high above the point of release does it rise, in m?`,
        conventions,
        hints: ['At the highest point the velocity is zero.', 'Use v² = u² − 2gH with v = 0.'],
        working: [
          { title: 'Formula', text: '$0 = u^2 - 2gH \\Rightarrow H = \\dfrac{u^2}{2g}$' },
          { title: 'Substitute', text: `$H = \\dfrac{${u}^2}{2\\times${G}} = \\dfrac{${nt(u * u, 2)}}{${nt(2 * G)}}$` },
          { title: 'Answer', text: `$H = ${t3(H)}\\ \\text{m}$` },
        ],
        explanation: 'Gravity takes 9.8 m/s off the upward speed every second until it is zero; the acceleration is still g at the top.',
        exact: H,
        unit: 'm',
        errors: [
          { value: (u * u) / G, mistake: 'Left out the 2 in 2g', why: 'v² = u² − 2gH, so H = u²/(2g).', key: true, misconceptionId: 'forgot-two' },
          { value: 0, mistake: 'Used the time of the whole flight', why: 'After 2u/g the ball is back at the hand: that is where it ends, not how high it went.', misconceptionId: 'whole-flight-height' },
        ],
      });
    }
    const u = rng.pick(RETURNS);
    const T = (2 * u) / G;
    return numeric({
      prompt: `${who} throws a ball straight up at ${u} m/s and catches it at the same height. How long is the ball in the air, in s?`,
      conventions,
      hints: ['The rise takes u/g; the fall back takes just as long.'],
      working: [
        { title: 'Formula', text: '$0 = uT - \\tfrac{1}{2}gT^2 \\Rightarrow T = \\dfrac{2u}{g}$' },
        { title: 'Substitute', text: `$T = \\dfrac{2\\times${u}}{${G}}$` },
        { title: 'Answer', text: `$T = ${t3(T)}\\ \\text{s}$` },
      ],
      explanation: 'With no air resistance the fall mirrors the rise: same time, and the ball comes back at the speed it was thrown.',
      exact: T,
      unit: 's',
      errors: [{ value: u / G, mistake: 'Gave the time to the top', why: 'u/g is only the rise; the fall back takes as long again.', key: true, misconceptionId: 'time-to-top' }],
    });
  },
  verify: (q) => {
    const u = readNumbers(q.prompt)[0]!;
    const g = gOf(q);
    if (q.unit === 'm') return agrees(q, untilStop(u, g).x, 1e-6);
    // Back at the hand: the first return to x = 0 after leaving it.
    return agrees(q, timeToReach(u, -g, 0, 1e-12), 1e-5);
  },
};

const ROOFS: { u: number; t: number }[] = [];
for (const u of [4.9, 9.8, 14.7, 19.6])
  for (const t of [2, 3, 4, 5, 6]) {
    const h = (G / 2) * t * t - u * t;
    const drop = Math.sqrt((2 * h) / G);
    const down = (-u + Math.sqrt(u * u + 2 * G * h)) / G;
    if (h > 5 && h <= 100 && farFrom(t, [drop, (2 * u) / G, down])) ROOFS.push({ u, t });
  }

export const ballFromRoof: Template<NumericQuestion> = {
  ...meta('ball-from-roof', 'free-fall', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { u, t } = rng.pick(ROOFS);
    const who = rng.pick(NAMES);
    const h = Number((0.5 * G * t * t - u * t).toFixed(2));
    const k = Number((u / (G / 2)).toFixed(6));
    const m = Number((h / (G / 2)).toFixed(6));
    return numeric({
      prompt: `From the edge of a flat rooftop ${n(h, 2)} m above the ground, ${who} throws a ball straight up at ${u} m/s. The ball rises, then falls past the roof edge to the ground below. How long after the throw does it hit the ground, in s?`,
      conventions: ['Take upwards as positive.', G_NOTE, sig3],
      hints: ['Take the roof edge as the origin: the ground is at x = −h.', 'Solve −h = ut − ½gt² for the positive root.'],
      working: [
        { title: 'Equation', text: `$-${nt(h, 2)} = ${u}t - \\tfrac{1}{2}(${G})t^2 \\Rightarrow ${nt(G / 2)}t^2 - ${u}t - ${nt(h, 2)} = 0$` },
        { title: 'Simplify', text: `Divide by ${nt(G / 2)}: $t^2 - ${k === 1 ? '' : k}t - ${m} = 0$, so $(t - ${t})(t + ${nt(m / t)}) = 0$` },
        { title: 'Answer', text: `$t = ${t3(t)}\\ \\text{s}$ (the negative root is not physical)` },
      ],
      explanation: 'One equation covers the whole flight, up and down, because the acceleration is −g throughout.',
      exact: t,
      unit: 's',
      errors: [
        { value: Math.sqrt((2 * h) / G), mistake: 'Treated the ball as dropped from rest', why: 'The ball first goes up at u, so it takes longer to land.', key: true, misconceptionId: 'dropped-for-thrown' },
        { value: (2 * u) / G, mistake: 'Gave the time to come back to the roof edge', why: 'After 2u/g the ball is only back at the launch height; it still has h to fall.', misconceptionId: 'launch-level-time' },
        { value: (-u + Math.sqrt(u * u + 2 * G * h)) / G, mistake: 'Took the throw as downwards', why: 'With up positive the initial velocity is +u and the displacement is −h.', misconceptionId: 'g-sign' },
      ],
    });
  },
  verify: (q) => {
    const [h, u] = readNumbers(q.prompt);
    const g = gOf(q);
    return agrees(q, timeToReach(u!, -g, -h!), 1e-5);
  },
};

export const oddRatio: Template<McqQuestion> = {
  ...meta('odd-ratio', 'free-fall', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const k = rng.pick([2, 3, 4, 5, 6, 7] as const);
    const d = 0.5 * G;
    const m = (x: number) => `${n(x, 2)} m`;
    return mcq(
      rng,
      {
        prompt: `A stone dropped from rest from a high bridge falls ${n(d, 2)} m in the first second. How far does it fall during the ${ord(k)} second?`,
        conventions: [G_NOTE],
        hints: ['From rest, the distance from the start grows as t².', 'The distances in successive seconds go 1 : 3 : 5 : 7 …'],
        working: [
          { title: 'From the start', text: `After ${k} s: $${k}^2\\times${nt(d, 2)}$ m; after ${k - 1} s: $${k - 1}^2\\times${nt(d, 2)}$ m` },
          { title: 'Difference', text: `$(${k * k} - ${(k - 1) ** 2})\\times${nt(d, 2)} = ${2 * k - 1}\\times${nt(d, 2)} = ${nt((2 * k - 1) * d, 2)}$ m` },
        ],
        explanation: 'Successive seconds of a fall from rest cover distances in the ratio of the odd numbers 1 : 3 : 5 : 7 …',
        correct: m((2 * k - 1) * d),
        errors: [
          { value: m(k * k * d), mistake: `Gave the total fall in ${k} seconds`, why: 'k² × 4.9 m is the distance from the start; the question asks for one second only.', key: true, misconceptionId: 'odd-ratio-squares' },
          { value: m(k * d), mistake: 'Took the distance in each second as proportional to its number', why: 'The speed grows steadily, so successive seconds go 1 : 3 : 5, not 1 : 2 : 3.', misconceptionId: 'linear-fall' },
          { value: m((2 * k + 1) * d), mistake: 'Counted one second too many', why: `The ${ord(k)} second is the ${ord(k)} odd number, ${2 * k - 1}.`, misconceptionId: 'interval-count' },
        ],
      },
      { correct: (2 * k - 1) * d, of: lead },
    );
  },
  verify: (q) => {
    const k = readNumbers(q.prompt)[1]!;
    const g = gOf(q);
    const fall = march(0, () => g, k).x - march(0, () => g, k - 1).x;
    return near(lead(chosen(q)), fall, 0.002);
  },
};

// ---------------------------------------------------------------- stopping-distance

const BRAKE: { V: number; a: number }[] = [];
for (const V of [36, 54, 72, 90, 108])
  for (const a of [2, 2.5, 4, 5, 8]) {
    const u = kmh(V);
    const d = (u * u) / (2 * a);
    if (tidy(d, 1) && farFrom(d, [(u * u) / a, (V * V) / (2 * a), u / a])) BRAKE.push({ V, a });
  }

export const stoppingDistance: Template<NumericQuestion> = {
  ...meta('stopping-distance', 'stopping-distance', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { V, a } = rng.pick(BRAKE);
    const u = kmh(V);
    const d = (u * u) / (2 * a);
    return numeric({
      prompt: `A car is moving at ${V} km/h on a straight, level road when the driver brakes. The brakes give a steady deceleration of ${a} m/s². How far does the car travel after the brakes are applied, in m?`,
      conventions: ['1 km/h = 5/18 m/s.', sig3],
      hints: ['Convert the speed to m/s.', 'The car stops, so v = 0 in v² = u² − 2ad.'],
      working: [
        { title: 'Convert', text: `$u = ${V}\\times\\dfrac{5}{18} = ${nt(u)}\\ \\text{m/s}$` },
        { title: 'Formula', text: `$d = \\dfrac{u^2}{2a} = \\dfrac{${nt(u)}^2}{2\\times${a}}$` },
        { title: 'Answer', text: `$d = ${t3(d)}\\ \\text{m}$` },
      ],
      explanation: 'The braking distance grows as the square of the speed: twice as fast needs four times the distance.',
      exact: d,
      unit: 'm',
      errors: [
        { value: (u * u) / a, mistake: 'Left out the 2', why: 'From v² = u² − 2ad with v = 0, d = u²/(2a).', key: true, misconceptionId: 'forgot-two' },
        { value: (V * V) / (2 * a), mistake: 'Left the speed in km/h', why: 'With a in m/s², u must be in m/s.', misconceptionId: 'unit-slip' },
        { value: u / a, mistake: 'Gave the time to stop', why: 'u/a is a time in seconds, not a distance.', misconceptionId: 'time-for-distance' },
      ],
    });
  },
  verify: (q) => {
    const [V, a] = readNumbers(q.prompt);
    return agrees(q, untilStop((V! * 1000) / 3600, a!).x, 1e-6);
  },
};

const REACT: { V: number; tr: number; a: number }[] = [];
for (const V of [36, 54, 72, 90])
  for (const tr of [0.5, 0.6, 0.7, 0.8, 1])
    for (const a of [4, 5, 8]) {
      const u = kmh(V);
      const d = u * tr + (u * u) / (2 * a);
      if (tidy(d, 1) && farFrom(d, [(u * u) / (2 * a), u * tr + (u * u) / a])) REACT.push({ V, tr, a });
    }

export const reactionDistance: Template<NumericQuestion> = {
  ...meta('reaction-distance', 'stopping-distance', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { V, tr, a } = rng.pick(REACT);
    const who = rng.pick(NAMES);
    const u = kmh(V);
    const react = u * tr;
    const brake = (u * u) / (2 * a);
    return numeric({
      prompt: `${who} is driving at ${V} km/h on a straight road and sees a cow step out ahead. ${who}’s reaction time is ${tr} s, and the brakes then give a steady deceleration of ${a} m/s². What is the total stopping distance from the moment the cow is seen, in m?`,
      conventions: ['1 km/h = 5/18 m/s.', sig3],
      hints: ['During the reaction time the car still moves at full speed.', 'Then add the braking distance u²/(2a).'],
      working: [
        { title: 'Convert', text: `$u = ${V}\\times\\dfrac{5}{18} = ${nt(u)}\\ \\text{m/s}$` },
        { title: 'Reaction distance', text: `$u t_r = ${nt(u)}\\times${tr} = ${nt(react)}\\ \\text{m}$` },
        { title: 'Braking distance', text: `$\\dfrac{u^2}{2a} = \\dfrac{${nt(u)}^2}{2\\times${a}} = ${nt(brake)}\\ \\text{m}$` },
        { title: 'Answer', text: `$d = ${nt(react)} + ${nt(brake)} = ${t3(react + brake)}\\ \\text{m}$` },
      ],
      explanation: 'The total stopping distance is the thinking distance plus the braking distance.',
      exact: react + brake,
      unit: 'm',
      errors: [
        { value: brake, mistake: 'Left out the reaction distance', why: 'The car keeps its full speed until the brakes act.', key: true, misconceptionId: 'reaction-ignored' },
        { value: react + (u * u) / a, mistake: 'Left out the 2 in the braking distance', why: 'The braking distance is u²/(2a).', misconceptionId: 'forgot-two' },
      ],
    });
  },
  verify: (q) => {
    const [V, tr, a] = readNumbers(q.prompt);
    const u = (V! * 1000) / 3600;
    return agrees(q, march(u, () => 0, tr!).x + untilStop(u, a!).x, 1e-6);
  },
};

const RATIO: { V1: number; k: number; d: number }[] = [];
for (const V1 of [30, 40, 50, 60])
  for (const k of [0.5, 1.5, 2, 3])
    for (const d of [6, 8, 10, 12, 15, 20, 25])
      if (Number.isInteger(V1 * k) && V1 * k <= 120) RATIO.push({ V1, k, d });

export const stoppingRatio: Template<McqQuestion> = {
  ...meta('stopping-ratio', 'stopping-distance', 'medium'),
  // v2 (examiner, XI-2): the "same distance" error explains a slower start as well as a faster one.
  version: 2,
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { V1, k, d } = rng.pick(RATIO);
    const V2 = V1 * k;
    const m = (x: number) => `${n(x, 2)} m`;
    return mcq(
      rng,
      {
        prompt: `A car braking from ${V1} km/h on a dry, straight road stops in ${d} m once the brakes act. With the same steady deceleration, what would the braking distance be from ${V2} km/h?`,
        hints: ['Braking distance d = u²/(2a).', 'With a fixed, d grows as u².'],
        working: [
          { title: 'Ratio', text: `$\\dfrac{d_2}{d_1} = \\left(\\dfrac{u_2}{u_1}\\right)^2 = \\left(\\dfrac{${V2}}{${V1}}\\right)^2 = ${nt(k * k, 4)}$` },
          { title: 'Answer', text: `$d_2 = ${nt(k * k, 4)}\\times${d} = ${nt(k * k * d, 2)}$ m` },
        ],
        explanation: 'The kinetic energy to remove grows as u², and the brakes remove it at a fixed rate per metre.',
        correct: m(k * k * d),
        errors: [
          { value: m(k * d), mistake: 'Scaled the distance with the speed', why: 'd = u²/(2a): the distance goes as the square of the speed.', key: true, misconceptionId: 'stopping-linear' },
          { value: m(d), mistake: 'Kept the same distance', why: `With the same brakes, the distance still depends on the speed: a ${k > 1 ? 'faster car needs more' : 'slower car needs less'} distance to stop.`, misconceptionId: 'stopping-fixed' },
          { value: m(Math.sqrt(k) * d), mistake: 'Scaled with the square root of the speed', why: 'It is the speed that goes as the square root of the distance, not the other way.', misconceptionId: 'stopping-root' },
        ],
      },
      { correct: k * k * d, of: lead },
    );
  },
  verify: (q) => {
    const [V1, d, V2] = readNumbers(q.prompt);
    const u1 = (V1! * 1000) / 3600;
    const a = (u1 * u1) / (2 * d!);
    // The deceleration that stops the car in d metres from V1, then applied from V2.
    if (Math.abs(untilStop(u1, a).x - d!) > 1e-6) return false;
    return near(lead(chosen(q)), untilStop((V2! * 1000) / 3600, a).x, 1e-6);
  },
};

export const uniformTemplates: Template[] = [finalVelocity, distanceAccelerating, vSquared, nthSecond, dropTime, throwUp, ballFromRoof, oddRatio, stoppingDistance, reactionDistance, stoppingRatio] as Template[];
