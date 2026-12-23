import type { GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, CALCULATOR_NOTE, chosen, ENTRANCE, type Gas, GASES, given, IDEAL, IDEALS, K_NOTE, KB, KB_NOTE, KPA_LITRE, lead, LITRE, mcq, meta, n, NA, NA_NOTE, near, NO_ADVANCED, nt, numeric, ok, R, R_NOTE, readNumbers, sci, sciTex, sig3, t3, tidy, ZERO } from './kit';

/**
 * Molecules and Avogadro's number, the gas laws, the equation of state and mixtures (reprint 12.2 and 12.3). XI-10 asks for
 * P₂ from PV/T, and XI-11 for P or μ from PV = μRT; neither is asked again here. Avogadro's number is not named by JEE
 * Advanced; the gas laws, the equation of state and what follows from it for a mixture are.
 */

// ---------------------------------------------------------------- molecular-nature

const SAMPLES = [
  { where: 'A cup holds', what: 'water', M: 18, atoms: 3 },
  { where: 'A block of dry ice consists of', what: 'carbon dioxide', M: 44, atoms: 3 },
  { where: 'A steel bottle holds', what: 'methane', M: 16, atoms: 5 },
  { where: 'A flask holds', what: 'ammonia', M: 17, atoms: 4 },
  { where: 'A gas bag holds', what: 'oxygen', M: 32, atoms: 2 },
] as const;
const COUNTS: { s: (typeof SAMPLES)[number]; mu: number }[] = [];
const countErrors = (mu: number, M: number, atoms: number) => [mu * M * NA, NA / mu, mu * atoms * NA];
for (const s of SAMPLES) for (const mu of [0.2, 0.3, 0.4, 0.6, 1.5, 2, 3, 4]) if (tidy(mu * s.M, 1) && ok(mu * NA, countErrors(mu, s.M, s.atoms))) COUNTS.push({ s, mu });

export const moleculeCount: Template<NumericQuestion> = {
  ...meta('molecule-count', 'molecular-nature', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { s, mu } = rng.pick(COUNTS);
    const m = n(mu * s.M);
    const [grams, inverted, atoms] = countErrors(mu, s.M, s.atoms);
    return numeric({
      prompt: `${s.where} ${m} g of ${s.what}, whose molar mass is ${s.M} g/mol. How many molecules is this?`,
      conventions: [NA_NOTE, sig3],
      hints: ['How many moles are there?', 'One mole of any substance has N_A molecules.'],
      working: [
        { title: 'Moles', text: `$\\mu = \\dfrac{m}{M} = \\dfrac{${m}}{${s.M}} = ${nt(mu)}$ mol` },
        { title: 'Molecules', text: `$N = \\mu N_A = ${nt(mu)}\\times${sciTex(NA)} = ${t3(mu * NA)}$` },
      ],
      explanation: 'The molar mass is the bridge between a mass, which we can weigh, and a number of molecules, which nobody can count.',
      exact: mu * NA,
      unit: '1',
      errors: [
        { value: grams!, mistake: 'Took each gram for a mole', why: `One mole of ${s.what} has a mass of ${s.M} g, so divide the mass by ${s.M} first.`, key: true, misconceptionId: 'grams-as-moles' },
        { value: inverted!, mistake: 'Divided the molar mass by the mass', why: 'Twice the mass must give twice as many molecules, so the mass stands on top.', misconceptionId: 'mole-ratio-inverted' },
        { value: atoms!, mistake: 'Counted the atoms', why: `Each molecule of ${s.what} has ${s.atoms} atoms. The question asks for molecules.`, misconceptionId: 'atoms-for-molecules' },
      ],
    });
  },
  verify: (q) => {
    const [m, M] = readNumbers(q.prompt);
    // The mass of one molecule in grams, and how often it goes into the sample.
    return agrees(q, m! / (M! / given(q, 'N_A')));
  },
};

const LIQUIDS: { M: number; rho: number }[] = [];
const roomErrors = (M: number, rho: number) => [M / (rho * NA), (rho * NA * 1000) / M, M / 1000 / rho];
for (const M of [46, 58, 72, 78, 86, 92, 98, 114])
  for (const rho of [660, 720, 790, 810, 870, 940, 1050, 1260]) if (ok(M / 1000 / (rho * NA), roomErrors(M, rho))) LIQUIDS.push({ M, rho });

export const moleculeRoom: Template<NumericQuestion> = {
  ...meta('molecule-room', 'molecular-nature', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { M, rho } = rng.pick(LIQUIDS);
    const x = M / 1000 / (rho * NA);
    const [grams, inverted, mole] = roomErrors(M, rho);
    return numeric({
      prompt: `In a liquid the molecules lie side by side, so the volume of the liquid divided by the number of its molecules is about the volume of one molecule. A liquid has a density of ${rho} kg/m³ and a molar mass of ${M} g/mol. Find this volume for one molecule, in m³.`,
      conventions: [NA_NOTE, sig3],
      hints: ['Find the volume of one mole first: mass of a mole divided by the density.', 'Put the molar mass in kilograms.'],
      working: [
        { title: 'Volume of one mole', text: `$\\dfrac{M}{\\rho} = \\dfrac{${nt(M / 1000)}}{${rho}} = ${t3(M / 1000 / rho)}\\ \\text{m}^3$` },
        { title: 'Volume for one molecule', text: `$\\dfrac{M}{\\rho N_A} = \\dfrac{${nt(M / 1000)}}{${rho}\\times${sciTex(NA)}} = ${t3(x)}\\ \\text{m}^3$` },
      ],
      explanation: 'The cube root of this volume is a few times 10⁻¹⁰ m: the size of a molecule, found with a balance and a measuring cylinder.',
      exact: x,
      unit: 'm³',
      errors: [
        { value: grams!, mistake: 'Left the molar mass in grams', why: 'The density is in kg/m³, so the molar mass must be in kg/mol.', key: true, misconceptionId: 'gram-kilogram' },
        { value: mole!, mistake: 'Gave the volume of a whole mole', why: 'One mole has N_A molecules. Divide by this number.', misconceptionId: 'grams-as-moles' },
        { value: inverted!, mistake: 'Gave the number of molecules in a cubic metre', why: 'The volume for one molecule is 1 divided by this number.', misconceptionId: 'mole-ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [rho, M] = readNumbers(q.prompt);
    // Count the molecules in one cubic metre, and share the cubic metre among them.
    const count = ((rho! * 1000) / M!) * given(q, 'N_A');
    return agrees(q, 1 / count);
  },
};

// ---------------------------------------------------------------- gas-laws

type Lines = 'pressures' | 'volumes' | 'temperatures' | 'amounts';
/** Values on the two lines at the same place of the axis; their ratio and its inverse both print exactly. */
const LINE_PAIRS = [[2, 5], [4, 5], [1, 4], [2, 8], [5, 8], [1, 5], [4, 10]] as const;
const LINE_TEXT: Record<Lines, { story: string; ask: string; direct: boolean; at: string }> = {
  pressures: { story: 'The graph shows how the volume of a fixed amount of a gas changes with its temperature, once at the constant pressure A and once at the constant pressure B.', ask: 'How large is the pressure A compared with the pressure B?', direct: false, at: '400 K' },
  volumes: { story: 'A fixed amount of a gas is heated in a closed vessel, once in vessel A and once in vessel B. The graph shows its pressure against its temperature.', ask: 'How large is the volume of vessel A compared with that of vessel B?', direct: false, at: '400 K' },
  temperatures: { story: 'The graph shows two isotherms of the same amount of a gas, one at the temperature A and one at the temperature B.', ask: 'How large is the absolute temperature A compared with the absolute temperature B?', direct: true, at: '4 litres' },
  amounts: { story: 'The graph shows how the volumes of two samples of a gas, A and B, change with their temperature. Both are at the same constant pressure.', ask: 'How large is the amount of gas in sample A compared with that in sample B?', direct: true, at: '400 K' },
};
const lineRatio = (kind: Lines, a: number, b: number) => (LINE_TEXT[kind].direct ? a / b : b / a);
const times = (x: number) => `${n(x)} times as large`;
function lineGraph(kind: Lines, a: number, b: number): GraphFigure {
  const litres = kind === 'pressures' || kind === 'amounts';
  const unit = litres ? 1 : 50;
  const curve = (v: number): [number, number][] => (kind === 'temperatures' ? [2, 2.5, 3, 4, 5, 6, 8, 10].map((V) => [V, Number(((v * unit * 4) / V).toFixed(1))]) : [[200, (v * unit) / 2], [500, v * unit * 1.25]]);
  const top = Math.max(a, b) * unit * (kind === 'temperatures' ? 2 : 1.25);
  const step = litres ? 1 : top > 500 ? 100 : 50;
  const where = LINE_TEXT[kind].at;
  return {
    type: 'graph',
    xLabel: kind === 'temperatures' ? 'volume V' : 'temperature T',
    yLabel: litres ? 'volume V' : 'pressure P',
    xUnit: kind === 'temperatures' ? 'litres' : 'K',
    yUnit: litres ? 'litres' : 'kPa',
    x: kind === 'temperatures' ? [0, 11] : [0, 550],
    y: [0, Math.ceil(top / step) * step + step],
    gridStep: [kind === 'temperatures' ? 1 : 100, step],
    series: [{ label: 'A', points: curve(a), style: 'solid' }, { label: 'B', points: curve(b), style: 'dashed' }],
    ariaSummary: `Two ${kind === 'temperatures' ? 'falling curves' : 'straight lines that point to zero at 0 K'}, A and B. At ${where} line A is at ${a * unit} ${litres ? 'litres' : 'kPa'} and line B at ${b * unit} ${litres ? 'litres' : 'kPa'}.`,
  };
}

export const lawGraph: Template<McqQuestion> = {
  ...meta('law-graph', 'gas-laws', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const kind = rng.pick(['pressures', 'volumes', 'temperatures', 'amounts'] as const);
    const pair = rng.pick(LINE_PAIRS);
    const [a, b] = rng.bool() ? pair : [pair[1], pair[0]];
    const { story, ask, direct, at } = LINE_TEXT[kind];
    const r = lineRatio(kind, a, b);
    const unit = kind === 'pressures' || kind === 'amounts' ? 1 : 50;
    const what = unit === 1 ? 'litres' : 'kPa';
    const law = {
      pressures: 'At one temperature PV is constant, so the smaller volume belongs to the larger pressure.',
      volumes: 'At one temperature PV is constant, so the smaller pressure belongs to the larger volume.',
      temperatures: 'At one volume P is proportional to T.',
      amounts: 'At one temperature and pressure V is proportional to the amount of gas.',
    }[kind];
    return mcq(rng, {
      prompt: `${story} ${ask}`,
      conventions: [IDEAL],
      figure: lineGraph(kind, a, b),
      hints: [`Take one vertical line, at ${at}, and read both points on it.`, 'On this line only two quantities differ. Which law links them?'],
      working: [
        { title: `Read at ${at}`, text: `A: ${a * unit} ${what}, B: ${b * unit} ${what}` },
        { title: 'Compare', text: `${law} The ratio is $\\dfrac{${direct ? a * unit : b * unit}}{${direct ? b * unit : a * unit}} = ${nt(r)}$.` },
      ],
      explanation: 'One vertical line keeps one more quantity fixed. Then the two points differ in just one thing.',
      correct: times(r),
      errors: [
        { value: times(1 / r), mistake: direct ? 'Turned the ratio upside down' : 'Took the higher line for the larger value', why: law, key: true, misconceptionId: direct ? 'ratio-inverted' : 'upper-line' },
        { value: 'Just as large', mistake: 'Thought that one gas can have only one line', why: `The two lines differ at ${at}, so something besides ${kind === 'temperatures' ? 'the volume' : 'the temperature'} must differ.`, misconceptionId: 'one-line-only' },
        { value: 'Nobody can tell without knowing which gas it is.', mistake: 'Let the kind of gas decide', why: 'All ideal gases follow the same laws, so the kind of gas does not matter.', misconceptionId: 'gas-decides' },
      ],
    });
  },
  verify: (q) => {
    if (q.figure?.type !== 'graph') return false;
    // PV = μRT in the two last points of the lines, with everything that is held fixed cancelled.
    const [[xa, ya], [xb, yb]] = q.figure.series.map((s) => s.points.at(-1)!) as [[number, number], [number, number]];
    const slopes = ya / xa / (yb / xb);
    const x = q.prompt.includes('isotherms') ? (xa * ya) / (xb * yb) : q.prompt.includes('samples') ? slopes : 1 / slopes;
    return near(lead(chosen(q)), x, 1e-9);
  },
};

const PAIRS_OF_GASES = [['hydrogen', 'oxygen'], ['oxygen', 'hydrogen'], ['nitrogen', 'carbon dioxide'], ['methane', 'oxygen'], ['carbon dioxide', 'methane'], ['oxygen', 'nitrogen']] as const;
const EQUAL_ROOMS: { a: Gas; b: Gas; x: number; y: number; N: number }[] = [];
const roomsErrors = (a: Gas, b: Gas, x: number, y: number, N: number) => [(N * y * GASES[a].M) / (x * GASES[b].M), N, (N * x) / y];
for (const [a, b] of PAIRS_OF_GASES)
  for (const [x, y] of [[2, 5], [4, 3], [5, 8], [6, 9], [8, 3], [3, 7]] as const)
    for (const each of [2.1, 2.2, 2.4, 2.6]) {
      const N = x * each * 1e22;
      if (ok(y * each * 1e22, roomsErrors(a, b, x, y, N))) EQUAL_ROOMS.push({ a, b, x, y, N });
    }

export const avogadroVolume: Template<NumericQuestion> = {
  ...meta('avogadro-volume', 'gas-laws', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { a, b, x, y, N } = rng.pick(EQUAL_ROOMS);
    const [masses, same, inverted] = roomsErrors(a, b, x, y, N);
    return numeric({
      prompt: `${x} litres of ${a} hold ${sci(N)} molecules. How many molecules are in ${y} litres of ${b} at the same temperature and the same pressure?`,
      conventions: [IDEALS.replace(', and they do not react with each other', ''), sig3],
      hints: ['What does Avogadro’s law say about equal volumes?', 'How many molecules are in one litre?'],
      working: [
        { title: 'One litre', text: `$\\dfrac{${sciTex(N)}}{${x}} = ${sciTex(N / x)}$ molecules, for every ideal gas at this temperature and pressure` },
        { title: `${y} litres`, text: `$${y}\\times${sciTex(N / x)} = ${t3((N * y) / x)}$` },
      ],
      explanation: 'Heavy or light, large or small: in a thin gas the molecules are so far apart that their kind does not matter for the volume.',
      exact: (N * y) / x,
      unit: '1',
      errors: [
        { value: masses!, mistake: 'Let the mass of the molecules decide', why: 'Equal volumes of ideal gases at the same T and P hold equally many molecules, whatever each molecule weighs.', key: true, misconceptionId: 'gas-decides' },
        { value: same!, mistake: 'Left out that the volumes differ', why: 'Equal numbers belong to equal volumes. These volumes are not equal.', misconceptionId: 'one-change-forgotten' },
        { value: inverted!, mistake: 'Turned the ratio of the volumes upside down', why: 'At the same T and P the larger volume holds more molecules.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [x, N, y] = readNumbers(q.prompt);
    // N = PV/(k_B T): any P/T that fits the first gas fits the second one.
    const perCubicMetre = N! / (x! * 1e-3);
    return agrees(q, perCubicMetre * y! * 1e-3);
  },
};

const ASCENTS: { V: number; P1: number; t1: number; P2: number; t2: number }[] = [];
const ascentErrors = (V: number, P1: number, t1: number, P2: number, t2: number) => {
  const [T1, T2] = [t1 + ZERO, t2 + ZERO];
  return [(V * P1) / P2, ((V * P1) / P2) * (T1 / T2), (V * P2 * T2) / (P1 * T1)];
};
for (const V of [2, 3, 4, 5, 6])
  for (const [P1, t1] of [[96, 7], [100, 27], [99, 15], [102, 32], [98, 37]] as const)
    for (const [P2, t2] of [[40, -33], [30, -43], [25, -53], [20, -58], [48, -23]] as const) {
      const V2 = (V * P1 * (t2 + ZERO)) / (P2 * (t1 + ZERO));
      if (ok(V2, ascentErrors(V, P1, t1, P2, t2))) ASCENTS.push({ V, P1, t1, P2, t2 });
    }

export const balloonVolume: Template<NumericQuestion> = {
  ...meta('balloon-volume', 'gas-laws', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { V, P1, t1, P2, t2 } = rng.pick(ASCENTS);
    const [T1, T2] = [t1 + ZERO, t2 + ZERO];
    const V2 = (V * P1 * T2) / (P2 * T1);
    const [boyle, upside, pressures] = ascentErrors(V, P1, t1, P2, t2);
    return numeric({
      prompt: `A weather balloon is only partly filled with helium, so that its skin stays loose. On the ground the helium has a volume of ${V} m³ at ${P1} kPa and ${t1} °C. High in the air it has ${P2} kPa and ${n(t2)} °C. What is its volume there, in m³?`,
      conventions: ['Helium behaves as an ideal gas, and none of it escapes.', K_NOTE, sig3],
      hints: ['For a fixed amount of gas PV/T stays the same.', 'Two changes work against each other: a lower pressure and a lower temperature.'],
      working: [
        { title: 'Kelvin', text: `$T_1 = ${T1}$ K, $\\ T_2 = ${T2}$ K` },
        { title: 'Two states', text: '$\\dfrac{P_1V_1}{T_1} = \\dfrac{P_2V_2}{T_2}$, so $V_2 = V_1\\,\\dfrac{P_1}{P_2}\\,\\dfrac{T_2}{T_1}$' },
        { title: 'Answer', text: `$V_2 = ${V}\\times\\dfrac{${P1}}{${P2}}\\times\\dfrac{${T2}}{${T1}} = ${t3(V2)}\\ \\text{m}^3$` },
      ],
      explanation: 'The fall of the pressure wins by far. That is why such a balloon starts almost empty.',
      exact: V2,
      unit: 'm³',
      errors: [
        { value: boyle!, mistake: 'Left out the change of the temperature', why: 'PV is constant only at a constant temperature. The colder gas needs less room.', key: true, misconceptionId: 'one-change-forgotten' },
        { value: upside!, mistake: 'Turned the ratio of the temperatures upside down', why: 'A colder gas takes up less room at the same pressure, so T₂ stands on top.', misconceptionId: 'ratio-inverted' },
        { value: pressures!, mistake: 'Turned the ratio of the pressures upside down', why: 'At a lower pressure the gas expands, so P₁ stands on top.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [V, P1, t1, P2, t2] = readNumbers(q.prompt);
    // Count the moles on the ground with any R, and give them their room up there.
    const zero = given(q, 'T (in K)');
    const muR = (P1! * V!) / (t1! + zero);
    return agrees(q, (muR * (t2! + zero)) / P2!);
  },
};

// ---------------------------------------------------------------- ideal-gas-equation

const TUBES: { p: number; e: number; t: number }[] = [];
const densityErrors = (P: number, t: number) => {
  const x = (P * 1e-6) / (KB * (t + ZERO));
  return [(x * (t + ZERO)) / t, x * 1e6, (x * KB) / R];
};
for (const p of [1.2, 1.6, 2.5, 3.2, 4.5, 6, 8])
  for (const e of [-3, -5, -7])
    for (const t of [7, 37, 47, 57, 77]) if (ok((p * 10 ** e * 1e-6) / (KB * (t + ZERO)), densityErrors(p * 10 ** e, t))) TUBES.push({ p, e, t });

export const numberDensity: Template<NumericQuestion> = {
  ...meta('number-density', 'ideal-gas-equation', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { p, e, t } = rng.pick(TUBES);
    const P = Number(`${p}e${e}`);
    const T = t + ZERO;
    const x = (P * 1e-6) / (KB * T);
    const [celsius, metre, gas] = densityErrors(P, t);
    return numeric({
      prompt: `A pump has emptied a glass tube down to a pressure of ${sci(P)} Pa. The tube is at ${t} °C. How many gas molecules are still in each cubic centimetre of it?`,
      conventions: ['The gas that is left behaves as an ideal gas.', KB_NOTE, K_NOTE, '1 cm³ = 10⁻⁶ m³.', sig3],
      hints: ['For N molecules the equation of state reads PV = N k_B T.', 'Put V = 10⁻⁶ m³.'],
      working: [
        { title: 'Kelvin', text: `$T = ${t} + ${ZERO} = ${T}$ K` },
        { title: 'Equation of state', text: `$N = \\dfrac{PV}{k_BT} = \\dfrac{${sciTex(P)}\\times10^{-6}}{${sciTex(KB)}\\times${T}} = ${t3(x)}$` },
      ],
      explanation: 'Even in a good vacuum there are still very many molecules in the space of a sugar cube.',
      exact: x,
      unit: '1',
      errors: [
        { value: celsius!, mistake: 'Used the temperature in °C', why: 'The equation of state needs the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: metre!, mistake: 'Gave the number in a cubic metre', why: 'P/(k_B T) counts the molecules in one cubic metre. A cubic centimetre is a millionth of it.', misconceptionId: 'units-not-matched' },
        { value: gas!, mistake: 'Used R in place of k_B', why: 'R belongs to moles, PV = μRT. For single molecules the constant is k_B = R/N_A.', misconceptionId: 'r-and-k-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [P, t] = readNumbers(q.prompt);
    // The long way through the moles; R/N_A and the printed k_B agree to 0.03%.
    const moles = (P! * 1e-6) / (R * (t! + given(q, 'T (in K)')));
    return near(q.exact!, moles * NA, 1e-3) && agrees(q, q.exact!);
  },
};

const FILLS: { gas: Gas; V: number; P: number; t: number }[] = [];
const fillErrors = (gas: Gas, V: number, P: number, t: number) => {
  const moles = (P * V * 1e-3) / (R * (t + ZERO));
  return [(moles * GASES[gas].M * (t + ZERO)) / t, moles, (1000 * moles) / GASES[gas].M];
};
for (const gas of ['helium', 'methane', 'nitrogen', 'oxygen', 'argon', 'carbon dioxide'] as const)
  for (const V of [5, 8, 16, 25, 30])
    for (const P of [1.8e5, 2.5e5, 4e5, 6e5])
      for (const t of [7, 37, 47, 57]) if (ok((P * V * 1e-3 * GASES[gas].M) / (R * (t + ZERO)), fillErrors(gas, V, P, t))) FILLS.push({ gas, V, P, t });

export const gasMass: Template<NumericQuestion> = {
  ...meta('gas-mass', 'ideal-gas-equation', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { gas, V, P, t } = rng.pick(FILLS);
    const { M } = GASES[gas];
    const T = t + ZERO;
    const mu = (P * V * 1e-3) / (R * T);
    const [celsius, moles, inverted] = fillErrors(gas, V, P, t);
    return numeric({
      prompt: `A steel bottle of ${V} litres is filled with ${gas} at ${t} °C. The absolute pressure of the gas is ${sci(P)} Pa. What mass of ${gas} is in the bottle, in g?`,
      conventions: [IDEAL, `Molar mass of ${gas}: ${M} g/mol.`, R_NOTE, K_NOTE, LITRE, sig3],
      hints: ['Find the number of moles from PV = μRT.', 'Then mass = moles × molar mass.'],
      working: [
        { title: 'SI units', text: `$T = ${T}$ K, $\\ V = ${nt(V / 1000)}\\ \\text{m}^3$` },
        { title: 'Moles', text: `$\\mu = \\dfrac{PV}{RT} = \\dfrac{${sciTex(P)}\\times${nt(V / 1000)}}{${R}\\times${T}} = ${mu.toPrecision(4)}$ mol` },
        { title: 'Mass', text: `$m = \\mu M = ${mu.toPrecision(4)}\\times${M} = ${t3(mu * M)}$ g` },
      ],
      explanation: 'The same bottle at the same P and T holds equally many molecules of any ideal gas, but not the same mass.',
      exact: mu * M,
      unit: 'g',
      errors: [
        { value: celsius!, mistake: 'Used the temperature in °C', why: 'The equation of state needs the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: moles!, mistake: 'Gave the number of moles', why: `One mole of ${gas} has a mass of ${M} g, so multiply by ${M} g/mol.`, misconceptionId: 'molar-mass-misused' },
        { value: inverted!, mistake: 'Divided the moles by the molar mass', why: 'The molar mass is the mass of one mole, so the moles are multiplied by it.', misconceptionId: 'molar-mass-misused' },
      ],
    });
  },
  verify: (q) => {
    const [V, t, P] = readNumbers(q.prompt);
    // Molecule by molecule: their number from k_B, times the mass of one of them.
    const count = (P! * V! * 1e-3) / ((given(q, 'R =') / NA) * (t! + given(q, 'T (in K)')));
    return agrees(q, count * (given(q, 'Molar mass') / NA));
  },
};

const UNKNOWNS: { M: number; rho: number; P: number; t: number }[] = [];
const molarErrors = (rho: number, P: number, t: number) => {
  const M = (1000 * rho * R * (t + ZERO)) / P;
  return [(M * t) / (t + ZERO), M / 1000, (1000 * P) / (rho * R * (t + ZERO))];
};
for (const M of [16, 17, 20, 28, 30, 34, 40, 44, 58, 64])
  for (const P of [1e5, 1.2e5, 1.5e5, 2.4e5])
    for (const t of [7, 27, 47, 77, 107]) {
      const rho = Number(((P * M) / 1000 / (R * (t + ZERO))).toPrecision(3));
      const back = (1000 * rho * R * (t + ZERO)) / P;
      if (rho !== 0 && ok(back, molarErrors(rho, P, t))) UNKNOWNS.push({ M, rho, P, t });
    }

export const molarMass: Template<NumericQuestion> = {
  ...meta('molar-mass', 'ideal-gas-equation', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { rho, P, t } = rng.pick(UNKNOWNS);
    const T = t + ZERO;
    const M = (1000 * rho * R * T) / P;
    const [celsius, kilo, inverted] = molarErrors(rho, P, t);
    return numeric({
      prompt: `At ${t} °C and ${sci(P)} Pa an unknown gas has a density of ${n(rho, 4)} kg/m³. What is its molar mass, in g/mol?`,
      conventions: [IDEAL, R_NOTE, K_NOTE, sig3],
      hints: ['Write μ = m/M in PV = μRT. Where does the density m/V appear?', 'M comes out in kg/mol.'],
      working: [
        { title: 'Equation of state', text: '$PV = \\dfrac{m}{M}RT$, so $P = \\dfrac{\\rho RT}{M}$ and $M = \\dfrac{\\rho RT}{P}$' },
        { title: 'Answer', text: `$M = \\dfrac{${nt(rho, 4)}\\times${R}\\times${T}}{${sciTex(P)}} = ${t3(M / 1000)}$ kg/mol = ${t3(M)} g/mol` },
      ],
      explanation: 'Neither the mass nor the volume of the sample is needed. Their ratio is enough.',
      exact: M,
      unit: 'g/mol',
      errors: [
        { value: celsius!, mistake: 'Used the temperature in °C', why: 'The equation of state needs the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: kilo!, mistake: 'Gave the value in kg/mol', why: 'With SI units M comes out in kg/mol. Multiply by 1000 for g/mol.', misconceptionId: 'units-not-matched' },
        { value: inverted!, mistake: 'Turned the formula upside down', why: 'At one P and T a denser gas has heavier molecules, so ρ stands on top.', misconceptionId: 'molar-mass-misused' },
      ],
    });
  },
  verify: (q) => {
    const [t, P, rho] = readNumbers(q.prompt);
    // One cubic metre: its moles, and its mass shared among them.
    const moles = P! / (given(q, 'R =') * (t! + given(q, 'T (in K)')));
    return agrees(q, (1000 * rho!) / moles);
  },
};

const DRAWN: { gas: Gas; V: number; P1: number; t1: number; P2: number; t2: number }[] = [];
const drawnErrors = (gas: Gas, V: number, P1: number, t1: number, P2: number, t2: number) => {
  const f = (V * 1e-3 * GASES[gas].M) / R;
  const [T1, T2] = [t1 + ZERO, t2 + ZERO];
  return [(f * (P1 - P2)) / T1, (f * P2) / T2, f * (P1 / t1 - P2 / t2)];
};
for (const gas of ['helium', 'nitrogen', 'oxygen', 'argon'] as const)
  for (const V of [15, 20, 25, 40, 50])
    for (const [P1, t1] of [[16e5, 47], [12.4e5, 37], [21e5, 27], [24e5, 47], [18e5, 27]] as const)
      for (const [P2, t2] of [[8.4e5, 7], [11.2e5, 7], [8.7e5, 17], [5.8e5, 17], [7e5, 7]] as const) {
        const m = ((V * 1e-3 * GASES[gas].M) / R) * (P1 / (t1 + ZERO) - P2 / (t2 + ZERO));
        if (m > 0 && ok(m, drawnErrors(gas, V, P1, t1, P2, t2))) DRAWN.push({ gas, V, P1, t1, P2, t2 });
      }

export const gasDrawn: Template<NumericQuestion> = {
  ...meta('gas-drawn', 'ideal-gas-equation', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { gas, V, P1, t1, P2, t2 } = rng.pick(DRAWN);
    const { M } = GASES[gas];
    const [T1, T2] = [t1 + ZERO, t2 + ZERO];
    const [a, b] = [P1 / T1, P2 / T2];
    const f = (V * 1e-3 * M) / R;
    const m = f * (a - b);
    const [oneT, left, celsius] = drawnErrors(gas, V, P1, t1, P2, t2);
    return numeric({
      prompt: `A gas cylinder of ${V} litres in a workshop holds ${gas} at an absolute pressure of ${sci(P1)} Pa and ${t1} °C. Some of the gas is used. After that the absolute pressure is ${sci(P2)} Pa and the temperature ${t2} °C. What mass of ${gas} has been used, in g?`,
      conventions: [IDEAL, `Molar mass of ${gas}: ${M} g/mol.`, R_NOTE, K_NOTE, LITRE, sig3],
      hints: ['Count the moles before and after. The volume is the same.', 'μ = PV/(RT) for each state, with its own temperature.'],
      working: [
        { title: 'Before', text: `$\\dfrac{P_1}{T_1} = \\dfrac{${sciTex(P1)}}{${T1}} = ${nt(a)}$ Pa/K` },
        { title: 'After', text: `$\\dfrac{P_2}{T_2} = \\dfrac{${sciTex(P2)}}{${T2}} = ${nt(b)}$ Pa/K` },
        { title: 'Moles used', text: `$\\Delta\\mu = \\dfrac{V}{R}\\left(\\dfrac{P_1}{T_1} - \\dfrac{P_2}{T_2}\\right) = \\dfrac{${nt(V / 1000)}\\times${nt(a - b)}}{${R}} = ${(m / M).toPrecision(4)}$ mol` },
        { title: 'Mass used', text: `$${(m / M).toPrecision(4)}\\times${M} = ${t3(m)}$ g` },
      ],
      explanation: 'The gas that is left has cooled, so its lower pressure comes from two causes. Only one of them is the gas that went out.',
      exact: m,
      unit: 'g',
      errors: [
        { value: oneT!, mistake: 'Used the first temperature for both states', why: `The gas is at ${t2} °C afterwards. Each state needs its own temperature.`, key: true, misconceptionId: 'one-temperature-for-both' },
        { value: left!, mistake: 'Gave the mass that is still in the cylinder', why: 'The question asks for the gas that has gone: before minus after.', misconceptionId: 'left-for-used' },
        // With a cold second state this slip would give a negative mass; it is left out there.
        ...(celsius! > 0 ? [{ value: celsius!, mistake: 'Used the temperatures in °C', why: 'The equation of state needs the absolute temperature, in kelvin.', misconceptionId: 'celsius-in-gas-law' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [V, P1, t1, P2, t2] = readNumbers(q.prompt);
    const [r, zero, M] = [given(q, 'R ='), given(q, 'T (in K)'), given(q, 'Molar mass')];
    // Let the gas out gram by gram (in thousandths) until the pressure at the new temperature is right: bisection.
    const start = (P1! * V! * 1e-3) / (r * (t1! + zero));
    let [lo, hi] = [0, start * M];
    for (let k = 0; k < 80; k++) {
      const out = (lo + hi) / 2;
      const P = ((start - out / M) * r * (t2! + zero)) / (V! * 1e-3);
      if (P > P2!) lo = out;
      else hi = out;
    }
    return agrees(q, lo);
  },
};

const JOINED: { P: number; V1: number; V2: number; T0: number; T: number }[] = [];
const joinedErrors = (P: number, V1: number, V2: number, T0: number, T: number) => [(P * T) / T0, (P * (V1 + (V2 * T) / T0)) / (V1 + V2), P];
for (const P of [80, 100, 120, 150])
  for (const [V1, V2] of [[1, 1], [1, 2], [2, 1], [3, 2], [2, 3]] as const)
    for (const [T0, T] of [[300, 400], [280, 350], [300, 500], [320, 480], [300, 360]] as const) {
      const x = (P * (V1 + V2)) / (V1 + (V2 * T0) / T);
      if (ok(x, joinedErrors(P, V1, V2, T0, T))) JOINED.push({ P, V1, V2, T0, T });
    }

export const joinedVessels: Template<NumericQuestion> = {
  ...meta('joined-vessels', 'ideal-gas-equation', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { P, V1, V2, T0, T } = rng.pick(JOINED);
    const x = (P * (V1 + V2)) / (V1 + (V2 * T0) / T);
    const [alone, mean, same] = joinedErrors(P, V1, V2, T0, T);
    return numeric({
      prompt: `Two rigid vessels, A of ${V1} ${V1 === 1 ? 'litre' : 'litres'} and B of ${V2} ${V2 === 1 ? 'litre' : 'litres'}, are joined by a thin tube that is always open. Both are filled with the same gas at ${P} kPa and ${T0} K. Now B is heated to ${T} K and kept there, while A stays at ${T0} K. What is the pressure in the vessels in the end, in kPa?`,
      conventions: [IDEAL, 'The volume of the tube is so small that it can be ignored, and no gas escapes.', sig3, CALCULATOR_NOTE],
      hints: ['The pressure is the same in both vessels, because the tube is open.', 'Which quantity is the same before and after for the two vessels together?'],
      working: [
        { title: 'Moles before', text: `$\\mu R = \\dfrac{P(V_A + V_B)}{T_0} = \\dfrac{${P}\\times${V1 + V2}}{${T0}}$` },
        { title: 'Moles after', text: `$\\mu R = P'\\left(\\dfrac{V_A}{T_0} + \\dfrac{V_B}{T}\\right) = P'\\left(\\dfrac{${V1}}{${T0}} + \\dfrac{${V2}}{${T}}\\right)$` },
        { title: 'Equal amounts', text: `$P' = ${P}\\times\\dfrac{${V1 + V2}}{${V1} + ${V2}\\times${T0}/${T}} = ${t3(x)}$ kPa` },
      ],
      explanation: 'Some gas passes from the hot vessel to the cold one, so the pressure rises less than in a closed vessel at the higher temperature.',
      exact: x,
      unit: 'kPa',
      errors: [
        { value: alone!, mistake: 'Treated all the gas as heated', why: 'Only the gas in B is heated, and a part of it moves over to A.', key: true, misconceptionId: 'joined-as-closed' },
        { value: mean!, mistake: 'Gave each vessel a pressure of its own and took the mean by volume', why: 'The open tube lets gas pass until the two pressures are equal. What stays the same is the total number of moles.', misconceptionId: 'joined-as-closed' },
        { value: same!, mistake: 'Kept the pressure', why: 'With the gas in B hotter and no more room, the pressure must rise.', misconceptionId: 'one-temperature-for-both' },
      ],
    });
  },
  verify: (q) => {
    const [V1, V2, P, T0, T] = readNumbers(q.prompt);
    // Let gas pass from B to A in ever smaller portions until the pressures agree.
    let [a, b] = [(P! * V1!) / T0!, (P! * V2!) / T0!];
    let [lo, hi] = [0, b];
    for (let k = 0; k < 80; k++) {
      const moved = (lo + hi) / 2;
      if (((b - moved) * T!) / V2! > ((a + moved) * T0!) / V1!) lo = moved;
      else hi = moved;
    }
    [a, b] = [a + lo, b - lo];
    return near((a * T0!) / V1!, (b * T!) / V2!, 1e-9) && agrees(q, (a * T0!) / V1!);
  },
};

// ---------------------------------------------------------------- partial-pressures

const MIXES = [['nitrogen', 'carbon dioxide'], ['oxygen', 'argon'], ['neon', 'argon'], ['helium', 'nitrogen'], ['methane', 'nitrogen'], ['argon', 'methane']] as const;
const SHARES: { a: Gas; b: Gas; x: number; y: number; P: number }[] = [];
const shareErrors = (a: Gas, b: Gas, x: number, y: number, P: number) => {
  const [ma, mb] = [x * GASES[a].M, y * GASES[b].M];
  return [(P * ma) / (ma + mb), (P * y) / (x + y), P / 2];
};
for (const [a, b] of MIXES)
  for (const [x, y] of [[2, 3], [3, 7], [3, 5], [4, 1], [3, 2], [5, 3], [7, 3]] as const)
    for (const P of [160, 200, 240, 320, 400]) if (tidy((P * x) / (x + y), 1) && ok((P * x) / (x + y), shareErrors(a, b, x, y, P))) SHARES.push({ a, b, x, y, P });

export const partialShare: Template<NumericQuestion> = {
  ...meta('partial-share', 'partial-pressures', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { a, b, x, y, P } = rng.pick(SHARES);
    const [masses, other, half] = shareErrors(a, b, x, y, P);
    return numeric({
      prompt: `A tank holds ${x} mol of ${a} and ${y} mol of ${b}. The pressure in the tank is ${P} kPa. What is the partial pressure of the ${a}, in kPa?`,
      conventions: [IDEALS, `Molar masses: ${a} ${GASES[a].M} g/mol, ${b} ${GASES[b].M} g/mol.`, sig3],
      hints: ['Each gas presses as if it had the tank to itself: P₁ = μ₁RT/V.', 'V and T are the same for both. What is left?'],
      working: [
        { title: 'Share of the moles', text: `$\\dfrac{P_1}{P} = \\dfrac{\\mu_1}{\\mu_1 + \\mu_2} = \\dfrac{${x}}{${x + y}}$` },
        { title: 'Answer', text: `$P_1 = \\dfrac{${x}}{${x + y}}\\times${P} = ${t3((P * x) / (x + y))}$ kPa` },
      ],
      explanation: 'The molar masses are not needed. Only the number of molecules counts.',
      exact: (P * x) / (x + y),
      unit: 'kPa',
      errors: [
        { value: masses!, mistake: 'Shared the pressure by the masses', why: 'The equation of state counts moles. At the same T each molecule adds the same share to the pressure, whatever it weighs.', key: true, misconceptionId: 'shared-by-mass' },
        { value: other!, mistake: 'Gave the partial pressure of the other gas', why: `The question asks for ${a}, ${x} mol of ${x + y} mol.`, misconceptionId: 'one-gas-only' },
        { value: half!, mistake: 'Gave each gas one half', why: 'Equal shares need equal numbers of moles.', misconceptionId: 'plain-mean' },
      ],
    });
  },
  verify: (q) => {
    const [x, y, P] = readNumbers(q.prompt);
    // Choose a volume and find RT from the whole; then let the first gas have the tank alone.
    const V = 50;
    const RT = (P! * V) / (x! + y!);
    return agrees(q, (x! * RT) / V);
  },
};

const FLASKS: { a: Gas; b: Gas; x: number; y: number; V: number; t: number }[] = [];
const flaskErrors = (a: Gas, b: Gas, x: number, y: number, V: number, t: number) => {
  const RT = R * (t + ZERO);
  const [Ma, Mb] = [GASES[a].M, GASES[b].M];
  return [((x + y) * R * t) / V, (x * RT) / V, (((x * Ma + y * Mb) / ((Ma + Mb) / 2)) * RT) / V];
};
for (const [a, b] of MIXES)
  for (const [x, y] of [[0.5, 0.25], [0.2, 0.5], [0.75, 0.5], [0.25, 1.25], [0.5, 1.5], [2, 0.5]] as const)
    for (const V of [8, 16, 30, 40])
      for (const t of [7, 37, 47, 57]) {
        const P = ((x + y) * R * (t + ZERO)) / V;
        if (P > 40 && P < 900 && ok(P, flaskErrors(a, b, x, y, V, t))) FLASKS.push({ a, b, x, y, V, t });
      }

export const mixturePressure: Template<NumericQuestion> = {
  ...meta('mixture-pressure', 'partial-pressures', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { a, b, x, y, V, t } = rng.pick(FLASKS);
    const [Ma, Mb] = [GASES[a].M, GASES[b].M];
    const T = t + ZERO;
    const P = ((x + y) * R * T) / V;
    const [celsius, one, mean] = flaskErrors(a, b, x, y, V, t);
    return numeric({
      prompt: `A vessel of ${V} litres holds ${n(x * Ma)} g of ${a} and ${n(y * Mb)} g of ${b} at ${t} °C. What is the pressure in the vessel, in kPa?`,
      conventions: [IDEALS, `Molar masses: ${a} ${Ma} g/mol, ${b} ${Mb} g/mol.`, R_NOTE, K_NOTE, KPA_LITRE, sig3],
      hints: ['Turn each mass into moles, with its own molar mass.', 'The pressures of the two gases add up.'],
      working: [
        { title: 'Moles', text: `${a}: $\\dfrac{${nt(x * Ma)}}{${Ma}} = ${nt(x)}$ mol, ${b}: $\\dfrac{${nt(y * Mb)}}{${Mb}} = ${nt(y)}$ mol` },
        { title: 'Equation of state', text: `$P = \\dfrac{(\\mu_1 + \\mu_2)RT}{V} = \\dfrac{${nt(x + y)}\\times${R}\\times${T}}{${V}} = ${t3(P)}$ kPa` },
      ],
      explanation: 'The equation of state does not ask which molecules they are, only how many moles there are in all.',
      exact: P,
      unit: 'kPa',
      errors: [
        { value: celsius!, mistake: 'Used the temperature in °C', why: 'The equation of state needs the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: one!, mistake: `Counted only the ${a}`, why: 'Both gases press on the walls. Their partial pressures add up.', misconceptionId: 'one-gas-only' },
        { value: mean!, mistake: 'Divided the whole mass by the plain mean of the molar masses', why: 'Each mass has to be divided by its own molar mass. The plain mean would fit equal numbers of moles only.', misconceptionId: 'plain-mean' },
      ],
    });
  },
  verify: (q) => {
    const [V, ma, mb, t] = readNumbers(q.prompt);
    const [Ma, Mb] = readNumbers(q.conventions.find((c) => c.startsWith('Molar masses'))!);
    // Each gas alone, then the sum.
    const alone = (m: number, M: number) => ((m / M) * given(q, 'R =') * (t! + given(q, 'T (in K)'))) / V!;
    return agrees(q, alone(ma!, Ma!) + alone(mb!, Mb!));
  },
};

const TAPS: { a: Gas; b: Gas; P1: number; V1: number; P2: number; V2: number; ask: 'total' | 'first' }[] = [];
const tapErrors = (P1: number, V1: number, P2: number, V2: number, ask: 'total' | 'first') => {
  const whole = (P1 * V1 + P2 * V2) / (V1 + V2);
  return ask === 'total' ? [(P1 + P2) / 2, P1 + P2, (P1 * V1) / (V1 + V2)] : [P1, whole, (P1 * V2) / (V1 + V2)];
};
for (const [a, b] of MIXES)
  for (const [P1, P2] of [[150, 300], [240, 90], [180, 60], [120, 270], [350, 140]] as const)
    for (const [V1, V2] of [[2, 3], [4, 1], [1, 4], [5, 3], [6, 4]] as const)
      for (const ask of ['total', 'first'] as const) {
        const x = ask === 'total' ? (P1 * V1 + P2 * V2) / (V1 + V2) : (P1 * V1) / (V1 + V2);
        if (tidy(x, 1) && ok(x, tapErrors(P1, V1, P2, V2, ask))) TAPS.push({ a, b, P1, V1, P2, V2, ask });
      }

export const tapOpened: Template<NumericQuestion> = {
  ...meta('tap-opened', 'partial-pressures', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { a, b, P1, V1, P2, V2, ask } = rng.pick(TAPS);
    const V = V1 + V2;
    const [x, y] = [(P1 * V1) / V, (P2 * V2) / V];
    const total = ask === 'total';
    const [e1, e2, e3] = tapErrors(P1, V1, P2, V2, ask);
    const litres = (k: number) => `${k} ${k === 1 ? 'litre' : 'litres'}`;
    return numeric({
      prompt: `A flask of ${litres(V1)} holds ${a} at ${P1} kPa. A second flask of ${litres(V2)} holds ${b} at ${P2} kPa. Both have the same temperature. A tap between them is opened, and the gases mix. The temperature stays the same. What is ${total ? 'the pressure in the flasks' : `the partial pressure of the ${a}`} in the end, in kPa?`,
      conventions: [IDEALS, 'The volume of the tube with the tap can be ignored.', sig3],
      hints: ['Follow one gas at a time. What volume does it fill in the end?', 'At a constant temperature PV of each gas stays the same.'],
      working: [
        { title: `The ${a}`, text: `$P_1' = ${P1}\\times\\dfrac{${V1}}{${V}} = ${nt(x)}$ kPa` },
        ...(total
          ? [
              { title: `The ${b}`, text: `$P_2' = ${P2}\\times\\dfrac{${V2}}{${V}} = ${nt(y)}$ kPa` },
              { title: 'Sum', text: `$P = ${nt(x)} + ${nt(y)} = ${t3(x + y)}$ kPa` },
            ]
          : [{ title: 'The other gas', text: `The ${b} does not change this. It adds its own ${nt(y)} kPa to the total.` }]),
      ],
      explanation: 'Each gas spreads through both flasks as if the other one were not there.',
      exact: total ? x + y : x,
      unit: 'kPa',
      errors: total
        ? [
            { value: e1!, mistake: 'Took the plain mean of the two pressures', why: 'This is right only for flasks of equal size. The larger flask counts more.', key: true, misconceptionId: 'plain-mean' },
            { value: e2!, mistake: 'Added the two first pressures', why: 'Each gas gets more room when the tap is opened, so its own pressure falls first.', misconceptionId: 'first-pressures-kept' },
            { value: e3!, mistake: `Counted only the ${a}`, why: 'Both gases press on the walls. Their partial pressures add up.', misconceptionId: 'one-gas-only' },
          ]
        : [
            { value: e1!, mistake: 'Kept the first pressure of the gas', why: `The ${a} now fills ${V} litres in place of ${litres(V1)}, so its pressure falls.`, key: true, misconceptionId: 'first-pressures-kept' },
            { value: e2!, mistake: 'Gave the total pressure', why: `A partial pressure is the part of one gas. The rest comes from the ${b}.`, misconceptionId: 'one-gas-only' },
            { value: e3!, mistake: 'Used the volume of the other flask', why: `The ${a} filled ${litres(V1)} at first.`, misconceptionId: 'first-pressures-kept' },
          ],
    });
  },
  verify: (q) => {
    const [V1, P1, V2, P2] = readNumbers(q.prompt);
    // Moles times RT is PV in joules (kPa × litre); spread them over both flasks.
    const [ja, jb] = [P1! * V1!, P2! * V2!];
    const room = V1! + V2!;
    return agrees(q, q.prompt.includes('partial pressure') ? ja / room : (ja + jb) / room);
  },
};

export const molecularTemplates = [moleculeCount, moleculeRoom];
export const lawTemplates = [lawGraph, avogadroVolume, balloonVolume];
export const stateTemplates = [numberDensity, gasMass, molarMass, gasDrawn, joinedVessels];
export const mixtureTemplates = [partialShare, mixturePressure, tapOpened];
