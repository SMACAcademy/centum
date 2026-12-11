import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { BOHR_PRECISE, bohrOrbit, bohrTransition, ionisationEnergy, levelTransition, transitionsFrom } from './index';

const h = fact('h').value;
const c = fact('c').value;
const e = fact('e').value;
const me = fact('me').value;
const eps0 = fact('eps0').value;
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

// The hand values with the facts' rounded constants: r₁ = ε₀h²/(πme²), v₁ = e²/(2ε₀h), E₁ = −me⁴/(8ε₀²h²).
const r1 = (eps0 * h * h) / (Math.PI * me * e * e);
const v1 = (e * e) / (2 * eps0 * h);
const E1 = -(me * e ** 4) / (8 * eps0 ** 2 * h ** 2);

describe('bohrOrbit: r and v from the force balance and mvr = nh/2π (root finding), E = KE + PE', () => {
  it('hydrogen n = 1 agrees with the hand values (r₁ = 5.318 × 10⁻¹¹ m, v₁ = 2.18 × 10⁶ m/s with these constants)', () => {
    const o = bohrOrbit({ n: 1 });
    expect(rel(o.radius, r1)).toBeLessThan(1e-9);
    expect(rel(o.radius, 5.31783e-11)).toBeLessThan(1e-5);
    expect(rel(o.speed, v1)).toBeLessThan(1e-9);
    expect(rel(o.energy, E1)).toBeLessThan(1e-9);
    expect(rel(o.kineticEnergy, -E1)).toBeLessThan(1e-9);
    expect(rel(o.potentialEnergy, 2 * E1)).toBeLessThan(1e-9);
    expect(rel(o.angularMomentum, h / (2 * Math.PI))).toBeLessThan(1e-12);
  });

  it('the reprint’s results: r ≈ 5.3 × 10⁻¹¹ m, v ≈ 2.2 × 10⁶ m/s, an orbital frequency near 6.6 × 10¹⁵ Hz', () => {
    const o = bohrOrbit({ n: 1 });
    expect(rel(o.radius, 5.3e-11)).toBeLessThan(0.01);
    expect(rel(o.speed, 2.2e6)).toBeLessThan(0.01);
    expect(rel(o.orbitalFrequency, 6.6e15)).toBeLessThan(0.02);
    expect(rel(o.period, 1 / o.orbitalFrequency)).toBeLessThan(1e-12);
  });

  it('with precise constants the ground state is −2.18 × 10⁻¹⁸ J = −13.6 eV, E₂ = −3.40 eV and E₃ = −1.51 eV (the reprint)', () => {
    const eV = BOHR_PRECISE.e;
    expect(rel(bohrOrbit({ n: 1, constants: BOHR_PRECISE }).energy, -2.18e-18)).toBeLessThan(1e-3);
    expect(rel(bohrOrbit({ n: 1, constants: BOHR_PRECISE }).energy / eV, -13.6)).toBeLessThan(1e-3);
    expect(rel(bohrOrbit({ n: 2, constants: BOHR_PRECISE }).energy / eV, -3.4)).toBeLessThan(1e-3);
    expect(rel(bohrOrbit({ n: 3, constants: BOHR_PRECISE }).energy / eV, -1.51)).toBeLessThan(2e-3);
    expect(rel(bohrOrbit({ n: 1, constants: BOHR_PRECISE }).radius, 5.29e-11)).toBeLessThan(1e-3);
  });

  it('scales as the model says: r ∝ n²/Z, v ∝ Z/n, E ∝ Z²/n²', () => {
    const base = bohrOrbit({ n: 1 });
    const o = bohrOrbit({ n: 3, Z: 2 });
    expect(rel(o.radius, (base.radius * 9) / 2)).toBeLessThan(1e-9);
    expect(rel(o.speed, (base.speed * 2) / 3)).toBeLessThan(1e-9);
    expect(rel(o.energy, (base.energy * 4) / 9)).toBeLessThan(1e-9);
  });

  it('the orbit holds exactly n de Broglie wavelengths', () => {
    for (const n of [1, 2, 5]) expect(bohrOrbit({ n }).wavesPerOrbit).toBeCloseTo(n, 9);
  });

  it('has no orbit for n = 0, a fractional n or Z < 1', () => {
    expect(() => bohrOrbit({ n: 0 })).toThrow(RangeError);
    expect(() => bohrOrbit({ n: 1.5 })).toThrow(RangeError);
    expect(() => bohrOrbit({ n: -2 })).toThrow(RangeError);
    expect(() => bohrOrbit({ n: 1, Z: 0 })).toThrow(RangeError);
  });
});

describe('transitions from level differences', () => {
  it('3 → 2 in hydrogen emits ΔE = |E₁|(1/4 − 1/9), λ = hc/ΔE by hand', () => {
    const t = bohrTransition({ from: 3, to: 2 });
    const dE = -E1 * (1 / 4 - 1 / 9);
    expect(t.emitted).toBe(true);
    expect(rel(t.energy, dE)).toBeLessThan(1e-9);
    expect(rel(t.wavelength, (h * c) / dE)).toBeLessThan(1e-9);
    expect(rel(t.frequency, dE / h)).toBeLessThan(1e-9);
  });

  it('upward is absorption; the reprint’s 10.2 eV and 12.09 eV excitations with precise constants', () => {
    const up = bohrTransition({ from: 1, to: 2, constants: BOHR_PRECISE });
    expect(up.emitted).toBe(false);
    expect(rel(up.energy / BOHR_PRECISE.e, 10.2)).toBeLessThan(1e-3);
    expect(rel(bohrTransition({ from: 1, to: 3, constants: BOHR_PRECISE }).energy / BOHR_PRECISE.e, 12.09)).toBeLessThan(1e-3);
    expect(() => bohrTransition({ from: 2, to: 2 })).toThrow(RangeError);
  });

  it('levelTransition takes the level energies a question gives: −1.51 eV to −3.40 eV emits 1.89 eV (λ = hc/ΔE)', () => {
    const t = levelTransition({ from: -1.51 * e, to: -3.4 * e });
    expect(t.emitted).toBe(true);
    expect(rel(t.energy, 1.89 * e)).toBeLessThan(1e-9);
    expect(rel(t.wavelength, (h * c) / (1.89 * e))).toBeLessThan(1e-9);
    expect(levelTransition({ from: -3.4 * e, to: -1.51 * e }).emitted).toBe(false);
    expect(() => levelTransition({ from: -3.4 * e, to: -3.4 * e })).toThrow(RangeError);
  });

  it('ionisation energy is what takes the electron from level n to E = 0', () => {
    expect(rel(ionisationEnergy({ n: 1 }), -E1)).toBeLessThan(1e-9);
    expect(rel(ionisationEnergy({ n: 1, constants: BOHR_PRECISE }) / BOHR_PRECISE.e, 13.6)).toBeLessThan(1e-3);
    expect(rel(ionisationEnergy({ n: 2, Z: 2 }), -E1)).toBeLessThan(1e-9);
  });

  it('transitionsFrom(n) lists every downward jump once: 6 from n = 4', () => {
    const list = transitionsFrom(4);
    expect(list).toHaveLength(6);
    expect(new Set(list.map((t) => `${t.from}-${t.to}`)).size).toBe(6);
    expect(list.every((t) => t.from > t.to && t.to >= 1)).toBe(true);
    expect(transitionsFrom(1)).toEqual([]);
  });
});
