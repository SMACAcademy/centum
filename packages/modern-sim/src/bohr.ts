import { fact } from '@centum/facts';
import { bisect, bisectPositive, finite, positive, whole } from './solve';

/**
 * The Bohr atom by numerical routes (plan 2D Task 2). For a hydrogen-like atom of nuclear charge Ze and level n, the
 * orbit radius is the root (by bisection on log r) of the force balance mv²/r = kZe²/r² with v taken from the
 * quantum condition mvr = nh/2π; the energy is the sum KE + PE. Transitions come from level differences, and the
 * photon's wavelength from bisection on hc/λ = ΔE. rₙ = ε₀n²h²/(πmZe²), Eₙ = −13.6Z²/n² eV and the Rydberg formula
 * are never used; the tests compare against them. SI units throughout.
 */

/** The constants a Bohr calculation uses. */
export interface BohrConstants {
  /** Planck's constant, J s. */
  h: number;
  /** The speed of light, m/s (for photon wavelengths). */
  c: number;
  /** The elementary charge, C. */
  e: number;
  /** The orbiting particle's mass, kg (the electron's). */
  me: number;
  /** The permittivity of free space, C² N⁻¹ m⁻². */
  eps0: number;
}

/** The rounded values Centum's questions state, from @centum/facts (the default). */
export const BOHR_FACTS: BohrConstants = { h: fact('h').value, c: fact('c').value, e: fact('e').value, me: fact('me').value, eps0: fact('eps0').value };

/**
 * CODATA 2018 values (h, c and e exact in the SI), named here because @centum/facts holds only the rounded ones.
 * With them the ground state comes out at −13.6 eV and the radius at 0.529 × 10⁻¹⁰ m, the values the text quotes; with
 * the rounded facts the ground state is −13.52 eV (0.6% less). Use these to check a question that gives Eₙ = −13.6/n² eV.
 */
export const BOHR_PRECISE: BohrConstants = { h: 6.62607015e-34, c: 299792458, e: 1.602176634e-19, me: 9.1093837015e-31, eps0: 8.8541878128e-12 };

export interface BohrOrbit {
  n: number;
  Z: number;
  /** m */
  radius: number;
  /** m/s */
  speed: number;
  /** J (positive) */
  kineticEnergy: number;
  /** J (negative: zero is the electron at rest far away) */
  potentialEnergy: number;
  /** KE + PE, J (negative for a bound state) */
  energy: number;
  /** mvr, J s */
  angularMomentum: number;
  /** The time for one orbit, s */
  period: number;
  /** Orbits per second, Hz */
  orbitalFrequency: number;
  /** The electron's de Broglie wavelength h/(mv), m */
  deBroglieWavelength: number;
  /** The orbit's circumference over that wavelength (n, as de Broglie's picture of the second postulate says). */
  wavesPerOrbit: number;
}

/** Throws for a level that is not a whole number n ≥ 1, or a nuclear charge Z that is not a whole number ≥ 1. */
function checkLevel(n: number, Z: number) {
  whole('the level n', n, 1);
  whole('the nuclear charge number Z', Z, 1);
}

/**
 * The nth Bohr orbit of a hydrogen-like atom with nuclear charge Ze (Z = 1 hydrogen, 2 for He⁺, …). `mass` replaces
 * the orbiting particle's mass (default the constants' mₑ). Throws RangeError for n = 0, a fractional or negative n,
 * or Z < 1: there is no such orbit.
 */
export function bohrOrbit({ n, Z = 1, mass, constants = BOHR_FACTS }: { n: number; Z?: number; mass?: number; constants?: BohrConstants }): BohrOrbit {
  checkLevel(n, Z);
  const { h, e, eps0 } = constants;
  const m = mass ?? constants.me;
  positive('the mass', m);
  const k = 1 / (4 * Math.PI * eps0);
  const L = (n * h) / (2 * Math.PI);
  const speedAt = (r: number) => L / (m * r);
  // The net inward force still needed beyond the Coulomb pull: positive inside the orbit, negative outside it.
  const residual = (logr: number) => {
    const r = Math.exp(logr);
    const v = speedAt(r);
    return (m * v * v) / r - (k * Z * e * e) / (r * r);
  };
  const radius = Math.exp(bisect(residual, Math.log(1e-16), Math.log(1e-3), 1e-17));
  const speed = speedAt(radius);
  const kineticEnergy = 0.5 * m * speed * speed;
  const potentialEnergy = -(k * Z * e * e) / radius;
  const period = (2 * Math.PI * radius) / speed;
  const deBroglie = h / (m * speed);
  return {
    n,
    Z,
    radius,
    speed,
    kineticEnergy,
    potentialEnergy,
    energy: kineticEnergy + potentialEnergy,
    angularMomentum: m * speed * radius,
    period,
    orbitalFrequency: 1 / period,
    deBroglieWavelength: deBroglie,
    wavesPerOrbit: (2 * Math.PI * radius) / deBroglie,
  };
}

/**
 * A photon for a jump between two energies: `energy` is the size of the difference (J), `emitted` is true when the
 * atom falls (from a higher level to a lower one) and false when it absorbs, and the photon's wavelength (m) and
 * frequency (Hz) follow by bisection on hc/λ = ΔE and hν = ΔE.
 */
export interface Transition {
  energy: number;
  emitted: boolean;
  wavelength: number;
  frequency: number;
}

function photonFor(from: number, to: number, constants: BohrConstants): Transition {
  finite('the starting energy', from);
  finite('the final energy', to);
  const energy = Math.abs(from - to);
  if (!(energy > 0)) throw new RangeError('the two levels must differ');
  const { h, c } = constants;
  return {
    energy,
    emitted: from > to,
    wavelength: bisectPositive((lambda) => (h * c) / lambda - energy, 500e-9),
    frequency: bisectPositive((nu) => h * nu - energy, 1e15),
  };
}

/** The jump from level `from` to level `to` of a hydrogen-like atom, with each level's energy from bohrOrbit. */
export function bohrTransition({ from, to, Z = 1, constants = BOHR_FACTS }: { from: number; to: number; Z?: number; constants?: BohrConstants }): Transition {
  checkLevel(from, Z);
  checkLevel(to, Z);
  if (from === to) throw new RangeError('the two levels must differ');
  return photonFor(bohrOrbit({ n: from, Z, constants }).energy, bohrOrbit({ n: to, Z, constants }).energy, constants);
}

/** The jump between two level energies a question gives (J, such as −1.51 eV and −3.40 eV in joules). */
export function levelTransition({ from, to, constants = BOHR_FACTS }: { from: number; to: number; constants?: BohrConstants }): Transition {
  return photonFor(from, to, constants);
}

/** The energy (J) that takes the electron from level n (default 1) to rest far away (E = 0). */
export function ionisationEnergy({ n = 1, Z = 1, constants = BOHR_FACTS }: { n?: number; Z?: number; constants?: BohrConstants } = {}): number {
  return -bohrOrbit({ n, Z, constants }).energy;
}

/** Every downward jump an atom in level n can make, one entry per pair of levels (from > to ≥ 1). */
export function transitionsFrom(n: number): { from: number; to: number }[] {
  whole('the level n', n, 1);
  const out: { from: number; to: number }[] = [];
  for (let from = n; from >= 2; from--) for (let to = from - 1; to >= 1; to--) out.push({ from, to });
  return out;
}
