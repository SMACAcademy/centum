import { fact } from '@centum/facts';
import { bisect, bisectPositive, finite, nonNegative, positive } from './solve';

/**
 * Photons and the photoelectric effect by numerical routes (plan 2D Task 2). SI units throughout: joules, metres,
 * hertz, volts, kilograms, coulombs. A photon's energy is E = hc/λ or hν; the stopping potential is found by
 * bisection on an electron that leaves the emitter with the largest kinetic energy and is slowed, step by step, by
 * a retarding field until it just fails to reach the collector. eV₀ = hν − φ is never used; the tests compare
 * against it. Constants (h, c, e, mₑ) come from @centum/facts.
 */

const h = fact('h').value;
const c = fact('c').value;
const e = fact('e').value;
const me = fact('me').value;

/** Light of one colour, given by its wavelength (m) or its frequency (Hz), not both. */
export type Light = { wavelength: number; frequency?: undefined } | { frequency: number; wavelength?: undefined };

/** Electron-volts to joules, with e from @centum/facts (1 eV = 1.6 × 10⁻¹⁹ J). */
export const toJoules = (eV: number) => eV * e;
/** Joules to electron-volts, with e from @centum/facts. */
export const toElectronVolts = (joules: number) => joules / e;

/** The energy of one photon, in J: hc/λ for a wavelength, hν for a frequency. */
export function photonEnergy(light: Light): number {
  const { wavelength, frequency } = light ?? {};
  if (wavelength !== undefined && frequency !== undefined) throw new RangeError('give the wavelength or the frequency, not both');
  if (wavelength !== undefined) {
    positive('the wavelength', wavelength);
    return (h * c) / wavelength;
  }
  if (frequency !== undefined) {
    positive('the frequency', frequency);
    return h * frequency;
  }
  throw new RangeError('give a wavelength (m) or a frequency (Hz)');
}

/** A photon's momentum, in kg m/s: its energy over c. */
export const photonMomentum = (light: Light) => photonEnergy(light) / c;

/** Photons per second in a beam of power P (W): P over the energy of one photon. */
export function photonRate(power: number, light: Light): number {
  nonNegative('the power', power);
  return power / photonEnergy(light);
}

/** The wavelength (m) of a photon of energy E (J), by bisection on hc/λ = E. */
export function photonWavelength(energy: number): number {
  positive('the photon energy', energy);
  return bisectPositive((lambda) => photonEnergy({ wavelength: lambda }) - energy, 500e-9);
}

/**
 * The threshold of a metal of work function φ (J): the frequency (Hz) and wavelength (m) of a photon whose energy is
 * exactly φ, each found by bisection on the photon energy.
 */
export function threshold(workFunction: number): { frequency: number; wavelength: number } {
  positive('the work function', workFunction);
  return {
    frequency: bisectPositive((nu) => photonEnergy({ frequency: nu }) - workFunction, 1e15),
    wavelength: photonWavelength(workFunction),
  };
}

/** The particle that carries the photocurrent: by default an electron (mₑ and e from @centum/facts). */
export interface Carrier {
  /** kg (default mₑ). */
  mass?: number;
  /** The size of its charge, C (default e). */
  charge?: number;
}

/**
 * Whether a particle that leaves the emitter with kinetic energy K (J), straight toward the collector, gets there
 * against a retarding potential V (V ≥ 0) across a gap (m, default 1 cm; the answer does not depend on it). The
 * motion is stepped in time (velocity Verlet) under the constant deceleration qV/(m × gap); a step in which the
 * particle would turn back is retried at half the size, so the turning point is found to within a part in 10¹⁸ of
 * the gap. A particle with no kinetic energy never gets there.
 */
export function reachesCollector({ kineticEnergy, retardingPotential, mass = me, charge = e, gap = 0.01 }: { kineticEnergy: number; retardingPotential: number; gap?: number } & Carrier): boolean {
  nonNegative('the kinetic energy', kineticEnergy);
  nonNegative('the retarding potential', retardingPotential);
  positive('the mass', mass);
  positive('the charge', charge);
  positive('the gap', gap);
  if (kineticEnergy === 0) return false;
  const v0 = speedFromEnergy(kineticEnergy, mass);
  const a = (charge * retardingPotential) / (mass * gap);
  let x = 0;
  let v = v0;
  let dt = gap / v0 / 200;
  const smallest = dt * 1e-9;
  for (let steps = 0; steps < 1_000_000; steps++) {
    const x1 = x + v * dt - 0.5 * a * dt * dt;
    const v1 = v - a * dt;
    if (x1 >= gap) return true;
    if (v1 <= 0) {
      // It turns back within this step: retry it smaller, until the step is too small to matter.
      if (dt <= smallest) return false;
      dt /= 2;
      continue;
    }
    x = x1;
    v = v1;
  }
  throw new Error('the motion did not settle');
}

/** The speed (m/s) at which ½mv² = K, by bisection. */
export function speedFromEnergy(kineticEnergy: number, mass: number): number {
  positive('the kinetic energy', kineticEnergy);
  positive('the mass', mass);
  return bisectPositive((v) => 0.5 * mass * v * v - kineticEnergy, 1e6);
}

/** The smallest retarding potential (V) that stops a particle of kinetic energy K (J), by bisection on the motion. */
function stoppingPotentialFor(kineticEnergy: number, carrier: Required<Carrier>): number {
  if (kineticEnergy === 0) return 0;
  const reaches = (V: number) => reachesCollector({ kineticEnergy, retardingPotential: V, ...carrier });
  let hi = 1;
  while (reaches(hi)) hi *= 2;
  let lo = hi === 1 ? 0 : hi / 2;
  while (hi - lo > 1e-15 * hi) {
    const mid = (lo + hi) / 2;
    if (mid === lo || mid === hi) break;
    if (reaches(mid)) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * What a photon does to a metal of work function φ (J).
 * - `emits: true`: the largest kinetic energy K = E − φ (J), the stopping potential (V) found by bisection on the
 *   decelerating carrier, and the fastest carrier's speed (m/s). At exactly the threshold `atThreshold` is true and K
 *   and V₀ are 0.
 * - `emits: false`: below the threshold nothing is emitted; there is no kinetic energy and no stopping potential (not
 *   0), only the photon energy and the `shortfall` φ − E (J) by which it misses.
 */
export type Photoemission =
  | { emits: true; photonEnergy: number; maxKineticEnergy: number; stoppingPotential: number; maxSpeed: number; atThreshold: boolean }
  | { emits: false; photonEnergy: number; shortfall: number };

export function photoemission(input: { workFunction: number } & Light & Carrier): Photoemission {
  const { workFunction, mass = me, charge = e } = input;
  positive('the work function', workFunction);
  positive('the mass', mass);
  positive('the charge', charge);
  const E = photonEnergy(input.wavelength !== undefined ? { wavelength: input.wavelength } : { frequency: input.frequency! });
  const K = E - workFunction;
  // Equal to the last few bits counts as the threshold itself.
  if (Math.abs(K) <= 1e-12 * workFunction) return { emits: true, photonEnergy: E, maxKineticEnergy: 0, stoppingPotential: 0, maxSpeed: 0, atThreshold: true };
  if (K < 0) return { emits: false, photonEnergy: E, shortfall: -K };
  return { emits: true, photonEnergy: E, maxKineticEnergy: K, stoppingPotential: stoppingPotentialFor(K, { mass, charge }), maxSpeed: speedFromEnergy(K, mass), atThreshold: false };
}

/**
 * The work function (J) of a metal from a measured stopping potential (V) and the light used, by bisection on φ
 * with the stopping potential re-found by the motion each time. Throws when the stopping potential is more than the
 * photon could give.
 */
export function workFunctionFromStopping(input: { stoppingPotential: number } & Light & Carrier): number {
  const { stoppingPotential, mass = me, charge = e } = input;
  nonNegative('the stopping potential', stoppingPotential);
  const E = photonEnergy(input.wavelength !== undefined ? { wavelength: input.wavelength } : { frequency: input.frequency! });
  if (stoppingPotential === 0) return E;
  const carrier = { mass, charge };
  const gap = (phi: number) => stoppingPotentialFor(E - phi, carrier) - stoppingPotential;
  if (gap(0) < 0) throw new RangeError(`a stopping potential of ${stoppingPotential} V is more than this light can give`);
  return bisect(gap, 0, E, 1e-13);
}

/**
 * The straight line through measured (frequency Hz, stopping potential V) points, by least squares: its slope
 * (V/Hz, which is h/e), the threshold frequency where it meets the axis (Hz), Planck's constant e × slope (J s) and
 * the work function h × ν₀ (J). Needs at least two different frequencies and a rising line.
 */
export function fitStoppingLine(points: readonly { frequency: number; stoppingPotential: number }[]): { slope: number; h: number; thresholdFrequency: number; workFunction: number } {
  if (points.length < 2) throw new RangeError('a line needs at least two points');
  for (const p of points) {
    positive('a frequency', p.frequency);
    finite('a stopping potential', p.stoppingPotential);
  }
  const mx = points.reduce((s, p) => s + p.frequency, 0) / points.length;
  const my = points.reduce((s, p) => s + p.stoppingPotential, 0) / points.length;
  const sxx = points.reduce((s, p) => s + (p.frequency - mx) ** 2, 0);
  const sxy = points.reduce((s, p) => s + (p.frequency - mx) * (p.stoppingPotential - my), 0);
  if (!(sxx > 0)) throw new RangeError('the points need at least two different frequencies');
  const slope = sxy / sxx;
  if (!(slope > 0)) throw new RangeError('the stopping potential must rise with frequency');
  const intercept = my - slope * mx;
  return { slope, h: slope * e, thresholdFrequency: -intercept / slope, workFunction: -intercept * e };
}
