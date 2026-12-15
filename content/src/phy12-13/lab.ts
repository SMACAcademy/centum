import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The XII-13 Discover lab on the `nucleus` model (adapted from Lumen's nucleus lessons, re-checked against the 2026-27
 * text and rewritten for Centum). It keeps to the CBSE part of the chapter: size and density, mass defect and binding
 * energy, the binding-energy curve, and the energy of fission and of fusion in the Sun. The model's decay, emission
 * and chain-reaction views are left out with their controls and readouts (radioactivity is NCERT-only in 2026-27),
 * and so is its deuterium–tritium reaction, which the reprint does not use; the `reaction` (Q picture) layer is left
 * out too, as the brief lists the layers this lab may use. The curve's `reactions` layer draws fission and the Sun's
 * 4 ¹H → ⁴He (the D–T arrows only for the unoffered D–T reaction; examiner ruling R2-03). The dashed model curve is
 * flat-topped and highest near A = 61; every line here gives the reprint's peak, near A = 56 (R2-04).
 *
 * Flag: below A = 10 the model curve fails (curveRough = 1), so curvePerNucleon has an `unavailable` rule there and
 * the curve view's Explain card, which fills it, needs curveRough = 0. The size and binding cards fill no flagged
 * readout, so they are not gated on it (curveA is the curve view's control).
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Condition = NonNullable<LabSpec['activities']['explain'][number]['when']>;
type Color = NonNullable<Variable['color']>;

const quantity = (id: string, symbol: string, name: string, meaning: string, unit: Quantity['unit'], format: Quantity['format'], color: Color, extra: Pick<Partial<Quantity>, 'headline' | 'highlight' | 'unavailable'> = {}): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result: id,
  format,
  ...(unit ? { unit } : {}),
  color,
  ...extra,
});

const num = (digits: number): Quantity['format'] => ({ kind: 'number', digits });
const INT: Quantity['format'] = { kind: 'integer' };
const is = (q: string, value: number): Condition => ({ type: 'compare', quantity: q, op: 'eq', value });
const SMOOTH = is('curveRough', 0);
const inMode = (mode: string): Condition => ({ type: 'mode', is: mode });
/** The curve view's card fills curvePerNucleon, which is unavailable while curveRough = 1. */
const smoothIn = (mode: string): Condition => ({ type: 'all', conditions: [SMOOTH, inMode(mode)] });

const nuclideOption = (value: number, label: string) => ({ value, label });

const nucleusLab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.nucleus`,
  title: 'Inside the nucleus: size, binding and energy',
  conceptIds: ['composition', 'nuclear-size', 'mass-defect', 'binding-curve', 'q-value', 'fission', 'fusion'],
  variables: [
    {
      id: 'nuclide',
      symbol: 'A',
      name: 'Nucleus',
      meaning: 'The nucleus studied, by its mass number. Its atomic mass comes from standard mass tables.',
      binding: { kind: 'param', key: 'nuclide' },
      control: {
        type: 'choice',
        options: [
          nuclideOption(1, 'Hydrogen-1 (A = 1)'),
          nuclideOption(2, 'Deuterium (A = 2)'),
          nuclideOption(4, 'Helium-4 (A = 4)'),
          nuclideOption(7, 'Lithium-7 (A = 7)'),
          nuclideOption(12, 'Carbon-12 (A = 12)'),
          nuclideOption(16, 'Oxygen-16 (A = 16)'),
          nuclideOption(40, 'Calcium-40 (A = 40)'),
          nuclideOption(56, 'Iron-56 (A = 56)'),
          nuclideOption(92, 'Krypton-92 (A = 92)'),
          nuclideOption(141, 'Barium-141 (A = 141)'),
          nuclideOption(208, 'Lead-208 (A = 208)'),
          nuclideOption(235, 'Uranium-235 (A = 235)'),
          nuclideOption(238, 'Uranium-238 (A = 238)'),
        ],
      },
      group: 'primary',
      color: 'neutral',
    },
    {
      id: 'curveA',
      symbol: 'A',
      name: 'Marker on the curve',
      meaning: 'A mass number on the binding-energy curve; the marker reads the model curve there.',
      binding: { kind: 'state', key: 'curveA' },
      control: { type: 'range', unit: '1', min: 4, max: 240, step: 1, presets: [20, 56, 236] },
      group: 'primary',
      color: 'tangent',
    },
    {
      id: 'reaction',
      symbol: 'reaction',
      name: 'Reaction',
      meaning: 'The nuclear reaction whose energy is worked out from the masses of its two sides.',
      binding: { kind: 'param', key: 'reaction' },
      control: {
        type: 'choice',
        options: [
          { value: 'fission', label: 'Fission of uranium-235 by a slow neutron' },
          { value: 'sun', label: 'Hydrogen to helium in the Sun' },
        ],
      },
      group: 'primary',
      color: 'secant',
    },
  ],
  quantities: [
    quantity('massNumber', 'A', 'Mass number', 'The number of nucleons, protons and neutrons together.', undefined, INT, 'neutral', { highlight: 'nucleus' }),
    quantity('protons', 'Z', 'Protons', 'The atomic number: how many protons.', undefined, INT, 'sine', { highlight: 'nucleus' }),
    quantity('neutrons', 'N', 'Neutrons', 'N = A − Z.', undefined, INT, 'cosine', { highlight: 'nucleus' }),
    quantity('radius', 'R', 'Radius', 'R = R₀A^(1/3) with R₀ = 1.2 fm.', 'fm', num(2), 'angle', { headline: true, highlight: 'size' }),
    quantity('density', 'ρ', 'Density (kg/m³)', 'The nucleus’s mass over its volume, in kg/m³: about 2.3 × 10¹⁷ for every nucleus.', undefined, { kind: 'sig', figures: 3 }, 'angle', { highlight: 'size' }),
    quantity('atomicMass', 'M', 'Atomic mass', 'The measured mass of the atom.', 'u', num(6), 'reference', { highlight: 'defect' }),
    quantity('partsMass', 'Zm(¹H) + Nmₙ', 'Mass of the parts', 'The mass of Z hydrogen atoms and N neutrons, taken apart.', 'u', num(6), 'reference', { highlight: 'defect' }),
    quantity('massDefect', 'ΔM', 'Mass defect', 'How much lighter the atom is than its parts.', 'u', num(6), 'secant', { headline: true, highlight: 'defect' }),
    quantity('bindingEnergy', 'E_b', 'Binding energy', 'ΔM × 931.5 MeV: the energy needed to pull the nucleus apart.', 'MeV', num(2), 'secant', { highlight: 'defect' }),
    quantity('bindingPerNucleon', 'E_b/A', 'Binding energy per nucleon', 'How tightly each nucleon is held, on average.', 'MeV', num(3), 'curve', { headline: true, highlight: 'curve' }),
    quantity('curvePerNucleon', 'E_b/A at the marker', 'Model curve at the marker', 'The model curve’s binding energy per nucleon at the marker’s mass number.', 'MeV', num(2), 'tangent', {
      highlight: 'curve',
      unavailable: [{ when: is('curveRough', 1), text: 'the model curve is too rough to read below A = 10' }],
    }),
    quantity('massBefore', 'Σm before', 'Mass before', 'The total atomic mass that goes into the reaction.', 'u', num(6), 'reference', { highlight: 'reactions' }),
    quantity('massAfter', 'Σm after', 'Mass after', 'The total atomic mass that comes out.', 'u', num(6), 'reference', { highlight: 'reactions' }),
    quantity('reactionDefect', 'Δm', 'Mass lost', 'Mass before − mass after.', 'u', num(6), 'secant', { highlight: 'reactions' }),
    quantity('q', 'Q', 'Energy released', 'Q = Δm × 931.5 MeV.', 'MeV', num(2), 'secant', { headline: true, highlight: 'reactions' }),
    quantity('qPerNucleon', 'Q per nucleon', 'Energy per nucleon', 'Q shared over the nucleons that take part.', 'MeV', num(3), 'secant', { highlight: 'reactions' }),
  ],
  equations: [
    {
      id: 'nuclear-radius',
      topic: 'nuclear-size',
      title: 'Nuclear radius',
      words: 'radius = R₀ × (mass number)^(1/3)',
      tokens: [{ kind: 'ref', id: 'radius' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'R₀' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'massNumber' }, { kind: 'text', value: '^(1/3)' }],
      reading: 'The volume grows in step with A, so the radius grows only as its cube root: eight times the nucleons, twice the radius.',
      assumptions: ['R₀ = 1.2 fm'],
      discoverable: true,
    },
    {
      id: 'nuclear-density',
      topic: 'nuclear-size',
      title: 'Nuclear density',
      words: 'density = mass ÷ volume, the same for every nucleus',
      tokens: [{ kind: 'ref', id: 'density' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'A u' }, { kind: 'op', value: '/' }, { kind: 'text', value: '(4/3)πR₀³A' }],
      reading: 'A cancels: every nucleus has a density of about 2.3 × 10¹⁷ kg/m³.',
      assumptions: ['Each nucleon has a mass of about 1 u'],
    },
    {
      id: 'mass-defect',
      topic: 'mass-defect',
      title: 'Mass defect',
      words: 'mass defect = mass of the parts − atomic mass',
      tokens: [{ kind: 'ref', id: 'massDefect' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'partsMass' }, { kind: 'op', value: '−' }, { kind: 'ref', id: 'atomicMass' }],
      reading: 'The atom weighs less than its hydrogen atoms and neutrons apart. Using hydrogen atoms makes the electrons cancel.',
      assumptions: ['m(¹H) = 1.007825 u, mₙ = 1.008665 u'],
    },
    {
      id: 'binding-energy',
      topic: 'mass-defect',
      title: 'Binding energy',
      words: 'binding energy = mass defect × 931.5 MeV',
      tokens: [{ kind: 'ref', id: 'bindingEnergy' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'massDefect' }, { kind: 'op', value: '·' }, { kind: 'text', value: '931.5 MeV/u' }],
      reading: 'The missing mass, as energy, is what holds the nucleus together.',
      assumptions: ['1 u = 931.5 MeV/c²'],
    },
    {
      id: 'per-nucleon',
      topic: 'binding-curve',
      title: 'Binding energy per nucleon',
      words: 'binding energy per nucleon = binding energy ÷ mass number',
      tokens: [{ kind: 'ref', id: 'bindingPerNucleon' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'bindingEnergy' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'massNumber' }],
      reading: 'This, not the total, says how tightly a nucleus is held. It peaks near A = 56.',
      assumptions: [],
    },
    {
      id: 'q-value',
      topic: 'q-value',
      title: 'Energy released in a reaction',
      words: 'Q = (mass before − mass after) × 931.5 MeV',
      tokens: [{ kind: 'ref', id: 'q' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'reactionDefect' }, { kind: 'op', value: '·' }, { kind: 'text', value: '931.5 MeV/u' }],
      reading: 'The products are lighter; the lost mass leaves as kinetic energy.',
      assumptions: ['Atomic masses on both sides (the electrons balance)'],
    },
  ],
  simulation: { model: 'nucleus', params: { nuclide: 16, reaction: 'fission' }, playLabel: 'Look inside' },
  visualization: {
    renderer: 'nucleus',
    hint: 'Choose a nucleus, move the marker along the curve, and choose a reaction.',
    layers: [
      { id: 'nucleus', label: 'Nucleus' },
      { id: 'size', label: 'Size and density' },
      { id: 'defect', label: 'Mass defect' },
      { id: 'curve', label: 'Binding-energy curve' },
      { id: 'reactions', label: 'Fission and fusion', optional: true },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
  },
  modes: [
    { id: 'size', label: 'Size', description: 'Radius and density', layers: ['nucleus', 'size', 'labels'], graphs: [], equations: ['nuclear-radius', 'nuclear-density'] },
    { id: 'binding', label: 'Binding', description: 'Mass defect and binding energy', layers: ['nucleus', 'defect', 'labels'], graphs: [], equations: ['mass-defect', 'binding-energy', 'per-nucleon'] },
    { id: 'curve', label: 'Curve', description: 'Binding energy per nucleon, fission and fusion', layers: ['curve', 'reactions', 'labels'], graphs: [], equations: ['per-nucleon', 'q-value'] },
  ],
  defaultMode: 'size',
  graphs: [],
  activities: {
    observe: [
      { id: 'heavy', prompt: 'Choose a nucleus with more than 200 nucleons.', hint: 'Lead and uranium are the heaviest here.', condition: { type: 'compare', quantity: 'massNumber', op: 'gt', value: 200 } },
      {
        id: 'tightest',
        prompt: 'In the binding view, find the nucleus whose nucleons are held most tightly: more than 8.7 MeV each.',
        hint: 'Look in the middle of the table of nuclei, not at the heaviest.',
        condition: { type: 'all', conditions: [{ type: 'mode', is: 'binding' }, { type: 'compare', quantity: 'bindingPerNucleon', op: 'gt', value: 8.7 }] },
      },
      { id: 'top', prompt: 'In the curve view, put the marker at the top of the model curve.', hint: 'The peak is in the middle-mass range.', condition: { type: 'all', conditions: [{ type: 'mode', is: 'curve' }, is('atPeak', 1)] } },
      { id: 'more-per-nucleon', prompt: 'Choose the reaction that releases more than 5 MeV for each nucleon taking part.', hint: 'Compare fission with the Sun’s reaction.', condition: { type: 'compare', quantity: 'qPerNucleon', op: 'gt', value: 5 } },
    ],
    predict: [
      {
        id: 'density-heavy',
        question: 'The nucleus is changed from helium-4 to uranium-238. What happens to its density?',
        variable: 'nuclide',
        from: 4,
        to: 238,
        quantity: 'density',
        options: ['increase', 'decrease', 'same'],
        mode: 'size',
        given: { reaction: 'fission' },
        explanation: 'It stays at about 2.3 × 10¹⁷ kg/m³: the volume grows in step with the mass.',
      },
      {
        id: 'radius-heavy',
        question: 'The nucleus is changed from oxygen-16 to uranium-238. What happens to its radius?',
        variable: 'nuclide',
        from: 16,
        to: 238,
        quantity: 'radius',
        options: ['increase', 'decrease', 'same'],
        mode: 'size',
        given: { reaction: 'fission' },
        explanation: 'It grows from about 3.0 fm to 7.4 fm: about 2.5 times, for about 15 times the nucleons (the cube root of 15 is about 2.5).',
      },
      {
        id: 'per-nucleon-heavy',
        question: 'The nucleus is changed from iron-56 to uranium-238. What happens to the binding energy per nucleon?',
        variable: 'nuclide',
        from: 56,
        to: 238,
        quantity: 'bindingPerNucleon',
        options: ['increase', 'decrease', 'same'],
        mode: 'binding',
        given: { reaction: 'fission' },
        explanation: 'It falls from about 8.79 MeV to 7.57 MeV. The total binding energy is much larger for uranium, but each nucleon is held less tightly.',
      },
    ],
    experiment: {
      title: 'Radius against mass number',
      instructions: 'In the size view, record the mass number, radius and density of at least five nuclei, light to heavy.',
      columns: ['massNumber', 'radius', 'density'],
      minRows: 5,
      discovery: {
        question: 'How does the radius depend on the mass number?',
        choices: [
          { id: 'cube-root', label: 'R grows as the cube root of A, and the density stays the same', correct: true },
          { id: 'linear', label: 'R is proportional to A, and the density falls', correct: false },
          { id: 'square-root', label: 'R grows as the square root of A, and the density rises', correct: false },
          { id: 'fixed', label: 'Every nucleus has the same radius', correct: false },
        ],
        reveals: 'nuclear-radius',
        insight: 'R³/A is the same for every nucleus, (1.2 fm)³: the nucleons pack like marbles, each taking the same room.',
      },
    },
    explain: [
      {
        id: 'size-card',
        title: 'Size and density',
        body: 'This nucleus has {{massNumber}} nucleons in a sphere of radius {{radius}}. Its density, {{density}} kg/m³, is the same for every nucleus, because its volume grows in step with its mass.',
        when: inMode('size'),
      },
      {
        id: 'binding-card',
        title: 'Mass defect and binding',
        body: 'Its parts apart would weigh {{partsMass}}; the atom weighs {{atomicMass}}. The missing {{massDefect}} is the binding energy, {{bindingEnergy}}, or {{bindingPerNucleon}} for each nucleon.',
        when: inMode('binding'),
      },
      {
        id: 'curve-card',
        title: 'The curve, fission and fusion',
        body: 'At the marker the model curve gives {{curvePerNucleon}} per nucleon; the dots are real nuclei and the dashed line a smooth model. Moving towards the peak releases energy: this reaction gives {{q}}, or {{qPerNucleon}} for each nucleon taking part.',
        when: smoothIn('curve'),
      },
    ],
    challenges: [
      {
        id: 'peak',
        title: 'The top of the curve',
        prompt: 'Move the marker to the top of the model curve, where nucleons are held most tightly.',
        goal: is('atPeak', 1),
        hint: 'It is in the middle-mass range, not at the heavy end.',
        success: 'The top is broad: this model is highest near A = 60, and the real nuclei are most tightly bound from iron-56 to nickel-62. For the exam, quote the reprint: about 8.75 MeV near A = 56. From the top, neither fission nor fusion can release energy.',
        controls: ['curveA'],
        given: { curveA: 200 },
        mode: 'curve',
      },
      {
        id: 'heavy-but-tight',
        title: 'Heavy but still tight',
        prompt: 'Find a mass number of at least 120 where the model curve still gives more than 8.5 MeV per nucleon.',
        goal: { type: 'all', conditions: [SMOOTH, { type: 'compare', quantity: 'curveA', op: 'gte', value: 120 }, { type: 'compare', quantity: 'curvePerNucleon', op: 'gt', value: 8.5 }] },
        hint: 'The curve falls slowly after the peak.',
        success: 'Up to about A = 126 on this model: the fragments of a fission land in this tightly bound region.',
        controls: ['curveA'],
        given: { curveA: 236 },
        mode: 'curve',
      },
    ],
  },
  watch: [
    { narration: 'An oxygen-16 nucleus: 8 protons and 8 neutrons, with a radius of about 3.0 fm.', set: { nuclide: 16 }, mode: 'size' },
    { narration: 'Uranium-238 has about 15 times the nucleons but only about 2.5 times the radius, 7.4 fm: R grows as the cube root of A.', set: { nuclide: 238 } },
    { narration: 'Its density is the same as oxygen’s: about 2.3 × 10¹⁷ kg/m³, some 10¹⁴ times that of water.', set: {} },
    { narration: 'Helium-4 weighs 0.0304 u less than two hydrogen atoms and two neutrons. That mass defect is 28.3 MeV of binding energy, 7.07 MeV for each nucleon.', set: { nuclide: 4 }, mode: 'binding' },
    { narration: 'Iron-56: about 8.79 MeV per nucleon, the most tightly bound nucleus in this lab (the reprint rounds the peak to about 8.75 MeV).', set: { nuclide: 56 } },
    { narration: 'Uranium-238 has far more binding energy in total, but only about 7.57 MeV per nucleon.', set: { nuclide: 238 } },
    { narration: 'Plot binding energy per nucleon against A: a steep rise, a broad peak near A = 56, then a slow fall. The dots are real nuclei; the dashed line is a smooth model.', set: { curveA: 56 }, mode: 'curve' },
    { narration: 'Fission: uranium-235 splits into fragments higher on the curve. About 0.19 u is lost, releasing about 173 MeV at once.', set: { reaction: 'fission' } },
    { narration: 'Fusion in the Sun: four hydrogen atoms become one helium atom, releasing about 26.7 MeV, far more for each nucleon than fission.', set: { reaction: 'sun' } },
  ],
  examForm: [
    { title: 'Formula', md: '$\\Delta M = Zm(^1\\text{H}) + (A - Z)m_n - M$, $E_b = \\Delta M\\times931.5$ MeV, $E_{bn} = E_b/A$' },
    { title: 'Substitution', md: 'Helium-4: $\\Delta M = 2\\times1.007825 + 2\\times1.008665 - 4.002603 = 0.030377$ u' },
    { title: 'Answer', md: '$E_b = 0.030377\\times931.5 = 28.30$ MeV, so $E_{bn} = 28.30/4 = 7.07$ MeV' },
  ],
};

export const labs: LabSpec[] = [nucleusLab];
