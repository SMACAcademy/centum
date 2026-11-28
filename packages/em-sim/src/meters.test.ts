import { dcOperatingPoint, type Netlist } from '@centum/circuit-sim';
import { describe, expect, it } from 'vitest';
import { galvanometer } from './index';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);
const solve = (net: Netlist) => {
  const r = dcOperatingPoint(net);
  if (!r.ok) throw new Error(r.error.message);
  return r;
};

describe('galvanometer: conversions found by DC solves, and confirmed by a separate one', () => {
  const [G, Ig] = [50, 5e-3];

  it('toAmmeter(I): the shunt that lets Ig through the coil at full scale I', () => {
    const I = 2;
    const { shunt, resistance } = galvanometer({ G, Ig }).toAmmeter(I);
    expect(rel(shunt, (Ig * G) / (I - Ig))).toBeLessThan(1e-9);
    expect(rel(resistance, (G * shunt) / (G + shunt))).toBeLessThan(1e-9);
    // Drive I into the meter and read the coil's current.
    const r = solve({
      elements: [
        { kind: 'I', id: 'src', from: '0', to: 'a', amps: I },
        { kind: 'R', id: 'G', a: 'a', b: '0', ohms: G },
        { kind: 'R', id: 'S', a: 'a', b: '0', ohms: shunt },
      ],
    });
    expect(rel(r.elements.G!.current, Ig)).toBeLessThan(1e-9);
  });

  it('toVoltmeter(V): the series resistance that gives Ig at full scale V', () => {
    const V = 10;
    const { series, resistance } = galvanometer({ G, Ig }).toVoltmeter(V);
    expect(rel(series, V / Ig - G)).toBeLessThan(1e-9);
    expect(rel(resistance, G + series)).toBeLessThan(1e-9);
    // The coil sits next to ground, so circuit-sim's 1 pS node leak parallels G rather than the series resistor.
    const r = solve({
      elements: [
        { kind: 'V', id: 'src', pos: 'top', neg: '0', volts: V },
        { kind: 'R', id: 'Rs', a: 'top', b: 'coil', ohms: series },
        { kind: 'R', id: 'G', a: 'coil', b: '0', ohms: G },
      ],
    });
    expect(rel(r.elements.G!.current, Ig)).toBeLessThan(1e-9);
  });

  it('stays exact for a megohm series resistor (a 100 V range on a 100 μA coil)', () => {
    const { series } = galvanometer({ G: 100, Ig: 100e-6 }).toVoltmeter(100);
    expect(rel(series, 1e6 - 100)).toBeLessThan(1e-9);
  });

  it('refuses a range the coil alone already covers', () => {
    expect(() => galvanometer({ G, Ig }).toAmmeter(Ig)).toThrow(RangeError);
    expect(() => galvanometer({ G, Ig }).toVoltmeter(Ig * G)).toThrow(RangeError);
  });
});
