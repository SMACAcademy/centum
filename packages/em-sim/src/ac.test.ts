import { describe, expect, it } from 'vitest';
import { acSeries, resonance, transformer } from './index';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('acSeries: complex impedance, rms values sampled over one period (Review Focus 3)', () => {
  const [R, L, C, Vrms] = [40, 0.5, 20e-6, 220];
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));

  it('at resonance Z = R, the power factor is 1, VL = VC and all the voltage is across R', () => {
    const out = acSeries({ R, L, C, Vrms, f: f0 });
    expect(rel(out.Z, R)).toBeLessThan(1e-9);
    expect(Math.abs(out.phase)).toBeLessThan(1e-9);
    expect(rel(out.powerFactor, 1)).toBeLessThan(1e-9);
    expect(rel(out.VL, out.VC)).toBeLessThan(1e-9);
    expect(rel(out.VR, Vrms)).toBeLessThan(1e-9);
    expect(rel(out.Irms, Vrms / R)).toBeLessThan(1e-9);
    expect(rel(out.power, (Vrms * Vrms) / R)).toBeLessThan(1e-9);
  });

  it('a pure inductor draws zero average power, with the current lagging by 90°', () => {
    const out = acSeries({ L: 0.2, Vrms, f: 50 });
    expect(Math.abs(out.power)).toBeLessThan(1e-9 * Vrms * out.Irms);
    expect(Math.abs(out.phase - Math.PI / 2)).toBeLessThan(1e-12);
    expect(Math.abs(out.powerFactor)).toBeLessThan(1e-12);
    expect(rel(out.Irms, Vrms / (2 * Math.PI * 50 * 0.2))).toBeLessThan(1e-9);
  });

  it('a pure capacitor draws zero average power, with the current leading by 90°', () => {
    const out = acSeries({ C: 10e-6, Vrms, f: 50 });
    expect(Math.abs(out.power)).toBeLessThan(1e-9 * Vrms * out.Irms);
    expect(Math.abs(out.phase + Math.PI / 2)).toBeLessThan(1e-12);
    expect(rel(out.Irms, Vrms * 2 * Math.PI * 50 * 10e-6)).toBeLessThan(1e-9);
  });

  it('a resistor alone takes Vrms²/R, in phase', () => {
    const out = acSeries({ R: 100, Vrms: 230, f: 50 });
    expect(rel(out.power, (230 * 230) / 100)).toBeLessThan(1e-9);
    expect(out.phase).toBe(0);
  });

  it('peak current is √2 times rms; an inductive circuit lags, a capacitive one leads', () => {
    const out = acSeries({ R: 30, L: 0.4 / Math.PI, Vrms: 200, f: 50 });
    expect(rel(out.Ipeak, Math.SQRT2 * out.Irms)).toBeLessThan(1e-12);
    expect(rel(out.Z, 50)).toBeLessThan(1e-9);
    expect(rel(out.powerFactor, 0.6)).toBeLessThan(1e-9);
    expect(out.phase).toBeGreaterThan(0);
    expect(acSeries({ R: 30, C: 1e-4, Vrms: 200, f: 50 }).phase).toBeLessThan(0);
  });

  it('the rms element voltages do not add up to the source, but the phasors do: VR² + (VL − VC)² = V²', () => {
    const out = acSeries({ R, L, C, Vrms, f: 80 });
    expect(out.VR + out.VL + out.VC).toBeGreaterThan(Vrms);
    expect(rel(out.VR ** 2 + (out.VL - out.VC) ** 2, Vrms ** 2)).toBeLessThan(1e-9);
  });

  it('names what it cannot give: a capacitor blocks DC, and a circuit with no element is a short', () => {
    expect(() => acSeries({ R: 10, C: 1e-6, Vrms: 5, f: 0 })).toThrow(/blocks/);
    expect(() => acSeries({ Vrms: 5, f: 50 })).toThrow(RangeError);
  });
});

describe('resonance: found where the reactance changes sign, and the half-power points by search', () => {
  it('f0 = 1/2π√LC, Q = ω0L/R and the bandwidth is R/2πL', () => {
    const [L, C, R] = [0.5, 20e-6, 40];
    const out = resonance({ L, C, R });
    expect(rel(out.f0, 1 / (2 * Math.PI * Math.sqrt(L * C)))).toBeLessThan(1e-9);
    expect(rel(out.Q, (out.omega0 * L) / R)).toBeLessThan(1e-6);
    expect(rel(out.bandwidth, R / (2 * Math.PI * L))).toBeLessThan(1e-6);
    const peak = acSeries({ R, L, C, Vrms: 1, f: out.f0 }).Irms;
    for (const f of [out.f1, out.f2]) expect(rel(acSeries({ R, L, C, Vrms: 1, f }).Irms, peak / Math.SQRT2)).toBeLessThan(1e-9);
  });

  it('with R = 0 the bandwidth is zero and Q unbounded', () => {
    const out = resonance({ L: 1e-3, C: 1e-9, R: 0 });
    expect(out.bandwidth).toBe(0);
    expect(out.Q).toBe(Infinity);
  });
});

describe('transformer: one flux linking both coils (ideal)', () => {
  it('steps the voltage by Ns/Np and the current by Np/Ns, conserving power', () => {
    const up = transformer({ Np: 100, Ns: 2000, Vp: 220, Ip: 10 });
    expect(rel(up.Vs, 4400)).toBeLessThan(1e-9);
    expect(rel(up.Is!, 0.5)).toBeLessThan(1e-9);
    expect(up.kind).toBe('step-up');
    expect(transformer({ Np: 500, Ns: 50, Vp: 230 }).kind).toBe('step-down');
    expect(transformer({ Np: 500, Ns: 50, Vp: 230 }).Is).toBeUndefined();
  });
});
