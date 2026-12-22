import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, Art, art, farFrom, march, meta, n, NAMES, nt, numeric, readNumbers, t3, tidy } from './kit';

/**
 * The second law, impulse and the conservation of momentum (concepts `second-law`, `impulse`,
 * `momentum-conservation`; reprint 4.5 and 4.7). Values are chosen so every answer works by hand (XI-3 Ruling 3) and
 * no named mistake lands within 1.5% of the answer (Ruling 6). `verify` reads the printed numbers back and checks the
 * answer a second way: a force is checked by stepping the motion it causes (`march`), an impulse by the signed
 * momenta before and after, and a conservation answer by adding the momenta before and after.
 */

// ---------------------------------------------------------------- second-law

const VEHICLES = [
  { what: 'car', masses: [800, 900, 1000, 1200, 1500] },
  { what: 'loaded auto-rickshaw', masses: [400, 450, 500, 600] },
  { what: 'minibus', masses: [2500, 3000, 4000] },
] as const;

const SPEED_UPS: { u: number; v: number; t: number }[] = [];
for (const u of [2, 4, 5, 6, 8, 10, 12])
  for (const v of [8, 10, 12, 14, 15, 16, 18, 20, 24, 25])
    for (const t of [2, 3, 4, 5, 6, 8, 10]) if (v > u && tidy((v - u) / t, 2) && farFrom(v - u, [v])) SPEED_UPS.push({ u, v, t });

export const forceFromAccel: Template<NumericQuestion> = {
  ...meta('force-from-accel', 'second-law', 'easy'),
  // v2: answers from 10⁴ N are written as powers of ten, in the house style (23 Dec).
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const scene = rng.pick(VEHICLES);
    const m = rng.pick(scene.masses);
    const { u, v, t } = rng.pick(SPEED_UPS);
    const F = (m * (v - u)) / t;
    return numeric({
      prompt: `${Art(m)} ${m} kg ${scene.what} speeds up steadily along a straight, level road from ${u} m/s to ${v} m/s in ${t} s. What net force acts on it, in N?`,
      hints: ['F = ma, with a = (v − u)/t.', 'Or F = (change in momentum)/(time).'],
      working: [
        { title: 'Formula', text: '$F = ma = \\dfrac{m(v - u)}{t}$' },
        { title: 'Substitute', text: `$F = \\dfrac{${m}\\times(${v} - ${u})}{${t}}\\ \\text{N}$` },
        { title: 'Answer', text: `$F = ${t3(F)}\\ \\text{N}$` },
      ],
      explanation: 'The net force sets the rate of change of momentum; it does not depend on the speed itself.',
      exact: F,
      unit: 'N',
      errors: [
        { value: (m * v) / t, mistake: 'Used the final speed instead of the change in speed', why: `The ${scene.what} already had ${u} m/s; only the gain of ${v - u} m/s needs the force.`, key: true, misconceptionId: 'u-dropped' },
        { value: m * (v - u), mistake: 'Gave the change in momentum', why: 'm(v − u) is the impulse in N s; divide by the time to get the force.', misconceptionId: 'impulse-for-force' },
        { value: m * (v - u) * t, mistake: 'Multiplied by the time', why: 'Force is change in momentum per unit time: divide by t.', misconceptionId: 'time-multiplied' },
      ],
    });
  },
  verify: (q) => {
    const [m, u, v, t] = readNumbers(q.prompt);
    // The force must take the body from u to v in t when the motion is stepped through time.
    return q.exact !== undefined && Math.abs(march(u!, q.exact / m!, t!).v - v!) < 1e-6 && agrees(q, q.exact);
  },
};

// ---------------------------------------------------------------- impulse

const BALLS = [
  { what: 'rubber ball', masses: [0.1, 0.2, 0.25] },
  { what: 'football', masses: [0.4, 0.45] },
  { what: 'hockey ball', masses: [0.16] },
] as const;

const REBOUNDS: { u: number; v: number }[] = [];
for (const u of [4, 5, 6, 8, 10, 12, 15, 20]) for (const v of [2, 3, 4, 5, 6, 8, 10, 12]) if (v < u && farFrom(u + v, [u - v, u])) REBOUNDS.push({ u, v });

export const impulseRebound: Template<NumericQuestion> = {
  ...meta('impulse-rebound', 'impulse', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const ball = rng.pick(BALLS);
    const m = rng.pick(ball.masses);
    const { u, v } = rng.pick(REBOUNDS);
    const J = m * (u + v);
    return numeric({
      prompt: `${Art(m)} ${m} kg ${ball.what} hits a wall at ${u} m/s and bounces straight back at ${v} m/s. Taking the direction away from the wall as positive, what impulse does the wall give the ball, in N s?`,
      hints: ['Impulse = change in momentum = m v_after − m v_before, with signs.', `Before the impact the velocity is −${u} m/s.`],
      working: [
        { title: 'Formula', text: '$J = \\Delta p = m v - m u$' },
        { title: 'Substitute', text: `$J = ${m}\\times(${v}) - ${m}\\times(-${u}) = ${nt(m * v)} + ${nt(m * u)}$` },
        { title: 'Answer', text: `$J = ${t3(J)}\\ \\text{N s}$` },
      ],
      explanation: 'The wall must first stop the ball and then send it back, so the two momenta add.',
      exact: J,
      unit: 'N s',
      errors: [
        { value: m * (v - u), mistake: 'Subtracted the speeds', why: 'The velocity reverses: before the impact it is negative, so Δp = m(v + u).', key: true, misconceptionId: 'rebound-sign' },
        { value: m * u, mistake: 'Counted only the stopping', why: 'The wall also sends the ball back at v, which needs m v more.', misconceptionId: 'incoming-only' },
      ],
    });
  },
  verify: (q) => {
    const [m, u, v] = readNumbers(q.prompt);
    const before = m! * -u!;
    const after = m! * v!;
    return agrees(q, after - before);
  },
};

const BAT_BALLS: { m: number; u: number; v: number; ms: number }[] = [];
for (const m of [0.16, 0.2, 0.25])
  for (const u of [15, 20, 25, 30])
    for (const v of [20, 25, 30, 35, 40])
      for (const ms of [2, 4, 5, 8, 10]) {
        const F = (m * (u + v)) / (ms / 1000);
        if (tidy(F, 1) && farFrom(F, [(m * (v - u)) / (ms / 1000)])) BAT_BALLS.push({ m, u, v, ms });
      }

export const batForce: Template<NumericQuestion> = {
  ...meta('bat-force', 'impulse', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, u, v, ms } = rng.pick(BAT_BALLS);
    const dt = ms / 1000;
    const F = (m * (u + v)) / dt;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${Art(m)} ${m} kg ball reaches ${who}’s bat at ${u} m/s and leaves it at ${v} m/s, straight back along the same line. The ball is in contact with the bat for ${ms} ms. Taking the direction in which the ball leaves as positive, what is the average force of the bat on the ball, in N?`,
      hints: ['Average force = change in momentum ÷ contact time.', `Before the hit the velocity is −${u} m/s; ${ms} ms = ${n(dt, 3)} s.`],
      working: [
        { title: 'Change in momentum', text: `$\\Delta p = m v - m u = ${m}\\times${v} - ${m}\\times(-${u}) = ${nt(m * (u + v))}\\ \\text{N s}$` },
        { title: 'Force', text: `$F = \\dfrac{\\Delta p}{\\Delta t} = \\dfrac{${nt(m * (u + v))}}{${nt(dt, 3)}}$` },
        { title: 'Answer', text: `$F = ${t3(F)}\\ \\text{N}$` },
      ],
      explanation: 'A short contact time turns a modest change in momentum into a large average force.',
      exact: F,
      unit: 'N',
      errors: [
        { value: (m * (v - u)) / dt, mistake: 'Subtracted the speeds', why: 'The ball reverses, so the change in momentum is m(v + u).', key: true, misconceptionId: 'rebound-sign' },
        { value: m * (u + v), mistake: 'Gave the impulse', why: 'm(u + v) is in N s; divide by the contact time to get the force.', misconceptionId: 'impulse-for-force' },
        { value: (m * (u + v)) / ms, mistake: 'Left the time in milliseconds', why: `${ms} ms is ${n(dt, 3)} s.`, misconceptionId: 'unit-slip' },
      ],
    });
  },
  verify: (q) => {
    const [m, u, v, ms] = readNumbers(q.prompt);
    const dp = m! * v! - m! * -u!;
    return agrees(q, dp / (ms! / 1000));
  },
};

// ---------------------------------------------------------------- momentum-conservation

const RIFLES: { M: number; g: number; v: number }[] = [];
for (const M of [3, 4, 5, 6])
  for (const g of [10, 12, 15, 20, 25])
    for (const v of [300, 400, 450, 500, 600]) {
      const V = (g * v) / (1000 * M);
      if (tidy(V, 2) && V >= 0.5) RIFLES.push({ M, g, v });
    }
const THROWS: { M: number; m: number; v: number }[] = [];
for (const M of [40, 45, 50, 55, 60])
  for (const m of [1, 2, 3, 4, 5])
    for (const v of [4, 5, 6, 8, 10]) {
      const V = (m * v) / M;
      if (tidy(V, 2) && farFrom(V, [v])) THROWS.push({ M, m, v });
    }

export const recoil: Template<NumericQuestion> = {
  ...meta('recoil', 'momentum-conservation', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const { M, g, v } = rng.pick(RIFLES);
      const m = g / 1000;
      const V = (m * v) / M;
      return numeric({
        prompt: `${Art(M)} ${M} kg rifle, free to move, fires ${art(g)} ${g} g bullet horizontally at ${v} m/s. With what speed does the rifle recoil, in m/s?`,
        hints: ['Before firing the total momentum is zero, and it stays zero.', `Change the bullet’s mass to kilograms: ${g} g = ${n(m, 3)} kg.`],
        working: [
          { title: 'Conservation', text: '$0 = m v - M V$, so $V = \\dfrac{m v}{M}$' },
          { title: 'Substitute', text: `$V = \\dfrac{${nt(m, 3)}\\times${v}}{${M}}$` },
          { title: 'Answer', text: `$V = ${t3(V)}\\ \\text{m/s}$` },
        ],
        explanation: 'The rifle and the bullet get equal and opposite momenta; the far heavier rifle moves far more slowly.',
        exact: V,
        unit: 'm/s',
        errors: [
          { value: (M * v) / m, mistake: 'Inverted the mass ratio', why: 'Equal momenta mean the heavier body moves more slowly: V = mv/M.', key: true, misconceptionId: 'recoil-ratio' },
          { value: (g * v) / M, mistake: 'Left the bullet’s mass in grams', why: `${g} g = ${n(m, 3)} kg; the rifle’s mass is in kilograms.`, misconceptionId: 'unit-slip' },
          { value: v, mistake: 'Gave the rifle the bullet’s speed', why: 'Only the momenta are equal in size, not the speeds.', misconceptionId: 'same-speed' },
        ],
      });
    }
    const { M, m, v } = rng.pick(THROWS);
    const V = (m * v) / M;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who}, of mass ${M} kg, stands at rest on smooth ice and throws ${art(m)} ${m} kg ball horizontally at ${v} m/s. With what speed does ${who} slide backwards, in m/s?`,
      hints: ['On smooth ice no horizontal force acts from outside, so the total momentum stays zero.'],
      working: [
        { title: 'Conservation', text: '$0 = m v - M V$, so $V = \\dfrac{m v}{M}$' },
        { title: 'Substitute', text: `$V = \\dfrac{${m}\\times${v}}{${M}}$` },
        { title: 'Answer', text: `$V = ${t3(V)}\\ \\text{m/s}$` },
      ],
      explanation: 'The push that sends the ball forwards is matched by the ball’s push back on the thrower.',
      exact: V,
      unit: 'm/s',
      errors: [
        { value: (M * v) / m, mistake: 'Inverted the mass ratio', why: 'Equal momenta mean the heavier body moves more slowly: V = mv/M.', key: true, misconceptionId: 'recoil-ratio' },
        { value: v, mistake: 'Gave the thrower the ball’s speed', why: 'Only the momenta are equal in size, not the speeds.', misconceptionId: 'same-speed' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [M, m, v] = q.prompt.includes(' g bullet') ? [nums[0]!, nums[1]! / 1000, nums[2]!] : [nums[0]!, nums[1]!, nums[2]!];
    // Momentum before (zero) must equal momentum after, m v + M(−V).
    return q.exact !== undefined && Math.abs(m * v + M * -q.exact) < 1e-9 * m * v && agrees(q, q.exact);
  },
};

type Couple = { m1: number; u1: number; m2: number; u2: number; towards: boolean };
const COUPLES: Couple[] = [];
for (const m1 of [1, 2, 3, 4, 5, 6])
  for (const m2 of [1, 2, 3, 4, 5, 6])
    for (const u1 of [2, 3, 4, 5, 6, 8])
      for (const u2 of [1, 2, 3, 4])
        for (const towards of [true, false]) {
          if (m1 === m2 || (!towards && u2 >= u1)) continue;
          const v = (m1 * u1 + (towards ? -1 : 1) * m2 * u2) / (m1 + m2);
          const wrong = towards
            ? [(m1 * u1 + m2 * u2) / (m1 + m2), (u1 - u2) / 2, (m1 * u1 - m2 * u2) / m1]
            : [(u1 + u2) / 2, (m1 * u1 - m2 * u2) / (m1 + m2), (m1 * u1) / (m1 + m2)];
          if (v !== 0 && tidy(v, 2) && farFrom(v, wrong)) COUPLES.push({ m1, u1, m2, u2, towards });
        }

export const stickTogether: Template<NumericQuestion> = {
  ...meta('stick-together', 'momentum-conservation', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m1, u1, m2, u2, towards } = rng.pick(COUPLES);
    const s = towards ? -1 : 1;
    const v = (m1 * u1 + s * m2 * u2) / (m1 + m2);
    const other = towards ? `moving towards it at ${u2} m/s` : `moving the same way at ${u2} m/s`;
    return numeric({
      prompt: `On a straight, smooth track, ${art(m1)} ${m1} kg trolley moving at ${u1} m/s runs into ${art(m2)} ${m2} kg trolley ${other}. They couple together and move off as one. Taking the first trolley’s direction of motion as positive, what is their common velocity just after, in m/s? Give it with its sign.`,
      hints: ['Total momentum before = total momentum after; give each velocity its sign.', towards ? `The second trolley’s velocity is −${u2} m/s.` : `Both velocities are positive.`],
      working: [
        { title: 'Conservation', text: '$m_1u_1 + m_2u_2 = (m_1 + m_2)v$' },
        { title: 'Substitute', text: `$v = \\dfrac{${m1}\\times${u1} + ${m2}\\times(${towards ? '-' : ''}${u2})}{${m1} + ${m2}} = \\dfrac{${nt(m1 * u1 + s * m2 * u2)}}{${m1 + m2}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$${v < 0 ? ': the pair moves off in the negative direction' : ''}` },
      ],
      explanation: 'Momentum is a vector: along a line it is added with signs, and the joined trolleys share the total.',
      exact: v,
      unit: 'm/s',
      errors: towards
        ? [
            { value: (m1 * u1 + m2 * u2) / (m1 + m2), mistake: 'Added the momenta as if both moved the same way', why: `The second trolley moves towards the first, so its velocity is −${u2} m/s.`, key: true, misconceptionId: 'direction-ignored' },
            { value: (u1 - u2) / 2, mistake: 'Averaged the velocities', why: 'The heavier trolley counts for more: weight each velocity by its mass.', misconceptionId: 'average-velocities' },
            { value: (m1 * u1 - m2 * u2) / m1, mistake: 'Divided by one mass', why: 'After coupling both trolleys move together: divide by m₁ + m₂.', misconceptionId: 'mass-not-total' },
          ]
        : [
            { value: (u1 + u2) / 2, mistake: 'Averaged the velocities', why: 'The heavier trolley counts for more: weight each velocity by its mass.', key: true, misconceptionId: 'average-velocities' },
            { value: (m1 * u1 - m2 * u2) / (m1 + m2), mistake: 'Subtracted the second momentum', why: 'Both trolleys move the same way, so both momenta are positive.', misconceptionId: 'direction-ignored' },
            { value: (m1 * u1) / (m1 + m2), mistake: 'Left out the second trolley’s momentum', why: `It was already moving at ${u2} m/s, so it brings m₂u₂ as well.`, misconceptionId: 'second-momentum-dropped' },
          ],
    });
  },
  verify: (q) => {
    const [m1, u1, m2, u2] = readNumbers(q.prompt);
    const v2 = q.prompt.includes('towards it') ? -u2! : u2!;
    if (q.exact === undefined) return false;
    // Momentum before must equal momentum after.
    return Math.abs(m1! * u1! + m2! * v2 - (m1! + m2!) * q.exact) < 1e-9 && agrees(q, q.exact);
  },
};

export const lawTemplates: Template[] = [forceFromAccel, impulseRebound, batForce, recoil, stickTogether] as Template[];
