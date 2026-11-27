import type { LabSpec } from '@centum/content-schema';

/**
 * Test-only demo lab (centum-fixture): one cell with internal resistance driving a load, on the dccircuit model's
 * `cells` layer. It exercises Watch, Play and every activity in unit and browser tests before a real chapter exists.
 * It is filed under the demo chapter's `speed` concept only because the fixture has no circuit concept.
 */
export const demoLab: LabSpec = {
  schemaVersion: 1,
  id: 'phy12-99.lab.demo',
  title: 'A cell and its load',
  conceptIds: ['speed'],
  variables: [
    { id: 'emf', symbol: 'E', name: 'EMF', meaning: 'The push of the cell when no current flows.', binding: { kind: 'state', key: 'emf' }, control: { type: 'range', unit: 'V', min: 1, max: 12, step: 0.5 }, group: 'primary', color: 'sine' },
    { id: 'intR', symbol: 'r', name: 'Internal resistance', meaning: 'The resistance inside the cell itself.', binding: { kind: 'state', key: 'intR' }, control: { type: 'range', unit: 'ohm', min: 0.5, max: 4, step: 0.5 }, group: 'primary', color: 'angle' },
    { id: 'load', symbol: 'R', name: 'Load', meaning: 'The resistance connected across the cell.', binding: { kind: 'state', key: 'load' }, control: { type: 'range', unit: 'ohm', min: 1, max: 20, step: 1 }, group: 'primary', color: 'curve' },
  ],
  quantities: [
    { id: 'current', symbol: 'I', name: 'Current', meaning: 'The current through the load and the cell.', result: 'cellI', format: { kind: 'number', digits: 2 }, unit: 'A', color: 'sine', headline: true },
    { id: 'terminal', symbol: 'V', name: 'Terminal voltage', meaning: 'The voltage across the cell terminals, which is also across the load.', result: 'terminal', format: { kind: 'number', digits: 2 }, unit: 'V', color: 'curve', headline: true },
    { id: 'power', symbol: 'P', name: 'Power in the load', meaning: 'The power the load takes.', result: 'loadP', format: { kind: 'number', digits: 2 }, unit: 'W', color: 'angle' },
  ],
  equations: [
    {
      id: 'eq-current',
      title: 'Current from a real cell',
      tokens: [{ kind: 'ref', id: 'current' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'emf' }, { kind: 'op', value: '/' }, { kind: 'text', value: '(' }, { kind: 'ref', id: 'load' }, { kind: 'op', value: '+' }, { kind: 'ref', id: 'intR' }, { kind: 'text', value: ')' }],
      reading: 'The current is the EMF divided by the total resistance, outside and inside the cell.',
      topic: 'cells',
      assumptions: ['steady current', 'the connecting wires have no resistance'],
    },
    {
      id: 'eq-terminal',
      title: 'Terminal voltage',
      tokens: [{ kind: 'ref', id: 'terminal' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'emf' }, { kind: 'op', value: '−' }, { kind: 'ref', id: 'current' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'intR' }],
      reading: 'The terminal voltage is the EMF less the volts lost inside the cell.',
      topic: 'cells',
      assumptions: ['the cell is giving out current'],
      discoverable: true,
    },
  ],
  simulation: { model: 'dccircuit', params: { cells: 'one' } },
  visualization: {
    renderer: 'dccircuit',
    layers: [
      { id: 'cells', label: 'Cell and load' },
      { id: 'labels', label: 'Worked numbers', optional: true },
    ],
    hint: 'Move the sliders and watch the current and the terminal voltage.',
  },
  modes: [
    { id: 'circuit', label: 'Circuit', description: 'The cell and its load', layers: ['cells'], graphs: [], equations: ['eq-current', 'eq-terminal'] },
    { id: 'numbers', label: 'With numbers', description: 'The circuit with the worked numbers', layers: ['cells', 'labels'], graphs: [], equations: ['eq-current', 'eq-terminal'] },
  ],
  defaultMode: 'circuit',
  graphs: [],
  activities: {
    observe: [
      { id: 'big-load', prompt: 'Make the load 15 Ω or more. The terminal voltage comes close to the EMF.', hint: 'Drag the load slider to the right.', condition: { type: 'compare', quantity: 'load', op: 'gte', value: 15 } },
      { id: 'small-load', prompt: 'Now make the load 2 Ω or less. More volts are lost inside the cell.', condition: { type: 'compare', quantity: 'load', op: 'lte', value: 2 } },
    ],
    predict: [
      {
        id: 'more-load',
        question: 'The load goes up from 2 Ω to 10 Ω. What happens to the current?',
        variable: 'load',
        from: 2,
        to: 10,
        quantity: 'cellI',
        options: ['increase', 'decrease', 'same'],
        explanation: 'The total resistance $R + r$ grows, so the same EMF drives a smaller current.',
      },
    ],
    experiment: {
      title: 'Terminal voltage table',
      instructions: 'Set three different loads and record each one.',
      columns: ['load', 'current', 'terminal'],
      minRows: 3,
      discovery: {
        question: 'How does the terminal voltage depend on the current?',
        choices: [
          { id: 'drop', label: 'It is the EMF less I times r', correct: true },
          { id: 'equal', label: 'It always equals the EMF', correct: false },
          { id: 'rise', label: 'It rises as the current rises', correct: false },
        ],
        reveals: 'eq-terminal',
        insight: 'Each ampere loses r volts inside the cell, so V = E − Ir.',
      },
    },
    explain: [
      { id: 'now', title: 'Where the volts go', body: 'Right now the cell drives {{current}} and the terminal voltage is {{terminal}}.' },
      { id: 'short', title: 'A small load', body: 'With a small load most of the EMF is lost inside the cell.', when: { type: 'compare', quantity: 'load', op: 'lte', value: 2 } },
    ],
    challenges: [
      {
        id: 'nine-volts',
        title: 'Exactly 9 V',
        prompt: 'With a 12 V cell, make the terminal voltage exactly 9 V.',
        goal: { type: 'compare', quantity: 'terminal', op: 'eq', value: 9, tolerance: 0.01 },
        hint: 'A quarter of the EMF must be lost inside, so make R three times r.',
        success: 'R = 3r puts three quarters of the EMF across the load.',
        controls: ['intR', 'load'],
        given: { emf: 12 },
      },
    ],
  },
  watch: [
    { narration: 'A real cell has an EMF $E$ and an internal resistance $r$. Here $E = 6$ V, $r = 1\\ \\Omega$ and the load is $5\\ \\Omega$.', set: { emf: 6, intR: 1, load: 5 }, mode: 'circuit' },
    { narration: 'Make the load small: the current grows, and more volts are lost inside the cell, so $V = E - Ir$ falls.', set: { load: 2 }, mode: 'numbers' },
  ],
  examForm: [
    { title: 'Current', md: '$I = \\dfrac{E}{R + r} = \\dfrac{6}{5 + 1} = 1\\ \\text{A}$' },
    { title: 'Terminal voltage', md: '$V = E - Ir = 6 - 1 \\times 1 = 5\\ \\text{V}$' },
  ],
};
