import { fact } from '@centum/facts';
import { positive, whole } from './solve';

/**
 * Nuclear masses and energies by numerical routes (plan 2D Task 2). Masses are given in u, converted to kg with
 * 1 u = 1.660539 × 10⁻²⁷ kg (@centum/facts `u`), turned into energy with E = mc² in joules and only then into MeV
 * with e. The 931.5 MeV/u shortcut is never used, so a generator that uses it is checked against an independent
 * route; the tests compare against it. Nuclear volumes are integrated numerically.
 */

const u = fact('u').value;
const mH = fact('mH_u').value;
const mp = fact('mp_u').value;
const mn = fact('mn_u').value;

/** The speed of light and the elementary charge used to turn mass into joules and joules into MeV. */
export interface MassEnergyConstants {
  /** m/s */
  c: number;
  /** C (1 MeV = 10⁶ e joules) */
  e: number;
}

/**
 * The exact SI values of c and e (the default), named here because @centum/facts holds only the rounded ones. With
 * them 1 u is 931.494 MeV, which is how the text gets 931.5 MeV, so a generator using 931.5 MeV/u agrees to 1 part
 * in 10⁵.
 */
export const MASS_ENERGY_SI: MassEnergyConstants = { c: 299792458, e: 1.602176634e-19 };
/**
 * The rounded c = 3 × 10⁸ m/s and e = 1.6 × 10⁻¹⁹ C from @centum/facts. With them 1 u is 934.05 MeV, 0.27% above
 * 931.5: use them only for a question that states these values for an E = mc² calculation.
 */
export const MASS_ENERGY_ROUNDED: MassEnergyConstants = { c: fact('c').value, e: fact('e').value };

/** The energy of a mass m (kg): E = mc² in J, and the same in MeV. */
export function massToEnergy(mass: number, constants: MassEnergyConstants = MASS_ENERGY_SI): { joules: number; MeV: number } {
  if (!Number.isFinite(mass)) throw new RangeError(`the mass must be a finite number (got ${mass})`);
  const joules = mass * constants.c * constants.c;
  return { joules, MeV: joules / (constants.e * 1e6) };
}

export interface BindingEnergy {
  /** The mass defect, u. */
  massDefect: number;
  /** The mass defect, kg. */
  massDefectKg: number;
  /** The binding energy Δm c², J. */
  energy: number;
  /** The binding energy, MeV. */
  energyMeV: number;
  /** The binding energy per nucleon, MeV. */
  perNucleonMeV: number;
}

function checkNuclide(Z: number, A: number) {
  whole('the mass number A', A, 1);
  whole('the atomic number Z', Z, 0);
  if (Z > A) throw new RangeError(`Z (${Z}) cannot be more than A (${A})`);
}

/**
 * The binding energy of the nuclide with Z protons and A nucleons, from its mass in u. With `masses: 'atomic'` (the
 * default) the mass is the neutral atom's and the defect is Z m_H + (A − Z) m_n − M, the electrons cancelling; with
 * `masses: 'nuclear'` it is the bare nucleus's and the defect is Z m_p + (A − Z) m_n − M. m_H, m_p and m_n come from
 * @centum/facts.
 */
export function bindingEnergy({ Z, A, mass, masses = 'atomic', constants = MASS_ENERGY_SI }: { Z: number; A: number; mass: number; masses?: 'atomic' | 'nuclear'; constants?: MassEnergyConstants }): BindingEnergy {
  checkNuclide(Z, A);
  positive('the mass', mass);
  const massDefect = Z * (masses === 'atomic' ? mH : mp) + (A - Z) * mn - mass;
  const massDefectKg = massDefect * u;
  const { joules, MeV } = massToEnergy(massDefectKg, constants);
  return { massDefect, massDefectKg, energy: joules, energyMeV: MeV, perNucleonMeV: MeV / A };
}

/** A particle in a reaction: its charge number Z, nucleon number A and mass in u (a neutron is Z 0, A 1). */
export interface Particle {
  Z: number;
  A: number;
  mass: number;
}

/**
 * The Q-value of a reaction: the mass of the reactants less that of the products (u, `massDifference`), as an energy
 * in J and MeV. Q > 0 releases energy (`exothermic`). Use atomic masses on both sides (the electrons then balance) or
 * nuclear masses on both. Throws when the two sides do not have the same total charge number or nucleon number.
 */
export function reactionQ({ reactants, products, constants = MASS_ENERGY_SI }: { reactants: readonly Particle[]; products: readonly Particle[]; constants?: MassEnergyConstants }): {
  massDifference: number;
  Q: number;
  QMeV: number;
  exothermic: boolean;
} {
  if (reactants.length === 0 || products.length === 0) throw new RangeError('a reaction needs reactants and products');
  for (const p of [...reactants, ...products]) {
    if (!Number.isInteger(p.Z) || !Number.isInteger(p.A) || p.A < 0) throw new RangeError('each particle needs a whole Z and A');
    if (!Number.isFinite(p.mass) || p.mass < 0) throw new RangeError('each particle needs a mass in u');
  }
  const sum = (list: readonly Particle[], key: keyof Particle) => list.reduce((s, p) => s + p[key], 0);
  if (sum(reactants, 'A') !== sum(products, 'A')) throw new RangeError(`the nucleon number is not conserved (${sum(reactants, 'A')} → ${sum(products, 'A')})`);
  if (sum(reactants, 'Z') !== sum(products, 'Z')) throw new RangeError(`the charge is not conserved (Z ${sum(reactants, 'Z')} → ${sum(products, 'Z')})`);
  const massDifference = sum(reactants, 'mass') - sum(products, 'mass');
  const { joules, MeV } = massToEnergy(massDifference * u, constants);
  return { massDifference, Q: joules, QMeV: MeV, exothermic: massDifference > 0 };
}

/** The nuclear radius R = R₀A^(1/3) (m), with R₀ in m (default 1.2 × 10⁻¹⁵ m, as the text gives). */
export function nuclearRadius({ A, R0 = 1.2e-15 }: { A: number; R0?: number }): number {
  whole('the mass number A', A, 1);
  positive('R₀', R0);
  return R0 * Math.cbrt(A);
}

/**
 * The density of a nucleus (kg/m³): its mass (u, default A u) converted to kg with u, over its volume, found by
 * integrating 4πr² dr from 0 to R = R₀A^(1/3) (Simpson's rule, exact for this integrand).
 */
export function nuclearDensity({ A, mass, R0 = 1.2e-15 }: { A: number; mass?: number; R0?: number }): number {
  const R = nuclearRadius({ A, R0 });
  const m = (mass ?? A) * u;
  positive('the mass', m);
  const steps = 64;
  const dr = R / steps;
  let volume = 0;
  for (let i = 0; i <= steps; i++) {
    const weight = i === 0 || i === steps ? 1 : i % 2 === 1 ? 4 : 2;
    volume += weight * 4 * Math.PI * (i * dr) ** 2;
  }
  volume *= dr / 3;
  return m / volume;
}
