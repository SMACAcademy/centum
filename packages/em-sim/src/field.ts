import { fact } from '@centum/facts';
import { add, cross, finite, norm, positive, scale, sub, type Vec3 } from './vec';

/**
 * Magnetic fields by numerical Biot–Savart integration (plan 2B Task 3): dB = (μ0 I / 4π) (dl × r) / |r|³, with r
 * from the current element to the field point, summed by composite Gauss–Legendre quadrature along the conductor.
 * No closed-form field formula (μ0I/2R, μ0I/2πd, μ0nI) is used anywhere here; the tests compare against them.
 * SI units: amperes, metres, tesla. Axes are right-handed.
 */

// Four-point Gauss–Legendre on [−1, 1]: exact for polynomials of degree 7 on each panel, and open (it never
// evaluates an end, so an infinite wire's ends at ±π/2 are never touched).
const GL_X = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GL_W = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];

/** ∫ f(s) ds from a to b, a vector integrand, over `panels` equal panels. */
function integrate(f: (s: number) => Vec3, a: number, b: number, panels: number): Vec3 {
  let sum: Vec3 = [0, 0, 0];
  const h = (b - a) / panels;
  for (let k = 0; k < panels; k++) {
    const mid = a + (k + 0.5) * h;
    for (let j = 0; j < 4; j++) sum = add(sum, scale(f(mid + (GL_X[j]! * h) / 2), (GL_W[j]! * h) / 2));
  }
  return sum;
}

/**
 * The field at `point` of a current I along the curve s ↦ source(s), s from a to b, with dl/ds = tangent(s). The
 * current runs the way s increases.
 */
function biotSavart(I: number, source: (s: number) => Vec3, tangent: (s: number) => Vec3, a: number, b: number, point: Vec3, panels: number): Vec3 {
  const k = (fact('mu0').value * I) / (4 * Math.PI);
  const sum = integrate(
    (s) => {
      const r = sub(point, source(s));
      const len = norm(r);
      if (len === 0) throw new RangeError('the field point is on the conductor');
      return scale(cross(tangent(s), r), 1 / (len * len * len));
    },
    a,
    b,
    panels,
  );
  return scale(sum, k);
}

/**
 * B on the axis of a circular loop of radius R carrying I, at distance x from its centre.
 *
 * Geometry and signs: the loop lies in the plane x = 0, centred on the origin, so its axis is the x axis. I > 0
 * runs anticlockwise as seen from +x looking back at the loop (from +y toward +z). By the right-hand rule the field
 * on the axis is then along +x on both sides (x may be negative). I < 0 reverses it.
 */
export function fieldOfLoop({ I, R, x }: { I: number; R: number; x: number }): Vec3 {
  finite('I', I);
  positive('R', R);
  finite('x', x);
  return biotSavart(
    I,
    (p) => [0, R * Math.cos(p), R * Math.sin(p)],
    (p) => [0, -R * Math.sin(p), R * Math.cos(p)],
    0,
    2 * Math.PI,
    [x, 0, 0],
    64,
  );
}

/**
 * B from a straight wire carrying I, at perpendicular distance d from it. With `length` the wire is finite and the
 * point is on its perpendicular bisector; without it the wire is infinitely long.
 *
 * Geometry and signs: the wire lies along the z axis (from −length/2 to +length/2), I > 0 flows along +z, and the
 * field point is [d, 0, 0]. By the right-hand grip rule B is along +y there (ẑ × x̂ = ŷ); I < 0 reverses it. The
 * integral runs over the angle θ the element subtends at the point (z = d·tan θ), so the infinite wire is a finite
 * interval, −π/2 < θ < π/2.
 */
export function fieldOfWire({ I, d, length }: { I: number; d: number; length?: number }): Vec3 {
  finite('I', I);
  positive('d', d);
  if (length !== undefined) positive('length', length);
  const end = length === undefined ? Math.PI / 2 : Math.atan(length / 2 / d);
  return biotSavart(
    I,
    (t) => [0, 0, d * Math.tan(t)],
    (t) => [0, 0, d / Math.cos(t) ** 2],
    -end,
    end,
    [d, 0, 0],
    64,
  );
}

/**
 * B on the axis of a solenoid: n turns per metre over `length`, of the given `radius`, carrying I, at distance x
 * from its middle. It is stacked loops: round(n·length) turns (at least one), evenly spaced, each wound like
 * fieldOfLoop, so the axis is x and I > 0 gives B along +x. For Entrance items and the qualitative check (the
 * field is uniform inside a long solenoid, halves at an end and is weak outside); CBSE treats the solenoid
 * qualitatively.
 */
export function fieldOfSolenoid({ n, I, length, radius, x }: { n: number; I: number; length: number; radius: number; x: number }): Vec3 {
  positive('n', n);
  positive('length', length);
  const turns = Math.max(1, Math.round(n * length));
  let B: Vec3 = [0, 0, 0];
  for (let k = 0; k < turns; k++) {
    const at = -length / 2 + ((k + 0.5) * length) / turns;
    B = add(B, fieldOfLoop({ I, R: radius, x: x - at }));
  }
  return B;
}
