import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The XII-14 Discover lab on the `semiconductor` model (adapted from Lumen's semiconductor lessons, re-checked
 * against the 2026-27 text and rewritten for Centum). It keeps to the CBSE syllabus: energy bands (qualitative),
 * intrinsic and doped crystals, the p-n junction, the diode's characteristic and the rectifier with its capacitor.
 * The model's other devices are left out with their controls, readouts and layers: only the bands, lattice,
 * junction, curve, rectifier and labels layers are used, and the diode choice is silicon or germanium.
 *
 * Flags: `bandsOverlap` (a metal's gap of 0 means no gap), `fewCarriers` (diamond's free electrons read 0),
 * `barrierGone` (the barrier and the depletion layer read 0 once forward bias reaches the barrier) and `overload`
 * (the current is held at the 200 mA rating). Each flagged readout has an `unavailable` rule, and no Explain card
 * shows a flagged readout while its flag is set. The model's diode current comes from an equation beyond the CBSE
 * syllabus, so no equation, prediction or challenge here states it; the lab shows only its shape.
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Condition = NonNullable<LabSpec['activities']['explain'][number]['when']>;
type Color = NonNullable<Variable['color']>;
type Unit = Extract<Variable['control'], { type: 'range' }>['unit'];

const range = (id: string, symbol: string, name: string, meaning: string, unit: Unit, min: number, max: number, step: number, color: Color, presets?: number[]): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding: { kind: 'state', key: id },
  control: { type: 'range', unit, min, max, step, ...(presets ? { presets } : {}) },
  group: 'primary',
  color,
});

const choice = (id: string, symbol: string, name: string, meaning: string, options: { value: string | number; label: string }[], color: Color): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding: { kind: 'param', key: id },
  control: { type: 'choice', options },
  group: 'primary',
  color,
});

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
const sig = (figures: number): Quantity['format'] => ({ kind: 'sig', figures });
const is = (quantity: string, value: number): Condition => ({ type: 'compare', quantity, op: 'eq', value });
const mode = (id: string): Condition => ({ type: 'mode', is: id });
const all = (...conditions: Condition[]): Condition => ({ type: 'all', conditions });

const OVERLAP = { when: is('bandsOverlap', 1), text: 'no gap: the bands overlap' };
const FEW = { when: is('fewCarriers', 1), text: 'almost none at room temperature' };
const GONE = { when: is('barrierGone', 1), text: 'no barrier left: forward bias has reached the barrier potential' };
const OVERLOAD = { when: is('overload', 1), text: 'beyond the diode’s 200 mA rating' };

const semiconductorLab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.semiconductor`,
  title: 'From bands to a rectifier: semiconductors and the junction diode',
  conceptIds: ['classification', 'energy-bands', 'intrinsic', 'extrinsic', 'pn-junction', 'diode-bias', 'diode-iv', 'half-wave', 'full-wave', 'filter'],
  variables: [
    choice(
      'solid',
      'solid',
      'Solid',
      'The solid whose energy bands are drawn.',
      [
        { value: 'metal', label: 'Copper (a metal)' },
        { value: 'silicon', label: 'Silicon' },
        { value: 'germanium', label: 'Germanium' },
        { value: 'diamond', label: 'Diamond (carbon)' },
      ],
      'neutral',
    ),
    choice(
      'material',
      'host',
      'Crystal',
      'The crystal that is doped.',
      [
        { value: 'silicon', label: 'Silicon' },
        { value: 'germanium', label: 'Germanium' },
      ],
      'neutral',
    ),
    choice(
      'dopant',
      'dopant',
      'Impurity',
      'A pentavalent impurity (such as arsenic or phosphorus) gives n-type; a trivalent one (such as boron or indium) gives p-type.',
      [
        { value: 'none', label: 'None (intrinsic)' },
        { value: 'pentavalent', label: 'Pentavalent (donor)' },
        { value: 'trivalent', label: 'Trivalent (acceptor)' },
      ],
      'neutral',
    ),
    range('ppm', 'ppm', 'Doping (parts per million)', 'How many impurity atoms there are for every million atoms of the crystal.', '1', 0, 10, 0.5, 'cosine', [1, 2, 4]),
    choice(
      'device',
      'diode',
      'Diode',
      'The material of the junction diode.',
      [
        { value: 'silicon', label: 'Silicon diode' },
        { value: 'germanium', label: 'Germanium diode' },
      ],
      'neutral',
    ),
    range('bias', 'V', 'Bias', 'The voltage applied across the diode, p side relative to n side: positive is forward bias, negative is reverse bias.', 'V', -10, 0.8, 0.01, 'tangent', [-5, 0, 0.6, 0.72]),
    choice(
      'rectifier',
      'circuit',
      'Rectifier',
      'One diode (half-wave), or two diodes on a centre-tapped transformer (full-wave).',
      [
        { value: 'half', label: 'Half-wave' },
        { value: 'full', label: 'Full-wave (centre-tap)' },
      ],
      'neutral',
    ),
    choice(
      'filter',
      'C?',
      'Capacitor filter',
      'A capacitor across the load to smooth the output.',
      [
        { value: 0, label: 'Off' },
        { value: 1, label: 'On' },
      ],
      'neutral',
    ),
    range('peak', 'V_m', 'Peak input', 'The peak of the alternating voltage fed to each diode.', 'V', 2, 20, 0.5, 'sine', [5, 10, 20]),
    range('capacitance', 'C', 'Capacitance', 'The capacitor across the 1 kΩ load (used when the filter is on).', 'uF', 10, 1000, 10, 'cosine', [100, 470, 1000]),
  ],
  quantities: [
    quantity('bandGap', 'E_g', 'Energy gap', 'The gap between the top of the valence band and the bottom of the conduction band.', 'eV', num(1), 'sine', { headline: true, highlight: 'bands', unavailable: [OVERLAP] }),
    { id: 'solidClass', symbol: 'type', name: 'Kind of solid', meaning: 'Decided by the bands: overlap for a conductor, a gap below 3 eV for a semiconductor, above 3 eV for an insulator.', result: 'solidClass', format: { kind: 'label', labels: { '0': 'conductor', '1': 'semiconductor', '2': 'insulator' } }, color: 'neutral', headline: true, highlight: 'bands' },
    quantity('freeCarriers', 'n', 'Free electrons per m³', 'Electrons free to move at room temperature, per cubic metre.', undefined, sig(2), 'cosine', { highlight: 'bands', unavailable: [FEW] }),
    quantity('ni', 'nᵢ', 'Intrinsic carriers per m³', 'Free electrons (and equally holes) per cubic metre in the pure crystal at room temperature.', undefined, sig(2), 'reference', { highlight: 'lattice' }),
    quantity('donors', 'N', 'Impurity atoms per m³', 'The impurity atoms per cubic metre: ppm × 10⁻⁶ × the atoms per cubic metre of the crystal.', undefined, sig(2), 'cosine', { highlight: 'lattice' }),
    quantity('ne', 'nₑ', 'Free electrons per m³', 'Free electrons per cubic metre in the doped crystal.', undefined, sig(2), 'sine', { headline: true, highlight: 'lattice' }),
    quantity('nh', 'nₕ', 'Holes per m³', 'Holes per cubic metre in the doped crystal.', undefined, sig(2), 'tangent', { headline: true, highlight: 'lattice' }),
    quantity('carrierProduct', 'nₑnₕ', 'Product nₑnₕ', 'Free electrons per m³ times holes per m³.', undefined, sig(2), 'reference', { highlight: 'lattice' }),
    { id: 'semiType', symbol: 'type', name: 'Type', meaning: 'Intrinsic, n-type (electrons the majority carriers) or p-type (holes the majority).', result: 'semiType', format: { kind: 'label', labels: { '0': 'intrinsic', '1': 'n-type', '2': 'p-type' } }, color: 'neutral', headline: true, highlight: 'lattice' },
    quantity('bias', 'V', 'Applied bias', 'The voltage across the diode, p side relative to n side.', 'V', num(2), 'tangent', { highlight: 'junction' }),
    { id: 'biasState', symbol: 'bias', name: 'Bias', meaning: 'Forward when the p side is the more positive, reverse when the n side is.', result: 'biasState', format: { kind: 'label', labels: { '-1': 'reverse', '0': 'unbiased', '1': 'forward' } }, color: 'neutral', highlight: 'junction' },
    quantity('effBarrier', 'V₀ − V', 'Barrier', 'The height of the barrier with the bias applied: V₀ − V (forward bias lowers it, reverse bias raises it). This lab takes V₀ as 0.7 V for silicon and 0.3 V for germanium.', 'V', num(2), 'tangent', { headline: true, highlight: 'junction', unavailable: [GONE] }),
    quantity('depletion', 'W', 'Depletion layer', 'The width of the depletion layer: about a tenth of a micrometre with no bias.', 'um', sig(2), 'cosine', { highlight: 'junction', unavailable: [GONE] }),
    quantity('current', 'I', 'Current', 'The diode current in milliamperes, as a milliammeter reads it.', 'mA', num(2), 'sine', { headline: true, highlight: 'curve', unavailable: [OVERLOAD] }),
    quantity('currentMicro', 'I (µA)', 'Current in µA', 'The same current in microamperes, as a microammeter reads the small reverse current.', 'uA', num(2), 'sine', { highlight: 'curve', unavailable: [OVERLOAD] }),
    quantity('cutIn', 'V_k', 'Cut-in voltage', 'The forward voltage at which the current reaches 10 mA in this lab: the knee of the curve.', 'V', num(2), 'reference', { highlight: 'curve' }),
    quantity('outPeak', 'V_out', 'Peak output', 'The largest voltage across the load.', 'V', num(2), 'sine', { headline: true, highlight: 'rectifier' }),
    quantity('outAverage', 'V_avg', 'Average output', 'The mean voltage across the load over a cycle.', 'V', num(2), 'cosine', { highlight: 'rectifier' }),
    quantity('ripple', 'ΔV', 'Ripple', 'How far the output rises and falls in each cycle.', 'V', num(2), 'tangent', { headline: true, highlight: 'rectifier' }),
    quantity('rippleFreq', 'f_out', 'Pulse frequency', 'How many output pulses arrive each second (the mains here is 50 Hz).', 'Hz', num(0), 'reference', { highlight: 'rectifier' }),
  ],
  equations: [
    {
      id: 'band-gap',
      topic: 'energy-bands',
      title: 'The energy gap',
      words: 'energy gap = bottom of the conduction band − top of the valence band',
      tokens: [{ kind: 'ref', id: 'bandGap' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'E_C' }, { kind: 'op', value: '−' }, { kind: 'text', value: 'E_V' }],
      reading: 'No gap (overlapping bands): a conductor. A small gap, below 3 eV: a semiconductor. A wide gap: an insulator. Qualitative only.',
      assumptions: ['At room temperature'],
    },
    {
      id: 'mass-action',
      topic: 'extrinsic',
      title: 'Electrons and holes in equilibrium',
      words: 'free electrons × holes = (intrinsic carriers)²',
      tokens: [{ kind: 'ref', id: 'ne' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'nh' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'ni', power: 2 }],
      reading: 'Doping raises one kind of carrier and lowers the other, but their product stays nᵢ² at a given temperature.',
      assumptions: ['Thermal equilibrium', 'One temperature'],
      discoverable: true,
    },
    {
      id: 'barrier',
      topic: 'diode-bias',
      title: 'The barrier under bias',
      words: 'barrier = barrier potential − forward bias',
      tokens: [{ kind: 'ref', id: 'effBarrier' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'V₀' }, { kind: 'op', value: '−' }, { kind: 'ref', id: 'bias' }],
      reading: 'Forward bias (V positive) lowers the barrier and thins the depletion layer; reverse bias (V negative) raises it and widens the layer.',
      assumptions: ['V₀ is the barrier of the unbiased junction'],
    },
    {
      id: 'rectifier-peak',
      topic: 'half-wave',
      title: 'Peak output',
      words: 'peak output = peak input − the conducting diode’s forward voltage',
      tokens: [{ kind: 'ref', id: 'outPeak' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'peak' }, { kind: 'op', value: '−' }, { kind: 'text', value: '0.7 V' }],
      reading: 'At the top of each pulse the conducting silicon diode still takes about 0.7 V; the load gets the rest.',
      assumptions: ['Silicon diodes', 'Without the filter'],
    },
  ],
  simulation: { model: 'semiconductor', params: { solid: 'silicon', material: 'silicon', dopant: 'pentavalent', device: 'silicon', rectifier: 'half', filter: 0 }, playLabel: 'Run the AC' },
  visualization: {
    renderer: 'semiconductor',
    hint: 'Pick a view: bands, doping, the junction, the diode’s curve or the rectifier.',
    layers: [
      { id: 'bands', label: 'Energy bands' },
      { id: 'lattice', label: 'Crystal lattice' },
      { id: 'junction', label: 'p-n junction' },
      { id: 'curve', label: 'I–V curve' },
      { id: 'rectifier', label: 'Rectifier' },
      { id: 'labels', label: 'Words', optional: true },
    ],
  },
  modes: [
    { id: 'bands', label: 'Bands', description: 'Conductors, semiconductors and insulators', layers: ['bands', 'labels'], graphs: [], equations: ['band-gap'] },
    { id: 'doping', label: 'Doping', description: 'Intrinsic, n-type and p-type crystals', layers: ['lattice', 'labels'], graphs: [], equations: ['mass-action'] },
    { id: 'junction', label: 'Junction', description: 'The depletion layer and the barrier under bias', layers: ['junction', 'labels'], graphs: [], equations: ['barrier'] },
    { id: 'curve', label: 'I–V curve', description: 'The diode’s characteristic', layers: ['curve', 'labels'], graphs: [], equations: ['barrier'] },
    { id: 'rectifier', label: 'Rectifier', description: 'Half-wave and full-wave, with a capacitor filter', layers: ['rectifier', 'labels'], graphs: [], equations: ['rectifier-peak'] },
  ],
  defaultMode: 'bands',
  graphs: [],
  activities: {
    observe: [
      { id: 'insulator', prompt: 'Pick a solid whose gap is too wide for it to conduct at room temperature.', hint: 'Look for a gap above 3 eV.', condition: all(mode('bands'), is('solidClass', 2)) },
      { id: 'p-germanium', prompt: 'Make p-type germanium.', hint: 'Choose germanium and a trivalent impurity, with some doping.', condition: all(mode('doping'), is('semiType', 2), is('material', 1)) },
      {
        id: 'ten-milliamps',
        prompt: 'Get a forward current of more than 10 mA through the diode, without going past its rating.',
        hint: 'Forward bias near the cut-in voltage: a little past 0.7 V for silicon.',
        condition: all(mode('curve'), is('overload', 0), { type: 'compare', quantity: 'current', op: 'gt', value: 10 }),
      },
      { id: 'two-pulses', prompt: 'Get 100 output pulses a second from the 50 Hz mains.', hint: 'Which rectifier uses both half-cycles?', condition: all(mode('rectifier'), { type: 'compare', quantity: 'rippleFreq', op: 'eq', value: 100 }) },
    ],
    predict: [
      {
        id: 'more-donors',
        question: 'Silicon is doped with a pentavalent impurity. The doping is raised from 1 ppm to 4 ppm. What happens to the number of holes?',
        variable: 'ppm',
        from: 1,
        to: 4,
        quantity: 'nh',
        options: ['increase', 'decrease', 'same'],
        mode: 'doping',
        given: { material: 'silicon', dopant: 'pentavalent' },
        explanation: 'It falls to a quarter: four times the electrons, and nₑnₕ stays nᵢ², so a quarter of the holes.',
      },
      {
        id: 'reverse-widens',
        question: 'A silicon diode is unbiased. A reverse bias of 5 V is applied. What happens to the width of the depletion layer?',
        variable: 'bias',
        from: 0,
        to: -5,
        quantity: 'depletion',
        options: ['increase', 'decrease', 'same'],
        mode: 'junction',
        given: { device: 'silicon' },
        explanation: 'It widens, from about 0.095 µm to about 0.27 µm in this lab: the barrier rises from V₀ to V₀ + 5 V and more ions are uncovered.',
      },
      {
        id: 'past-knee',
        question: 'The forward bias on a silicon diode is raised from 0.6 V to 0.7 V. What happens to the current?',
        variable: 'bias',
        from: 0.6,
        to: 0.7,
        quantity: 'current',
        options: ['increase', 'decrease', 'same'],
        mode: 'curve',
        given: { device: 'silicon' },
        explanation: 'It rises about sevenfold, from about 1 mA to about 7.5 mA, for one-tenth of a volt: near the knee the current climbs steeply.',
      },
      {
        id: 'add-filter',
        question: 'A full-wave rectifier gives 10 V peak pulses. A 100 µF capacitor is connected across the load. What happens to the ripple?',
        variable: 'filter',
        from: 0,
        to: 1,
        quantity: 'ripple',
        options: ['increase', 'decrease', 'same'],
        mode: 'rectifier',
        given: { rectifier: 'full', peak: 10, capacitance: 100 },
        explanation: 'It falls from about 9.3 V to about 0.8 V: the capacitor holds the output near the peak between pulses.',
      },
      {
        id: 'bigger-capacitor',
        question: 'The filter capacitor across the load of a full-wave rectifier is changed from 100 µF to 1000 µF. What happens to the ripple?',
        variable: 'capacitance',
        from: 100,
        to: 1000,
        quantity: 'ripple',
        options: ['increase', 'decrease', 'same'],
        mode: 'rectifier',
        given: { rectifier: 'full', filter: 1, peak: 10 },
        explanation: 'It falls to about a ninth, from about 0.77 V to 0.09 V: a larger C·R_L discharges more slowly between pulses.',
      },
    ],
    experiment: {
      title: 'Carriers against doping',
      instructions: 'Keep silicon with a pentavalent impurity. Record the doping and the numbers of free electrons and holes for at least four levels of doping.',
      columns: ['ppm', 'ne', 'nh', 'carrierProduct'],
      minRows: 4,
      discovery: {
        question: 'What stays the same as the doping changes?',
        choices: [
          { id: 'product', label: 'The product nₑnₕ, equal to nᵢ²', correct: true },
          { id: 'sum', label: 'The sum nₑ + nₕ', correct: false },
          { id: 'holes', label: 'The number of holes', correct: false },
          { id: 'electrons', label: 'The number of free electrons', correct: false },
        ],
        reveals: 'mass-action',
        insight: 'Doubling the doping doubles nₑ and halves nₕ: the product does not move. One concentration and nᵢ give the other.',
      },
    },
    explain: [
      {
        id: 'bands-card',
        title: 'Bands decide the kind of solid',
        body: 'This solid has a gap of {{bandGap}} between its full valence band and its conduction band, so it is a {{solidClass}}. The narrower the gap, the more electrons thermal energy can lift across it.',
        when: all(mode('bands'), is('bandsOverlap', 0)),
      },
      {
        id: 'doping-card',
        title: 'Majority and minority carriers',
        body: 'The pure crystal has {{ni}} carriers of each kind per m³. With {{donors}} impurity atoms per m³ it is {{semiType}}: {{ne}} free electrons and {{nh}} holes per m³, whose product is {{carrierProduct}}, still nᵢ².',
        when: mode('doping'),
      },
      {
        id: 'junction-card',
        title: 'The barrier under bias',
        body: 'With the bias at {{bias}}, the barrier is {{effBarrier}} and the depletion layer {{depletion}} wide. Forward bias lowers the barrier and thins the layer; reverse bias raises it and widens the layer.',
        when: all(mode('junction'), is('barrierGone', 0)),
      },
      {
        id: 'curve-card',
        title: 'Reading the characteristic',
        body: 'At a bias of {{bias}} the current is {{current}} ({{currentMicro}}). Forward, it stays small until the cut-in voltage, here {{cutIn}}, then climbs steeply; reverse, it is a tiny current that hardly changes with the voltage.',
        when: all(mode('curve'), is('overload', 0)),
      },
      {
        id: 'rectifier-card',
        title: 'Pulses and smoothing',
        body: 'The load gets {{rippleFreq}} pulses a second, peaking at {{outPeak}} with a ripple of {{ripple}}. Full-wave doubles the pulse rate; a larger capacitor makes the ripple smaller.',
        when: mode('rectifier'),
      },
      {
        id: 'simplified',
        title: 'What this lab simplifies',
        body: 'The barrier potential is taken as 0.7 V for silicon and 0.3 V for germanium. The cut-in voltage here is where the current reaches 10 mA: about 0.71 V for silicon and 0.24 V for germanium, against the reprint’s “about 0.7 V” and “about 0.2 V”; in the exam use the reprint’s values. The reverse current is about 0.01 µA for this silicon diode and 1 µA for this germanium one; the reprint gives microamperes as the size to expect, and real diodes vary. Every conducting rectifier diode drops a fixed 0.7 V, whichever diode is chosen in the I–V view, the load is 1 kΩ, and the input is the 50 Hz mains.',
      },
    ],
    challenges: [
      {
        id: 'p-type-holes',
        title: 'Enough holes',
        prompt: 'Make p-type silicon with at least 1.0 × 10²³ holes per cubic metre, using as little doping as you can.',
        goal: all(is('semiType', 2), { type: 'compare', quantity: 'nh', op: 'gte', value: 9.95e22 }),
        hint: 'Silicon has 5 × 10²⁸ atoms per m³; each ppm of acceptor atoms gives 5 × 10²² holes per m³.',
        success: '2 ppm: 2 × 10⁻⁶ × 5 × 10²⁸ = 1.0 × 10²³ acceptors per m³, each giving a hole.',
        controls: ['ppm'],
        given: { material: 'silicon', dopant: 'trivalent' },
        mode: 'doping',
      },
      {
        id: 'ten-to-twenty',
        title: 'A safe forward current',
        prompt: 'Set the forward bias on the silicon diode so that its current is between 10 mA and 20 mA.',
        goal: all(is('overload', 0), { type: 'compare', quantity: 'current', op: 'gte', value: 10 }, { type: 'compare', quantity: 'current', op: 'lte', value: 20 }),
        hint: 'Just past the knee: a few hundredths of a volt above 0.7 V.',
        success: 'About 0.72 V to 0.75 V: past the knee the current doubles every few hundredths of a volt.',
        controls: ['bias'],
        given: { device: 'silicon' },
        mode: 'curve',
      },
      {
        id: 'smooth-supply',
        title: 'A smooth supply',
        prompt: 'With the full-wave rectifier, the filter on and a 10 V peak, choose a capacitor that brings the ripple below 0.2 V.',
        goal: { type: 'compare', quantity: 'ripple', op: 'lt', value: 0.2 },
        hint: 'The ripple falls roughly as 1/C.',
        success: 'About 440 µF or more: the capacitor then holds the output near 9.3 V between pulses.',
        controls: ['capacitance'],
        given: { rectifier: 'full', filter: 1, peak: 10 },
        mode: 'rectifier',
      },
    ],
  },
  watch: [
    { narration: 'Silicon’s energy bands: a full valence band, an empty conduction band, and a gap of about 1.1 eV between them. A few electrons cross it at room temperature.', set: { solid: 'silicon' }, mode: 'bands' },
    { narration: 'Diamond has the same structure but a gap of about 5.4 eV: thermal energy cannot lift electrons across, so it is an insulator.', set: { solid: 'diamond' } },
    { narration: 'In copper the bands overlap: there is no gap, and electrons move freely. A conductor.', set: { solid: 'metal' } },
    { narration: 'Now dope silicon with a pentavalent impurity, 2 ppm. Each impurity atom gives a free electron: n-type, with electrons the majority carriers and the holes pushed far below nᵢ.', set: { material: 'silicon', dopant: 'pentavalent', ppm: 2 }, mode: 'doping' },
    { narration: 'A trivalent impurity instead: each atom takes an electron from a bond and leaves a hole. p-type, with holes the majority carriers.', set: { dopant: 'trivalent' } },
    { narration: 'Put p and n together in one crystal. Carriers diffuse across and leave a depletion layer of fixed ions, with a barrier of about 0.7 V.', set: { device: 'silicon', bias: 0 }, mode: 'junction' },
    { narration: 'Reverse bias of 5 V: the barrier rises and the depletion layer widens. Only a tiny current of minority carriers flows.', set: { bias: -5 } },
    { narration: 'Forward bias just past the knee: the barrier is overcome and the current climbs steeply, here to about 11 mA.', set: { bias: 0.72 }, mode: 'curve' },
    { narration: 'A half-wave rectifier passes one half-cycle and blocks the other: 50 pulses a second, peaking 0.7 V below the input.', set: { rectifier: 'half', filter: 0, peak: 10 }, mode: 'rectifier' },
    { narration: 'Full-wave with a 470 µF capacitor: 100 pulses a second, and the capacitor holds the output close to the peak.', set: { rectifier: 'full', filter: 1, capacitance: 470 } },
  ],
  examForm: [
    { title: 'Formula', md: '$n_e\\,n_h = n_i^2$, with $n_e \\approx N_D$ for an n-type crystal' },
    { title: 'Substitution', md: 'Germanium ($4.4\\times10^{28}$ atoms per m³, $n_i = 2.4\\times10^{19}\\ \\text{m}^{-3}$) doped with 2 ppm of a pentavalent impurity: $N_D = 2\\times10^{-6}\\times4.4\\times10^{28} = 8.8\\times10^{22}\\ \\text{m}^{-3}$, so $n_h = \\dfrac{(2.4\\times10^{19})^2}{8.8\\times10^{22}}$' },
    { title: 'Answer', md: '$n_h \\approx 6.5\\times10^{15}\\ \\text{m}^{-3}$: holes are the minority carriers' },
  ],
};

export const labs: LabSpec[] = [semiconductorLab];
