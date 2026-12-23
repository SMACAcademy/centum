import type { GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, chosen, given, IDEAL, K_NOTE, KPA_LITRE, lead, LITRE, loopArea, mcq, meta, n, near, NO_ADVANCED, nt, numeric, ok, R, R_NOTE, readNumbers, sci, sciTex, sig3, SIGNS, strips, t3, tidy, ZERO } from './kit';

/**
 * Thermal equilibrium, internal energy, the first law and the work of a gas (reprint 11.2 to 11.5 and 11.7). The tables leave
 * out the cases of the lessons, checks, cards and hand-written questions; the lessons use values that no list here contains
 * (95 °C, a gas of 6 mol, 480 J, 1.6 × 10⁵ Pa, a first volume of 10 litres and so on).
 */

// ---------------------------------------------------------------- thermal-equilibrium

const TOWARDS = { out: 'From the ball to the water', in: 'From the water to the ball', none: 'No heat passes: the two are in thermal equilibrium.', depends: 'That depends on their heat capacities.' } as const;
type Way = 'out' | 'in' | 'none';
const MEETINGS: Record<Way, { c: number; K: number }[]> = { out: [], in: [], none: [] };
for (const c of [40, 43, 47, 52, 57, 60, 67, 72, 77, 82, 87])
  for (const K of [310, 320, 330, 340, 350, 360]) {
    const gap = c + ZERO - K;
    if (gap === 0) MEETINGS.none.push({ c, K });
    else if (Math.abs(gap) >= 3 && Math.abs(gap) <= 25) MEETINGS[gap > 0 ? 'out' : 'in'].push({ c, K });
  }

export const heatDirection: Template<McqQuestion> = {
  ...meta('heat-direction', 'thermal-equilibrium', 'easy', NO_ADVANCED),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const way = rng.pick(['out', 'in', 'none', 'out', 'in'] as const);
    const { c, K } = rng.pick(MEETINGS[way]);
    const metal = rng.pick(['copper', 'steel', 'brass']);
    const depends = { value: TOWARDS.depends, mistake: 'Let the heat capacities decide the direction', why: 'They decide how far each temperature moves. The direction is decided by the temperatures alone.', misconceptionId: 'heat-by-energy' };
    const errors = {
      out: [
        { value: TOWARDS.in, mistake: `Compared ${c} with ${K} as they stand`, why: `One number is in °C, the other in K. In one unit: ${c} °C = ${c + ZERO} K, more than ${K} K.`, key: true as const, misconceptionId: 'scales-compared' },
        { value: TOWARDS.none, mistake: 'Took contact for equilibrium', why: 'Equilibrium comes only when both have the same temperature. At first they differ.', misconceptionId: 'equilibrium-misjudged' },
        depends,
      ],
      in: [
        { value: TOWARDS.out, mistake: 'Let the metal give the heat because it is a good conductor', why: `The material does not decide. ${c} °C = ${c + ZERO} K is less than ${K} K, so the ball takes heat in.`, key: true as const, misconceptionId: 'heat-by-energy' },
        { value: TOWARDS.none, mistake: 'Took contact for equilibrium', why: 'Equilibrium comes only when both have the same temperature. At first they differ.', misconceptionId: 'equilibrium-misjudged' },
        depends,
      ],
      none: [
        { value: TOWARDS.in, mistake: `Compared ${c} with ${K} as they stand`, why: `One number is in °C, the other in K. In one unit they are equal: ${c} °C = ${K} K.`, key: true as const, misconceptionId: 'scales-compared' },
        { value: TOWARDS.out, mistake: 'Let the metal give the heat because it is a good conductor', why: 'The material does not decide. The temperatures are equal, so no heat passes.', misconceptionId: 'heat-by-energy' },
        depends,
      ],
    }[way];
    return mcq(rng, {
      prompt: `A small ${metal} ball at ${c} °C is lowered into a large tank of water at ${K} K. Which way does heat pass at first?`,
      conventions: [K_NOTE],
      hints: ['Write both temperatures in one unit.', 'Heat passes by itself from the higher temperature to the lower one.'],
      working: [
        { title: 'One unit', text: `$${c} + ${ZERO} = ${c + ZERO}$ K for the ball, ${K} K for the water` },
        { title: 'Direction', text: way === 'none' ? 'The temperatures are equal, so no heat passes.' : `The ${way === 'out' ? 'ball' : 'water'} is hotter, so it gives heat to the ${way === 'out' ? 'water' : 'ball'}.` },
      ],
      explanation: 'The large tank has far more internal energy than the ball, but that does not matter for the direction.',
      correct: TOWARDS[way],
      errors,
    });
  },
  verify: (q) => {
    const [c, K] = readNumbers(q.prompt);
    // Both on the Fahrenheit scale.
    const gap = Math.round((1.8 * c! + 32 - (1.8 * (K! - ZERO) + 32)) * 1e6);
    return chosen(q) === TOWARDS[gap > 0 ? 'out' : gap < 0 ? 'in' : 'none'];
  },
};

const CONTACTS: { a: number; b: number; ta: number; tb: number }[] = [];
const contactErrors = (a: number, b: number, ta: number, tb: number) => [(ta + tb) / 2, (b * ta + a * tb) / (a + b), tb + (a * (ta - tb)) / b];
for (const a of [1200, 1500, 1800, 2400, 3000])
  for (const b of [1200, 1500, 1800, 2400, 3000, 3600, 4500, 6000])
    for (const ta of [60, 70, 80, 85, 90])
      for (const tb of [15, 20, 25, 30]) {
        const T = (a * ta + b * tb) / (a + b);
        if (a !== b && tidy(T, 1) && ok(T, contactErrors(a, b, ta, tb))) CONTACTS.push({ a, b, ta, tb });
      }

export const contactTemperature: Template<NumericQuestion> = {
  ...meta('contact-temperature', 'thermal-equilibrium', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { a, b, ta, tb } = rng.pick(CONTACTS);
    const T = (a * ta + b * tb) / (a + b);
    const [average, swapped, whole] = contactErrors(a, b, ta, tb);
    return numeric({
      prompt: `Two closed tanks of gas stand side by side in an insulated box, with an insulating wall between them. Tank A is at ${ta} °C and has a heat capacity of ${a} J/K; tank B is at ${tb} °C and has ${b} J/K. The wall is replaced by a metal sheet that lets heat pass. At what temperature do the tanks come into thermal equilibrium? Answer in °C.`,
      conventions: ['The volumes do not change, no heat is lost, and the sheet takes in no heat.', sig3],
      hints: ['The heat that A gives is the heat that B takes in.', 'Heat = heat capacity × change of temperature.'],
      working: [
        { title: 'Heat given = heat taken in', text: `$${a}\\,(${ta} - T) = ${b}\\,(T - ${tb})$` },
        { title: 'Answer', text: `$T = \\dfrac{${a}\\times${ta} + ${b}\\times${tb}}{${a + b}} = ${nt(T)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'From then on nothing changes any more: equal temperatures are the mark of thermal equilibrium.',
      exact: T,
      unit: '°C',
      errors: [
        { value: average!, mistake: 'Took the plain average of the temperatures', why: 'That is right only for equal heat capacities. The tank with the larger one changes its temperature less.', key: true, misconceptionId: 'plain-average' },
        { value: swapped!, mistake: 'Gave each temperature the heat capacity of the other tank', why: 'The final temperature lies nearer to that of the tank with the larger heat capacity.', misconceptionId: 'capacities-swapped' },
        { value: whole!, mistake: `Let tank A cool all the way to ${tb} °C`, why: 'A stops giving heat as soon as both have the same temperature.', misconceptionId: 'one-goes-all-the-way' },
      ],
    });
  },
  verify: (q) => {
    const [ta, a, tb, b] = readNumbers(q.prompt);
    // Bisection on the balance of heat.
    let [lo, hi] = [tb!, ta!];
    for (let k = 0; k < 60; k++) {
      const T = (lo + hi) / 2;
      if (a! * (ta! - T) > b! * (T - tb!)) lo = T;
      else hi = T;
    }
    return agrees(q, lo);
  },
};

// ---------------------------------------------------------------- internal-energy

type StateCase = { ask: 'P' | 'mu'; mu: number; V: number; t: number; P: number };
const STATES: StateCase[] = [];
for (const V of [15, 20, 25, 30, 40, 50])
  for (const t of [7, 27, 47, 57, 127]) {
    const T = t + ZERO;
    for (const mu of [0.5, 0.8, 1.5, 2, 3, 4]) {
      const P = (mu * R * T) / (V / 1000);
      if (P >= 6e4 && P <= 8e5 && ok(P, [(P * t) / T, P / 1000, P / mu])) STATES.push({ ask: 'P', mu, V, t, P });
    }
    for (const P of [1.5e5, 2e5, 2.4e5, 3e5, 4e5]) {
      const mu = (P * V) / 1000 / (R * T);
      if (mu >= 0.5 && ok(mu, [(mu * T) / t, mu * 1000, 1 / mu])) STATES.push({ ask: 'mu', mu, V, t, P });
    }
  }

export const stateOfGas: Template<NumericQuestion> = {
  ...meta('state-of-gas', 'internal-energy', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const ask = rng.pick(['P', 'mu'] as const);
    const { mu, V, t, P } = rng.pick(STATES.filter((s) => s.ask === ask));
    const T = t + ZERO;
    const kelvin = { title: 'State variables in SI units', text: `$T = ${t} + ${ZERO} = ${T}$ K, $\\ V = ${nt(V / 1000)}\\ \\text{m}^3$` };
    const celsiusWhy = 'In the equation of state T is the absolute temperature, in kelvin.';
    const common = { hints: ['The equation of state of an ideal gas: PV = μRT.', 'Kelvin for T, cubic metres for V.'], conventions: [IDEAL, R_NOTE, K_NOTE, LITRE, sig3] };
    if (ask === 'P')
      return numeric({
        prompt: `A steel cylinder of ${V} litres holds ${mu} mol of a gas in equilibrium at ${t} °C. What is the pressure of the gas, in Pa?`,
        ...common,
        working: [kelvin, { title: 'Equation of state', text: `$P = \\dfrac{\\mu RT}{V} = \\dfrac{${mu}\\times${R}\\times${T}}{${nt(V / 1000)}} = ${t3(P)}$ Pa` }],
        explanation: 'Once μ, V and T are fixed, the pressure is fixed too: an equation of state links the state variables.',
        exact: P,
        unit: 'Pa',
        errors: [
          { value: (P * t) / T, mistake: 'Used the temperature in °C', why: celsiusWhy, key: true, misconceptionId: 'celsius-in-gas-law' },
          { value: P / 1000, mistake: 'Left the volume in litres', why: 'R is in joules, so P is in pascal only if V is in cubic metres.', misconceptionId: 'units-not-matched' },
          { value: P / mu, mistake: 'Left out the number of moles', why: 'PV = RT holds for one mole only.', misconceptionId: 'moles-ignored' },
        ],
      });
    return numeric({
      prompt: `A steel cylinder of ${V} litres holds a gas in equilibrium at ${t} °C. The absolute pressure of the gas is ${sci(P)} Pa. How many moles of gas are in it?`,
      ...common,
      working: [kelvin, { title: 'Equation of state', text: `$\\mu = \\dfrac{PV}{RT} = \\dfrac{${sciTex(P)}\\times${nt(V / 1000)}}{${R}\\times${T}} = \\dfrac{${nt((P * V) / 1000)}}{${nt(R * T)}} = ${t3(mu)}$ mol` }],
      explanation: 'P, V and T are easy to measure; the equation of state then counts the molecules for us.',
      exact: mu,
      unit: 'mol',
      errors: [
        { value: (mu * T) / t, mistake: 'Used the temperature in °C', why: celsiusWhy, key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: mu * 1000, mistake: 'Left the volume in litres', why: 'With P in pascal and R in joules, V must be in cubic metres.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const x = readNumbers(q.prompt);
    const r = given(q, 'R =');
    const zero = given(q, 'T (in K)');
    // The numbers are put back into PV − μRT: it must vanish.
    const [mu, V, t, P] = q.unit === 'Pa' ? [x[1]!, x[0]!, x[2]!, q.exact!] : [q.exact!, x[0]!, x[1]!, x[2]!];
    return near(P * V * 1e-3, mu * r * (t + zero), 1e-9) && agrees(q, q.exact!);
  },
};

/** Molar heat capacities of gases near room temperature, J/(mol K), as XI-10 prints them. */
export const GASES = [
  { gas: 'helium', cp: 20.8, cv: 12.5 },
  { gas: 'hydrogen', cp: 28.8, cv: 20.4 },
  { gas: 'nitrogen', cp: 29.1, cv: 20.8 },
  { gas: 'oxygen', cp: 29.4, cv: 21.1 },
] as const;
export const capacitiesNote = (g: (typeof GASES)[number]) => `For ${g.gas}: Cₚ = ${n(g.cp)} J/(mol K) and Cᵥ = ${n(g.cv)} J/(mol K).`;
const ROUTES = ['Its pressure stays the same, and its volume grows.', 'On the way its pressure falls and its volume grows.', 'On the way both its pressure and its volume grow.'] as const;
const WARMINGS: { g: (typeof GASES)[number]; mu: number; t1: number; dT: number }[] = [];
for (const g of GASES)
  for (const mu of [0.4, 0.5, 1.5, 2, 3, 5])
    for (const t1 of [15, 20, 25, 30])
      for (const dT of [20, 30, 40, 60, 80]) if (ok(mu * g.cv * dT, [mu * g.cp * dT, mu * g.cv * (t1 + dT), g.cv * dT])) WARMINGS.push({ g, mu, t1, dT });

export const energyOfState: Template<NumericQuestion> = {
  ...meta('energy-of-state', 'internal-energy', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { g, mu, t1, dT } = rng.pick(WARMINGS);
    const route = rng.pick(ROUTES);
    const U = mu * g.cv * dT;
    return numeric({
      prompt: `${mu} mol of ${g.gas} is warmed from ${t1} °C to ${t1 + dT} °C. ${route} By how much does its internal energy grow, in J?`,
      conventions: [capacitiesNote(g), 'The gas behaves as an ideal gas.', sig3],
      hints: ['The internal energy of an ideal gas depends on its temperature only, not on the path.', 'Along which path would all the heat become internal energy?'],
      working: [
        { title: 'Choose an easy path', text: 'At a constant volume no work is done, so $\\Delta U = \\mu C_v\\,\\Delta T$. U is a state variable: every path between the same temperatures gives the same.' },
        { title: 'Answer', text: `$\\Delta U = ${mu}\\times${g.cv}\\times${dT} = ${t3(U)}$ J` },
      ],
      explanation: 'The heat does depend on the path; the change of the internal energy does not.',
      exact: U,
      unit: 'J',
      errors: [
        { value: mu * g.cp * dT, mistake: 'Used Cₚ because the volume changes', why: 'μCₚΔT is the heat at a constant pressure. It contains the work too, and that leaves the gas.', key: true, misconceptionId: 'cp-for-cv' },
        { value: mu * g.cv * (t1 + dT), mistake: 'Used the final temperature instead of the change', why: `The gas starts at ${t1} °C, so the change is ${dT} K.`, misconceptionId: 'final-for-change' },
        { value: g.cv * dT, mistake: 'Left out the number of moles', why: 'Cᵥ is the value for one mole and one kelvin.', misconceptionId: 'moles-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [mu, t1, t2] = readNumbers(q.prompt);
    const [cp, cv] = readNumbers(q.conventions[0]!);
    // Heat at a constant pressure less the work done there, kelvin by kelvin.
    let U = 0;
    for (let t = t1!; t < t2!; t++) U += mu! * cp! - mu! * (cp! - cv!);
    return agrees(q, U);
  },
};

const TWO_WAYS: { q1: number; w1: number; w2: number; ask: 'Q' | 'W' }[] = [];
for (const q1 of [360, 420, 520, 600, 750, 840])
  for (const w1 of [110, 150, 180, 240])
    for (const w2 of [60, 90, 200, 270, 320]) {
      const q2 = q1 - w1 + w2;
      if (w1 === w2) continue;
      if (ok(q2, [q1, q1 + w1 - w2, q1 - w1])) TWO_WAYS.push({ q1, w1, w2, ask: 'Q' });
      if (ok(w2, [w1, w1 + q1 - q2, q2])) TWO_WAYS.push({ q1, w1, w2, ask: 'W' });
    }

export const twoPaths: Template<NumericQuestion> = {
  ...meta('two-paths', 'internal-energy', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { q1, w1, w2, ask } = rng.pick(TWO_WAYS);
    const q2 = q1 - w1 + w2;
    const dU = q1 - w1;
    const start = `A gas is taken from a state A to a state B in two ways. On the first way it takes in ${q1} J of heat and does ${w1} J of work.`;
    const first = { title: 'First way', text: `$\\Delta U = \\Delta Q - \\Delta W = ${q1} - ${w1} = ${dU}$ J` };
    const common = { conventions: [SIGNS, sig3], hints: ['Which quantity must have the same change on both ways?', 'Find ΔU from the first way.'], unit: 'J', explanation: 'Heat and work belong to the path, but their difference ΔU belongs to the two states.' };
    if (ask === 'Q')
      return numeric({
        prompt: `${start} On the second way it does ${w2} J of work. How much heat does it take in there, in J?`,
        ...common,
        working: [first, { title: 'Second way', text: `The same ΔU: $\\Delta Q = \\Delta U + \\Delta W = ${dU} + ${w2} = ${q2}$ J` }],
        exact: q2,
        errors: [
          { value: q1, mistake: 'Took the same heat for both ways', why: 'Heat depends on the path. Only the change of a state variable, here U, is the same.', key: true, misconceptionId: 'path-dependent-u' },
          { value: q1 + w1 - w2, mistake: 'Used ΔU = ΔQ + ΔW', why: 'The work that the gas does takes energy out of it: ΔU = ΔQ − ΔW.', misconceptionId: 'sign-of-work' },
          { value: dU, mistake: 'Left out the work on the second way', why: `${dU} J is the change of the internal energy. The gas needs ${w2} J more for the work.`, misconceptionId: 'term-left-out' },
        ],
      });
    return numeric({
      prompt: `${start} On the second way it takes in ${q2} J of heat. How much work does it do there, in J?`,
      ...common,
      working: [first, { title: 'Second way', text: `The same ΔU: $\\Delta W = \\Delta Q - \\Delta U = ${q2} - ${dU} = ${w2}$ J` }],
      exact: w2,
      errors: [
        { value: w1, mistake: 'Took the same work for both ways', why: 'Work depends on the path. Only the change of a state variable, here U, is the same.', key: true, misconceptionId: 'path-dependent-u' },
        { value: w1 + q1 - q2, mistake: 'Used ΔU = ΔQ + ΔW', why: 'The work that the gas does takes energy out of it: ΔU = ΔQ − ΔW.', misconceptionId: 'sign-of-work' },
        { value: q2, mistake: 'Turned all the heat into work', why: `A part of the heat, ${dU} J, stays in the gas as internal energy.`, misconceptionId: 'term-left-out' },
      ],
    });
  },
  verify: (q) => {
    const [q1, w1, x] = readNumbers(q.prompt);
    // Go to B on the first way and back on the second one: over this round trip the net heat equals the net work.
    return agrees(q, q.prompt.includes('How much heat') ? x! + (q1! - w1!) : x! - (q1! - w1!));
  },
};

// ---------------------------------------------------------------- first-law

const STROKES: { q: number; w: number }[] = [];
for (const q of [120, 150, 180, 240, 250, 300, 350, 400])
  for (const w of [40, 50, 70, 90, 110, 140, 160]) if (q !== w && apart([q - w, q + w])) STROKES.push({ q, w });
const grows = (x: number) => `It ${x > 0 ? 'grows' : 'falls'} by ${Math.abs(x)} J.`;
const signed = (text: string) => (text.includes('grows') ? 1 : -1) * lead(text);

export const energyChange: Template<McqQuestion> = {
  ...meta('energy-change', 'first-law', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { q, w } = rng.pick(STROKES);
    const heatIn = rng.bool();
    const workOut = rng.bool();
    const [dQ, dW] = [heatIn ? q : -q, workOut ? w : -w];
    const U = dQ - dW;
    return mcq(
      rng,
      {
        prompt: `In one step a gas ${heatIn ? 'takes in' : 'gives out'} ${q} J of heat, and ${workOut ? `does ${w} J of work on the piston` : `the piston does ${w} J of work on the gas`}. What happens to the internal energy of the gas?`,
        conventions: [SIGNS],
        hints: ['Write ΔQ and ΔW with their signs first.', 'ΔU = ΔQ − ΔW.'],
        working: [
          { title: 'Signs', text: `$\\Delta Q = ${dQ > 0 ? '+' : ''}${dQ}$ J, $\\ \\Delta W = ${dW > 0 ? '+' : ''}${dW}$ J` },
          { title: 'First law', text: `$\\Delta U = \\Delta Q - \\Delta W = ${dQ < 0 ? `(${dQ})` : dQ} - ${dW < 0 ? `(${dW})` : dW} = ${U > 0 ? '+' : ''}${U}$ J` },
        ],
        explanation: 'Heat that goes in and work done on the gas raise U; heat that goes out and work done by the gas lower it.',
        correct: grows(U),
        errors: [
          { value: grows(dQ + dW), mistake: workOut ? 'Added the work that the gas does' : 'Subtracted the work that is done on the gas', why: workOut ? 'The gas pays for its work with energy, so this work is subtracted.' : 'The piston gives energy to the gas, so this work is added.', key: true, misconceptionId: 'sign-of-work' },
          { value: grows(-dQ - dW), mistake: 'Gave the heat the wrong sign', why: heatIn ? 'Heat that the gas takes in raises its internal energy.' : 'Heat that the gas gives out lowers its internal energy.', misconceptionId: 'sign-of-heat' },
          { value: grows(-dQ + dW), mistake: 'Gave both the heat and the work the wrong sign', why: 'ΔQ is positive when heat goes in, ΔW is positive when the gas does work, and ΔU = ΔQ − ΔW.', misconceptionId: 'sign-of-heat' },
        ],
      },
      { correct: U, of: signed },
    );
  },
  verify: (q) => {
    const [heat, work] = readNumbers(q.prompt);
    // An energy account that starts with 1000 J.
    let account = 1000;
    account += q.prompt.includes('takes in') ? heat! : -heat!;
    account += q.prompt.includes('on the piston') ? -work! : work!;
    return account - 1000 === signed(chosen(q));
  },
};

type FirstLaw = { form: 'work' | 'heat' | 'loss'; x: number; u: number };
const FIRST: FirstLaw[] = [];
for (const x of [2.4, 3.6, 4.5, 5.2, 6.4, 7.5, 8.4])
  for (const u of [1.3, 1.6, 2.1, 2.7, 3.3, 4.2]) {
    if (x - u < 0.5 || !ok(x - u, [x + u, x, u])) continue;
    for (const form of ['work', 'heat', 'loss'] as const) FIRST.push({ form, x, u });
  }

export const firstLawFind: Template<NumericQuestion> = {
  ...meta('first-law-find', 'first-law', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { form, x, u } = rng.pick(FIRST);
    const y = Number((x - u).toFixed(6));
    const common = { conventions: [SIGNS, sig3], exact: y, unit: 'kJ' };
    if (form === 'work')
      return numeric({
        prompt: `A gas takes in ${x} kJ of heat, and its internal energy grows by ${u} kJ. How much work does the gas do, in kJ?`,
        ...common,
        hints: ['ΔQ = ΔU + ΔW.', 'What is left of the heat after the internal energy has had its part?'],
        working: [{ title: 'First law', text: `$\\Delta W = \\Delta Q - \\Delta U = ${x} - ${u} = ${t3(y)}$ kJ` }],
        explanation: 'The heat is shared: one part stays in the gas, the other leaves it as work.',
        errors: [
          { value: x + u, mistake: 'Added the change of the internal energy', why: 'The gas cannot do more work than the heat it gets while its own energy grows.', key: true, misconceptionId: 'sign-of-energy' },
          { value: x, mistake: 'Turned all the heat into work', why: `${u} kJ of the heat stay in the gas as internal energy.`, misconceptionId: 'energy-change-ignored' },
        ],
      });
    if (form === 'heat')
      return numeric({
        prompt: `A gas expands and does ${x} kJ of work. Meanwhile its internal energy falls by ${u} kJ. How much heat does the gas take in, in kJ?`,
        ...common,
        hints: ['ΔU is negative here.', 'ΔQ = ΔU + ΔW.'],
        working: [{ title: 'First law', text: `$\\Delta Q = \\Delta U + \\Delta W = -${u} + ${x} = ${t3(y)}$ kJ` }],
        explanation: 'A part of the work is paid for by the internal energy, so less heat is needed.',
        errors: [
          { value: x + u, mistake: 'Took the fall of the internal energy as a growth', why: 'ΔU is negative: the gas gives up some of its own energy, and that helps to pay for the work.', key: true, misconceptionId: 'sign-of-energy' },
          { value: x, mistake: 'Left out the change of the internal energy', why: `ΔQ = ΔW holds only if U does not change. Here it falls by ${u} kJ.`, misconceptionId: 'energy-change-ignored' },
        ],
      });
    return numeric({
      prompt: `While a gas expands, its internal energy falls by ${x} kJ and it gives out ${u} kJ of heat. How much work does the gas do, in kJ?`,
      ...common,
      hints: ['Both ΔU and ΔQ are negative here.', 'ΔW = ΔQ − ΔU.'],
      working: [{ title: 'First law', text: `$\\Delta W = \\Delta Q - \\Delta U = (-${u}) - (-${x}) = ${t3(y)}$ kJ` }],
      explanation: 'The energy that the gas loses leaves it in two ways: as heat and as work.',
      errors: [
        { value: x + u, mistake: 'Counted the heat as taken in', why: 'The gas gives this heat out, so ΔQ is negative.', key: true, misconceptionId: 'sign-of-heat' },
        { value: x, mistake: 'Left out the heat', why: `Of the ${x} kJ that the gas loses, ${u} kJ leave as heat. Only the rest is work.`, misconceptionId: 'heat-ignored' },
      ],
    });
  },
  verify: (q) => {
    const x = readNumbers(q.prompt);
    const [dQ, dU, dW] = q.prompt.includes('How much heat') ? [q.exact!, -x[1]!, x[0]!] : q.prompt.includes('falls') ? [-x[1]!, -x[0]!, q.exact!] : [x[0]!, x[1]!, q.exact!];
    return near(1000 + dQ, 1000 + dU + dW, 1e-12) && agrees(q, q.exact!);
  },
};

const STIRRED: { P: number; H: number; t: number }[] = [];
for (const P of [90, 120, 150, 160, 200, 250])
  for (const H of [15, 20, 30, 40, 50, 70])
    for (const t of [3, 4, 5, 8, 10, 12, 15]) {
      const U = ((P - H) * t * 60) / 1000;
      if (H < 0.6 * P && ok(U, [((P + H) * t * 60) / 1000, (P * t * 60) / 1000, ((P - H) * t) / 1000])) STIRRED.push({ P, H, t });
    }

export const stirredTank: Template<NumericQuestion> = {
  ...meta('stirred-tank', 'first-law', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { P, H, t } = rng.pick(STIRRED);
    const U = ((P - H) * t * 60) / 1000;
    return numeric({
      prompt: `A motor drives a paddle wheel in a closed tank of oil and does ${P} J of work on the oil in every second. Through the wall of the tank ${H} J of heat leave the oil in every second. By how much does the internal energy of the oil grow in ${t} minutes? Answer in kJ.`,
      conventions: ['The volume of the oil does not change, and the paddle wheel itself takes up no energy.', sig3],
      hints: ['Work done on the oil raises its internal energy; heat that leaves lowers it.', 'A minute has 60 seconds.'],
      working: [
        { title: 'In one second', text: `$\\Delta Q = -${H}$ J, $\\ \\Delta W = -${P}$ J, so $\\Delta U = \\Delta Q - \\Delta W = -${H} + ${P} = ${P - H}$ J` },
        { title: `In ${t} minutes`, text: `$\\Delta U = ${P - H}\\times${t * 60} = ${nt((P - H) * t * 60)}$ J = ${t3(U)} kJ` },
      ],
      explanation: 'The oil gets warmer although no heat is given to it: work can raise the internal energy just as heat can.',
      exact: U,
      unit: 'kJ',
      errors: [
        { value: ((P + H) * t * 60) / 1000, mistake: 'Counted the heat that leaves as heat that comes in', why: 'The heat passes out of the oil, so it lowers the internal energy.', key: true, misconceptionId: 'sign-of-heat' },
        { value: (P * t * 60) / 1000, mistake: 'Left out the heat that leaves', why: `Of the ${P} J in each second, ${H} J leave through the wall.`, misconceptionId: 'heat-ignored' },
        { value: ((P - H) * t) / 1000, mistake: 'Left the time in minutes', why: 'The two rates are per second, so the time must be in seconds.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [P, H, t] = readNumbers(q.prompt);
    let U = 0;
    for (let s = 0; s < t! * 60; s++) U += P! - H!;
    return agrees(q, U / 1000);
  },
};

const VAPOURS: { m: number; L: number; V: number }[] = [];
for (const m of [0.2, 0.25, 0.4, 0.5, 2, 4])
  for (const [L, v] of [[3.5, 0.34], [3.9, 0.38], [5.2, 0.46], [8.5, 0.62], [4.5, 0.4], [6, 0.5]] as const) {
    const V = Number((m * v).toFixed(4));
    const U = m * L * 100 - 100 * V;
    if (ok(U, [m * L * 100, m * L * 100 + 100 * V, L * 100 - 100 * V])) VAPOURS.push({ m, L, V });
  }

export const vapourEnergy: Template<NumericQuestion> = {
  ...meta('vapour-energy', 'first-law', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, L, V } = rng.pick(VAPOURS);
    const [Q, W] = [m * L * 100, 100 * V];
    return numeric({
      prompt: `${m} kg of a liquid is at its boiling point under a constant pressure of 1.0 × 10⁵ Pa. Heat turns all of it into vapour of the same temperature. The vapour fills ${n(V, 4)} m³. By how much does the internal energy of the substance grow? Answer in kJ.`,
      conventions: [`Latent heat of vaporisation of the liquid = ${L.toFixed(1)} × 10⁵ J/kg. The volume of the liquid is so small that it can be ignored.`, sig3],
      hints: ['The heat for the change of state is mL.', 'While it expands, the vapour pushes the surroundings away. This work leaves the substance.'],
      working: [
        { title: 'Heat taken in', text: `$\\Delta Q = mL = ${m}\\times${L.toFixed(1)}\\times10^5$ J = ${nt(Q)} kJ` },
        { title: 'Work done', text: `$\\Delta W = P\\,\\Delta V = 1.0\\times10^5\\times${nt(V, 4)}$ J = ${nt(W)} kJ` },
        { title: 'First law', text: `$\\Delta U = \\Delta Q - \\Delta W = ${nt(Q)} - ${nt(W)} = ${t3(Q - W)}$ kJ` },
      ],
      explanation: 'The temperature does not change, but the internal energy does: the molecules have been pulled apart.',
      exact: Q - W,
      unit: 'kJ',
      errors: [
        { value: Q, mistake: 'Took the whole latent heat as internal energy', why: 'A part of it leaves the substance at once, as work on the surroundings.', key: true, misconceptionId: 'work-ignored' },
        { value: Q + W, mistake: 'Added the work', why: 'The vapour does the work, so ΔU = ΔQ − ΔW.', misconceptionId: 'sign-of-work' },
        { value: L * 100 - W, mistake: 'Left out the mass in the latent heat', why: 'L is the heat for one kilogram. Multiply it by the mass.', misconceptionId: 'mass-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [m, P, V] = readNumbers(q.prompt);
    const L = given(q, 'Latent heat');
    // Gram by gram: the heat for each gram less the work for the volume that it adds.
    const grams = Math.round(m! * 1000);
    let U = 0;
    for (let k = 0; k < grams; k++) U += L / 1000 - (P! * V!) / grams;
    return agrees(q, U / 1000);
  },
};

// ---------------------------------------------------------------- work-pv

const PUSHES: { P: number; V1: number; V2: number }[] = [];
for (const P of [1.2, 1.5, 1.8, 2, 2.5, 3])
  for (const [V1, V2] of [[2, 5], [3, 7], [4, 9], [5, 8], [6, 11], [8, 14], [12, 20], [9, 4], [7, 3], [14, 8], [15, 6], [20, 12]] as const) {
    const W = P * 100 * Math.abs(V2 - V1);
    if (ok(W, [P * 100 * V2, W * 1000, P * 100 * (V1 + V2)])) PUSHES.push({ P, V1, V2 });
  }

export const workConstantPressure: Template<NumericQuestion> = {
  ...meta('work-constant-pressure', 'work-pv', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { P, V1, V2 } = rng.pick(PUSHES);
    const out = V2 > V1;
    const d = Math.abs(V2 - V1);
    const W = P * 100 * d;
    return numeric({
      prompt: `At a constant pressure of ${P.toFixed(1)} × 10⁵ Pa the volume of a gas ${out ? 'grows' : 'shrinks'} from ${V1} litres to ${V2} litres. How much work ${out ? 'does the gas do' : 'is done on the gas'}, in J?`,
      conventions: [LITRE, sig3],
      hints: ['At a constant pressure the work is PΔV.', 'Change the volume to cubic metres.'],
      working: [
        { title: 'Change of the volume', text: `$|\\Delta V| = ${d}$ litres $= ${d}\\times10^{-3}\\ \\text{m}^3$` },
        { title: 'Work', text: `$P\\,|\\Delta V| = ${P.toFixed(1)}\\times10^5\\times${d}\\times10^{-3} = ${t3(W)}$ J` },
      ],
      explanation: out ? 'The gas pushes the piston out, so it does the work.' : 'The piston pushes the gas together, so the surroundings do the work, and the work of the gas itself is negative.',
      exact: W,
      unit: 'J',
      errors: [
        { value: P * 100 * V2, mistake: 'Used the final volume instead of the change', why: `The gas filled ${V1} litres before. Only the change of the volume counts.`, key: true, misconceptionId: 'final-for-change' },
        { value: W * 1000, mistake: 'Left the volume in litres', why: 'Pascal times cubic metre gives joule: one litre is 10⁻³ m³.', misconceptionId: 'units-not-matched' },
        { value: P * 100 * (V1 + V2), mistake: 'Added the two volumes', why: 'ΔV is the difference of the two volumes.', misconceptionId: 'final-for-change' },
      ],
    });
  },
  verify: (q) => {
    const [P, V1, V2] = readNumbers(q.prompt);
    return agrees(q, Math.abs(strips(() => P!, V1! * 1e-3, V2! * 1e-3, 100)));
  },
};

const PISTONS: { P: number; A: number; d: number }[] = [];
for (const P of [1.2, 1.5, 2, 2.5, 3, 4])
  for (const A of [25, 40, 50, 60, 80, 120])
    for (const d of [4, 5, 6, 8, 12, 15]) {
      const W = P * 1e5 * A * 1e-4 * d * 1e-2;
      if (tidy(W, 1) && ok(W, [W * 100, P * 1e5 * A * 1e-4])) PISTONS.push({ P, A, d });
    }

export const pistonWork: Template<NumericQuestion> = {
  ...meta('piston-work', 'work-pv', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { P, A, d } = rng.pick(PISTONS);
    const F = P * 1e5 * A * 1e-4;
    const W = (F * d) / 100;
    return numeric({
      prompt: `Air in a cylinder pushes a piston with an area of ${A} cm² out by ${d} cm. The pressure of the air stays at ${P.toFixed(1)} × 10⁵ Pa. How much work does the air do on the piston, in J?`,
      conventions: ['1 cm² = 10⁻⁴ m².', sig3],
      hints: ['The force on the piston is pressure × area.', 'Work = force × distance; put the distance in metres.'],
      working: [
        { title: 'Force', text: `$F = PA = ${P.toFixed(1)}\\times10^5\\times${A}\\times10^{-4} = ${nt(F)}$ N` },
        { title: 'Work', text: `$W = Fd = ${nt(F)}\\times${nt(d / 100)} = ${t3(W)}$ J` },
      ],
      explanation: 'Area times distance is the change of the volume, so this is W = PΔV again.',
      exact: W,
      unit: 'J',
      errors: [
        { value: W * 100, mistake: 'Left the distance in centimetres', why: 'Newton times metre gives joule. Divide the centimetres by 100.', key: true, misconceptionId: 'units-not-matched' },
        { value: F, mistake: 'Gave the force instead of the work', why: `${nt(F)} N is the force PA. The work is this force times the distance.`, misconceptionId: 'force-as-work' },
      ],
    });
  },
  verify: (q) => {
    const [A, d, P] = readNumbers(q.prompt);
    // The volume swept in cubic centimetres, 10⁻⁶ m³ each.
    return agrees(q, P! * (A! * d! * 1e-6));
  },
};

type Line = { P1: number; P2: number; V1: number; V2: number };
const LINES: Line[] = [];
for (const [P1, P2] of [[300, 100], [250, 150], [400, 200], [200, 50], [100, 300], [150, 350], [350, 100], [100, 200]] as const)
  for (const [V1, V2] of [[2, 6], [2, 5], [3, 8], [2, 8], [4, 7], [6, 2], [7, 3], [8, 4]] as const) {
    const W = ((P1 + P2) / 2) * Math.abs(V2 - V1);
    const d = Math.abs(V2 - V1);
    if (ok(W, [P1 * d, P2 * d, (Math.abs(P2 - P1) / 2) * d])) LINES.push({ P1, P2, V1, V2 });
  }
/** A P–V graph in kPa and litres with one curve, given by its corners. */
export function pvGraph(points: [number, number][], label: string, summary: string): GraphFigure {
  const [Vs, Ps] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const top = Math.max(...Ps);
  return {
    type: 'graph',
    xLabel: 'volume V',
    yLabel: 'pressure P',
    xUnit: 'litres',
    yUnit: 'kPa',
    x: [0, Math.max(...Vs) + 1],
    y: [0, top + 50],
    gridStep: [1, 50],
    series: [{ label, points, style: 'solid' }],
    ariaSummary: summary,
  };
}

export const workLine: Template<NumericQuestion> = {
  ...meta('work-line', 'work-pv', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { P1, P2, V1, V2 } = rng.pick(LINES);
    const out = V2 > V1;
    const d = Math.abs(V2 - V1);
    const mean = (P1 + P2) / 2;
    const W = mean * d;
    return numeric({
      prompt: `The graph shows how the pressure of a gas changes with its volume. The gas goes along the straight line from the end at ${V1} litres to the end at ${V2} litres. How much work ${out ? 'does the gas do' : 'is done on the gas'}, in J?`,
      figure: pvGraph([[V1, P1], [V2, P2]], 'the gas', `Pressure against volume: a straight line from ${P1} kPa at ${V1} litres to ${P2} kPa at ${V2} litres.`),
      conventions: [KPA_LITRE, sig3],
      hints: ['The work is the area under the line, down to P = 0.', 'The area is a rectangle with a triangle on top.'],
      working: [
        { title: 'Read the graph', text: `${P1} kPa at ${V1} litres, ${P2} kPa at ${V2} litres` },
        { title: 'Area', text: `$|W| = \\dfrac{${P1} + ${P2}}{2}\\times${d} = ${nt(mean)}\\times${d} = ${t3(W)}$ J` },
      ],
      explanation: 'Along a straight line the average pressure is the mean of the two ends.',
      exact: W,
      unit: 'J',
      errors: [
        { value: P1 * d, mistake: 'Used the first pressure for the whole way', why: 'The pressure changes on the way. Take the area under the line.', key: true, misconceptionId: 'one-end-pressure' },
        { value: P2 * d, mistake: 'Used the last pressure for the whole way', why: 'The pressure changes on the way. Take the area under the line.', misconceptionId: 'one-end-pressure' },
        { value: (Math.abs(P2 - P1) / 2) * d, mistake: 'Counted only the triangle', why: 'The area reaches down to P = 0, so the rectangle below the triangle belongs to it.', misconceptionId: 'triangle-only' },
      ],
    });
  },
  verify: (q) => q.figure?.type === 'graph' && agrees(q, Math.abs(loopArea(q.figure.series[0]!.points))),
};

const DETOURS: { P1: number; P2: number; V1: number; V2: number }[] = [];
for (const [P1, P2] of [[300, 120], [400, 150], [250, 100], [360, 200], [500, 200], [320, 80]] as const)
  for (const [V1, V2] of [[2, 5], [3, 7], [4, 9], [2, 8], [5, 13]] as const) {
    const W = (P1 - P2) * (V2 - V1);
    if (ok(W, [0, P1 * (V2 - V1), P2 * (V2 - V1), P1 * V1 - P2 * V2])) DETOURS.push({ P1, P2, V1, V2 });
  }

export const pathDifference: Template<NumericQuestion> = {
  ...meta('path-difference', 'work-pv', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { P1, P2, V1, V2 } = rng.pick(DETOURS);
    const d = V2 - V1;
    const [high, low] = [P1 * d, P2 * d];
    return numeric({
      prompt: `A gas goes from ${P1} kPa and ${V1} litres to ${P2} kPa and ${V2} litres in two different ways. On way 1 it first expands at ${P1} kPa and then cools at a constant volume. On way 2 it first cools at a constant volume and then expands at ${P2} kPa. How much more work does the gas do on way 1 than on way 2? Answer in J.`,
      conventions: [KPA_LITRE, sig3],
      hints: ['Draw both ways in a P–V diagram.', 'At a constant volume no work is done.'],
      working: [
        { title: 'Way 1', text: `$W_1 = ${P1}\\times(${V2} - ${V1}) = ${nt(high)}$ J, and 0 while it cools` },
        { title: 'Way 2', text: `0 while it cools, then $W_2 = ${P2}\\times(${V2} - ${V1}) = ${nt(low)}$ J` },
        { title: 'Difference', text: `$W_1 - W_2 = ${nt(high)} - ${nt(low)} = ${t3(high - low)}$ J` },
      ],
      explanation: 'The difference is the rectangle between the two ways. The change of the internal energy is the same on both.',
      exact: high - low,
      unit: 'J',
      errors: [
        { value: 0, mistake: 'Let the work depend only on the two states', why: 'Work is not a state variable. It is the area under the path, and the two paths differ.', key: true, misconceptionId: 'path-ignored' },
        { value: high, mistake: 'Gave the work on way 1 alone', why: 'On way 2 the gas does work too, at the lower pressure.', misconceptionId: 'one-path-only' },
        { value: low, mistake: 'Gave the work on way 2 alone', why: 'The question asks for the difference of the two works.', misconceptionId: 'one-path-only' },
        { value: P1 * V1 - P2 * V2, mistake: 'Took the difference of the products PV', why: 'PV is a property of a state. Work is P times a change of the volume.', misconceptionId: 'product-as-work' },
      ],
    });
  },
  verify: (q) => {
    const [P1, V1, P2, V2] = readNumbers(q.prompt);
    // Out along way 1 and back along way 2: the area of this round.
    return agrees(q, loopArea([[V1!, P1!], [V2!, P1!], [V2!, P2!], [V1!, P2!], [V1!, P1!]]));
  },
};

export const equilibriumTemplates = [heatDirection, contactTemperature];
export const energyTemplates = [stateOfGas, energyOfState, twoPaths];
export const firstLawTemplates = [energyChange, firstLawFind, stirredTank, vapourEnergy];
export const workTemplates = [workConstantPressure, pistonWork, workLine, pathDifference];
