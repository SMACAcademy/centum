import { cell, dcOperatingPoint, type Element } from '@centum/circuit-sim';
import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE, CBSE_ADV, CHAPTER, ENTRANCE, agrees, mcq, n, numeric, readNumbers, show } from './kit';

/**
 * Cells in series and parallel (concept `cell-combination`) and the entrance extras on resistor networks (concept
 * `resistor-combination`). Every circuit answer is re-solved by the MNA solver in verify.
 */

function current(elements: Element[], id: string): number {
  const r = dcOperatingPoint({ elements });
  return r.ok ? Math.abs(r.elements[id]!.current) : Number.NaN;
}

export const cellsSeries: Template<NumericQuestion> = {
  id: `${CHAPTER}.cells-series`,
  chapterId: CHAPTER,
  conceptId: 'cell-combination',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const k = rng.pick([2, 3, 4, 5, 6]);
    const emf = rng.pick([1.5, 2]);
    const r = rng.pick([0.1, 0.2, 0.25, 0.5]);
    const R = rng.pick([2, 3, 4, 5, 6, 10]);
    const I = (k * emf) / (R + k * r);
    return numeric({
      prompt: `${k} identical cells, each of emf ${emf} V and internal resistance ${r} Ω, are joined in series and connected to a ${R} Ω resistor. Find the current in the resistor.`,
      hints: ['In series both the emfs and the internal resistances add.', 'I = (total emf)/(R + total internal resistance).'],
      working: [
        { title: 'Totals', text: `$\\varepsilon_{eq} = ${k}\\times${emf} = ${n(k * emf)}\\,\\text{V}$, $r_{eq} = ${k}\\times${r} = ${n(k * r)}\\,\\Omega$` },
        { title: 'Current', text: `$I = \\dfrac{${n(k * emf)}}{${R} + ${n(k * r)}}$` },
        { title: 'Answer', text: `$I = ${show(I, 2).tex}\\,\\text{A}$` },
      ],
      explanation: 'Each cell adds its emf and its internal resistance to the loop.',
      exact: I,
      sig: 2,
      unit: 'A',
      errors: [
        { value: (k * emf) / (R + r), mistake: 'Counted only one internal resistance', why: 'Every cell in the row adds its own r: r_eq = nr.', misconceptionId: 'series-r-ignored' },
        { value: (k * emf) / R, mistake: 'Left out the internal resistances', why: 'The current also flows through the cells, which add nr to the loop.', misconceptionId: 'series-r-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [k, emf, r, R] = readNumbers(q.prompt);
    // A chain of k cells from ground up to `top`, each + towards `top`, with the load from `top` back to ground.
    const chain: Element[] = [{ kind: 'R', id: 'load', a: 'top', b: '0', ohms: R! }];
    for (let i = 0; i < k!; i++) chain.push(...cell(`E${i}`, i === 0 ? 'top' : `m${i}`, i + 1 === k ? '0' : `m${i + 1}`, emf!, r!));
    return agrees(q, current(chain, 'load'));
  },
};

export const cellsParallel: Template<NumericQuestion> = {
  id: `${CHAPTER}.cells-parallel`,
  chapterId: CHAPTER,
  conceptId: 'cell-combination',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const e1 = rng.pick([2, 3, 4, 6]);
    const e2 = rng.pick([1, 1.5, 2].filter((x) => x !== e1));
    const r1 = rng.pick([1, 2]);
    const r2 = rng.pick([1, 2, 3]);
    const eq = (e1 * r2 + e2 * r1) / (r1 + r2);
    return numeric({
      prompt: `Two cells, one of emf ${e1} V with internal resistance ${r1} Ω and one of emf ${e2} V with internal resistance ${r2} Ω, are joined in parallel with their positive terminals together. What single emf could replace the pair?`,
      hints: ['Write V = ε − Ir for each cell and add the currents at the common terminal.', 'ε_eq = (ε₁r₂ + ε₂r₁)/(r₁ + r₂).'],
      working: [
        { title: 'Formula', text: '$\\varepsilon_{eq} = \\dfrac{\\varepsilon_1r_2 + \\varepsilon_2r_1}{r_1 + r_2}$' },
        { title: 'Substitute', text: `$\\varepsilon_{eq} = \\dfrac{${e1}\\times${r2} + ${e2}\\times${r1}}{${r1} + ${r2}}$` },
        { title: 'Answer', text: `$\\varepsilon_{eq} = ${show(eq, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'Each emf is weighted by the other cell’s internal resistance; the pair behaves like one cell whose emf lies between the two.',
      exact: eq,
      sig: 3,
      unit: 'V',
      errors: [
        { value: e1 + e2, mistake: 'Added the emfs', why: 'Adding emfs is for series cells; in parallel they share one terminal voltage.', misconceptionId: 'parallel-emfs-add' },
        { value: (e1 + e2) / 2, mistake: 'Averaged the emfs', why: 'The average must be weighted by the internal resistances.', misconceptionId: 'parallel-emf-average' },
        { value: (e1 * r1 + e2 * r2) / (r1 + r2), mistake: 'Weighted each emf by its own r', why: 'Each emf is weighted by the other cell’s internal resistance.', misconceptionId: 'parallel-weights-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [e1, r1, e2, r2] = readNumbers(q.prompt);
    // Open-circuit voltage of the pair, by the MNA solver (a 1 TΩ load stands in for "nothing connected").
    const r = dcOperatingPoint({ elements: [...cell('A', 'p', '0', e1!, r1!), ...cell('B', 'p', '0', e2!, r2!), { kind: 'R', id: 'open', a: 'p', b: '0', ohms: 1e12 }] });
    // The 1 TΩ stand-in shifts the open-circuit voltage by about 1e-12 relative, inside agrees()'s 1e-9.
    return r.ok && agrees(q, r.nodeVoltages.p!);
  },
};

export const cellReversed: Template<McqQuestion> = {
  id: `${CHAPTER}.cell-reversed`,
  chapterId: CHAPTER,
  conceptId: 'cell-combination',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const k = rng.pick([4, 5, 6, 8]);
    // Two reversed cells in a row of four would leave 0 V; keep the row's emf positive.
    const wrong = k >= 5 ? rng.pick([1, 2]) : 1;
    const emf = rng.pick([1.5, 2]);
    const v = (x: number) => `${n(x)} V`;
    return mcq(
      rng,
      {
        prompt: `A row of ${k} identical cells, each of emf ${emf} V, is joined in series, but ${wrong === 1 ? 'one cell is' : 'two cells are'} connected the wrong way round. What is the emf of the row?`,
        hints: ['A reversed cell does not just drop out: it opposes.', 'Each reversed cell subtracts its emf instead of adding it.'],
        working: [
          { title: 'Count', text: `${k - wrong} cells add, ${wrong} oppose` },
          { title: 'Emf', text: `$\\varepsilon = (${k - wrong} - ${wrong})\\times${emf} = ${n((k - 2 * wrong) * emf)}\\,\\text{V}$` },
        ],
        explanation: 'Turning a cell round changes its contribution from +ε to −ε: a swing of 2ε for each reversed cell.',
        correct: v((k - 2 * wrong) * emf),
        errors: [
          { value: v((k - wrong) * emf), mistake: 'Treated a reversed cell as missing', why: 'A reversed cell opposes the others: it takes away ε instead of adding ε, so the row loses 2ε for each reversed cell.', misconceptionId: 'reversed-removes-once', key: true },
          { value: v(k * emf), mistake: 'Added every emf', why: 'A cell the wrong way round pushes against the others.', misconceptionId: 'reversed-cell-adds' },
          { value: v(wrong * emf), mistake: 'Kept only the reversed cells', why: 'The row is the sum of all cells, with reversed ones counted negative.', misconceptionId: 'reversed-removes-once' },
          { value: v((k - 2 * wrong) * emf * 2), mistake: 'Doubled the result', why: 'Each cell contributes its emf once.', misconceptionId: 'reversed-cell-adds' },
        ],
      },
      { correct: (k - 2 * wrong) * emf, of: parseFloat },
    );
  },
  verify: (q) => {
    const [k, emf] = readNumbers(q.prompt);
    const wrong = q.prompt.includes('two cells are') ? 2 : 1;
    return q.options.find((o) => o.id === q.answer)?.text === `${n((k! - 2 * wrong) * emf!)} V`;
  },
};

export const mixedGrouping: Template<NumericQuestion> = {
  id: `${CHAPTER}.mixed-grouping`,
  chapterId: CHAPTER,
  conceptId: 'cell-combination',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const k = rng.pick([2, 3, 4]);
    const m = rng.pick([2, 3, 4]);
    const emf = rng.pick([1.5, 2]);
    const r = rng.pick([0.5, 1, 1.5]);
    const R = rng.pick([1, 2, 3]);
    const I = (k * emf) / (R + (k * r) / m);
    return numeric({
      prompt: `${k * m} identical cells, each of emf ${emf} V and internal resistance ${r} Ω, are arranged in ${m} parallel rows, each row having ${k} cells in series. The arrangement drives a ${R} Ω resistor. Find the current in the resistor.`,
      hints: ['Each row is k cells in series: emf kε, resistance kr.', 'The m equal rows in parallel keep the emf kε and divide the resistance by m.'],
      working: [
        { title: 'One row', text: `$\\varepsilon_{row} = ${k}\\times${emf} = ${n(k * emf)}\\,\\text{V}$, $r_{row} = ${n(k * r)}\\,\\Omega$` },
        { title: 'Rows in parallel', text: `$r_{eq} = \\dfrac{${n(k * r)}}{${m}}$` },
        { title: 'Answer', text: `$I = \\dfrac{${n(k * emf)}}{${R} + ${n((k * r) / m, 3)}} = ${show(I, 2).tex}\\,\\text{A}$` },
      ],
      explanation: 'Equal rows in parallel share the current, keeping the emf of one row with a smaller internal resistance.',
      exact: I,
      sig: 2,
      unit: 'A',
      errors: [
        { value: (m * k * emf) / (R + (k * r) / m), mistake: 'Added the emfs of the rows', why: 'Rows in parallel share one emf; only cells in series add.', misconceptionId: 'rows-emf-add' },
        { value: (k * emf) / (R + (m * r) / k), mistake: 'Swapped rows and cells in r_eq', why: 'Each row has resistance kr; m rows in parallel give kr/m.', misconceptionId: 'rows-r-wrong' },
        { value: (k * emf) / (R + k * r), mistake: 'Used one row only', why: 'The other rows in parallel lower the internal resistance to kr/m.', misconceptionId: 'series-r-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [total, emf, r, m, k, R] = readNumbers(q.prompt);
    const els: Element[] = [{ kind: 'R', id: 'load', a: 'top', b: '0', ohms: R! }];
    for (let row = 0; row < m!; row++) {
      for (let i = 0; i < k!; i++) els.push(...cell(`E${row}_${i}`, i === 0 ? 'top' : `r${row}_${i}`, i + 1 === k ? '0' : `r${row}_${i + 1}`, emf!, r!));
    }
    return total === k! * m! && agrees(q, current(els, 'load'));
  },
};

/** Parallel pairs that give whole numbers. */
const PAIRS: [number, number][] = [
  [6, 3],
  [12, 6],
  [4, 4],
  [10, 15],
  [12, 4],
  [20, 30],
  [8, 24],
];

export const seriesParallel: Template<NumericQuestion> = {
  id: `${CHAPTER}.series-parallel`,
  chapterId: CHAPTER,
  conceptId: 'resistor-combination',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const [a, b] = rng.pick(PAIRS);
    const parallel = rng.bool();
    const Req = parallel ? (a * b) / (a + b) : a + b;
    return numeric({
      prompt: `Resistors of ${a} Ω and ${b} Ω are joined in ${parallel ? 'parallel' : 'series'}. What is their equivalent resistance?`,
      hints: [parallel ? 'In parallel the reciprocals add: 1/R = 1/R₁ + 1/R₂.' : 'In series the resistances add.'],
      working: parallel
        ? [
            { title: 'Formula', text: '$R_p = \\dfrac{R_1R_2}{R_1 + R_2}$' },
            { title: 'Answer', text: `$R_p = \\dfrac{${a}\\times${b}}{${a} + ${b}} = ${n(Req)}\\,\\Omega$` },
          ]
        : [
            { title: 'Formula', text: '$R_s = R_1 + R_2$' },
            { title: 'Answer', text: `$R_s = ${a} + ${b} = ${n(Req)}\\,\\Omega$` },
          ],
      explanation: parallel ? 'A second path lets more current through, so the pair is smaller than either resistor.' : 'The same current passes through both, so their voltages, and resistances, add.',
      exact: Req,
      sig: 2,
      unit: 'Ω',
      errors: parallel
        ? [
            { value: a + b, mistake: 'Added them as in series', why: 'In parallel the reciprocals add, so the result is smaller than either.', misconceptionId: 'parallel-adds' },
            { value: (a + b) / (a * b), mistake: 'Stopped at 1/R', why: '(R₁ + R₂)/(R₁R₂) is 1/R_p; take the reciprocal.', misconceptionId: 'parallel-reciprocal-left' },
          ]
        : [{ value: (a * b) / (a + b), mistake: 'Used the parallel formula', why: 'In series the resistances simply add.', misconceptionId: 'series-uses-parallel' }],
    });
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    const parallel = q.prompt.includes('parallel');
    const els: Element[] = parallel
      ? [{ kind: 'V', id: 'E', pos: 'p', neg: '0', volts: 1 }, { kind: 'R', id: 'a', a: 'p', b: '0', ohms: a! }, { kind: 'R', id: 'b', a: 'p', b: '0', ohms: b! }]
      : [{ kind: 'V', id: 'E', pos: 'p', neg: '0', volts: 1 }, { kind: 'R', id: 'a', a: 'p', b: 'm', ohms: a! }, { kind: 'R', id: 'b', a: 'm', b: '0', ohms: b! }];
    return agrees(q, 1 / current(els, 'E'));
  },
};

export const mixedNetwork: Template<NumericQuestion> = {
  id: `${CHAPTER}.mixed-network`,
  chapterId: CHAPTER,
  conceptId: 'resistor-combination',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const R1 = rng.pick([2, 3, 4, 5]);
    const [R2, R3] = rng.pick(PAIRS);
    const E = rng.pick([6, 9, 12, 18]);
    const Rp = (R2 * R3) / (R2 + R3);
    const I = E / (R1 + Rp);
    return numeric({
      prompt: `In the circuit shown, an ideal cell of emf ${E} V drives a ${R1} Ω resistor R₁ in series with R₂ = ${R2} Ω and R₃ = ${R3} Ω, which are in parallel with each other. Find the current drawn from the cell.`,
      figure: {
        type: 'circuit',
        scene: 'mixed',
        params: {},
        labels: { E: `${E} V`, R1: `${R1} Ω`, R2: `${R2} Ω`, R3: `${R3} Ω` },
        ariaSummary: `A cell of ${E} V drives R₁ = ${R1} Ω in series with a parallel pair R₂ = ${R2} Ω and R₃ = ${R3} Ω.`,
      },
      hints: ['Replace R₂ and R₃ by one resistance first.', 'Then add R₁ and use I = ε/R.'],
      working: [
        { title: 'Parallel pair', text: `$R_p = \\dfrac{${R2}\\times${R3}}{${R2} + ${R3}} = ${n(Rp)}\\,\\Omega$` },
        { title: 'Total', text: `$R = ${R1} + ${n(Rp)} = ${n(R1 + Rp)}\\,\\Omega$` },
        { title: 'Answer', text: `$I = \\dfrac{${E}}{${n(R1 + Rp)}} = ${show(I, 2).tex}\\,\\text{A}$` },
      ],
      explanation: 'Reduce the network one step at a time: the parallel pair first, then the series total.',
      exact: I,
      sig: 2,
      unit: 'A',
      errors: [
        { value: E / (R1 + R2 + R3), mistake: 'Added all three resistances', why: 'R₂ and R₃ are in parallel; their combination is smaller than either.', misconceptionId: 'parallel-adds' },
        { value: E / (R1 + (R2 + R3) / (R2 * R3)), mistake: 'Used 1/R_p for the pair', why: '(R₂ + R₃)/(R₂R₃) is the reciprocal of the pair’s resistance.', misconceptionId: 'parallel-reciprocal-left' },
        { value: E / R1, mistake: 'Ignored the parallel pair', why: 'All the current that passes R₁ goes on through the pair.', misconceptionId: 'parallel-adds' },
      ],
    });
  },
  verify: (q) => {
    const [E, R1, R2, R3] = readNumbers(q.prompt);
    const els: Element[] = [
      { kind: 'V', id: 'E', pos: 'a', neg: '0', volts: E! },
      { kind: 'R', id: 'R1', a: 'a', b: 'p', ohms: R1! },
      { kind: 'R', id: 'R2', a: 'p', b: '0', ohms: R2! },
      { kind: 'R', id: 'R3', a: 'p', b: '0', ohms: R3! },
    ];
    return agrees(q, current(els, 'E'));
  },
};

export const combinationTemplates = [cellsSeries, cellsParallel, cellReversed, mixedGrouping, seriesParallel, mixedNetwork] as Template[];
