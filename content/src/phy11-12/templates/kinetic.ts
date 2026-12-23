import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, chosen, farFrom, type Gas, GASES, given, handOk, IDEAL, K_NOTE, KB, KB_NOTE, lead, LITRE, mcq, meta, n, NA, near, NO_ADVANCED, nt, numeric, ok, R, R_NOTE, readNumbers, root, sci, sciTex, show, sig3, t3, tidy, ZERO } from './kit';

/**
 * Pressure from the hits of the molecules, temperature as their average kinetic energy, and the rms speed (reprint 12.4).
 * JEE Advanced names none of it. The labs show 250, 280, 300, 400, 450 and 500 K, neon at 360 K and argon at 720 K, so no
 * energy of a molecule is asked at these temperatures, and no speed that they print.
 */

// ---------------------------------------------------------------- kinetic-pressure

const HITS: { m: number; vx: number; vy: number }[] = [];
const hitErrors = (m: number, vx: number, vy: number) => [m * vx, 2 * m * Math.hypot(vx, vy), 0];
for (const m of [2.7, 3.3, 5.3, 6.6, 7.3])
  for (const [vx, vy] of [[400, 300], [300, 400], [480, 360], [360, 480], [240, 320], [520, 390], [390, 520], [450, 240]] as const) if (ok(2 * m * vx, hitErrors(m, vx, vy))) HITS.push({ m, vx, vy });

export const wallMomentum: Template<NumericQuestion> = {
  ...meta('wall-momentum', 'kinetic-pressure', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { m, vx, vy } = rng.pick(HITS);
    const p = 2 * m * vx * 1e-26;
    const [single, whole, zero] = hitErrors(m, vx, vy);
    return numeric({
      prompt: `A gas molecule of mass ${m} × 10⁻²⁶ kg flies against a wall of its vessel. Its velocity has a component of ${vx} m/s at right angles to the wall and one of ${vy} m/s along the wall. The collision is elastic. How much momentum does the molecule give to the wall, in kg m/s?`,
      conventions: ['The wall is smooth and does not move.', sig3],
      hints: ['Which component of the velocity changes in the collision?', 'It changes from +v to −v.'],
      working: [
        { title: 'Change of the molecule', text: `Along the wall nothing changes. At right angles the momentum goes from $mv_x$ to $-mv_x$: a change of $-2mv_x$.` },
        { title: 'Momentum of the wall', text: `$2mv_x = 2\\times${m}\\times10^{-26}\\times${vx} = ${t3(p)}$ kg m/s` },
      ],
      explanation: 'The momentum is conserved: what the molecule loses, the wall gets. Very many such small pushes make the pressure.',
      exact: p,
      unit: 'kg m/s',
      errors: [
        { value: single! * 1e-26, mistake: 'Took mv in place of 2mv', why: 'The molecule does not stop at the wall. It comes back just as fast, so its momentum changes by twice mv.', key: true, misconceptionId: 'single-momentum' },
        { value: whole! * 1e-26, mistake: 'Used the whole speed', why: 'The component along the wall does not change, so it pushes nothing.', misconceptionId: 'component-ignored' },
        { value: zero!, mistake: 'Thought that nothing changes, because the speed is the same', why: 'Momentum has a direction. The direction at right angles to the wall is reversed.', misconceptionId: 'single-momentum' },
      ],
    });
  },
  verify: (q) => {
    const [m, vx, vy] = readNumbers(q.prompt);
    // Momentum vectors before and after; the wall gets the difference.
    const [before, after] = [[m! * vx!, m! * vy!], [-m! * vx!, m! * vy!]];
    return agrees(q, Math.hypot(before[0]! - after[0]!, before[1]! - after[1]!));
  },
};

type RhoCase = { ask: 'P' | 'v'; rho: number; P: number; v: number };
const RHOS: RhoCase[] = [];
for (const rho of [0.45, 0.6, 0.72, 0.9, 1.1, 1.35, 1.5, 1.8, 2.4]) {
  for (const v of [380, 420, 460, 520, 560, 640, 700, 850]) {
    const P = (rho * v * v) / 3;
    if (P > 4e4 && P < 5e5 && ok(P, [3 * P, 1.5 * P, (rho * v) / 3])) RHOS.push({ ask: 'P', rho, P, v });
  }
  for (const P of [0.8e5, 1.2e5, 1.4e5, 1.6e5, 2.5e5]) {
    const x = (3 * P) / rho;
    const v = Math.sqrt(x);
    if (v > 300 && v < 1400 && handOk(v, root(x).value) && farFrom(v, [Math.sqrt(P / rho), x])) RHOS.push({ ask: 'v', rho, P, v });
  }
}

export const pressureDensity: Template<NumericQuestion> = {
  ...meta('pressure-density', 'kinetic-pressure', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const ask = rng.pick(['P', 'v'] as const);
    const { rho, P, v } = rng.pick(RHOS.filter((x) => x.ask === ask));
    const formula = { title: 'Kinetic theory', text: '$P = \\tfrac{1}{3}nm\\,\\overline{v^2} = \\tfrac{1}{3}\\rho\\,v_{rms}^2$, because nm is the mass in a cubic metre' };
    if (ask === 'P')
      return numeric({
        prompt: `A gas has a density of ${rho} kg/m³, and the rms speed of its molecules is ${v} m/s. What is its pressure, in Pa?`,
        conventions: [IDEAL, sig3],
        hints: ['P = ⅓nm × (mean square speed).', 'What is n times m?'],
        working: [formula, { title: 'Answer', text: `$P = \\dfrac{${rho}\\times${v}^2}{3} = \\dfrac{${rho}\\times${v * v}}{3} = ${t3(P)}$ Pa` }],
        explanation: 'Two things that belong to the whole gas, its density and its pressure, tell us how fast its molecules are.',
        exact: P,
        unit: 'Pa',
        errors: [
          { value: 3 * P, mistake: 'Left out the factor ⅓', why: 'The motion is shared equally among three directions. Only one of them leads to this wall.', key: true, misconceptionId: 'third-forgotten' },
          { value: 1.5 * P, mistake: 'Used ½ρv²', why: 'This is the kinetic energy in a cubic metre. The pressure is two thirds of it.', misconceptionId: 'energy-for-pressure' },
          { value: (rho * v) / 3, mistake: 'Did not square the speed', why: 'A faster molecule hits harder and also more often, so the speed counts twice.', misconceptionId: 'speed-not-squared' },
        ],
      });
    const x = (3 * P) / rho;
    const r = root(x);
    return numeric({
      prompt: `A gas has a density of ${rho} kg/m³ and a pressure of ${sci(P)} Pa. What is the rms speed of its molecules, in m/s?`,
      conventions: [IDEAL, ...(r.note ? [r.note] : []), sig3],
      hints: ['P = ⅓ρ × (rms speed)².', 'Find the square of the speed first.'],
      working: [
        formula,
        { title: 'Mean square speed', text: `$\\overline{v^2} = \\dfrac{3P}{\\rho} = \\dfrac{3\\times${sciTex(P)}}{${rho}} = ${t3(x)}\\ \\text{m}^2/\\text{s}^2$` },
        { title: 'Root', text: `$v_{rms} = ${r.tex}$ m/s, that is ${show(v, 3).display} m/s` },
      ],
      explanation: 'Neither the temperature nor the kind of gas is needed.',
      exact: v,
      hand: r.value,
      unit: 'm/s',
      errors: [
        { value: Math.sqrt(P / rho), mistake: 'Left out the factor 3', why: 'P is one third of ρ times the mean square speed, because there are three directions.', key: true, misconceptionId: 'third-forgotten' },
        { value: x, mistake: 'Forgot the root', why: '3P/ρ is the mean of the squares, in m²/s². The rms speed is its root.', misconceptionId: 'speed-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [rho, x] = readNumbers(q.prompt);
    const [P, v] = q.unit === 'Pa' ? [q.exact!, x!] : [x!, q.exact!];
    // Six streams of molecules, one along each direction of the axes, all with this speed: one sixth of ρ flies to the wall.
    const perSecond = (rho! / 6) * v;
    return near(P, perSecond * 2 * v, 1e-9) && agrees(q, q.exact!);
  },
};

const BEAMS: { m: number; v: number; N: number; A: number }[] = [];
const beamErrors = (m: number, v: number, N: number, A: number) => {
  const F = 2 * m * 1e-26 * v * N * 1e22;
  return [F / (A * 1e-4) / 2, F, F / A];
};
for (const m of [3.3, 4.7, 5.3, 6.6, 7.3])
  for (const v of [350, 450, 550, 650, 800])
    for (const N of [1.5, 2, 3, 4.5])
      for (const A of [2, 5, 8]) if (ok((2 * m * v * N * 1e-4) / (A * 1e-4), beamErrors(m, v, N, A))) BEAMS.push({ m, v, N, A });

export const beamPressure: Template<NumericQuestion> = {
  ...meta('beam-pressure', 'kinetic-pressure', 'complex', NO_ADVANCED),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, v, N, A } = rng.pick(BEAMS);
    const F = 2 * m * 1e-26 * v * N * 1e22;
    const P = F / (A * 1e-4);
    const [single, force, cm] = beamErrors(m, v, N, A);
    return numeric({
      prompt: `In a vacuum chamber a beam of molecules hits a metal plate at right angles. Every second ${N} × 10²² molecules arrive, each with a mass of ${m} × 10⁻²⁶ kg and a speed of ${v} m/s. They bounce straight back with the same speed. The beam covers ${A} cm² of the plate. What pressure does it make there, in Pa?`,
      conventions: ['1 cm² = 10⁻⁴ m².', sig3],
      hints: ['How much momentum does one molecule give to the plate?', 'The force is the momentum given in one second.'],
      working: [
        { title: 'One molecule', text: `$2mv = 2\\times${m}\\times10^{-26}\\times${v} = ${t3(2 * m * v * 1e-26)}$ kg m/s` },
        { title: 'Force', text: `$F = ${N}\\times10^{22}\\times2mv = ${nt(F, 4)}$ N` },
        { title: 'Pressure', text: `$P = \\dfrac{F}{A} = \\dfrac{${nt(F, 4)}}{${A}\\times10^{-4}} = ${t3(P)}$ Pa` },
      ],
      explanation: 'In a gas the same happens on every wall, but the molecules come from all directions and with many speeds. This brings in the factor ⅓ and the mean of v².',
      exact: P,
      unit: 'Pa',
      errors: [
        { value: single!, mistake: 'Took mv for each molecule', why: 'The molecules bounce back, so each gives 2mv to the plate.', key: true, misconceptionId: 'single-momentum' },
        { value: force!, mistake: 'Gave the force', why: 'The pressure is the force divided by the area that the beam covers.', misconceptionId: 'force-for-pressure' },
        { value: cm!, mistake: 'Left the area in cm²', why: 'Pascal is newton per square metre: 1 cm² = 10⁻⁴ m².', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [N, m, v, A] = readNumbers(q.prompt);
    // The momentum on its way: in one second a column of length v arrives, and its momentum is reversed.
    const flux = ((N! * m!) / (A! * 1e-4)) * v!;
    return agrees(q, flux - -flux);
  },
};

// ---------------------------------------------------------------- kinetic-temperature

const WARM = [7, 37, 47, 57, 67, 77, 97, 107, 117, 137, 147, 157] as const;
const GAS_NAMES: readonly Gas[] = ['helium', 'neon', 'nitrogen', 'oxygen', 'argon', 'carbon dioxide'];
const ENERGIES = WARM.filter((t) => t !== 7 && ok(1.5 * KB * (t + ZERO), [1.5 * KB * t, 0.5 * KB * (t + ZERO), 1.5 * R * (t + ZERO)]));

export const moleculeEnergy: Template<NumericQuestion> = {
  ...meta('molecule-energy', 'kinetic-temperature', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const t = rng.pick(ENERGIES);
    const gas = rng.pick(GAS_NAMES);
    const T = t + ZERO;
    const E = 1.5 * KB * T;
    return numeric({
      prompt: `A bottle of ${gas} is at ${t} °C. What is the average kinetic energy with which one molecule moves from place to place (its translational kinetic energy), in J?`,
      conventions: [IDEAL, ...(GASES[gas].atoms === 1 ? [`A molecule of ${gas} is a single atom.`] : []), KB_NOTE, K_NOTE, sig3],
      hints: ['It depends on the temperature alone.', 'E = (3/2) k_B T, with T in kelvin.'],
      working: [
        { title: 'Kelvin', text: `$T = ${t} + ${ZERO} = ${T}$ K` },
        { title: 'Energy', text: `$E = \\tfrac{3}{2}k_BT = 1.5\\times${sciTex(KB)}\\times${T} = ${t3(E)}$ J` },
      ],
      explanation: `The pressure, the volume and the mass of a molecule do not appear. Any other ideal gas at ${t} °C has the same value.`,
      exact: E,
      unit: 'J',
      errors: [
        { value: 1.5 * KB * t, mistake: 'Used the temperature in °C', why: 'The energy is proportional to the absolute temperature. It is not zero at 0 °C.', key: true, misconceptionId: 'celsius-for-energy' },
        { value: 0.5 * KB * T, mistake: 'Counted one direction only', why: 'Each of the three directions of motion has ½k_B T on average.', misconceptionId: 'factor-of-kt' },
        { value: 1.5 * R * T, mistake: 'Gave the energy of a whole mole', why: 'With R the result is for N_A molecules. For one molecule the constant is k_B.', misconceptionId: 'mole-for-molecule' },
      ],
    });
  },
  verify: (q) => {
    const [t] = readNumbers(q.prompt);
    // From the gas law: PV = (2/3)·N·E for one mole.
    const PV = R * (t! + given(q, 'T (in K)'));
    return near(q.exact!, (1.5 * PV) / NA, 1e-3) && agrees(q, q.exact!);
  },
};

const HOT_AND_COLD = [[207, 47], [147, 7], [77, 7], [287, 77], [252, 77], [357, 147], [427, 7], [367, 47], [147, 77], [167, 57]] as const;
const ratioText = (x: number) => `${show(x, 3).display} times as large`;
export const energyRatio: Template<McqQuestion> = {
  ...meta('energy-ratio', 'kinetic-temperature', 'medium', NO_ADVANCED),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const [hot, cold] = rng.pick(HOT_AND_COLD);
    const [ta, tb] = rng.bool() ? [hot, cold] : [cold, hot];
    const [a, b] = rng.pick([['neon', 'oxygen'], ['argon', 'nitrogen'], ['helium', 'nitrogen'], ['oxygen', 'argon'], ['nitrogen', 'neon']] as const);
    const [Ta, Tb] = [ta + ZERO, tb + ZERO];
    const x = Ta / Tb;
    return mcq(
      rng,
      {
        prompt: `One vessel holds ${a} at ${ta} °C, another one ${b} at ${tb} °C. Compare the average translational kinetic energy of one molecule in the two gases. In ${a} it is …`,
        conventions: [`Both behave as ideal gases. Molar masses: ${a} ${GASES[a].M} g/mol, ${b} ${GASES[b].M} g/mol.`, K_NOTE, 'Numbers are rounded to 3 significant figures.'],
        hints: ['E = (3/2) k_B T. Which of the given data appear in it?'],
        working: [
          { title: 'Kelvin', text: `${a}: ${Ta} K, ${b}: ${Tb} K` },
          { title: 'Ratio', text: `$\\dfrac{E_1}{E_2} = \\dfrac{T_1}{T_2} = \\dfrac{${Ta}}{${Tb}} = ${t3(x)}$` },
        ],
        explanation: 'The molar masses are not needed. They decide on the speeds, not on the energies.',
        correct: ratioText(x),
        errors: [
          { value: ratioText(ta / tb), mistake: 'Divided the temperatures in °C', why: 'The energy is proportional to the absolute temperature, so the ratio needs kelvin.', key: true, misconceptionId: 'celsius-for-energy' },
          { value: ratioText(GASES[a].M / GASES[b].M), mistake: 'Let the mass of the molecules decide', why: 'At one temperature heavy and light molecules have the same average kinetic energy. The heavy ones are slower.', misconceptionId: 'energy-by-mass' },
          { value: ratioText(Math.sqrt(x)), mistake: 'Took the root of the ratio', why: 'The root belongs to the rms speed. The energy goes with T itself.', misconceptionId: 'root-for-energy' },
          { value: 'just as large, because all molecules have the same energy', mistake: 'Left out that the temperatures differ', why: 'The energies are equal only at equal temperatures.', misconceptionId: 'energy-by-mass' },
        ],
      },
      { correct: x, of: lead },
    );
  },
  verify: (q) => {
    const [ta, tb] = readNumbers(q.prompt);
    // At equal pressures the energy per molecule goes with the volume for one molecule, V/N = k_B T/P.
    const room = (t: number) => (KB * (t + given(q, 'T (in K)'))) / 1e5;
    return near(lead(chosen(q)), room(ta!) / room(tb!), 0.006);
  },
};

const PVS: { P: number; V: number }[] = [];
for (const P of [0.9e5, 1.2e5, 1.6e5, 2.2e5, 2.8e5, 3.5e5])
  for (const V of [3, 6, 8, 14, 18, 25, 45]) if (ok(1.5 * P * V * 1e-3, [P * V * 1e-3, 1.5 * P * V, (P * V * 1e-3) / 1.5])) PVS.push({ P, V });

export const gasEnergy: Template<NumericQuestion> = {
  ...meta('gas-energy', 'kinetic-temperature', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { P, V } = rng.pick(PVS);
    const gas = rng.pick(['neon', 'nitrogen', 'argon', 'oxygen'] as const);
    const PV = P * V * 1e-3;
    return numeric({
      prompt: `A vessel of ${V} litres holds ${gas} at a pressure of ${sci(P)} Pa. What is the translational kinetic energy of all its molecules together, in J?`,
      conventions: [IDEAL, LITRE, sig3],
      hints: ['Write P = ⅓nm × (mean square speed) with the kinetic energy ½m × (mean square speed).', 'PV = (2/3) E.'],
      working: [
        { title: 'Kinetic theory', text: '$PV = \\tfrac{1}{3}Nm\\,\\overline{v^2} = \\tfrac{2}{3}\\,N\\cdot\\tfrac{1}{2}m\\overline{v^2} = \\tfrac{2}{3}E$' },
        { title: 'Answer', text: `$E = \\tfrac{3}{2}PV = 1.5\\times${sciTex(P)}\\times${nt(V / 1000)} = ${t3(1.5 * PV)}$ J` },
      ],
      explanation: 'Neither the temperature nor the number of molecules is needed.',
      exact: 1.5 * PV,
      unit: 'J',
      errors: [
        { value: PV, mistake: 'Took PV for the energy', why: 'PV is two thirds of the translational kinetic energy.', key: true, misconceptionId: 'factor-of-kt' },
        { value: PV / 1.5, mistake: 'Turned the factor upside down', why: 'From PV = (2/3)E it follows that E is larger than PV.', misconceptionId: 'factor-of-kt' },
        { value: 1.5 * P * V, mistake: 'Left the volume in litres', why: 'Pascal times cubic metre gives joule: 1 litre = 10⁻³ m³.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [V, P] = readNumbers(q.prompt);
    // At any temperature: count the molecules and give each of them (3/2)k_B T.
    const T = 350;
    const count = (P! * V! * 1e-3) / (KB * T);
    return agrees(q, count * 1.5 * KB * T);
  },
};

// ---------------------------------------------------------------- rms-speed

const FEW: number[][] = [];
for (let a = 1; a <= 5; a++)
  for (let b = a + 1; b <= 7; b++)
    for (let c = b + 1; c <= 8; c++)
      for (let d = c + 1; d <= 9; d++) {
        const v = [a, b, c, d].map((x) => x * 100);
        const sum = v.reduce((s, x) => s + x * x, 0);
        const mean = v.reduce((s, x) => s + x, 0) / 4;
        const rms = Math.sqrt(sum / 4);
        // The rms speed must stand clear of the average, or the question teaches nothing.
        if (rms > 1.05 * mean && handOk(rms, root(sum / 4).value) && farFrom(rms, [mean, sum / 4, Math.sqrt(sum)])) FEW.push(v);
      }

export const rmsOfFew: Template<NumericQuestion> = {
  ...meta('rms-of-few', 'rms-speed', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const v = rng.shuffle(rng.pick(FEW));
    const sum = v.reduce((s, x) => s + x * x, 0);
    const mean = v.reduce((s, x) => s + x, 0) / 4;
    const r = root(sum / 4);
    const rms = Math.sqrt(sum / 4);
    return numeric({
      prompt: `At one moment four molecules have the speeds ${v[0]}, ${v[1]}, ${v[2]} and ${v[3]} m/s. What is their rms speed, in m/s?`,
      conventions: [...(r.note ? [r.note] : []), sig3],
      hints: ['Read “rms” backwards: square, take the mean, take the root.'],
      working: [
        { title: 'Squares', text: `$${v.map((x) => x / 100).map((x) => x * x).join(' + ')} = ${sum / 1e4}$, in units of $10^4\\ \\text{m}^2/\\text{s}^2$` },
        { title: 'Mean', text: `$\\dfrac{${sum / 1e4}}{4}\\times10^4 = ${nt(sum / 4e4)}\\times10^4\\ \\text{m}^2/\\text{s}^2$` },
        { title: 'Root', text: `$v_{rms} = ${r.tex}$ m/s, that is ${show(rms, 3).display} m/s` },
      ],
      explanation: `The average speed is only ${n(mean)} m/s. Squaring gives the fast molecules more weight.`,
      exact: rms,
      hand: r.value,
      unit: 'm/s',
      errors: [
        { value: mean, mistake: 'Took the average speed', why: 'The rms speed is the root of the mean of the squares. It is larger than the average, unless all speeds are equal.', key: true, misconceptionId: 'average-for-rms' },
        { value: sum / 4, mistake: 'Forgot the root', why: 'This is the mean square speed, in m²/s². The rms speed is its root.', misconceptionId: 'root-forgotten' },
        { value: Math.sqrt(sum), mistake: 'Forgot to divide by the number of molecules', why: 'The root is taken of the mean of the four squares, not of their sum.', misconceptionId: 'average-for-rms' },
      ],
    });
  },
  verify: (q) => {
    const v = readNumbers(q.prompt);
    // Four molecules with this one speed have the same kinetic energy as these four: bisection.
    const energy = v.reduce((s, x) => s + x * x, 0);
    let [lo, hi] = [0, 2000];
    for (let k = 0; k < 60; k++) {
      const u = (lo + hi) / 2;
      if (v.length * u * u < energy) lo = u;
      else hi = u;
    }
    return v.length === 4 && agrees(q, lo);
  },
};

const HEAVIER: { k: number; v: number }[] = [];
for (const k of [4, 9, 16, 2.25, 6.25, 1.44, 2.56])
  for (const v of [420, 480, 540, 600, 720, 900, 960, 1200]) {
    const x = v / Math.sqrt(k);
    if (tidy(x, 1) && ok(x, [v / k, v * Math.sqrt(k), v])) HEAVIER.push({ k, v });
  }

export const rmsHeavier: Template<NumericQuestion> = {
  ...meta('rms-heavier', 'rms-speed', 'easy', NO_ADVANCED),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { k, v } = rng.pick(HEAVIER);
    const s = Number(Math.sqrt(k).toFixed(6));
    return numeric({
      prompt: `Two gases A and B have the same temperature. A molecule of gas A is ${k} times as heavy as a molecule of gas B. The rms speed in gas B is ${v} m/s. What is the rms speed in gas A, in m/s?`,
      conventions: ['Both behave as ideal gases.', ...(Number.isInteger(k) ? [] : [`√${k} = ${s}.`]), sig3],
      hints: ['At the same temperature the average ½mv² is the same.', 'v_rms goes with 1/√m.'],
      working: [
        { title: 'Equal energies', text: '$\\tfrac{1}{2}m_Av_A^2 = \\tfrac{1}{2}m_Bv_B^2$, so $v_A = v_B\\sqrt{\\dfrac{m_B}{m_A}}$' },
        { title: 'Answer', text: `$v_A = \\dfrac{${v}}{\\sqrt{${k}}} = \\dfrac{${v}}{${s}} = ${t3(v / s)}$ m/s` },
      ],
      explanation: 'The heavier molecules are slower, but not as much slower as they are heavier.',
      exact: v / s,
      unit: 'm/s',
      errors: [
        { value: v / k, mistake: 'Divided by the ratio of the masses itself', why: 'The energies are equal, and they contain the square of the speed. So the root of the ratio counts.', key: true, misconceptionId: 'root-forgotten' },
        { value: v * s, mistake: 'Made the heavier molecules faster', why: 'With the same kinetic energy the heavier molecule must be the slower one.', misconceptionId: 'mass-ratio-inverted' },
        { value: v, mistake: 'Took the speeds as equal', why: 'At the same temperature the average kinetic energies are equal, not the speeds.', misconceptionId: 'same-speed-at-same-t' },
      ],
    });
  },
  verify: (q) => {
    const [k, v] = readNumbers(q.prompt);
    return near(k! * q.exact! ** 2, v! ** 2, 1e-9) && agrees(q, q.exact!);
  },
};

const SPEEDS: { gas: Gas; t: number }[] = [];
for (const gas of ['hydrogen', 'helium', 'methane', 'neon', 'nitrogen', 'oxygen', 'argon', 'carbon dioxide'] as const)
  for (const t of WARM) {
    const x = (3 * R * (t + ZERO) * 1000) / GASES[gas].M;
    const v = Math.sqrt(x);
    if (handOk(v, root(x).value) && farFrom(v, [v * Math.sqrt(t / (t + ZERO)), v / Math.sqrt(1000), v / Math.sqrt(3), x])) SPEEDS.push({ gas, t });
  }

export const rmsValue: Template<NumericQuestion> = {
  ...meta('rms-value', 'rms-speed', 'medium', NO_ADVANCED),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { gas, t } = rng.pick(SPEEDS);
    const { M } = GASES[gas];
    const T = t + ZERO;
    const x = (3 * R * T * 1000) / M;
    const v = Math.sqrt(x);
    const r = root(x);
    return numeric({
      prompt: `What is the rms speed of the molecules of ${gas} at ${t} °C, in m/s?`,
      conventions: [IDEAL, `Molar mass of ${gas}: ${M} g/mol.`, R_NOTE, K_NOTE, ...(r.note ? [r.note] : []), sig3],
      hints: ['v_rms = √(3RT/M).', 'M must be in kg/mol.'],
      working: [
        { title: 'SI units', text: `$T = ${T}$ K, $\\ M = ${nt(M / 1000)}$ kg/mol` },
        { title: 'Mean square speed', text: `$\\dfrac{3RT}{M} = \\dfrac{3\\times${R}\\times${T}}{${nt(M / 1000)}} = ${t3(x)}\\ \\text{m}^2/\\text{s}^2$` },
        { title: 'Root', text: `$v_{rms} = ${r.tex}$ m/s, that is ${show(v, 3).display} m/s` },
      ],
      explanation: 'Molecules at room temperature are about as fast as sound or faster. Collisions keep them from getting far.',
      exact: v,
      hand: r.value,
      unit: 'm/s',
      errors: [
        { value: v * Math.sqrt(t / T), mistake: 'Used the temperature in °C', why: 'The mean square speed is proportional to the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-speed' },
        { value: v / Math.sqrt(1000), mistake: 'Left the molar mass in grams', why: 'R is in joules, so the molar mass must be in kg/mol.', misconceptionId: 'grams-in-speed' },
        { value: v / Math.sqrt(3), mistake: 'Left out the factor 3', why: 'The average of ½mv² is (3/2)k_B T, with one part for each of the three directions.', misconceptionId: 'three-lost' },
        { value: x, mistake: 'Forgot the root', why: '3RT/M is the mean square speed. The rms speed is its root.', misconceptionId: 'root-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [t] = readNumbers(q.prompt);
    // Speed from the pressure and the density of the gas at 100 kPa: P = ⅓ρv².
    const rho = (1e5 * given(q, 'Molar mass')) / 1000 / (given(q, 'R =') * (t! + given(q, 'T (in K)')));
    return near((rho * q.exact! ** 2) / 3, 1e5, 1e-9) && agrees(q, q.exact!);
  },
};

const FASTER: { t: number; k: number }[] = [];
for (const t of [7, 17, 27, 37, 47, 57, 77, 97])
  for (const k of [1.1, 1.2, 1.3, 1.5, 2, 0.9]) {
    const T = t + ZERO;
    const x = k * k * T - ZERO;
    if (tidy(x, 1) && ok(x, [k * T - ZERO, k * k * t, k * k * T])) FASTER.push({ t, k });
  }

export const rmsTemperature: Template<NumericQuestion> = {
  ...meta('rms-temperature', 'rms-speed', 'medium', NO_ADVANCED),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { t, k } = rng.pick(FASTER);
    const T = t + ZERO;
    const T2 = k * k * T;
    return numeric({
      prompt: `A gas is at ${t} °C. At what temperature, in °C, is the rms speed of its molecules ${k} times as large as now?`,
      conventions: [IDEAL, K_NOTE, sig3],
      hints: ['v_rms goes with √T.', 'By what factor must T change?'],
      working: [
        { title: 'Kelvin', text: `$T_1 = ${T}$ K` },
        { title: 'Square', text: `$\\dfrac{T_2}{T_1} = \\left(\\dfrac{v_2}{v_1}\\right)^2 = ${k}^2 = ${nt(k * k)}$, so $T_2 = ${nt(T2)}$ K` },
        { title: 'Answer', text: `$t_2 = ${nt(T2)} - ${ZERO} = ${nt(T2 - ZERO)}\\ ^\\circ\\text{C}$${Number(t3(T2 - ZERO)) === Number(nt(T2 - ZERO)) ? '' : `, to 3 figures ${t3(T2 - ZERO)} °C`}` },
      ],
      explanation: 'Which gas it is does not matter, because only the ratio is asked.',
      exact: T2 - ZERO,
      unit: '°C',
      errors: [
        { value: k * T - ZERO, mistake: 'Changed T by the same factor as the speed', why: 'T goes with the square of the speed, so the factor must be squared.', key: true, misconceptionId: 'speed-goes-with-t' },
        { value: k * k * t, mistake: 'Multiplied the temperature in °C', why: 'The square of the speed is proportional to the absolute temperature. Change to kelvin first.', misconceptionId: 'celsius-in-speed' },
        { value: T2, mistake: 'Gave the answer in kelvin', why: 'The question asks for °C, so subtract 273 at the end.', misconceptionId: 'celsius-in-speed' },
      ],
    });
  },
  verify: (q) => {
    const [t, k] = readNumbers(q.prompt);
    const zero = given(q, 'T (in K)');
    const speed = (celsius: number) => Math.sqrt(celsius + zero);
    return near(speed(q.exact!) / speed(t!), k!, 1e-9) && agrees(q, q.exact!);
  },
};

const EQUAL_SPEEDS: { a: Gas; b: Gas; t: number }[] = [];
const equalErrors = (T: number, x: number) => [T / x - ZERO, (T - ZERO) * x, T * x];
for (const [a, b] of [['hydrogen', 'helium'], ['helium', 'methane'], ['methane', 'neon'], ['neon', 'nitrogen'], ['methane', 'oxygen'], ['nitrogen', 'oxygen'], ['oxygen', 'argon'], ['argon', 'carbon dioxide'], ['oxygen', 'nitrogen'], ['oxygen', 'methane'], ['neon', 'methane']] as const)
  for (const t of [-53, -33, 7, 27, 47, 77]) {
    const x = GASES[b].M / GASES[a].M;
    const T = t + ZERO;
    if (T * x > 120 && T * x < 1000 && Math.abs(T * x - ZERO) > 8 && ok(T * x - ZERO, equalErrors(T, x))) EQUAL_SPEEDS.push({ a, b, t });
  }

export const equalSpeeds: Template<NumericQuestion> = {
  ...meta('equal-speeds', 'rms-speed', 'complex', NO_ADVANCED),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { a, b, t } = rng.pick(EQUAL_SPEEDS);
    const [Ma, Mb] = [GASES[a].M, GASES[b].M];
    const T = t + ZERO;
    const T2 = (T * Mb) / Ma;
    const [inverted, celsius, kelvin] = equalErrors(T, Mb / Ma);
    return numeric({
      prompt: `A bottle of ${a} is at ${n(t)} °C. At what temperature, in °C, do the molecules of ${b} have the same rms speed as the ones of ${a} in this bottle?`,
      conventions: [`Both behave as ideal gases. Molar masses: ${a} ${Ma} g/mol, ${b} ${Mb} g/mol.`, K_NOTE, sig3],
      hints: ['v_rms = √(3RT/M). What must be the same for both gases?', 'T/M is the same.'],
      working: [
        { title: 'Equal speeds', text: '$\\sqrt{\\dfrac{3RT_1}{M_1}} = \\sqrt{\\dfrac{3RT_2}{M_2}}$, so $\\dfrac{T_1}{M_1} = \\dfrac{T_2}{M_2}$' },
        { title: 'Kelvin', text: `$T_2 = ${T}\\times\\dfrac{${Mb}}{${Ma}} = ${nt(T2, 1)}$ K` },
        { title: 'Answer', text: `$t_2 = ${nt(T2, 1)} - ${ZERO} = ${t3(T2 - ZERO)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: `At equal speeds the ${Mb > Ma ? 'heavier' : 'lighter'} molecules of ${b} have the ${Mb > Ma ? 'larger' : 'smaller'} kinetic energy, so this gas has the ${Mb > Ma ? 'higher' : 'lower'} temperature.`,
      exact: T2 - ZERO,
      unit: '°C',
      errors: [
        { value: inverted!, mistake: 'Turned the ratio of the molar masses upside down', why: 'For the same speed a heavier molecule needs more energy, so a higher temperature.', key: true, misconceptionId: 'mass-ratio-inverted' },
        { value: celsius!, mistake: 'Multiplied the temperature in °C', why: 'T/M is equal for absolute temperatures only. Change to kelvin first.', misconceptionId: 'celsius-in-speed' },
        { value: kelvin!, mistake: 'Gave the answer in kelvin', why: 'The question asks for °C, so subtract 273 at the end.', misconceptionId: 'celsius-in-speed' },
      ],
    });
  },
  verify: (q) => {
    const [t] = readNumbers(q.prompt);
    const [Ma, Mb] = readNumbers(q.conventions[0]!);
    const zero = given(q, 'T (in K)');
    const v = (celsius: number, M: number) => Math.sqrt((3 * R * (celsius + zero) * 1000) / M);
    return near(v(t!, Ma!), v(q.exact!, Mb!), 1e-9) && agrees(q, q.exact!);
  },
};

export const pressureTemplates = [wallMomentum, pressureDensity, beamPressure];
export const temperatureTemplates = [moleculeEnergy, energyRatio, gasEnergy];
export const speedTemplates = [rmsOfFew, rmsHeavier, rmsValue, rmsTemperature, equalSpeeds];
