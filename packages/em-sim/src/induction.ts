import { finite, positive } from './vec';

/**
 * Induced emf from a changing flux (plan 2B Task 3), by numerical differentiation: never from NBAω sin ωt or Blv.
 * SI units: webers, seconds, volts.
 *
 * Sign convention (Faraday's law with Lenz's sign): choose a positive way round the circuit; the area vector, and
 * so the sign of Φ, follows from it by the right-hand rule (fingers round the positive way, thumb along the area
 * vector). Then emf = −dΦ/dt, and a positive emf drives current the positive way round. A rising flux therefore
 * gives a negative emf: the induced current flows so that its own field opposes the rise (Lenz).
 */

/**
 * The five-point central difference for f′(t), with truncation error of order h⁴, and its rounding-noise floor
 * (a few ulps of the largest value used, over h): estimates closer together than that cannot be told apart.
 */
function fivePoint(f: (t: number) => number, t: number, h: number): { rate: number; noise: number } {
  const [a, b, c, d] = [f(t - 2 * h), f(t - h), f(t + h), f(t + 2 * h)];
  return { rate: (a - d + 8 * (c - b)) / (12 * h), noise: (64 * Number.EPSILON * Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d))) / h };
}

/**
 * emf = −dΦ/dt at time t, for a flux (or flux linkage NΦ, for a coil of N turns) given as a function of time.
 * The derivative is a five-point difference, with the step halved from `h` (default about 0.014 s, or 1.4% of
 * |t| when that is larger) until successive estimates agree to rounding. That reaches down to steps of about
 * 10⁻¹⁶ s, so fluxes changing at mains or audio frequencies need no `h`; pass one for a flux that changes much
 * faster. A flux whose estimates never settle is refused rather than answered wrongly.
 */
export function emfFromFlux(phi: (t: number) => number, t: number, h?: number): number {
  finite('t', t);
  if (h !== undefined) positive('h', h);
  // The default start is an irrational multiple of 0.01 s, so it is never a whole number of periods of a
  // sinusoidal flux at a round frequency (which would make every point of the stencil equal).
  let step = h ?? Math.SQRT2 * 1e-2 * Math.max(Math.abs(t), 1);
  const emf = (rate: number) => (rate === 0 ? 0 : -rate);
  let prev = fivePoint(phi, t, step).rate;
  let prevErr = Infinity;
  for (let k = 0; k < 48; k++) {
    step /= 2;
    const { rate: cur, noise } = fivePoint(phi, t, step);
    const err = Math.abs(cur - prev);
    // Settled: successive estimates agree to rounding. A rate within rounding of zero is zero (a steady flux
    // induces nothing, and must not come out as a stray ±10⁻¹⁶ that a direction would be read from).
    if (err <= 1e-13 * Math.abs(cur) + noise) return Math.abs(cur) <= noise ? 0 : emf(cur);
    // Once the estimates have settled, a growing difference is rounding error: keep the last settled estimate.
    if (err > prevErr && prevErr <= 1e-6 * Math.abs(prev)) return emf(prev);
    prev = cur;
    prevErr = err;
  }
  if (prevErr <= 1e-6 * Math.abs(prev)) return emf(prev);
  throw new RangeError('the flux changes too fast for the step to settle; pass a smaller step h');
}

/**
 * The emf of a rod sliding on rails in a uniform field, from the rate of change of the flux through the circuit
 * the rod closes (emfFromFlux), never as Blv.
 *
 * Geometry and signs: the rails run along x, a distance l apart (y = 0 and y = l), joined by a fixed end at
 * x = 0; the rod spans them at x = x0 + v t, so v > 0 moves it along +x, away from the fixed end. B is along +z
 * (B > 0: out of the page with x to the right and y up). The positive way round is anticlockwise seen from +z,
 * so Φ = B × (enclosed area). `emf` is signed on that convention; `rodCurrent` is the direction of the
 * conventional current in the rod: B > 0 and v > 0 give a negative emf and a current along −y in the rod (the
 * same as q v × B on its charges). The rod is the source, so the end its current flows toward is at the higher
 * potential. A rod at rest has no emf and no current ('none').
 */
export function motionalEmf({ B, l, v }: { B: number; l: number; v: number }): { emf: number; magnitude: number; rodCurrent: '+y' | '-y' | 'none' } {
  finite('B', B);
  positive('l', l);
  finite('v', v);
  const x0 = 1 + Math.abs(v);
  const enclosed = (t: number) => l * (x0 + v * t);
  const emf = emfFromFlux((t) => B * enclosed(t), 0);
  return { emf, magnitude: Math.abs(emf), rodCurrent: emf > 0 ? '+y' : emf < 0 ? '-y' : 'none' };
}
