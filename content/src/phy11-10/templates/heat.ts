import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, chosen, given, L_ICE, L_ICE_NOTE, L_STEAM, L_STEAM_NOTE, lead, mcq, meta, n, near, NO_LOSS, nt, numeric, ok, printable, readNumbers, S_NOTE, S_WATER, sci, sciTex, sig3, t3, tidy, ZERO } from './kit';

/**
 * Specific heat capacity, the method of mixtures and latent heat (reprint 10.6 to 10.8). Specific heats are printed in every
 * item. No table holds a case, or the ratio of a case, that a lesson, a check, a card or a hand-written question works:
 * copper being warmed, 3 kg of water on a 1250 W heater, carbon dioxide, water mixed in the ratio 2 : 3, a metal piece of
 * 250 g, equal masses, heat capacities in the ratio 1 : 9, 0.3 kg of ice or water at 35 °C, a copper block on ice, ice and
 * water in the ratios 1 : 7, 1 : 1 and 2 : 3, 500 g of water heated by steam.
 */

const capacityNote = (what: string, s: number) => `Specific heat capacity of ${what} = ${s} J/(kg K).`;

// ---------------------------------------------------------------- specific-heat

const WARMED = [
  { what: 'of water in a kettle', from: 'water', s: S_WATER, m: [0.5, 1.5, 2, 2.5], t1: [20, 25, 30], t2: [60, 80, 90, 95] },
  { what: 'of water in a bucket', from: 'water', s: S_WATER, m: [8, 12, 15], t1: [15, 20], t2: [38, 40, 45] },
  { what: 'aluminium pan', from: 'aluminium', s: 900, m: [0.4, 0.6, 0.8, 1.2], t1: [20, 25], t2: [120, 150, 180] },
  { what: 'iron plate', from: 'iron', s: 450, m: [1.6, 2, 3, 4], t1: [20, 30], t2: [90, 150, 200] },
  { what: 'glass bowl', from: 'glass', s: 840, m: [0.5, 0.8, 1.5], t1: [20, 25], t2: [70, 85, 150] },
] as const;
const WARM_CASES: { w: (typeof WARMED)[number]; m: number; t1: number; t2: number }[] = [];
const kJ = (m: number, s: number, dT: number) => (m * s * dT) / 1000;
for (const w of WARMED)
  for (const m of w.m)
    for (const t1 of w.t1) for (const t2 of w.t2) if (m * (t2 - t1) !== 450 && ok(kJ(m, w.s, t2 - t1), [kJ(m, w.s, t2), kJ(m, w.s, t2 - t1 + ZERO), kJ(1, w.s, t2 - t1)])) WARM_CASES.push({ w, m, t1, t2 });

export const heatNeeded: Template<NumericQuestion> = {
  ...meta('heat-needed', 'specific-heat', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { w, m, t1, t2 } = rng.pick(WARM_CASES);
    const dT = t2 - t1;
    const Q = kJ(m, w.s, dT);
    const water = w.from === 'water';
    return numeric({
      prompt: `${water ? `${m} kg ${w.what}` : `${w.from === 'glass' ? 'A' : 'An'} ${w.what} with a mass of ${m} kg`} is warmed from ${t1} °C to ${t2} °C. How much heat does ${water ? 'the water' : 'it'} take in, in kJ?`,
      conventions: [capacityNote(w.from, w.s), sig3],
      hints: ['Q = msΔT.', 'ΔT is the change of the temperature. It is the same number in °C and in K.'],
      working: [
        { title: 'Change of temperature', text: `$\\Delta T = ${t2} - ${t1} = ${dT}$ K` },
        { title: 'Heat', text: `$Q = ms\\,\\Delta T = ${m}\\times${w.s}\\times${dT} = ${sciTex(Q * 1000)}$ J $= ${t3(Q)}$ kJ` },
      ],
      explanation: 'The heat grows with the mass, with the specific heat capacity and with the change of the temperature.',
      exact: Q,
      unit: 'kJ',
      errors: [
        { value: kJ(m, w.s, t2), mistake: 'Used the final temperature instead of the change', why: `It was already ${t1} °C warm, so only the rise by ${dT} K needs heat.`, key: true, misconceptionId: 'final-for-change' },
        { value: kJ(m, w.s, dT + ZERO), mistake: 'Added 273 to the change of temperature', why: 'A rise of 1 °C is a rise of 1 K. The 273 cancels in a difference.', misconceptionId: 'offset-in-difference' },
        { value: kJ(1, w.s, dT), mistake: 'Left out the mass', why: 's is the heat for one kilogram and one kelvin. Multiply by the mass too.', misconceptionId: 'mass-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [m, t1, t2] = readNumbers(q.prompt);
    const s = given(q, 'Specific heat capacity');
    // Kelvin by kelvin.
    let Q = 0;
    for (let t = t1!; t < t2!; t++) Q += m! * s;
    return agrees(q, Q / 1000);
  },
};

const HEATERS: { P: number; eta: number; m: number; t1: number; t2: number }[] = [];
for (const P of [800, 1000, 1200, 1500, 1600, 2000, 2400])
  for (const eta of [60, 70, 75, 80, 90])
    for (const m of [0.8, 1, 1.2, 1.5, 2, 2.5, 4])
      for (const [t1, t2] of [[20, 80], [20, 95], [25, 85], [25, 100], [30, 70], [15, 45]] as const) {
        const t = (m * S_WATER * (t2 - t1) * 100) / (P * eta);
        if (tidy(t, 0) && t >= 60 && t <= 900 && ok(t, [(t * eta) / 100, (t * eta * eta) / 1e4, (t * t2) / (t2 - t1)])) HEATERS.push({ P, eta, m, t1, t2 });
      }

export const heaterTime: Template<NumericQuestion> = {
  ...meta('heater-time', 'specific-heat', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { P, eta, m, t1, t2 } = rng.pick(HEATERS);
    const dT = t2 - t1;
    const Q = m * S_WATER * dT;
    const t = (Q * 100) / (P * eta);
    return numeric({
      prompt: `An electric kettle takes ${P} W. Only ${eta}% of this power warms the water; the rest warms the kettle and the room. How long does the kettle need to bring ${m} kg of water from ${t1} °C to ${t2} °C? Answer in seconds.`,
      conventions: [S_NOTE, 'None of the water boils away.', sig3],
      hints: ['First find the heat that the water needs.', `The water gets ${eta}% of ${P} W every second.`],
      working: [
        { title: 'Heat for the water', text: `$Q = ms\\,\\Delta T = ${m}\\times${S_WATER}\\times${dT} = ${sciTex(Q)}$ J` },
        { title: 'Useful power', text: `$${nt(eta / 100)}\\times${P} = ${nt((P * eta) / 100)}$ W` },
        { title: 'Time', text: `$t = \\dfrac{${sciTex(Q)}}{${nt((P * eta) / 100)}} = ${nt(t)}$ s` },
      ],
      explanation: 'The electrical energy taken in is larger than the heat for the water, so the time is longer than Q/P.',
      exact: t,
      unit: 's',
      errors: [
        { value: (t * eta) / 100, mistake: 'Let all the power warm the water', why: `Only ${eta}% of the power reaches the water.`, key: true, misconceptionId: 'losses-ignored' },
        { value: (t * eta * eta) / 1e4, mistake: 'Multiplied the time by the percentage', why: 'A loss makes the time longer, so divide by the useful fraction.', misconceptionId: 'losses-shorten' },
        { value: (t * t2) / dT, mistake: 'Used the final temperature instead of the change', why: `The water starts at ${t1} °C, so its temperature rises by only ${dT} K.`, misconceptionId: 'final-for-change' },
      ],
    });
  },
  verify: (q) => {
    const [P, eta, m, t1, t2] = readNumbers(q.prompt);
    const s = given(q, 'Specific heat capacity');
    // The rise of the temperature in one second.
    const rate = (P! * (eta! / 100)) / (m! * s);
    return agrees(q, (t2! - t1!) / rate);
  },
};

const GASES = [
  { gas: 'helium', cp: 20.8, cv: 12.5 },
  { gas: 'hydrogen', cp: 28.8, cv: 20.4 },
  { gas: 'nitrogen', cp: 29.1, cv: 20.8 },
  { gas: 'oxygen', cp: 29.4, cv: 21.1 },
] as const;
const GAS_HEATS: { g: (typeof GASES)[number]; mol: number; t1: number; dT: number; p: boolean }[] = [];
for (const g of GASES)
  for (const mol of [0.2, 0.4, 2, 2.5, 3, 4])
    for (const t1 of [20, 25, 30])
      for (const dT of [15, 20, 25, 40, 50])
        for (const p of [true, false]) {
          const [C, D] = p ? [g.cp, g.cv] : [g.cv, g.cp];
          if (ok(mol * C * dT, [mol * D * dT, mol * C * (t1 + dT), C * dT])) GAS_HEATS.push({ g, mol, t1, dT, p });
        }

export const gasHeat: Template<NumericQuestion> = {
  ...meta('gas-heat', 'specific-heat', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { g, mol, t1, dT, p } = rng.pick(GAS_HEATS);
    const [C, D] = p ? [g.cp, g.cv] : [g.cv, g.cp];
    const Q = mol * C * dT;
    const sub = p ? 'p' : 'v';
    return numeric({
      prompt: `${mol} mol of ${g.gas} is heated from ${t1} °C to ${t1 + dT} °C ${p ? 'in a cylinder whose piston moves freely, so that the pressure stays the same' : 'in a closed steel bottle, so that the volume stays the same'}. How much heat does the gas take in, in J?`,
      conventions: [`For ${g.gas} the molar specific heat capacities are Cₚ = ${n(g.cp)} J/(mol K) and Cᵥ = ${n(g.cv)} J/(mol K).`, sig3],
      hints: ['Q = μCΔT. Which of the two capacities belongs to this heating?', p ? 'The gas pushes the piston out while it warms.' : 'The gas cannot expand.'],
      working: [
        { title: 'Which capacity', text: p ? 'The pressure stays the same, so use $C_p$.' : 'The volume stays the same, so use $C_v$.' },
        { title: 'Heat', text: `$Q = \\mu C_${sub}\\Delta T = ${mol}\\times${C}\\times${dT} = ${t3(Q)}$ J` },
      ],
      explanation: 'At a constant pressure the gas also does work on the piston, so it needs more heat for the same rise.',
      exact: Q,
      unit: 'J',
      errors: [
        { value: mol * D * dT, mistake: p ? 'Used Cᵥ at a constant pressure' : 'Used Cₚ at a constant volume', why: p ? 'The gas expands and does work. That needs extra heat, which only Cₚ contains.' : 'The gas cannot expand, so it does no work and needs only Cᵥ.', key: true, misconceptionId: 'cp-cv-swapped' },
        { value: mol * C * (t1 + dT), mistake: 'Used the final temperature instead of the change', why: `The gas starts at ${t1} °C: the rise is ${dT} K.`, misconceptionId: 'final-for-change' },
        { value: C * dT, mistake: 'Left out the number of moles', why: 'The molar capacity is the heat for one mole and one kelvin.', misconceptionId: 'mass-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [mol, t1, t2] = readNumbers(q.prompt);
    const [cp, cv] = readNumbers(q.conventions[0]!);
    // Internal energy nCvΔT, plus the work n(Cp − Cv)ΔT if the piston moves.
    const work = q.prompt.includes('piston') ? mol! * (cp! - cv!) * (t2! - t1!) : 0;
    return agrees(q, mol! * cv! * (t2! - t1!) + work);
  },
};

const SHARES: { a: number; b: number }[] = [];
for (const a of [2, 2.5, 4, 5, 8, 0.5, 1.25])
  for (const b of [2, 2.5, 4, 0.5, 0.25, 0.2, 0.4, 0.8]) if (printable(1 / (a * b), a * b, 1 / a, 1 / b, b / a) && apart([1 / (a * b), a * b, 1 / a, 1 / b, b / a])) SHARES.push({ a, b });
const risesBy = (x: number) => `${n(x, 4)}θ`;

export const heatShare: Template<McqQuestion> = {
  ...meta('heat-share', 'specific-heat', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, b } = rng.pick(SHARES);
    const x = 1 / (a * b);
    return mcq(
      rng,
      {
        prompt: `Some heat raises the temperature of a body P by θ. A second body, Q, has ${a} times the mass of P, and its specific heat capacity is ${b} times that of P. It takes in the same heat. By how much does the temperature of Q rise?`,
        conventions: ['Neither body melts or boils.'],
        hints: ['The heat is the same: m₁s₁ΔT₁ = m₂s₂ΔT₂.'],
        working: [{ title: 'Ratio', text: `$\\Delta T_Q = \\theta\\cdot\\dfrac{m_P s_P}{m_Q s_Q} = \\dfrac{\\theta}{${a}\\times${b}} = ${nt(x, 4)}\\,\\theta$` }],
        explanation: 'The product ms is the heat capacity of a body. The larger it is, the less the same heat warms the body.',
        correct: risesBy(x),
        errors: [
          { value: risesBy(a * b), mistake: 'Turned the ratio upside down', why: 'The larger the heat capacity ms, the smaller the rise for the same heat.', key: true, misconceptionId: 'capacity-warms-more' },
          { value: risesBy(1 / a), mistake: 'Left out the specific heat capacity', why: 'The rise depends on the mass and on the material.', misconceptionId: 'one-factor-only' },
          { value: risesBy(1 / b), mistake: 'Left out the mass', why: 'The rise depends on the material and on the mass.', misconceptionId: 'one-factor-only' },
          { value: risesBy(b / a), mistake: 'Turned the ratio of the specific heat capacities upside down', why: 'A larger specific heat capacity makes the rise smaller, just as a larger mass does.', misconceptionId: 'capacity-warms-more' },
        ],
      },
      { correct: x, of: lead },
    );
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    // 6000 J into 1 kg with s = 300 J/(kg K), and into the other body.
    const rise = (m: number, s: number) => 6000 / (m * s);
    return near(rise(a!, 300 * b!) / rise(1, 300), lead(chosen(q)), 1e-6);
  },
};

// ---------------------------------------------------------------- calorimetry

const MIXES: { m1: number; t1: number; m2: number; t2: number }[] = [];
const mixErrors = (m1: number, t1: number, m2: number, t2: number) => [(t1 + t2) / 2, (m2 * t1 + m1 * t2) / (m1 + m2), t2 + (m1 * (t1 - t2)) / m2];
for (const m1 of [1, 2, 3, 4, 5, 6])
  for (const m2 of [3, 4, 5, 6, 8, 9, 10, 12, 15, 20])
    for (const t1 of [50, 60, 70, 75, 80, 85, 90, 95])
      for (const t2 of [10, 15, 20, 25, 30]) {
        const t = (m1 * t1 + m2 * t2) / (m1 + m2);
        if (m1 >= m2 || near(m1 / m2, 2 / 3, 1e-9) || !tidy(t, 0) || t < 20 || t > 60) continue;
        if (ok(t, mixErrors(m1, t1, m2, t2))) MIXES.push({ m1, t1, m2, t2 });
      }

export const mixWater: Template<NumericQuestion> = {
  ...meta('mix-water', 'calorimetry', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m1, t1, m2, t2 } = rng.pick(MIXES);
    const t = (m1 * t1 + m2 * t2) / (m1 + m2);
    const [plain, swapped, notCooled] = mixErrors(m1, t1, m2, t2);
    return numeric({
      prompt: `${m1} litre${m1 === 1 ? '' : 's'} of water at ${t1} °C ${m1 === 1 ? 'is' : 'are'} poured into a tub that holds ${m2} litres of water at ${t2} °C. What is the temperature after stirring, in °C?`,
      conventions: [NO_LOSS, 'The tub itself takes in no heat. One litre of water has a mass of 1 kg.', sig3],
      hints: ['Heat lost by the hot water = heat gained by the cold water.', 'The specific heat capacity is the same on both sides, so it cancels.'],
      working: [
        { title: 'Balance', text: `$${m1}\\,s\\,(${t1} - t) = ${m2}\\,s\\,(t - ${t2})$` },
        { title: 'Answer', text: `$t = \\dfrac{${m1}\\times${t1} + ${m2}\\times${t2}}{${m1} + ${m2}} = \\dfrac{${m1 * t1 + m2 * t2}}{${m1 + m2}} = ${nt(t)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'The final temperature lies nearer to that of the larger mass.',
      exact: t,
      unit: '°C',
      errors: [
        { value: plain!, mistake: 'Took the plain average of the temperatures', why: 'That is right only for equal masses. The larger mass has the larger weight.', key: true, misconceptionId: 'plain-average' },
        { value: swapped!, mistake: 'Gave each temperature the mass of the other water', why: 'Every temperature must be multiplied by its own mass.', misconceptionId: 'masses-swapped' },
        { value: notCooled!, mistake: 'Let the hot water cool all the way to the first temperature of the cold water', why: 'Both end at the same temperature t, so the hot water cools only by t₁ − t.', misconceptionId: 'wrong-end-temperature' },
      ],
    });
  },
  verify: (q) => {
    const [m1, t1, m2, t2] = readNumbers(q.prompt);
    // Bisection on the balance of the heats.
    let [lo, hi] = [t2!, t1!];
    for (let k = 0; k < 60; k++) {
      const t = (lo + hi) / 2;
      if (m1! * (t1! - t) > m2! * (t - t2!)) lo = t;
      else hi = t;
    }
    return agrees(q, lo);
  },
};

const PIECES: { M: number; T: number; W: number; w: number; t1: number; t2: number }[] = [];
const pieceErrors = (c: { M: number; T: number; W: number; w: number; t1: number; t2: number }) => {
  const { M, T, W, w, t1, t2 } = c;
  return [(W * S_WATER * (t2 - t1)) / (M * (T - t2)), ((W + w) * S_WATER * (t2 - t1)) / (M * (T - t1)), ((W + w) * S_WATER * (T - t2)) / (M * (t2 - t1))];
};
for (const M of [100, 120, 150, 200, 300, 400])
  for (const T of [98, 100])
    for (const [W, w] of [[90, 10], [130, 20], [135, 15], [160, 20], [180, 20], [220, 20], [225, 25]] as const)
      for (const t1 of [20, 22, 25])
        for (const t2 of [24, 25, 26, 28, 29, 30]) {
          const s = ((W + w) * S_WATER * (t2 - t1)) / (M * (T - t2));
          if (t2 - t1 >= 3 && s >= 120 && s <= 920 && ok(s, pieceErrors({ M, T, W, w, t1, t2 }))) PIECES.push({ M, T, W, w, t1, t2 });
        }

export const findCapacity: Template<NumericQuestion> = {
  ...meta('find-capacity', 'calorimetry', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const c = rng.pick(PIECES);
    const { M, T, W, w, t1, t2 } = c;
    const s = ((W + w) * S_WATER * (t2 - t1)) / (M * (T - t2));
    const [noCup, wrongDrop, swapped] = pieceErrors(c);
    return numeric({
      prompt: `A piece of an alloy with a mass of ${M} g is heated to ${T} °C and quickly put into a calorimeter with ${W} g of water at ${t1} °C. The water equivalent of the calorimeter is ${w} g. The highest temperature reached is ${t2} °C. What is the specific heat capacity of the alloy, in J/(kg K)?`,
      conventions: [S_NOTE, NO_LOSS, 'The water equivalent is the mass of water that would take in as much heat as the calorimeter does.', sig3],
      hints: [`The water and the calorimeter together act like ${W + w} g of water.`, 'Heat lost by the alloy = heat gained by the water and the calorimeter.'],
      working: [
        { title: 'Heat gained', text: `$(${W} + ${w})\\times10^{-3}\\times${S_WATER}\\times(${t2} - ${t1}) = ${nt(((W + w) * S_WATER * (t2 - t1)) / 1000, 6)}$ J` },
        { title: 'Heat lost', text: `$${nt(M / 1000)}\\times s\\times(${T} - ${t2}) = ${nt((M * (T - t2)) / 1000, 6)}\\,s$` },
        { title: 'Answer', text: `$s = \\dfrac{${nt(((W + w) * S_WATER * (t2 - t1)) / 1000, 6)}}{${nt((M * (T - t2)) / 1000, 6)}} = ${t3(s)}\\ \\text{J kg}^{-1}\\,\\text{K}^{-1}$` },
      ],
      explanation: 'The alloy cools by many more degrees than the water warms, because its heat capacity is smaller.',
      exact: s,
      unit: 'J/(kg K)',
      errors: [
        { value: noCup!, mistake: 'Left out the calorimeter', why: `It warms together with the water: count ${w} g of water for it.`, key: true, misconceptionId: 'calorimeter-ignored' },
        { value: wrongDrop!, mistake: 'Let the alloy cool to the first temperature of the water', why: `The alloy stops cooling at the final temperature, ${t2} °C.`, misconceptionId: 'wrong-end-temperature' },
        { value: swapped!, mistake: 'Exchanged the two changes of temperature', why: `The alloy cools by ${T - t2} K; the water warms by ${t2 - t1} K.`, misconceptionId: 'changes-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [M, T, W, t1, w, t2] = readNumbers(q.prompt);
    const cw = given(q, 'Specific heat capacity of water');
    // Total energy before and after, counted from 0 °C.
    const water = (W! + w!) * cw;
    return agrees(q, (water * t2! - water * t1!) / (M! * T! - M! * t2!));
  },
};

const DROPS: { metal: string; s: number; M: number; T: number; W: number; t1: number }[] = [];
const dropErrors = (s: number, M: number, T: number, W: number, t1: number) => [(M * T + W * t1) / (M + W), (T + t1) / 2, t1 + (M * s * (T - t1)) / (W * S_WATER)];
for (const { metal, s, Ms } of [{ metal: 'iron', s: 450, Ms: [0.2, 0.4, 0.5, 0.8, 1.4, 2, 2.8] }, { metal: 'aluminium', s: 900, Ms: [0.2, 0.4, 0.5, 0.7, 1, 1.4, 2] }, { metal: 'glass', s: 840, Ms: [0.2, 0.4, 0.5, 0.8, 1, 1.5, 2] }])
  for (const M of Ms)
    for (const T of [90, 100, 120, 150, 180, 200])
      for (const W of [0.4, 0.5, 0.6, 0.75, 0.8, 0.9, 1.2, 1.5, 1.8, 2, 3])
        for (const t1 of [15, 20, 25, 30]) {
          const ratio = (M * s) / (W * S_WATER);
          const t = (M * s * T + W * S_WATER * t1) / (M * s + W * S_WATER);
          // Not the 1 : 9 of the lesson, equal masses (its check), or what the presets of the labs show with no calorimeter.
          if (near(ratio, 1 / 9, 1e-6) || near(M, W, 1e-9) || (T === 100 && t1 === 25) || !tidy(t, 1) || t < t1 + 4 || t > 80) continue;
          if (ok(t, dropErrors(s, M, T, W, t1))) DROPS.push({ metal, s, M, T, W, t1 });
        }

export const mixMetal: Template<NumericQuestion> = {
  ...meta('mix-metal', 'calorimetry', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { metal, s, M, T, W, t1 } = rng.pick(DROPS);
    const [a, b] = [M * s, W * S_WATER];
    const t = (a * T + b * t1) / (a + b);
    const [byMass, plain, notCooled] = dropErrors(s, M, T, W, t1);
    const lump = metal === 'glass' ? 'A glass block' : metal === 'iron' ? 'An iron block' : 'An aluminium block';
    return numeric({
      prompt: `${lump} with a mass of ${M} kg and a temperature of ${T} °C is lowered into ${W} kg of water at ${t1} °C in an insulated vessel. What temperature do the two reach together, in °C?`,
      conventions: [S_NOTE, capacityNote(metal, s), NO_LOSS, 'The vessel itself takes in no heat, and no water turns into steam.', sig3],
      hints: ['Write the heat lost by the block and the heat gained by the water with the same final temperature t.', `The heat capacities are ${nt(a)} J/K for the block and ${nt(b)} J/K for the water.`],
      working: [
        { title: 'Balance', text: `$${nt(a)}\\,(${T} - t) = ${nt(b)}\\,(t - ${t1})$` },
        { title: 'Answer', text: `$t = \\dfrac{${nt(a)}\\times${T} + ${nt(b)}\\times${t1}}{${nt(a)} + ${nt(b)}} = \\dfrac{${nt(a * T + b * t1, 7)}}{${nt(a + b)}} = ${nt(t)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'The weights in this average are the heat capacities ms, not the masses.',
      exact: t,
      unit: '°C',
      errors: [
        { value: byMass!, mistake: 'Weighted the temperatures by the masses alone', why: 'One kilogram of water takes in far more heat per kelvin than one kilogram of the block. Use ms.', key: true, misconceptionId: 'capacity-ignored' },
        { value: plain!, mistake: 'Took the plain average of the temperatures', why: `That needs equal heat capacities. Here the ${b > a ? 'water' : 'block'} has the larger one.`, misconceptionId: 'plain-average' },
        { value: notCooled!, mistake: 'Let the block cool all the way to the first temperature of the water', why: 'Both end at the same temperature t, so the block cools only by T − t.', misconceptionId: 'wrong-end-temperature' },
      ],
    });
  },
  verify: (q) => {
    const [M, T, W, t1] = readNumbers(q.prompt);
    const [cw, s] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    // Bisection on the balance of the heats.
    let [lo, hi] = [t1!, T!];
    for (let k = 0; k < 60; k++) {
      const t = (lo + hi) / 2;
      if (M! * s * (T! - t) > W! * cw * (t - t1!)) lo = t;
      else hi = t;
    }
    return agrees(q, lo);
  },
};

// ---------------------------------------------------------------- latent-heat

const MELTS: { m: number; t: number }[] = [];
const meltHeat = (m: number, t: number) => m * (L_ICE / 1000 + (S_WATER / 1000) * t); // kJ
for (const m of [0.2, 0.25, 0.4, 0.5, 0.6, 0.8, 1.5, 2, 2.5])
  for (const t of [10, 15, 20, 25, 30, 40, 50, 60]) if (ok(meltHeat(m, t), [meltHeat(m, 0), (m * S_WATER * t) / 1000, meltHeat(m, t + ZERO)])) MELTS.push({ m, t });

export const meltWarm: Template<NumericQuestion> = {
  ...meta('melt-warm', 'latent-heat', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, t } = rng.pick(MELTS);
    const [melt, warm] = [(m * L_ICE) / 1000, (m * S_WATER * t) / 1000];
    return numeric({
      prompt: `${m} kg of ice at 0 °C is melted, and the water is then warmed to ${t} °C. How much heat is needed in all, in kJ?`,
      conventions: [L_ICE_NOTE, S_NOTE, sig3],
      hints: ['There are two steps: melting at 0 °C, then warming.', 'Melting: Q = mL. Warming: Q = msΔT.'],
      working: [
        { title: 'Melting', text: `$mL = ${m}\\times${sciTex(L_ICE)} = ${sciTex(melt * 1000)}$ J` },
        { title: 'Warming', text: `$ms\\,\\Delta T = ${m}\\times${S_WATER}\\times${t} = ${sciTex(warm * 1000)}$ J` },
        { title: 'Sum', text: `$Q = ${nt(melt, 6)} + ${nt(warm, 6)} = ${t3(melt + warm)}$ kJ` },
      ],
      explanation: 'Melting ice takes as much heat as warming the same mass of water by about 80 K.',
      exact: melt + warm,
      unit: 'kJ',
      errors: [
        { value: warm, mistake: 'Left out the latent heat', why: 'The ice must first melt at 0 °C, and that takes mL although the temperature does not change.', key: true, misconceptionId: 'latent-forgotten' },
        { value: melt, mistake: 'Left out the warming of the water', why: `The water from the ice still has to go from 0 °C to ${t} °C.`, misconceptionId: 'warming-forgotten' },
        { value: meltHeat(m, t + ZERO), mistake: 'Added 273 to the rise of temperature', why: `From 0 °C to ${t} °C the rise is ${t} K. The 273 cancels in a difference.`, misconceptionId: 'offset-in-difference' },
      ],
    });
  },
  verify: (q) => {
    const [m, , t] = readNumbers(q.prompt);
    const [L, s] = [given(q, 'Latent heat'), given(q, 'Specific heat')];
    // How far the same heat would warm water that need not melt: t + L/s.
    return agrees(q, (m! * s * (t! + L / s)) / 1000);
  },
};

const BLOCKS: { metal: string; s: number; M: number; T: number }[] = [];
const melted = (s: number, M: number, T: number) => (1000 * M * s * T) / L_ICE; // g
for (const { metal, s } of [{ metal: 'iron', s: 450 }, { metal: 'aluminium', s: 900 }])
  for (const M of [0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2, 2.5, 3])
    for (const T of [74, 148, 185, 222, 259, 296, 370]) if (ok(melted(s, M, T), [melted(s, M, T + ZERO), melted(s, 1, T), melted(s, M, T) / 1000])) BLOCKS.push({ metal, s, M, T });

export const iceMelted: Template<NumericQuestion> = {
  ...meta('ice-melted', 'latent-heat', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { metal, s, M, T } = rng.pick(BLOCKS);
    const x = melted(s, M, T);
    const Q = M * s * T;
    return numeric({
      prompt: `An ${metal} block with a mass of ${M} kg is heated to ${T} °C and placed on a very large slab of ice at 0 °C. How many grams of ice melt?`,
      conventions: [capacityNote(metal, s), L_ICE_NOTE, 'All the heat from the block goes into the ice. The water that forms stays at 0 °C.', sig3],
      hints: ['The slab is so large that the block cools to 0 °C.', 'Heat given out by the block = m(ice) × L.'],
      working: [
        { title: 'Heat from the block', text: `$Q = Ms\\,\\Delta T = ${M}\\times${s}\\times${T} = ${sciTex(Q)}$ J` },
        { title: 'Ice', text: `$m = \\dfrac{Q}{L} = \\dfrac{${sciTex(Q)}}{${sciTex(L_ICE)}} = ${nt(x / 1000, 5)}$ kg $= ${t3(x)}$ g` },
      ],
      explanation: 'The ice stays at 0 °C as long as some of it is left, so all the heat goes into melting.',
      exact: x,
      unit: 'g',
      errors: [
        { value: melted(s, M, T + ZERO), mistake: 'Used the temperature in kelvin as the change', why: `The block cools from ${T} °C to 0 °C. That is a change of ${T} K; the 273 cancels.`, key: true, misconceptionId: 'offset-in-difference' },
        { value: melted(s, 1, T), mistake: 'Left out the mass of the block', why: 's is the heat for one kilogram. A block of another mass gives out M times as much.', misconceptionId: 'mass-ignored' },
        { value: x / 1000, mistake: 'Gave the answer in kilograms', why: 'With SI units m = Q/L is in kg. Multiply by 1000 for grams.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [M, T] = readNumbers(q.prompt);
    const [s, L] = [given(q, 'Specific heat'), given(q, 'Latent heat')];
    // Ice melted while the block cools by one kelvin, times the kelvins.
    return agrees(q, ((M! * s * 1000) / L) * T!);
  },
};

/** With L = 3.36 × 10⁵ J/kg and s = 4200 J/(kg K), L/s is exactly 80 K. */
const L80 = 3.36e5;
const COOLED: { M: number; m: number; t1: number; t: number }[] = [];
for (const M of [150, 180, 200, 240, 250, 300, 350, 400, 450, 500, 600])
  for (const m of [20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150])
    for (const t1 of [25, 30, 35, 40, 45, 50, 60, 70, 80, 90]) {
      const t = (M * t1 - 80 * m) / (M + m);
      const r = m / M;
      if ([1 / 7, 1 / 2, 1, 2 / 3].some((x) => near(r, x, 1e-6)) || t < 4 || !tidy(t, 1)) continue;
      if (ok(t, [(M * t1) / (M + m), (M * t1 - 80 * m) / M])) COOLED.push({ M, m, t1, t });
    }

export const iceInWater: Template<NumericQuestion> = {
  ...meta('ice-in-water', 'latent-heat', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { M, m, t1, t } = rng.pick(COOLED);
    return numeric({
      prompt: `${m} g of ice at 0 °C is put into ${M} g of water at ${t1} °C in an insulated cup and stirred until all the ice has melted. What is the final temperature, in °C?`,
      conventions: [`Latent heat of fusion of ice = ${sci(L80)} J/kg.`, S_NOTE, NO_LOSS, 'The cup itself gives out no heat.', sig3],
      hints: ['The ice needs heat for two steps: melting at 0 °C, then warming to the final temperature t.', 'Heat lost by the warm water = mL + mst.'],
      working: [
        { title: 'Balance', text: `$M s\\,(${t1} - t) = mL + ms\\,t$` },
        { title: 'Divide by s', text: `$\\dfrac{L}{s} = \\dfrac{${sciTex(L80)}}{${S_WATER}} = 80$ K, so $${M}\\,(${t1} - t) = ${m}\\times80 + ${m}\\,t$` },
        { title: 'Answer', text: `$t = \\dfrac{${M}\\times${t1} - ${m}\\times80}{${M} + ${m}} = \\dfrac{${M * t1 - 80 * m}}{${M + m}} = ${nt(t)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'The answer is above 0 °C, which confirms that all the ice can melt.',
      exact: t,
      unit: '°C',
      errors: [
        { value: (M * t1) / (M + m), mistake: 'Left out the latent heat', why: 'Water at 0 °C would give this. The ice needs mL in addition, before it warms at all.', key: true, misconceptionId: 'latent-forgotten' },
        { value: (M * t1 - 80 * m) / M, mistake: 'Left out the warming of the melted ice', why: 'The water from the ice starts at 0 °C and warms to the final temperature as well.', misconceptionId: 'warming-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [m, , M, t1] = readNumbers(q.prompt);
    const [L, s] = [given(q, 'Latent heat'), given(q, 'Specific heat')];
    // First melt all the ice with heat from the water, then mix the two waters.
    const cooled = t1! - (m! * L) / (M! * s);
    return cooled > 0 && agrees(q, (M! * cooled) / (M! + m!));
  },
};

const STEAMS: { M: number; t1: number; t2: number }[] = [];
const steam = (M: number, t1: number, t2: number) => (M * S_WATER * (t2 - t1)) / (L_STEAM + S_WATER * (100 - t2));
for (const M of [200, 250, 300, 400, 600, 800, 1000])
  for (const t1 of [15, 20, 25, 30])
    for (const t2 of [45, 50, 60, 65, 70, 75]) {
      const Q = M * S_WATER * (t2 - t1);
      if (ok(steam(M, t1, t2), [Q / L_STEAM, Q / (S_WATER * (100 - t2)), Q / (L_STEAM + S_WATER * (100 - t1))])) STEAMS.push({ M, t1, t2 });
    }

export const steamHeating: Template<NumericQuestion> = {
  ...meta('steam-heating', 'latent-heat', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { M, t1, t2 } = rng.pick(STEAMS);
    const Q = (M * S_WATER * (t2 - t1)) / 1000;
    const per = L_STEAM + S_WATER * (100 - t2);
    const x = steam(M, t1, t2);
    return numeric({
      prompt: `Steam at 100 °C is led into ${M} g of water at ${t1} °C in an insulated jug, where all of it condenses. How many grams of steam bring the water to ${t2} °C?`,
      conventions: [L_STEAM_NOTE, S_NOTE, NO_LOSS, 'The jug itself takes in no heat.', sig3],
      hints: ['The steam gives out heat in two steps: it condenses at 100 °C, and the new water then cools.', `Heat from each kilogram of steam = L + s(100 − ${t2}).`],
      working: [
        { title: 'Heat for the water', text: `$Ms\\,\\Delta T = ${nt(M / 1000)}\\times${S_WATER}\\times${t2 - t1} = ${sciTex(Q)}$ J` },
        { title: 'Heat from 1 kg of steam', text: `$L + s\\,(100 - ${t2}) = 22.6\\times10^{5} + ${S_WATER}\\times${100 - t2} = ${sciTex(per)}$ J` },
        { title: 'Steam', text: `$m = \\dfrac{${sciTex(Q)}}{${sciTex(per)}}$ kg $= ${t3(x)}$ g` },
      ],
      explanation: 'A little steam carries a lot of heat: most of it is the latent heat.',
      exact: x,
      unit: 'g',
      errors: [
        { value: (1000 * Q) / L_STEAM, mistake: 'Left out the cooling of the condensed steam', why: `The water from the steam is at 100 °C and cools to ${t2} °C. This gives heat too, so less steam is enough.`, key: true, misconceptionId: 'warming-forgotten' },
        { value: (1000 * Q) / (S_WATER * (100 - t2)), mistake: 'Left out the latent heat', why: 'Steam gives out 22.6 × 10⁵ J/kg when it condenses, before it cools at all.', misconceptionId: 'latent-forgotten' },
        { value: (1000 * Q) / (L_STEAM + S_WATER * (100 - t1)), mistake: 'Let the condensed steam cool to the first temperature of the water', why: `It cools only to the final temperature, ${t2} °C.`, misconceptionId: 'wrong-end-temperature' },
      ],
    });
  },
  verify: (q) => {
    const [, M, t1, t2] = readNumbers(q.prompt);
    const [L, s] = [given(q, 'Latent heat'), given(q, 'Specific heat')];
    // Bisection on the mass of the steam.
    let [lo, hi] = [0, M!];
    for (let k = 0; k < 60; k++) {
      const m = (lo + hi) / 2;
      if (m * L + m * s * (100 - t2!) < M! * s * (t2! - t1!)) lo = m;
      else hi = m;
    }
    return agrees(q, lo);
  },
};

export const capacityTemplates = [heatNeeded, heaterTime, gasHeat, heatShare];
export const mixtureTemplates = [mixWater, findCapacity, mixMetal];
export const latentTemplates = [meltWarm, iceMelted, iceInWater, steamHeating];
