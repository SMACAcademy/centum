import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { pvGraph } from './energy';
import { ADVANCED, agrees, chosen, given, IDEAL, K_NOTE, KPA_LITRE, loopArea, mcq, meta, n, near, nt, numeric, ok, readNumbers, sig3, SIGNS, t3, tidy, ZERO } from './kit';

/**
 * Cycles, the second law, free expansion, engines, refrigerators and the Carnot cycle (reprint 11.8.6 to 11.11). A cycle is
 * the first law with ΔU = 0, so its items carry all tags; the numericals on engines, refrigerators and Carnot carry jee-adv
 * alone, the one syllabus that names the Carnot engine and its efficiency. An efficiency 1 − T₂/T₁ that a lesson, a
 * hand-written question or a lab already shows (its presets and its exam example too) is left out of the table: TAKEN.
 */

// ---------------------------------------------------------------- cyclic

const ROUNDS: { a: number; b: number; c: number }[] = [];
for (const a of [450, 520, 600, 700, 850, 900])
  for (const b of [130, 180, 220, 310, 360])
    for (const c of [60, 90, 140, 200]) {
      const W = a - b + c;
      if (ok(W, [a + b + c, 0, a - b])) ROUNDS.push({ a, b, c });
    }

export const cycleHeat: Template<NumericQuestion> = {
  ...meta('cycle-heat', 'cyclic', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { a, b, c } = rng.pick(ROUNDS);
    const W = a - b + c;
    return numeric({
      prompt: `A gas goes through a cycle of three steps, A to B, B to C and back to A. It takes in ${a} J of heat from A to B, gives out ${b} J from B to C, and takes in ${c} J from C to A. How much net work does the gas do in one cycle, in J?`,
      conventions: [SIGNS, sig3],
      hints: ['What is ΔU after a whole cycle?', 'Give the heat that goes out a minus sign.'],
      working: [
        { title: 'Whole cycle', text: '$\\Delta U = 0$, so the net work equals the net heat.' },
        { title: 'Answer', text: `$W = ${a} - ${b} + ${c} = ${W}$ J` },
      ],
      explanation: 'We need not know how the work is shared among the three steps.',
      exact: W,
      unit: 'J',
      errors: [
        { value: a + b + c, mistake: 'Added the heat that is given out', why: `From B to C the gas loses ${b} J, so this heat is subtracted.`, key: true, misconceptionId: 'sign-of-heat' },
        { value: 0, mistake: 'Thought that a gas that comes back has done no work', why: 'Only the state variables come back to their first values. Work and heat are not state variables.', misconceptionId: 'no-net-work' },
        { value: a - b, mistake: 'Left out the last step', why: `The cycle ends at A. The ${c} J from C to A belong to it.`, misconceptionId: 'step-left-out' },
      ],
    });
  },
  verify: (q) => {
    const [a, b, c] = readNumbers(q.prompt);
    // Work unknown in each step: whatever U_B and U_C are, the three works add up to the same.
    const works = [[700, 300], [1200, 950]].map(([UB, UC]) => a! - (UB! - 500) + (-b! - (UC! - UB!)) + (c! - (500 - UC!)));
    return works[0] === works[1] && agrees(q, works[0]!);
  },
};

type Loop = { P1: number; P2: number; V1: number; V2: number; shape: 'box' | 'top' | 'bottom'; clockwise: boolean };
const loopPoints = ({ P1, P2, V1, V2, shape, clockwise }: Loop): [number, number][] => {
  const corners: [number, number][] = shape === 'box' ? [[V1, P2], [V2, P2], [V2, P1], [V1, P1]] : shape === 'top' ? [[V1, P2], [V2, P2], [V2, P1]] : [[V1, P2], [V2, P1], [V1, P1]];
  const closed = [...corners, corners[0]!];
  return clockwise ? closed : closed.reverse();
};
const LOOPS: Loop[] = [];
const loopErrors = ({ P1, P2, V1, V2, shape }: Loop) => {
  const d = V2 - V1;
  const box = (P2 - P1) * d;
  // The area under the upper side of the cycle, down to P = 0.
  const under = shape === 'bottom' ? ((P1 + P2) / 2) * d : P2 * d;
  return shape === 'box' ? [under, P1 * d] : [box, under];
};
for (const [P1, P2] of [[100, 300], [50, 250], [100, 250], [150, 400], [200, 350], [50, 200]] as const)
  for (const [V1, V2] of [[2, 5], [2, 6], [2, 7], [3, 9], [4, 9]] as const)
    for (const shape of ['box', 'top', 'bottom'] as const)
      for (const clockwise of [true, false]) {
        const l = { P1, P2, V1, V2, shape, clockwise };
        if (ok(Math.abs(loopArea(loopPoints(l))), loopErrors(l))) LOOPS.push(l);
      }
const LOOP_TEXT = {
  box: (l: Loop) => `a rectangle between ${l.V1} and ${l.V2} litres and between ${l.P1} and ${l.P2} kPa`,
  top: (l: Loop) => `a triangle with corners at ${l.V1} litres and ${l.P2} kPa, ${l.V2} litres and ${l.P2} kPa, and ${l.V2} litres and ${l.P1} kPa`,
  bottom: (l: Loop) => `a triangle with corners at ${l.V1} litres and ${l.P2} kPa, ${l.V2} litres and ${l.P1} kPa, and ${l.V1} litres and ${l.P1} kPa`,
};

export const cycleArea: Template<NumericQuestion> = {
  ...meta('cycle-area', 'cyclic', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const l = rng.pick(LOOPS);
    const { P1, P2, V1, V2, shape, clockwise } = l;
    const [d, h] = [V2 - V1, P2 - P1];
    const W = Math.abs(loopArea(loopPoints(l)));
    const box = shape === 'box';
    const [e1, e2] = loopErrors(l);
    return numeric({
      prompt: `The graph shows a cycle of a gas. It is run ${clockwise ? 'clockwise' : 'anticlockwise'}. How much net work ${clockwise ? 'does the gas do' : 'is done on the gas'} in one cycle, in J?`,
      figure: pvGraph(loopPoints(l), 'one cycle', `Pressure against volume: a closed curve, ${LOOP_TEXT[shape](l)}, run ${clockwise ? 'clockwise' : 'anticlockwise'}.`),
      conventions: [KPA_LITRE, sig3],
      hints: ['The net work is the area inside the closed curve.', clockwise ? 'Clockwise: the gas expands at the higher pressures and is compressed at the lower ones.' : 'Anticlockwise: the gas is compressed at the higher pressures and expands at the lower ones.'],
      working: [
        { title: 'Sides', text: `${V2} − ${V1} = ${d} litres and ${P2} − ${P1} = ${h} kPa` },
        { title: 'Area', text: box ? `$|W| = ${h}\\times${d} = ${t3(W)}$ J` : `$|W| = \\tfrac{1}{2}\\times${h}\\times${d} = ${t3(W)}$ J` },
      ],
      explanation: 'The work of the expansion and the work of the compression differ by just this area.',
      exact: W,
      unit: 'J',
      errors: box
        ? [
            { value: e1!, mistake: 'Took the area under the upper side down to P = 0', why: 'On the way back work passes in the other direction. Only the area inside the curve is left.', key: true, misconceptionId: 'area-below' },
            { value: e2!, mistake: 'Took the area under the lower side', why: 'That is the work of the lower step alone. The net work is the area inside the curve.', misconceptionId: 'area-below' },
          ]
        : [
            { value: e1!, mistake: 'Took the whole rectangle', why: 'The cycle is a triangle, half of this rectangle.', key: true, misconceptionId: 'half-forgotten' },
            { value: e2!, mistake: 'Took the area under the upper side down to P = 0', why: 'On the way back work passes in the other direction. Only the area inside the curve is left.', misconceptionId: 'area-below' },
          ],
    });
  },
  verify: (q) => {
    if (q.figure?.type !== 'graph') return false;
    const area = loopArea(q.figure.series[0]!.points);
    return area > 0 === q.prompt.includes('does the gas do') && agrees(q, Math.abs(area));
  },
};

/** More heat goes in than out (q1 > q2): the cycle runs clockwise, with A to B above the adiabat through A. */
const RETURNS: { q1: number; w1: number; q2: number }[] = [];
for (const q1 of [500, 620, 700, 800, 950])
  for (const w1 of [240, 320, 380, 460])
    for (const q2 of [350, 420, 540, 650]) {
      const W = q2 - (q1 - w1);
      if (q1 > q2 && W >= 60 && q1 - w1 >= 60 && ok(W, [q2, w1, q1 + q2 - w1])) RETURNS.push({ q1, w1, q2 });
    }

export const cycleReturn: Template<NumericQuestion> = {
  ...meta('cycle-return', 'cyclic', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { q1, w1, q2 } = rng.pick(RETURNS);
    const W = q2 - (q1 - w1);
    return numeric({
      prompt: `A gas goes through a cycle A → B → C → A. From A to B it takes in ${q1} J of heat and does ${w1} J of work. From B to C its volume stays the same, and it gives out ${q2} J of heat. From C to A it is compressed adiabatically. How much work is done on the gas from C to A, in J?`,
      conventions: [SIGNS, sig3],
      hints: ['Find ΔU for each step. Over the whole cycle the three add up to zero.', 'Without heat, the work done on the gas equals the growth of U.'],
      working: [
        { title: 'A to B', text: `$\\Delta U = ${q1} - ${w1} = +${q1 - w1}$ J` },
        { title: 'B to C', text: `No work: $\\Delta U = -${q2}$ J` },
        { title: 'C to A', text: `$\\Delta U = -(${q1 - w1} - ${q2}) = +${W}$ J. No heat passes, so this is the work done on the gas.` },
      ],
      explanation: `Check with the whole cycle: the net heat is ${q1} − ${q2} = ${n(q1 - q2)} J, and the net work of the gas is ${w1} − ${W} = ${n(w1 - W)} J.`,
      exact: W,
      unit: 'J',
      errors: [
        { value: q2, mistake: 'Left out the step from A to B', why: `There the internal energy already grew by ${q1 - w1} J, so less work is needed on the way back.`, key: true, misconceptionId: 'step-left-out' },
        { value: w1, mistake: 'Let the gas get back just the work that it did', why: 'The net work of a cycle is not zero. It equals the net heat.', misconceptionId: 'no-net-work' },
        { value: q1 + q2 - w1, mistake: 'Took the heat from B to C as taken in', why: 'This heat leaves the gas, so its internal energy falls there.', misconceptionId: 'sign-of-heat' },
      ],
    });
  },
  verify: (q) => {
    const [q1, w1, q2] = readNumbers(q.prompt);
    // Net heat = net work of the whole cycle, with the unknown work on the gas.
    return agrees(q, w1! - (q1! - q2!));
  },
};

// ---------------------------------------------------------------- second-law

const VERDICTS = {
  fine: 'Both laws allow it.',
  first: 'It breaks the first law.',
  second: 'It breaks the second law, but not the first.',
  open: 'Nobody can tell without knowing the working substance.',
} as const;
type Verdict = 'fine' | 'first' | 'second';
/** Heat at the hot side, work and heat at the cold side, in joules, for one cycle. */
const MACHINES: { fridge: boolean; hot: number; work: number; cold: number }[] = [
  { fridge: false, hot: 800, work: 250, cold: 550 },
  { fridge: false, hot: 900, work: 300, cold: 600 },
  { fridge: false, hot: 1200, work: 350, cold: 850 },
  { fridge: false, hot: 700, work: 190, cold: 510 },
  { fridge: false, hot: 700, work: 700, cold: 0 },
  { fridge: false, hot: 450, work: 450, cold: 0 },
  { fridge: false, hot: 1100, work: 1100, cold: 0 },
  { fridge: false, hot: 640, work: 640, cold: 0 },
  { fridge: false, hot: 800, work: 350, cold: 550 },
  { fridge: false, hot: 900, work: 420, cold: 600 },
  { fridge: false, hot: 1000, work: 300, cold: 600 },
  { fridge: false, hot: 650, work: 280, cold: 470 },
  { fridge: true, hot: 480, work: 120, cold: 360 },
  { fridge: true, hot: 750, work: 150, cold: 600 },
  { fridge: true, hot: 560, work: 160, cold: 400 },
  { fridge: true, hot: 390, work: 90, cold: 300 },
  { fridge: true, hot: 360, work: 0, cold: 360 },
  { fridge: true, hot: 520, work: 0, cold: 520 },
  { fridge: true, hot: 270, work: 0, cold: 270 },
  { fridge: true, hot: 430, work: 0, cold: 430 },
  { fridge: true, hot: 400, work: 120, cold: 360 },
  { fridge: true, hot: 600, work: 150, cold: 600 },
  { fridge: true, hot: 700, work: 160, cold: 400 },
  { fridge: true, hot: 450, work: 90, cold: 300 },
];
const judge = (m: { fridge: boolean; hot: number; work: number; cold: number }): Verdict => (m.hot !== m.work + m.cold ? 'first' : (m.fridge ? m.work : m.cold) === 0 ? 'second' : 'fine');

export const lawCheck: Template<McqQuestion> = {
  ...meta('law-check', 'second-law', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const verdict = rng.pick(['fine', 'first', 'second'] as const);
    const m = rng.pick(MACHINES.filter((x) => judge(x) === verdict));
    const { fridge, hot, work, cold } = m;
    const right = work + cold;
    const missing = fridge
      ? `${cold} J + ${work} J = ${right} J come in and ${hot} J go out`
      : `${hot} J come in, and ${work} J + ${cold} J = ${right} J go out`;
    const open = { value: VERDICTS.open, mistake: 'Let the working substance decide', why: 'Both laws hold for every substance.', misconceptionId: 'substance-decides' };
    const errors = {
      fine: [
        fridge
          ? { value: VERDICTS.second, mistake: 'Thought that heat can never be moved from cold to hot', why: `It cannot pass by itself. Here ${work} J of work are put in for it.`, key: true as const, misconceptionId: 'heat-never-uphill' }
          : { value: VERDICTS.second, mistake: 'Thought that no heat may be turned into work', why: `Only a complete change is forbidden for a cycle. This engine gives ${cold} J to the cold body.`, key: true as const, misconceptionId: 'work-heat-ban' },
        { value: VERDICTS.first, mistake: 'Found a difference between the heats and took it for lost energy', why: `The work belongs to the account as well: ${missing}.`, misconceptionId: 'laws-mixed-up' },
        open,
      ],
      first: [
        { value: VERDICTS.second, mistake: 'Took the wrong law', why: `Already the energy does not balance: ${missing}. That is the first law.`, key: true as const, misconceptionId: 'laws-mixed-up' },
        { value: VERDICTS.fine, mistake: 'Did not add up the energies', why: `In a cycle as much energy must go out as comes in, but ${missing}.`, misconceptionId: 'laws-mixed-up' },
        open,
      ],
      second: [
        { value: VERDICTS.fine, mistake: 'Checked only the conservation of energy', why: fridge ? 'The energy balances. But heat that passes from cold to hot with no other result is what Clausius’ statement forbids.' : 'The energy balances. But a cycle that turns heat completely into work is what the Kelvin–Planck statement forbids.', key: true as const, misconceptionId: 'first-law-enough' },
        { value: VERDICTS.first, mistake: 'Took the wrong law', why: `No energy is lost or made: ${hot} J come in and ${hot} J go out. It is the second law that forbids this.`, misconceptionId: 'laws-mixed-up' },
        open,
      ],
    }[verdict];
    return mcq(rng, {
      prompt: fridge
        ? `The plan of a cooling machine says: in each cycle it takes ${cold} J of heat out of a cold room, needs ${work === 0 ? 'no work' : `${work} J of work`}, and gives ${hot} J of heat to the warm air outside. What do the two laws of thermodynamics say?`
        : `The plan of an engine says: in each cycle it takes ${hot} J of heat from a furnace, does ${work} J of work, and gives ${cold === 0 ? 'no heat' : `${cold} J of heat`} to the cold surroundings. What do the two laws of thermodynamics say?`,
      conventions: ['The machine works in a cycle. The temperatures are such that they set no further limit.'],
      hints: ['First law: does as much energy go out as comes in?', fridge ? 'Second law: does heat pass from cold to hot with no other result?' : 'Second law: is all the heat of a cycle turned into work?'],
      working: [
        { title: 'First law', text: `${missing[0]!.toUpperCase()}${missing.slice(1)}. ${verdict === 'first' ? 'This does not balance.' : 'This balances.'}` },
        ...(verdict === 'first' ? [] : [{ title: 'Second law', text: verdict === 'second' ? (fridge ? 'Heat passes from cold to hot, and nothing else happens: forbidden by Clausius’ statement.' : 'All the heat is turned into work, and nothing else happens: forbidden by the Kelvin–Planck statement.') : fridge ? 'Work is put in, so heat may be moved from cold to hot.' : 'A part of the heat goes to the cold body, as it must.' }]),
      ],
      explanation: 'A machine must satisfy both laws. The first counts the energy, the second gives the direction.',
      correct: VERDICTS[verdict],
      errors,
    });
  },
  verify: (q) => {
    const x = readNumbers(q.prompt);
    const engine = q.prompt.includes('engine');
    const idle = q.prompt.includes('no work') || q.prompt.includes('no heat');
    const [input, output] = engine ? [x[0]!, x[1]! + (idle ? 0 : x[2]!)] : [x[0]! + (idle ? 0 : x[1]!), idle ? x[1]! : x[2]!];
    return chosen(q) === (input !== output ? VERDICTS.first : idle ? VERDICTS.second : VERDICTS.fine);
  },
};

// ---------------------------------------------------------------- reversible

const FLASKS: { P: number; V1: number; V2: number }[] = [];
const flaskErrors = (P: number, V1: number, V2: number) => [P * (V1 / (V1 + V2)) ** 1.4, (P * V1) / V2, P];
for (const P of [120, 150, 180, 240, 300, 420])
  for (const [V1, V2] of [[2, 3], [2, 4], [3, 9], [4, 6], [3, 12], [5, 15], [6, 9], [6, 4], [8, 4], [12, 6], [15, 5], [12, 3]] as const) {
    const P2 = (P * V1) / (V1 + V2);
    if (tidy(P2, 1) && ok(P2, flaskErrors(P, V1, V2))) FLASKS.push({ P, V1, V2 });
  }

export const freeExpansion: Template<NumericQuestion> = {
  ...meta('free-expansion', 'reversible', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { P, V1, V2 } = rng.pick(FLASKS);
    const V = V1 + V2;
    const P2 = (P * V1) / V;
    const [gamma, second, same] = flaskErrors(P, V1, V2);
    return numeric({
      prompt: `A rigid, insulated flask of ${V1} litres holds a gas at ${P} kPa. A tap joins it to an empty, insulated flask of ${V2} litres. The tap is opened. What is the pressure in the end, when the gas has come to rest? Answer in kPa.`,
      conventions: [IDEAL, 'γ = 1.4 for this gas. The tube between the flasks is very short.', sig3],
      hints: ['Does the gas push anything away? Does heat pass? What follows for U and for T?', 'In the end the gas fills both flasks.'],
      working: [
        { title: 'First law', text: 'Into a vacuum the gas does no work, and no heat passes. So ΔU = 0, and the temperature of an ideal gas is the same as before.' },
        { title: 'Same temperature', text: `$P_1V_1 = P_2(V_1 + V_2)$, so $P_2 = ${P}\\times\\dfrac{${V1}}{${V}} = ${t3(P2)}$ kPa` },
      ],
      explanation: 'The process is adiabatic but not reversible: on the way the gas is not in equilibrium, so PV^γ = constant does not hold.',
      exact: P2,
      unit: 'kPa',
      errors: [
        { value: gamma!, mistake: 'Used PV^γ = constant because no heat passes', why: 'That needs a gas that is in equilibrium all the way and pushes a piston. Here it does no work and does not cool.', key: true, misconceptionId: 'adiabatic-is-reversible' },
        { value: second!, mistake: 'Used the volume of the second flask alone', why: `The gas fills both flasks, ${V} litres in all.`, misconceptionId: 'volume-forgotten' },
        { value: same!, mistake: 'Kept the pressure because the gas does no work', why: 'The temperature stays the same. In a larger volume the pressure is lower.', misconceptionId: 'volume-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [V1, P, V2] = readNumbers(q.prompt);
    // The share of the molecules that is in each litre afterwards.
    const perLitre = (P! * V1!) / (V1! + V2!);
    return agrees(q, (perLitre * V1! + perLitre * V2!) / (V1! + V2!)) && q.exact! < P!;
  },
};

// ---------------------------------------------------------------- heat-engine

const ENGINES: { W: number; Q2: number }[] = [];
for (const W of [12, 15, 18, 20, 25, 30, 36, 45])
  for (const Q2 of [35, 48, 55, 60, 75, 84, 90, 105]) {
    const [Q1, eta] = [W + Q2, (100 * W) / (W + Q2)];
    if (eta >= 12 && eta <= 45 && ok(eta, [(100 * W) / Q2, (100 * Q2) / Q1])) ENGINES.push({ W, Q2 });
  }

export const engineEfficiency: Template<NumericQuestion> = {
  ...meta('engine-efficiency', 'heat-engine', 'easy', ADVANCED),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { W, Q2 } = rng.pick(ENGINES);
    const Q1 = W + Q2;
    const eta = (100 * W) / Q1;
    return numeric({
      prompt: `In each cycle an engine does ${W} kJ of work and gives ${Q2} kJ of heat to the air around it. What is its efficiency, in per cent?`,
      conventions: [sig3],
      hints: ['Efficiency = work done ÷ heat taken in.', 'After a cycle the internal energy is as before, so Q₁ = W + Q₂.'],
      working: [
        { title: 'Heat taken in', text: `$Q_1 = W + Q_2 = ${W} + ${Q2} = ${Q1}$ kJ` },
        { title: 'Efficiency', text: `$\\eta = \\dfrac{W}{Q_1} = \\dfrac{${W}}{${Q1}} = ${t3(eta)}\\%$` },
      ],
      explanation: 'The second law does not let Q₂ become zero, so η is always below 100%.',
      exact: eta,
      unit: '%',
      errors: [
        { value: (100 * W) / Q2, mistake: 'Divided by the heat that is given out', why: 'We pay for the heat that is taken in. That is Q₁ = W + Q₂.', key: true, misconceptionId: 'divided-by-output' },
        { value: (100 * Q2) / Q1, mistake: 'Gave the part of the heat that is lost', why: 'Q₂/Q₁ is the part that goes to the surroundings. The efficiency is 1 − Q₂/Q₁.', misconceptionId: 'rejected-as-efficiency' },
      ],
    });
  },
  verify: (q) => {
    const [W, Q2] = readNumbers(q.prompt);
    // From 1 − Q₂/Q₁.
    return agrees(q, 100 * (1 - Q2! / (Q2! + W!)));
  },
};

const PLANTS: { P: number; eta: number }[] = [];
for (const P of [20, 24, 30, 36, 45, 60, 90])
  for (const eta of [15, 20, 24, 25, 30, 36, 40]) {
    const out = P * (100 / eta - 1);
    if (ok(out, [(P * (100 - eta)) / 100, (100 * P) / eta, (P * eta) / 100])) PLANTS.push({ P, eta });
  }

export const engineWaste: Template<NumericQuestion> = {
  ...meta('engine-waste', 'heat-engine', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { P, eta } = rng.pick(PLANTS);
    const input = (100 * P) / eta;
    const out = input - P;
    return numeric({
      prompt: `The engine of a lorry has a useful power of ${P} kW and an efficiency of ${eta}%. How much heat does it give to its surroundings in one second, in kJ?`,
      conventions: ['All the heat that is not turned into work goes to the surroundings.', sig3],
      hints: ['η = W/Q₁. Which of the two is known?', 'Q₂ = Q₁ − W.'],
      working: [
        { title: 'Heat taken in each second', text: `$Q_1 = \\dfrac{W}{\\eta} = \\dfrac{${P}}{${nt(eta / 100)}} = ${t3(input)}$ kJ` },
        { title: 'Heat given out', text: `$Q_2 = Q_1 - W = W\\left(\\dfrac{1}{\\eta} - 1\\right) = ${P}\\times${nt(100 / eta - 1)} = ${t3(out)}$ kJ` },
      ],
      explanation: 'That is why an engine needs a radiator.',
      exact: out,
      unit: 'kJ',
      errors: [
        { value: (P * (100 - eta)) / 100, mistake: 'Took the useful power for the heat that is taken in', why: `${P} kJ in a second is the work. The heat taken in is larger, W/η.`, key: true, misconceptionId: 'output-as-input' },
        { value: input, mistake: 'Gave the heat that is taken in', why: `Of these ${n(input, 1)} kJ, ${P} kJ become work. Only the rest goes to the surroundings.`, misconceptionId: 'heat-balance' },
      ],
    });
  },
  verify: (q) => {
    const [P, eta] = readNumbers(q.prompt);
    // For each kilojoule of heat, η become work and 1 − η are given out.
    return agrees(q, (P! / (eta! / 100)) * (1 - eta! / 100));
  },
};

const FRIDGES: { Q2: number; a: number; ask: 'W' | 'Q1' }[] = [];
for (const Q2 of [24, 30, 36, 45, 60, 90])
  for (const a of [2.5, 3, 4, 5, 6]) {
    if (ok(Q2 / a, [Q2 * a, Q2 / (a + 1)])) FRIDGES.push({ Q2, a, ask: 'W' });
    if (ok(Q2 + Q2 / a, [Q2, Q2 + Q2 * a, Q2 - Q2 / a])) FRIDGES.push({ Q2, a, ask: 'Q1' });
  }

export const fridgeHeat: Template<NumericQuestion> = {
  ...meta('fridge-heat', 'heat-engine', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { Q2, a, ask } = rng.pick(FRIDGES);
    const W = Q2 / a;
    const forWork = ask === 'W';
    const work = { title: 'Work', text: `$W = \\dfrac{Q_2}{\\alpha} = \\dfrac{${Q2}}{${a}} = ${t3(W)}$ kJ` };
    return numeric({
      prompt: `A refrigerator has a coefficient of performance of ${a}. It takes ${Q2} kJ of heat out of the food in it. ${forWork ? 'How much work must its motor do for this, in kJ?' : 'How much heat does it give to the kitchen meanwhile, in kJ?'}`,
      conventions: ['The coefficient of performance is the heat taken from the cold space divided by the work.', sig3],
      hints: ['α = Q₂/W.', forWork ? 'The better the refrigerator, the less work it needs.' : 'The kitchen gets the heat of the food and the work of the motor.'],
      working: forWork ? [work] : [work, { title: 'Heat for the kitchen', text: `$Q_1 = Q_2 + W = ${Q2} + ${t3(W)} = ${t3(Q2 + W)}$ kJ` }],
      explanation: forWork ? 'α above 1 does not break any law: the work only moves the heat, it does not turn into it alone.' : 'That is why a refrigerator warms the kitchen, even with its door open.',
      exact: forWork ? W : Q2 + W,
      unit: 'kJ',
      errors: forWork
        ? [
            { value: Q2 * a, mistake: 'Multiplied by the coefficient of performance', why: 'α = Q₂/W, so W = Q₂/α: a good refrigerator needs little work.', key: true, misconceptionId: 'cop-inverted' },
            { value: Q2 / (a + 1), mistake: 'Divided the heat of the food by α + 1', why: 'W = Q₁/(α + 1) holds for the heat that goes to the kitchen. The heat out of the food is Q₂.', misconceptionId: 'heat-balance' },
          ]
        : [
            { value: Q2, mistake: 'Left out the work of the motor', why: 'The motor’s work ends up in the kitchen as heat too: Q₁ = Q₂ + W.', key: true, misconceptionId: 'heat-balance' },
            { value: Q2 + Q2 * a, mistake: 'Multiplied by the coefficient of performance to get the work', why: 'α = Q₂/W, so W = Q₂/α.', misconceptionId: 'cop-inverted' },
            { value: Q2 - W, mistake: 'Subtracted the work', why: 'Both the heat of the food and the work go into the machine, and all of it comes out as Q₁.', misconceptionId: 'heat-balance' },
          ],
    });
  },
  verify: (q) => {
    const [a, Q2] = readNumbers(q.prompt);
    // Each kilojoule of work moves α kilojoules.
    const W = Q2! / a!;
    return agrees(q, q.prompt.includes('motor') ? W : a! * W + W);
  },
};

// ---------------------------------------------------------------- carnot

/** T₂/T₁ of the labs (hot 400, 500, 600 K; cold 250, 300, 320 K; 294 with 420 K), the lessons and the hand-written questions. */
const TAKEN = [250 / 400, 300 / 400, 320 / 400, 250 / 500, 300 / 500, 320 / 500, 250 / 600, 300 / 600, 320 / 600, 294 / 420, 270 / 750, 350 / 1000, 320 / 800, 600 / 900];
const SOURCES: { t1: number; t2: number }[] = [];
const carnotErrors = (t1: number, t2: number) => {
  const [T1, T2] = [t1 + ZERO, t2 + ZERO];
  return [100 * (1 - t2 / t1), (100 * T2) / T1, (100 * (T1 - T2)) / T2];
};
for (const t1 of [177, 207, 227, 277, 307, 327, 407, 427, 477, 527])
  for (const t2 of [7, 17, 27, 47, 57, 77, 87]) {
    const eta = 100 * (1 - (t2 + ZERO) / (t1 + ZERO));
    if (!TAKEN.some((x) => near(1 - eta / 100, x, 2e-3)) && ok(eta, carnotErrors(t1, t2))) SOURCES.push({ t1, t2 });
  }

export const carnotEfficiency: Template<NumericQuestion> = {
  ...meta('carnot-efficiency', 'carnot', 'easy', ADVANCED),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { t1, t2 } = rng.pick(SOURCES);
    const [T1, T2] = [t1 + ZERO, t2 + ZERO];
    const eta = 100 * (1 - T2 / T1);
    const [celsius, ratio, other] = carnotErrors(t1, t2);
    return numeric({
      prompt: `An engine works between a source at ${t1} °C and a sink at ${t2} °C. What is the largest efficiency that it could have, in per cent?`,
      conventions: [K_NOTE, sig3],
      hints: ['No engine between two temperatures is better than a Carnot engine.', 'η = 1 − T₂/T₁, in kelvin.'],
      working: [
        { title: 'Temperatures', text: `$T_1 = ${t1} + ${ZERO} = ${T1}$ K, $\\ T_2 = ${t2} + ${ZERO} = ${T2}$ K` },
        { title: 'Efficiency', text: `$\\eta = 1 - \\dfrac{T_2}{T_1} = 1 - \\dfrac{${T2}}{${T1}} = ${t3(eta)}\\%$` },
      ],
      explanation: 'A real engine stays below this value, because friction and quick changes make it irreversible.',
      exact: eta,
      unit: '%',
      errors: [
        { value: celsius!, mistake: 'Used the temperatures in °C', why: 'The ratio T₂/T₁ needs absolute temperatures, in kelvin.', key: true, misconceptionId: 'celsius-in-efficiency' },
        { value: ratio!, mistake: 'Gave T₂/T₁', why: 'T₂/T₁ is the part of the heat that goes to the sink. The efficiency is what is left of 1.', misconceptionId: 'ratio-as-efficiency' },
        { value: other!, mistake: 'Divided by the temperature of the sink', why: 'η = (T₁ − T₂)/T₁: the temperature of the source stands below the line.', misconceptionId: 'wrong-denominator' },
      ],
    });
  },
  verify: (q) => {
    const [t1, t2] = readNumbers(q.prompt);
    const zero = given(q, 'T (in K)');
    // Both isothermal steps of a Carnot cycle, with ln(V₂/V₁) = ln(V₃/V₄) = 0.8 and μR = 1.
    const [Q1, Q2] = [(t1! + zero) * 0.8, (t2! + zero) * 0.8];
    return agrees(q, (100 * (Q1 - Q2)) / Q1);
  },
};

const RAISES: { t2: number; a: number; b: number }[] = [];
const raise = (t2: number, a: number, b: number) => (t2 + ZERO) * (100 / (100 - b) - 100 / (100 - a));
const raiseErrors = (t2: number, a: number, b: number) => [t2 * (100 / (100 - b) - 100 / (100 - a)), ((t2 + ZERO) * 100 * (b / a - 1)) / (100 - a), (t2 + ZERO) * (100 / (100 - b))];
for (const t2 of [7, 17, 27, 37, 47, 57])
  for (const [a, b] of [[20, 25], [20, 40], [25, 40], [25, 50], [30, 40], [20, 36], [36, 50], [40, 52]] as const) {
    // A sink at 300 K or 320 K with 50% leads to a source that the labs or the lesson name.
    if ((t2 === 27 || t2 === 47) && b === 50) continue;
    // So do these two: the lab's presets show 25% and 40% (300 K), 20% and 36% (320 K), always from 400 K to 500 K.
    if ((t2 === 27 && a === 25 && b === 40) || (t2 === 47 && a === 20 && b === 36)) continue;
    if (ok(raise(t2, a, b), raiseErrors(t2, a, b))) RAISES.push({ t2, a, b });
  }

export const carnotSource: Template<NumericQuestion> = {
  ...meta('carnot-source', 'carnot', 'complex', ADVANCED),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { t2, a, b } = rng.pick(RAISES);
    const T2 = t2 + ZERO;
    const [Ta, Tb] = [(T2 * 100) / (100 - a), (T2 * 100) / (100 - b)];
    const [celsius, linear, final] = raiseErrors(t2, a, b);
    return numeric({
      prompt: `A Carnot engine gives its waste heat to a sink at ${t2} °C and has an efficiency of ${a}%. The sink stays as it is. By how many kelvin must the temperature of the source be raised to bring the efficiency to ${b}%?`,
      conventions: [K_NOTE, sig3],
      hints: ['η = 1 − T₂/T₁, so T₁ = T₂/(1 − η).', 'Find the temperature of the source before and after.'],
      working: [
        { title: 'Sink', text: `$T_2 = ${t2} + ${ZERO} = ${T2}$ K` },
        { title: 'Source before', text: `$T_1 = \\dfrac{${T2}}{${nt(1 - a / 100)}} = ${nt(Ta, 1)}$ K` },
        { title: 'Source after', text: `$T_1' = \\dfrac{${T2}}{${nt(1 - b / 100)}} = ${nt(Tb, 1)}$ K` },
        { title: 'Difference', text: `${t3(Tb - Ta)} K` },
      ],
      explanation: 'The gain gets smaller and smaller: to come near 100% the source would have to be hotter without limit.',
      exact: Tb - Ta,
      unit: 'K',
      errors: [
        { value: celsius!, mistake: 'Used the temperature of the sink in °C', why: 'η = 1 − T₂/T₁ holds for absolute temperatures, in kelvin.', key: true, misconceptionId: 'celsius-in-efficiency' },
        { value: linear!, mistake: 'Took the efficiency as proportional to the temperature of the source', why: 'It is 1 − η that goes with 1/T₁. Work out both temperatures.', misconceptionId: 'efficiency-by-source' },
        { value: final!, mistake: 'Gave the new temperature of the source', why: 'The question asks by how much it must be raised.', misconceptionId: 'efficiency-by-source' },
      ],
    });
  },
  verify: (q) => {
    const [t2, a, b] = readNumbers(q.prompt);
    const T2 = t2! + given(q, 'T (in K)');
    // The source is heated until the efficiency reaches each of the two values: bisection.
    const reach = (eta: number) => {
      let [lo, hi] = [T2, 100 * T2];
      for (let k = 0; k < 80; k++) {
        const T = (lo + hi) / 2;
        if ((T - T2) / T < eta) lo = T;
        else hi = T;
      }
      return lo;
    };
    return agrees(q, reach(b! / 100) - reach(a! / 100));
  },
};

const CYCLES: { t1: number; t2: number; Q: number; ask: 'W' | 'Q2' }[] = [];
for (const [t1, t2] of [[207, 27], [327, 87], [427, 77], [527, 87], [177, 27], [287, 7], [477, 27], [357, 57]] as const)
  for (const Q of [600, 800, 1200, 1500, 2000, 2500]) {
    const [T1, T2] = [t1 + ZERO, t2 + ZERO];
    const [W, Q2] = [Q * (1 - T2 / T1), (Q * T2) / T1];
    if (ok(W, [Q * (1 - t2 / t1), Q2, (Q * (T1 - T2)) / T2])) CYCLES.push({ t1, t2, Q, ask: 'W' });
    if (ok(Q2, [(Q * t2) / t1, W, Q])) CYCLES.push({ t1, t2, Q, ask: 'Q2' });
  }

export const carnotHeat: Template<NumericQuestion> = {
  ...meta('carnot-heat', 'carnot', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { t1, t2, Q, ask } = rng.pick(CYCLES);
    const [T1, T2] = [t1 + ZERO, t2 + ZERO];
    const [W, Q2] = [Q * (1 - T2 / T1), (Q * T2) / T1];
    const forWork = ask === 'W';
    const kelvin = { title: 'Temperatures', text: `$T_1 = ${T1}$ K, $\\ T_2 = ${T2}$ K` };
    const sink = { title: 'Heat for the sink', text: `$\\dfrac{Q_2}{Q_1} = \\dfrac{T_2}{T_1}$, so $Q_2 = ${Q}\\times\\dfrac{${T2}}{${T1}} = ${t3(Q2)}$ J` };
    return numeric({
      prompt: `A Carnot engine works between ${t1} °C and ${t2} °C. In each cycle it takes in ${Q} J of heat at the higher temperature. ${forWork ? 'How much work does it do in a cycle, in J?' : 'How much heat does it give to the sink in a cycle, in J?'}`,
      conventions: [K_NOTE, sig3],
      hints: ['For a Carnot engine Q₂/Q₁ = T₂/T₁, in kelvin.', ...(forWork ? ['W = Q₁ − Q₂.'] : [])],
      working: forWork ? [kelvin, sink, { title: 'Work', text: `$W = Q_1 - Q_2 = ${Q}\\left(1 - \\dfrac{${T2}}{${T1}}\\right) = ${t3(W)}$ J` }] : [kelvin, sink],
      explanation: 'The heats go with the absolute temperatures of the two bodies. This even serves to define the kelvin scale.',
      exact: forWork ? W : Q2,
      unit: 'J',
      errors: forWork
        ? [
            { value: Q * (1 - t2 / t1), mistake: 'Used the temperatures in °C', why: 'Q₂/Q₁ = T₂/T₁ holds for absolute temperatures, in kelvin.', key: true, misconceptionId: 'celsius-in-efficiency' },
            { value: Q2, mistake: 'Gave the heat for the sink', why: 'Q₁T₂/T₁ is what the sink gets. The work is the rest.', misconceptionId: 'ratio-as-efficiency' },
            { value: (Q * (T1 - T2)) / T2, mistake: 'Divided by the temperature of the sink', why: 'η = (T₁ − T₂)/T₁: the temperature of the source stands below the line.', misconceptionId: 'wrong-denominator' },
          ]
        : [
            { value: (Q * t2) / t1, mistake: 'Used the temperatures in °C', why: 'Q₂/Q₁ = T₂/T₁ holds for absolute temperatures, in kelvin.', key: true, misconceptionId: 'celsius-in-efficiency' },
            { value: W, mistake: 'Gave the work', why: 'Q₁(1 − T₂/T₁) is the work. The sink gets the rest, Q₁T₂/T₁.', misconceptionId: 'ratio-as-efficiency' },
          ],
    });
  },
  verify: (q) => {
    const [t1, t2, Q] = readNumbers(q.prompt);
    const zero = given(q, 'T (in K)');
    // Heat is shared per kelvin: Q₁/T₁ for each kelvin of the sink.
    const perKelvin = Q! / (t1! + zero);
    let sink = 0;
    for (let k = 0; k < t2! + zero; k++) sink += perKelvin;
    return agrees(q, q.prompt.includes('work does') ? Q! - sink : sink);
  },
};

const LEAKS: { t2: number; t1: number; H: number }[] = [];
const leakErrors = (t2: number, t1: number, H: number) => {
  const [T1, T2] = [t1 + ZERO, t2 + ZERO];
  return [(H * (t1 - t2)) / Math.abs(t2), (H * (T1 - T2)) / T1, (H * T2) / (T1 - T2)];
};
for (const t2 of [-23, -13, -3, 1, 4, 7])
  for (const t1 of [22, 27, 32, 37, 42])
    for (const H of [90, 120, 150, 260, 350, 540]) {
      const W = (H * (t1 - t2)) / (t2 + ZERO);
      if (ok(W, leakErrors(t2, t1, H))) LEAKS.push({ t2, t1, H });
    }

export const carnotFridge: Template<NumericQuestion> = {
  ...meta('carnot-fridge', 'carnot', 'complex', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { t2, t1, H } = rng.pick(LEAKS);
    const [T1, T2] = [t1 + ZERO, t2 + ZERO];
    const W = (H * (T1 - T2)) / T2;
    const [celsius, wrong, inverted] = leakErrors(t2, t1, H);
    return numeric({
      prompt: `The inside of a cold store is kept at ${n(t2)} °C while the air outside is at ${t1} °C. Every second ${H} J of heat leak in through the walls. What is the smallest power with which a cooling machine could keep the store cold, in W?`,
      conventions: [K_NOTE, sig3],
      hints: ['The machine must take out as much heat in each second as leaks in.', 'The best machine is a Carnot refrigerator: α = T₂/(T₁ − T₂).'],
      working: [
        { title: 'Temperatures', text: `$T_1 = ${T1}$ K, $\\ T_2 = ${T2}$ K, $\\ T_1 - T_2 = ${T1 - T2}$ K` },
        { title: 'Best machine', text: `$\\alpha = \\dfrac{Q_2}{W} = \\dfrac{${T2}}{${T1 - T2}}$` },
        { title: 'Power', text: `$W = ${H}\\times\\dfrac{${T1 - T2}}{${T2}} = ${t3(W)}$ W` },
      ],
      explanation: 'A real machine needs several times this power.',
      exact: W,
      unit: 'W',
      errors: [
        { value: celsius!, mistake: 'Used the lower temperature in °C below the line', why: 'The difference is the same in °C and in K, but T₂ itself must be in kelvin.', key: true, misconceptionId: 'celsius-in-efficiency' },
        { value: wrong!, mistake: 'Divided by the temperature outside', why: '(T₁ − T₂)/T₁ is the efficiency of an engine. For a refrigerator Q₂ is counted, and it goes with T₂.', misconceptionId: 'wrong-denominator' },
        { value: inverted!, mistake: 'Turned the coefficient of performance upside down', why: 'α = Q₂/W, so W = Q₂/α. The machine needs less work than the heat it moves here.', misconceptionId: 'cop-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [t2, t1, H] = readNumbers(q.prompt);
    const zero = given(q, 'T (in K)');
    // Run a Carnot engine backwards: Q₁ = Q₂·T₁/T₂, and the work is what Q₁ has more.
    const Q1 = (H! / (t2! + zero)) * (t1! + zero);
    return agrees(q, Q1 - H!);
  },
};

export const cycleTemplates = [cycleHeat, cycleArea, cycleReturn];
export const secondLawTemplates = [lawCheck];
export const reversibleTemplates = [freeExpansion];
export const engineTemplates = [engineEfficiency, engineWaste, fridgeHeat];
export const carnotTemplates = [carnotEfficiency, carnotSource, carnotHeat, carnotFridge];
