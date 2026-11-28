import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { capacitorNetwork, chargeSharing, insertDielectric, parallelPlate } from './index';

const eps0 = fact('eps0').value;
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);
const uF = 1e-6;

describe('capacitorNetwork: a nodal solve with charge conservation at isolated nodes (Review Focus 4)', () => {
  it('series: the same charge on each, the voltages in inverse ratio to C', () => {
    // 2, 3 and 6 μF in series on 12 V: 1/C = 1/2 + 1/3 + 1/6, so C = 1 μF, Q = 12 μC, V = 6, 4 and 2 V.
    const out = capacitorNetwork({
      nodes: ['a', 'm', 'n', 'b'],
      capacitors: [
        { a: 'a', b: 'm', C: 2 * uF },
        { a: 'm', b: 'n', C: 3 * uF },
        { a: 'n', b: 'b', C: 6 * uF },
      ],
      sources: [{ a: 'a', b: 'b', V: 12 }],
    });
    for (const q of out.charges) expect(rel(q, 12 * uF)).toBeLessThan(1e-12);
    expect(out.voltages.map((v) => Number(v.toFixed(9)))).toEqual([6, 4, 2]);
    expect(rel(out.sourceCharges[0]!, 12 * uF)).toBeLessThan(1e-12);
    expect(rel(out.energy, 0.5 * 1 * uF * 144)).toBeLessThan(1e-12);
    expect(out.potentials.b).toBe(0);
    expect(rel(out.potentials.a!, 12)).toBeLessThan(1e-12);
  });

  it('a mixed network agrees with the hand calculation', () => {
    // 4 μF in series with (2 μF ∥ 6 μF) on 12 V. By hand: 8 μF for the pair, C = (4 × 8)/(4 + 8) = 8/3 μF,
    // Q = 32 μC through the 4 μF (8 V across it), 4 V across the pair: 8 μC on the 2 μF and 24 μC on the 6 μF;
    // U = ½CV² = 192 μJ.
    const out = capacitorNetwork({
      nodes: ['p', 'm', 'q'],
      capacitors: [
        { a: 'p', b: 'm', C: 4 * uF },
        { a: 'm', b: 'q', C: 2 * uF },
        { a: 'm', b: 'q', C: 6 * uF },
      ],
      sources: [{ a: 'p', b: 'q', V: 12 }],
    });
    const [q1, q2, q3] = out.charges;
    expect(rel(q1!, 32 * uF)).toBeLessThan(1e-12);
    expect(rel(q2!, 8 * uF)).toBeLessThan(1e-12);
    expect(rel(q3!, 24 * uF)).toBeLessThan(1e-12);
    expect(rel(out.voltages[0]!, 8)).toBeLessThan(1e-12);
    expect(rel(out.potentials.m!, 4)).toBeLessThan(1e-12);
    expect(rel(out.energy, 192 * uF)).toBeLessThan(1e-12);
    expect(rel(out.sourceCharges[0]!, 32 * uF)).toBeLessThan(1e-12);
  });

  it('parallel: the same voltage on each, the charges add', () => {
    const out = capacitorNetwork({
      nodes: ['a', 'b'],
      capacitors: [
        { a: 'a', b: 'b', C: 1 * uF },
        { a: 'a', b: 'b', C: 5 * uF },
      ],
      sources: [{ a: 'a', b: 'b', V: 10 }],
    });
    expect(out.voltages.every((v) => rel(v, 10) < 1e-12)).toBe(true);
    expect(rel(out.sourceCharges[0]!, 60 * uF)).toBeLessThan(1e-12);
  });

  it('keeps a given charge on an isolated node: an unbalanced bridge and a pre-charged middle plate', () => {
    // A bridge with no source across its middle capacitor still balances the charge on each isolated node.
    const bridge = capacitorNetwork({
      nodes: ['a', 'x', 'y', 'b'],
      capacitors: [
        { a: 'a', b: 'x', C: 1 * uF },
        { a: 'a', b: 'y', C: 2 * uF },
        { a: 'x', b: 'y', C: 3 * uF },
        { a: 'x', b: 'b', C: 4 * uF },
        { a: 'y', b: 'b', C: 5 * uF },
      ],
      sources: [{ a: 'a', b: 'b', V: 10 }],
    });
    const [ax, ay, xy, xb, yb] = bridge.charges as [number, number, number, number, number];
    expect(Math.abs(-ax + xy + xb)).toBeLessThan(1e-12 * uF);
    expect(Math.abs(-ay - xy + yb)).toBeLessThan(1e-12 * uF);
    // Two 1 μF in series with their outer plates joined (a 0 V source), the middle node holding +4 μC.
    const held = capacitorNetwork({
      nodes: ['a', 'm', 'b'],
      capacitors: [
        { a: 'a', b: 'm', C: 1 * uF },
        { a: 'm', b: 'b', C: 1 * uF },
      ],
      sources: [{ a: 'a', b: 'b', V: 0 }],
      charges: { m: 4 * uF },
    });
    // The charge on the middle node is −Q1 + Q2 = 4 μC with Q1 = −Q2 (no source voltage): V_m = 2 V.
    expect(rel(held.potentials.m!, 2)).toBeLessThan(1e-12);
    expect(rel(-held.charges[0]! + held.charges[1]!, 4 * uF)).toBeLessThan(1e-12);
  });

  it('refuses unknown nodes, a capacitance that is not positive, a charge on a source terminal and an island with net charge', () => {
    const caps = [{ a: 'a', b: 'b', C: 1 * uF }];
    expect(() => capacitorNetwork({ nodes: ['a', 'b'], capacitors: [{ a: 'a', b: 'z', C: 1 }], sources: [] })).toThrow(RangeError);
    expect(() => capacitorNetwork({ nodes: ['a', 'b'], capacitors: [{ a: 'a', b: 'b', C: 0 }], sources: [] })).toThrow(RangeError);
    expect(() => capacitorNetwork({ nodes: ['a', 'b'], capacitors: caps, sources: [{ a: 'a', b: 'b', V: 1 }], charges: { a: 1e-6 } })).toThrow(RangeError);
    expect(() => capacitorNetwork({ nodes: ['a', 'b'], capacitors: caps, sources: [], charges: { a: 1e-6 } })).toThrow(RangeError);
  });
});

describe('chargeSharing: two charged capacitors joined, solved as a network', () => {
  it('like plates joined: V = (C1V1 + C2V2)/(C1 + C2), and the energy lost is C1C2(V1 − V2)²/2(C1 + C2)', () => {
    const out = chargeSharing({ C1: 2 * uF, V1: 100, C2: 3 * uF, V2: 0 });
    expect(rel(out.V, 40)).toBeLessThan(1e-12);
    expect(rel(out.energyLost, (2 * 3 * uF * uF * 100 * 100) / (2 * 5 * uF))).toBeLessThan(1e-12);
    expect(rel(out.energyBefore - out.energyAfter, out.energyLost)).toBeLessThan(1e-12);
    expect(rel(out.Q1 + out.Q2, 200 * uF)).toBeLessThan(1e-12);
  });

  it('opposite plates joined: V = (C1V1 − C2V2)/(C1 + C2), and more energy is lost', () => {
    const same = chargeSharing({ C1: 4 * uF, V1: 50, C2: 1 * uF, V2: 20 });
    const opposite = chargeSharing({ C1: 4 * uF, V1: 50, C2: 1 * uF, V2: 20, opposite: true });
    expect(rel(same.V, (200 + 20) / 5)).toBeLessThan(1e-12);
    expect(rel(opposite.V, (200 - 20) / 5)).toBeLessThan(1e-12);
    expect(rel(opposite.energyLost, (4 * 1 * uF * uF * 70 * 70) / (2 * 5 * uF))).toBeLessThan(1e-12);
    expect(opposite.energyLost).toBeGreaterThan(same.energyLost);
  });
});

describe('parallelPlate: C from E = σ/ε0 in each region, integrated across the gap', () => {
  const [A, d] = [0.02, 2e-3];

  it('ε0A/d with air, Kε0A/d filled', () => {
    expect(rel(parallelPlate({ A, d }).C, (eps0 * A) / d)).toBeLessThan(1e-12);
    expect(rel(parallelPlate({ A, d, K: 5 }).C, (5 * eps0 * A) / d)).toBeLessThan(1e-12);
  });

  it('a slab of thickness t: ε0A/(d − t + t/K); a metal slab: ε0A/(d − t)', () => {
    const [t, K] = [1e-3, 4];
    expect(rel(parallelPlate({ A, d, slab: { t, K } }).C, (eps0 * A) / (d - t + t / K))).toBeLessThan(1e-12);
    expect(rel(parallelPlate({ A, d, slab: { t, K: Infinity } }).C, (eps0 * A) / (d - t))).toBeLessThan(1e-12);
    expect(rel(parallelPlate({ A, d, slab: { t: d, K } }).C, (K * eps0 * A) / d)).toBeLessThan(1e-12);
  });

  it('reports the field in the gap and in the slab for a given charge', () => {
    const out = parallelPlate({ A, d, slab: { t: 1e-3, K: 4 } });
    expect(rel(out.fieldGap(1e-9), 1e-9 / A / eps0)).toBeLessThan(1e-12);
    expect(rel(out.fieldSlab(1e-9), 1e-9 / A / eps0 / 4)).toBeLessThan(1e-12);
  });

  it('refuses a slab thicker than the gap, a metal slab that fills it, and K below 1', () => {
    expect(() => parallelPlate({ A, d, slab: { t: 2 * d, K: 2 } })).toThrow(RangeError);
    expect(() => parallelPlate({ A, d, slab: { t: d, K: Infinity } })).toThrow(RangeError);
    expect(() => parallelPlate({ A, d, K: 0.5 })).toThrow(RangeError);
  });
});

describe('insertDielectric: the battery kept connected or disconnected (Review Focus 4)', () => {
  const [A, d, V, K] = [0.01, 1e-3, 100, 3];

  it('connected: V stays, Q and U grow K times', () => {
    const { before, after } = insertDielectric({ A, d, V, K, battery: 'connected' });
    expect(rel(after.V, V)).toBeLessThan(1e-12);
    expect(rel(after.Q, K * before.Q)).toBeLessThan(1e-12);
    expect(rel(after.U, K * before.U)).toBeLessThan(1e-12);
    expect(rel(before.U, 0.5 * ((eps0 * A) / d) * V * V)).toBeLessThan(1e-12);
  });

  it('disconnected: Q stays, V and U fall K times', () => {
    const { before, after } = insertDielectric({ A, d, V, K, battery: 'disconnected' });
    expect(rel(after.Q, before.Q)).toBeLessThan(1e-12);
    expect(rel(after.V, V / K)).toBeLessThan(1e-12);
    expect(rel(after.U, before.U / K)).toBeLessThan(1e-12);
  });

  it('works with a partial slab too', () => {
    const slab = { t: 0.5e-3, K: 2 };
    const { after } = insertDielectric({ A, d, V, slab, battery: 'disconnected' });
    expect(rel(after.V, V * ((d - slab.t + slab.t / slab.K) / d))).toBeLessThan(1e-12);
  });
});
