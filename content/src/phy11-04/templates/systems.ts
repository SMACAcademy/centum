import type { CommonError, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, Art, art, CALCULATOR_NOTE, cosD, farFrom, G, G_NOTE, gOf, meta, n, NAMES, nt, numeric, readNumbers, sig3, sinD, solve2, t3, tanD, tidy } from './kit';

/**
 * Solving problems with connected bodies and lifts (concept `connected-bodies`; reprint 4.11 and the lift in 4.5), and
 * the JEE Advanced extra on pseudo forces (concept `pseudo-force`, no cbse11). Every prompt states g = 9.8 m/s²
 * (house rules §2), and every CBSE answer works by hand. `verify` writes F = ma for each body from the printed
 * numbers and solves the pair of equations by Cramer's rule; the pseudo-force items are re-solved in the ground's
 * frame, without any pseudo force.
 */

// ---------------------------------------------------------------- connected-bodies: the lift

type LiftCase = 'up-faster' | 'up-slower' | 'down-faster' | 'down-slower' | 'steady';
const LIFT_CASES: Record<LiftCase, { text: (a: number) => string; up: number }> = {
  'up-faster': { text: (a) => `is moving upwards and speeding up at ${a} m/s²`, up: 1 },
  'up-slower': { text: (a) => `is moving upwards and slowing down at ${a} m/s²`, up: -1 },
  'down-faster': { text: (a) => `is moving downwards and speeding up at ${a} m/s²`, up: -1 },
  'down-slower': { text: (a) => `is moving downwards and slowing down at ${a} m/s²`, up: 1 },
  steady: { text: (a) => `is moving upwards at a steady ${a} m/s`, up: 0 },
};

export const liftReading: Template<NumericQuestion> = {
  ...meta('lift-reading', 'connected-bodies', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const m = rng.pick([45, 50, 55, 60, 65, 75, 80] as const);
    const kase = rng.pick(Object.keys(LIFT_CASES) as LiftCase[]);
    // No 2 m/s² while accelerating: the lift lab's exam form, watch and predictions work 50 and 60 kg at ±2 m/s².
    const a = rng.pick(kase === 'steady' ? ([1.5, 2, 2.5, 3] as const) : ([0.8, 1.2, 1.5, 2.2, 2.5] as const));
    const { text, up } = LIFT_CASES[kase];
    const N = m * (G + up * a);
    const who = rng.pick(NAMES);
    // Slowing down, the acceleration is against the motion, so the wrong sign is the one the motion suggests; speeding
    // up, the motion and the acceleration agree, and the wrong sign is a plain sign slip.
    const slowing = kase === 'up-slower' || kase === 'down-slower';
    const errors: CommonError<number>[] =
      kase === 'steady'
        ? [
            { value: m * (G + a), mistake: 'Used the speed as if it were an acceleration', why: 'At a steady speed the acceleration is zero, so the scale reads mg.', key: true, misconceptionId: 'velocity-for-acceleration' },
            { value: m, mistake: 'Gave the mass instead of the weight', why: `The scale reads a force in newtons: mg = ${n(m * G, 1)} N.`, misconceptionId: 'mass-for-weight' },
          ]
        : [
            slowing
              ? { value: m * (G - up * a), mistake: 'Took the sign of a from the direction of motion', why: up > 0 ? 'The lift is slowing on the way down, so the acceleration points upwards and the floor must push harder than mg.' : 'The lift is slowing on the way up, so the acceleration points downwards and the floor pushes less than mg.', key: true, misconceptionId: 'lift-direction' }
              : { value: m * (G - up * a), mistake: 'Gave the acceleration the wrong sign', why: up > 0 ? 'Speeding up on the way up, the acceleration points upwards, so the floor must push harder than mg.' : 'Speeding up on the way down, the acceleration points downwards, so the floor pushes less than mg.', key: true, misconceptionId: 'lift-sign' },
            { value: m * G, mistake: 'Gave the weight', why: 'The lift is accelerating, so the normal force is not mg.', misconceptionId: 'acceleration-ignored' },
            { value: m * a, mistake: 'Gave only ma', why: 'The floor must also hold up the weight: N − mg = ma (up positive).', misconceptionId: 'weight-dropped' },
          ];
    return numeric({
      prompt: `${who}, of mass ${m} kg, stands on a weighing scale that reads in newtons, on the floor of a lift. The lift ${text(a)}. What does the scale read, in N?`,
      conventions: [G_NOTE, sig3],
      hints: ['The scale reads the normal force N on the feet.', 'Take up as positive: N − mg = ma, with a positive if the acceleration points up.'],
      working: [
        { title: 'Acceleration', text: kase === 'steady' ? 'Steady speed, so $a = 0$.' : `$a = ${up > 0 ? '+' : '-'}${a}$ m/s² (up positive): ${up > 0 ? 'upwards' : 'downwards'}.` },
        { title: 'Second law', text: `$N = m(g + a) = ${m}\\times(${G} ${up > 0 ? '+' : up < 0 ? '-' : '+'} ${up === 0 ? 0 : a})$` },
        { title: 'Answer', text: `$N = ${t3(N)}\\ \\text{N}$` },
      ],
      explanation: 'Only the direction of the acceleration matters, not the direction of motion: speeding up going up and slowing down going down both feel heavier.',
      exact: N,
      unit: 'N',
      errors,
    });
  },
  verify: (q) => {
    const [m, a] = readNumbers(q.prompt);
    const g = gOf(q);
    const p = q.prompt;
    // The acceleration as a signed number, up positive, from the words of the prompt.
    const up = p.includes('steady') ? 0 : (p.includes('upwards and speeding') || p.includes('downwards and slowing') ? 1 : -1) * a!;
    // Forces on the person: N up, mg down; N − mg = m·up.
    return agrees(q, m! * up + m! * g);
  },
};

// ---------------------------------------------------------------- connected-bodies: blocks and pulleys

const PAIRS: { m1: number; m2: number; F: number }[] = [];
for (const m1 of [2, 3, 4, 5, 6, 8, 10])
  for (const m2 of [1, 2, 3, 4, 5, 6])
    for (const F of [12, 18, 20, 24, 30, 36, 40, 45, 60]) {
      const C = (m2 * F) / (m1 + m2);
      if (m1 !== m2 && tidy(C, 2) && farFrom(C, [F, (m1 * F) / (m1 + m2), F / 2])) PAIRS.push({ m1, m2, F });
    }

export const contactForce: Template<NumericQuestion> = {
  ...meta('contact-force', 'connected-bodies', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m1, m2, F } = rng.pick(PAIRS);
    const a = F / (m1 + m2);
    const C = m2 * a;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `Two boxes, of ${m1} kg and ${m2} kg, stand touching each other on a smooth, level floor. ${who} pushes the ${m1} kg box horizontally with a force of ${F} N, so that it pushes the ${m2} kg box ahead of it. What force does the ${m1} kg box exert on the ${m2} kg box, in N?`,
      hints: ['Both boxes have the same acceleration: a = F/(m₁ + m₂).', `The only horizontal force on the ${m2} kg box is the push of the first box.`],
      working: [
        { title: 'Whole system', text: `$a = \\dfrac{F}{m_1 + m_2} = \\dfrac{${F}}{${m1 + m2}} = ${nt(a, 3)}\\ \\text{m/s}^2$` },
        { title: `The ${m2} kg box`, text: `$C = m_2 a = ${m2}\\times${nt(a, 3)}$` },
        { title: 'Answer', text: `$C = ${t3(C)}\\ \\text{N}$` },
      ],
      explanation: 'The front box needs only enough force to give its own mass the common acceleration.',
      exact: C,
      unit: 'N',
      errors: [
        { value: F, mistake: 'Passed the whole push on to the second box', why: `Part of the ${F} N accelerates the first box itself, so less reaches the second.`, key: true, misconceptionId: 'whole-force' },
        { value: (m1 * F) / (m1 + m2), mistake: 'Used the mass of the pushed box', why: `The force on the ${m2} kg box gives the ${m2} kg mass its acceleration: C = m₂a.`, misconceptionId: 'wrong-block' },
      ],
    });
  },
  verify: (q) => {
    // The prompt prints m₁ and m₂, then m₁ again before the push F.
    const [m1, m2, , F] = readNumbers(q.prompt);
    // Unknowns a and C: box 1, F − C = m₁a; box 2, C = m₂a.
    const { y: C } = solve2(m1!, 1, F!, m2!, -1, 0);
    return agrees(q, C);
  },
};

const ATWOOD: { m1: number; m2: number }[] = [];
for (const m1 of [2, 3, 4, 5, 6, 7, 9, 10])
  for (const m2 of [1, 2, 3, 4, 5, 6])
    // Not 3 kg and 2 kg: the strings lab opens on that machine and its exam form works it (a = 1.96 m/s², T = 23.52 N).
    if (m1 > m2 && !(m1 === 3 && m2 === 2)) {
      const a = (G * (m1 - m2)) / (m1 + m2);
      const T = (2 * m1 * m2 * G) / (m1 + m2);
      if (tidy(a, 2) && farFrom(a, [G * (m1 - m2) / m1, G]) && farFrom(T, [m1 * G, m2 * G, (m1 * m2 * G) / (m1 + m2), ((m1 + m2) * G) / 2])) ATWOOD.push({ m1, m2 });
    }

export const atwood: Template<NumericQuestion> = {
  ...meta('atwood', 'connected-bodies', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m1, m2 } = rng.pick(ATWOOD);
    const askT = rng.bool();
    const a = (G * (m1 - m2)) / (m1 + m2);
    const T = (2 * m1 * m2 * G) / (m1 + m2);
    const setup = `Two blocks, of ${m1} kg and ${m2} kg, hang at the two ends of a light string that passes over a smooth, light pulley. They are held still and then released.`;
    if (!askT) {
      return numeric({
        prompt: `${setup} What is the size of the acceleration of each block, in m/s²?`,
        conventions: [G_NOTE, sig3],
        hints: ['Write F = ma for each block, with the string pulling each up with the same tension T.', `The ${m1} kg block goes down and the ${m2} kg block goes up, with the same acceleration.`],
        working: [
          { title: 'Equations', text: `$m_1 g - T = m_1 a$ and $T - m_2 g = m_2 a$; adding, $a = \\dfrac{(m_1 - m_2)g}{m_1 + m_2}$` },
          { title: 'Substitute', text: `$a = \\dfrac{(${m1} - ${m2})\\times${G}}{${m1} + ${m2}}$` },
          { title: 'Answer', text: `$a = ${t3(a)}\\ \\text{m/s}^2$` },
        ],
        explanation: 'Only the difference of the weights drives the motion, but both masses have to be accelerated.',
        exact: a,
        unit: 'm/s²',
        errors: [
          { value: (G * (m1 - m2)) / m1, mistake: 'Divided by the heavier mass only', why: 'Both blocks accelerate together, so divide the net force by m₁ + m₂.', key: true, misconceptionId: 'one-mass-only' },
          { value: G, mistake: 'Let the heavier block fall freely', why: 'The string pulls the heavier block up with tension T, so it falls with less than g.', misconceptionId: 'free-fall-assumed' },
        ],
      });
    }
    return numeric({
      prompt: `${setup} What is the tension in the string while they move, in N?`,
      conventions: [G_NOTE, sig3],
      hints: ['Find the acceleration first: a = (m₁ − m₂)g/(m₁ + m₂).', `Then use F = ma for one block, for example T − m₂g = m₂a.`],
      working: [
        { title: 'Acceleration', text: `$a = \\dfrac{(${m1} - ${m2})\\times${G}}{${m1 + m2}} = ${nt(a, 3)}\\ \\text{m/s}^2$` },
        { title: `The ${m2} kg block`, text: `$T = m_2(g + a) = ${m2}\\times(${G} + ${nt(a, 3)})$, which is $\\dfrac{2m_1m_2g}{m_1 + m_2}$` },
        { title: 'Answer', text: `$T = ${t3(T)}\\ \\text{N}$` },
      ],
      explanation: 'The tension lies between the two weights: it is more than the lighter weight (that block speeds up upwards) and less than the heavier one.',
      exact: T,
      unit: 'N',
      errors: [
        { value: m1 * G, mistake: 'Took the tension as the heavier block’s weight', why: 'That block is accelerating downwards, so the string pulls it up with less than its weight.', key: true, misconceptionId: 'tension-is-weight' },
        { value: m2 * G, mistake: 'Took the tension as the lighter block’s weight', why: 'That block is accelerating upwards, so the string must pull it up with more than its weight.', misconceptionId: 'tension-is-weight' },
        { value: (m1 * m2 * G) / (m1 + m2), mistake: 'Left out the factor 2', why: 'T = m₂(g + a) works out to 2m₁m₂g/(m₁ + m₂).', misconceptionId: 'tension-factor' },
        { value: ((m1 + m2) * G) / 2, mistake: 'Took the mean of the two weights', why: 'The tension follows from F = ma for a block, not from averaging the weights.', misconceptionId: 'mean-of-weights' },
      ],
    });
  },
  verify: (q) => {
    const [m1, m2] = readNumbers(q.prompt);
    const g = gOf(q);
    // Unknowns a and T: heavy block m₁a + T = m₁g; light block m₂a − T = −m₂g.
    const { x: a, y: T } = solve2(m1!, 1, m1! * g, m2!, -1, -m2! * g);
    return agrees(q, q.prompt.includes('tension') ? T : a);
  },
};

type Table = { m1: number; m2: number; mu: number };
const TABLES: Table[] = [];
for (const m1 of [2, 3, 4, 5, 6, 8, 10])
  for (const m2 of [1, 2, 3, 4, 5])
    for (const mu of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5]) {
      if (m2 <= mu * m1 * 1.2) continue;
      const a = ((m2 - mu * m1) * G) / (m1 + m2);
      const T = (m1 * m2 * G * (1 + mu)) / (m1 + m2);
      const aWrong = [(m2 * G) / (m1 + m2), ((m2 - mu * m1) * G) / m2, ((m2 - mu * m2) * G) / (m1 + m2)];
      const tWrong = [m2 * G, m1 * a, mu * m1 * G];
      if (tidy(a, 2) && tidy(T, 2) && farFrom(a, aWrong) && farFrom(T, tWrong)) TABLES.push({ m1, m2, mu });
    }

export const tablePulley: Template<NumericQuestion> = {
  ...meta('table-pulley', 'connected-bodies', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m1, m2, mu } = rng.pick(TABLES);
    const askT = rng.bool();
    const a = ((m2 - mu * m1) * G) / (m1 + m2);
    const T = m1 * (a + mu * G);
    const setup = `${Art(m1)} ${m1} kg block on a level table is tied to a light string that runs over a smooth pulley at the table’s edge to ${art(m2)} ${m2} kg block hanging freely. The coefficient of kinetic friction between the block and the table is ${mu}. The blocks are released and move.`;
    const working = [
      { title: 'Equations', text: `Hanging block: $m_2 g - T = m_2 a$. Table block: $T - \\mu_k m_1 g = m_1 a$.` },
      { title: 'Acceleration', text: `$a = \\dfrac{(m_2 - \\mu_k m_1)g}{m_1 + m_2} = \\dfrac{(${m2} - ${mu}\\times${m1})\\times${G}}{${m1 + m2}} = ${nt(a, 3)}\\ \\text{m/s}^2$` },
    ];
    if (!askT) {
      return numeric({
        prompt: `${setup} What is the size of their acceleration, in m/s²?`,
        conventions: [G_NOTE, sig3],
        hints: ['Draw a free-body diagram for each block; the string pulls each with the same tension T.', 'Adding the two equations removes T.'],
        working: [...working, { title: 'Answer', text: `$a = ${t3(a)}\\ \\text{m/s}^2$` }],
        explanation: 'The hanging weight drives both blocks; friction on the table block holds them back.',
        exact: a,
        unit: 'm/s²',
        errors: [
          { value: (m2 * G) / (m1 + m2), mistake: 'Left out friction', why: `Kinetic friction μk m₁g = ${n(mu * m1 * G, 2)} N acts on the table block.`, key: true, misconceptionId: 'friction-ignored' },
          { value: ((m2 - mu * m1) * G) / m2, mistake: 'Divided by the hanging mass only', why: 'Both blocks accelerate together, so divide by m₁ + m₂.', misconceptionId: 'one-mass-only' },
          { value: ((m2 - mu * m2) * G) / (m1 + m2), mistake: 'Used the hanging block’s weight for the friction', why: 'Friction acts on the table block, so it is μk m₁g.', misconceptionId: 'friction-wrong-mass' },
        ],
      });
    }
    return numeric({
      prompt: `${setup} What is the tension in the string, in N?`,
      conventions: [G_NOTE, sig3],
      hints: ['Find the acceleration first, from both blocks together.', 'Then use the table block: T − μk m₁g = m₁a.'],
      working: [...working, { title: 'Tension', text: `$T = m_1(a + \\mu_k g) = ${m1}\\times(${nt(a, 3)} + ${nt(mu * G, 3)})$` }, { title: 'Answer', text: `$T = ${t3(T)}\\ \\text{N}$` }],
      explanation: 'The tension is less than the hanging weight, because the hanging block accelerates downwards.',
      exact: T,
      unit: 'N',
      errors: [
        { value: m2 * G, mistake: 'Took the tension as the hanging weight', why: 'The hanging block accelerates downwards, so the string pulls it up with less than m₂g.', key: true, misconceptionId: 'tension-is-weight' },
        { value: m1 * a, mistake: 'Left friction out of the table block’s equation', why: 'The string must also overcome friction: T = m₁a + μk m₁g.', misconceptionId: 'friction-ignored' },
        { value: mu * m1 * G, mistake: 'Took the tension as the friction alone', why: 'The table block is accelerating, so T is more than the friction.', misconceptionId: 'tension-is-friction' },
      ],
    });
  },
  verify: (q) => {
    const [m1, m2, mu] = readNumbers(q.prompt);
    const g = gOf(q);
    // Unknowns a and T: hanging block m₂a + T = m₂g; table block m₁a − T = −μk m₁g.
    const { x: a, y: T } = solve2(m2!, 1, m2! * g, m1!, -1, -mu! * m1! * g);
    return agrees(q, q.prompt.includes('tension') ? T : a);
  },
};

// ---------------------------------------------------------------- pseudo-force (JEE Advanced extra)

export const pendulumCar: Template<NumericQuestion> = {
  ...meta('pendulum-car', 'pseudo-force', 'medium', true),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    // Not 0.5 kg: the car lab's bob is 0.5 kg, and its tension readout and exam form (5.12 N at 3 m/s²) would answer it.
    const m = rng.pick([0.1, 0.2, 0.25] as const);
    const a = rng.pick([1.5, 2, 2.5, 3, 3.5, 4, 5] as const);
    const T = m * Math.hypot(G, a);
    return numeric({
      prompt: `${Art(m)} ${m} kg bob hangs on a light string from the roof of a car that accelerates steadily at ${a} m/s² along a straight, level road. In the car the bob hangs still, with the string tilted. Working in the car’s frame, find the tension in the string, in N.`,
      conventions: [G_NOTE, CALCULATOR_NOTE, sig3],
      hints: ['In the car’s frame the bob is at rest under its weight mg, the tension T and a pseudo force ma pointing backwards.', 'mg and ma are at right angles, so T = m√(g² + a²).'],
      working: [
        { title: 'Balance in the car’s frame', text: '$T\\cos\\theta = mg$ and $T\\sin\\theta = ma$, so $T = m\\sqrt{g^2 + a^2}$ and $\\tan\\theta = a/g$' },
        { title: 'Substitute', text: `$T = ${m}\\times\\sqrt{${G}^2 + ${a}^2} = ${m}\\times\\sqrt{${nt(G * G + a * a, 2)}}$` },
        { title: 'Answer', text: `$T = ${t3(T)}\\ \\text{N}$` },
      ],
      explanation: 'The bob tilts backwards, against the car’s acceleration, and the string pulls harder than mg.',
      exact: T,
      unit: 'N',
      errors: [
        { value: m * G, mistake: 'Left out the pseudo force', why: 'In the car’s frame the bob also feels ma backwards, so T must balance both.', key: true, misconceptionId: 'pseudo-ignored' },
        { value: m * (G + a), mistake: 'Added g and a as numbers', why: 'mg is vertical and ma horizontal: add them at right angles.', misconceptionId: 'added-magnitudes' },
        { value: m * a, mistake: 'Kept only the pseudo force', why: 'The string also holds up the weight mg.', misconceptionId: 'pseudo-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [m, a] = readNumbers(q.prompt);
    const g = gOf(q);
    // Ground frame, no pseudo force: the string's pull has a horizontal part m a (the bob accelerates with the car)
    // and a vertical part m g (no vertical motion).
    const { x: Tx, y: Ty } = solve2(1, 0, m! * a!, 0, 1, m! * g);
    return agrees(q, Math.hypot(Tx, Ty));
  },
};

const WEDGE_ANGLES = [15, 20, 25, 30, 35, 40] as const;

export const wedgeHold: Template<NumericQuestion> = {
  ...meta('wedge-hold', 'pseudo-force', 'medium', true),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const th = rng.pick(WEDGE_ANGLES);
    const a = G * tanD(th);
    if (!farFrom(a, [G * sinD(th), G * cosD(th), G / tanD(th)])) return null;
    return numeric({
      prompt: `A small block rests on a smooth ramp inclined at ${th}° to the horizontal, fixed on a trolley. With what horizontal acceleration, pointing from the high end of the ramp towards its low end, must the trolley move so that the block stays at rest on the ramp, in m/s²?`,
      conventions: [G_NOTE, CALCULATOR_NOTE, sig3],
      hints: ['In the trolley’s frame the block feels mg down, the normal force N and a pseudo force ma away from the acceleration.', 'Along the ramp, ma cos θ must balance mg sin θ.'],
      working: [
        { title: 'Along the ramp (trolley’s frame)', text: '$ma\\cos\\theta = mg\\sin\\theta$, so $a = g\\tan\\theta$' },
        { title: 'Substitute', text: `$a = ${G}\\times\\tan ${th}^\\circ$` },
        { title: 'Answer', text: `$a = ${t3(a)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'At this acceleration the tilted normal force alone gives the block the trolley’s acceleration, as on a banked curve.',
      exact: a,
      unit: 'm/s²',
      errors: [
        { value: G * sinD(th), mistake: 'Used g sin θ', why: 'The pseudo force is horizontal: its part along the ramp is ma cos θ, which balances mg sin θ.', key: true, misconceptionId: 'sin-for-tan' },
        { value: G * cosD(th), mistake: 'Used g cos θ', why: 'Balancing along the ramp gives a = g tan θ.', misconceptionId: 'cos-for-tan' },
        { value: G / tanD(th), mistake: 'Inverted tan θ', why: 'ma cos θ = mg sin θ gives a = g sin θ/cos θ.', misconceptionId: 'tan-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [th] = readNumbers(q.prompt);
    const g = gOf(q);
    const t = (th! * Math.PI) / 180;
    // Ground frame: N sin θ = m a (horizontal) and N cos θ = m g (vertical), for a 1 kg block; unknowns N and a.
    const { y: a } = solve2(Math.sin(t), -1, 0, Math.cos(t), 0, g);
    return agrees(q, a);
  },
};

export const systemTemplates: Template[] = [liftReading, contactForce, atwood, tablePulley, pendulumCar, wedgeHold] as Template[];
