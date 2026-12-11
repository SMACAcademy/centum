import { fact } from '@centum/facts';
import { bisect, positive } from './solve';
import { speedFromEnergy } from './photoelectric';

/**
 * Matter waves by numerical routes (plan 2D Task 2). λ = h/p, with the momentum found from the particle's motion:
 * from a given speed or momentum, from a kinetic energy by bisection on ½mv² = K, or by stepping the particle from
 * rest across a potential difference. λ = h/√(2mqV) is never used; the tests compare against it. SI units; h, mₑ and
 * e come from @centum/facts. Speeds are taken as small beside c, as the text does.
 */

const h = fact('h').value;
const e = fact('e').value;
const me = fact('me').value;

/** The de Broglie wavelength λ = h/p (m) from a momentum (kg m/s), a mass (kg) and speed (m/s), or a mass and kinetic energy (J). */
export function deBroglieWavelength(input: { momentum: number } | { mass: number; speed: number } | { mass: number; kineticEnergy: number }): number {
  if ('momentum' in input) {
    positive('the momentum', input.momentum);
    return h / input.momentum;
  }
  positive('the mass', input.mass);
  if ('speed' in input) {
    positive('the speed', input.speed);
    return h / (input.mass * input.speed);
  }
  return h / (input.mass * speedFromEnergy(input.kineticEnergy, input.mass));
}

export interface Accelerated {
  /** m/s */
  speed: number;
  /** kg m/s */
  momentum: number;
  /** J */
  kineticEnergy: number;
  /** The de Broglie wavelength h/p, m. */
  wavelength: number;
  /** How long the crossing took, s (for a gap of 1 cm). */
  time: number;
}

/**
 * A particle of mass m (kg, default mₑ) and charge of size q (C, default e) released from rest and accelerated
 * through a potential difference of size V (volts). It is stepped across a 1 cm gap in the uniform field V/gap
 * (velocity Verlet), the last step cut by bisection to end exactly at the far plate; the speed, momentum, kinetic
 * energy and wavelength are read there. Sizes only: the sign of q and V is the question's business.
 */
export function accelerateThrough({ voltage, mass = me, charge = e }: { voltage: number; mass?: number; charge?: number }): Accelerated {
  positive('the potential difference', voltage);
  positive('the mass', mass);
  positive('the charge', charge);
  const gap = 0.01;
  const a = (charge * voltage) / (mass * gap);
  // A step size from the field alone: the time to cross from rest is of order √(gap/a).
  const dt = Math.sqrt(gap / a) / 500;
  let x = 0;
  let v = 0;
  let t = 0;
  for (let steps = 0; steps < 100_000; steps++) {
    const x1 = x + v * dt + 0.5 * a * dt * dt;
    if (x1 >= gap) {
      const tau = bisect((s) => x + v * s + 0.5 * a * s * s - gap, 0, dt);
      const speed = v + a * tau;
      const momentum = mass * speed;
      return { speed, momentum, kineticEnergy: 0.5 * mass * speed * speed, wavelength: h / momentum, time: t + tau };
    }
    x = x1;
    v += a * dt;
    t += dt;
  }
  throw new Error('the particle did not cross the gap');
}
