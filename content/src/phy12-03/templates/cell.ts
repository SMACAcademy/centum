import { cell, dcOperatingPoint } from '@centum/circuit-sim';
import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, ENTRANCE, agrees, an, n, numeric, readNumbers, show } from './kit';

/** Emf and internal resistance (concept `cell`). Circuit answers are checked with the MNA solver in verify. */

/** Terminal voltage of a cell (emf, r) driving a load R, by the MNA solver. */
function solveTerminal(emf: number, r: number, R: number): number {
  const result = dcOperatingPoint({ elements: [...cell('E', 'p', '0', emf, r), { kind: 'R', id: 'R', a: 'p', b: '0', ohms: R }] });
  return result.ok ? result.nodeVoltages.p! : Number.NaN;
}

export const terminalVoltage: Template<NumericQuestion> = {
  id: `${CHAPTER}.terminal-voltage`,
  chapterId: CHAPTER,
  conceptId: 'cell',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const I = rng.pick([0.5, 1, 1.5, 2]);
    const r = rng.pick([0.5, 1, 1.5, 2]);
    const R = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const emf = I * (R + r);
    const V = I * R;
    return numeric({
      prompt: `A cell of emf ${n(emf)} V and internal resistance ${r} Ω drives a current through ${an(R)} ${R} Ω resistor. What is the potential difference across the cell’s terminals?`,
      hints: ['Find the current first: I = ε/(R + r).', 'Then V = ε − Ir, or V = IR.'],
      working: [
        { title: 'Current', text: `$I = \\dfrac{\\varepsilon}{R + r} = \\dfrac{${n(emf)}}{${R} + ${r}} = ${n(I)}\\,\\text{A}$` },
        { title: 'Terminal voltage', text: `$V = \\varepsilon - Ir = ${n(emf)} - ${n(I)}\\times${r}$` },
        { title: 'Answer', text: `$V = ${show(V, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'Part of the emf is used up driving the current through the cell’s own resistance, so the terminal voltage is less than the emf.',
      exact: V,
      sig: 3,
      unit: 'V',
      errors: [
        { value: emf, mistake: 'Gave the emf', why: 'The emf is the terminal voltage only when no current flows; here Ir is lost inside.', misconceptionId: 'terminal-equals-emf' },
        { value: emf + I * r, mistake: 'Added Ir', why: 'A cell delivering current loses Ir inside: V = ε − Ir.', misconceptionId: 'charging-sign' },
        { value: I * r, mistake: 'Gave the drop inside the cell', why: 'Ir is the volts lost inside; the terminal voltage is what is left, ε − Ir.', misconceptionId: 'terminal-is-drop' },
      ],
    });
  },
  verify: (q) => {
    const [emf, r, R] = readNumbers(q.prompt);
    return agrees(q, solveTerminal(emf!, r!, R!));
  },
};

export const internalResistance: Template<NumericQuestion> = {
  id: `${CHAPTER}.internal-resistance`,
  chapterId: CHAPTER,
  conceptId: 'cell',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'board',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const I = rng.pick([0.2, 0.25, 0.4, 0.5]);
    const R = rng.pick([4, 5, 8, 10]);
    const r = rng.pick([0.5, 1, 1.5, 2]);
    // The exact answer comes from the printed readings, so the learner can reproduce it.
    const V = Number(n(I * R));
    const emf = Number(n(I * (R + r)));
    const exactR = ((emf - V) * R) / V;
    return numeric({
      prompt: `A voltmeter across a battery reads ${n(emf)} V with nothing else connected. When ${an(R)} ${R} Ω resistor is connected across the battery, the voltmeter reads ${n(V)} V. Find the internal resistance of the battery.`,
      hints: ['With the resistor, the current is I = V/R.', 'The volts lost inside are ε − V = Ir.'],
      working: [
        { title: 'Current', text: `$I = \\dfrac{V}{R} = \\dfrac{${n(V)}}{${R}} = ${n(I)}\\,\\text{A}$` },
        { title: 'Lost volts', text: `$\\varepsilon - V = ${n(emf)} - ${n(V)} = ${n(emf - V)}\\,\\text{V}$` },
        { title: 'Answer', text: `$r = \\dfrac{\\varepsilon - V}{I} = ${show(exactR, 2).tex}\\,\\Omega$` },
      ],
      explanation: 'The open-circuit reading is the emf; the drop under load, divided by the current, is the internal resistance.',
      conventions: ['Treat the voltmeter as ideal. Give the answer to 2 significant figures.'],
      exact: exactR,
      sig: 2,
      unit: 'Ω',
      errors: [
        { value: emf - V, mistake: 'Gave the lost volts as r', why: 'ε − V is in volts; divide by the current to get ohms.', misconceptionId: 'r-formula-inverted' },
        { value: (R * emf) / V, mistake: 'Worked out R(ε/V)', why: 'r = R(ε − V)/V: subtract before dividing.', misconceptionId: 'r-formula-inverted' },
        { value: V / (emf - V), mistake: 'Divided V by the lost volts', why: 'r = (ε − V)/I, with I = V/R.', misconceptionId: 'r-formula-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [emf, R, V] = readNumbers(q.prompt);
    const I = V! / R!;
    const r = (emf! - V!) / I;
    return agrees(q, r) && Math.abs(solveTerminal(emf!, r, R!) - V!) < 1e-6;
  },
};

export const charging: Template<NumericQuestion> = {
  id: `${CHAPTER}.charging`,
  chapterId: CHAPTER,
  conceptId: 'cell',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const emf = rng.pick([6, 12, 24]);
    const r = rng.pick([0.2, 0.25, 0.4, 0.5]);
    const I = rng.pick([2, 3, 4, 5, 8]);
    const V = emf + I * r;
    return numeric({
      prompt: `A ${emf} V battery of internal resistance ${r} Ω is being charged by a current of ${I} A. What is the potential difference across its terminals during charging?`,
      hints: ['While charging, the current is forced into the positive terminal against the emf.', 'The charger must supply ε plus the drop Ir.'],
      working: [
        { title: 'Formula', text: '$V = \\varepsilon + Ir$ (charging)' },
        { title: 'Substitute', text: `$V = ${emf} + ${I}\\times${r}$` },
        { title: 'Answer', text: `$V = ${show(V, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'During charging the current flows against the emf, so the terminal voltage is the emf plus the internal drop.',
      exact: V,
      sig: 3,
      unit: 'V',
      errors: [
        { value: emf - I * r, mistake: 'Used ε − Ir', why: 'That is for a cell delivering current; while charging V = ε + Ir.', misconceptionId: 'charging-sign' },
        { value: emf, mistake: 'Gave the emf', why: 'A current flows, so V differs from ε by Ir.', misconceptionId: 'terminal-equals-emf' },
      ],
    });
  },
  verify: (q) => {
    const [emf, r, I] = readNumbers(q.prompt);
    // The charger drives current in at the + terminal: a current source into the cell's + node.
    const result = dcOperatingPoint({ elements: [...cell('E', 'p', '0', emf!, r!), { kind: 'I', id: 'charger', from: '0', to: 'p', amps: I! }] });
    return result.ok && agrees(q, result.nodeVoltages.p!);
  },
};

export const maxPower: Template<NumericQuestion> = {
  id: `${CHAPTER}.max-power`,
  chapterId: CHAPTER,
  conceptId: 'cell',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const emf = rng.pick([6, 9, 12, 18]);
    const r = rng.pick([0.5, 1, 1.5, 2, 3]);
    const P = (emf * emf) / (4 * r);
    return numeric({
      prompt: `A battery has emf ${emf} V and internal resistance ${r} Ω. What is the greatest power it can deliver to an external resistor, whatever its value?`,
      hints: ['The power in the load is P = ε²R/(R + r)².', 'It is greatest when R = r.'],
      working: [
        { title: 'Condition', text: `$P$ is greatest when $R = r = ${r}\\,\\Omega$` },
        { title: 'Power', text: `$P_{max} = \\dfrac{\\varepsilon^2}{4r} = \\dfrac{${emf}^2}{4\\times${r}}$` },
        { title: 'Answer', text: `$P_{max} = ${show(P, 3).tex}\\,\\text{W}$` },
      ],
      explanation: 'A small load takes a big current but little voltage, a large load the reverse; the product peaks when the load matches r.',
      exact: P,
      sig: 3,
      unit: 'W',
      errors: [
        { value: (emf * emf) / r, mistake: 'Used ε²/r', why: 'With R = r the current is ε/2r, so the load takes (ε/2r)²r = ε²/4r.', misconceptionId: 'max-power-no-quarter' },
        { value: (emf * emf) / (2 * r), mistake: 'Used ε²/2r', why: 'The current is ε/2r; squared, that brings a 4, not a 2.', misconceptionId: 'max-power-no-quarter' },
      ],
    });
  },
  verify: (q) => {
    const [emf, r] = readNumbers(q.prompt);
    // Search loads for the largest power by the MNA solver: the peak must equal the answer.
    let best = 0;
    for (let k = 1; k <= 400; k++) {
      const R = (r! * k) / 100;
      const V = solveTerminal(emf!, r!, R);
      best = Math.max(best, (V * V) / R);
    }
    return agrees(q, (emf! * emf!) / (4 * r!)) && Math.abs(best - q.exact!) <= 1e-6 * q.exact!;
  },
};

export const cellTemplates = [terminalVoltage, internalResistance, charging, maxPower] as Template[];
