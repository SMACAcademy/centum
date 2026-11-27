import { dcOperatingPoint, type Element } from '@centum/circuit-sim';
import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE, CBSE_ADV, CHAPTER, agrees, an, n, numeric, readNumbers, show } from './kit';

/** Kirchhoff’s rules (concept `kirchhoff`). Figures print only the given values; verify re-solves with MNA. */

function solve(elements: Element[]) {
  const r = dcOperatingPoint({ elements });
  if (!r.ok) throw new Error(r.error.message);
  return r;
}

export const junction: Template<NumericQuestion> = {
  id: `${CHAPTER}.junction`,
  chapterId: CHAPTER,
  conceptId: 'kirchhoff',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const I1 = rng.pick([2, 3, 4, 5]);
    const I2 = rng.pick([1, 1.5, 2.5]);
    // Only outgoing currents that leave a positive answer different from every given current, so the figure
    // never shows the answer (figure-reveals-answer).
    const choices = [1, 2, 2.5, 3].filter((x) => I1 + I2 - x >= 0.5 && ![I1, I2, x].includes(I1 + I2 - x));
    if (choices.length === 0) return null;
    const I3 = rng.pick(choices);
    const I4 = I1 + I2 - I3;
    return numeric({
      prompt: `At junction O, currents of ${I1} A and ${I2} A flow in along two wires and ${I3} A flows out along a third, as shown. What current flows out along the fourth wire?`,
      figure: {
        type: 'circuit',
        scene: 'junction',
        params: {},
        labels: { I1: `${I1} A`, I2: `${I2} A`, I3: `${I3} A`, I4: 'I₄ = ?' },
        ariaSummary: `Four wires meet at O: ${I1} A and ${I2} A flow in, ${I3} A flows out, and the fourth current is unknown.`,
      },
      hints: ['The currents into a junction equal the currents out of it.'],
      working: [
        { title: 'Junction rule', text: `$${I1} + ${I2} = ${I3} + I_4$` },
        { title: 'Answer', text: `$I_4 = ${show(I4, 2).tex}\\,\\text{A}$` },
      ],
      explanation: 'Charge cannot pile up at a junction, so what flows in must flow out.',
      exact: I4,
      sig: 2,
      unit: 'A',
      errors: [
        { value: I1 + I2 + I3, mistake: 'Added every current', why: 'Currents out are subtracted from currents in.', misconceptionId: 'junction-sign' },
        { value: I1 + I2, mistake: 'Ignored the third wire', why: 'The current already leaving along the third wire must be taken away.', misconceptionId: 'junction-sign' },
      ],
    });
  },
  verify: (q) => {
    const [I1, I2, I3] = readNumbers(q.prompt);
    const r = solve([
      { kind: 'I', id: 'in1', from: '0', to: 'O', amps: I1! },
      { kind: 'I', id: 'in2', from: '0', to: 'O', amps: I2! },
      { kind: 'I', id: 'out3', from: 'O', to: '0', amps: I3! },
      { kind: 'R', id: 'w4', a: 'O', b: '0', ohms: 1 },
    ]);
    return agrees(q, r.elements.w4!.current);
  },
};

export const loopTwoCells: Template<NumericQuestion> = {
  id: `${CHAPTER}.loop-two-cells`,
  chapterId: CHAPTER,
  conceptId: 'kirchhoff',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const e1 = rng.pick([6, 9, 12]);
    const e2 = rng.pick([2, 3, 4]);
    const r1 = rng.pick([0.5, 1]);
    const r2 = rng.pick([0.5, 1]);
    const R = rng.pick([2, 3, 4, 5, 6, 8]);
    const I = (e1 - e2) / (R + r1 + r2);
    return numeric({
      prompt: `A cell of emf ${e1} V and internal resistance ${r1} Ω and a cell of emf ${e2} V and internal resistance ${r2} Ω are joined in a single loop with ${an(R)} ${R} Ω resistor, so that the cells oppose each other. Find the current in the loop.`,
      figure: {
        type: 'circuit',
        scene: 'two-cells-loop',
        params: { aiding: 0 },
        labels: { E1: `${e1} V, ${r1} Ω`, E2: `${e2} V, ${r2} Ω`, R: `${R} Ω` },
        ariaSummary: `One loop: a ${e1} V cell and a ${e2} V cell facing opposite ways, with ${an(R)} ${R} Ω resistor.`,
      },
      hints: ['Walk round the loop: the cells push in opposite directions.', 'The net emf drives the current through all three resistances.'],
      working: [
        { title: 'Loop rule', text: `$${e1} - ${e2} = I(${R} + ${r1} + ${r2})$` },
        { title: 'Answer', text: `$I = \\dfrac{${n(e1 - e2)}}{${n(R + r1 + r2)}} = ${show(I, 2).tex}\\,\\text{A}$` },
      ],
      explanation: 'Opposing cells subtract; the current flows the way the larger emf pushes it.',
      exact: I,
      sig: 2,
      unit: 'A',
      errors: [
        { value: (e1 + e2) / (R + r1 + r2), mistake: 'Added the two emfs', why: 'The cells oppose each other, so their emfs subtract round the loop.', misconceptionId: 'opposing-emfs-add' },
        { value: (e1 - e2) / R, mistake: 'Left out the internal resistances', why: 'The current also passes through both cells, adding r₁ + r₂ to the loop.', misconceptionId: 'loop-ignores-r' },
      ],
    });
  },
  verify: (q) => {
    const [e1, r1, e2, r2, R] = readNumbers(q.prompt);
    // Both + terminals face the resistor: E1 drives a → b through R, E2 drives b → a.
    const r = solve([
      { kind: 'V', id: 'E1', pos: 'a1', neg: '0', volts: e1! },
      { kind: 'R', id: 'r1', a: 'a1', b: 'a', ohms: r1! },
      { kind: 'R', id: 'R', a: 'a', b: 'b', ohms: R! },
      { kind: 'R', id: 'r2', a: 'b', b: 'b1', ohms: r2! },
      { kind: 'V', id: 'E2', pos: 'b1', neg: '0', volts: e2! },
    ]);
    return agrees(q, r.elements.R!.current);
  },
};

export const twoLoop: Template<NumericQuestion> = {
  id: `${CHAPTER}.two-loop`,
  chapterId: CHAPTER,
  conceptId: 'kirchhoff',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    // Built backwards from a clean answer: choose I₃ and the branch currents, then the emfs that produce them.
    const R3 = rng.pick([2, 3, 4, 5, 6]);
    const I3 = rng.pick([0.5, 1, 1.5, 2]);
    const R1 = rng.pick([1, 2, 3, 4]);
    const R2 = rng.pick([1, 2, 3, 4]);
    const Vtop = I3 * R3;
    // Only branch currents that keep both emfs between 1 V and 30 V.
    const choices = [I3 + 0.5, I3 + 1, 2 * I3, I3 - 0.5].filter((x) => x > 0 && Vtop + x * R1 <= 30 && Vtop + (I3 - x) * R2 >= 1);
    if (choices.length === 0) return null;
    const I1 = rng.pick(choices);
    const I2 = I3 - I1;
    const E1 = Vtop + I1 * R1;
    const E2 = Vtop + I2 * R2;
    return numeric({
      prompt: `In the network shown, the left branch has a cell of emf ${n(E1)} V and R₁ = ${R1} Ω, the right branch a cell of emf ${n(E2)} V and R₂ = ${R2} Ω, and the middle branch R₃ = ${R3} Ω. Both cells have their positive terminals towards junction A and negligible internal resistance. Find the current in R₃.`,
      figure: {
        type: 'circuit',
        scene: 'two-loop',
        params: {},
        labels: { E1: `${n(E1)} V`, R1: `${R1} Ω`, E2: `${n(E2)} V`, R2: `${R2} Ω`, R3: `${R3} Ω` },
        ariaSummary: `Two loops sharing R₃ = ${R3} Ω: on the left ${n(E1)} V with ${R1} Ω, on the right ${n(E2)} V with ${R2} Ω.`,
      },
      hints: ['Mark I₁ and I₂ up the outer branches and I₃ down the middle: I₁ + I₂ = I₃.', 'Write the loop rule for the left loop and for the right loop, then solve.'],
      working: [
        { title: 'Junction A', text: '$I_1 + I_2 = I_3$' },
        { title: 'Left loop', text: `$${n(E1)} = ${R1}I_1 + ${R3}I_3$` },
        { title: 'Right loop', text: `$${n(E2)} = ${R2}I_2 + ${R3}I_3$` },
        { title: 'Answer', text: `$I_3 = ${show(I3, 2).tex}\\,\\text{A}$, with $I_1 = ${n(I1)}\\,\\text{A}$ and $I_2 = ${n(I2)}\\,\\text{A}$` },
      ],
      explanation: I2 < 0 ? 'I₂ comes out negative: the right-hand cell is being charged by the left one.' : 'Both cells push current into junction A, and all of it returns through R₃.',
      exact: I3,
      sig: 2,
      unit: 'A',
      errors: [
        { value: (E1 + E2) / (R1 + R2 + R3), mistake: 'Treated it as one loop', why: 'There are two loops; the junction rule and two loop equations are needed.', misconceptionId: 'two-loop-single-loop' },
        { value: E1 / (R1 + R3), mistake: 'Ignored the right-hand cell', why: 'The right branch also feeds junction A and changes its potential.', misconceptionId: 'loop-ignores-cell' },
        { value: I1, mistake: 'Gave the current in the left branch', why: 'R₃ carries I₁ + I₂, the sum of both branch currents.', misconceptionId: 'junction-sign' },
      ],
    });
  },
  verify: (q) => {
    const [E1, R1, E2, R2, R3] = readNumbers(q.prompt);
    const r = solve([
      { kind: 'V', id: 'E1', pos: 'l', neg: '0', volts: E1! },
      { kind: 'R', id: 'R1', a: 'l', b: 'A', ohms: R1! },
      { kind: 'V', id: 'E2', pos: 'r', neg: '0', volts: E2! },
      { kind: 'R', id: 'R2', a: 'r', b: 'A', ohms: R2! },
      { kind: 'R', id: 'R3', a: 'A', b: '0', ohms: R3! },
    ]);
    return agrees(q, r.elements.R3!.current);
  },
};

export const potentialDifference: Template<NumericQuestion> = {
  id: `${CHAPTER}.potential-difference`,
  chapterId: CHAPTER,
  conceptId: 'kirchhoff',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const I = rng.pick([0.5, 1, 1.5, 2]);
    const R1 = rng.pick([2, 3, 4, 5]);
    const R2 = rng.pick([2, 3, 4, 5]);
    const E = rng.pick([2, 3, 6, 9]);
    const plusRight = rng.bool();
    const s = plusRight ? -1 : 1;
    const V = I * (R1 + R2) + s * E;
    if (Math.abs(V) < 0.5 || Math.abs(V) === E) return null;
    return numeric({
      prompt: `A current of ${I} A flows from A to B through a branch made of R₁ = ${R1} Ω, a cell of emf ${E} V with its positive terminal towards ${plusRight ? 'B' : 'A'}, and R₂ = ${R2} Ω, as shown. The cell’s internal resistance is negligible. Find the potential difference V_A − V_B.`,
      figure: {
        type: 'circuit',
        scene: 'branch',
        params: { plusRight: plusRight ? 1 : 0 },
        labels: { R1: `${R1} Ω`, E: `${E} V`, R2: `${R2} Ω`, I: `${I} A` },
        ariaSummary: `From A to B: ${R1} Ω, a ${E} V cell with its positive terminal towards ${plusRight ? 'B' : 'A'}, then ${R2} Ω; ${I} A flows from A to B.`,
      },
      hints: ['Walk from A to B adding the changes in potential.', 'Along the current through a resistor the potential falls by IR; through a cell from − to + it rises by ε.'],
      working: [
        { title: 'Walk A → B', text: `$V_B = V_A - ${I}\\times${R1} ${plusRight ? '+' : '-'} ${E} - ${I}\\times${R2}$` },
        { title: 'Answer', text: `$V_A - V_B = ${show(V, 2).tex}\\,\\text{V}$` },
      ],
      explanation: plusRight ? 'Going from A to B the cell is crossed from − to +, a rise of ε, which partly offsets the two IR drops.' : 'Going from A to B the cell is crossed from + to −, a fall of ε, adding to the two IR drops.',
      conventions: ['Give the answer to 2 significant figures, with its sign.'],
      exact: V,
      sig: 2,
      unit: 'V',
      errors: [
        { value: I * (R1 + R2) - s * E, mistake: 'Took the cell the wrong way', why: 'Crossing a cell from − to + is a rise in potential; from + to − a fall.', misconceptionId: 'cell-sign-in-loop' },
        { value: I * (R1 + R2), mistake: 'Left out the cell', why: 'The cell changes the potential by ε along the branch.', misconceptionId: 'loop-ignores-cell' },
        { value: -V, mistake: 'Found V_B − V_A', why: 'A resistor drops potential along the current, so V_A is the higher end of each resistor.', misconceptionId: 'loop-sign-resistor' },
      ],
    });
  },
  verify: (q) => {
    const [I, R1, E, R2] = readNumbers(q.prompt);
    const plusRight = q.prompt.includes('towards B');
    const r = solve([
      { kind: 'I', id: 'drive', from: '0', to: 'A', amps: I! },
      { kind: 'R', id: 'R1', a: 'A', b: 'x', ohms: R1! },
      plusRight ? { kind: 'V', id: 'E', pos: 'y', neg: 'x', volts: E! } : { kind: 'V', id: 'E', pos: 'x', neg: 'y', volts: E! },
      { kind: 'R', id: 'R2', a: 'y', b: '0', ohms: R2! },
    ]);
    return agrees(q, r.nodeVoltages.A!);
  },
};

export const kirchhoffTemplates = [junction, loopTwoCells, twoLoop, potentialDifference] as Template[];
