import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, br, given, K_NOTE, meta, n, near, NO_ADVANCED, nt, numeric, ok, readNumbers, sig3, t3, tidy, ZERO } from './kit';

/**
 * Temperature scales, wrongly marked thermometers and gases at different temperatures (reprint 10.2 to 10.4). JEE Advanced
 * does not name temperature scales, so those three carry no jee-adv. No table holds a case, or the ratio of a case, that a
 * lesson, a check, a card or a hand-written question works: 45 °C and 14 °F with their steps 45 × 9/5 = 81 and 18 × 5/9 = 10, a change of 50 K or 90 °F, the thermometer that
 * reads 6° and 86°, a pressure that grows by 1.1 or a gas at 17 °C.
 */

// ---------------------------------------------------------------- temperature

type Convert = { to: 'F' | 'C'; C: number; where: string };
const PLACES: { where: string; list: number[] }[] = [
  { where: 'On a winter morning in the hills the air', list: [-15, -5, 5] },
  { where: 'On a summer afternoon the air in a town', list: [30, 35] },
  { where: 'Warm water in a tub', list: [40] },
  { where: 'A cook warms some milk. It', list: [55, 60, 65, 70, 75, 80] },
  { where: 'The oil in a frying pan', list: [170, 180, 190] },
  { where: 'A baking oven', list: [150, 200, 210, 220, 230] },
];
const convertErrors = ({ to, C }: { to: 'F' | 'C'; C: number }) => {
  const F = 1.8 * C + 32;
  return to === 'F' ? [1.8 * C, C / 1.8 + 32, 1.8 * (C + 32)] : [F / 1.8, F / 1.8 - 32, 1.8 * (F - 32)];
};
const CONVERTS: Convert[] = [];
for (const to of ['F', 'C'] as const)
  for (const p of PLACES)
    for (const C of p.list) if ((to === 'F' || C > 0) && ok(to === 'F' ? 1.8 * C + 32 : C, convertErrors({ to, C }))) CONVERTS.push({ to, C, where: p.where });

export const scaleConvert: Template<NumericQuestion> = {
  ...meta('scale-convert', 'temperature', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const c = rng.pick(CONVERTS);
    const F = 1.8 * c.C + 32;
    const [e1, e2, e3] = convertErrors(c);
    const toF = c.to === 'F';
    return numeric({
      prompt: toF ? `${c.where} has a temperature of ${n(c.C)} °C. What does a Fahrenheit thermometer show there, in °F?` : `${c.where} has a temperature of ${n(F)} °F. What does a Celsius thermometer show there, in °C?`,
      conventions: ['Both thermometers are correct.', sig3],
      hints: ['Water freezes at 0 °C or 32 °F, and boils at 100 °C or 212 °F.', toF ? 't_F = (9/5)t_C + 32.' : 't_C = (5/9)(t_F − 32).'],
      working: toF
        ? [
            { title: 'Relation', text: '$t_F = \\dfrac{9}{5}\\,t_C + 32$' },
            { title: 'Answer', text: `$t_F = \\dfrac{9}{5}\\times${br(c.C)} + 32 = ${nt(1.8 * c.C)} + 32 = ${nt(F)}\\ ^\\circ\\text{F}$` },
          ]
        : [
            { title: 'Relation', text: '$t_C = \\dfrac{5}{9}\\,(t_F - 32)$' },
            { title: 'Answer', text: `$t_C = \\dfrac{5}{9}\\times(${nt(F)} - 32) = \\dfrac{5}{9}\\times${nt(F - 32)} = ${nt(c.C)}\\ ^\\circ\\text{C}$` },
          ],
      explanation: 'The two scales have different zeros and degrees of different sizes, so the change needs two steps.',
      exact: toF ? F : c.C,
      unit: toF ? '°F' : '°C',
      errors: toF
        ? [
            { value: e1!, mistake: 'Left out the 32', why: 'The ice point is 32 °F, not 0 °F, so 32 is added after the multiplication.', key: true, misconceptionId: 'offset-forgotten' },
            { value: e2!, mistake: 'Used 5/9 instead of 9/5', why: '100 Celsius degrees are 180 Fahrenheit degrees, so the number of Fahrenheit degrees is the larger one.', misconceptionId: 'factor-inverted' },
            { value: e3!, mistake: 'Added the 32 before multiplying', why: 'First change the size of the degrees, t_C × 9/5; then shift the zero by 32.', misconceptionId: 'steps-swapped' },
          ]
        : [
            { value: e1!, mistake: 'Left out the 32', why: 'First count the Fahrenheit degrees above the ice point: t_F − 32.', key: true, misconceptionId: 'offset-forgotten' },
            { value: e2!, mistake: 'Subtracted the 32 after multiplying', why: 'The 32 is in Fahrenheit degrees, so subtract it before you change to Celsius degrees.', misconceptionId: 'steps-swapped' },
            { value: e3!, mistake: 'Used 9/5 instead of 5/9', why: '180 Fahrenheit degrees are only 100 Celsius degrees, so the number gets smaller.', misconceptionId: 'factor-inverted' },
          ],
    });
  },
  verify: (q) => {
    const x = readNumbers(q.prompt)[0]!;
    // The same fraction of the way from the ice point to the steam point on both scales.
    const fraction = q.unit === '°F' ? x / 100 : (x - 32) / 180;
    return agrees(q, q.unit === '°F' ? 32 + 180 * fraction : 100 * fraction);
  },
};

const RISES: { to: 'F' | 'K'; x: number; what: string }[] = [
  ...[4, 8, 12, 15].map((x) => ({ to: 'F' as const, x, what: 'Between sunrise and noon the air' })),
  ...[20, 25, 30, 35, 40, 55, 60].map((x) => ({ to: 'F' as const, x, what: 'On a gas flame a pan of water' })),
  ...[27, 36].map((x) => ({ to: 'K' as const, x, what: 'Between sunrise and noon the air' })),
  ...[45, 54, 63, 72, 99, 108, 117, 126].map((x) => ({ to: 'K' as const, x, what: 'On a gas flame a pan of water' })),
];

export const scaleDifference: Template<NumericQuestion> = {
  ...meta('scale-difference', 'temperature', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { to, x, what } = rng.pick(RISES);
    const toF = to === 'F';
    return numeric({
      prompt: toF ? `${what} gets warmer by ${x} °C. By how many Fahrenheit degrees does its temperature rise?` : `${what} gets warmer by ${x} °F. By how many kelvin does its temperature rise?`,
      conventions: ['Give the change of the temperature, not the final temperature.', sig3],
      hints: ['A change does not depend on where the zero of a scale lies.', 'From the ice point to the steam point there are 100 Celsius degrees and 180 Fahrenheit degrees.'],
      working: toF
        ? [{ title: 'Size of the degrees', text: `$\\Delta t_F = \\dfrac{180}{100}\\,\\Delta t_C = 1.8\\times${x} = ${nt(1.8 * x)}\\ ^\\circ\\text{F}$` }]
        : [
            { title: 'Size of the degrees', text: `$\\Delta t_C = \\dfrac{100}{180}\\,\\Delta t_F = \\dfrac{5}{9}\\times${x} = ${nt(x / 1.8)}\\ ^\\circ\\text{C}$` },
            { title: 'In kelvin', text: `One kelvin is as large as one Celsius degree, so the rise is ${nt(x / 1.8)} K.` },
          ],
      explanation: 'The 32 and the 273 only shift the zero; in a difference they cancel.',
      exact: toF ? 1.8 * x : x / 1.8,
      unit: toF ? '°F' : 'K',
      errors: [
        ...(toF
          ? [{ value: 1.8 * x + 32, mistake: 'Added 32 to a difference', why: 'The 32 belongs to a temperature. In a difference of two temperatures it cancels.', key: true as const, misconceptionId: 'offset-in-difference' }]
          : [{ value: x / 1.8 + ZERO, mistake: 'Added 273 to a difference', why: 'The 273 belongs to a temperature. A rise by 1 °C is a rise by 1 K.', key: true as const, misconceptionId: 'offset-in-difference' }]),
        { value: x, mistake: 'Took all degrees as equally large', why: 'A Fahrenheit degree is only 5/9 of a Celsius degree or of a kelvin.', misconceptionId: 'degrees-same-size' },
        { value: toF ? x / 1.8 : 1.8 * x, mistake: toF ? 'Used 5/9 instead of 9/5' : 'Used 9/5 instead of 5/9', why: 'Fahrenheit degrees are the smaller ones, so the same change has more of them.', misconceptionId: 'factor-inverted' },
      ],
    });
  },
  verify: (q) => {
    const x = readNumbers(q.prompt)[0]!;
    // Two temperatures that differ by x, both changed to the other scale.
    const toF = (c: number) => 32 + (180 * c) / 100;
    const toK = (f: number) => (100 * (f - 32)) / 180 + ZERO;
    return agrees(q, q.unit === '°F' ? toF(17 + x) - toF(17) : toK(41 + x) - toK(41));
  },
};

const MARKS: { L: number; U: number; t: number; r: number; ask: 'true' | 'reading' }[] = [];
for (const L of [-4, -2, 2, 3, 4, 5, 8])
  for (const U of [92, 94, 95, 97, 98, 102, 104, 105, 108])
    for (const t of [10, 20, 25, 30, 40, 60, 70, 75, 80]) {
      const span = U - L;
      const r = L + (t * span) / 100;
      if (span === 100 || !tidy(r, 1)) continue;
      if (ok(t, [r, r - L, (100 * r) / U])) MARKS.push({ L, U, t, r, ask: 'true' });
      if (ok(r, [t, t + L, (t * U) / 100])) MARKS.push({ L, U, t, r, ask: 'reading' });
    }

export const wrongMarks: Template<NumericQuestion> = {
  ...meta('wrong-marks', 'temperature', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { L, U, t, r, ask } = rng.pick(MARKS);
    const span = U - L;
    const isTrue = ask === 'true';
    return numeric({
      prompt: `The marks on a thermometer are in the wrong places: it reads ${n(L)} °C in melting ice and ${U} °C in steam over boiling water. ${isTrue ? `In a tank of water it reads ${n(r)} °C. What is the true temperature of the water, in °C?` : `A tank of water has a true temperature of ${t} °C. What does this thermometer read in it, in °C?`}`,
      conventions: ['Ice and steam are at standard atmospheric pressure. The marks are equally spaced, and the tube has the same width everywhere.', sig3],
      hints: ['How many of its own degrees does this thermometer have between the two fixed points?', 'The fraction of the way from the ice point to the steam point is the same on every scale.'],
      working: [
        { title: 'Same fraction', text: `$\\dfrac{t}{100} = \\dfrac{r - ${br(L)}}{${U} - ${br(L)}}$, with r the reading and t the true temperature` },
        { title: 'Answer', text: isTrue ? `$t = \\dfrac{100\\times${nt(r - L)}}{${span}} = ${nt(t)}\\ ^\\circ\\text{C}$` : `$r = ${nt(L)} + \\dfrac{${t}}{100}\\times${span} = ${nt(r)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'Both the zero and the size of the degrees are wrong, so a single correction for the zero is not enough.',
      exact: isTrue ? t : r,
      unit: '°C',
      errors: isTrue
        ? [
            { value: r - L, mistake: 'Corrected only the zero', why: `Its ${span} degrees must stand for 100 true ones, so the size of the degrees needs a correction too.`, key: true, misconceptionId: 'zero-only' },
            { value: (100 * r) / U, mistake: 'Corrected only the size of the degrees', why: 'The reading in melting ice is not zero: subtract it first, from the reading and from the steam point.', misconceptionId: 'offset-forgotten' },
            { value: r, mistake: 'Took the reading as the true temperature', why: 'This thermometer is wrong at both fixed points, so it is wrong here as well.', misconceptionId: 'reading-trusted' },
          ]
        : [
            { value: t + L, mistake: 'Corrected only the zero', why: `Between the fixed points it has ${span} degrees, not 100, so the size of the degrees matters too.`, key: true, misconceptionId: 'zero-only' },
            { value: (t * U) / 100, mistake: 'Corrected only the size of the degrees', why: 'Its scale does not begin at 0 but at the reading in melting ice.', misconceptionId: 'offset-forgotten' },
            { value: t, mistake: 'Took the reading as the true temperature', why: 'This thermometer is wrong at both fixed points, so it is wrong here as well.', misconceptionId: 'reading-trusted' },
          ],
    });
  },
  verify: (q) => {
    const [L, U, x] = readNumbers(q.prompt);
    // The straight line through the two fixed points, met by bisection.
    const reading = (t: number) => L! * (1 - t / 100) + U! * (t / 100);
    if (q.prompt.includes('true temperature of the water')) {
      let [lo, hi] = [-50, 150];
      for (let k = 0; k < 60; k++) {
        const mid = (lo + hi) / 2;
        if (reading(mid) < x!) lo = mid;
        else hi = mid;
      }
      return agrees(q, lo);
    }
    return agrees(q, reading(x!));
  },
};

// ---------------------------------------------------------------- gas-temperature

const GAS: { P: number; V: number; V2: number; t1: number; t2: number }[] = [];
const gasErrors = (P: number, V: number, V2: number, t1: number, t2: number) => {
  const boyle = (P * V) / V2;
  return [(boyle * t2) / t1, boyle, (boyle * (t1 + ZERO)) / (t2 + ZERO), (P * V2 * (t2 + ZERO)) / (V * (t1 + ZERO))];
};
for (const P of [100, 120, 150, 180, 200])
  for (const [V, V2] of [[3, 2], [4, 2], [5, 4], [6, 4], [6, 5], [8, 5], [9, 6], [10, 4], [2, 4], [4, 5], [5, 8]] as const)
    for (const t1 of [7, 27, 47, 57])
      for (const t2 of [27, 47, 77, 87, 97, 127]) {
        const f = (t2 + ZERO) / (t1 + ZERO);
        const P2 = (P * V * f) / V2;
        if (t1 === t2 || (near(V / V2, 1.6, 1e-9) && near(f, 1.2, 1e-9)) || !tidy(P2, 1)) continue;
        if (P2 >= 50 && P2 <= 900 && ok(P2, gasErrors(P, V, V2, t1, t2))) GAS.push({ P, V, V2, t1, t2 });
      }

export const gasLaw: Template<NumericQuestion> = {
  ...meta('gas-law', 'gas-temperature', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { P, V, V2, t1, t2 } = rng.pick(GAS);
    const [T1, T2] = [t1 + ZERO, t2 + ZERO];
    const P2 = (P * V * T2) / (V2 * T1);
    const [celsius, boyle, upside, volumes] = gasErrors(P, V, V2, t1, t2);
    return numeric({
      prompt: `A cylinder with a tight piston holds ${V} litres of dry air at ${t1} °C. The absolute pressure of the air is ${P} kPa. The piston is moved until the volume is ${V2} litres, and the air is then at ${t2} °C. What is its pressure now, in kPa?`,
      conventions: ['The air behaves as an ideal gas, and none of it escapes.', K_NOTE, sig3],
      hints: ['For a fixed amount of an ideal gas PV/T stays the same.', 'T is the absolute temperature, in kelvin.'],
      working: [
        { title: 'Temperatures', text: `$T_1 = ${t1} + ${ZERO} = ${T1}$ K, $\\ T_2 = ${t2} + ${ZERO} = ${T2}$ K` },
        { title: 'Ideal-gas law', text: '$\\dfrac{P_1V_1}{T_1} = \\dfrac{P_2V_2}{T_2}$, so $P_2 = P_1\\,\\dfrac{V_1}{V_2}\\,\\dfrac{T_2}{T_1}$' },
        { title: 'Answer', text: `$P_2 = ${P}\\times\\dfrac{${V}}{${V2}}\\times\\dfrac{${T2}}{${T1}} = ${t3(P2)}$ kPa` },
      ],
      explanation: 'The litres and the kilopascals cancel in the ratios, but a temperature must be in kelvin.',
      exact: P2,
      unit: 'kPa',
      errors: [
        { value: celsius!, mistake: 'Put the temperatures in °C into the ratio', why: 'PV is proportional to the absolute temperature. 0 °C is not the zero of temperature.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: boyle!, mistake: 'Left out the change of temperature', why: 'PV stays the same only at a constant temperature.', misconceptionId: 'temperature-ignored' },
        { value: upside!, mistake: 'Turned the ratio of the temperatures upside down', why: 'A hotter gas presses harder: T₂ stands on top.', misconceptionId: 'temperature-ratio-inverted' },
        { value: volumes!, mistake: 'Turned the ratio of the volumes upside down', why: 'In a smaller volume the same gas has the larger pressure.', misconceptionId: 'volume-ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [V, t1, P, V2, t2] = readNumbers(q.prompt);
    const zero = given(q, 'T (in K)');
    // Two stages: compress at a constant temperature, then heat at a constant volume.
    const compressed = (P! * V!) / V2!;
    const perKelvin = compressed / (t1! + zero);
    return agrees(q, compressed + perKelvin * (t2! - t1!));
  },
};

const HEATED: { rigid: boolean; a: number; b: number; t1: number }[] = [];
const heatedErrors = (t1: number, f: number) => [t1 * f, (t1 + ZERO) * f, (t1 + ZERO) / f - ZERO];
for (const rigid of [true, false])
  for (const [a, b] of rigid ? ([[150, 180], [200, 240], [120, 150], [200, 250], [160, 200], [100, 130], [200, 280], [100, 150], [160, 240]] as const) : ([[5, 6], [2.5, 3], [4, 5], [2, 2.5], [2, 2.6], [2, 2.8], [4, 6], [3, 4.5]] as const))
    for (const t1 of [7, 27, 37, 47, 57]) {
      const t2 = ((t1 + ZERO) * b) / a - ZERO;
      if (t2 <= 260 && ok(t2, heatedErrors(t1, b / a))) HEATED.push({ rigid, a, b, t1 });
    }

export const gasHeating: Template<NumericQuestion> = {
  ...meta('gas-heating', 'gas-temperature', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { rigid, a, b, t1 } = rng.pick(HEATED);
    const T1 = t1 + ZERO;
    const T2 = (T1 * b) / a;
    const [celsius, kelvin, upside] = heatedErrors(t1, b / a);
    const symbol = rigid ? 'P' : 'V';
    return numeric({
      prompt: rigid
        ? `A strong closed steel bottle holds dry air at ${t1} °C and an absolute pressure of ${a} kPa. To what temperature must it be heated for the pressure to become ${b} kPa? Answer in °C.`
        : `Air in a cylinder with a freely moving piston has a volume of ${a} litres at ${t1} °C. To what temperature must it be heated for the volume to become ${b} litres? Answer in °C.`,
      conventions: [rigid ? 'Ignore the expansion of the bottle.' : 'The pressure stays the same.', 'The air behaves as an ideal gas, and none of it escapes.', K_NOTE, sig3],
      hints: [rigid ? 'At a constant volume P is proportional to the absolute temperature.' : 'At a constant pressure V is proportional to the absolute temperature.', 'Work in kelvin, then change back to °C.'],
      working: [
        { title: 'In kelvin', text: `$T_1 = ${t1} + ${ZERO} = ${T1}$ K` },
        { title: 'Ratio', text: `$\\dfrac{${symbol}_2}{${symbol}_1} = \\dfrac{T_2}{T_1}$, so $T_2 = ${T1}\\times\\dfrac{${b}}{${a}} = ${nt(T2)}$ K` },
        { title: 'Answer', text: `$t_2 = ${nt(T2)} - ${ZERO} = ${nt(T2 - ZERO)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: `This is ${rigid ? 'the principle of the constant-volume gas thermometer' : 'Charles’ law'}.`,
      exact: T2 - ZERO,
      unit: '°C',
      errors: [
        { value: celsius!, mistake: 'Multiplied the temperature in °C by the ratio', why: 'Only the absolute temperature, in kelvin, is proportional to the pressure or to the volume of a gas.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: kelvin!, mistake: 'Gave the answer in kelvin', why: `The question asks for °C: subtract ${ZERO}.`, misconceptionId: 'kelvin-left' },
        { value: upside!, mistake: 'Turned the ratio upside down', why: 'The gas must become hotter, not colder, for its pressure or its volume to grow.', misconceptionId: 'temperature-ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const numbers = readNumbers(q.prompt);
    const [t1, a, b] = q.prompt.includes('bottle') ? [numbers[0]!, numbers[1]!, numbers[2]!] : [numbers[1]!, numbers[0]!, numbers[2]!];
    const zero = given(q, 'T (in K)');
    // Every kelvin adds the same step, a/T₁: count the kelvins needed.
    return agrees(q, t1 + (b - a) / (a / (t1 + zero)));
  },
};

export const temperatureTemplates = [scaleConvert, scaleDifference, wrongMarks];
export const gasTemplates = [gasLaw, gasHeating];
