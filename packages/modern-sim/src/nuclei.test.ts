import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { bindingEnergy, MASS_ENERGY_ROUNDED, massToEnergy, nuclearDensity, nuclearRadius, reactionQ } from './index';

const u = fact('u').value;
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

// Atomic masses in u (standard mass tables).
const H2 = { Z: 1, A: 2, mass: 2.014102 };
const H3 = { Z: 1, A: 3, mass: 3.016049 };
const He3 = { Z: 2, A: 3, mass: 3.016029 };
const H1 = { Z: 1, A: 1, mass: 1.007825 };
const n = { Z: 0, A: 1, mass: 1.008665 };

describe('massToEnergy: E = mc² in joules, then MeV with e (never 931.5 MeV/u)', () => {
  it('1 u is 1.4924 × 10⁻¹⁰ J = 931.5 MeV with the exact SI c and e (the reprint’s own working)', () => {
    const one = massToEnergy(u);
    expect(rel(one.joules, u * 299792458 ** 2)).toBeLessThan(1e-12);
    expect(rel(one.joules, 1.4924e-10)).toBeLessThan(1e-4);
    expect(rel(one.MeV, 931.5)).toBeLessThan(1e-4);
  });

  it('with the rounded c = 3 × 10⁸ m/s and e = 1.6 × 10⁻¹⁹ C, 1 u is 934.05 MeV: 0.27% off the 931.5 shortcut', () => {
    const one = massToEnergy(u, MASS_ENERGY_ROUNDED);
    expect(rel(one.MeV, (u * 9e16) / 1.6e-13)).toBeLessThan(1e-12);
    expect(rel(one.MeV, 931.5)).toBeGreaterThan(2e-3);
  });

  it('1 g of matter is 9 × 10¹³ J with c = 3 × 10⁸ m/s (the reprint)', () => {
    expect(rel(massToEnergy(1e-3, MASS_ENERGY_ROUNDED).joules, 9e13)).toBeLessThan(1e-12);
  });
});

describe('bindingEnergy: the mass defect in u, converted to kg with u, then E = Δm c²', () => {
  it('oxygen-16 from atomic masses (Z m_H + N m_n − M): Δm = 0.13699 u, about 127.5 MeV (the reprint)', () => {
    const b = bindingEnergy({ Z: 8, A: 16, mass: 15.99493 });
    expect(rel(b.massDefect, 8 * 1.007825 + 8 * 1.008665 - 15.99493)).toBeLessThan(1e-9);
    expect(rel(b.massDefectKg, b.massDefect * u)).toBeLessThan(1e-12);
    expect(rel(b.energy, b.massDefectKg * 299792458 ** 2)).toBeLessThan(1e-12);
    expect(rel(b.energyMeV, 127.5)).toBeLessThan(2e-3);
    expect(rel(b.perNucleonMeV, b.energyMeV / 16)).toBeLessThan(1e-12);
  });

  it('from a nuclear mass (Z m_p + N m_n − M): the reprint’s 15.99053 u nucleus', () => {
    const b = bindingEnergy({ Z: 8, A: 16, mass: 15.99053, masses: 'nuclear' });
    expect(rel(b.massDefect, 8 * 1.00727 + 8 * 1.008665 - 15.99053)).toBeLessThan(1e-9);
    expect(rel(b.massDefect, 0.13691)).toBeLessThan(5e-4);
  });

  it('iron-56 (55.934939 u): about 492.3 MeV, 8.79 MeV per nucleon, near the curve’s peak of about 8.75 MeV', () => {
    const b = bindingEnergy({ Z: 26, A: 56, mass: 55.934939 });
    expect(rel(b.energyMeV, 0.528461 * 931.494)).toBeLessThan(1e-5);
    expect(rel(b.perNucleonMeV, 8.75)).toBeLessThan(0.01);
  });

  it('rejects Z or A that are not whole numbers with 0 ≤ Z ≤ A, A ≥ 1', () => {
    expect(() => bindingEnergy({ Z: 9, A: 8, mass: 8 })).toThrow(RangeError);
    expect(() => bindingEnergy({ Z: 1.5, A: 3, mass: 3 })).toThrow(RangeError);
    expect(() => bindingEnergy({ Z: 1, A: 2, mass: -2 })).toThrow(RangeError);
  });
});

describe('reactionQ: Q from the mass difference of the two sides', () => {
  it('²H + ²H → ³He + n releases about 3.27 MeV; ²H + ²H → ³H + ¹H about 4.03 MeV (the reprint)', () => {
    const a = reactionQ({ reactants: [H2, H2], products: [He3, n] });
    expect(rel(a.massDifference, 2 * 2.014102 - 3.016029 - 1.008665)).toBeLessThan(1e-9);
    expect(rel(a.QMeV, 3.27)).toBeLessThan(2e-3);
    expect(a.exothermic).toBe(true);
    expect(rel(reactionQ({ reactants: [H2, H2], products: [H3, H1] }).QMeV, 4.03)).toBeLessThan(2e-3);
  });

  it('the reverse reaction needs the same energy: Q < 0, not exothermic', () => {
    const back = reactionQ({ reactants: [He3, n], products: [H2, H2] });
    expect(back.Q).toBeLessThan(0);
    expect(back.exothermic).toBe(false);
  });

  it('refuses a reaction that does not conserve charge or nucleon number', () => {
    expect(() => reactionQ({ reactants: [H2, H2], products: [He3] })).toThrow(/nucleon number/);
    expect(() => reactionQ({ reactants: [H2, H2], products: [H3, n] })).toThrow(/charge/);
  });
});

describe('nuclear size and density', () => {
  it('R = R₀A^(1/3), R₀ = 1.2 fm by default or as given', () => {
    expect(rel(nuclearRadius({ A: 27 }), 3.6e-15)).toBeLessThan(1e-12);
    expect(rel(nuclearRadius({ A: 125, R0: 1.1e-15 }), 5.5e-15)).toBeLessThan(1e-12);
    expect(() => nuclearRadius({ A: 0 })).toThrow(RangeError);
  });

  it('density by integrating the sphere’s volume: iron (55.85 u, A = 56) is 2.29 × 10¹⁷ kg/m³ (the reprint)', () => {
    const rho = nuclearDensity({ A: 56, mass: 55.85 });
    expect(rel(rho, (55.85 * u) / ((4 / 3) * Math.PI * (1.2e-15) ** 3 * 56))).toBeLessThan(1e-9);
    expect(rel(rho, 2.29e17)).toBeLessThan(2e-3);
  });

  it('with the mass A u by default, the same for every A: about 2.3 × 10¹⁷ kg/m³ (the reprint)', () => {
    expect(rel(nuclearDensity({ A: 4 }), nuclearDensity({ A: 238 }))).toBeLessThan(1e-9);
    expect(rel(nuclearDensity({ A: 4 }), 2.3e17)).toBeLessThan(0.01);
  });
});
