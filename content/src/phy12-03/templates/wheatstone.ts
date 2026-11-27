import { dcOperatingPoint, type Element } from '@centum/circuit-sim';
import type { ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, ENTRANCE, agrees, an, mcq, n, numeric, readNumbers, show } from './kit';

/**
 * The Wheatstone bridge in the textbook’s naming (R₂ = AB, R₄ = BC, R₁ = AD, R₃ = DC, G from B to D, cell from A to C;
 * balance R₂/R₁ = R₄/R₃), and the metre bridge (an entrance extra). Verify re-solves every bridge with MNA.
 */

function bridge(E: number, R1: number, R2: number, R3: number, R4: number, G: number): Element[] {
  return [
    { kind: 'V', id: 'E', pos: 'A', neg: '0', volts: E },
    { kind: 'R', id: 'R2', a: 'A', b: 'B', ohms: R2 },
    { kind: 'R', id: 'R4', a: 'B', b: '0', ohms: R4 },
    { kind: 'R', id: 'R1', a: 'A', b: 'D', ohms: R1 },
    { kind: 'R', id: 'R3', a: 'D', b: '0', ohms: R3 },
    { kind: 'R', id: 'G', a: 'B', b: 'D', ohms: G },
  ];
}

/** Galvanometer current from B to D, A by the MNA solver. */
function galvanometer(E: number, R1: number, R2: number, R3: number, R4: number, G: number): number {
  const r = dcOperatingPoint({ elements: bridge(E, R1, R2, R3, R4, G) });
  return r.ok ? r.elements.G!.current : Number.NaN;
}

const arms = (R1: number | string, R2: number | string, R3: number | string, R4: number | string) => ({ R1: `${R1} Ω`, R2: `${R2} Ω`, R3: `${R3} Ω`, R4: typeof R4 === 'string' ? R4 : `${R4} Ω` });

export const bridgeUnknown: Template<NumericQuestion> = {
  id: `${CHAPTER}.bridge-unknown`,
  chapterId: CHAPTER,
  conceptId: 'wheatstone',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const R1 = rng.pick([10, 20, 40, 50]);
    const R2 = rng.pick([20, 30, 60, 100]);
    const R3 = rng.pick([5, 10, 15, 25, 30]);
    const R4 = (R3 * R2) / R1;
    // A given arm equal to the answer would let the figure give it away (figure-reveals-answer).
    if ([R1, R2, R3].includes(R4)) return null;
    return numeric({
      prompt: `A Wheatstone bridge is balanced with R₁ = ${R1} Ω in arm AD, R₂ = ${R2} Ω in arm AB and R₃ = ${R3} Ω in arm DC. Find the resistance R₄ in arm BC.`,
      figure: {
        type: 'circuit',
        scene: 'wheatstone',
        params: {},
        labels: { ...arms(R1, R2, R3, 'R₄ = ?'), G: 'G: no deflection' },
        ariaSummary: `A balanced Wheatstone bridge ABCD: R₂ = ${R2} Ω from A to B, R₁ = ${R1} Ω from A to D, R₃ = ${R3} Ω from D to C, and the unknown R₄ from B to C.`,
      },
      hints: ['At balance R₂/R₁ = R₄/R₃.', 'So R₄ = R₃R₂/R₁.'],
      working: [
        { title: 'Balance', text: '$\\dfrac{R_2}{R_1} = \\dfrac{R_4}{R_3}$' },
        { title: 'Substitute', text: `$R_4 = R_3\\dfrac{R_2}{R_1} = ${R3}\\times\\dfrac{${R2}}{${R1}}$` },
        { title: 'Answer', text: `$R_4 = ${show(R4, 3).tex}\\,\\Omega$` },
      ],
      explanation: 'With no current in the galvanometer, B and D are at the same potential, which fixes the ratio of the arms.',
      exact: R4,
      sig: 3,
      unit: 'Ω',
      errors: [
        { value: (R3 * R1) / R2, mistake: 'Turned the ratio upside down', why: 'R₂/R₁ = R₄/R₃ gives R₄ = R₃R₂/R₁.', misconceptionId: 'balance-inverted' },
        { value: R1, mistake: 'Set opposite arms equal', why: 'Balance needs equal ratios, not equal opposite arms.', misconceptionId: 'balance-ratio-wrong' },
        { value: (R1 * R2) / R3, mistake: 'Mixed up which arms pair', why: 'R₄ pairs with R₃ (both towards C), and R₂ with R₁ (both from A).', misconceptionId: 'balance-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [R1, R2, R3] = readNumbers(q.prompt);
    const R4 = (R3! * R2!) / R1!;
    return agrees(q, R4) && Math.abs(galvanometer(6, R1!, R2!, R3!, R4, 20)) < 1e-9;
  },
};

const BALANCED: [number, number, number, number][] = [
  [10, 20, 15, 30],
  [20, 40, 25, 50],
  [5, 10, 20, 40],
  [30, 60, 10, 20],
  [12, 6, 8, 4],
  [40, 10, 20, 5],
];

export const bridgeBalanced: Template<McqQuestion> = {
  id: `${CHAPTER}.bridge-balanced`,
  chapterId: CHAPTER,
  conceptId: 'wheatstone',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const [R1, R2, R3, base4] = rng.pick(BALANCED);
    const R4 = rng.pick([base4, base4, base4 * 2, base4 / 2]);
    const E = rng.pick([2, 4, 6]);
    const VB = (E * R4) / (R2 + R4);
    const VD = (E * R3) / (R1 + R3);
    const NONE = 'No current flows through G';
    const BD = 'Current flows from B to D';
    const DB = 'Current flows from D to B';
    const EMF = 'It depends on the emf of the cell';
    const correct = Math.abs(VB - VD) < 1e-12 ? NONE : VB > VD ? BD : DB;
    const opposite = correct === BD ? DB : BD;
    const errors =
      correct === NONE
        ? [
            { value: EMF, mistake: 'Thought the cell decides', why: 'At balance B and D are at the same potential whatever the emf.', misconceptionId: 'balance-needs-emf', key: true as const },
            { value: BD, mistake: 'Expected a current anyway', why: 'R₂/R₁ = R₄/R₃ here, so B and D are at the same potential.', misconceptionId: 'balance-ratio-wrong' },
            { value: DB, mistake: 'Expected a current anyway', why: 'R₂/R₁ = R₄/R₃ here, so B and D are at the same potential.', misconceptionId: 'balance-ratio-wrong' },
          ]
        : [
            { value: opposite, mistake: 'Got the direction backwards', why: 'Current flows from the higher potential to the lower. Compare V_B = εR₄/(R₂ + R₄) with V_D = εR₃/(R₁ + R₃).', misconceptionId: 'balance-inverted', key: true as const },
            { value: NONE, mistake: 'Took the bridge as balanced', why: `R₂/R₁ = ${n(R2 / R1, 3)} but R₄/R₃ = ${n(R4 / R3, 3)}: the ratios differ.`, misconceptionId: 'balance-ratio-wrong' },
            { value: EMF, mistake: 'Thought the cell decides', why: 'The emf sets the size of the current, not its direction.', misconceptionId: 'balance-needs-emf' },
          ];
    return mcq(rng, {
      prompt: `In a Wheatstone bridge, R₁ = ${R1} Ω (arm AD), R₂ = ${R2} Ω (AB), R₃ = ${R3} Ω (DC) and R₄ = ${n(R4)} Ω (BC). A ${E} V cell is connected with A positive and C negative. What happens in the galvanometer joined between B and D?`,
      figure: { type: 'circuit', scene: 'wheatstone', params: {}, labels: { ...arms(R1, R2, R3, n(R4)), E: `${E} V` }, ariaSummary: `Wheatstone bridge: R₂ = ${R2} Ω (AB), R₄ = ${n(R4)} Ω (BC), R₁ = ${R1} Ω (AD), R₃ = ${R3} Ω (DC), cell ${E} V from A to C, galvanometer from B to D.` },
      hints: ['Compare R₂/R₁ with R₄/R₃.', 'If they differ, find the potentials of B and D: the current flows from the higher to the lower.'],
      working: [
        { title: 'Ratios', text: `$\\dfrac{R_2}{R_1} = ${n(R2 / R1, 3)}$, $\\dfrac{R_4}{R_3} = ${n(R4 / R3, 3)}$` },
        { title: 'Potentials', text: `$V_B = \\dfrac{${E}\\times${n(R4)}}{${R2} + ${n(R4)}} = ${n(VB, 3)}\\,\\text{V}$, $V_D = \\dfrac{${E}\\times${R3}}{${R1} + ${R3}} = ${n(VD, 3)}\\,\\text{V}$` },
        { title: 'Answer', text: correct },
      ],
      explanation: correct === NONE ? 'Equal ratios mean B and D are at the same potential, so no current flows through G.' : 'B and D are at different potentials, so current flows through G from the higher to the lower.',
      correct,
      errors,
    });
  },
  verify: (q) => {
    const [R1, R2, R3, R4, E] = readNumbers(q.prompt);
    const ig = galvanometer(E!, R1!, R2!, R3!, R4!, 20);
    const want = Math.abs(ig) < 1e-12 ? 'No current flows through G' : ig > 0 ? 'Current flows from B to D' : 'Current flows from D to B';
    return q.options.find((o) => o.id === q.answer)?.text === want;
  },
};

export const bridgeCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.bridge-current`,
  chapterId: CHAPTER,
  conceptId: 'wheatstone',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const E = rng.pick([2, 4, 6]);
    const R1 = rng.pick([10, 20, 30]);
    const R2 = rng.pick([10, 20, 30, 40]);
    const R3 = rng.pick([10, 20, 40, 60]);
    const R4 = rng.pick([10, 20, 30, 60]);
    const G = rng.pick([10, 20, 40]);
    // Node equations for B and D (A at E, C at 0), solved by Cramer’s rule: an independent method from MNA.
    const a11 = 1 / R2 + 1 / R4 + 1 / G;
    const a22 = 1 / R1 + 1 / R3 + 1 / G;
    const a12 = -1 / G;
    const b1 = E / R2;
    const b2 = E / R1;
    const det = a11 * a22 - a12 * a12;
    const VB = (b1 * a22 - a12 * b2) / det;
    const VD = (a11 * b2 - a12 * b1) / det;
    const ig = (VB - VD) / G;
    const mA = Math.abs(ig) * 1000;
    if (mA < 1) return null;
    const open = Math.abs((E * R4) / (R2 + R4) - (E * R3) / (R1 + R3)) / G;
    return numeric({
      prompt: `In a Wheatstone bridge, R₁ = ${R1} Ω (arm AD), R₂ = ${R2} Ω (AB), R₃ = ${R3} Ω (DC) and R₄ = ${R4} Ω (BC). An ideal ${E} V cell is connected across A and C, and a galvanometer of resistance ${G} Ω between B and D. Find the size of the current through the galvanometer.`,
      figure: { type: 'circuit', scene: 'wheatstone', params: {}, labels: { ...arms(R1, R2, R3, R4), E: `${E} V`, G: `G, ${G} Ω` }, ariaSummary: `An unbalanced Wheatstone bridge with a ${E} V cell across A and C and a ${G} Ω galvanometer from B to D.` },
      hints: ['Take C as 0 V and A as the cell’s emf; write the junction rule at B and at D.', 'Solve the two equations for V_B and V_D, then I_g = (V_B − V_D)/G.'],
      working: [
        { title: 'Node B', text: `$\\dfrac{${E} - V_B}{${R2}} = \\dfrac{V_B}{${R4}} + \\dfrac{V_B - V_D}{${G}}$` },
        { title: 'Node D', text: `$\\dfrac{${E} - V_D}{${R1}} = \\dfrac{V_D}{${R3}} + \\dfrac{V_D - V_B}{${G}}$` },
        { title: 'Solve', text: `$V_B = ${n(VB, 4)}\\,\\text{V}$, $V_D = ${n(VD, 4)}\\,\\text{V}$` },
        { title: 'Answer', text: `$I_g = ${show(mA, 2).tex}\\,\\text{mA}$` },
      ],
      explanation: 'The galvanometer loads the bridge, so its current must be found from the node equations with G in place.',
      conventions: ['Give the size of the current in mA, to 2 significant figures.'],
      exact: mA,
      sig: 2,
      unit: 'mA',
      unitChoices: ['mA', 'A', 'V'],
      errors: [
        { value: open * 1000, mistake: 'Used the open-circuit potentials', why: 'With G connected, V_B and V_D move towards each other; solve with G in place.', misconceptionId: 'bridge-open-circuit' },
        { value: (E / G) * 1000, mistake: 'Put the whole emf across G', why: 'Only the difference V_B − V_D is across the galvanometer.', misconceptionId: 'balance-needs-emf' },
      ],
    });
  },
  verify: (q) => {
    const [R1, R2, R3, R4, E, G] = readNumbers(q.prompt);
    return agrees(q, Math.abs(galvanometer(E!, R1!, R2!, R3!, R4!, G!)) * 1000);
  },
};

const METRE: ExamTag[] = ['jee-main', 'neet'];

/** Galvanometer current in a metre bridge, by MNA: X in the left gap, R in the right, a 100 cm wire of 0.1 Ω/cm. */
function metreBridgeCurrent(X: number, R: number, l: number): number {
  const lambda = 0.1;
  const r = dcOperatingPoint({
    elements: [
      { kind: 'V', id: 'E', pos: 'A', neg: '0', volts: 2 },
      { kind: 'R', id: 'X', a: 'A', b: 'B', ohms: X },
      { kind: 'R', id: 'R', a: 'B', b: '0', ohms: R },
      { kind: 'R', id: 'AJ', a: 'A', b: 'J', ohms: lambda * l },
      { kind: 'R', id: 'JC', a: 'J', b: '0', ohms: lambda * (100 - l) },
      { kind: 'R', id: 'G', a: 'B', b: 'J', ohms: 20 },
    ],
  });
  return r.ok ? r.elements.G!.current : Number.NaN;
}

export const metreBridge: Template<NumericQuestion> = {
  id: `${CHAPTER}.metre-bridge`,
  chapterId: CHAPTER,
  conceptId: 'metre-bridge',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: METRE,
  version: 2,
  marks: 4,
  generate(rng) {
    const R = rng.pick([2, 4, 5, 6, 8, 10]);
    const l = rng.pick([20, 25, 30, 40, 60, 75, 80]);
    const X = (R * l) / (100 - l);
    return numeric({
      prompt: `In a metre bridge, an unknown resistance X is in the left gap and ${an(R)} ${R} Ω resistor in the right gap. The galvanometer shows no deflection when the jockey is ${l} cm from the left end of the wire. Find X.`,
      figure: {
        type: 'circuit',
        scene: 'metre-bridge',
        params: { l },
        labels: { left: 'X', right: `${R} Ω`, l: `${l} cm`, G: 'G' },
        ariaSummary: `A metre bridge with X in the left gap, ${R} Ω in the right gap, and the balance point ${l} cm from the left end.`,
      },
      hints: ['At balance X/R = l/(100 − l), with l measured from the end on X’s side.'],
      working: [
        { title: 'Balance', text: '$\\dfrac{X}{R} = \\dfrac{l}{100 - l}$' },
        { title: 'Substitute', text: `$X = ${R}\\times\\dfrac{${l}}{${100 - l}}$` },
        { title: 'Answer', text: `$X = ${show(X, 2).tex}\\,\\Omega$` },
      ],
      explanation: 'The two parts of the uniform wire act as the other two arms of a Wheatstone bridge, in the ratio of their lengths.',
      exact: X,
      sig: 2,
      unit: 'Ω',
      errors: [
        { value: (R * (100 - l)) / l, mistake: 'Turned the ratio upside down', why: 'X is on the side of l, so X/R = l/(100 − l).', misconceptionId: 'metre-bridge-inverted' },
        { value: (R * l) / 100, mistake: 'Divided by the whole wire', why: 'The comparison is between the two parts of the wire, l and 100 − l.', misconceptionId: 'metre-bridge-total' },
      ],
    });
  },
  verify: (q) => {
    const [R, l] = readNumbers(q.prompt);
    const X = (R! * l!) / (100 - l!);
    return agrees(q, X) && Math.abs(metreBridgeCurrent(X, R!, l!)) < 1e-9;
  },
};

export const metreSwap: Template<McqQuestion> = {
  id: `${CHAPTER}.metre-swap`,
  chapterId: CHAPTER,
  conceptId: 'metre-bridge',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: METRE,
  version: 1,
  marks: 4,
  generate(rng) {
    const l = rng.pick([20, 30, 35, 40, 45]);
    const cm = (x: number) => `${n(x)} cm`;
    return mcq(
      rng,
      {
        prompt: `A metre bridge balances with the jockey ${l} cm from the left end. The resistors in the two gaps are then swapped. Where is the new balance point, measured from the left end?`,
        hints: ['Swapping the gaps turns the ratio X/R upside down.', 'The balance length on the left becomes what was on the right.'],
        working: [
          { title: 'Before', text: `$\\dfrac{X}{R} = \\dfrac{${l}}{${100 - l}}$` },
          { title: 'After', text: `$\\dfrac{R}{X} = \\dfrac{l'}{100 - l'}$, so $l' = ${100 - l}\\,\\text{cm}$` },
        ],
        explanation: 'Swapping the resistors swaps the two lengths: the balance moves to 100 − l. Averaging the two readings cancels end errors.',
        correct: cm(100 - l),
        errors: [
          { value: cm(l), mistake: 'Expected the balance to stay put', why: 'The ratio of the gaps is now inverted, so the lengths swap too.', misconceptionId: 'metre-bridge-end', key: true },
          { value: cm(50), mistake: 'Expected it to move to the middle', why: 'Only equal resistors balance at 50 cm.', misconceptionId: 'metre-bridge-total' },
          { value: cm(2 * l), mistake: 'Doubled the length', why: 'The new length is 100 − l, from the ratio being inverted.', misconceptionId: 'metre-bridge-inverted' },
          { value: cm(100 - 2 * l), mistake: 'Subtracted twice', why: 'The new length is simply 100 − l.', misconceptionId: 'metre-bridge-inverted' },
        ],
      },
      { correct: 100 - l, of: parseFloat },
    );
  },
  verify: (q) => {
    const [l] = readNumbers(q.prompt);
    return q.options.find((o) => o.id === q.answer)?.text === `${n(100 - l!)} cm`;
  },
};

export const wheatstoneTemplates = [bridgeUnknown, bridgeBalanced, bridgeCurrent, metreBridge, metreSwap] as Template[];
