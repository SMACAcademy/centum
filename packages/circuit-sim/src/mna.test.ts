// Ported from Circuit_Lab circuit-sim@20199a5 (mna.test.ts): the linear DC and diagnostics cases.
/**
 * Known-reference validation cases. Every expected value here is derived by
 * hand from first principles (Ohm, Kirchhoff, Shockley, Ebers–Moll, RC
 * exponential), not from the simulator itself.
 */
import { describe, expect, it } from 'vitest';
import { cell, dcOperatingPoint, type DcSuccess, type Netlist } from './index';

function ok(net: Netlist): DcSuccess {
  const r = dcOperatingPoint(net);
  if (!r.ok) throw new Error(`expected success, got ${r.error.code}: ${r.error.message}`);
  return r;
}

/** KCL: currents into every non-ground node must sum to ~0. */
function expectKcl(net: Netlist, r: DcSuccess) {
  const sums = new Map<string, number>();
  const add = (n: string, i: number) => sums.set(n, (sums.get(n) ?? 0) + i);
  for (const el of net.elements) {
    const res = r.elements[el.id]!;
    switch (el.kind) {
      case 'R':
      case 'SW':
      case 'A':
        add(el.a, -res.current);
        add(el.b, res.current);
        break;
      case 'V':
        add(el.pos, -res.current);
        add(el.neg, res.current);
        break;
      case 'I':
        add(el.from, -res.current);
        add(el.to, res.current);
        break;
    }
  }
  for (const [n, s] of sums) if (n !== '0' && n !== 'gnd') expect(Math.abs(s)).toBeLessThan(1e-9);
}

describe('linear DC circuits', () => {
  it("Ohm's law: 9 V across 1 kΩ gives 9 mA", () => {
    const net: Netlist = {
      elements: [
        { kind: 'V', id: 'V1', pos: 'n1', neg: '0', volts: 9 },
        { kind: 'R', id: 'R1', a: 'n1', b: '0', ohms: 1000 },
      ],
    };
    const r = ok(net);
    expect(r.elements.R1!.current).toBeCloseTo(0.009, 12);
    expect(r.elements.R1!.power).toBeCloseTo(0.081, 12);
    // Source delivers power → negative absorbed power, current flows out of + terminal
    expect(r.elements.V1!.current).toBeCloseTo(-0.009, 9);
    expect(r.elements.V1!.power).toBeCloseTo(-0.081, 9);
  });

  it('voltage divider 10k/4.7k from 5 V', () => {
    const net: Netlist = {
      elements: [
        { kind: 'V', id: 'V1', pos: 'vin', neg: 'gnd', volts: 5 },
        { kind: 'R', id: 'R1', a: 'vin', b: 'out', ohms: 10_000 },
        { kind: 'R', id: 'R2', a: 'out', b: 'gnd', ohms: 4_700 },
      ],
    };
    const r = ok(net);
    expect(r.nodeVoltages.out!).toBeCloseTo((5 * 4700) / 14700, 6);
    expectKcl(net, r);
  });

  it('series and parallel resistors combine as expected', () => {
    // 100 Ω in series with (220 Ω ∥ 330 Ω = 132 Ω) → 232 Ω total from 12 V
    const net: Netlist = {
      elements: [
        { kind: 'V', id: 'V1', pos: 'a', neg: '0', volts: 12 },
        { kind: 'R', id: 'R1', a: 'a', b: 'b', ohms: 100 },
        { kind: 'R', id: 'R2', a: 'b', b: '0', ohms: 220 },
        { kind: 'R', id: 'R3', a: 'b', b: '0', ohms: 330 },
      ],
    };
    const r = ok(net);
    expect(-r.elements.V1!.current).toBeCloseTo(12 / 232, 9);
    expect(r.elements.R2!.current / r.elements.R3!.current).toBeCloseTo(330 / 220, 9);
    expectKcl(net, r);
  });

  it('ammeter reads loop current without changing the circuit', () => {
    const net: Netlist = {
      elements: [
        { kind: 'V', id: 'V1', pos: 'a', neg: '0', volts: 5 },
        { kind: 'A', id: 'M1', a: 'a', b: 'b' },
        { kind: 'R', id: 'R1', a: 'b', b: '0', ohms: 250 },
      ],
    };
    expect(ok(net).elements.M1!.current).toBeCloseTo(0.02, 9);
  });

  it('open switch stops current; closed switch passes it', () => {
    const mk = (closed: boolean): Netlist => ({
      elements: [
        { kind: 'V', id: 'V1', pos: 'a', neg: '0', volts: 5 },
        { kind: 'SW', id: 'S1', a: 'a', b: 'b', closed },
        { kind: 'R', id: 'R1', a: 'b', b: '0', ohms: 1000 },
      ],
    });
    expect(Math.abs(ok(mk(false)).elements.R1!.current)).toBeLessThan(1e-9);
    expect(ok(mk(true)).elements.R1!.current).toBeCloseTo(5 / 1000.01, 9);
  });

  it('current source into a resistor', () => {
    const net: Netlist = {
      elements: [
        { kind: 'I', id: 'I1', from: '0', to: 'a', amps: 0.002 },
        { kind: 'R', id: 'R1', a: 'a', b: '0', ohms: 1500 },
      ],
    };
    expect(ok(net).nodeVoltages.a).toBeCloseTo(3, 6);
  });
});


describe('diagnostics', () => {
  it('reports a missing ground', () => {
    const r = dcOperatingPoint({
      elements: [
        { kind: 'V', id: 'V1', pos: 'a', neg: 'b', volts: 5 },
        { kind: 'R', id: 'R1', a: 'a', b: 'b', ohms: 100 },
      ],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('NO_GROUND');
  });

  it('reports a shorted supply', () => {
    const r = dcOperatingPoint({
      elements: [
        { kind: 'V', id: 'V1', pos: 'a', neg: '0', volts: 5 },
        { kind: 'SW', id: 'S1', a: 'a', b: '0', closed: true },
      ],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('SOURCE_SHORTED');
  });

  it('reports parallel voltage sources as a loop', () => {
    const r = dcOperatingPoint({
      elements: [
        { kind: 'V', id: 'V1', pos: 'a', neg: '0', volts: 5 },
        { kind: 'V', id: 'V2', pos: 'a', neg: '0', volts: 3.3 },
      ],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('VOLTAGE_SOURCE_LOOP');
  });

  it('flags floating parts of a circuit but still solves the rest', () => {
    const net: Netlist = {
      elements: [
        { kind: 'V', id: 'V1', pos: 'a', neg: '0', volts: 5 },
        { kind: 'R', id: 'R1', a: 'a', b: '0', ohms: 100 },
        { kind: 'R', id: 'R2', a: 'x', b: 'y', ohms: 100 },
      ],
    };
    const r = ok(net);
    expect(r.floatingNodes.sort()).toEqual(['x', 'y']);
    expect(r.warnings.some((w) => w.code === 'FLOATING_NODES')).toBe(true);
  });

  it('rejects non-physical values', () => {
    const r = dcOperatingPoint({
      elements: [
        { kind: 'V', id: 'V1', pos: 'a', neg: '0', volts: 5 },
        { kind: 'R', id: 'R1', a: 'a', b: '0', ohms: 0 },
      ],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('INVALID_VALUE');
  });
});

describe('Centum circuits (plan 1C Task 3)', () => {
  it('a 12 V cell with r = 0.5 Ω into 5.5 Ω gives 2 A and a terminal voltage of 11 V', () => {
    const net: Netlist = { elements: [...cell('E', 'p', '0', 12, 0.5), { kind: 'R', id: 'load', a: 'p', b: '0', ohms: 5.5 }] };
    const r = ok(net);
    expect(r.elements.load!.current).toBeCloseTo(2, 9);
    expect(r.nodeVoltages.p!).toBeCloseTo(11, 9);
    expectKcl(net, r);
  });

  it('a balanced bridge (R1..R4 = 10, 20, 30, 60 Ω) gives zero galvanometer current to 1e-12 A', () => {
    // NCERT layout: R1 = AB, R2 = AD... here a balanced set R2/R1 = R4/R3 with A the + terminal, C the − terminal.
    const net: Netlist = {
      elements: [
        { kind: 'V', id: 'E', pos: 'A', neg: '0', volts: 6 },
        { kind: 'R', id: 'R1', a: 'A', b: 'B', ohms: 10 },
        { kind: 'R', id: 'R2', a: 'A', b: 'D', ohms: 20 },
        { kind: 'R', id: 'R3', a: 'B', b: '0', ohms: 30 },
        { kind: 'R', id: 'R4', a: 'D', b: '0', ohms: 60 },
        { kind: 'R', id: 'G', a: 'B', b: 'D', ohms: 15 },
      ],
    };
    const r = ok(net);
    expect(Math.abs(r.elements.G!.current)).toBeLessThan(1e-12);
    expectKcl(net, r);
  });
});
