import type { LabSpec } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * The Discover lab for XII-7 on the `accircuit` model (adapted from Lumen's alternating-current concept@2f04f77 and
 * re-checked against the 2026-27 reprint). Lumen's concept also taught the displacement current, the wave and the
 * spectrum: those views belong to XII-8 and are left out here. The model's default circuit is a lone inductor, so
 * the lab starts on the resistor. LC oscillations and the sharpness of resonance are Entrance extras and live in
 * their own mode, labelled so.
 *
 * The model reports a stand-in value in several places, and each readout names it instead (Review Focus 4):
 * - the voltage across an element the circuit does not have (vr for L or C alone, vl for R or C, vc for R or L);
 * - X_L and X_C outside the circuits that have them, and f₀, Q and the bandwidth outside the series LCR circuit;
 * - the line loss, which is capped at 100 % when the line would take more than the power sent.
 * A power of 0 for a pure L or C is genuine physics (the current is wattless) and is shown as 0.
 */

type Variable = LabSpec['variables'][number];
type Quantity = LabSpec['quantities'][number];
type Color = NonNullable<Variable['color']>;
type Unit = 'V' | 'Hz' | 'ohm' | 'mH' | 'uF' | '1' | 'rad';
type Condition = NonNullable<Quantity['unavailable']>[number]['when'];

const range = (id: string, symbol: string, name: string, meaning: string, unit: Unit, min: number, max: number, step: number, color: Color, presets?: number[], group: Variable['group'] = 'primary'): Variable => ({
  id,
  symbol,
  name,
  meaning,
  binding: { kind: 'state', key: id },
  control: { type: 'range', unit, min, max, step, ...(presets ? { presets } : {}) },
  group,
  color,
});

const num = (id: string, result: string, symbol: string, name: string, meaning: string, digits: number, color: Color, extra: Partial<Quantity> = {}): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result,
  format: { kind: 'number', digits },
  color,
  ...extra,
});
const label = (id: string, result: string, symbol: string, name: string, meaning: string, labels: Record<string, string>, color: Color, extra: Partial<Quantity> = {}): Quantity => ({
  id,
  symbol,
  name,
  meaning,
  result,
  format: { kind: 'label', labels },
  color,
  ...extra,
});

/** The model's `circuit` output: 0 R alone, 1 L alone, 2 C alone, 3 series LCR. */
const circuitIs = (value: number): Condition => ({ type: 'compare', quantity: 'circuit', op: 'eq', value });
const none = (text: string, ...circuits: number[]) => circuits.map((c) => ({ when: circuitIs(c), text }));
const notLcr = (text: string) => [{ when: { type: 'compare', quantity: 'circuit', op: 'lt', value: 3 } as Condition, text }];
/**
 * The model calls a series LCR circuit resonant anywhere within 1 Hz of f₀ and then reports lagLead = 0. With a small R
 * and a large L the reactances can still differ by several times R there (1000 mH, 10 µF, 1 Ω at 50 Hz: φ ≈ −76°), so
 * "in step" and "Z = R" are claimed only when the power factor is at least 0.99 as well (|φ| under about 8°).
 */
const resonantFlag: Condition = { type: 'compare', quantity: 'atResonance', op: 'eq', value: 1 };
const inStepAtResonance: Condition = { type: 'all', conditions: [circuitIs(3), resonantFlag, { type: 'compare', quantity: 'powerFactor', op: 'gte', value: 0.99 }] };
const nearButNotInStep = (op: 'gt' | 'lt'): Condition => ({ type: 'all', conditions: [circuitIs(3), resonantFlag, { type: 'compare', quantity: 'powerFactor', op: 'lt', value: 0.99 }, { type: 'compare', quantity: 'phase', op, value: 0 }] });

const lab: LabSpec = {
  schemaVersion: 1,
  id: `${CH}.lab.lcr`,
  title: 'AC circuits: phase, resonance, power and the transformer',
  conceptIds: ['alternating', 'rms', 'inductor', 'capacitor', 'lcr-series', 'resonance', 'ac-power', 'wattless', 'transformer', 'sharpness', 'lc-oscillations'],
  variables: [
    {
      id: 'circuit',
      symbol: 'circuit',
      name: 'What the source drives',
      meaning: 'One ideal element on its own, or a resistor, an inductor and a capacitor in series.',
      binding: { kind: 'param', key: 'circuit' },
      control: {
        type: 'choice',
        options: [
          { value: 'R', label: 'Resistor' },
          { value: 'L', label: 'Inductor' },
          { value: 'C', label: 'Capacitor' },
          { value: 'LCR', label: 'Series LCR' },
        ],
      },
      group: 'primary',
      color: 'neutral',
    },
    range('vrms', 'V', 'Supply voltage (rms)', 'The rms voltage of the source; it is also the transformer’s primary voltage. Indian mains is 230 V rms.', 'V', 10, 240, 5, 'sine', [220, 230]),
    range('freq', 'f', 'Frequency', 'Cycles per second of the source; the mains runs at 50 Hz.', 'Hz', 10, 2000, 1, 'angle', [50]),
    range('resistance', 'R', 'Resistance', 'The resistor in the circuit, and the load on the transformer’s secondary.', 'ohm', 1, 200, 1, 'angle'),
    range('inductance', 'L', 'Inductance', 'The ideal coil, in millihenry.', 'mH', 10, 1000, 10, 'tangent'),
    range('capacitance', 'C', 'Capacitance', 'The capacitor, in microfarad.', 'uF', 1, 100, 1, 'secant'),
    range('np', 'Np', 'Turns on the primary', 'Turns on the coil connected to the supply.', '1', 50, 1000, 50, 'sine'),
    range('ns', 'Ns', 'Turns on the secondary', 'Turns on the coil connected to the load.', '1', 10, 2000, 10, 'cosine'),
    range('theta', 'ωt', 'The clock', 'How far round the phasors have turned (ω₀t in the LC circuit). Play turns it slowly.', 'rad', 0, 12.57, 0.01, 'neutral', undefined, 'motion'),
  ],
  quantities: [
    num('peakVoltage', 'vpeak', 'v_m', 'Peak voltage', 'The top of the sine wave: √2 times the rms voltage.', 1, 'sine', { unit: 'V', highlight: 'traces', headline: true }),
    num('angularFrequency', 'omega', 'ω', 'Angular frequency', '2πf: how fast the phasors turn in the real circuit.', 1, 'angle', { unit: 'rad/s' }),
    num('inductiveReactance', 'xl', 'X_L', 'Inductive reactance', 'ωL: the coil’s opposition to a changing current. It grows with frequency.', 1, 'tangent', { unit: 'ohm', highlight: 'circuit', unavailable: none('none: this circuit has no inductor', 0, 2) }),
    num('capacitiveReactance', 'xc', 'X_C', 'Capacitive reactance', '1/(ωC): the capacitor’s opposition. It falls as the frequency rises.', 1, 'secant', { unit: 'ohm', highlight: 'circuit', unavailable: none('none: this circuit has no capacitor', 0, 1) }),
    num('impedance', 'z', 'Z', 'Impedance', 'The whole opposition to the current: V_rms ÷ I_rms. R, X_L or X_C alone, or √(R² + (X_L − X_C)²).', 1, 'neutral', { unit: 'ohm', highlight: 'circuit', headline: true }),
    { id: 'phaseAngle', symbol: 'φ', name: 'Phase angle', meaning: 'How far the voltage is ahead of the current: positive when the current lags (inductive), negative when it leads (capacitive).', result: 'phase', format: { kind: 'angle' }, color: 'cosine', highlight: 'phasors', headline: true },
    label('currentPhase', 'lagLead', 'current', 'The current, against the voltage', 'Whether the current peaks after the voltage, before it, or with it.', { '-1': 'leads the voltage', '0': 'keeps step with the voltage', '1': 'lags the voltage' }, 'cosine', {
      highlight: 'phasors',
      unavailable: [
        { when: nearButNotInStep('gt'), text: 'lags the voltage (within 1 Hz of f₀, but not yet in step)' },
        { when: nearButNotInStep('lt'), text: 'leads the voltage (within 1 Hz of f₀, but not yet in step)' },
      ],
    }),
    num('current', 'irms', 'I_rms', 'Current (rms)', 'V_rms ÷ Z.', 3, 'cosine', { unit: 'A', highlight: 'traces', headline: true }),
    num('peakCurrent', 'ipeak', 'i_m', 'Peak current', '√2 times the rms current.', 3, 'cosine', { unit: 'A' }),
    num('resistorVoltage', 'vr', 'V_R', 'Voltage across R (rms)', 'In step with the current.', 1, 'angle', { unit: 'V', unavailable: none('none: this circuit has no resistor', 1, 2) }),
    num('inductorVoltage', 'vl', 'V_L', 'Voltage across L (rms)', 'π/2 ahead of the current. At resonance it can be many times the supply.', 1, 'tangent', { unit: 'V', unavailable: none('none: this circuit has no inductor', 0, 2) }),
    num('capacitorVoltage', 'vc', 'V_C', 'Voltage across C (rms)', 'π/2 behind the current.', 1, 'secant', { unit: 'V', unavailable: none('none: this circuit has no capacitor', 0, 1) }),
    num('averagePower', 'power', 'P', 'Average power', 'V_rms I_rms cos φ, all of it turned to heat in the resistance. It is truly 0 for a pure L or C.', 1, 'curve', { unit: 'W', highlight: 'power', headline: true }),
    num('powerFactor', 'powerFactor', 'cos φ', 'Power factor', 'R ÷ Z: 1 for a resistor or at resonance, 0 for a pure inductor or capacitor.', 3, 'curve', { highlight: 'power' }),
    num('wattlessCurrent', 'wattless', 'I sin φ', 'Wattless current', 'The part of the current at π/2 to the voltage, which takes no average power.', 3, 'cosine', { unit: 'A', highlight: 'power' }),
    num('resonantFrequency', 'f0', 'f₀', 'Resonant frequency', '1/(2π√(LC)): where X_L = X_C.', 1, 'angle', { unit: 'Hz', highlight: 'resonance', unavailable: notLcr('none: only a circuit with both L and C resonates') }),
    label('resonant', 'atResonance', 'resonance?', 'At resonance', 'Whether the series LCR circuit is within 1 Hz of f₀.', { '0': 'no', '1': 'yes' }, 'angle', { highlight: 'resonance', unavailable: notLcr('no: resonance needs both L and C') }),
    num('quality', 'q', 'Q', 'Quality factor (Entrance)', 'ω₀L/R: how sharp the resonance peak is.', 2, 'curve', { highlight: 'resonance', unavailable: notLcr('none: only a series LCR circuit has a resonance') }),
    num('bandwidth', 'bandwidth', 'Δf', 'Bandwidth (Entrance)', 'R/(2πL): the width of the peak between the half-power frequencies, in hertz.', 1, 'curve', { unit: 'Hz', highlight: 'resonance', unavailable: notLcr('none: only a series LCR circuit has a resonance') }),
    num('secondaryVoltage', 'vs', 'Vs', 'Secondary voltage (rms)', 'Vp × Ns/Np.', 1, 'cosine', { unit: 'V', highlight: 'transformer', headline: true }),
    num('secondaryCurrent', 'is', 'Is', 'Secondary current (rms)', 'Vs ÷ R, the load.', 3, 'cosine', { unit: 'A', highlight: 'transformer' }),
    num('primaryCurrent', 'ip', 'Ip', 'Primary current (rms)', 'Is × Ns/Np, so that Ip Vp = Is Vs.', 3, 'sine', { unit: 'A', highlight: 'transformer' }),
    label('transformerType', 'stepUp', 'type', 'Step-up or step-down', 'More turns on the secondary raise the voltage.', { '-1': 'step-down', '0': 'neither (1 : 1)', '1': 'step-up' }, 'neutral', { highlight: 'transformer' }),
    {
      id: 'lineLoss',
      symbol: 'loss',
      name: 'Share lost in the line (%)',
      meaning: 'Sending 10 kW along a 2 Ω line at Vs: (P/Vs)² × 2 Ω as a share of the 10 kW.',
      result: 'lineLoss',
      format: { kind: 'sig', figures: 3 },
      color: 'secant',
      highlight: 'transformer',
      unavailable: [{ when: { type: 'compare', quantity: 'lineOverloaded', op: 'eq', value: 1 }, text: 'over 100%: at this voltage the line would waste more than the power sent' }],
    },
    { id: 'lcPeriod', symbol: 'T', name: 'Period of LC oscillation (Entrance)', meaning: '2π√(LC) for a charged capacitor across the coil, with no resistance.', result: 'lcPeriod', format: { kind: 'sig', figures: 3 }, unit: 's', color: 'angle', highlight: 'lc' },
    num('lcShare', 'lcShare', 'U_E/U', 'Share of the LC energy in the capacitor (Entrance)', 'cos²(ω₀t): 1 when the capacitor is fully charged, 0 when the current is greatest.', 2, 'secant', { highlight: 'lc' }),
  ],
  equations: [
    {
      id: 'rms',
      topic: 'rms',
      title: 'Peak and rms',
      words: 'rms voltage = peak voltage ÷ √2',
      tokens: [{ kind: 'ref', id: 'vrms' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'peakVoltage' }, { kind: 'op', value: '/' }, { kind: 'text', value: '√2' }],
      reading: 'The rms value is the steady voltage that would heat a resistor at the same average rate. 230 V mains swings to about 325 V and back.',
      assumptions: ['A sinusoidal supply'],
    },
    {
      id: 'inductive-reactance',
      topic: 'inductor',
      title: 'An inductor: the current lags by π/2',
      words: 'inductive reactance = angular frequency × inductance',
      tokens: [{ kind: 'ref', id: 'inductiveReactance' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'angularFrequency' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'inductance' }],
      reading: 'The coil’s back emf opposes every change of current, the more strongly the faster it changes, so X_L grows with f. The current peaks a quarter cycle after the voltage (with L in henry here).',
      assumptions: ['An ideal coil with no resistance', 'L in henry'],
      discoverable: true,
    },
    {
      id: 'capacitive-reactance',
      topic: 'capacitor',
      title: 'A capacitor: the current leads by π/2',
      words: 'capacitive reactance = 1 ÷ (angular frequency × capacitance)',
      tokens: [{ kind: 'ref', id: 'capacitiveReactance' }, { kind: 'op', value: '=' }, { kind: 'text', value: '1' }, { kind: 'op', value: '/' }, { kind: 'text', value: 'ωC' }],
      reading: 'Charge must flow on to the plates before the voltage across them builds up, so the current peaks a quarter cycle before the voltage. Faster reversals move more charge each second: X_C falls as f rises.',
      assumptions: ['An ideal capacitor'],
    },
    {
      id: 'phase-angle',
      topic: 'lcr-series',
      title: 'The phase angle',
      words: 'tan φ = (X_L − X_C) ÷ R',
      tokens: [{ kind: 'text', value: 'tan' }, { kind: 'ref', id: 'phaseAngle' }, { kind: 'op', value: '=' }, { kind: 'text', value: '(X_L − X_C)' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'resistance' }],
      reading: 'Here φ is how far the voltage phasor is ahead of the current’s: i = i_m sin(ωt − φ). NCERT writes i = i_m sin(ωt + φ) with tan φ = (X_C − X_L)/R: the same physics, with the sign of φ turned round. Say which you use.',
      assumptions: ['A series circuit on a sinusoidal supply'],
    },
    {
      id: 'impedance',
      topic: 'lcr-series',
      title: 'Impedance',
      words: 'Z = √(R² + (X_L − X_C)²)',
      tokens: [{ kind: 'ref', id: 'impedance' }, { kind: 'op', value: '=' }, { kind: 'text', value: '√(R² + (X_L − X_C)²)' }],
      reading: 'One current flows through all three. V_R is along it, V_L π/2 ahead and V_C π/2 behind, so V_L and V_C point opposite ways. Pythagoras on the phasor triangle gives V, and dividing by I gives Z.',
      assumptions: ['R, L and C in series'],
    },
    {
      id: 'ac-ohm',
      topic: 'lcr-series',
      title: 'Current in the circuit',
      words: 'rms current = rms voltage ÷ impedance',
      tokens: [{ kind: 'ref', id: 'current' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'vrms' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'impedance' }],
      reading: 'Ohm’s law for AC, with the impedance in place of the resistance.',
      assumptions: ['rms values throughout'],
    },
    {
      id: 'resonance-frequency',
      topic: 'resonance',
      title: 'Resonance',
      words: 'resonant frequency = 1 ÷ (2π√(LC))',
      tokens: [{ kind: 'ref', id: 'resonantFrequency' }, { kind: 'op', value: '=' }, { kind: 'text', value: '1' }, { kind: 'op', value: '/' }, { kind: 'text', value: '2π√(LC)' }],
      reading: 'When X_L = X_C the reactances cancel: Z = R, and the current is greatest and in step with the voltage. That happens at ω₀L = 1/(ω₀C). Tuning a radio sets f₀ to the station’s frequency.',
      assumptions: ['A series LCR circuit'],
      discoverable: true,
    },
    {
      id: 'ac-power',
      topic: 'ac-power',
      title: 'Average power',
      words: 'average power = rms voltage × rms current × power factor',
      tokens: [{ kind: 'ref', id: 'averagePower' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'vrms' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'current' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'powerFactor' }],
      reading: 'p = vi swings every cycle. Averaged, only the part of the current in step with the voltage counts. cos φ = R/Z, so P = I²R: only the resistance turns energy into heat.',
      assumptions: ['rms values', 'A steady sinusoidal supply'],
    },
    {
      id: 'wattless',
      topic: 'wattless',
      title: 'Wattless current',
      words: 'wattless current = rms current × sin φ',
      tokens: [{ kind: 'ref', id: 'wattlessCurrent' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'current' }, { kind: 'op', value: '·' }, { kind: 'text', value: 'sin φ' }],
      reading: 'The part of the current at π/2 to the voltage stores energy for a quarter cycle and gives it all back in the next. In a pure L or C all of the current is wattless, yet it still heats the wires that carry it.',
      assumptions: ['Ideal L and C'],
    },
    {
      id: 'transformer-ratio',
      topic: 'transformer',
      title: 'The transformer',
      words: 'secondary voltage ÷ primary voltage = secondary turns ÷ primary turns',
      tokens: [{ kind: 'ref', id: 'secondaryVoltage' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'vrms' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'ns' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'np' }],
      reading: 'One changing flux threads every turn of both coils, so every turn has the same emf: the voltages are in the ratio of the turns. A steady current changes no flux, so a transformer does nothing with DC.',
      assumptions: ['An ideal transformer: no flux leakage, no resistance, no eddy-current or hysteresis loss'],
      discoverable: true,
    },
    {
      id: 'transformer-power',
      topic: 'transformer',
      title: 'Power in, power out',
      words: 'primary current × primary voltage = secondary current × secondary voltage',
      tokens: [{ kind: 'ref', id: 'primaryCurrent' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'vrms' }, { kind: 'op', value: '=' }, { kind: 'ref', id: 'secondaryCurrent' }, { kind: 'op', value: '·' }, { kind: 'ref', id: 'secondaryVoltage' }],
      reading: 'With nothing lost, stepping the voltage up steps the current down. Power sent at a high voltage needs only a small current, and the I²r loss in the line falls as the square of it.',
      assumptions: ['An ideal transformer'],
    },
    {
      id: 'quality-factor',
      topic: 'sharpness',
      title: 'Sharpness of resonance (Entrance)',
      words: 'Q = ω₀L ÷ R',
      tokens: [{ kind: 'ref', id: 'quality' }, { kind: 'op', value: '=' }, { kind: 'text', value: 'ω₀L' }, { kind: 'op', value: '/' }, { kind: 'ref', id: 'resistance' }],
      reading: 'Less resistance, a taller and narrower peak: the bandwidth is R/L in rad/s, or R/(2πL) in hertz, and Q = ω₀/(R/L). At resonance V_L = V_C = Q times the supply.',
      assumptions: ['A series LCR circuit'],
    },
    {
      id: 'lc-oscillation',
      topic: 'lc-oscillations',
      title: 'LC oscillations (Entrance)',
      words: 'period = 2π√(LC), since ω₀ = 1 ÷ √(LC)',
      tokens: [{ kind: 'ref', id: 'lcPeriod' }, { kind: 'op', value: '=' }, { kind: 'text', value: '2π√(LC)' }],
      reading: 'A charged capacitor drives a current through the coil; the coil’s back emf keeps it flowing until the capacitor is charged the other way, and back again. q = q₀ cos ω₀t, and q²/2C + Li²/2 stays the same, like the energy of a mass on a spring.',
      assumptions: ['No resistance, so no energy is lost'],
    },
  ],
  simulation: {
    model: 'accircuit',
    params: { circuit: 'R' },
    playLabel: 'Turn the phasors',
  },
  visualization: {
    renderer: 'accircuit',
    hint: 'Choose the circuit and change f, R, L or C. Press play to turn the phasors: the clock is slowed right down.',
    layers: [
      { id: 'circuit', label: 'Circuit' },
      { id: 'phasors', label: 'Phasors' },
      { id: 'traces', label: 'v and i against time' },
      { id: 'power', label: 'Power p = vi' },
      { id: 'resonance', label: 'Resonance curve' },
      { id: 'transformer', label: 'Transformer' },
      { id: 'lc', label: 'LC circuit (Entrance)' },
      { id: 'labels', label: 'Numbers', optional: true },
    ],
  },
  modes: [
    { id: 'phase', label: 'Phase', description: 'R, L or C on its own: which peaks first', layers: ['circuit', 'phasors', 'traces', 'labels'], graphs: [], equations: ['rms', 'inductive-reactance', 'capacitive-reactance'] },
    { id: 'lcr', label: 'LCR', description: 'Impedance and resonance, by phasors', layers: ['circuit', 'phasors', 'resonance', 'labels'], graphs: [], equations: ['phase-angle', 'impedance', 'ac-ohm', 'resonance-frequency'] },
    { id: 'power', label: 'Power', description: 'Average power, the power factor and wattless current', layers: ['phasors', 'traces', 'power', 'labels'], graphs: [], equations: ['ac-power', 'wattless'] },
    { id: 'transformer', label: 'Transformer', description: 'The turns ratio, and why power is sent at high voltage', layers: ['transformer', 'labels'], graphs: [], equations: ['transformer-ratio', 'transformer-power'] },
    { id: 'lc', label: 'LC (Entrance)', description: 'Entrance extras: LC oscillations and the sharpness of resonance', layers: ['lc', 'labels'], graphs: [], equations: ['lc-oscillation', 'quality-factor'] },
  ],
  defaultMode: 'phase',
  graphs: [],
  activities: {
    observe: [
      { id: 'lagging', prompt: 'In the series LCR circuit, make the current lag the voltage.', hint: 'Make X_L the larger reactance: raise f or L.', condition: { type: 'all', conditions: [circuitIs(3), { type: 'compare', quantity: 'lagLead', op: 'eq', value: 1 }] } },
      { id: 'find-resonance', prompt: 'In the series LCR circuit, find the frequency where the current is greatest.', hint: 'Watch the dot climb the resonance curve.', condition: { type: 'all', conditions: [circuitIs(3), { type: 'compare', quantity: 'atResonance', op: 'eq', value: 1 }] } },
      { id: 'no-power', prompt: 'Find a circuit in which a current flows but no average power is taken.', hint: 'Try one element that stores energy and gives it back.', condition: { type: 'compare', quantity: 'powerFactor', op: 'eq', value: 0 } },
      { id: 'step-up', prompt: 'Make the transformer give more than 1000 V.', hint: 'More turns on the secondary than on the primary.', condition: { type: 'compare', quantity: 'vs', op: 'gt', value: 1000 } },
    ],
    predict: [
      {
        id: 'inductor-frequency',
        question: 'An ideal 100 mH coil is on a 220 V supply. The frequency rises from 50 Hz to 100 Hz. What happens to the current?',
        variable: 'freq',
        from: 50,
        to: 100,
        quantity: 'irms',
        options: ['increase', 'decrease', 'same'],
        mode: 'phase',
        given: { circuit: 'L', vrms: 220, inductance: 100 },
        explanation: 'It halves, from about 7.0 A to 3.5 A: X_L = 2πfL doubles, from 31.4 Ω to 62.8 Ω.',
      },
      {
        id: 'capacitor-frequency',
        question: 'A 10 µF capacitor is on a 220 V supply. The frequency rises from 50 Hz to 100 Hz. What happens to the current?',
        variable: 'freq',
        from: 50,
        to: 100,
        quantity: 'irms',
        options: ['increase', 'decrease', 'same'],
        mode: 'phase',
        given: { circuit: 'C', vrms: 220, capacitance: 10 },
        explanation: 'It doubles, from about 0.69 A to 1.38 A: X_C = 1/(2πfC) halves, from 318 Ω to 159 Ω.',
      },
      {
        id: 'towards-resonance',
        question: 'L = 100 mH, C = 10 µF and R = 10 Ω in series on 230 V. The frequency rises from 100 Hz to 159 Hz. What happens to the current?',
        variable: 'freq',
        from: 100,
        to: 159,
        quantity: 'irms',
        options: ['increase', 'decrease', 'same'],
        mode: 'lcr',
        given: { circuit: 'LCR', vrms: 230, resistance: 10, inductance: 100, capacitance: 10 },
        explanation: 'It rises from about 2.4 A to 23 A. At 100 Hz X_C (159 Ω) is far larger than X_L (63 Ω); at 159 Hz both are about 100 Ω and cancel, leaving only the 10 Ω resistance.',
      },
      {
        id: 'more-turns',
        question: 'A transformer has 1000 primary turns on 230 V. The secondary turns rise from 50 to 100. What happens to the secondary voltage?',
        variable: 'ns',
        from: 50,
        to: 100,
        quantity: 'vs',
        options: ['increase', 'decrease', 'same'],
        mode: 'transformer',
        given: { vrms: 230, np: 1000 },
        explanation: 'It doubles, from 11.5 V to 23 V: V_s = V_p N_s/N_p.',
      },
    ],
    experiment: {
      title: 'Hunting resonance',
      instructions: 'Series LCR with L = 100 mH, C = 10 µF and R = 10 Ω on 230 V. Record the current and the impedance at 100, 140, 159, 180 and 250 Hz.',
      columns: ['freq', 'current', 'impedance'],
      minRows: 4,
      discovery: {
        question: 'Where is the current greatest?',
        choices: [
          { id: 'equal', label: 'Where X_L = X_C, at f₀ = 1/(2π√(LC))', correct: true },
          { id: 'low', label: 'At the lowest frequency', correct: false },
          { id: 'high', label: 'At the highest frequency', correct: false },
          { id: 'flat', label: 'It is the same at every frequency', correct: false },
        ],
        reveals: 'resonance-frequency',
        insight: 'The reactances cancel at f₀ ≈ 159 Hz, leaving Z = R = 10 Ω. On either side one reactance wins and the impedance climbs.',
      },
    },
    explain: [
      {
        id: 'one-element',
        title: 'Which peaks first',
        body: 'The current {{currentPhase}}: φ, the angle by which the voltage leads the current, is {{phaseAngle}}. The opposition is Z = {{impedance}} Ω, so {{current}} A rms flows (peak {{peakCurrent}} A), while the voltage peaks at {{peakVoltage}} V.',
        when: { type: 'compare', quantity: 'circuit', op: 'lte', value: 2 },
      },
      {
        id: 'lcr',
        title: 'Adding the phasors',
        body: 'X_L = {{inductiveReactance}} Ω and X_C = {{capacitiveReactance}} Ω, so Z = {{impedance}} Ω and {{current}} A rms flows. The current {{currentPhase}}: φ, the angle by which the voltage leads it, is {{phaseAngle}}. V_R = {{resistorVoltage}} V, V_L = {{inductorVoltage}} V and V_C = {{capacitorVoltage}} V add as phasors, not as numbers, to the supply voltage.',
        when: { type: 'all', conditions: [circuitIs(3), { type: 'not', condition: inStepAtResonance }] },
      },
      {
        id: 'at-resonance',
        title: 'Resonance',
        body: 'Near f₀ = {{resonantFrequency}} Hz the reactances all but cancel: Z = {{impedance}} Ω, practically R, and {{current}} A rms flows, in step with the voltage. V_L = {{inductorVoltage}} V and V_C = {{capacitorVoltage}} V cancel each other, though each can be far larger than the supply.',
        when: inStepAtResonance,
      },
      {
        id: 'power',
        title: 'Power',
        body: 'The power factor is {{powerFactor}}, so the circuit takes {{averagePower}} W on average. Of the {{current}} A, {{wattlessCurrent}} A is wattless: it flows back and forth without taking power.',
      },
      {
        id: 'transformer',
        title: 'The transformer',
        body: 'This is {{transformerType}}: the secondary gives {{secondaryVoltage}} V and {{secondaryCurrent}} A, while the primary draws {{primaryCurrent}} A. Sending 10 kW at this voltage along a 2 Ω line would lose {{lineLoss}}% of it.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'transformer' }, { type: 'compare', quantity: 'lineOverloaded', op: 'eq', value: 0 }] },
      },
      {
        id: 'transformer-overloaded',
        title: 'The transformer',
        body: 'This is {{transformerType}}: the secondary gives only {{secondaryVoltage}} V. Sending 10 kW at so low a voltage would need so large a current that a 2 Ω line would waste more than the whole 10 kW: step the voltage up.',
        when: { type: 'all', conditions: [{ type: 'mode', is: 'transformer' }, { type: 'compare', quantity: 'lineOverloaded', op: 'eq', value: 1 }] },
      },
      {
        id: 'lc',
        title: 'LC oscillations (Entrance)',
        body: 'Charged and joined to the coil, the capacitor holds {{lcShare}} of the energy now; the rest is in the coil’s field. One full swing takes {{lcPeriod}} s.',
        when: { type: 'mode', is: 'lc' },
      },
    ],
    challenges: [
      {
        id: 'mains-resonance',
        title: 'Resonate with the mains',
        prompt: 'Make the series LCR circuit resonate at the mains frequency, 50 Hz.',
        goal: { type: 'all', conditions: [circuitIs(3), { type: 'compare', quantity: 'freq', op: 'eq', value: 50 }, { type: 'compare', quantity: 'atResonance', op: 'eq', value: 1 }] },
        hint: 'f₀ = 1/(2π√(LC)), so LC must be about 1.0 × 10⁻⁵ s². Try a large L.',
        success: 'For example 1000 mH with 10 µF: f₀ = 1/(2π√(10⁻⁵)) ≈ 50.3 Hz.',
        controls: ['inductance', 'capacitance'],
        given: { circuit: 'LCR', freq: 50 },
        mode: 'lcr',
      },
      {
        id: 'charger',
        title: 'A 12 V supply from the mains',
        prompt: 'The primary has 1000 turns on 240 V mains. Choose the secondary turns that give 12 V.',
        goal: { type: 'compare', quantity: 'vs', op: 'eq', value: 12, tolerance: 0.1 },
        hint: 'N_s/N_p = V_s/V_p = 12/240.',
        success: 'N_s = 50 turns: a step-down ratio of 1 : 20.',
        controls: ['ns'],
        given: { vrms: 240, np: 1000 },
        mode: 'transformer',
      },
      {
        id: 'half-power-factor',
        title: 'A power factor of one half',
        prompt: 'R = 50 Ω, L = 100 mH and C = 10 µF in series. Find a frequency at which the power factor is 0.5.',
        goal: { type: 'all', conditions: [circuitIs(3), { type: 'compare', quantity: 'powerFactor', op: 'eq', value: 0.5, tolerance: 0.02 }] },
        hint: 'cos φ = R/Z = 0.5 needs |X_L − X_C| = √3 R ≈ 87 Ω.',
        success: 'About 105 Hz (capacitive, the current leads) or about 242 Hz (inductive, the current lags).',
        controls: ['freq'],
        given: { circuit: 'LCR', resistance: 50, inductance: 100, capacitance: 10 },
        mode: 'power',
      },
    ],
  },
  watch: [
    { narration: 'A 100 Ω resistor on 220 V rms mains at 50 Hz. The voltage peaks at $\\sqrt{2}\\times220 \\approx 311$ V, and $I = V/R = 2.2$ A rms flows, in step with the voltage.', set: { circuit: 'R', vrms: 220, freq: 50, resistance: 100 }, mode: 'phase' },
    { narration: 'Swap in an ideal 100 mH coil. $X_L = 2\\pi fL \\approx 31.4\\ \\Omega$, and the current now peaks a quarter cycle after the voltage: it lags by $\\pi/2$.', set: { circuit: 'L', inductance: 100 } },
    { narration: 'A 10 µF capacitor instead: $X_C = 1/(2\\pi fC) \\approx 318\\ \\Omega$, and the current peaks a quarter cycle before the voltage: it leads by $\\pi/2$.', set: { circuit: 'C', capacitance: 10 } },
    { narration: 'All three in series, with R = 10 Ω, on 230 V at 100 Hz. $X_L \\approx 63\\ \\Omega$ and $X_C \\approx 159\\ \\Omega$: the capacitor wins, $Z = \\sqrt{R^2 + (X_L - X_C)^2} \\approx 97\\ \\Omega$, and about 2.4 A flows, leading the voltage.', set: { circuit: 'LCR', resistance: 10, vrms: 230, freq: 100 }, mode: 'lcr' },
    { narration: 'Raise f to 159 Hz, near $f_0 = 1/(2\\pi\\sqrt{LC}) \\approx 159$ Hz. The reactances cancel, $Z = R$, and about 23 A flows, in step with the voltage. $V_L$ and $V_C$ are each about 2300 V, ten times the supply.', set: { freq: 159 } },
    { narration: 'Back to the coil alone at 50 Hz on 220 V. About 7 A flows, yet the power factor is 0 and the average power is 0 W: all of this current is wattless.', set: { circuit: 'L', freq: 50, vrms: 220 }, mode: 'power' },
    { narration: 'A transformer with 100 primary turns and 2000 secondary turns on 230 V: $V_s = V_p N_s/N_p = 4600$ V. Sent at that voltage, 10 kW needs only about 2.2 A, and a 2 Ω line wastes under 0.1 % of it.', set: { np: 100, ns: 2000, vrms: 230 }, mode: 'transformer' },
    { narration: 'Entrance extra: a charged 10 µF capacitor across the 100 mH coil, with no resistance. The energy swings between the capacitor and the coil every half period, $T = 2\\pi\\sqrt{LC} \\approx 6.3$ ms.', set: { inductance: 100, capacitance: 10 }, mode: 'lc' },
  ],
  examForm: [
    { title: 'Values', md: 'Series LCR: $R = 30\\ \\Omega$, $X_L = 90\\ \\Omega$, $X_C = 50\\ \\Omega$, $V = 200$ V (rms).' },
    { title: 'Impedance and current', md: '$Z = \\sqrt{R^2 + (X_L - X_C)^2} = \\sqrt{30^2 + 40^2} = 50\\ \\Omega$, $\\quad I = \\dfrac{V}{Z} = \\dfrac{200}{50} = 4$ A (rms)' },
    { title: 'Power', md: '$\\cos\\varphi = \\dfrac{R}{Z} = 0.6$, $\\quad P = VI\\cos\\varphi = 200\\times4\\times0.6 = 480$ W; the current lags, since $X_L > X_C$.' },
  ],
};

export const labs: LabSpec[] = [lab];
