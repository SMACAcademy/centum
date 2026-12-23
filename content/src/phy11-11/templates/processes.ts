import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { capacitiesNote, GASES } from './energy';
import { adiabaticSteps, ADVANCED, agrees, chosen, ENTRANCE, given, IDEAL, K_NOTE, KINDS, KPA_LITRE, lead, LN, lnNote, lnText, mcq, meta, n, near, nt, numeric, ok, powerNote, POWERS, powerTex, R, R_NOTE, readNumbers, sig3, SLOW, strips, t3, tidy, ZERO } from './kit';

/**
 * Isothermal and adiabatic processes, and processes at a constant volume or pressure (reprint 11.6 and 11.8.2 to 11.8.5).
 * Items on isobaric and isochoric processes are entrance forms; Cp − Cv = R keeps cbse11, because CBSE names "Cp, Cv" one
 * chapter earlier. The bulk modulus of a gas is named by JEE Advanced alone. No question starts from 10 litres or takes one
 * mole, as the labs do; what the lessons, cards and hand-written questions work is left out of the tables by hand.
 */

// ---------------------------------------------------------------- isothermal

const BOYLES: { P: number; V1: number; V2: number }[] = [];
const boyleErrors = (P: number, V1: number, V2: number) => [(P * V2) / V1, P * (1 + (V1 - V2) / V1)];
for (const P of [120, 150, 180, 200, 240, 300])
  for (const [V1, V2] of [[6, 4], [8, 5], [9, 6], [12, 5], [15, 4], [16, 5], [4, 6], [5, 8], [4, 12], [5, 16], [6, 15], [8, 20]] as const) {
    const P2 = (P * V1) / V2;
    if (tidy(P2, 1) && ok(P2, boyleErrors(P, V1, V2))) BOYLES.push({ P, V1, V2 });
  }

export const isothermalPressure: Template<NumericQuestion> = {
  ...meta('isothermal-pressure', 'isothermal', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { P, V1, V2 } = rng.pick(BOYLES);
    const P2 = (P * V1) / V2;
    const [inverted, linear] = boyleErrors(P, V1, V2);
    return numeric({
      prompt: `A thin metal cylinder with a gas stands in a large water bath of constant temperature. The piston is moved very slowly, and the volume of the gas changes from ${V1} litres to ${V2} litres. The pressure was ${P} kPa at first. What is it now, in kPa?`,
      conventions: [IDEAL, SLOW, sig3],
      hints: ['The metal lets heat pass, so the gas keeps the temperature of the bath.', 'At a constant temperature PV stays the same.'],
      working: [
        { title: 'Isothermal change', text: '$P_1V_1 = P_2V_2$' },
        { title: 'Answer', text: `$P_2 = ${P}\\times\\dfrac{${V1}}{${V2}} = ${t3(P2)}$ kPa` },
      ],
      explanation: 'The litres cancel in the ratio, so they may stay.',
      exact: P2,
      unit: 'kPa',
      errors: [
        { value: inverted!, mistake: 'Turned the ratio of the volumes upside down', why: V2 < V1 ? 'In a smaller volume the same gas has a higher pressure.' : 'In a larger volume the same gas has a lower pressure.', key: true, misconceptionId: 'ratio-inverted' },
        // For a volume that more than doubles this mistake would give no pressure at all, so it is left out there.
        ...(linear! > 0 ? [{ value: linear!, mistake: 'Changed the pressure by the same fraction as the volume', why: 'The product PV stays the same, not the sum of the two changes.', misconceptionId: 'inverse-as-linear' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [V1, V2, P] = readNumbers(q.prompt);
    // Move the piston in small steps: at a constant temperature each step has ΔP/P = −ΔV/V.
    const factor = (V2! / V1!) ** (1 / 4000);
    const dV = 2 * ((factor - 1) / (factor + 1));
    let p = P!;
    for (let k = 0; k < 4000; k++) p *= (1 - dV / 2) / (1 + dV / 2);
    return agrees(q, p);
  },
};

const ISOTHERMS: { mu: number; t: number; r: number }[] = [];
const isothermErrors = (mu: number, t: number, r: number) => {
  const RT = mu * R * (t + ZERO);
  return [mu * R * t * LN[String(r)]!, RT * (r - 1), RT * r];
};
for (const mu of [0.2, 0.4, 0.5, 2, 3, 4])
  for (const t of [7, 27, 47, 77, 127])
    for (const r of [1.5, 2, 2.5, 3, 4, 5]) if (ok(mu * R * (t + ZERO) * LN[String(r)]!, isothermErrors(mu, t, r))) ISOTHERMS.push({ mu, t, r });

export const isothermalWork: Template<NumericQuestion> = {
  ...meta('isothermal-work', 'isothermal', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { mu, t, r } = rng.pick(ISOTHERMS);
    const T = t + ZERO;
    const W = mu * R * T * LN[String(r)]!;
    const [celsius, flat, ratio] = isothermErrors(mu, t, r);
    return numeric({
      prompt: `${mu} mol of a gas is kept at ${t} °C by a large bath and expands until its volume is ${r} times as large. How much work does the gas do, in J?`,
      conventions: [IDEAL, SLOW, R_NOTE, K_NOTE, lnNote(r), sig3],
      hints: ['The temperature stays the same, but the pressure falls all the time.', 'W = μRT ln(V₂/V₁).'],
      working: [
        { title: 'Temperature', text: `$T = ${t} + ${ZERO} = ${T}$ K` },
        { title: 'Work', text: `$W = \\mu RT\\,\\ln\\dfrac{V_2}{V_1} = ${mu}\\times${R}\\times${T}\\times${lnText(r)} = ${t3(W)}$ J` },
      ],
      explanation: 'The bath gives the gas just as much heat, so the internal energy stays the same.',
      exact: W,
      unit: 'J',
      errors: [
        { value: celsius!, mistake: 'Used the temperature in °C', why: 'μRT needs the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: flat!, mistake: 'Used PΔV with the first pressure', why: 'The pressure falls while the gas expands, so the work is smaller than P₁(V₂ − V₁).', misconceptionId: 'constant-pressure-work' },
        { value: ratio!, mistake: 'Forgot the logarithm', why: 'The area under the curve P = μRT/V is μRT times the natural logarithm of the ratio.', misconceptionId: 'ln-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [mu, t, r] = readNumbers(q.prompt);
    const RT = mu! * given(q, 'R =') * (t! + given(q, 'T (in K)'));
    // The printed logarithm has 3 figures, so the strips agree with the answer to half a percent.
    return near(q.exact!, strips((V) => RT / V, 1, r!), 0.005) && agrees(q, q.exact!);
  },
};

const SQUEEZES: { P: number; V: number; r: number }[] = [];
const squeezeErrors = (P: number, V: number, r: number) => [0, P * V * (1 - 1 / r), P * V * (r - 1)];
for (const P of [100, 110, 120, 150, 160])
  for (const V of [4, 6, 8, 12, 15, 20])
    for (const r of [2, 2.5, 4, 5]) if (tidy(V / r, 1) && ok(P * V * LN[String(r)]!, squeezeErrors(P, V, r))) SQUEEZES.push({ P, V, r });

export const isothermalHeat: Template<NumericQuestion> = {
  ...meta('isothermal-heat', 'isothermal', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { P, V, r } = rng.pick(SQUEEZES);
    const Q = P * V * LN[String(r)]!;
    const [none, first, last] = squeezeErrors(P, V, r);
    return numeric({
      prompt: `${V} litres of a gas at ${P} kPa are pressed together very slowly in a metal cylinder that stands in a large tank of water. In the end the volume is ${n(V / r)} litres. How much heat does the gas give to the water, in J?`,
      conventions: [IDEAL, 'The gas always has the temperature of the water, which does not change.', KPA_LITRE, lnNote(r), sig3],
      hints: ['What happens to the internal energy at a constant temperature?', 'Work done on the gas: P₁V₁ ln(V₁/V₂).'],
      working: [
        { title: 'First law', text: '$\\Delta U = 0$, so the heat given out equals the work done on the gas.' },
        { title: 'Work done on the gas', text: `$P_1V_1\\ln\\dfrac{V_1}{V_2} = ${P}\\times${V}\\times\\ln${r} = ${nt(P * V)}\\times${lnText(r)} = ${t3(Q)}$ J` },
      ],
      explanation: 'A constant temperature does not mean “no heat”: here it is the heat passing out that keeps the gas from getting warmer.',
      exact: Q,
      unit: 'J',
      errors: [
        { value: none!, mistake: 'Thought that no heat passes because the temperature is constant', why: 'Work goes into the gas. If no heat left it, the gas would get warmer.', key: true, misconceptionId: 'no-heat-isothermal' },
        { value: first!, mistake: 'Used the first pressure for the whole way', why: 'The pressure grows while the volume shrinks, so P₁ΔV is too small.', misconceptionId: 'constant-pressure-work' },
        { value: last!, mistake: 'Used the final pressure for the whole way', why: 'The pressure reaches this value only at the end, so P₂ΔV is too large.', misconceptionId: 'constant-pressure-work' },
      ],
    });
  },
  verify: (q) => {
    const [V1, P, V2] = readNumbers(q.prompt);
    const PV = P! * V1!;
    return near(q.exact!, -strips((V) => PV / V, V1!, V2!), 0.005) && agrees(q, q.exact!);
  },
};

type Again = { a: number; k: number; total: boolean };
const againOptions = ({ a, k, total }: Again) => {
  const sum = (a ** k - 1) / (a - 1);
  return total ? { right: k, wrong: [sum, a ** (k - 1), a ** k, k - 1] } : { right: k - 1, wrong: [sum - 1, a ** (k - 1), a ** k, k] };
};
const AGAIN: Again[] = [];
for (const a of [2, 3, 4, 5, 6, 10])
  for (const k of [2, 3, 4])
    for (const total of [true, false]) {
      const { right, wrong } = againOptions({ a, k, total });
      if (a ** k <= 1000 && new Set([right, ...wrong].map((x) => x.toFixed(6))).size >= 4) AGAIN.push({ a, k, total });
    }
const worth = (x: number) => (x === 1 ? 'W' : `${n(x)}W`);

export const isothermalSteps: Template<McqQuestion> = {
  ...meta('isothermal-steps', 'isothermal', 'medium'),
  version: 2,
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const c = rng.pick(AGAIN);
    const { a, k, total } = c;
    const { right, wrong } = againOptions(c);
    return mcq(
      rng,
      {
        prompt: `An ideal gas expands at a constant temperature from the volume V to ${a}V and does the work W. ${total ? `How much work would it do on the whole way from V to ${a ** k}V` : `It then goes on expanding at the same temperature, from ${a}V to ${a ** k}V. How much work does it do on this second way`}?`,
        conventions: [SLOW],
        hints: ['W = μRT ln(V₂/V₁): only the ratio of the volumes counts.', `Write ${a ** k} as a power of ${a}.`],
        working: [
          { title: 'First step', text: `$W = \\mu RT\\ln${a}$` },
          total
            ? { title: 'Whole way', text: `$\\mu RT\\ln${a ** k} = \\mu RT\\ln${a}^{${k}} = ${k}W$` }
            : { title: 'Second way', text: `The ratio is ${a ** k}/${a} = ${a ** (k - 1)}${k > 2 ? ` = ${a}${k === 3 ? '²' : '³'}` : ''}, so the work is $\\mu RT\\ln${a ** (k - 1)} = ${k === 2 ? '' : k - 1}W$.` },
        ],
        explanation: 'Each time the volume grows by the same factor, the gas does the same work.',
        correct: worth(right),
        errors: [
          { value: worth(wrong[0]!), mistake: 'Took the work as proportional to the change of the volume', why: 'The pressure falls on the way, so later litres bring less work than the first ones.', key: true, misconceptionId: 'work-by-volume' },
          { value: worth(wrong[1]!), mistake: 'Took the work as proportional to the final volume', why: 'The work goes with the logarithm of the ratio of the volumes, not with the volume.', misconceptionId: 'work-by-volume' },
          { value: worth(wrong[2]!), mistake: total ? 'Gave the ratio of the volumes' : 'Compared the last volume with the very first one, and left out the logarithm', why: total ? 'The logarithm of the ratio counts, not the ratio itself.' : `The second way begins at ${a}V, and the logarithm of the ratio counts, not the ratio itself.`, misconceptionId: 'ln-forgotten' },
          { value: worth(wrong[3]!), mistake: total ? 'Counted only the part after the first step' : 'Counted the first step again', why: total ? 'The whole way begins at V, so the first W belongs to it.' : `The second way begins at ${a}V. The first W is already done.`, misconceptionId: 'work-by-volume' },
        ],
      },
      { correct: right, of: (text) => (text === 'W' ? 1 : lead(text)) },
    );
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt.replace(/from (\d+)V to/, 'on to').replace(/V/g, ' '));
    const PV = (V: number) => 1 / V;
    const unit = strips(PV, 1, a!, 4000);
    const x = q.prompt.includes('second way') ? strips(PV, a!, b!, 4000) : strips(PV, 1, b!, 20000);
    const text = chosen(q);
    return near(x / unit, text === 'W' ? 1 : lead(text), 1e-3);
  },
};

// ---------------------------------------------------------------- adiabatic

const COOLINGS: { g: (typeof GASES)[number]; mu: number; dT: number; out: boolean }[] = [];
for (const g of GASES)
  for (const mu of [0.5, 2, 2.5, 4, 5])
    for (const dT of [15, 25, 30, 40, 50, 60])
      for (const out of [true, false]) if (tidy(mu * g.cv * dT, 0) && ok(dT, [0, (dT * g.cv) / g.cp, mu * dT])) COOLINGS.push({ g, mu, dT, out });

export const adiabaticChange: Template<NumericQuestion> = {
  ...meta('adiabatic-change', 'adiabatic', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { g, mu, dT, out } = rng.pick(COOLINGS);
    const W = mu * g.cv * dT;
    return numeric({
      prompt: out
        ? `${mu} mol of ${g.gas} in a well-insulated cylinder pushes the piston out and does ${nt(W)} J of work. By how many kelvin does the gas cool?`
        : `${mu} mol of ${g.gas} in a well-insulated cylinder is pressed together, and the piston does ${nt(W)} J of work on it. By how many kelvin does the gas get warmer?`,
      conventions: [capacitiesNote(g), 'The gas behaves as an ideal gas.', sig3],
      hints: ['No heat passes, so ΔU = −ΔW.', 'ΔU = μCᵥΔT for every change of an ideal gas.'],
      working: [
        { title: 'First law', text: `$\\Delta Q = 0$, so $|\\Delta U| = |\\Delta W| = ${nt(W)}$ J` },
        { title: 'Temperature', text: `$|\\Delta T| = \\dfrac{|\\Delta U|}{\\mu C_v} = \\dfrac{${nt(W)}}{${mu}\\times${g.cv}} = ${t3(dT)}$ K` },
      ],
      explanation: out ? 'With no heat coming in, the gas pays for the work with its internal energy.' : 'With no way out as heat, all the work stays in the gas as internal energy.',
      exact: dT,
      unit: 'K',
      errors: [
        { value: 0, mistake: 'Thought that without heat the temperature cannot change', why: 'Work changes the internal energy as well, and with it the temperature.', key: true, misconceptionId: 'temperature-constant' },
        { value: (dT * g.cv) / g.cp, mistake: 'Used Cₚ', why: 'The internal energy of an ideal gas always changes by μCᵥΔT, whatever the volume does.', misconceptionId: 'cp-for-cv' },
        { value: mu * dT, mistake: 'Left out the number of moles', why: `The energy is shared by ${mu} mol of gas, not by one mole.`, misconceptionId: 'moles-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [mu, W] = readNumbers(q.prompt);
    const [, cv] = readNumbers(q.conventions[0]!);
    // Energy joule by joule.
    let T = 0;
    for (let k = 0; k < W!; k++) T += 1 / (mu! * cv!);
    return agrees(q, T);
  },
};

const RUNS: { kind: 'mono' | 'di'; mu: number; hot: number; cold: number; out: boolean }[] = [];
const runErrors = (kind: 'mono' | 'di', mu: number, dT: number) => {
  const less = KINDS[kind].gamma - 1;
  return [mu * R * dT * less, mu * R * dT, (mu * R * dT) / KINDS[kind].gamma, (mu * R * (dT + ZERO)) / less];
};
for (const kind of ['mono', 'di'] as const)
  for (const mu of [0.2, 0.4, 0.5, 2, 3])
    for (const [hot, cold] of [[27, -13], [47, 7], [77, 17], [127, 27], [87, -3], [150, 50], [120, 60], [190, 40]] as const) {
      const dT = hot - cold;
      if (ok((mu * R * dT) / (KINDS[kind].gamma - 1), runErrors(kind, mu, dT))) for (const out of [true, false]) RUNS.push({ kind, mu, hot, cold, out });
    }

export const adiabaticWork: Template<NumericQuestion> = {
  ...meta('adiabatic-work', 'adiabatic', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { kind, mu, hot, cold, out } = rng.pick(RUNS);
    const { gamma, text, less } = KINDS[kind];
    const dT = hot - cold;
    const W = (mu * R * dT) / (gamma - 1);
    const [times, without, whole, offset] = runErrors(kind, mu, dT);
    return numeric({
      prompt: out
        ? `${mu} mol of a gas expands adiabatically and cools from ${n(hot)} °C to ${n(cold)} °C. How much work does the gas do, in J?`
        : `${mu} mol of a gas is compressed adiabatically and gets warmer, from ${n(cold)} °C to ${n(hot)} °C. How much work is done on the gas, in J?`,
      conventions: ['The gas behaves as an ideal gas.', `γ = ${text}.`, R_NOTE, sig3],
      hints: ['W = μR(T₁ − T₂)/(γ − 1).', 'A difference of temperatures has the same number in °C and in K.'],
      working: [
        { title: 'Difference', text: `$${dT}\\ ^\\circ\\text{C}$, so ${dT} K` },
        { title: 'Work', text: `$|W| = \\dfrac{\\mu R\\,|T_1 - T_2|}{\\gamma - 1} = \\dfrac{${mu}\\times${R}\\times${dT}}{${less}} = ${t3(W)}$ J` },
      ],
      explanation: 'R/(γ − 1) is Cᵥ, so this is just the change of the internal energy, μCᵥΔT.',
      exact: W,
      unit: 'J',
      errors: [
        { value: times!, mistake: 'Multiplied by γ − 1 instead of dividing', why: 'γ − 1 stands below the line, because R/(γ − 1) = Cᵥ.', key: true, misconceptionId: 'gamma-factor' },
        { value: without!, mistake: 'Left out γ − 1', why: 'μRΔT is the work at a constant pressure. Here the change is adiabatic.', misconceptionId: 'gamma-factor' },
        { value: whole!, mistake: 'Divided by γ instead of γ − 1', why: 'The formula has γ − 1 below the line.', misconceptionId: 'gamma-factor' },
        { value: offset!, mistake: 'Added 273 to the difference', why: 'In a difference of two temperatures the 273 cancels.', misconceptionId: 'offset-in-difference' },
      ],
    });
  },
  verify: (q) => {
    const [mu, a, b] = readNumbers(q.prompt);
    const gammaText = q.conventions.find((c) => c.startsWith('γ'))!;
    const gamma = gammaText.includes('5/3') ? 5 / 3 : readNumbers(gammaText)[0]!;
    // Expand (or compress) in small steps from the first temperature to the volume where the second one is reached.
    const [T1, T2] = [a! + ZERO, b! + ZERO];
    const V2 = (T1 / T2) ** (1 / (gamma - 1));
    return agrees(q, Math.abs(adiabaticSteps(mu! * given(q, 'R =') * T1, 1, V2, gamma).W), 1e-4);
  },
};

type Shot = { p: (typeof POWERS)[number]; X: number; squeeze: boolean };
const pressureErrors = ({ p, X, squeeze }: Shot) => (squeeze ? [X * p.r, X * p.x, X / (p.r * p.x)] : [X / p.r, X / p.x, X * p.r * p.x]);
const PRESSURES: Shot[] = [];
for (const p of POWERS)
  for (const squeeze of [true, false])
    for (const X of squeeze ? [100, 120, 150] : [600, 800, 1200, 2000, 3200, 6400]) {
      const P2 = squeeze ? X * p.r * p.x : X / (p.r * p.x);
      // The labs compress air at 100 kPa to a quarter of its volume.
      if (squeeze && X === 100 && p.kind === 'di' && p.r === 4) continue;
      if (P2 >= 20 && P2 <= 8000 && ok(P2, pressureErrors({ p, X, squeeze }))) PRESSURES.push({ p, X, squeeze });
    }
const gammaNote = (p: (typeof POWERS)[number]) => `γ = ${KINDS[p.kind].text}.`;
const fraction = (r: number) => `1/${r}`;

export const adiabaticPressure: Template<NumericQuestion> = {
  ...meta('adiabatic-pressure', 'adiabatic', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const s = rng.pick(PRESSURES);
    const { p, X, squeeze } = s;
    const [boyle, exponent, inverted] = pressureErrors(s);
    const f = p.r * p.x;
    const P2 = squeeze ? X * f : X / f;
    const power = `${p.r}^\\gamma = ${p.r}\\times${powerTex(p)} = ${p.r}\\times${nt(p.x)} = ${nt(f)}`;
    return numeric({
      prompt: squeeze
        ? `A gas at ${X} kPa is compressed adiabatically to ${fraction(p.r)} of its volume. What is its pressure then, in kPa?`
        : `A gas at ${X} kPa expands adiabatically against a piston until its volume is ${p.r} times as large. What is its pressure then, in kPa?`,
      conventions: ['The gas behaves as an ideal gas.', SLOW, gammaNote(p), powerNote(p), sig3],
      hints: ['No heat passes, so the temperature changes: PV is not constant here.', `PV^γ stays the same, and ${p.r}^γ = ${p.r} × ${p.r}^(γ − 1).`],
      working: [
        { title: 'Adiabatic change', text: '$P_1V_1^\\gamma = P_2V_2^\\gamma$, so $P_2 = P_1\\left(\\dfrac{V_1}{V_2}\\right)^\\gamma$' },
        { title: 'Power', text: `$${power}$` },
        { title: 'Answer', text: squeeze ? `$P_2 = ${X}\\times${nt(f)} = ${t3(P2)}$ kPa` : `$P_2 = \\dfrac{${X}}{${nt(f)}} = ${t3(P2)}$ kPa` },
      ],
      explanation: squeeze ? 'The gas also gets hotter, so its pressure grows more than in an isothermal compression.' : 'The gas also cools, so its pressure falls more than in an isothermal expansion.',
      exact: P2,
      unit: 'kPa',
      errors: [
        { value: boyle!, mistake: 'Used PV = constant', why: 'That holds at a constant temperature. In an adiabatic change the temperature changes too.', key: true, misconceptionId: 'boyle-used' },
        { value: exponent!, mistake: 'Used the exponent γ − 1', why: 'γ − 1 belongs to T and V. For P and V the exponent is γ.', misconceptionId: 'exponent-mixed' },
        { value: inverted!, mistake: 'Turned the ratio of the volumes upside down', why: squeeze ? 'In a compression the pressure grows.' : 'In an expansion the pressure falls.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const numbers = readNumbers(q.prompt.replace('1/', ''));
    const squeeze = q.prompt.includes('compressed');
    const gamma = q.conventions.some((c) => c === 'γ = 5/3.') ? 5 / 3 : 1.4;
    const { P } = adiabaticSteps(numbers[0]!, 1, squeeze ? 1 / numbers[1]! : numbers[1]!, gamma);
    // The printed power has 3 figures.
    return near(q.exact!, P, 0.005) && agrees(q, q.exact!);
  },
};

type Heat = { p: (typeof POWERS)[number]; t: number; squeeze: boolean };
const temperatureErrors = ({ p, t, squeeze }: Heat) => {
  const f = (x: number) => (squeeze ? x : 1 / x);
  return [t * f(p.x), t + ZERO, (t + ZERO) * f(p.x * p.r), (t + ZERO) / f(p.x)];
};
const TEMPERATURES: Heat[] = [];
for (const p of POWERS)
  for (const squeeze of [true, false])
    for (const t of squeeze ? [17, 27, 47] : [87, 127, 177, 227, 327]) {
      const T2 = squeeze ? (t + ZERO) * p.x : (t + ZERO) / p.x;
      // Cases of the labs: air at 290 K to a quarter of its volume; expansions to twice the volume from 360 K and 400 K.
      if (squeeze ? t === 17 && p.kind === 'di' && p.r === 4 : p.r === 2 && (t === 87 || t === 127)) continue;
      if (T2 >= 180 && T2 <= 1300 && ok(T2, temperatureErrors({ p, t, squeeze }))) TEMPERATURES.push({ p, t, squeeze });
    }

export const adiabaticTemperature: Template<NumericQuestion> = {
  ...meta('adiabatic-temperature', 'adiabatic', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const s = rng.pick(TEMPERATURES);
    const { p, t, squeeze } = s;
    const T1 = t + ZERO;
    const T2 = squeeze ? T1 * p.x : T1 / p.x;
    const [celsius, same, exponent, inverted] = temperatureErrors(s);
    return numeric({
      prompt: squeeze
        ? `A gas at ${t} °C is compressed adiabatically to ${fraction(p.r)} of its volume. What is its absolute temperature then, in K?`
        : `A gas at ${t} °C expands adiabatically against a piston until its volume is ${p.r} times as large. What is its absolute temperature then, in K?`,
      conventions: ['The gas behaves as an ideal gas.', SLOW, gammaNote(p), K_NOTE, powerNote(p), sig3],
      hints: ['TV^(γ − 1) stays the same.', 'Change the first temperature to kelvin.'],
      working: [
        { title: 'First temperature', text: `$T_1 = ${t} + ${ZERO} = ${T1}$ K` },
        { title: 'Adiabatic change', text: '$T_2 = T_1\\left(\\dfrac{V_1}{V_2}\\right)^{\\gamma - 1}$' },
        { title: 'Answer', text: squeeze ? `$T_2 = ${T1}\\times${powerTex(p)} = ${T1}\\times${nt(p.x)} = ${t3(T2)}$ K` : `$T_2 = \\dfrac{${T1}}{${powerTex(p)}} = \\dfrac{${T1}}{${nt(p.x)}} = ${t3(T2)}$ K` },
      ],
      explanation: squeeze ? 'All the work done on the gas stays in it as internal energy, so it gets hotter.' : 'The gas does work and takes in no heat, so it cools.',
      exact: T2,
      unit: 'K',
      errors: [
        { value: celsius!, mistake: 'Put the temperature in °C into the formula', why: 'TV^(γ − 1) holds for the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: same!, mistake: 'Took the temperature as constant because no heat passes', why: 'Work changes the internal energy. “Adiabatic” does not mean “at a constant temperature”.', misconceptionId: 'temperature-constant' },
        { value: exponent!, mistake: 'Used the exponent γ', why: 'γ belongs to P and V. For T and V the exponent is γ − 1.', misconceptionId: 'exponent-mixed' },
        { value: inverted!, mistake: 'Turned the ratio of the volumes upside down', why: squeeze ? 'A gas gets hotter in an adiabatic compression.' : 'A gas that pushes a piston out without taking in heat cools.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const numbers = readNumbers(q.prompt.replace('1/', ''));
    const squeeze = q.prompt.includes('compressed');
    const gamma = q.conventions.some((c) => c === 'γ = 5/3.') ? 5 / 3 : 1.4;
    const { T } = adiabaticSteps(1, 1, squeeze ? 1 / numbers[1]! : numbers[1]!, gamma);
    return near(q.exact!, (numbers[0]! + given(q, 'T (in K)')) * T, 0.005) && agrees(q, q.exact!);
  },
};

type Stroke = { p: (typeof POWERS)[number]; P: number; V: number };
const strokeWork = ({ p, P, V }: Stroke) => (P * V * (1 - 1 / p.x)) / (KINDS[p.kind].gamma - 1);
const strokeErrors = (s: Stroke) => {
  const PV = s.P * s.V;
  return [PV * Math.log(s.p.r), PV * (1 - 1 / s.p.x), PV * (s.p.r - 1)];
};
const EXPANSIONS: Stroke[] = [];
for (const p of POWERS)
  if (p.r <= 8)
    for (const P of [300, 400, 500, 600])
      for (const V of [2, 3, 5, 8]) if (ok(strokeWork({ p, P, V }), strokeErrors({ p, P, V }))) EXPANSIONS.push({ p, P, V });

export const adiabaticExpansion: Template<NumericQuestion> = {
  ...meta('adiabatic-expansion', 'adiabatic', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const s = rng.pick(EXPANSIONS);
    const { p, P, V } = s;
    const { text, less } = KINDS[p.kind];
    const PV = P * V;
    const W = strokeWork(s);
    const [boyle, without, flat] = strokeErrors(s);
    return numeric({
      prompt: `${V} litres of a gas at ${P} kPa expand adiabatically against a piston, until the volume is ${p.r} times as large. How much work does the gas do, in J?`,
      conventions: ['The gas behaves as an ideal gas.', SLOW, `γ = ${text}.`, powerNote(p), KPA_LITRE, sig3],
      hints: ['W = (P₁V₁ − P₂V₂)/(γ − 1).', `PV goes with T, so P₂V₂ = P₁V₁/${p.r}^(γ − 1).`],
      working: [
        { title: 'PV before and after', text: `$P_1V_1 = ${P}\\times${V} = ${PV}$ J, $\\ P_2V_2 = \\dfrac{${PV}}{${powerTex(p)}} = \\dfrac{${PV}}{${nt(p.x)}} = ${t3(PV / p.x)}$ J` },
        { title: 'Work', text: `$W = \\dfrac{P_1V_1 - P_2V_2}{\\gamma - 1} = \\dfrac{${PV}\\left(1 - \\frac{1}{${nt(p.x)}}\\right)}{${less}} = ${t3(W)}$ J` },
      ],
      explanation: 'The gas cools on the way, so its pressure falls faster and it does less work than at a constant temperature.',
      exact: W,
      unit: 'J',
      errors: [
        { value: boyle!, mistake: 'Used the formula for a constant temperature', why: 'P₁V₁ ln(V₂/V₁) is the isothermal work. Without heat the gas cools and does less.', key: true, misconceptionId: 'boyle-used' },
        { value: without!, mistake: 'Left out the division by γ − 1', why: 'P₁V₁ − P₂V₂ = μR(T₁ − T₂). The change of the internal energy is this divided by γ − 1.', misconceptionId: 'gamma-factor' },
        { value: flat!, mistake: 'Used PΔV with the first pressure', why: 'The pressure falls all the way, so the work is much smaller.', misconceptionId: 'constant-pressure-work' },
      ],
    });
  },
  verify: (q) => {
    const [V, P, r] = readNumbers(q.prompt);
    const gamma = q.conventions.some((c) => c === 'γ = 5/3.') ? 5 / 3 : 1.4;
    return near(q.exact!, adiabaticSteps(P!, V!, V! * r!, gamma).W, 0.01) && agrees(q, q.exact!);
  },
};

const STIFF: { kind: 'mono' | 'di'; P: number; x: number; quick: boolean }[] = [];
for (const kind of ['mono', 'di'] as const)
  for (const P of [100, 150, 200, 240, 300, 500])
    for (const x of [0.2, 0.4, 0.5, 0.6, 1])
      for (const quick of [true, false]) {
        const g = KINDS[kind].gamma;
        const dP = (quick ? g : 1) * P * (x / 100) * 1000;
        const mistakes = [quick ? dP / g : dP * g, dP * 100];
        if (ok(dP, mistakes)) STIFF.push({ kind, P, x, quick });
      }

export const gasBulkModulus: Template<NumericQuestion> = {
  ...meta('gas-bulk-modulus', 'adiabatic', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { kind, P, x, quick } = rng.pick(STIFF);
    const { gamma, text } = KINDS[kind];
    const dP = (quick ? gamma : 1) * P * (x / 100) * 1000;
    const modulus = quick ? '\\gamma P' : 'P';
    return numeric({
      prompt: `A gas at ${P} kPa is pressed together a little, so that its volume shrinks by ${x}%. This is done ${quick ? 'so quickly that no heat passes' : 'so slowly that the temperature stays the same'}. By how much does the pressure rise, in Pa?`,
      conventions: ['The gas behaves as an ideal gas. Take the change as very small.', `γ = ${text}.`, sig3],
      hints: ['Bulk modulus B = ΔP/(−ΔV/V).', 'For a gas B = P at a constant temperature, and B = γP when no heat passes.'],
      working: [
        { title: 'Bulk modulus', text: quick ? 'From $PV^\\gamma$ = constant: $B = \\gamma P$' : 'From $PV$ = constant: $B = P$' },
        { title: 'Rise of the pressure', text: `$\\Delta P = ${modulus}\\times\\dfrac{${x}}{100} = ${quick ? `${kind === 'mono' ? '\\tfrac{5}{3}' : '1.4'}\\times` : ''}${P * 1000}\\times${nt(x / 100, 4)} = ${t3(dP)}$ Pa` },
      ],
      explanation: 'A gas is stiffer against a quick push than against a slow one, because it also gets warmer. Sound is such a quick change.',
      exact: dP,
      unit: 'Pa',
      errors: [
        quick
          ? { value: dP / gamma, mistake: 'Used the bulk modulus for a constant temperature', why: 'No heat passes, so the gas gets warmer and pushes back more strongly: B = γP.', key: true, misconceptionId: 'boyle-used' }
          : { value: dP * gamma, mistake: 'Used the bulk modulus for a quick change', why: 'The temperature stays the same here, so B = P.', key: true, misconceptionId: 'boyle-used' },
        { value: dP * 100, mistake: 'Used the percentage as a number', why: `${x}% is the fraction ${n(x / 100, 4)}.`, misconceptionId: 'percent-as-number' },
      ],
    });
  },
  verify: (q) => {
    const [P, x] = readNumbers(q.prompt);
    const gammaText = q.conventions.find((c) => c.startsWith('γ'))!;
    const gamma = q.prompt.includes('quickly') ? (gammaText.includes('5/3') ? 5 / 3 : readNumbers(gammaText)[0]!) : 1;
    // The slope of the curve P·V^g = constant, from two states very close together.
    const h = 1e-6;
    const slope = (P! * 1000 * ((1 - h) ** -gamma - (1 + h) ** -gamma)) / (2 * h);
    return agrees(q, slope * (x! / 100), 1e-6);
  },
};

// ---------------------------------------------------------------- isobaric-isochoric

type Capacity = { C: number; ask: 'cp' | 'cv' | 'gamma' };
const CAPACITIES: Capacity[] = [];
for (const cv of [12.6, 20.3, 20.7, 21.4, 25.2, 25.6, 27.1, 27.8, 28.7, 33.9]) {
  const cp = Number((cv + R).toFixed(1));
  if (ok(cv + R, [cv - R, cv])) CAPACITIES.push({ C: cv, ask: 'cp' });
  if (ok(cp - R, [cp + R, cp])) CAPACITIES.push({ C: cp, ask: 'cv' });
  if (ok(cp / (cp - R), [(cp + R) / cp, (cp - R) / cp])) CAPACITIES.push({ C: cp, ask: 'gamma' });
}

export const capacityDifference: Template<NumericQuestion> = {
  ...meta('capacity-difference', 'isobaric-isochoric', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { C, ask } = rng.pick(CAPACITIES);
    const conventions = ['The gas behaves as an ideal gas.', R_NOTE, sig3];
    if (ask === 'gamma') {
      const cv = C - R;
      return numeric({
        prompt: `The molar heat capacity of a gas at a constant pressure is ${C} J/(mol K). What is its ratio γ = Cₚ/Cᵥ?`,
        conventions,
        hints: ['First find Cᵥ from Cₚ − Cᵥ = R.', 'γ is larger than 1.'],
        working: [
          { title: 'Constant volume', text: `$C_v = C_p - R = ${C} - ${R} = ${nt(cv)}$ J/(mol K)` },
          { title: 'Ratio', text: `$\\gamma = \\dfrac{${C}}{${nt(cv)}} = ${t3(C / cv)}$` },
        ],
        explanation: 'The larger the heat capacity of a gas, the nearer its γ is to 1.',
        exact: C / cv,
        unit: '1',
        errors: [
          { value: (C + R) / C, mistake: 'Took the given value for Cᵥ', why: 'The value is given for a constant pressure, so it is Cₚ, the larger one.', key: true, misconceptionId: 'cp-cv-swapped' },
          { value: cv / C, mistake: 'Turned the ratio upside down', why: 'γ = Cₚ/Cᵥ, and Cₚ is the larger one, so γ is above 1.', misconceptionId: 'cp-cv-swapped' },
        ],
      });
    }
    const toCp = ask === 'cp';
    const x = toCp ? C + R : C - R;
    return numeric({
      prompt: `The molar heat capacity of a gas at a constant ${toCp ? 'volume' : 'pressure'} is ${C} J/(mol K). What is it at a constant ${toCp ? 'pressure' : 'volume'}, in J/(mol K)?`,
      conventions,
      hints: ['Which of the two is larger, and why?', 'Cₚ − Cᵥ = R.'],
      working: [{ title: 'Relation', text: toCp ? `$C_p = C_v + R = ${C} + ${R} = ${t3(x)}$ J/(mol K)` : `$C_v = C_p - R = ${C} - ${R} = ${t3(x)}$ J/(mol K)` }],
      explanation: 'At a constant pressure one mole also does the work R for each kelvin.',
      exact: x,
      unit: 'J/(mol K)',
      errors: [
        { value: toCp ? C - R : C + R, mistake: toCp ? 'Subtracted R' : 'Added R', why: 'At a constant pressure the gas also does work, so Cₚ is the larger one.', key: true, misconceptionId: 'cp-cv-swapped' },
        { value: C, mistake: 'Took the two heat capacities as equal', why: 'For a gas they differ by R: at a constant pressure one mole also does the work R for each kelvin.', misconceptionId: 'cp-cv-equal' },
      ],
    });
  },
  verify: (q) => {
    const C = readNumbers(q.prompt)[0]!;
    const r = given(q, 'R =');
    // One mole warmed by 10 K at a constant pressure: PΔV of the work comes from the gas law.
    const work = r * 310 - r * 300;
    if (q.prompt.includes('ratio γ')) return agrees(q, (C * 10) / (C * 10 - work));
    return agrees(q, (C * 10 + (q.prompt.startsWith('The molar heat capacity of a gas at a constant volume') ? work : -work)) / 10);
  },
};

const SHARES: { kind: 'mono' | 'di'; Q: number; ask: 'W' | 'U' }[] = [];
for (const kind of ['mono', 'di'] as const)
  for (const Q of kind === 'mono' ? [150, 200, 250, 300, 400, 600, 750, 900] : [140, 210, 280, 350, 420, 560, 630, 840]) {
    const g = KINDS[kind].gamma;
    const [W, U] = [Q * (1 - 1 / g), Q / g];
    if (ok(W, [U, Q, Q * (g - 1)])) SHARES.push({ kind, Q, ask: 'W' });
    if (ok(U, [W, Q])) SHARES.push({ kind, Q, ask: 'U' });
  }

export const isobaricShare: Template<NumericQuestion> = {
  ...meta('isobaric-share', 'isobaric-isochoric', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { kind, Q, ask } = rng.pick(SHARES);
    const { gamma, text } = KINDS[kind];
    const [W, U] = [Q * (1 - 1 / gamma), Q / gamma];
    const inverse = kind === 'mono' ? '\\dfrac{3}{5}' : '\\dfrac{5}{7}';
    const forWork = ask === 'W';
    const share = { title: 'Share that warms the gas', text: `$\\dfrac{\\Delta U}{\\Delta Q} = \\dfrac{\\mu C_v\\Delta T}{\\mu C_p\\Delta T} = \\dfrac{1}{\\gamma} = ${inverse}$, so $\\Delta U = ${t3(U)}$ J` };
    return numeric({
      prompt: `${Q} J of heat are given to a gas while its pressure is kept constant. ${forWork ? 'How much work does the gas do, in J?' : 'By how much does its internal energy grow, in J?'}`,
      conventions: ['The gas behaves as an ideal gas.', `γ = Cₚ/Cᵥ = ${text}.`, sig3],
      hints: ['ΔQ = μCₚΔT and ΔU = μCᵥΔT.', 'So ΔU/ΔQ = 1/γ.'],
      working: forWork ? [share, { title: 'Work', text: `$\\Delta W = \\Delta Q - \\Delta U = ${Q} - ${t3(U)} = ${t3(W)}$ J` }] : [share],
      explanation: 'The shares depend on γ alone, not on the pressure or the amount of the gas.',
      exact: forWork ? W : U,
      unit: 'J',
      errors: forWork
        ? [
            { value: U, mistake: 'Gave the part that warms the gas', why: '1/γ of the heat becomes internal energy. The rest is the work.', key: true, misconceptionId: 'share-mixed' },
            { value: Q, mistake: 'Turned all the heat into work', why: 'That happens at a constant temperature. Here the gas gets warmer too.', misconceptionId: 'share-mixed' },
            { value: Q * (gamma - 1), mistake: 'Took γ − 1 as the share of the work', why: 'W is γ − 1 times ΔU, not γ − 1 times ΔQ.', misconceptionId: 'gamma-factor' },
          ]
        : [
            { value: W, mistake: 'Gave the part that becomes work', why: 'The larger part, 1/γ of the heat, warms the gas.', key: true, misconceptionId: 'share-mixed' },
            { value: Q, mistake: 'Let all the heat warm the gas', why: 'That happens at a constant volume. Here the gas expands and does work.', misconceptionId: 'all-heat-warms' },
          ],
    });
  },
  verify: (q) => {
    const Q = readNumbers(q.prompt)[0]!;
    const mono = q.conventions.some((c) => c.includes('5/3'));
    // Heat capacities counted in R: 3/2 and 5/2 for γ = 5/3, 5/2 and 7/2 for γ = 1.4. One mole of a gas with R = 1.
    const dT = Q / (mono ? 2.5 : 3.5);
    return agrees(q, q.prompt.includes('work') ? dT : (mono ? 1.5 : 2.5) * dT);
  },
};

const RIGID: { kind: 'mono' | 'di'; V: number; P1: number; P2: number }[] = [];
for (const kind of ['mono', 'di'] as const)
  for (const V of [4, 5, 8, 12, 20])
    for (const [P1, P2] of [[100, 180], [120, 200], [150, 210], [200, 350], [250, 400], [300, 150], [240, 160]] as const) {
      const less = KINDS[kind].gamma - 1;
      const Q = (V * Math.abs(P2 - P1)) / less;
      if (ok(Q, [Q * KINDS[kind].gamma, V * Math.abs(P2 - P1), (V * P2) / less])) RIGID.push({ kind, V, P1, P2 });
    }

export const isochoricHeat: Template<NumericQuestion> = {
  ...meta('isochoric-heat', 'isobaric-isochoric', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { kind, V, P1, P2 } = rng.pick(RIGID);
    const { gamma, text, less } = KINDS[kind];
    const up = P2 > P1;
    const d = Math.abs(P2 - P1);
    const Q = (V * d) / (gamma - 1);
    return numeric({
      prompt: `A rigid tank of ${V} litres holds a gas at ${P1} kPa. The tank is ${up ? 'heated' : 'cooled'} until the pressure is ${P2} kPa. How much heat does the gas ${up ? 'take in' : 'give out'}, in J?`,
      conventions: ['The gas behaves as an ideal gas, and the tank does not expand.', `γ = ${text}.`, KPA_LITRE, sig3],
      hints: ['The volume is constant, so no work is done, and ΔQ = ΔU = μCᵥΔT.', 'Cᵥ = R/(γ − 1), and at a constant volume μRΔT = VΔP.'],
      working: [
        { title: 'First law', text: '$\\Delta W = 0$, so $\\Delta Q = \\mu C_v\\Delta T = \\dfrac{\\mu R\\,\\Delta T}{\\gamma - 1} = \\dfrac{V\\,\\Delta P}{\\gamma - 1}$' },
        { title: 'Answer', text: `$|\\Delta Q| = \\dfrac{${V}\\times${d}}{${less}} = ${t3(Q)}$ J` },
      ],
      explanation: 'Neither the temperature nor the number of moles is needed: PV already measures μRT.',
      exact: Q,
      unit: 'J',
      errors: [
        { value: Q * gamma, mistake: 'Used Cₚ', why: 'The volume, not the pressure, is constant, so the heat is μCᵥΔT.', key: true, misconceptionId: 'cp-cv-swapped' },
        { value: V * d, mistake: 'Took VΔP for the heat', why: 'VΔP is μRΔT. The heat is μCᵥΔT, and Cᵥ = R/(γ − 1).', misconceptionId: 'work-at-constant-volume' },
        { value: (V * P2) / (gamma - 1), mistake: 'Used the final pressure instead of the change', why: `The gas already had ${P1} kPa. Only the change counts.`, misconceptionId: 'final-for-change' },
      ],
    });
  },
  verify: (q) => {
    const [V, P1, P2] = readNumbers(q.prompt);
    const f = q.conventions.some((c) => c === 'γ = 5/3.') ? 3 : 5;
    // U = (f/2)PV with f = 3 or 5 parts of energy per molecule: before and after.
    const U = (P: number) => (f / 2) * P * V!;
    return agrees(q, Math.abs(U(P2!) - U(P1!)));
  },
};

export const isothermalTemplates = [isothermalPressure, isothermalWork, isothermalHeat, isothermalSteps];
export const adiabaticTemplates = [adiabaticChange, adiabaticWork, adiabaticPressure, adiabaticTemperature, adiabaticExpansion, gasBulkModulus];
export const capacityTemplates = [capacityDifference, isobaricShare, isochoricHeat];
