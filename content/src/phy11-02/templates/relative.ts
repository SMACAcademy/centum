import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, farFrom, kmh, march, meta, numeric, nt, readNumbers, sig3, t3, tidy, timeToReach } from './kit';

/**
 * Relative velocity in one dimension (concept `relative-velocity-1d`): an Entrance extra (JEE Main, JEE Advanced,
 * NEET), in neither the CBSE lines nor the reprint body, so these templates carry no cbse11 and sit only in the
 * optional Entrance form level. `verify` follows both bodies in the ground frame, step by step, and finds the moment
 * the stated event happens; it never uses the relative-speed formula the generator used.
 */

const KMH = [36, 54, 72, 90, 108] as const;
const LENGTHS = [100, 120, 150, 180, 200, 250] as const;
const convert = '1 km/h = 5/18 m/s.';

const CROSS: { L1: number; L2: number; V1: number; V2: number }[] = [];
for (const L1 of LENGTHS)
  for (const L2 of LENGTHS)
    for (const V1 of KMH)
      for (const V2 of KMH) {
        if (V1 === V2) continue;
        const u1 = kmh(V1);
        const u2 = kmh(V2);
        const t = (L1 + L2) / (u1 + u2);
        if (tidy(t, 1) && farFrom(t, [(L1 + L2) / Math.abs(u1 - u2), L1 / (u1 + u2), (L1 + L2) / (V1 + V2)])) CROSS.push({ L1, L2, V1, V2 });
      }

export const trainsCross: Template<NumericQuestion> = {
  ...meta('trains-cross', 'relative-velocity-1d', 'medium', true),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { L1, L2, V1, V2 } = rng.pick(CROSS);
    const u1 = kmh(V1);
    const u2 = kmh(V2);
    const t = (L1 + L2) / (u1 + u2);
    return numeric({
      prompt: `Two trains, ${L1} m and ${L2} m long, run on parallel straight tracks towards each other at ${V1} km/h and ${V2} km/h. How long do they take to pass each other completely, from the moment their fronts meet, in s?`,
      conventions: [convert, sig3],
      hints: ['Work in the frame of one train: the other comes at the sum of the speeds.', 'To pass completely, it must cover both lengths.'],
      working: [
        { title: 'Relative speed', text: `$v_{rel} = ${nt(u1)} + ${nt(u2)} = ${nt(u1 + u2)}\\ \\text{m/s}$ (towards each other)` },
        { title: 'Distance', text: `$${L1} + ${L2} = ${L1 + L2}$ m` },
        { title: 'Answer', text: `$t = \\dfrac{${L1 + L2}}{${nt(u1 + u2)}} = ${t3(t)}\\ \\text{s}$` },
      ],
      explanation: 'Seen from one train, the other moves at v₁ + v₂ and must slide its whole length past the first one.',
      exact: t,
      unit: 's',
      errors: [
        { value: (L1 + L2) / Math.abs(u1 - u2), mistake: 'Subtracted the speeds', why: 'Moving towards each other, the relative speed is the sum.', key: true, misconceptionId: 'relative-sum' },
        { value: L1 / (u1 + u2), mistake: 'Used one train’s length only', why: 'The rear of each train must pass the rear of the other: both lengths count.', misconceptionId: 'one-length' },
        { value: (L1 + L2) / (V1 + V2), mistake: 'Left the speeds in km/h', why: 'With lengths in metres, speeds must be in m/s.', misconceptionId: 'unit-slip' },
      ],
    });
  },
  verify: (q) => {
    const [L1, L2, V1, V2] = readNumbers(q.prompt);
    // Ground frame: the fronts meet at x = 0 at t = 0; the rears start at −L1 (moving +) and +L2 (moving −).
    const u1 = (V1! * 1000) / 3600;
    const u2 = (V2! * 1000) / 3600;
    const gap = (t: number) => L2! - u2 * t - (-L1! + u1 * t);
    let lo = 0;
    let hi = 1000;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (gap(mid) > 0) lo = mid;
      else hi = mid;
    }
    return agrees(q, lo, 1e-6);
  },
};

const PASS: { L1: number; L2: number; V1: number; V2: number }[] = [];
for (const L1 of LENGTHS)
  for (const L2 of LENGTHS)
    for (const V1 of KMH)
      for (const V2 of KMH) {
        if (V1 <= V2) continue;
        const u1 = kmh(V1);
        const u2 = kmh(V2);
        const t = (L1 + L2) / (u1 - u2);
        if (tidy(t, 1) && t <= 200 && farFrom(t, [(L1 + L2) / (u1 + u2), L2 / (u1 - u2), (L1 + L2) / u1])) PASS.push({ L1, L2, V1, V2 });
      }

export const overtake: Template<NumericQuestion> = {
  ...meta('overtake', 'relative-velocity-1d', 'medium', true),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { L1, L2, V1, V2 } = rng.pick(PASS);
    const u1 = kmh(V1);
    const u2 = kmh(V2);
    const t = (L1 + L2) / (u1 - u2);
    return numeric({
      prompt: `A ${L1} m express train at ${V1} km/h overtakes a ${L2} m goods train moving at ${V2} km/h in the same direction on a parallel straight track. How long does the overtaking take, from the moment the express’s front reaches the goods train’s rear until its rear passes the goods train’s front, in s?`,
      conventions: [convert, sig3],
      hints: ['In the goods train’s frame, the express moves at v₁ − v₂.', 'It must gain both lengths on the goods train.'],
      working: [
        { title: 'Relative speed', text: `$v_{rel} = ${nt(u1)} - ${nt(u2)} = ${nt(u1 - u2)}\\ \\text{m/s}$` },
        { title: 'Distance', text: `$${L1} + ${L2} = ${L1 + L2}$ m` },
        { title: 'Answer', text: `$t = \\dfrac{${L1 + L2}}{${nt(u1 - u2)}} = ${t3(t)}\\ \\text{s}$` },
      ],
      explanation: 'Moving the same way, only the difference of the speeds closes the gap.',
      exact: t,
      unit: 's',
      errors: [
        { value: (L1 + L2) / (u1 + u2), mistake: 'Added the speeds', why: 'Moving the same way, the express gains only v₁ − v₂ each second.', key: true, misconceptionId: 'relative-sum' },
        { value: L2 / (u1 - u2), mistake: 'Used only the goods train’s length', why: 'The express must also get its own length past the goods train’s front.', misconceptionId: 'one-length' },
        { value: (L1 + L2) / u1, mistake: 'Used the express’s speed over the ground', why: 'The goods train moves too; only the relative speed counts.', misconceptionId: 'ground-speed-used' },
      ],
    });
  },
  verify: (q) => {
    const [L1, V1, L2, V2] = readNumbers(q.prompt);
    const u1 = (V1! * 1000) / 3600;
    const u2 = (V2! * 1000) / 3600;
    // Ground frame: the goods train's rear at x = 0 and front at L2; the express's front at 0, its rear at −L1.
    const gap = (t: number) => L2! + u2 * t - (-L1! + u1 * t);
    let lo = 0;
    let hi = 2000;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (gap(mid) > 0) lo = mid;
      else hi = mid;
    }
    return agrees(q, lo, 1e-6);
  },
};

const CHASE: { V: number; a: number }[] = [];
for (const V of KMH) for (const a of [1, 2, 2.5, 4, 5]) if (tidy((2 * kmh(V)) / a, 1)) CHASE.push({ V, a });

export const catchUp: Template<NumericQuestion> = {
  ...meta('catch-up', 'relative-velocity-1d', 'complex', true),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { V, a } = rng.pick(CHASE);
    const v = kmh(V);
    const askTime = rng.bool();
    const t = (2 * v) / a;
    const lead = `A car speeding at a steady ${V} km/h along a straight highway passes a police jeep waiting at rest. At that instant the jeep sets off after it with a constant acceleration of ${a} m/s².`;
    const working = [
      { title: 'Positions', text: `Car: $x_c = ${nt(v)}t$; jeep: $x_j = \\tfrac{1}{2}(${a})t^2$` },
      { title: 'Catch up', text: `$x_j = x_c \\Rightarrow t = \\dfrac{2v}{a} = \\dfrac{2\\times${nt(v)}}{${a}} = ${t3(t)}\\ \\text{s}$` },
    ];
    if (askTime) {
      return numeric({
        prompt: `${lead} How long does the jeep take to catch the car, in s?`,
        conventions: [convert, sig3],
        hints: ['Write both positions from the same origin and clock.', 'The jeep catches the car when the positions are equal, not the speeds.'],
        working,
        explanation: 'When the speeds are equal (at v/a) the car is furthest ahead; the jeep catches up only at twice that time.',
        exact: t,
        unit: 's',
        errors: [{ value: v / a, mistake: 'Stopped when the speeds became equal', why: 'At that moment the gap is largest; the jeep has still to close it.', key: true, misconceptionId: 'equal-speed-catch' }],
      });
    }
    const x = v * t;
    return numeric({
      prompt: `${lead} How far does the jeep travel before it catches the car, in m?`,
      conventions: [convert, sig3],
      hints: ['First find when the positions are equal.', 'Then x = vt for the car (the jeep is at the same place).'],
      working: [...working, { title: 'Distance', text: `$x = ${nt(v)}\\times${t3(t)} = ${t3(x)}\\ \\text{m}$` }],
      explanation: 'At the catch the jeep has gone 2v²/a, four times the v²/(2a) it had covered when its speed first matched the car’s.',
      exact: x,
      unit: 'm',
      errors: [
        { value: (v * v) / (2 * a), mistake: 'Stopped when the speeds became equal (jeep’s distance)', why: 'At t = v/a the jeep has gone only v²/(2a) and the car is furthest ahead.', key: true, misconceptionId: 'equal-speed-catch' },
        { value: (v * v) / a, mistake: 'Stopped when the speeds became equal (car’s distance)', why: 'At t = v/a the gap is at its largest, not zero.', misconceptionId: 'equal-speed-catch' },
      ],
    });
  },
  verify: (q) => {
    const [V, a] = readNumbers(q.prompt);
    const v = (V! * 1000) / 3600;
    if (q.unit === 's') {
      const T = q.exact!;
      // At the stated time the jeep has just drawn level with the car, after having fallen behind.
      return T > v / a! && Math.abs(march(0, () => a!, T).x - v * T) < 1e-6 * v * T && agrees(q, T, 1e-9);
    }
    const t = timeToReach(0, a!, q.exact!);
    return Math.abs(v * t - q.exact!) < 1e-4 * q.exact! && agrees(q, q.exact!, 1e-9);
  },
};

export const relativeTemplates: Template[] = [trainsCross, overtake, catchUp] as Template[];
