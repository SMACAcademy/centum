/** Test-only fixtures: a tiny model and a lab spec that passes every check. */
import type { SimulationModel } from './model';
import type { LabSpec } from './spec/schema';

/** y = k·x with x in [0, 10] (state) and k in [1, 3] (param). */
export const lineModel: SimulationModel<{ x: number }, { k: number }, { y: number; x: number }> = {
  id: 'line',
  defaultParams: { k: 1 },
  outputs: ['y', 'x'],
  stateVariables: ['x'],
  initialize: () => ({ x: 2 }),
  advance: (s) => s,
  step: (s) => s,
  derive: (s, p) => ({ y: p.k * s.x, x: s.x }),
  getVariable: (s) => s.x,
  setVariable: (_s, _id, v) => ({ x: v }),
};

export function lineLab(): LabSpec {
  return {
    schemaVersion: 1,
    id: 'phy12-99.lab.demo',
    title: 'Line',
    conceptIds: ['speed'],
    variables: [
      { id: 'x', symbol: 'x', name: 'x', meaning: 'input', binding: { kind: 'state', key: 'x' }, control: { type: 'range', unit: 'm', min: 0, max: 10, step: 0.5 }, group: 'primary' },
      { id: 'k', symbol: 'k', name: 'k', meaning: 'slope', binding: { kind: 'param', key: 'k' }, control: { type: 'range', unit: 'm', min: 1, max: 3, step: 0.5 }, group: 'primary' },
    ],
    quantities: [{ id: 'y', symbol: 'y', name: 'y', meaning: 'output', result: 'y', format: { kind: 'number', digits: 2 }, color: 'curve' }],
    equations: [{ id: 'eq', title: 'Line', tokens: [{ kind: 'ref', id: 'y' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'x' }], reading: 'y equals k x', topic: 'speed', assumptions: [] }],
    simulation: { model: 'line', params: {} },
    visualization: { renderer: 'line', layers: [{ id: 'main', label: 'Main' }] },
    modes: [{ id: 'basic', label: 'Basic', description: 'Basic', layers: ['main'], graphs: [], equations: ['eq'] }],
    defaultMode: 'basic',
    graphs: [],
    activities: {
      observe: [{ id: 'big', prompt: 'Make y large.', condition: { type: 'compare', quantity: 'y', op: 'gt', value: 5 } }],
      predict: [{ id: 'grow', question: 'x goes up; y?', variable: 'x', from: 1, to: 4, quantity: 'y', options: ['increase', 'decrease', 'same'], explanation: 'y = kx.' }],
      experiment: { title: 'Table', instructions: 'Record.', columns: ['y'], minRows: 3, discovery: { question: 'Law?', choices: [{ id: 'a', label: 'y ∝ x', correct: true }, { id: 'b', label: 'y ∝ 1/x', correct: false }], reveals: 'eq', insight: 'Straight line.' } },
      explain: [{ id: 'e', title: 'Now', body: 'y is {{y}}.' }],
      challenges: [{ id: 'hit', title: 'Hit 24', prompt: 'Make y = 24.', goal: { type: 'compare', quantity: 'y', op: 'eq', value: 24, tolerance: 0.01 }, hint: 'Both sliders.', success: 'Done.', controls: ['x', 'k'] }],
    },
    watch: [{ narration: 'Start with $x = 2$.', set: { x: 2 } }],
    examForm: [{ title: 'Formula', md: '$y = kx$' }],
  };
}
