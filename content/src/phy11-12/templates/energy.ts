import type { CommonError, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, ALL, CALCULATOR_NOTE, chosen, ENTRANCE, given, IDEAL, IDEALS, K_NOTE, KB, KB_NOTE, lead, MAIN_NEET, mcq, meta, n, NA, NA_NOTE, near, NO_ADVANCED, nt, numeric, ok, R, R_NOTE, readNumbers, sci, sciTex, sig3, t3, tidy, ZERO } from './kit';

/**
 * Degrees of freedom, equipartition, the heat capacities of gases and the mean free path (reprint 12.5 to 12.7). JEE Advanced
 * names Cv and Cp of monatomic and diatomic gases only, so whatever needs another kind of molecule leaves its tag out.
 * Vibration is named in no syllabus line. One generator asks for it, in the entrance level: it rests on the law of
 * equipartition, which JEE Main and NEET name. CBSE wants the law as a statement with its use for the heat capacities.
 */

/** Molecules by their shape: turns = the axes about which a turn counts. */
const MOLECULES = {
  helium: { M: 4, turns: 0, text: 'single atoms' },
  neon: { M: 20, turns: 0, text: 'single atoms' },
  argon: { M: 40, turns: 0, text: 'single atoms' },
  hydrogen: { M: 2, turns: 2, text: 'two atoms at a fixed distance' },
  nitrogen: { M: 28, turns: 2, text: 'two atoms at a fixed distance' },
  oxygen: { M: 32, turns: 2, text: 'two atoms at a fixed distance' },
  'carbon monoxide': { M: 28, turns: 2, text: 'two atoms at a fixed distance' },
  methane: { M: 16, turns: 3, text: 'five atoms, at the centre and the corners of a rigid tetrahedron' },
  ammonia: { M: 17, turns: 3, text: 'four atoms that form a rigid pyramid' },
  'sulphur dioxide': { M: 64, turns: 3, text: 'three atoms that form a rigid triangle' },
} as const;
type Molecule = keyof typeof MOLECULES;
const names = Object.keys(MOLECULES) as Molecule[];
const freedom = (g: Molecule) => 3 + MOLECULES[g].turns;
const RIGID = 'The molecules do not vibrate.';
/** The two sentences under every item that counts the shape: why a wrong count of the turns is wrong. */
const turnsWhy = (turns: number) => (turns === 0 ? 'A single atom has practically no moment of inertia about an axis through itself, so its turning does not count.' : turns === 2 ? 'Two atoms can turn about two axes at right angles to their line. The turn about the line itself does not count.' : 'A molecule whose atoms do not lie on one line can turn about three axes.');

// ---------------------------------------------------------------- degrees-of-freedom

const COUNTED = names.flatMap((g) => (['all', 'turn'] as const).map((ask) => ({ g, ask })));

export const countFreedom: Template<McqQuestion> = {
  ...meta('count-freedom', 'degrees-of-freedom', 'easy', NO_ADVANCED),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { g, ask } = rng.pick(COUNTED);
    const { turns, text } = MOLECULES[g];
    const all = ask === 'all';
    const f = 3 + turns;
    const why = turnsWhy(turns);
    const axis = { mistake: 'Counted a turn about an axis that does not count', why, misconceptionId: 'rotation-miscounted' };
    const missed = { mistake: 'Missed an axis', why, misconceptionId: 'rotation-miscounted' };
    const errors: CommonError<string>[] = all
      ? {
          0: [{ value: '1', mistake: 'Counted one direction of motion', why: 'Space has three directions, and an atom can move along each of them.', misconceptionId: 'directions-miscounted' }, { value: '5', key: true as const, ...axis }, { value: '6', ...axis }],
          2: [{ value: '3', key: true as const, mistake: 'Left out the rotations', why, misconceptionId: 'rotation-left-out' }, { value: '6', ...axis }, { value: '2', mistake: 'Counted the rotations only', why: 'The molecule also moves from place to place, along three directions.', misconceptionId: 'directions-miscounted' }],
          3: [{ value: '3', key: true as const, mistake: 'Left out the rotations', why, misconceptionId: 'rotation-left-out' }, { value: '5', ...missed }, { value: '9', mistake: 'Counted three for each axis and three more', why: 'The molecule moves as a whole along three directions and turns about three axes: 3 + 3.', misconceptionId: 'directions-miscounted' }],
        }[turns]
      : {
          0: [{ value: '3', key: true as const, mistake: 'Gave the directions of the motion from place to place', why: 'These are translations. The question asks for rotations.', misconceptionId: 'rotation-left-out' }, { value: '2', ...axis }, { value: '1', ...axis }],
          2: [{ value: '3', key: true as const, ...axis }, { value: '5', mistake: 'Counted the translations as well', why: 'Three of these five belong to the motion from place to place.', misconceptionId: 'directions-miscounted' }, { value: '1', ...missed }],
          3: [{ value: '2', key: true as const, ...missed }, { value: '6', mistake: 'Counted the translations as well', why: 'Three of these six belong to the motion from place to place.', misconceptionId: 'directions-miscounted' }, { value: '1', ...missed }],
        }[turns];
    return mcq(rng, {
      prompt: `${turns === 0 ? `The molecules of ${g} are ${text}.` : `Each molecule of ${g} consists of ${text}.`} ${all ? 'How many degrees of freedom does such a molecule have' : 'How many of the degrees of freedom of such a molecule are rotations'}?`,
      conventions: [turns === 0 ? 'Room temperature.' : 'Room temperature. The molecule does not vibrate.'],
      hints: ['Every molecule can move along three directions.', 'About how many axes does a turn count?'],
      working: [
        { title: 'Translation', text: '3 directions, for every molecule' },
        { title: 'Rotation', text: `${turns}. ${why}` },
        { title: 'Answer', text: all ? `$3 + ${turns} = ${f}$` : `$${turns}$` },
      ],
      explanation: 'Not the number of atoms decides, but the shape: one point, a line, or something wider than a line.',
      correct: String(all ? f : turns),
      errors,
    });
  },
  verify: (q) => {
    // Count the axes from the shape in the prompt: the rank of the atoms' positions gives the axes with a moment of inertia.
    const shape: [RegExp, number[][]][] = [
      [/single atoms/, [[0, 0, 0]]],
      [/two atoms/, [[-1, 0, 0], [1, 0, 0]]],
      [/tetrahedron/, [[0, 0, 0], [1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]],
      [/pyramid/, [[0, 0, 1], [1, 0, 0], [-0.5, 0.87, 0], [-0.5, -0.87, 0]]],
      [/triangle/, [[0, 1, 0], [1, 0, 0], [-1, 0, 0]]],
    ];
    const found = shape.find(([r]) => r.test(q.prompt))?.[1];
    if (!found) return false;
    const centre = [0, 1, 2].map((k) => found.reduce((s, a) => s + a[k]!, 0) / found.length);
    const inertia = [0, 1, 2].map((k) => found.reduce((s, a) => s + a.reduce((t, x, j) => (j === k ? t : t + (x - centre[j]!) ** 2), 0), 0));
    const turns = inertia.filter((I) => I > 1e-9).length;
    return lead(chosen(q)) === (q.prompt.includes('are rotations') ? turns : 3 + turns);
  },
};

const TOTALS: { g: Molecule; mu: number }[] = [];
const totalErrors = (g: Molecule, mu: number) => [mu * NA * (MOLECULES[g].turns === 0 ? 5 : 3), mu * NA, mu * MOLECULES[g].M * NA * freedom(g)];
for (const g of names) for (const mu of [0.2, 0.3, 0.4, 0.7, 1.5, 2.5, 3]) if (tidy(mu * MOLECULES[g].M, 1) && ok(mu * NA * freedom(g), totalErrors(g, mu))) TOTALS.push({ g, mu });

export const totalFreedom: Template<NumericQuestion> = {
  ...meta('total-freedom', 'degrees-of-freedom', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { g, mu } = rng.pick(TOTALS);
    const { M, turns, text } = MOLECULES[g];
    const f = 3 + turns;
    const [other, molecules, grams] = totalErrors(g, mu);
    return numeric({
      prompt: `A bottle holds ${n(mu * M)} g of ${g}. Its molecules are ${turns === 0 ? text : `made of ${text}`}. How many degrees of freedom do all the molecules in the bottle have together?`,
      conventions: [`Molar mass of ${g}: ${M} g/mol.`, NA_NOTE, ...(turns === 0 ? [] : [RIGID]), sig3],
      hints: ['How many degrees of freedom has one molecule?', 'How many molecules are there?'],
      working: [
        { title: 'One molecule', text: `$f = 3 + ${turns} = ${f}$. ${turnsWhy(turns)}` },
        { title: 'Molecules', text: `$N = \\dfrac{${nt(mu * M)}}{${M}}\\times${sciTex(NA)} = ${t3(mu * NA)}$` },
        { title: 'All together', text: `$fN = ${f}\\times${t3(mu * NA)} = ${t3(f * mu * NA)}$` },
      ],
      explanation: 'Each molecule is free to move by itself, so the degrees of freedom of all of them add up.',
      exact: f * mu * NA,
      unit: '1',
      errors: [
        { value: other!, mistake: turns === 0 ? 'Gave a single atom two rotations' : 'Left out the rotations', why: turnsWhy(turns), key: true, misconceptionId: turns === 0 ? 'rotation-miscounted' : 'rotation-left-out' },
        { value: molecules!, mistake: 'Gave the number of molecules', why: `Each molecule has ${f} degrees of freedom of its own.`, misconceptionId: 'one-for-all' },
        { value: grams!, mistake: 'Took each gram for a mole', why: `One mole of ${g} has a mass of ${M} g, so divide the mass by ${M} first.`, misconceptionId: 'one-for-all' },
      ],
    });
  },
  verify: (q) => {
    const [m] = readNumbers(q.prompt);
    const g = names.find((x) => q.prompt.includes(` of ${x}.`))!;
    // Translations and rotations counted apart, over molecules that are counted by their mass.
    const count = m! / (given(q, 'Molar mass') / given(q, 'N_A'));
    return agrees(q, count * 3 + count * MOLECULES[g].turns);
  },
};

// ---------------------------------------------------------------- equipartition

/** Without 7 °C: at 280 K a lab prints (3/2)k_BT, which three rotations have as well. */
const AIRY = [37, 47, 57, 77, 97, 117, 137, 147, 157, 167] as const;
const SHARED: { g: Molecule; t: number; ask: 'all' | 'turn' }[] = [];
const sharedErrors = (g: Molecule, t: number, ask: 'all' | 'turn') => {
  const kT = KB * (t + ZERO);
  const f = freedom(g);
  return ask === 'all' ? [1.5 * kT, f * kT, 0.5 * f * KB * t] : [0.5 * f * kT, (f - 3) * kT, 0.5 * (f - 3) * KB * t];
};
for (const g of names.filter((x) => MOLECULES[x].turns > 0))
  for (const t of AIRY)
    for (const ask of ['all', 'turn'] as const) {
      const x = 0.5 * (ask === 'all' ? freedom(g) : freedom(g) - 3) * KB * (t + ZERO);
      if (ok(x, sharedErrors(g, t, ask))) SHARED.push({ g, t, ask });
    }

export const averageEnergy: Template<NumericQuestion> = {
  ...meta('average-energy', 'equipartition', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { g, t, ask } = rng.pick(SHARED);
    const { turns, text } = MOLECULES[g];
    const all = ask === 'all';
    const f = all ? 3 + turns : turns;
    const T = t + ZERO;
    const x = 0.5 * f * KB * T;
    const [e1, whole, celsius] = sharedErrors(g, t, ask);
    return numeric({
      prompt: `The molecules of ${g} are made of ${text}. What is the average ${all ? 'energy of one such molecule, translation and rotation together,' : 'energy of rotation of one such molecule'} at ${t} °C, in J?`,
      conventions: [RIGID, KB_NOTE, K_NOTE, sig3],
      hints: ['Each degree of freedom has ½k_B T on average.', all ? 'How many degrees of freedom are there in all?' : 'About how many axes does a turn count?'],
      working: [
        { title: 'Degrees of freedom', text: all ? `$3 + ${turns} = ${f}$` : `${f} rotations. ${turnsWhy(turns)}` },
        { title: 'Energy', text: `$${f}\\times\\tfrac{1}{2}k_BT = ${nt(f / 2)}\\times${sciTex(KB)}\\times${T} = ${t3(x)}$ J` },
      ],
      explanation: 'The law speaks of averages. A single molecule gains and loses energy at every collision.',
      exact: x,
      unit: 'J',
      errors: [
        all
          ? { value: e1!, mistake: 'Counted the translation only', why: `The rotations have ½k_B T each as well, and there are ${turns} of them.`, key: true, misconceptionId: 'rotation-energy-left-out' }
          : { value: e1!, mistake: 'Gave the energy of all motions', why: 'The three translations do not belong to the energy of rotation.', key: true, misconceptionId: 'rotation-energy-left-out' },
        { value: whole!, mistake: 'Gave each degree of freedom k_B T', why: 'Each has ½k_B T on average. Only a vibration has k_B T, because it stores energy in two ways.', misconceptionId: 'half-forgotten' },
        { value: celsius!, mistake: 'Used the temperature in °C', why: 'The energy is proportional to the absolute temperature, in kelvin.', misconceptionId: 'celsius-for-energy' },
      ],
    });
  },
  verify: (q) => {
    const [t] = readNumbers(q.prompt);
    const g = names.find((x) => q.prompt.includes(`of ${x} are`))!;
    // Compare with the translation of a single atom, (3/2)k_B T, which has three equal parts.
    const part = (1.5 * given(q, 'k_B') * (t! + given(q, 'T (in K)'))) / 3;
    const turns = MOLECULES[g].turns;
    return agrees(q, q.prompt.includes('translation and rotation') ? part * 3 + part * turns : part * turns);
  },
};

const STORES: { g: Molecule; mu: number; t: number }[] = [];
const storeErrors = (g: Molecule, mu: number, t: number) => {
  const [f, RT] = [freedom(g), R * (t + ZERO)];
  return [0.5 * (f === 3 ? 5 : 3) * mu * RT, f * mu * RT, 0.5 * f * mu * R * t];
};
for (const g of names) for (const mu of [0.4, 0.5, 0.8, 1.2, 2, 3]) for (const t of AIRY) if (tidy(mu * MOLECULES[g].M, 1) && ok(0.5 * freedom(g) * mu * R * (t + ZERO), storeErrors(g, mu, t))) STORES.push({ g, mu, t });

export const gasInternal: Template<NumericQuestion> = {
  ...meta('gas-internal', 'equipartition', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { g, mu, t } = rng.pick(STORES);
    const { M, turns, text } = MOLECULES[g];
    const f = 3 + turns;
    const T = t + ZERO;
    const U = 0.5 * f * mu * R * T;
    const [count, whole, celsius] = storeErrors(g, mu, t);
    return numeric({
      prompt: `${n(mu * M)} g of ${g} is at ${t} °C. Its molecules are ${turns === 0 ? text : `made of ${text}`}. What is the internal energy of the gas, in J?`,
      conventions: [IDEAL, ...(turns === 0 ? [] : [RIGID]), `Molar mass of ${g}: ${M} g/mol.`, R_NOTE, K_NOTE, 'Only the kinetic energy of the molecules counts.', sig3],
      hints: ['Each degree of freedom has ½k_B T for a molecule, so ½RT for a mole.', 'How many degrees of freedom has the molecule?'],
      working: [
        { title: 'Count', text: `$f = 3 + ${turns} = ${f}$, $\\ \\mu = \\dfrac{${nt(mu * M)}}{${M}} = ${nt(mu)}$ mol, $\\ T = ${T}$ K` },
        { title: 'Energy', text: `$U = \\dfrac{f}{2}\\mu RT = ${nt(f / 2)}\\times${nt(mu)}\\times${R}\\times${T} = ${t3(U)}$ J` },
      ],
      explanation: 'Pressure and volume are not needed: the internal energy of an ideal gas depends on the temperature, the number of moles and the kind of molecule.',
      exact: U,
      unit: 'J',
      errors: [
        { value: count!, mistake: turns === 0 ? 'Gave a single atom two rotations' : 'Counted the translation only', why: turnsWhy(turns), key: true, misconceptionId: 'rotation-energy-left-out' },
        { value: whole!, mistake: 'Gave each degree of freedom RT', why: 'The share of one degree of freedom is ½RT for each mole.', misconceptionId: 'half-forgotten' },
        { value: celsius!, mistake: 'Used the temperature in °C', why: 'The energy is proportional to the absolute temperature, in kelvin.', misconceptionId: 'celsius-for-energy' },
      ],
    });
  },
  verify: (q) => {
    const [m, t] = readNumbers(q.prompt);
    const g = names.find((x) => q.prompt.includes(` g of ${x} is`))!;
    // Molecule by molecule with k_B = R/N_A.
    const count = (m! / given(q, 'Molar mass')) * NA;
    return agrees(q, count * (3 + MOLECULES[g].turns) * 0.5 * (given(q, 'R =') / NA) * (t! + given(q, 'T (in K)')));
  },
};

// ---------------------------------------------------------------- gas-heat-capacities

type Kind = 'monatomic' | 'diatomic';
const F: Record<Kind, number> = { monatomic: 3, diatomic: 5 };
const HEATINGS: { kind: Kind; at: 'volume' | 'pressure'; mu: number; dT: number }[] = [];
const heatingErrors = (kind: Kind, at: 'volume' | 'pressure', mu: number, dT: number) => {
  const [f, x] = [F[kind], mu * R * dT];
  const plus = at === 'pressure' ? 1 : 0;
  return [(f / 2 + 1 - plus) * x, ((8 - f) / 2 + plus) * x, (f / 2 + plus) * R * dT * (mu === 1 ? NaN : 1)];
};
for (const kind of ['monatomic', 'diatomic'] as const)
  for (const at of ['volume', 'pressure'] as const)
    for (const mu of [0.3, 0.8, 1.5, 2, 4]) for (const dT of [15, 25, 35, 45, 70, 90]) if (ok((F[kind] / 2 + (at === 'pressure' ? 1 : 0)) * mu * R * dT, heatingErrors(kind, at, mu, dT))) HEATINGS.push({ kind, at, mu, dT });

export const heatFromFreedom: Template<NumericQuestion> = {
  ...meta('heat-from-freedom', 'gas-heat-capacities', 'medium', ALL),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { kind, at, mu, dT } = rng.pick(HEATINGS);
    const f = F[kind];
    const p = at === 'pressure';
    const c = f + (p ? 2 : 0);
    const Q = (c / 2) * mu * R * dT;
    const [swapped, other, one] = heatingErrors(kind, at, mu, dT);
    return numeric({
      prompt: `${mu} mol of a ${kind} gas is warmed by ${dT} °C at constant ${at}. How much heat does it take in, in J?`,
      conventions: [IDEAL, ...(kind === 'diatomic' ? [RIGID] : []), R_NOTE, sig3],
      hints: ['How many degrees of freedom has the molecule? Each adds ½R to Cᵥ.', p ? 'At constant pressure the gas also does work: Cₚ = Cᵥ + R.' : 'At constant volume the gas does no work.'],
      working: [
        { title: 'Heat capacity', text: p ? `$C_V = \\tfrac{${f}}{2}R$, so $C_P = C_V + R = \\tfrac{${c}}{2}R$` : `$C_V = \\tfrac{${f}}{2}R$` },
        { title: 'Heat', text: `$Q = \\mu\\,C\\,\\Delta T = ${mu}\\times\\tfrac{${c}}{2}\\times${R}\\times${dT} = ${t3(Q)}$ J` },
      ],
      explanation: 'Nobody has to look up the heat capacity: for simple gases it follows from the number of atoms in a molecule.',
      exact: Q,
      unit: 'J',
      errors: [
        { value: swapped!, mistake: p ? 'Used Cᵥ' : 'Used Cₚ', why: p ? 'The gas expands and does work, so it needs R more for each mole and kelvin.' : 'The volume does not change, so no work is done and no extra heat is needed.', key: true, misconceptionId: 'cp-cv-swapped' },
        { value: other!, mistake: kind === 'monatomic' ? 'Took the value of a diatomic gas' : 'Took the value of a monatomic gas', why: kind === 'monatomic' ? 'A single atom has no rotations that count: f = 3.' : 'A molecule of two atoms also turns about two axes: f = 5.', misconceptionId: 'wrong-freedom' },
        { value: one!, mistake: 'Gave the heat for one mole', why: `Here are ${mu} mol, so the heat is ${mu} times that of one mole.`, misconceptionId: 'moles-left-out' },
      ],
    });
  },
  verify: (q) => {
    const [mu, dT] = readNumbers(q.prompt);
    // The first law: the growth of the kinetic energy, and the work P·ΔV when the piston moves (at 1 bar, from 290 K).
    const f = q.prompt.includes('monatomic') ? 3 : 5;
    const r = given(q, 'R =');
    const U = (T: number) => (f / 2) * mu! * r * T;
    const V = (T: number) => (mu! * r * T) / 1e5;
    const work = q.prompt.includes('constant pressure') ? 1e5 * (V(290 + dT!) - V(290)) : 0;
    return agrees(q, U(290 + dT!) - U(290) + work);
  },
};

type GammaCase = { ask: 'gamma' | 'Cv' | 'Cp'; x: number };
const GAMMAS: GammaCase[] = [];
// Not f = 8: the lab shows it for methane with a vibration, together with its γ.
for (const f of [9, 10, 11, 12, 13, 14]) if (ok(1 + 2 / f, [1 + 1 / f, f / 2])) GAMMAS.push({ ask: 'gamma', x: f });
for (const g of [1.18, 1.22, 1.24, 1.28, 1.31, 1.36, 1.38, 1.44, 1.46])
  for (const ask of ['Cv', 'Cp'] as const) {
    const Cv = R / (g - 1);
    if (ok(ask === 'Cv' ? Cv : g * Cv, [ask === 'Cv' ? g * Cv : Cv, R * (g - 1), g * R])) GAMMAS.push({ ask, x: g });
  }

export const gammaFreedom: Template<NumericQuestion> = {
  ...meta('gamma-freedom', 'gas-heat-capacities', 'medium', NO_ADVANCED),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { ask, x } = rng.pick(GAMMAS);
    if (ask === 'gamma')
      return numeric({
        prompt: `The large molecules of a gas have ${x} degrees of freedom at a certain temperature, and each of them has its full share of the energy, ½k_B T. What is the ratio γ = Cₚ/Cᵥ of the gas?`,
        conventions: [IDEAL, sig3],
        hints: ['Cᵥ = (f/2)R.', 'Cₚ = Cᵥ + R.'],
        working: [
          { title: 'Heat capacities', text: `$C_V = \\tfrac{${x}}{2}R$, $\\ C_P = \\tfrac{${x}}{2}R + R = \\tfrac{${x + 2}}{2}R$` },
          { title: 'Ratio', text: `$\\gamma = \\dfrac{${x + 2}}{${x}} = ${t3((x + 2) / x)}$` },
        ],
        explanation: 'The more ways a molecule has to take in energy, the closer γ comes to 1.',
        exact: 1 + 2 / x,
        unit: '1',
        errors: [
          { value: 1 + 1 / x, mistake: 'Gave each degree of freedom R', why: 'Each degree of freedom adds ½R to Cᵥ, so Cᵥ is half of what you took.', key: true, misconceptionId: 'half-r-forgotten' },
          { value: x / 2, mistake: 'Gave Cᵥ in units of R', why: 'γ is the ratio of the two heat capacities. For every ideal gas it lies between 1 and 5/3.', misconceptionId: 'cp-cv-swapped' },
        ],
      });
    const Cv = R / (x - 1);
    const v = ask === 'Cv';
    return numeric({
      prompt: `From the speed of sound in a gas the ratio Cₚ/Cᵥ = ${x} is found. What is its molar heat capacity at constant ${v ? 'volume' : 'pressure'}, in J/(mol K)?`,
      conventions: [IDEAL, R_NOTE, sig3],
      hints: ['You know the ratio of the two heat capacities. What is their difference?', 'Write Cₚ = γCᵥ in Cₚ − Cᵥ = R.'],
      working: [
        { title: 'Two equations', text: `$C_P = ${x}\\,C_V$ and $C_P - C_V = R$, so $${nt(x - 1)}\\,C_V = ${R}$` },
        { title: 'At constant volume', text: `$C_V = \\dfrac{${R}}{${nt(x - 1)}} = ${t3(Cv)}$ J/(mol K)` },
        ...(v ? [] : [{ title: 'At constant pressure', text: `$C_P = ${x}\\,C_V = \\dfrac{${x}\\times${R}}{${nt(x - 1)}} = ${t3(x * Cv)}$ J/(mol K)` }]),
      ],
      explanation: 'A ratio and a difference fix two numbers.',
      exact: v ? Cv : x * Cv,
      unit: 'J/(mol K)',
      errors: [
        { value: v ? x * Cv : Cv, mistake: v ? 'Gave Cₚ' : 'Gave Cᵥ', why: `The question asks for constant ${v ? 'volume, the smaller' : 'pressure, the larger'} of the two values.`, key: true, misconceptionId: 'cp-cv-swapped' },
        { value: R * (x - 1), mistake: 'Multiplied R by γ − 1', why: 'γ − 1 = R/Cᵥ, so Cᵥ is R divided by γ − 1.', misconceptionId: 'gamma-misused' },
        { value: x * R, mistake: 'Took R for Cᵥ', why: 'R is the difference of the two heat capacities, not one of them.', misconceptionId: 'gamma-misused' },
      ],
    });
  },
  verify: (q) => {
    const x = readNumbers(q.prompt.replace('½', ''))[0]!;
    if (q.unit === '1') {
      // Warm one mole by 1 K in units of R: x shares of one half, and the work 1.
      const heatV = Array.from({ length: x }, () => 0.5).reduce((a, b) => a + b, 0);
      return agrees(q, (heatV + 1) / heatV);
    }
    const r = given(q, 'R =');
    const other = q.prompt.includes('constant volume') ? q.exact! + r : q.exact! - r;
    const [hi, lo] = [Math.max(q.exact!, other), Math.min(q.exact!, other)];
    return near(hi / lo, x, 1e-9) && agrees(q, q.exact!);
  },
};

const SPECIFICS: { kind: Kind; c: number }[] = [];
const specificErrors = (kind: Kind, c: number) => {
  const f = F[kind];
  return [((f + 2) * R * 500) / c, ((8 - f) * R * 500) / c, (1000 * R) / c, (f * R) / (2 * c)];
};
// Values of real gases only: Rn, Xe, Kr, Ar, Ne, He; then HI, HBr, F2, HCl, O2, NO, N2, D2, H2.
for (const kind of ['monatomic', 'diatomic'] as const)
  for (const c of kind === 'monatomic' ? [56, 95, 149, 312, 624, 3120] : [162, 257, 547, 570, 650, 693, 742, 5190, 10400]) if (ok((F[kind] * R * 500) / c, specificErrors(kind, c))) SPECIFICS.push({ kind, c });
const FOUND = ['An unknown gas', 'A gas from a well', 'A gas in an unlabelled bottle'] as const;

export const molarFromHeat: Template<NumericQuestion> = {
  ...meta('molar-from-heat', 'gas-heat-capacities', 'complex', ALL),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { kind, c } = rng.pick(SPECIFICS);
    const f = F[kind];
    const M = (f * R * 500) / c;
    const [cp, other, bare, kilo] = specificErrors(kind, c);
    return numeric({
      prompt: `${rng.pick(FOUND)} is known to be ${kind}. At constant volume ${c} J warm 1 kg of it by 1 °C. What is its molar mass, in g/mol?`,
      conventions: [IDEAL, ...(kind === 'diatomic' ? [RIGID] : []), R_NOTE, sig3],
      hints: ['What is the heat capacity of one mole at constant volume?', 'Heat capacity of a mole = molar mass × heat capacity of a kilogram.'],
      working: [
        { title: 'One mole', text: `$C_V = \\tfrac{${f}}{2}R = ${nt(f / 2)}\\times${R} = ${nt((f / 2) * R)}$ J/(mol K)` },
        { title: 'One kilogram', text: `$c_V = ${c}$ J/(kg K)` },
        { title: 'Molar mass', text: `$M = \\dfrac{C_V}{c_V} = \\dfrac{${nt((f / 2) * R)}}{${c}} = ${t3(M / 1000)}$ kg/mol = ${t3(M)} g/mol` },
      ],
      explanation: 'A mole of every monatomic gas needs the same heat, and so does a mole of every rigid diatomic gas. So the heat for a kilogram tells how many moles it has.',
      exact: M,
      unit: 'g/mol',
      errors: [
        { value: cp!, mistake: 'Used Cₚ of the mole', why: 'The heat was given at constant volume, so Cᵥ is needed.', key: true, misconceptionId: 'cp-cv-swapped' },
        { value: other!, mistake: `Took the value of a ${kind === 'monatomic' ? 'diatomic' : 'monatomic'} gas`, why: `A ${kind} gas has f = ${f}.`, misconceptionId: 'wrong-freedom' },
        { value: bare!, mistake: 'Took R for the molar heat capacity', why: `R is Cₚ − Cᵥ. Here Cᵥ is ${n(f / 2)} R.`, misconceptionId: 'gamma-misused' },
        { value: kilo!, mistake: 'Gave the value in kg/mol', why: 'With SI units M comes out in kg/mol. Multiply by 1000 for g/mol.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [c] = readNumbers(q.prompt);
    const f = q.prompt.includes('monatomic') ? 3 : 5;
    // How many molecules must a kilogram have to take in this heat for one kelvin?
    const count = c! / ((f / 2) * (given(q, 'R =') / NA));
    return agrees(q, (1000 / count) * NA);
  },
};

const HALVES: { a: Molecule; b: Molecule; x: number; y: number; ta: number; tb: number }[] = [];
const halvesErrors = (x: number, y: number, ta: number, tb: number) => [(x * ta + y * tb) / (x + y), (ta + tb) / 2, (5 * x * ta + 3 * y * tb) / (5 * x + 3 * y)];
for (const [a, b] of [['helium', 'nitrogen'], ['argon', 'oxygen'], ['neon', 'hydrogen'], ['helium', 'oxygen']] as const)
  for (const [x, y] of [[1, 2], [2, 1], [3, 1], [2, 3], [5, 2], [4, 1]] as const)
    for (const [ta, tb] of [[20, 90], [110, 25], [15, 120], [130, 40], [96, 12]] as const) if (ok((3 * x * ta + 5 * y * tb) / (3 * x + 5 * y), halvesErrors(x, y, ta, tb))) HALVES.push({ a, b, x, y, ta, tb });

export const mixTemperature: Template<NumericQuestion> = {
  ...meta('mix-temperature', 'gas-heat-capacities', 'complex', ALL),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { a, b, x, y, ta, tb } = rng.pick(HALVES);
    const t = (3 * x * ta + 5 * y * tb) / (3 * x + 5 * y);
    const [moles, plain, swapped] = halvesErrors(x, y, ta, tb);
    return numeric({
      prompt: `A rigid box is well insulated from outside. A wall divides it in two. On one side there are ${x} mol of ${a} at ${ta} °C, on the other side ${y} mol of ${b} at ${tb} °C. The wall is taken away and the gases mix. What is the temperature in the end, in °C?`,
      conventions: [IDEALS, `A molecule of ${a} is a single atom. A molecule of ${b} has two atoms and does not vibrate.`, sig3],
      hints: ['No heat comes in and no work is done. What stays the same?', 'Each gas counts with its own μCᵥ.'],
      working: [
        { title: 'Heat capacities', text: `${a}: $${x}\\times\\tfrac{3}{2}R = ${nt(1.5 * x)}R$, ${b}: $${y}\\times\\tfrac{5}{2}R = ${nt(2.5 * y)}R$` },
        { title: 'The internal energy stays', text: `$${nt(1.5 * x)}R\\,(t - ${ta}) + ${nt(2.5 * y)}R\\,(t - ${tb}) = 0$` },
        { title: 'Answer', text: `$t = \\dfrac{${nt(1.5 * x)}\\times${ta} + ${nt(2.5 * y)}\\times${tb}}{${nt(1.5 * x + 2.5 * y)}} = ${t3(t)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'Only differences of temperature appear, so °C will do here.',
      exact: t,
      unit: '°C',
      errors: [
        { value: moles!, mistake: 'Weighted the temperatures by the moles alone', why: 'A mole of the diatomic gas takes 5/3 times as much heat for each kelvin as a mole of the monatomic one.', key: true, misconceptionId: 'wrong-freedom' },
        { value: plain!, mistake: 'Took the plain mean of the temperatures', why: 'The two gases have different heat capacities, so the final temperature lies closer to that of the larger one.', misconceptionId: 'moles-left-out' },
        { value: swapped!, mistake: 'Gave each gas the heat capacity of the other', why: `Single atoms, ${a}, have Cᵥ = (3/2)R. Molecules of two atoms, ${b}, have (5/2)R.`, misconceptionId: 'wrong-freedom' },
      ],
    });
  },
  verify: (q) => {
    const [x, ta, y, tb] = readNumbers(q.prompt);
    // Total kinetic energy before = after, in kelvin, molecule by molecule.
    const U = (mu: number, f: number, t: number) => mu * NA * f * 0.5 * KB * (t + ZERO);
    const before = U(x!, 3, ta!) + U(y!, 5, tb!);
    return near(before, U(x!, 3, q.exact!) + U(y!, 5, q.exact!), 1e-9) && agrees(q, q.exact!);
  },
};

const BLENDS: { x: number; y: number; ask: 'Cv' | 'Cp' | 'gamma' }[] = [];
const blendErrors = (x: number, y: number, ask: 'Cv' | 'Cp' | 'gamma') => {
  const c = (3 * x + 5 * y) / (2 * (x + y));
  const s = (5 * x + 3 * y) / (2 * (x + y));
  if (ask === 'gamma') return [1.5, 1 + 1 / s, 1 + 1 / (2 * c)];
  const p = ask === 'Cp' ? 1 : 0;
  return [(2 + p) * R, (s + p) * R, (c + 1 - p) * R];
};
for (const [x, y] of [[1, 2], [2, 1], [1, 3], [3, 1], [1, 4], [4, 1], [2, 3], [3, 2], [2, 5], [5, 2]] as const)
  for (const ask of ['Cv', 'Cp', 'gamma'] as const) {
    const c = (3 * x + 5 * y) / (2 * (x + y));
    if (ok(ask === 'Cv' ? c * R : ask === 'Cp' ? (c + 1) * R : 1 + 1 / c, blendErrors(x, y, ask))) BLENDS.push({ x, y, ask });
  }

export const mixtureCapacity: Template<NumericQuestion> = {
  ...meta('mixture-capacity', 'gas-heat-capacities', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { x, y, ask } = rng.pick(BLENDS);
    const [a, b] = rng.pick([['helium', 'oxygen'], ['argon', 'hydrogen'], ['neon', 'nitrogen']] as const);
    const c = (3 * x + 5 * y) / (2 * (x + y));
    const [plain, swapped, third] = blendErrors(x, y, ask);
    const [g, p] = [ask === 'gamma', ask === 'Cp'];
    return numeric({
      prompt: `${x} mol of ${a} and ${y} mol of ${b} are mixed. What is ${g ? 'the ratio γ = Cₚ/Cᵥ of the mixture' : `the heat capacity of one mole of the mixture at constant ${p ? 'pressure' : 'volume'}, in J/(mol K)`}?`,
      conventions: [IDEALS, `A molecule of ${a} is a single atom. A molecule of ${b} has two atoms and does not vibrate.`, ...(g ? [] : [R_NOTE]), sig3, CALCULATOR_NOTE],
      hints: ['Warm the mixture by 1 K at constant volume. How much heat does each gas take in?', 'Share this heat among all the moles.'],
      working: [
        { title: 'At constant volume', text: `$C_V = \\dfrac{\\mu_1C_{V1} + \\mu_2C_{V2}}{\\mu_1 + \\mu_2} = \\dfrac{${x}\\times\\tfrac{3}{2}R + ${y}\\times\\tfrac{5}{2}R}{${x + y}} = ${nt(c, 4)}\\,R$` },
        ...(ask === 'Cv'
          ? [{ title: 'Answer', text: `$${nt(c, 4)}\\times${R} = ${t3(c * R)}$ J/(mol K)` }]
          : [{ title: 'At constant pressure', text: `$C_P = C_V + R = ${nt(c + 1, 4)}\\,R$${p ? ` $= ${t3((c + 1) * R)}$ J/(mol K)` : ''}` }]),
        ...(g ? [{ title: 'Ratio', text: `$\\gamma = \\dfrac{${nt(c + 1, 4)}}{${nt(c, 4)}} = ${t3(1 + 1 / c)}$` }] : []),
      ],
      explanation: 'Heat capacities may be averaged over the moles, because the heats add up. The ratio γ must not be averaged: it is worked out at the end.',
      exact: g ? 1 + 1 / c : (c + (p ? 1 : 0)) * R,
      unit: g ? '1' : 'J/(mol K)',
      errors: [
        { value: plain!, mistake: 'Took the plain mean of the two heat capacities', why: 'This would need equal numbers of moles.', key: true, misconceptionId: 'moles-left-out' },
        { value: swapped!, mistake: 'Gave each gas the heat capacity of the other', why: 'Single atoms have Cᵥ = (3/2)R, rigid molecules of two atoms (5/2)R.', misconceptionId: 'wrong-freedom' },
        g
          ? { value: third!, mistake: 'Gave each degree of freedom R', why: 'Each degree of freedom adds ½R to Cᵥ, so Cᵥ is half of what you took.', misconceptionId: 'half-r-forgotten' }
          : { value: third!, mistake: p ? 'Gave Cᵥ' : 'Gave Cₚ', why: 'Cₚ is larger than Cᵥ by R, because at constant pressure the gas also does work.', misconceptionId: 'cp-cv-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [x, y] = readNumbers(q.prompt);
    // Average number of degrees of freedom of a molecule in the mixture.
    const f = (3 * x! + 5 * y!) / (x! + y!);
    if (q.unit === '1') return agrees(q, (f + 2) / f);
    return agrees(q, ((q.prompt.includes('constant pressure') ? f + 2 : f) / 2) * given(q, 'R ='));
  },
};

const HOTTER: { mu: number; dT: number; at: 'volume' | 'pressure' }[] = [];
const hotterErrors = (mu: number, dT: number, at: 'volume' | 'pressure') => {
  const x = mu * R * dT;
  return at === 'volume' ? [2.5 * x, 3 * x, 4.5 * x] : [3.5 * x, 4 * x, 1.5 * x + x];
};
for (const mu of [0.5, 0.8, 1.5, 2, 3]) for (const dT of [20, 30, 50, 80]) for (const at of ['volume', 'pressure'] as const) if (ok((at === 'volume' ? 3.5 : 4.5) * mu * R * dT, hotterErrors(mu, dT, at))) HOTTER.push({ mu, dT, at });

export const vibrationHeat: Template<NumericQuestion> = {
  ...meta('vibration-heat', 'gas-heat-capacities', 'complex', MAIN_NEET),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { mu, dT, at } = rng.pick(HOTTER);
    const p = at === 'pressure';
    const c = p ? 4.5 : 3.5;
    const Q = c * mu * R * dT;
    const [rigid, once, third] = hotterErrors(mu, dT, at);
    return numeric({
      prompt: `A diatomic gas is so hot that its molecules also vibrate, and the vibration has its full share of the energy. How much heat, in J, warms ${mu} mol of it by ${dT} K more at constant ${at}?`,
      conventions: [IDEAL, R_NOTE, sig3, CALCULATOR_NOTE],
      hints: ['Three translations, two rotations, and one vibration.', 'A vibration has kinetic and potential energy, ½k_B T for each.'],
      working: [
        { title: 'Energy of one mole', text: '$U = \\left(\\tfrac{3}{2} + \\tfrac{2}{2} + 1\\right)RT = \\tfrac{7}{2}RT$, so $C_V = \\tfrac{7}{2}R$' },
        ...(p ? [{ title: 'At constant pressure', text: '$C_P = C_V + R = \\tfrac{9}{2}R$' }] : []),
        { title: 'Heat', text: `$Q = ${mu}\\times${c}\\times${R}\\times${dT} = ${t3(Q)}$ J` },
      ],
      explanation: 'The one vibration counts twice, once for the motion of the atoms and once for the stretched bond.',
      exact: Q,
      unit: 'J',
      errors: [
        { value: rigid!, mistake: 'Left out the vibration', why: 'At this temperature the vibration takes in energy too. It adds R to the heat capacity of a mole.', key: true, misconceptionId: 'vibration-miscounted' },
        { value: once!, mistake: 'Counted the vibration with ½R only', why: 'A vibration stores kinetic and potential energy. This makes ½R + ½R.', misconceptionId: 'vibration-miscounted' },
        p
          ? { value: third!, mistake: 'Used Cₚ of a monatomic gas', why: 'A molecule of two atoms also turns and, here, vibrates.', misconceptionId: 'wrong-freedom' }
          : { value: third!, mistake: 'Used Cₚ', why: 'At constant volume no work is done, so Cᵥ is needed.', misconceptionId: 'cp-cv-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [mu, dT] = readNumbers(q.prompt);
    const r = given(q, 'R =');
    // Shares of ½R: 3 translations, 2 rotations, 2 for the vibration, and the work R·ΔT per mole at constant pressure.
    const shares = 3 + 2 + 2;
    let Q = 0;
    for (let k = 0; k < shares; k++) Q += 0.5 * mu! * r * dT!;
    if (q.prompt.includes('constant pressure')) Q += mu! * r * dT!;
    return agrees(q, Q);
  },
};

// ---------------------------------------------------------------- mean-free-path

const ROOT2PI = 4.44;
const PI_NOTE = `Use l = 1/(√2 π n d²) with √2 π = ${ROOT2PI}.`;
const DIAMETERS = [2.2, 2.6, 2.8, 3.2, 3.4, 3.6, 4.2, 4.6] as const;
const CROWDS: { d: number; a: number; e: number }[] = [];
const pathOf = (nd: number, d: number) => 1 / (ROOT2PI * nd * (d * 1e-10) ** 2);
const crowdErrors = (nd: number, d: number) => {
  const l = pathOf(nd, d);
  return [l * (ROOT2PI / 3.14), l * d * 1e-10, l / 4];
};
for (const d of DIAMETERS)
  for (const [a, e] of [[1.5, 25], [2.4, 25], [3.5, 25], [5, 24], [8, 23], [6, 22], [4, 25]] as const) if (ok(pathOf(Number(`${a}e${e}`), d), crowdErrors(Number(`${a}e${e}`), d))) CROWDS.push({ d, a, e });

export const freePath: Template<NumericQuestion> = {
  ...meta('free-path', 'mean-free-path', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { d, a, e } = rng.pick(CROWDS);
    const nd = Number(`${a}e${e}`);
    const l = pathOf(nd, d);
    const [rest, first, doubled] = crowdErrors(nd, d);
    return numeric({
      prompt: `In a gas there are ${sci(nd)} molecules in each cubic metre. Take them as balls with a diameter of ${n(d)} × 10⁻¹⁰ m. What is their mean free path, in m?`,
      conventions: [PI_NOTE, sig3],
      hints: ['Square the diameter first.', 'The larger the crowd and the thicker the balls, the shorter the way.'],
      working: [
        { title: 'Square', text: `$d^2 = (${n(d)}\\times10^{-10})^2 = ${nt(d * d)}\\times10^{-20}\\ \\text{m}^2$` },
        { title: 'Mean free path', text: `$l = \\dfrac{1}{\\sqrt{2}\\,\\pi\\,n\\,d^2} = \\dfrac{1}{${ROOT2PI}\\times${sciTex(nd)}\\times${nt(d * d)}\\times10^{-20}} = ${t3(l)}$ m` },
      ],
      explanation: `This is about ${n(Number((l / (d * 1e-10)).toPrecision(1)), 0)} diameters of a molecule. A gas is mostly empty space.`,
      exact: l,
      unit: 'm',
      errors: [
        { value: rest!, mistake: 'Left out the factor √2', why: 'The other molecules move as well, so the collisions come √2 times as often.', key: true, misconceptionId: 'root-two-forgotten' },
        { value: first!, mistake: 'Did not square the diameter', why: 'The molecule sweeps a tube with the cross-section πd².', misconceptionId: 'diameter-misused' },
        { value: doubled!, mistake: 'Took the diameter for a radius and doubled it', why: 'Two balls touch when their centres are one diameter apart. The given length is already the diameter.', misconceptionId: 'diameter-misused' },
      ],
    });
  },
  verify: (q) => {
    const [nd, d] = readNumbers(q.prompt);
    // On the way l a tube of the cross-section √2·π·d² holds just one other molecule.
    const tube = 4.44 * d! * d! * q.exact!;
    return near(tube * nd!, 1, 1e-9) && agrees(q, q.exact!);
  },
};

const FACTORS = [2.5, 3, 5, 6, 8] as const;
const CHANGES = (['sealed', 'open', 'squeezed', 'amount', 'cooled'] as const).flatMap((c) => FACTORS.map((k) => ({ c, k })));
const by = (x: number) => `It becomes ${n(x, 3)} times as large.`;
const SAME = 'It stays the same.';

export const freePathChange: Template<McqQuestion> = {
  ...meta('free-path-change', 'mean-free-path', 'medium', NO_ADVANCED),
  version: 2,
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { c, k } = rng.pick(CHANGES);
    const story = {
      sealed: `A gas in a rigid sealed vessel is heated until its absolute temperature is ${k} times as large.`,
      cooled: `A gas in a rigid sealed vessel is cooled until its pressure is only 1/${k} of what it was.`,
      open: `A gas under a piston that moves freely is heated until its absolute temperature is ${k} times as large. The pressure stays the same.`,
      squeezed: `A gas is pressed together at a constant temperature until its pressure is ${k} times as large.`,
      amount: `Gas is pumped into a rigid vessel at a constant temperature until the vessel holds ${k} times as many molecules.`,
    }[c];
    const x = { sealed: 1, cooled: 1, open: k, squeezed: 1 / k, amount: 1 / k }[c];
    const crowd = {
      sealed: 'No molecule comes in or goes out and the volume is fixed, so n stays the same.',
      cooled: 'No molecule comes in or goes out and the volume is fixed, so n stays the same.',
      open: `At constant pressure n = P/(k_B T), so n falls to 1/${k}.`,
      squeezed: `At constant temperature n = P/(k_B T), so n becomes ${k} times as large.`,
      amount: `The same room holds ${k} times as many molecules, so n becomes ${k} times as large.`,
    }[c];
    const fixed = c === 'sealed' || c === 'cooled';
    const errors: CommonError<string>[] = fixed
      ? [
          { value: by(k), ...(c === 'sealed' ? { key: true as const } : {}), mistake: c === 'sealed' ? 'Let the temperature decide by itself' : 'Took the lower pressure for a thinner gas', why: crowd, misconceptionId: 'path-with-temperature' },
          { value: by(1 / k), ...(c === 'cooled' ? { key: true as const } : {}), mistake: c === 'sealed' ? 'Took the higher pressure for a denser gas' : 'Let the temperature decide by itself', why: crowd, misconceptionId: 'path-with-temperature' },
          { value: by(c === 'sealed' ? Math.sqrt(k) : 1 / Math.sqrt(k)), mistake: 'Let the speed of the molecules decide', why: 'The speed changes how often the molecules collide in a second, not how far they get in between.', misconceptionId: 'path-with-speed' },
        ]
      : [
          { value: by(1 / x), key: true as const, mistake: 'Turned the ratio upside down', why: 'The more molecules there are in a cubic metre, the shorter is the free path.', misconceptionId: 'density-inverted' },
          { value: SAME, mistake: 'Thought that the number of molecules in a cubic metre stays the same', why: crowd, misconceptionId: 'path-with-temperature' },
          { value: by(Math.sqrt(x)), mistake: 'Took the root of the ratio', why: 'The mean free path is proportional to 1/n itself. The root belongs to the speed.', misconceptionId: 'path-with-speed' },
        ];
    return mcq(rng, {
      prompt: `${story} What happens to the mean free path of the molecules?`,
      conventions: [IDEAL, 'Numbers are rounded to 3 decimal places.'],
      hints: ['l = 1/(√2 π n d²). Which of these quantities changes?', 'n is the number of molecules in a cubic metre.'],
      working: [
        { title: 'Number density', text: crowd },
        { title: 'Mean free path', text: fixed ? 'l goes with 1/n, so it stays the same.' : `l goes with 1/n, so it becomes ${n(x, 3)} times as large.` },
      ],
      explanation: 'First ask what happens to the crowd. The temperature matters only when it changes the number of molecules in a cubic metre.',
      correct: fixed ? SAME : by(x),
      errors,
    });
  },
  verify: (q) => {
    const k = readNumbers(q.prompt.replace('1/', '')).at(-1)!;
    // Follow N and V of the gas; the free path goes with V/N.
    const rigid = /rigid/.test(q.prompt);
    const N = q.prompt.includes('as many') ? k : 1;
    const T = q.prompt.includes('temperature is') ? k : 1;
    const P = q.prompt.includes('pressure is') ? k : 1;
    const V = rigid ? 1 : T / P;
    const text = chosen(q);
    return near(text === SAME ? 1 : lead(text), V / N, 0.005);
  },
};

const RATES: { v: number; a: number; ask: 'rate' | 'time' }[] = [];
const rateErrors = (v: number, l: number, ask: 'rate' | 'time') => (ask === 'rate' ? [l / v, v * l, v / 2 / l] : [v / l, v * l, (2 * l) / v]);
for (const v of [380, 420, 480, 520, 560, 640, 750])
  for (const a of [0.6, 0.8, 1.4, 1.6, 2.4, 3.5]) for (const ask of ['rate', 'time'] as const) {
    const l = Number(`${a}e-7`);
    if (ok(ask === 'rate' ? v / l : l / v, rateErrors(v, l, ask))) RATES.push({ v, a, ask });
  }

export const collisionRate: Template<NumericQuestion> = {
  ...meta('collision-rate', 'mean-free-path', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { v, a, ask } = rng.pick(RATES);
    const l = Number(`${a}e-7`);
    const rate = ask === 'rate';
    const [inverted, product, doubled] = rateErrors(v, l, ask);
    return numeric({
      prompt: `The molecules of a gas have an average speed of ${v} m/s and a mean free path of ${sci(l)} m. ${rate ? 'How often does one molecule collide with others in each second, on average' : 'How long does a molecule fly between two collisions, on average, in s'}?`,
      conventions: [sig3],
      hints: rate ? ['How far does the molecule travel in one second?', 'This way is divided into pieces of the length l.'] : ['Time = way ÷ speed.', 'The way between two collisions is the mean free path.'],
      working: [rate ? { title: 'Collisions in a second', text: `$\\dfrac{v}{l} = \\dfrac{${v}}{${sciTex(l)}} = ${t3(v / l)}\\ \\text{s}^{-1}$` } : { title: 'Time', text: `$\\tau = \\dfrac{l}{v} = \\dfrac{${sciTex(l)}}{${v}} = ${t3(l / v)}$ s` }],
      explanation: 'The molecules are fast, but they get nowhere quickly: billions of collisions in each second turn them around.',
      exact: rate ? v / l : l / v,
      unit: rate ? 's⁻¹' : 's',
      errors: [
        { value: inverted!, mistake: rate ? 'Gave the time between two collisions' : 'Gave the number of collisions in a second', why: 'The two are the inverse of each other: a short time means many collisions.', key: true, misconceptionId: 'rate-inverted' },
        { value: product!, mistake: 'Multiplied the speed by the path', why: rate ? 'In a second the molecule travels v metres. Divide this way by the length of one piece.' : 'A faster molecule needs less time for the same way.', misconceptionId: 'rate-inverted' },
        { value: doubled!, mistake: 'Counted the path twice', why: 'The mean free path is the whole way from one collision to the next.', misconceptionId: 'diameter-misused' },
      ],
    });
  },
  verify: (q) => {
    const [v, l] = readNumbers(q.prompt);
    const time = l! / v!;
    // In a time T the way v·T holds as many pieces l as there are collisions.
    const T = 1e-6;
    const hits = (v! * T) / l!;
    return agrees(q, q.unit === 's' ? time : hits / T);
  },
};

const THIN: { t: number; p: number; e: number; d: number }[] = [];
const thinPath = (t: number, P: number, d: number) => (KB * (t + ZERO)) / (ROOT2PI * (d * 1e-10) ** 2 * P);
const thinErrors = (t: number, P: number, d: number) => {
  const l = thinPath(t, P, d);
  return [(l * t) / (t + ZERO), l * (ROOT2PI / 3.14), (l * R) / KB];
};
for (const t of [7, 37, 47, 57, 77])
  for (const [p, e] of [[1.2, 5], [1.5, 5], [2.5, 5], [2, -2], [4, 3], [8, 2], [5, -1]] as const) for (const d of DIAMETERS) if (ok(thinPath(t, Number(`${p}e${e}`), d), thinErrors(t, Number(`${p}e${e}`), d))) THIN.push({ t, p, e, d });

export const freePathPressure: Template<NumericQuestion> = {
  ...meta('free-path-pressure', 'mean-free-path', 'complex', NO_ADVANCED),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { t, p, e, d } = rng.pick(THIN);
    const P = Number(`${p}e${e}`);
    const T = t + ZERO;
    const nd = P / (KB * T);
    const l = thinPath(t, P, d);
    const [celsius, rest, gas] = thinErrors(t, P, d);
    const shown = P >= 1 && P < 1e4 ? n(P) : P < 1 ? n(P) : sci(P);
    return numeric({
      prompt: `A gas in a chamber has a pressure of ${shown} Pa and a temperature of ${t} °C. Its molecules have a diameter of ${n(d)} × 10⁻¹⁰ m. What is their mean free path, in m?`,
      conventions: [IDEAL, PI_NOTE, KB_NOTE, K_NOTE, sig3],
      hints: ['How many molecules are in each cubic metre? Use P = n k_B T.', 'Then l = 1/(√2 π n d²).'],
      working: [
        { title: 'Number density', text: `$n = \\dfrac{P}{k_BT} = \\dfrac{${P >= 1e4 ? sciTex(P) : nt(P)}}{${sciTex(KB)}\\times${T}} = ${nd.toExponential(3).replace(/e\+?(-?\d+)/, '\\times10^{$1}')}\\ \\text{m}^{-3}$` },
        { title: 'Mean free path', text: `$l = \\dfrac{1}{${ROOT2PI}\\times n\\times(${n(d)}\\times10^{-10})^2} = ${t3(l)}$ m` },
      ],
      explanation: 'The lower the pressure, the longer the free path. In a good vacuum a molecule meets the wall before it meets another molecule.',
      exact: l,
      unit: 'm',
      errors: [
        { value: celsius!, mistake: 'Used the temperature in °C', why: 'P = n k_B T needs the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-gas-law' },
        { value: rest!, mistake: 'Left out the factor √2', why: 'The other molecules move as well, so the collisions come √2 times as often.', misconceptionId: 'root-two-forgotten' },
        { value: gas!, mistake: 'Used R in place of k_B', why: 'P/(RT) counts moles. For molecules in a cubic metre the constant is k_B.', misconceptionId: 'r-and-k-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [P, t, d] = readNumbers(q.prompt);
    // The chamber with exactly one molecule in the tube of cross-section √2·π·d² and length l.
    const T = t! + given(q, 'T (in K)');
    const inTube = (P! * (4.44 * d! * d! * q.exact!)) / (given(q, 'k_B') * T);
    return near(inTube, 1, 1e-9) && agrees(q, q.exact!);
  },
};

export const freedomTemplates = [countFreedom, totalFreedom];
export const equipartitionTemplates = [averageEnergy, gasInternal];
export const capacityTemplates = [heatFromFreedom, gammaFreedom, molarFromHeat, mixTemperature, mixtureCapacity, vibrationHeat];
export const pathTemplates = [freePath, freePathChange, collisionRate, freePathPressure];
