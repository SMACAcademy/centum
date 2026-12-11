import { dcOperatingPoint, isGround, type Element, type NodeId } from '@centum/circuit-sim';
import { goldenMax, nonNegative, positive } from './solve';

/**
 * Junction diodes in circuits by case analysis (plan 2D Task 2). A diode is ideal (a closed switch when forward
 * biased, open otherwise) or has an offset (knee) voltage and an optional forward resistance. Each combination of
 * on and off diodes is solved as a DC circuit by @centum/circuit-sim, and the one that agrees with itself is kept: an
 * on diode must carry current from anode to cathode, and an off diode must have no more than its knee across it.
 * Rectifiers are a sine source sampled over one cycle, each sample solved the same way. No reverse current is
 * modelled: an off diode carries exactly 0 A, which is the ideal model's value and not a measurement. SI units.
 */

/** A diode's model: `knee` the offset (cut-in) voltage, V (default 0, ideal); `resistance` its forward resistance, Ω (default 0). */
export interface DiodeModel {
  knee?: number;
  resistance?: number;
}

export interface Diode {
  id: string;
  anode: NodeId;
  cathode: NodeId;
  model?: DiodeModel;
}

export interface DiodeCircuitResult {
  /** Each diode's state. */
  states: Record<string, 'on' | 'off'>;
  /** Each diode's current from anode to cathode, A (exactly 0 when off). */
  currents: Record<string, number>;
  /** Each diode's V(anode) − V(cathode), V. */
  voltages: Record<string, number>;
  /** Every node's potential, V (ground 0). */
  nodeVoltages: Record<NodeId, number>;
  /** Each other element's current, voltage and power, as @centum/circuit-sim reports them. */
  elements: Record<string, { current: number; voltage: number; power: number }>;
}

/**
 * While states are judged an off diode is this resistance, so that no node floats: its conductance is a thousand
 * times circuit-sim's 10⁻¹² S from each node to ground, which would otherwise pull a floating node to 0 V.
 */
const OFF_OHMS = 1e9;

/**
 * Solves a circuit of resistors and sources (circuit-sim elements, ground node '0') with diodes, by trying every
 * on/off combination (fewest on first) and keeping the first that agrees with itself. At most 8 diodes. Throws when
 * the circuit cannot be solved or no combination agrees.
 */
export function diodeCircuit({ elements, diodes }: { elements: readonly Element[]; diodes: readonly Diode[] }): DiodeCircuitResult {
  if (diodes.length > 8) throw new RangeError('at most 8 diodes');
  const models = diodes.map((d) => {
    const knee = d.model?.knee ?? 0;
    const resistance = d.model?.resistance ?? 0;
    nonNegative(`diode ${d.id}'s knee voltage`, knee);
    nonNegative(`diode ${d.id}'s forward resistance`, resistance);
    return { ...d, knee, resistance };
  });
  // Each state's circuit: an on diode is a source of its knee voltage (+ at the anode) in series with its forward
  // resistance, if any; an off diode is a leak of OFF_OHMS while the states are judged, and nothing at all when the
  // chosen state is solved again for the reported values.
  const build = (mask: number, leak: boolean) => {
    const net: Element[] = [...elements];
    models.forEach((d, i) => {
      if (mask & (1 << i)) {
        const mid = d.resistance > 0 ? `${d.id}.mid` : d.cathode;
        net.push({ kind: 'V', id: `${d.id}.on`, pos: d.anode, neg: mid, volts: d.knee });
        if (d.resistance > 0) net.push({ kind: 'R', id: `${d.id}.rf`, a: mid, b: d.cathode, ohms: d.resistance });
      } else if (leak) net.push({ kind: 'R', id: `${d.id}.off`, a: d.anode, b: d.cathode, ohms: OFF_OHMS });
    });
    return dcOperatingPoint({ elements: net });
  };
  const combos = Array.from({ length: 2 ** diodes.length }, (_, mask) => mask).sort((a, b) => bits(a) - bits(b) || a - b);
  let failure = '';
  for (const mask of combos) {
    const judged = build(mask, true);
    if (!judged.ok) {
      failure = judged.error.message;
      continue;
    }
    const scaleV = Math.max(1e-12, ...Object.values(judged.nodeVoltages).map(Math.abs));
    const scaleI = Math.max(1e-15, ...Object.values(judged.elements).map((r) => Math.abs(r.current)));
    const consistent = models.every((d, i) => {
      if (mask & (1 << i)) return judged.elements[`${d.id}.on`]!.current >= -1e-6 * scaleI;
      const at = (n: NodeId) => (isGround(n) ? 0 : (judged.nodeVoltages[n] ?? 0));
      return at(d.anode) - at(d.cathode) <= d.knee + 1e-9 * scaleV;
    });
    if (!consistent) continue;
    // Report from the chosen state with the off diodes open, unless that leaves a node floating.
    const open = build(mask, false);
    const dc = open.ok && open.floatingNodes.length === 0 ? open : judged;
    const at = (n: NodeId) => (isGround(n) ? 0 : (dc.nodeVoltages[n] ?? 0));
    const states: Record<string, 'on' | 'off'> = {};
    const currents: Record<string, number> = {};
    const voltages: Record<string, number> = {};
    models.forEach((d, i) => {
      const on = (mask & (1 << i)) !== 0;
      states[d.id] = on ? 'on' : 'off';
      // circuit-sim counts a source's current from + to − through it, so anode → cathode is positive here.
      currents[d.id] = on ? Math.max(0, dc.elements[`${d.id}.on`]!.current) : 0;
      voltages[d.id] = at(d.anode) - at(d.cathode);
    });
    const others: DiodeCircuitResult['elements'] = {};
    for (const el of elements) others[el.id] = dc.elements[el.id]!;
    const nodeVoltages: Record<NodeId, number> = {};
    for (const [n, v] of Object.entries(dc.nodeVoltages)) if (!n.includes('.')) nodeVoltages[n] = v;
    return { states, currents, voltages, nodeVoltages, elements: others };
  }
  throw new RangeError(failure ? `the circuit cannot be solved: ${failure}` : 'no combination of diode states agrees with itself');
}

const bits = (x: number) => {
  let n = 0;
  for (; x; x &= x - 1) n++;
  return n;
};

/**
 * A source of emf E (V), a resistor R (Ω) and one diode in series. `forward` (default true) puts the diode's anode
 * toward the source's + terminal; false turns it round (reverse bias). Returns the diode's state, the loop current
 * (A, 0 when off), the voltage across the diode (anode − cathode, V) and across the resistor (V).
 */
export function diodeSeries({ emf, resistance, diode = {}, forward = true }: { emf: number; resistance: number; diode?: DiodeModel; forward?: boolean }): {
  state: 'on' | 'off';
  current: number;
  diodeVoltage: number;
  resistorVoltage: number;
} {
  if (!Number.isFinite(emf)) throw new RangeError(`the emf must be a finite number (got ${emf})`);
  positive('the resistance', resistance);
  const out = diodeCircuit({
    elements: [
      { kind: 'V', id: 'E', pos: 'p', neg: '0', volts: emf },
      { kind: 'R', id: 'R', a: 'k', b: '0', ohms: resistance },
    ],
    diodes: [forward ? { id: 'D', anode: 'p', cathode: 'k', model: diode } : { id: 'D', anode: 'k', cathode: 'p', model: diode }],
  });
  return { state: out.states.D!, current: out.currents.D!, diodeVoltage: out.voltages.D!, resistorVoltage: out.elements.R!.voltage };
}

/** The rectifier circuits: one diode, two diodes on a centre-tapped transformer, or a bridge of four. */
export type RectifierKind = 'half-wave' | 'centre-tap' | 'bridge';

export interface RectifierSample {
  /** s, from the start of the cycle (the input rising through zero). */
  t: number;
  /** The input, V: the source for half-wave and bridge, the upper half of the secondary (A to the centre tap) for centre-tap. */
  input: number;
  /** The voltage across the load, V (the output terminal relative to the other end of the load). */
  output: number;
  /** The diodes conducting at that instant. */
  conducting: string[];
}

export interface RectifierResult {
  kind: RectifierKind;
  samples: RectifierSample[];
  /** The largest size of the output, V (found by golden-section search on the circuit). */
  peakOutput: number;
  /** The mean output over the cycle, V (signed). */
  averageOutput: number;
  /** The rms output over the cycle, V. */
  rmsOutput: number;
  /** Output pulses per input cycle: 1 half-wave, 2 full-wave, 0 when nothing conducts. */
  pulsesPerCycle: number;
  /** pulsesPerCycle × the input frequency, Hz. */
  outputFrequency: number;
  /** The diodes that conduct at some time in the positive half-cycle of the input, and in the negative half. */
  positiveHalf: string[];
  negativeHalf: string[];
  /** The sign of the output: `none` when no diode ever conducts. */
  polarity: 'positive' | 'negative' | 'none';
}

/**
 * A rectifier driven by a sine of amplitude `peak` (V) at `frequency` (Hz, default 50) into a load (Ω, default
 * 1 kΩ), sampled at `samples` instants (default 720) across one cycle, each solved by diodeCircuit.
 *
 * - `half-wave`: source between `in` and ground; D1 from `in` to the output, the load from the output to ground.
 * - `centre-tap` (the full-wave circuit the text draws): the secondary's ends A and B are at +peak sin ωt and
 *   −peak sin ωt from the centre tap (ground); D1 from A and D2 from B to the output; the load from the output to the
 *   centre tap. `peak` is each half-secondary's amplitude.
 * - `bridge`: source between p and q (ground); D1 p → out, D2 q → out, D3 ret → p, D4 ret → q; the load from out to
 *   ret. D1 and D4 conduct in the positive half, D2 and D3 in the negative.
 *
 * `reversed` turns every diode round, which makes the output negative. `diode` is the model for every diode.
 */
export function rectifier({
  kind,
  peak,
  frequency = 50,
  load = 1000,
  diode = {},
  reversed = false,
  samples = 720,
}: {
  kind: RectifierKind;
  peak: number;
  frequency?: number;
  load?: number;
  diode?: DiodeModel;
  reversed?: boolean;
  samples?: number;
}): RectifierResult {
  positive('the peak input', peak);
  positive('the frequency', frequency);
  positive('the load', load);
  if (!Number.isInteger(samples) || samples < 8) throw new RangeError('at least 8 samples');
  const T = 1 / frequency;
  const d = (id: string, anode: string, cathode: string): Diode => (reversed ? { id, anode: cathode, cathode: anode, model: diode } : { id, anode, cathode, model: diode });
  const circuit = (vin: number): { elements: Element[]; diodes: Diode[]; ret: string } => {
    switch (kind) {
      case 'half-wave':
        return {
          elements: [
            { kind: 'V', id: 'S', pos: 'in', neg: '0', volts: vin },
            { kind: 'R', id: 'RL', a: 'out', b: '0', ohms: load },
          ],
          diodes: [d('D1', 'in', 'out')],
          ret: '0',
        };
      case 'centre-tap':
        return {
          elements: [
            { kind: 'V', id: 'SA', pos: 'A', neg: '0', volts: vin },
            { kind: 'V', id: 'SB', pos: 'B', neg: '0', volts: -vin },
            { kind: 'R', id: 'RL', a: 'out', b: '0', ohms: load },
          ],
          diodes: [d('D1', 'A', 'out'), d('D2', 'B', 'out')],
          ret: '0',
        };
      case 'bridge':
        return {
          elements: [
            { kind: 'V', id: 'S', pos: 'p', neg: '0', volts: vin },
            { kind: 'R', id: 'RL', a: 'out', b: 'ret', ohms: load },
          ],
          diodes: [d('D1', 'p', 'out'), d('D2', '0', 'out'), d('D3', 'ret', 'p'), d('D4', 'ret', '0')],
          ret: 'ret',
        };
      default:
        throw new RangeError(`unknown rectifier ${String(kind)}`);
    }
  };
  const solveAt = (t: number) => {
    const input = peak * Math.sin(2 * Math.PI * frequency * t);
    const { elements, diodes, ret } = circuit(input);
    const out = diodeCircuit({ elements, diodes });
    const v = (n: string) => (n === '0' ? 0 : (out.nodeVoltages[n] ?? 0));
    const conducting = Object.entries(out.states)
      .filter(([, s]) => s === 'on')
      .map(([id]) => id)
      .sort();
    return { t, input, output: v('out') - v(ret), conducting };
  };
  // Midpoints of equal slices of the cycle, so no sample falls on a zero crossing.
  const list: RectifierSample[] = Array.from({ length: samples }, (_, k) => solveAt(((k + 0.5) * T) / samples));
  const average = list.reduce((s, x) => s + x.output, 0) / samples;
  const rms = Math.sqrt(list.reduce((s, x) => s + x.output * x.output, 0) / samples);
  const half = (positive: boolean) => [...new Set(list.filter((x) => x.input > 0 === positive).flatMap((x) => x.conducting))].sort();
  const anyConducts = list.some((x) => x.conducting.length > 0);

  // Pulses: a pulse starts wherever a set of diodes starts conducting that was not conducting the instant before,
  // counted round the cycle (so a full-wave output, D1 then D2, is two pulses even with no gap between them).
  let pulses = 0;
  for (let k = 0; k < samples; k++) {
    const now = list[k]!.conducting.join(',');
    const before = list[(k + samples - 1) % samples]!.conducting.join(',');
    if (now !== '' && now !== before) pulses++;
  }
  if (anyConducts && pulses === 0) pulses = 1;

  // The peak: refine the largest sample by golden-section search on the circuit within a slice either side.
  let peakOutput = 0;
  if (anyConducts) {
    let best = 0;
    list.forEach((x, k) => {
      if (Math.abs(x.output) > Math.abs(list[best]!.output)) best = k;
    });
    const t0 = list[best]!.t;
    const slice = T / samples;
    const tPeak = goldenMax((t) => Math.abs(solveAt(t).output), t0 - slice, t0 + slice);
    peakOutput = Math.max(Math.abs(solveAt(tPeak).output), Math.abs(list[best]!.output));
  }
  return {
    kind,
    samples: list,
    peakOutput,
    averageOutput: anyConducts ? average : 0,
    rmsOutput: anyConducts ? rms : 0,
    pulsesPerCycle: pulses,
    outputFrequency: pulses * frequency,
    positiveHalf: half(true),
    negativeHalf: half(false),
    polarity: !anyConducts ? 'none' : average > 0 ? 'positive' : 'negative',
  };
}
