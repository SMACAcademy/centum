import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Labs for XII-3 on the `dccircuit` model (adapted from Lumen's current-electricity concept@2f04f77, rewritten for
 * Centum). Each lab is one circuit with its own variable names, so the bridge can use the textbook's R₁–R₄ while
 * the Kirchhoff circuit uses its own R₁–R₃. Every prediction is measured by the model and every challenge is
 * checked reachable (content.test.ts).
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Color = NonNullable<Variable['color']>;

const range = (id: string, key: string, symbol: string, name: string, meaning: string, unit: 'V' | 'ohm', min: number, max: number, step: number, color: Color): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding: { kind: 'state', key },
  control: { type: 'range', unit, min, max, step },
  group: 'primary',
  color,
});

const quantity = (id: string, symbol: string, name: string, meaning: string, unit: Quantity['unit'], digits: number, color: Color, headline = false): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result: id,
  format: { kind: 'number', digits },
  ...(unit ? { unit } : {}),
  color,
  ...(headline ? { headline } : {}),
});

const MODEL_PARAMS = { material: 'nichrome', network: 'series', cells: 'one', potCell: 'first', rcPhase: 'charge' } as const;

/** The discover lab: a real cell driving a load. */
const cellLab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.cell`,
  title: 'A real cell and its load',
  conceptIds: ['cell', 'cell-combination', 'power'],
  variables: [
    range('emf', 'emf', 'ε₁', 'Emf of cell 1', 'The cell’s emf: its terminal voltage when no current flows.', 'V', 0.5, 20, 0.1, 'angle'),
    range('intR', 'intR', 'r₁', 'Internal resistance of cell 1', 'The resistance of the cell’s own insides.', 'ohm', 0.1, 5, 0.1, 'cosine'),
    range('load', 'load', 'R', 'Load', 'The external resistance the cell drives.', 'ohm', 0.5, 50, 0.5, 'curve'),
    {
      id: 'cells',
      symbol: 'cells',
      name: 'How the cells are joined',
      meaning: 'One cell, or cells 1 and 2 in series, in series opposing, or in parallel.',
      binding: { kind: 'param', key: 'cells' },
      control: {
        type: 'choice',
        options: [
          { value: 'one', label: 'One cell' },
          { value: 'series', label: 'Series' },
          { value: 'opposing', label: 'Series, opposing' },
          { value: 'parallel', label: 'Parallel' },
        ],
      },
      group: 'primary',
      color: 'neutral',
    },
    range('emf2', 'emf2', 'ε₂', 'Emf of cell 2', 'The second cell, used when two cells are joined.', 'V', 0.5, 20, 0.1, 'angle'),
    range('intR2', 'intR2', 'r₂', 'Internal resistance of cell 2', 'The second cell’s own resistance.', 'ohm', 0.1, 5, 0.1, 'cosine'),
  ],
  quantities: [
    quantity('eqEmf', 'ε', 'Emf of the cell (or pair)', 'ε₁ for one cell; ε₁ + ε₂ in series; ε₁ − ε₂ opposing; (ε₁r₂ + ε₂r₁)/(r₁ + r₂) in parallel.', 'V', 2, 'angle'),
    quantity('eqR', 'r', 'Internal resistance of the cell (or pair)', 'r₁ for one cell; r₁ + r₂ in series; r₁r₂/(r₁ + r₂) in parallel.', 'ohm', 2, 'cosine'),
    quantity('cellI', 'I', 'Current in the load', 'ε/(R + r).', 'A', 3, 'sine', true),
    quantity('terminal', 'V', 'Terminal voltage', 'The voltage across the terminals, and so across R: ε − Ir.', 'V', 2, 'neutral', true),
    quantity('loadP', 'P_R', 'Power in the load', 'I²R, turned into heat in R.', 'W', 2, 'curve'),
    quantity('lostP', 'P_r', 'Power lost inside', 'I²r, heating the cells.', 'W', 2, 'cosine'),
    quantity('maxP', 'P_max', 'Most power the load could take', 'ε²/4r, when R = r.', 'W', 2, 'tangent'),
    { id: 'atMax', symbol: 'R = r?', name: 'Load matched to the cell', meaning: 'Whether R equals r, for the most power in the load.', result: 'atMax', format: { kind: 'label', labels: { '0': 'no', '1': 'yes: the most power' } }, color: 'tangent' },
    quantity('efficiency', 'η (%)', 'Share of the power reaching the load', 'R/(R + r), as a percentage.', undefined, 1, 'tangent'),
  ],
  equations: [
    {
      id: 'terminal-voltage',
      topic: 'cell',
      title: 'Terminal voltage',
      tokens: [{ kind: 'ref', id: 'terminal' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'eqEmf' }, { kind: 'op', value: '−' }, { kind: 'ref', id: 'cellI' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'eqR' }],
      reading: 'Part of the emf drives the current through the cell itself, so the more current is drawn, the lower the terminal voltage. With no current, V = ε.',
      assumptions: ['The emf and internal resistance stay constant'],
      discoverable: true,
    },
    {
      id: 'cell-current',
      topic: 'cell',
      title: 'Current from a cell',
      tokens: [{ kind: 'ref', id: 'cellI' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'eqEmf' }, { kind: 'op', value: '/' }, { kind: 'text', value: '(R + r)' }],
      reading: 'The emf drives the current through the load and through the inside of the cell, one after the other.',
      assumptions: ['A single loop'],
    },
    {
      id: 'max-power',
      topic: 'power',
      title: 'Most power into the load',
      tokens: [{ kind: 'ref', id: 'maxP' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'ε²' }, { kind: 'op', value: '/' }, { kind: 'text', value: '4r, when R = r' }],
      reading: 'A small load takes a large current but little voltage, a large load the reverse. The power in the load peaks when R = r, and then half the power is lost inside the cell.',
      assumptions: ['Fixed ε and r'],
    },
    {
      id: 'cells-series',
      topic: 'cell-combination',
      title: 'Cells in series',
      tokens: [{ kind: 'text', value: 'ε' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'ε₁ ± ε₂, r = r₁ + r₂' }],
      reading: 'Emfs add, or subtract if one cell is turned round; the internal resistances always add.',
      assumptions: ['The same current through both cells'],
    },
    {
      id: 'cells-parallel',
      topic: 'cell-combination',
      title: 'Cells in parallel',
      tokens: [{ kind: 'text', value: 'ε' }, { kind: 'op', value: '=' }, { kind: 'text', value: '(ε₁r₂ + ε₂r₁)' }, { kind: 'op', value: '/' }, { kind: 'text', value: '(r₁ + r₂)' }],
      reading: 'Two equal cells in parallel give the same emf with half the internal resistance. Unequal cells push a current round between them.',
      assumptions: ['r = r₁r₂/(r₁ + r₂)'],
    },
  ],
  simulation: { model: 'dccircuit', params: MODEL_PARAMS },
  visualization: {
    renderer: 'dccircuit',
    hint: 'Change the load and watch the terminal voltage fall below the emf as the current grows.',
    layers: [
      { id: 'cells', label: 'Cell and load' },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
  },
  modes: [
    { id: 'one-cell', label: 'One cell', description: 'Emf, internal resistance and the load', layers: ['cells', 'labels'], graphs: [], equations: ['terminal-voltage', 'cell-current', 'max-power'] },
    { id: 'two-cells', label: 'Two cells', description: 'Cells in series, opposed and in parallel', layers: ['cells', 'labels'], graphs: [], equations: ['cells-series', 'cells-parallel', 'terminal-voltage'] },
  ],
  defaultMode: 'one-cell',
  graphs: [],
  activities: {
    observe: [
      { id: 'big-current', prompt: 'Make the cell drive more than 3 A. What happens to the terminal voltage?', condition: { type: 'compare', quantity: 'cellI', op: 'gt', value: 3 } },
      { id: 'nearly-open', prompt: 'Make the load so large that 95% of the power reaches it: the terminal voltage is now close to the emf.', condition: { type: 'compare', quantity: 'efficiency', op: 'gt', value: 95 } },
      { id: 'matched', prompt: 'Find the load that takes the most power from the cell.', condition: { type: 'compare', quantity: 'atMax', op: 'eq', value: 1 } },
      { id: 'parallel-pair', prompt: 'Join two cells in parallel.', condition: { type: 'compare', quantity: 'cells', op: 'eq', value: 3 } },
    ],
    predict: [
      {
        id: 'smaller-load',
        question: 'A 6 V cell with r = 1 Ω drives a load that falls from 5 Ω to 1 Ω. What happens to the terminal voltage?',
        variable: 'load',
        from: 5,
        to: 1,
        quantity: 'terminal',
        options: ['increase', 'decrease', 'same'],
        mode: 'one-cell',
        given: { cells: 'one', emf: 6, intR: 1 },
        explanation: 'It falls from 5 V to 3 V. The current rises from 1 A to 3 A, so the drop Ir inside the cell rises from 1 V to 3 V.',
      },
      {
        id: 'larger-load-current',
        question: 'The same cell now drives a load rising from 2 Ω to 10 Ω. What happens to the current?',
        variable: 'load',
        from: 2,
        to: 10,
        quantity: 'cellI',
        options: ['increase', 'decrease', 'same'],
        mode: 'one-cell',
        given: { cells: 'one', emf: 6, intR: 1 },
        explanation: 'It falls from 2 A to about 0.55 A: I = ε/(R + r), and R + r has grown from 3 Ω to 11 Ω.',
      },
      {
        id: 'older-cell',
        question: 'As a cell ages its internal resistance grows from 0.5 Ω to 2 Ω. With a 6 V emf and a 4 Ω load, what happens to the terminal voltage?',
        variable: 'intR',
        from: 0.5,
        to: 2,
        quantity: 'terminal',
        options: ['increase', 'decrease', 'same'],
        mode: 'one-cell',
        given: { cells: 'one', emf: 6, load: 4 },
        explanation: 'It falls from about 5.3 V to 4.0 V: more of the emf is used inside the cell.',
      },
      {
        id: 'series-second-cell',
        question: 'Two cells are in series. The second cell’s emf rises from 1.5 V to 3 V. What happens to the combined emf?',
        variable: 'emf2',
        from: 1.5,
        to: 3,
        quantity: 'eqEmf',
        options: ['increase', 'decrease', 'same'],
        mode: 'two-cells',
        given: { cells: 'series', emf: 6 },
        explanation: 'In series the emfs add, so the combined emf rises by 1.5 V, from 7.5 V to 9 V.',
      },
    ],
    experiment: {
      title: 'Terminal voltage against current',
      instructions: 'With one cell, record the current and the terminal voltage for loads of 1, 2, 5, 10 and 20 Ω.',
      columns: ['load', 'cellI', 'terminal'],
      minRows: 4,
      discovery: {
        question: 'Each extra ampere drawn lowers the terminal voltage by the same amount. What is that amount?',
        choices: [
          { id: 'internal', label: 'The internal resistance r, in volts per ampere', correct: true },
          { id: 'load', label: 'The load R', correct: false },
          { id: 'emf', label: 'The emf ε', correct: false },
          { id: 'nothing', label: 'Nothing: V stays equal to ε', correct: false },
        ],
        reveals: 'terminal-voltage',
        insight: 'V = ε − Ir: on a V–I graph a straight line meeting the V axis at ε, with slope −r.',
      },
    },
    explain: [
      { id: 'now', title: 'What the cell is doing', body: 'An emf of {{eqEmf}} with internal resistance {{eqR}} drives {{cellI}}. The terminal voltage is {{terminal}}: the load takes {{loadP}} and {{lostP}} heats the cell.' },
      { id: 'matched-load', title: 'The most power', body: 'The load now equals the internal resistance, so it takes the most it can, {{maxP}}, and only {{efficiency}} per cent of the power reaches it.', when: { type: 'compare', quantity: 'atMax', op: 'eq', value: 1 } },
      { id: 'exam', title: 'In the exam', body: 'Write $V = \\varepsilon - Ir$, substitute with units, and give V with its unit. Here V = {{terminal}}.' },
    ],
    challenges: [
      {
        id: 'most-power',
        title: 'The most power',
        prompt: 'A cell of 6 V and r = 1.5 Ω. Choose the load that takes the most power.',
        goal: { type: 'compare', quantity: 'atMax', op: 'eq', value: 1 },
        hint: 'Try loads on either side and compare the power in the load.',
        success: 'R = r = 1.5 Ω: the load takes ε²/4r = 6 W, and the cell wastes as much inside.',
        controls: ['load'],
        given: { cells: 'one', emf: 6, intR: 1.5 },
        mode: 'one-cell',
      },
      {
        id: 'target-voltage',
        title: 'A set terminal voltage',
        prompt: 'A cell of 9 V and r = 1 Ω. Choose the load that makes the terminal voltage 7.5 V.',
        goal: { type: 'compare', quantity: 'terminal', op: 'eq', value: 7.5, tolerance: 0.01 },
        hint: 'The drop inside is 1.5 V, so the current is 1.5 A. What load gives that?',
        success: 'R = 5 Ω: I = 9/6 = 1.5 A and V = 9 − 1.5 × 1 = 7.5 V.',
        controls: ['load'],
        given: { cells: 'one', emf: 9, intR: 1 },
        mode: 'one-cell',
      },
    ],
  },
  watch: [
    { narration: 'A 6 V cell with an internal resistance of 1 Ω drives a 5 Ω load.', set: { cells: 'one', emf: 6, intR: 1, load: 5 }, mode: 'one-cell' },
    { narration: 'The current is $I = \\varepsilon/(R + r) = 6/6 = 1\\,\\text{A}$.', set: {} },
    { narration: 'The cell loses $Ir = 1\\,\\text{V}$ inside, so the terminal voltage is $5\\,\\text{V}$, not 6 V.', set: {} },
    { narration: 'Lower the load to 1 Ω: the current rises to 3 A and the terminal voltage falls to 3 V.', set: { load: 1 } },
    { narration: 'At R = r the load takes the most power, $\\varepsilon^2/4r = 9\\,\\text{W}$.', set: { load: 1 } },
    { narration: 'Two equal cells in parallel keep the emf but halve the internal resistance.', set: { cells: 'parallel', emf: 6, emf2: 6, intR: 1, intR2: 1, load: 5 }, mode: 'two-cells' },
  ],
  examForm: [
    { title: 'Formula', md: '$I = \\dfrac{\\varepsilon}{R + r}$, then $V = \\varepsilon - Ir$' },
    { title: 'Substitution', md: '$I = \\dfrac{6\\,\\text{V}}{5\\,\\Omega + 1\\,\\Omega} = 1\\,\\text{A}$; $V = 6 - 1\\times1 = 5\\,\\text{V}$' },
    { title: 'Answer', md: 'Terminal voltage $5\\,\\text{V}$ (with its unit).' },
  ],
};

/** Kirchhoff’s two loops. */
const kirchhoffLab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.kirchhoff`,
  title: 'Two loops by Kirchhoff’s rules',
  conceptIds: ['kirchhoff'],
  variables: [
    range('e1', 'emf', 'ε₁', 'Left cell', 'The cell in the left branch, + towards the top junction.', 'V', 0.5, 20, 0.5, 'angle'),
    range('e2', 'emf2', 'ε₂', 'Right cell', 'The cell in the right branch, + towards the top junction.', 'V', 0.5, 20, 0.5, 'angle'),
    range('r1', 'r1', 'R₁', 'Left resistor', 'In series with the left cell.', 'ohm', 1, 100, 1, 'curve'),
    range('r2', 'r2', 'R₂', 'Right resistor', 'In series with the right cell.', 'ohm', 1, 100, 1, 'curve'),
    range('r3', 'r3', 'R₃', 'Middle resistor', 'The branch both loops share.', 'ohm', 1, 100, 1, 'curve'),
  ],
  quantities: [
    quantity('kI1', 'I₁', 'Current up the left branch', 'Towards the top junction; negative means it flows down.', 'A', 3, 'sine'),
    quantity('kI2', 'I₂', 'Current up the right branch', 'Towards the top junction; negative means the right cell is being charged.', 'A', 3, 'sine'),
    quantity('kI3', 'I₃', 'Current down the middle', 'Through R₃, shared by both loops.', 'A', 3, 'sine', true),
    quantity('kNode', 'V_top', 'Potential of the top junction', 'Above the bottom wire: I₃R₃.', 'V', 2, 'neutral'),
  ],
  equations: [
    {
      id: 'junction-rule',
      topic: 'kirchhoff',
      title: 'Junction rule',
      tokens: [{ kind: 'ref', id: 'kI1' }, { kind: 'op', value: '+' }, { kind: 'ref', id: 'kI2' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'kI3' }],
      reading: 'Charge does not pile up at a junction: what flows in flows out.',
      assumptions: ['Steady currents'],
      discoverable: true,
    },
    {
      id: 'loop-left',
      topic: 'kirchhoff',
      title: 'Loop rule, left loop',
      tokens: [{ kind: 'ref', id: 'e1' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'kI1' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'r1' }, { kind: 'op', value: '+' }, { kind: 'ref', id: 'kI3' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'r3' }],
      reading: 'Round the loop the rise through the cell equals the drops across the resistors.',
      assumptions: ['Ideal cells in this circuit'],
    },
    {
      id: 'loop-right',
      topic: 'kirchhoff',
      title: 'Loop rule, right loop',
      tokens: [{ kind: 'ref', id: 'e2' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'kI2' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'r2' }, { kind: 'op', value: '+' }, { kind: 'ref', id: 'kI3' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'r3' }],
      reading: 'The same rule round the right loop. Three equations fix the three currents.',
      assumptions: ['Ideal cells in this circuit'],
    },
  ],
  simulation: { model: 'dccircuit', params: MODEL_PARAMS },
  visualization: {
    renderer: 'dccircuit',
    hint: 'Change a cell or a resistor and watch all three currents adjust together.',
    layers: [
      { id: 'kirchhoff', label: 'Two loops' },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
  },
  modes: [{ id: 'two-loops', label: 'Two loops', description: 'Junction and loop rules', layers: ['kirchhoff', 'labels'], graphs: [], equations: ['junction-rule', 'loop-left', 'loop-right'] }],
  defaultMode: 'two-loops',
  graphs: [],
  activities: {
    observe: [
      { id: 'charged', prompt: 'Make the right cell be charged: its current must flow down, against its arrow.', condition: { type: 'compare', quantity: 'kI2', op: 'lt', value: 0 } },
      { id: 'big-middle', prompt: 'Make more than 1 A flow down the middle branch.', condition: { type: 'compare', quantity: 'kI3', op: 'gt', value: 1 } },
    ],
    predict: [
      {
        id: 'stronger-left',
        question: 'With R₁ = 10 Ω, R₂ = 20 Ω, R₃ = 30 Ω and ε₂ = 2 V, the left cell rises from 4 V to 12 V. What happens to the current in the middle branch?',
        variable: 'e1',
        from: 4,
        to: 12,
        quantity: 'kI3',
        options: ['increase', 'decrease', 'same'],
        given: { e2: 2, r1: 10, r2: 20, r3: 30 },
        explanation: 'It increases: a larger ε₁ pushes more current into the top junction, and some of it goes down through R₃.',
      },
      {
        id: 'bigger-middle',
        question: 'With ε₁ = 6 V, ε₂ = 2 V, R₁ = 10 Ω and R₂ = 20 Ω, the middle resistor rises from 10 Ω to 60 Ω. What happens to the current through it?',
        variable: 'r3',
        from: 10,
        to: 60,
        quantity: 'kI3',
        options: ['increase', 'decrease', 'same'],
        given: { e1: 6, e2: 2, r1: 10, r2: 20 },
        explanation: 'It decreases: a larger R₃ lets less current through, even though the top junction’s potential rises.',
      },
    ],
    experiment: {
      title: 'Currents at the top junction',
      instructions: 'Record I₁, I₂ and I₃ for four different settings of the cells.',
      columns: ['e1', 'kI1', 'kI2', 'kI3'],
      minRows: 4,
      discovery: {
        question: 'In every row, how are I₁, I₂ and I₃ related?',
        choices: [
          { id: 'junction', label: 'I₁ + I₂ = I₃', correct: true },
          { id: 'equal', label: 'I₁ = I₂ = I₃', correct: false },
          { id: 'product', label: 'I₁ × I₂ = I₃', correct: false },
          { id: 'none', label: 'There is no pattern', correct: false },
        ],
        reveals: 'junction-rule',
        insight: 'The junction rule: whatever flows into the top junction flows out of it.',
      },
    },
    explain: [
      { id: 'now', title: 'The three currents', body: 'I₁ = {{kI1}}, I₂ = {{kI2}} and I₃ = {{kI3}}; the top junction sits at {{kNode}}. A negative current flows against its arrow.' },
      { id: 'charging', title: 'A cell being charged', body: 'I₂ is negative: the left cell is pushing current backwards through the right cell, charging it.', when: { type: 'compare', quantity: 'kI2', op: 'lt', value: 0 } },
      { id: 'exam', title: 'In the exam', body: 'Write the junction equation, then one loop equation for each loop, then solve. Here I₃ = {{kI3}}.' },
    ],
    challenges: [
      {
        id: 'idle-cell',
        title: 'An idle cell',
        prompt: 'With ε₁ = 12 V, R₁ = 2 Ω, R₂ = 3 Ω and R₃ = 6 Ω, choose ε₂ so that no current flows through the right cell.',
        goal: { type: 'compare', quantity: 'kI2', op: 'eq', value: 0, tolerance: 0.01 },
        hint: 'With I₂ = 0 the left loop alone gives I₁ = I₃ = 12/(2 + 6) A. What is the potential of the top junction then?',
        success: 'ε₂ = 9 V: I₃ = 1.5 A, so the top junction sits at 1.5 × 6 = 9 V, exactly ε₂, and the right cell has nothing to push.',
        controls: ['e2'],
        given: { e1: 12, r1: 2, r2: 3, r3: 6 },
      },
    ],
  },
  watch: [
    { narration: 'Two cells feed a shared middle resistor. Each branch current has an arrow towards the top junction.', set: { e1: 10, e2: 4, r1: 2, r2: 2, r3: 4 } },
    { narration: 'Junction rule at the top: $I_1 + I_2 = I_3$.', set: {} },
    { narration: 'Left loop: $10 = 2I_1 + 4I_3$. Right loop: $4 = 2I_2 + 4I_3$.', set: {} },
    { narration: 'Solving gives $I_3 = 1.4\\,\\text{A}$, $I_1 = 2.2\\,\\text{A}$ and $I_2 = -0.8\\,\\text{A}$: the right cell is being charged.', set: {} },
    { narration: 'Raise ε₂ to 9 V and the right cell now helps: $I_2$ turns positive.', set: { e2: 9 } },
    { narration: 'Whatever the values, the three currents always satisfy the junction rule.', set: {} },
  ],
  examForm: [
    { title: 'Junction', md: '$I_1 + I_2 = I_3$' },
    { title: 'Loops', md: '$\\varepsilon_1 = I_1R_1 + I_3R_3$ and $\\varepsilon_2 = I_2R_2 + I_3R_3$' },
    { title: 'Answer', md: 'Solve the three equations and state each current with its direction.' },
  ],
};

/**
 * The Wheatstone bridge with the textbook’s labels. The model’s keys are Lumen’s (r1 = AB, r2 = BC, r3 = AD,
 * box = DC), so the variables are named R₂ = AB, R₄ = BC, R₁ = AD and R₃ = DC, and R₃ is the adjustable arm.
 */
const bridgeLab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.bridge`,
  title: 'Balancing a Wheatstone bridge',
  conceptIds: ['wheatstone'],
  variables: [
    range('rAD', 'r3', 'R₁', 'Arm AD', 'A known resistance.', 'ohm', 1, 100, 1, 'curve'),
    range('rAB', 'r1', 'R₂', 'Arm AB', 'A known resistance.', 'ohm', 1, 100, 1, 'curve'),
    range('rDC', 'box', 'R₃', 'Arm DC (adjustable)', 'The arm you change until the galvanometer reads zero.', 'ohm', 0.5, 200, 0.5, 'secant'),
    range('rBC', 'r2', 'R₄', 'Arm BC (unknown)', 'The resistance to be found.', 'ohm', 1, 100, 1, 'curve'),
    range('emf', 'emf', 'ε', 'Cell', 'The cell across A and C.', 'V', 0.5, 20, 0.5, 'angle'),
  ],
  quantities: [
    quantity('bridgeIg', 'I_g', 'Galvanometer current', 'From B to D; zero at balance.', 'mA', 3, 'secant', true),
    { id: 'bridgeBalanced', symbol: 'balanced?', name: 'Balanced', meaning: 'Whether R₂/R₁ = R₄/R₃.', result: 'bridgeBalanced', format: { kind: 'label', labels: { '0': 'no', '1': 'yes: G reads zero' } }, color: 'tangent' },
    quantity('balancingS', 'R₃ for balance', 'R₃ that would balance', 'R₄R₁/R₂.', 'ohm', 1, 'tangent'),
  ],
  equations: [
    {
      id: 'balance',
      topic: 'wheatstone',
      title: 'Balanced bridge',
      tokens: [{ kind: 'text', value: 'R₂/R₁' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'R₄/R₃' }],
      reading: 'B and D are at the same potential exactly when R₂/R₁ = R₄/R₃, so nothing flows through the galvanometer, whatever the cell and whatever the galvanometer’s resistance.',
      assumptions: ['R₂ = AB, R₄ = BC, R₁ = AD, R₃ = DC'],
      discoverable: true,
    },
  ],
  simulation: { model: 'dccircuit', params: MODEL_PARAMS },
  visualization: {
    renderer: 'dccircuit',
    hint: 'Change R₃ until the galvanometer reads zero.',
    layers: [
      { id: 'wheatstone', label: 'Wheatstone bridge' },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
  },
  modes: [{ id: 'bridge', label: 'Bridge', description: 'Find the balance', layers: ['wheatstone', 'labels'], graphs: [], equations: ['balance'] }],
  defaultMode: 'bridge',
  graphs: [],
  activities: {
    observe: [
      { id: 'balanced', prompt: 'Change R₃ until the galvanometer reads zero.', condition: { type: 'compare', quantity: 'bridgeBalanced', op: 'eq', value: 1 } },
      { id: 'reversed', prompt: 'Make the galvanometer current flow from D to B (a negative reading).', condition: { type: 'compare', quantity: 'bridgeIg', op: 'lt', value: 0 } },
    ],
    predict: [
      {
        id: 'cell-doubled',
        question: 'The bridge is balanced with R₁ = 10 Ω, R₂ = 20 Ω, R₃ = 15 Ω and R₄ = 30 Ω. The cell is raised from 2 V to 10 V. What happens to the galvanometer reading?',
        variable: 'emf',
        from: 2,
        to: 10,
        quantity: 'bridgeIg',
        options: ['increase', 'decrease', 'same'],
        given: { rAD: 10, rAB: 20, rDC: 15, rBC: 30 },
        explanation: 'It stays at zero. The balance depends only on the ratios of the arms, not on the cell.',
      },
      {
        id: 'r3-up',
        question: 'From that balance, R₃ is raised from 15 Ω to 30 Ω. What happens to the current from B to D?',
        variable: 'rDC',
        from: 15,
        to: 30,
        quantity: 'bridgeIg',
        options: ['increase', 'decrease', 'same'],
        given: { rAD: 10, rAB: 20, rBC: 30, emf: 6 },
        explanation: 'It decreases below zero: D rises above B, so current now flows from D to B through the galvanometer.',
      },
    ],
    experiment: {
      title: 'Finding the balance',
      instructions: 'Keep R₁, R₂ and R₄ fixed. Record I_g for several values of R₃ on either side of the balance.',
      columns: ['rDC', 'bridgeIg'],
      minRows: 4,
      discovery: {
        question: 'I_g changes sign at one value of R₃. Which condition holds there?',
        choices: [
          { id: 'ratio', label: 'R₂/R₁ = R₄/R₃', correct: true },
          { id: 'opposite', label: 'R₁ = R₄ and R₂ = R₃', correct: false },
          { id: 'sum', label: 'R₁ + R₂ = R₃ + R₄', correct: false },
          { id: 'cell', label: 'It depends on the cell', correct: false },
        ],
        reveals: 'balance',
        insight: 'At balance the ratios of the arms on either side are equal, and the unknown is R₄ = R₃R₂/R₁.',
      },
    },
    explain: [
      { id: 'now', title: 'The galvanometer', body: 'The galvanometer carries {{bridgeIg}}. R₃ = {{balancingS}} would balance the bridge.' },
      { id: 'at-balance', title: 'Balanced', body: 'B and D are at the same potential, so no current flows through G, whatever the cell.', when: { type: 'compare', quantity: 'bridgeBalanced', op: 'eq', value: 1 } },
      { id: 'exam', title: 'In the exam', body: 'Label A, B, C, D, all four arms, G and the cell, then write $R_2/R_1 = R_4/R_3$. R₃ for balance here: {{balancingS}}.' },
    ],
    challenges: [
      {
        id: 'balance-it',
        title: 'Balance the bridge',
        prompt: 'With R₁ = 20 Ω, R₂ = 40 Ω and an unknown R₄ = 50 Ω, choose R₃ to balance the bridge.',
        goal: { type: 'compare', quantity: 'bridgeBalanced', op: 'eq', value: 1 },
        hint: 'At balance R₃ = R₄R₁/R₂.',
        success: 'R₃ = 50 × 20/40 = 25 Ω, and the galvanometer reads zero.',
        controls: ['rDC'],
        given: { rAD: 20, rAB: 40, rBC: 50, emf: 6 },
      },
    ],
  },
  watch: [
    { narration: 'The bridge: R₂ from A to B, R₄ from B to C, R₁ from A to D and R₃ from D to C, with a galvanometer from B to D.', set: { rAD: 10, rAB: 20, rBC: 30, rDC: 40, emf: 6 } },
    { narration: 'B and D are at different potentials, so the galvanometer deflects.', set: {} },
    { narration: 'Lower R₃ to 15 Ω. Now $R_2/R_1 = 2 = R_4/R_3$ and the galvanometer reads zero.', set: { rDC: 15 } },
    { narration: 'Change the cell: the bridge stays balanced, because only the ratios matter.', set: { emf: 12 } },
    { narration: 'In practice R₄ is unknown and R₃ is adjusted to balance: $R_4 = R_3R_2/R_1$.', set: {} },
    { narration: 'Lower R₃ below the balance, to 10 Ω: D falls below B and the galvanometer current reverses, now flowing from B to D.', set: { rDC: 10 } },
  ],
  examForm: [
    { title: 'Condition', md: '$\\dfrac{R_2}{R_1} = \\dfrac{R_4}{R_3}$, with $I_g = 0$' },
    { title: 'Unknown arm', md: '$R_4 = R_3\\dfrac{R_2}{R_1}$' },
    { title: 'Diagram', md: 'Label A, B, C, D, the four arms, the galvanometer G and the cell.' },
  ],
};

export const labs: LabSpec[] = [cellLab, kirchhoffLab, bridgeLab];
