import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { fitStoppingLine, photoemission, photonEnergy, photonMomentum, photonRate, photonWavelength, reachesCollector, threshold, toElectronVolts, toJoules, workFunctionFromStopping } from './index';

const h = fact('h').value;
const c = fact('c').value;
const e = fact('e').value;
const me = fact('me').value;
const mp = fact('mp').value;
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('photons in SI units (h, c and e from @centum/facts)', () => {
  it('E = hν and E = hc/λ, by hand', () => {
    // 6.63e-34 J s × 6.0e14 Hz = 3.978e-19 J; the reprint's worked example gives 3.98 × 10⁻¹⁹ J.
    expect(rel(photonEnergy({ frequency: 6e14 }), 3.978e-19)).toBeLessThan(1e-12);
    expect(rel(photonEnergy({ frequency: 6e14 }), 3.98e-19)).toBeLessThan(1e-3);
    // hc = 1.989e-25 J m, so 500 nm carries 3.978e-19 J.
    expect(rel(photonEnergy({ wavelength: 500e-9 }), (h * c) / 500e-9)).toBeLessThan(1e-12);
  });

  it('photons per second from the power: 2.0 mW at 6.0 × 10¹⁴ Hz is about 5.0 × 10¹⁵ s⁻¹ (the reprint)', () => {
    expect(rel(photonRate(2e-3, { frequency: 6e14 }), 2e-3 / 3.978e-19)).toBeLessThan(1e-12);
    expect(rel(photonRate(2e-3, { frequency: 6e14 }), 5.0e15)).toBeLessThan(0.01);
  });

  it('momentum E/c, and the wavelength back from an energy by bisection', () => {
    expect(rel(photonMomentum({ wavelength: 500e-9 }), h / 500e-9)).toBeLessThan(1e-12);
    expect(rel(photonWavelength(3.978e-19), 500e-9)).toBeLessThan(1e-10);
    expect(() => photonWavelength(0)).toThrow(RangeError);
  });

  it('eV and joules convert with e = 1.6 × 10⁻¹⁹ C', () => {
    expect(toJoules(2)).toBe(2 * e);
    expect(rel(toElectronVolts(3.2e-19), 2)).toBeLessThan(1e-12);
  });

  it('rejects a light that is not a positive wavelength or frequency', () => {
    expect(() => photonEnergy({ wavelength: -1 })).toThrow(RangeError);
    expect(() => photonEnergy({ frequency: 0 })).toThrow(RangeError);
    expect(() => photonEnergy({} as never)).toThrow(RangeError);
  });
});

describe('threshold by bisection on the photon energy', () => {
  it('a work function of 2.14 eV: ν₀ ≈ 5.16 × 10¹⁴ Hz (the reprint), λ₀ = hc/φ by hand', () => {
    const phi = 2.14 * e;
    const t = threshold(phi);
    expect(rel(t.frequency, phi / h)).toBeLessThan(1e-10);
    expect(rel(t.frequency, 5.16e14)).toBeLessThan(1e-3);
    expect(rel(t.wavelength, (h * c) / phi)).toBeLessThan(1e-10);
  });
});

describe('photoemission: the stopping potential by bisection on a decelerating electron', () => {
  it('φ = 2 eV, ν = 10¹⁵ Hz: K = hν − φ = 3.43 × 10⁻¹⁹ J, V₀ = K/e = 2.14375 V, v = √(2K/m)', () => {
    const out = photoemission({ workFunction: 2 * e, frequency: 1e15 });
    if (!out.emits) throw new Error('expected emission');
    expect(rel(out.photonEnergy, 6.63e-19)).toBeLessThan(1e-12);
    expect(rel(out.maxKineticEnergy, 3.43e-19)).toBeLessThan(1e-12);
    expect(rel(out.stoppingPotential, 2.14375)).toBeLessThan(1e-9);
    expect(rel(out.maxSpeed, Math.sqrt((2 * 3.43e-19) / me))).toBeLessThan(1e-9);
    expect(out.atThreshold).toBe(false);
  });

  it('caesium (2.14 eV) with a 0.60 V stopping potential: light near 454 nm (the reprint) gives back 0.60 V', () => {
    const lambda = (h * c) / ((0.6 + 2.14) * e);
    expect(rel(lambda, 454e-9)).toBeLessThan(1e-3);
    const out = photoemission({ workFunction: 2.14 * e, wavelength: lambda });
    expect(out.emits && rel(out.stoppingPotential, 0.6)).toBeLessThan(1e-9);
  });

  it('the stopping potential does not depend on the charge carrier’s mass, but its speed does', () => {
    const electron = photoemission({ workFunction: 2 * e, frequency: 1e15 });
    const heavy = photoemission({ workFunction: 2 * e, frequency: 1e15, mass: mp });
    if (!electron.emits || !heavy.emits) throw new Error('expected emission');
    expect(rel(heavy.stoppingPotential, electron.stoppingPotential)).toBeLessThan(1e-9);
    expect(rel(electron.maxSpeed / heavy.maxSpeed, Math.sqrt(mp / me))).toBeLessThan(1e-9);
  });

  it('below threshold there is no emission: no stopping potential, no kinetic energy, and the shortfall in J', () => {
    const phi = 2.14 * e;
    const out = photoemission({ workFunction: phi, wavelength: 600e-9 });
    expect(out.emits).toBe(false);
    expect(out).not.toHaveProperty('stoppingPotential');
    expect(out).not.toHaveProperty('maxKineticEnergy');
    expect(!out.emits && rel(out.shortfall, phi - (h * c) / 600e-9)).toBeLessThan(1e-12);
  });

  it('at exactly the threshold the electrons leave with no kinetic energy: V₀ = 0, flagged atThreshold', () => {
    const phi = 2.14 * e;
    const out = photoemission({ workFunction: phi, frequency: phi / h });
    expect(out.emits).toBe(true);
    if (!out.emits) return;
    expect(out.atThreshold).toBe(true);
    expect(out.stoppingPotential).toBe(0);
  });

  it('reachesCollector: an electron with 1 eV gets across 0.99 V but not 1.01 V', () => {
    expect(reachesCollector({ kineticEnergy: e, retardingPotential: 0.99 })).toBe(true);
    expect(reachesCollector({ kineticEnergy: e, retardingPotential: 1.01 })).toBe(false);
    expect(reachesCollector({ kineticEnergy: e, retardingPotential: 0 })).toBe(true);
    expect(() => reachesCollector({ kineticEnergy: e, retardingPotential: -1 })).toThrow(RangeError);
  });
});

describe('the work function and Planck’s constant back from measurements', () => {
  it('φ from V₀ and the light, by bisection: 2.14375 V at 10¹⁵ Hz means φ = 2 eV', () => {
    expect(rel(workFunctionFromStopping({ stoppingPotential: 2.14375, frequency: 1e15 }), 2 * e)).toBeLessThan(1e-9);
    expect(() => workFunctionFromStopping({ stoppingPotential: 10, frequency: 1e15 })).toThrow(RangeError);
  });

  it('a least-squares line through (ν, V₀): slope h/e, intercept ν₀, h = e × slope, φ = hν₀', () => {
    const nu0 = 5e14;
    const points = [6e14, 8e14, 1e15].map((nu) => ({ frequency: nu, stoppingPotential: (h / e) * (nu - nu0) }));
    const fit = fitStoppingLine(points);
    expect(rel(fit.slope, h / e)).toBeLessThan(1e-9);
    expect(rel(fit.h, h)).toBeLessThan(1e-9);
    expect(rel(fit.thresholdFrequency, nu0)).toBeLessThan(1e-9);
    expect(rel(fit.workFunction, h * nu0)).toBeLessThan(1e-9);
    expect(() => fitStoppingLine([points[0]!])).toThrow(RangeError);
    expect(() => fitStoppingLine([points[0]!, points[0]!])).toThrow(RangeError);
  });
});
