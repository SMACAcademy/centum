import type { GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, CALCULATOR_NOTE, chosen, ENTRANCE, farFrom, g, g_NOTE, gOf, handOk, lead, LIGHT, LINEAR, mcq, meta, METALS, n, near, nt, numeric, PI_HAND, PI_NOTE, readNumbers, sci, sciTex, sig3, SQ_MM, stretch, t3, tidy, yNote, type Metal } from './kit';

/**
 * Young's modulus and the shear modulus (reprint 8.5.1 and 8.5.2). Every modulus is printed in the question. The shear
 * numerical and the two forms that only the entrance papers set (a wire that hangs by itself, a load in a lift) carry no
 * cbse11. No table holds a case, or the ratio of a case, that a lesson, a check, a card or a hand-written question works:
 * a wire of diameter 3 mm and length 3.5 m, length and diameter changed by the same factor, the labs' steel wire of 1 mm, a
 * stress of 10 MPa in two
 * wires joined end to end, a graph with a slope of 200 GPa, aluminium at 20 or 35 MPa (lesson, lab), steel at 70 MPa,
 * equal wires of steel and copper side by side (tensions 20 : 11, also the ratio of the lab), a hanging steel wire of 60 or 600 m, a
 * lift at 3 m/s², a block 30 cm by 20 cm by 12 cm or a shearing strain of 0.015, the hoist of the case study (500 kg,
 * 0.7 cm², 20 m).
 */

const DENSITY = { steel: 7800, copper: 8900, aluminium: 2700 } as const;

// ---------------------------------------------------------------- youngs-modulus

const GRAPHS: { x: number; y: number }[] = [];
for (const x of [0.5, 1.5, 2, 2.5, 3])
  for (const y of [50, 100, 150, 200, 250]) if (y / x >= 40 && y / x < 200) GRAPHS.push({ x, y });

export const graphModulus: Template<NumericQuestion> = {
  ...meta('graph-modulus', 'youngs-modulus', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { x, y } = rng.pick(GRAPHS);
    const Y = (y / x) * 1e9;
    return numeric({
      prompt: 'The graph shows stress against strain for a metal wire that is stretched up to its proportional limit. What is the Young’s modulus of the metal, in Pa?',
      conventions: ['Read the end point of the line from the grid. The strain axis is marked in units of 10⁻³, the stress axis in MPa (1 MPa = 10⁶ Pa).', sig3],
      hints: ['Young’s modulus = stress/strain, the slope of the line.', 'Use both powers of ten that are written on the axes.'],
      working: [
        { title: 'Read the graph', text: `The line ends at a strain of $${x}\\times10^{-3}$ and a stress of $${y}\\times10^6$ Pa.` },
        { title: 'Slope', text: `$Y = \\dfrac{${y}\\times10^6}{${x}\\times10^{-3}} = ${t3(Y)}$ Pa` },
      ],
      explanation: 'Any other point of the straight line gives the same ratio.',
      exact: Y,
      unit: 'Pa',
      errors: [
        { value: (x * 1e-3) / (y * 1e6), mistake: 'Divided strain by stress', why: 'The modulus is stress/strain, here the slope of the line.', key: true, misconceptionId: 'slope-inverted' },
        { value: (y * 1e6) / x, mistake: 'Left out the 10⁻³ of the strain axis', why: `The strain at the end is ${x} × 10⁻³, not ${x}.`, misconceptionId: 'axis-factor' },
        { value: y * 1e6, mistake: 'Gave the greatest stress', why: 'The stress must be divided by the strain that goes with it.', misconceptionId: 'stress-as-modulus' },
      ],
      figure: {
        type: 'graph',
        xLabel: 'strain',
        yLabel: 'stress',
        xUnit: '× 10⁻³',
        yUnit: 'MPa',
        x: [0, 3.5],
        y: [0, 300],
        gridStep: [0.5, 50],
        series: [{ label: 'wire', points: [[0, 0], [x, y]], style: 'solid' }],
        ariaSummary: `Stress against strain for a wire: a straight line from the origin to a strain of ${x} times ten to the minus three and a stress of ${y} MPa.`,
      },
    });
  },
  verify: (q) => {
    const [, end] = (q.figure as GraphFigure).series[0]!.points;
    // Work back: the modulus times half the end strain must give half the end stress.
    return near(((q.exact ?? NaN) * end![0] * 1e-3) / 2, (end![1] * 1e6) / 2, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const WIRES: { metal: Metal; k: number; d: number; L: number }[] = [];
const extensionOf = (metal: Metal, k: number, d: number, L: number) => ((k / (d / 2) ** 2) * L) / METALS[metal].Y; // mm, as stress in MPa × L in m / Y in GPa
for (const metal of ['steel', 'copper', 'brass', 'aluminium'] as const)
  for (const k of [10, 11, 15, 20, 22, 25, 30, 33, 35, 40, 44, 55, 60, 70, 88, 90, 120])
    for (const d of [1, 2, 4])
      for (const L of [1.5, 2, 2.5, 3, 4, 5]) {
        const [s, e] = [k / (d / 2) ** 2, extensionOf(metal, k, d, L)];
        if (s >= 10 && s <= METALS[metal].max && !(metal === 'aluminium' && (s === 20 || s === 35)) && !(metal === 'steel' && (s === 70 || d === 1)) && tidy(e, 3) && handOk(e)) WIRES.push({ metal, k, d, L });
      }

export const extension: Template<NumericQuestion> = {
  ...meta('extension', 'youngs-modulus', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const metal = rng.pick(['steel', 'copper', 'brass', 'aluminium'] as const);
    const { k, d, L } = rng.pick(WIRES.filter((w) => w.metal === metal));
    const F = PI_HAND * k;
    const r = d / 2;
    const e = extensionOf(metal, k, d, L);
    return numeric({
      prompt: `${metal === 'aluminium' ? 'An' : 'A'} ${metal} wire ${L} m long has a diameter of ${d} mm. It is fixed at its upper end, and a load of weight ${nt(F, 2)} N hangs from its lower end. By how many millimetres does the wire stretch?`,
      conventions: [yNote(metal), PI_NOTE, LIGHT, LINEAR, sig3],
      hints: ['ΔL = FL/(AY), with A = πr².', 'The radius is half the diameter.'],
      working: [
        { title: 'Area', text: `$A = \\pi r^2 = ${PI_HAND}\\times(${nt(r)}\\times10^{-3})^2 = ${nt(PI_HAND * r * r, 4)}\\times10^{-6}\\ \\text{m}^2$` },
        { title: 'Formula', text: `$\\Delta L = \\dfrac{FL}{AY} = \\dfrac{${nt(F, 2)}\\times${L}}{${nt(PI_HAND * r * r, 4)}\\times10^{-6}\\times${sciTex(METALS[metal].Y * 1e9)}}$` },
        { title: 'Answer', text: `$${t3(e / 1000)}$ m $= ${t3(e)}$ mm` },
      ],
      explanation: `The stress is ${nt(k / (r * r))} MPa, below the stress at which the metal yields.`,
      exact: e,
      unit: 'mm',
      errors: [
        { value: e / 4, mistake: 'Used the diameter as the radius', why: 'This makes the area 4 times too large and the extension 4 times too small.', key: true, misconceptionId: 'diameter-as-radius' },
        { value: 2 * e, mistake: 'Took the tension as twice the load', why: 'The support pulls up with F and the load pulls down with F; the tension at a section is F.', misconceptionId: 'tension-doubled' },
        { value: e / L, mistake: 'Left out the length of the wire', why: 'Stress/Y is the extension of one metre; multiply it by the length.', misconceptionId: 'length-left-out' },
      ],
    });
  },
  verify: (q) => {
    const [L, d, F] = readNumbers(q.prompt);
    const Y = readNumbers(q.conventions[0]!)[0]!;
    return near(stretch(Y, PI_HAND * (d! / 2000) ** 2, L!, F!).e * 1000, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const TESTS: { m: number; A: number; L: number; e: number }[] = [];
/** Ranges of Young's modulus (10⁹ Pa) of real metals: aluminium, brass, copper, steel. */
const REAL_Y = [[68, 72], [88, 100], [105, 115], [190, 210]] as const;
for (const m of [5, 8, 10, 15, 20, 25, 30])
  for (const A of [0.5, 0.7, 0.8, 1.4, 1.5, 2, 2.8])
    for (const L of [1.5, 2, 2.5, 3, 4])
      for (const e of [0.14, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 1, 1.2, 1.4]) {
        const Y = (m * g * L) / (A * e);
        if ((m * g) / A <= 150 && tidy(Y, 1) && REAL_Y.some(([lo, hi]) => Y >= lo && Y <= hi) && handOk(Y)) TESTS.push({ m, A, L, e });
      }

export const youngFromLoad: Template<NumericQuestion> = {
  ...meta('young-from-load', 'youngs-modulus', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, A, L, e } = rng.pick(TESTS);
    const Y = ((m * g * L) / (A * e)) * 1e9;
    return numeric({
      prompt: `In a laboratory a ${m} kg mass is hung from a wire ${L} m long with an area of cross-section of ${A} mm². The wire becomes ${e} mm longer. What is the Young’s modulus of its material, in Pa?`,
      conventions: [g_NOTE, LIGHT, LINEAR, SQ_MM, sig3],
      hints: ['Y = stress/strain = FL/(AΔL).', 'F is the weight of the mass. Change mm and mm² to SI units.'],
      working: [
        { title: 'Force', text: `$F = mg = ${m}\\times${g} = ${nt(m * g, 1)}$ N` },
        { title: 'Formula', text: `$Y = \\dfrac{FL}{A\\,\\Delta L} = \\dfrac{${nt(m * g, 1)}\\times${L}}{${A}\\times10^{-6}\\times${e}\\times10^{-3}}$` },
        { title: 'Answer', text: `$Y = ${t3(Y)}$ Pa` },
      ],
      explanation: 'Young’s moduli of metals are of the order of 10¹¹ Pa: a quick check of the powers of ten.',
      exact: Y,
      unit: 'Pa',
      errors: [
        { value: Y / g, mistake: 'Used the mass as the force', why: 'The force is the weight mg.', key: true, misconceptionId: 'mass-for-weight' },
        { value: Y / 1000, mistake: 'Left the extension in millimetres', why: 'Change the extension to metres: 1 mm = 10⁻³ m.', misconceptionId: 'units-not-matched' },
        { value: (m * g * e * 1e-3) / (A * 1e-6 * L), mistake: 'Turned the strain upside down', why: 'Strain is ΔL/L, so Y = (F/A) × (L/ΔL).', misconceptionId: 'strain-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [m, L, A, e] = readNumbers(q.prompt);
    // A wire with this modulus, pulled up slowly to the weight, must stretch by the measured amount.
    return near(stretch(q.exact ?? NaN, A! * 1e-6, L!, m! * gOf(q)).e * 1000, e!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const PAIRS: { a: number; b: number }[] = [];
for (const a of [1.5, 2, 2.5, 3, 4, 5, 6, 8])
  for (const b of [0.5, 1.5, 2, 2.5, 3, 4]) {
    const f = a / (b * b);
    if (a !== b && tidy(f, 4) && Math.abs(f - 1) > 0.01 && apart([f, a / b, a * b * b, 1 / (b * b)])) PAIRS.push({ a, b });
  }
const timesE = (x: number) => `${n(x, 4)}x`;

export const wireRatio: Template<McqQuestion> = {
  ...meta('wire-ratio', 'youngs-modulus', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, b } = rng.pick(PAIRS);
    const f = a / (b * b);
    return mcq(
      rng,
      {
        prompt: `Two wires P and Q of the same metal hold equal loads. P is ${a} times as long as Q, and its diameter is ${b} times that of Q. The load stretches Q by a length x. By how much does it stretch P?`,
        conventions: [LINEAR, 'Ignore the weight of the wires.'],
        hints: ['ΔL = FL/(AY). F and Y are the same for both wires.', 'The area goes as the square of the diameter.'],
        working: [
          { title: 'Ratio', text: `$\\dfrac{\\Delta L_P}{\\Delta L_Q} = \\dfrac{L_P/L_Q}{(d_P/d_Q)^2} = \\dfrac{${a}}{${b}^2}$` },
          { title: 'Answer', text: `$\\Delta L_P = ${nt(f, 4)}x$` },
        ],
        explanation: 'The length counts once and the diameter squared.',
        correct: timesE(f),
        errors: [
          { value: timesE(a / b), mistake: 'Did not square the ratio of the diameters', why: 'A = πd²/4, so the area changes as the square of the diameter.', key: true, misconceptionId: 'area-not-squared' },
          { value: timesE(a * b * b), mistake: 'Multiplied by the area instead of dividing', why: 'A thicker wire stretches less under the same load.', misconceptionId: 'area-direct' },
          { value: timesE(1 / (b * b)), mistake: 'Forgot the difference in length', why: 'For the same strain, the longer wire has the larger extension.', misconceptionId: 'length-left-out' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    return near(stretch(1e11, 1e-6 * b! * b!, a!, 50).e / stretch(1e11, 1e-6, 1, 50).e, lead(chosen(q)), 1e-3);
  },
};

const JOINED: { metal: 'copper' | 'brass' | 'aluminium'; L1: number; L2: number; A: number; F: number }[] = [];
const joinedErrors = (metal: Metal, L1: number, L2: number, s: number) => {
  const [e1, e2] = [(s * L1) / 200, (s * L2) / METALS[metal].Y];
  return [(e1 + e2) / 2, e2, (s * (L1 + L2)) / ((200 + METALS[metal].Y) / 2)];
};
for (const [metal, lengths] of [['copper', [0.55, 1.1, 1.65, 3.3]], ['brass', [0.9, 1.8, 2.7]], ['aluminium', [0.7, 1.4, 2.1]]] as const)
  for (const L1 of [1, 1.5, 2, 3])
    for (const L2 of lengths)
      for (const A of [1, 2, 2.5, 4])
        for (const F of [40, 50, 80, 100, 120, 150, 200]) {
          const s = F / A;
          const e = (s * L1) / 200 + (s * L2) / METALS[metal].Y;
          if (s >= 20 && s <= 60 && tidy(s, 0) && tidy(e, 3) && handOk(e) && farFrom(e, joinedErrors(metal, L1, L2, s))) JOINED.push({ metal, L1, L2, A, F });
        }

export const endToEnd: Template<NumericQuestion> = {
  ...meta('end-to-end', 'youngs-modulus', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const metal = rng.pick(['copper', 'brass', 'aluminium'] as const);
    const { L1, L2, A, F } = rng.pick(JOINED.filter((j) => j.metal === metal));
    const s = F / A;
    const [e1, e2] = [(s * L1) / 200, (s * L2) / METALS[metal].Y];
    const [half, one, mean] = joinedErrors(metal, L1, L2, s);
    return numeric({
      prompt: `A steel wire ${L1} m long and ${metal === 'aluminium' ? 'an' : 'a'} ${metal} wire ${L2} m long, each with an area of cross-section of ${A} mm², are joined end to end. The joined wire hangs from a hook and holds a load of weight ${F} N at its lower end. What is its total extension, in mm?`,
      conventions: [yNote('steel'), yNote(metal), 'Ignore the weight of the wires.', LINEAR, SQ_MM, sig3],
      hints: ['How large is the tension in each of the two wires?', 'Find the two extensions separately with ΔL = FL/(AY), then add them.'],
      working: [
        { title: 'Same tension', text: `Both wires pull with ${F} N, so both have the stress $\\dfrac{${F}}{${A}\\times10^{-6}} = ${sciTex(s * 1e6)}$ Pa.` },
        { title: 'Steel', text: `$\\Delta L_1 = \\dfrac{${sciTex(s * 1e6)}\\times${L1}}{${sciTex(2e11)}} = ${t3(e1)}$ mm` },
        { title: METALS[metal].name.replace(/^./, (c) => c.toUpperCase()), text: `$\\Delta L_2 = \\dfrac{${sciTex(s * 1e6)}\\times${L2}}{${sciTex(METALS[metal].Y * 1e9)}} = ${t3(e2)}$ mm` },
        { title: 'Answer', text: `$${t3(e1)} + ${t3(e2)} = ${t3(e1 + e2)}$ mm` },
      ],
      explanation: 'Joined end to end, each wire holds the whole load; the extensions add.',
      exact: e1 + e2,
      unit: 'mm',
      errors: [
        { value: half!, mistake: 'Gave each wire half of the load', why: 'The wires are one below the other: the lower one pulls the upper one with the full load.', key: true, misconceptionId: 'load-split-in-series' },
        { value: one!, mistake: `Counted only the ${metal} wire`, why: 'The steel wire stretches too; add both extensions.', misconceptionId: 'one-wire-only' },
        { value: mean!, mistake: 'Used the average of the two moduli', why: 'Each wire stretches by its own rule; the softer one stretches more for each metre.', misconceptionId: 'modulus-averaged' },
      ],
    });
  },
  verify: (q) => {
    const [L1, L2, A, F] = readNumbers(q.prompt);
    const [Y1, Y2] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    return near((stretch(Y1, A! * 1e-6, L1!, F!).e + stretch(Y2, A! * 1e-6, L2!, F!).e) * 1000, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const SHARES: { metal: 'copper' | 'brass' | 'aluminium'; A1: number; A2: number; W: number }[] = [];
const shareErrors = (W: number, A1: number, A2: number, T: number) => [W / 2, (W * A1) / (A1 + A2), W - T];
for (const metal of ['copper', 'brass', 'aluminium'] as const)
  for (const A1 of [1, 1.5, 2, 3, 4])
    for (const A2 of [1, 1.5, 2, 2.5, 3, 4, 5])
      for (const W of [80, 110, 120, 130, 150, 160, 190, 200, 210, 240, 260, 290, 310, 330, 340, 380]) {
        const [k1, k2] = [200 * A1, METALS[metal].Y * A2];
        const T = (W * k1) / (k1 + k2);
        const taught = [5 / 3, 20 / 11].some((r) => near(k1 / k2, r, 1e-9) || near(k2 / k1, r, 1e-9));
        if (A1 === A2 || taught || !tidy(T, 1) || T / A1 > 200 || (W - T) / A2 > METALS[metal].max) continue;
        const wrong = shareErrors(W, A1, A2, T);
        if (handOk(T) && farFrom(T, wrong) && apart([T, ...wrong])) SHARES.push({ metal, A1, A2, W });
      }

export const sharedLoad: Template<NumericQuestion> = {
  ...meta('shared-load', 'youngs-modulus', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { metal, A1, A2, W } = rng.pick(SHARES);
    const [k1, k2] = [200 * A1, METALS[metal].Y * A2];
    const T = (W * k1) / (k1 + k2);
    const [half, byArea, other] = shareErrors(W, A1, A2, T);
    return numeric({
      prompt: `A light, stiff bar hangs from two vertical wires of the same unloaded length. One is of steel with an area of cross-section of ${A1} mm², the other of ${metal} with ${A2} mm². A load of weight ${W} N is hung from the bar at the point that keeps the bar level. What is the tension in the steel wire, in N?`,
      conventions: [yNote('steel'), yNote(metal), 'Ignore the weights of the wires and the bar.', LINEAR, sig3],
      hints: ['The bar stays level. What does this say about the two extensions?', 'With equal lengths and equal extensions, the tension goes as Y × A.'],
      working: [
        { title: 'Equal extensions', text: `$\\dfrac{T_1L}{A_1Y_1} = \\dfrac{T_2L}{A_2Y_2}$, so $\\dfrac{T_1}{T_2} = \\dfrac{Y_1A_1}{Y_2A_2} = \\dfrac{${sciTex(2e11)}\\times${A1}}{${sciTex(METALS[metal].Y * 1e9)}\\times${A2}}$` },
        { title: 'Share the load', text: `$T_1 + T_2 = ${W}$ N, so $T_1 = \\dfrac{Y_1A_1}{Y_1A_1 + Y_2A_2}\\times${W} = \\dfrac{${nt(k1)}}{${nt(k1 + k2)}}\\times${W}$` },
        { title: 'Answer', text: `$T_1 = ${t3(T)}$ N` },
      ],
      explanation: 'The stiffer and thicker a wire is, the larger the share of the load that it takes.',
      exact: T,
      unit: 'N',
      errors: [
        { value: half!, mistake: 'Shared the load equally', why: 'The extensions are equal, not the tensions. A stiffer or thicker wire needs a larger pull for the same extension.', key: true, misconceptionId: 'load-shared-equally' },
        { value: byArea!, mistake: 'Shared the load by the areas alone', why: 'That would give equal stresses. For equal strains the stress goes as Y.', misconceptionId: 'shared-by-area' },
        { value: other!, mistake: `Gave the tension in the ${metal} wire`, why: 'Put the product YA of the steel wire in the numerator.', misconceptionId: 'other-wire' },
      ],
    });
  },
  verify: (q) => {
    const [A1, A2, W] = readNumbers(q.prompt);
    const [Y1, Y2] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    // Find by halving the tension for which both wires (1 m long) stretch by the same amount.
    let [lo, hi] = [0, W!];
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      if (stretch(Y1, A1! * 1e-6, 1, mid, 20).e < stretch(Y2, A2! * 1e-6, 1, W! - mid, 20).e) lo = mid;
      else hi = mid;
    }
    return near((lo + hi) / 2, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const HANGING: { metal: keyof typeof DENSITY; L: number }[] = [];
const ownExtension = (metal: keyof typeof DENSITY, L: number) => ((DENSITY[metal] * g * L * L) / (2 * METALS[metal].Y * 1e9)) * 1000;
for (const metal of ['steel', 'copper', 'aluminium'] as const)
  for (const L of [100, 150, 200, 250, 300, 400, 500, 600, 800]) if (!(metal === 'steel' && L === 600) && handOk(ownExtension(metal, L))) HANGING.push({ metal, L });

export const ownWeight: Template<NumericQuestion> = {
  ...meta('own-weight', 'youngs-modulus', 'medium', ENTRANCE),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { metal, L } = rng.pick(HANGING);
    const [rho, Y] = [DENSITY[metal], METALS[metal].Y * 1e9];
    const e = ownExtension(metal, L);
    return numeric({
      prompt: `${metal === 'aluminium' ? 'An' : 'A'} uniform ${metal} wire ${L} m long hangs freely down a mine shaft from its upper end, with no load at its lower end. By how many millimetres does its own weight stretch it?`,
      conventions: [`Density of ${metal} = ${rho} kg/m³.`, yNote(metal), g_NOTE, LINEAR, CALCULATOR_NOTE, sig3],
      hints: ['At a height x above the lower end, only the piece below pulls: the stress there is ρgx.', 'The average stress along the wire is half of the stress at the top.'],
      working: [
        { title: 'Average stress', text: '$\\tfrac{1}{2}\\rho gL$: the stress grows evenly from 0 at the lower end to ρgL at the top.' },
        { title: 'Extension', text: `$\\Delta L = \\dfrac{\\tfrac{1}{2}\\rho gL}{Y}\\times L = \\dfrac{\\rho gL^2}{2Y} = \\dfrac{${rho}\\times${g}\\times${L}^2}{2\\times${sciTex(Y)}}$` },
        { title: 'Answer', text: `$${t3(e / 1000)}$ m $= ${t3(e)}$ mm` },
      ],
      explanation: 'The area of the wire cancels: a thicker wire is heavier but also stronger in the same ratio.',
      exact: e,
      unit: 'mm',
      errors: [
        { value: 2 * e, mistake: 'Let the whole weight pull at every point of the wire', why: 'Only the top section carries the whole weight; the average stress is half of that.', key: true, misconceptionId: 'whole-weight-everywhere' },
        { value: e / L, mistake: 'Did not square the length', why: 'A longer wire has more length to stretch and more weight as well: L comes in twice.', misconceptionId: 'length-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [L] = readNumbers(q.prompt);
    const [rho, Y] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    // Cut the wire in 1000 pieces; each is stretched by the weight of the pieces below it and half its own.
    let e = 0;
    const dL = L! / 1000;
    for (let k = 0; k < 1000; k++) e += (rho * gOf(q) * (k + 0.5) * dL * dL) / Y;
    return near(e * 1000, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const LIFTS: { m: number; a: number; up: boolean; A: number; L: number }[] = [];
for (const m of [20, 40, 50, 60, 80, 100])
  for (const [a, up] of [[1.2, true], [2.2, true], [0.8, false], [1.8, false]] as const)
    for (const A of [4, 5, 8])
      for (const L of [2, 2.5, 4, 5]) {
        const T = m * (up ? g + a : g - a);
        const e = (T * L) / (A * 200);
        if (tidy(e, 3) && handOk(e) && e >= 0.2) LIFTS.push({ m, a, up, A, L });
      }

export const liftWire: Template<NumericQuestion> = {
  ...meta('lift-wire', 'youngs-modulus', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const up = rng.bool();
    const { m, a, A, L } = rng.pick(LIFTS.filter((l) => l.up === up));
    const net = up ? g + a : g - a;
    const e = (m * net * L) / (A * 200);
    const c = (m * L) / (A * 200);
    return numeric({
      prompt: `A crate of mass ${m} kg hangs from the ceiling of a lift by a steel wire ${L} m long with an area of cross-section of ${A} mm². The lift moves ${up ? 'up' : 'down'} and is speeding up at ${a} m/s². By how many millimetres is the wire stretched, compared with its unloaded length?`,
      conventions: [yNote('steel'), g_NOTE, LIGHT, LINEAR, SQ_MM, sig3],
      hints: ['Find the tension with the second law. In which direction is the acceleration?', 'Then use ΔL = TL/(AY).'],
      working: [
        { title: 'Tension', text: up ? `The acceleration is upwards: $T - mg = ma$, so $T = ${m}\\times(${g} + ${a}) = ${nt(m * net, 1)}$ N` : `The acceleration is downwards: $mg - T = ma$, so $T = ${m}\\times(${g} - ${a}) = ${nt(m * net, 1)}$ N` },
        { title: 'Extension', text: `$\\Delta L = \\dfrac{TL}{AY} = \\dfrac{${nt(m * net, 1)}\\times${L}}{${A}\\times10^{-6}\\times${sciTex(2e11)}}$` },
        { title: 'Answer', text: `$${t3(e)}$ mm` },
      ],
      explanation: up ? 'The wire must hold the crate and also speed it up, so it stretches more than at rest.' : 'The crate speeds up downwards, so the wire pulls with less than its weight.',
      exact: e,
      unit: 'mm',
      errors: [
        { value: c * g, mistake: 'Took the tension as mg', why: 'The crate accelerates with the lift, so the tension is not equal to its weight.', key: true, misconceptionId: 'acceleration-ignored' },
        { value: c * (up ? g - a : g + a), mistake: 'Gave the acceleration the wrong sign', why: up ? 'The lift speeds up while it goes up, so the net force is upwards: T is larger than mg.' : 'The lift speeds up while it goes down, so the net force is downwards: T is smaller than mg.', misconceptionId: 'acceleration-sign' },
        { value: c * a, mistake: 'Used only ma as the tension', why: 'ma is the net force; the wire must balance the weight as well.', misconceptionId: 'net-force-only' },
      ],
    });
  },
  verify: (q) => {
    const [m, L, A, a] = readNumbers(q.prompt);
    const Y = readNumbers(q.conventions[0]!)[0]!;
    // In the frame of the lift the crate is at rest under an effective g.
    const effective = q.prompt.includes('moves up') ? gOf(q) + a! : gOf(q) - a!;
    return near(stretch(Y, A! * 1e-6, L!, m! * effective).e * 1000, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- shear-modulus

const BLOCKS: { a: number; b: number; h: number; F: number; G: number }[] = [];
const shearErrors = (a: number, b: number, h: number, F: number, G: number) => {
  const s = F / (a * b * 1e-4) / (G * 1e6); // the shearing strain
  return [(F / (b * h * 1e-4) / (G * 1e6)) * h * 10, s, (s / (h / 100)) * 1000];
};
for (const [a, b] of [[20, 10], [25, 20], [40, 25], [50, 20], [25, 16]] as const)
  for (const h of [4, 5, 8, 10])
    for (const F of [100, 150, 200, 300, 400, 600, 800, 1000])
      for (const G of [0.5, 0.8, 1, 1.5, 2]) {
        const s = F / (a * b * 1e-4) / (G * 1e6);
        const x = s * h * 10;
        if (s >= 0.004 && s <= 0.08 && !near(s, 0.015, 1e-9) && tidy(x, 3) && handOk(x) && farFrom(x, shearErrors(a, b, h, F, G))) BLOCKS.push({ a, b, h, F, G });
      }

export const shearShift: Template<NumericQuestion> = {
  ...meta('shear-shift', 'shear-modulus', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { a, b, h, F, G } = rng.pick(BLOCKS);
    const s = F / (a * b * 1e-4) / (G * 1e6);
    const x = s * h * 10;
    const [end, strain, inverted] = shearErrors(a, b, h, F, G);
    return numeric({
      prompt: `A rubber pad is a rectangular block ${a} cm long, ${b} cm wide and ${h} cm high. Its lower face is glued to the floor. A force of ${F} N acts along its whole upper face, parallel to the ${a} cm edges. By how many millimetres does the upper face move sideways?`,
      conventions: [`Shear modulus of the rubber = ${sci(G * 1e6)} Pa.`, 'The change of shape is small, so Hooke’s law holds.', sig3],
      hints: ['Along which face does the force act? Its area is the one in the shearing stress.', 'Shearing strain = shift/height = stress/G.'],
      working: [
        { title: 'Shearing stress', text: `The force acts along the upper face: $\\dfrac{F}{A} = \\dfrac{${F}}{${nt(a / 100)}\\times${nt(b / 100)}} = ${nt(F / (a * b * 1e-4), 1)}$ Pa` },
        { title: 'Shearing strain', text: `$\\theta = \\dfrac{\\text{stress}}{G} = \\dfrac{${nt(F / (a * b * 1e-4), 1)}}{${sciTex(G * 1e6)}} = ${nt(s, 5)}$` },
        { title: 'Shift', text: `$x = \\theta h = ${nt(s, 5)}\\times${h * 10}\\ \\text{mm} = ${t3(x)}$ mm` },
      ],
      explanation: 'The volume of the pad does not change; only its shape does.',
      exact: x,
      unit: 'mm',
      errors: [
        { value: end!, mistake: 'Used the area of the end face', why: `The shearing stress is spread over the face along which the force acts, ${a} cm by ${b} cm, not over the ${b} cm by ${h} cm end.`, key: true, misconceptionId: 'wrong-face' },
        { value: strain!, mistake: 'Gave the shearing strain', why: 'The strain is x/h; multiply it by the height to get the shift.', misconceptionId: 'strain-for-shift' },
        { value: inverted!, mistake: 'Divided by the height', why: 'Strain = x/h, so x = strain × h.', misconceptionId: 'height-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [a, b, h, F] = readNumbers(q.prompt);
    const G = readNumbers(q.conventions[0]!)[0]!;
    // The pad as 500 thin layers, each shifted a little over the one below by the same shearing stress.
    let shift = 0;
    for (let k = 0; k < 500; k++) shift += ((F! / ((a! / 100) * (b! / 100))) / G) * (h! / 100 / 500);
    return near(shift * 1000, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const youngTemplates = [graphModulus, extension, youngFromLoad, wireRatio, endToEnd, sharedLoad, ownWeight, liftWire];
export const shearTemplates = [shearShift];
