import { describe, expect, it } from 'vitest';
import { diodeCircuit, diodeSeries, rectifier } from './index';

// circuit-sim ties every node to ground through 10⁻¹² S, so currents agree to about 1 part in 10⁹, not to rounding.
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('diodeSeries: a source, a resistor and a diode, by case analysis', () => {
  it('an ideal diode, forward biased by 5 V through 1 kΩ: on, 5 mA, no voltage across it', () => {
    const out = diodeSeries({ emf: 5, resistance: 1000 });
    expect(out.state).toBe('on');
    expect(rel(out.current, 5e-3)).toBeLessThan(1e-7);
    expect(Math.abs(out.diodeVoltage)).toBeLessThan(1e-7);
    expect(rel(out.resistorVoltage, 5)).toBeLessThan(1e-7);
  });

  it('a 0.7 V knee: (5 − 0.7)/1000 = 4.3 mA; with 10 Ω forward resistance too, 4.3/1010 A', () => {
    const knee = diodeSeries({ emf: 5, resistance: 1000, diode: { knee: 0.7 } });
    expect(rel(knee.current, 4.3e-3)).toBeLessThan(1e-7);
    expect(rel(knee.diodeVoltage, 0.7)).toBeLessThan(1e-7);
    const both = diodeSeries({ emf: 5, resistance: 1000, diode: { knee: 0.7, resistance: 10 } });
    expect(rel(both.current, 4.3 / 1010)).toBeLessThan(1e-7);
    expect(rel(both.diodeVoltage, 0.7 + 10 * (4.3 / 1010))).toBeLessThan(1e-7);
  });

  it('reverse biased: off, no current (the ideal model has no reverse current), the whole emf across the diode', () => {
    const out = diodeSeries({ emf: 5, resistance: 1000, forward: false });
    expect(out.state).toBe('off');
    expect(out.current).toBe(0);
    expect(rel(out.diodeVoltage, -5)).toBeLessThan(1e-6);
    expect(Math.abs(out.resistorVoltage)).toBeLessThan(1e-6);
  });

  it('forward biased below the knee: off, with the emf across the diode', () => {
    const out = diodeSeries({ emf: 0.5, resistance: 1000, diode: { knee: 0.7 } });
    expect(out.state).toBe('off');
    expect(out.current).toBe(0);
    expect(rel(out.diodeVoltage, 0.5)).toBeLessThan(1e-6);
  });

  it('rejects a resistance that is not positive, or a negative knee', () => {
    expect(() => diodeSeries({ emf: 5, resistance: 0 })).toThrow(RangeError);
    expect(() => diodeSeries({ emf: 5, resistance: 100, diode: { knee: -0.1 } })).toThrow(RangeError);
  });
});

describe('diodeCircuit: any resistor network with diodes, each state tried and checked', () => {
  it('two diodes facing opposite ways across a 6 V source: only the forward one conducts', () => {
    // + at a; D1 a→b conducts through R1 to ground, D2 has its anode on c and cathode on a, and is reverse biased.
    const out = diodeCircuit({
      elements: [
        { kind: 'V', id: 'E', pos: 'a', neg: '0', volts: 6 },
        { kind: 'R', id: 'R1', a: 'b', b: '0', ohms: 100 },
        { kind: 'R', id: 'R2', a: 'c', b: '0', ohms: 100 },
      ],
      diodes: [
        { id: 'D1', anode: 'a', cathode: 'b' },
        { id: 'D2', anode: 'c', cathode: 'a' },
      ],
    });
    expect(out.states).toEqual({ D1: 'on', D2: 'off' });
    expect(rel(out.currents.D1!, 0.06)).toBeLessThan(1e-7);
    expect(out.currents.D2).toBe(0);
    expect(out.voltages.D2!).toBeLessThan(0);
  });

  it('a diode in parallel with a resistor: it clamps the branch to its knee', () => {
    // 10 V through 1 kΩ into node m, which has a 1 kΩ resistor and a 0.7 V diode to ground in parallel.
    const out = diodeCircuit({
      elements: [
        { kind: 'V', id: 'E', pos: 'a', neg: '0', volts: 10 },
        { kind: 'R', id: 'R1', a: 'a', b: 'm', ohms: 1000 },
        { kind: 'R', id: 'R2', a: 'm', b: '0', ohms: 1000 },
      ],
      diodes: [{ id: 'D', anode: 'm', cathode: '0', model: { knee: 0.7 } }],
    });
    expect(out.states.D).toBe('on');
    expect(rel(out.nodeVoltages.m!, 0.7)).toBeLessThan(1e-7);
    expect(rel(out.currents.D!, 9.3e-3 - 0.7e-3)).toBeLessThan(1e-7);
  });
});

describe('rectifier: the output sampled over one cycle of a sine input', () => {
  it('half-wave, ideal: peak Vm, average Vm/π, output in the positive half only, at the input frequency', () => {
    const out = rectifier({ kind: 'half-wave', peak: 10, frequency: 50 });
    expect(rel(out.peakOutput, 10)).toBeLessThan(1e-7);
    expect(rel(out.averageOutput, 10 / Math.PI)).toBeLessThan(1e-4);
    expect(rel(out.rmsOutput, 10 / 2)).toBeLessThan(1e-4);
    expect(out.positiveHalf).toEqual(['D1']);
    expect(out.negativeHalf).toEqual([]);
    expect(out.pulsesPerCycle).toBe(1);
    expect(out.outputFrequency).toBe(50);
    expect(out.polarity).toBe('positive');
    expect(out.samples.every((s) => s.output >= -1e-9)).toBe(true);
    expect(out.samples.filter((s) => s.input < 0).every((s) => Math.abs(s.output) < 1e-6)).toBe(true);
  });

  it('full-wave with a centre-tap transformer: D1 in the positive half, D2 in the negative, average 2Vm/π, twice the frequency', () => {
    const out = rectifier({ kind: 'centre-tap', peak: 10, frequency: 50 });
    expect(rel(out.peakOutput, 10)).toBeLessThan(1e-7);
    expect(rel(out.averageOutput, 20 / Math.PI)).toBeLessThan(1e-4);
    expect(out.positiveHalf).toEqual(['D1']);
    expect(out.negativeHalf).toEqual(['D2']);
    expect(out.pulsesPerCycle).toBe(2);
    expect(out.outputFrequency).toBe(100);
    expect(out.polarity).toBe('positive');
  });

  it('a bridge: D1 and D4 in the positive half, D2 and D3 in the negative; two knees in the path', () => {
    const out = rectifier({ kind: 'bridge', peak: 10, diode: { knee: 0.7 } });
    expect(out.positiveHalf).toEqual(['D1', 'D4']);
    expect(out.negativeHalf).toEqual(['D2', 'D3']);
    expect(rel(out.peakOutput, 10 - 1.4)).toBeLessThan(1e-6);
    expect(out.pulsesPerCycle).toBe(2);
  });

  it('a knee takes its drop off the peak, and the diode conducts for less than the half-cycle', () => {
    const out = rectifier({ kind: 'half-wave', peak: 10, diode: { knee: 0.7 } });
    expect(rel(out.peakOutput, 9.3)).toBeLessThan(1e-6);
    const conducting = out.samples.filter((s) => s.conducting.includes('D1')).length / out.samples.length;
    expect(conducting).toBeLessThan(0.5);
    expect(conducting).toBeGreaterThan(0.45);
  });

  it('diodes the other way round give a negative output (polarity)', () => {
    const half = rectifier({ kind: 'half-wave', peak: 10, reversed: true });
    expect(half.polarity).toBe('negative');
    expect(half.positiveHalf).toEqual([]);
    expect(half.negativeHalf).toEqual(['D1']);
    expect(rel(half.averageOutput, -10 / Math.PI)).toBeLessThan(1e-4);
    expect(rectifier({ kind: 'centre-tap', peak: 10, reversed: true }).polarity).toBe('negative');
  });

  it('a peak below the knee gives no output at all: polarity none, no diode conducts', () => {
    const out = rectifier({ kind: 'half-wave', peak: 0.5, diode: { knee: 0.7 } });
    expect(out.polarity).toBe('none');
    expect(out.peakOutput).toBe(0);
    expect(out.averageOutput).toBe(0);
    expect(out.pulsesPerCycle).toBe(0);
    expect(out.outputFrequency).toBe(0);
    expect(out.positiveHalf).toEqual([]);
  });
});
