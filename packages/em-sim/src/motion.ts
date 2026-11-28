import { coulombForce, type CoulombConstant, type PointCharge } from './electrostatics';
import { fieldOfWire } from './field';
import { add, cross, dot, finite, norm, planeBasis, positive, scale, sub, type Vec3 } from './vec';

/**
 * Forces on charges and currents in magnetic fields (plan 2B Task 3). SI units: coulombs, kilograms, metres per
 * second, tesla, newtons. Axes are right-handed; a direction answer reads straight off the signs of the vector.
 */

/**
 * The Lorentz force q(E + v × B) on a charge q (signed: an electron is −e) moving with velocity v. E is optional.
 * For example q > 0 moving along +x in B along +z is pushed toward −y (x̂ × ẑ = −ŷ); a negative charge toward +y.
 *
 * Called with a list of point charges and an index instead (plan 2C), it is the net Coulomb force on that charge
 * from the others: electrostatics.ts coulombForce.
 */
export function forceOnCharge(args: { q: number; v: Vec3; E?: Vec3; B: Vec3 }): Vec3;
export function forceOnCharge(charges: readonly PointCharge[], index: number, options?: { constant?: CoulombConstant }): Vec3;
export function forceOnCharge(
  first: { q: number; v: Vec3; E?: Vec3; B: Vec3 } | readonly PointCharge[],
  index?: number,
  options?: { constant?: CoulombConstant },
): Vec3 {
  if (Array.isArray(first)) return coulombForce(first, index ?? -1, options);
  const { q, v, E = [0, 0, 0], B } = first as { q: number; v: Vec3; E?: Vec3; B: Vec3 };
  finite('q', q);
  return scale(add(E, cross(v, B)), q);
}

/** Positions and velocities at evenly spaced times, from t[0] = 0. */
export interface ChargeTrace {
  t: number[];
  r: Vec3[];
  v: Vec3[];
}

/**
 * The motion of a charge q of mass m in uniform fields B (and optional E), by classical fourth-order Runge–Kutta
 * on (r, v) with a = (q/m)(E + v × B): `steps` equal steps over a time `t`, starting at r0 (default the origin)
 * with velocity v0. Measure the orbit with measureOrbit; nothing here uses r = mv/qB or T = 2πm/qB.
 */
export function traceCharge({ q, m, v0, B, E = [0, 0, 0], r0 = [0, 0, 0], t, steps }: { q: number; m: number; v0: Vec3; B: Vec3; E?: Vec3; r0?: Vec3; t: number; steps: number }): ChargeTrace {
  finite('q', q);
  positive('m', m);
  positive('t', t);
  if (!Number.isInteger(steps) || steps < 1) throw new RangeError(`steps must be a whole number of at least 1 (got ${steps})`);
  const k = q / m;
  const accel = (v: Vec3): Vec3 => scale(add(E, cross(v, B)), k);
  const h = t / steps;
  const out: ChargeTrace = { t: [0], r: [r0], v: [v0] };
  let r = r0;
  let v = v0;
  for (let i = 1; i <= steps; i++) {
    const k1r = v;
    const k1v = accel(v);
    const k2r = add(v, scale(k1v, h / 2));
    const k2v = accel(k2r);
    const k3r = add(v, scale(k2v, h / 2));
    const k3v = accel(k3r);
    const k4r = add(v, scale(k3v, h));
    const k4v = accel(k4r);
    r = add(r, scale(add(add(k1r, scale(k2r, 2)), add(scale(k3r, 2), k4r)), h / 6));
    v = add(v, scale(add(add(k1v, scale(k2v, 2)), add(scale(k3v, 2), k4v)), h / 6));
    out.t.push(i * h);
    out.r.push(r);
    out.v.push(v);
  }
  return out;
}

/** What measureOrbit reads off a trace. */
export interface Orbit {
  /** The radius of the circle the positions make in the plane perpendicular to B (a least-squares circle fit). */
  radius: number;
  /** The centre of that circle, in 3D at the starting height along B. */
  centre: Vec3;
  /** The time for one full turn about the centre, interpolated between samples. */
  period: number;
  /** The distance moved along B̂ in one period: signed, positive when the charge advances along B (0 for v ⊥ B). */
  pitch: number;
  /**
   * The sense of the turning, as seen with B pointing out of the page (toward the viewer). A positive charge goes
   * clockwise, a negative one anticlockwise.
   */
  sense: 'clockwise' | 'anticlockwise';
}

/**
 * Radius, period, pitch and sense measured from a trace's positions alone (plan 2B Task 3), for motion in a
 * magnetic field B with no electric field (with E ⊥ B the path drifts and is not a circle). The trace must cover
 * at least one full turn.
 */
export function measureOrbit(trace: ChargeTrace, B: Vec3): Orbit {
  const { n, u, w } = planeBasis(B);
  const X = trace.r.map((p) => dot(p, u));
  const Y = trace.r.map((p) => dot(p, w));
  const S = trace.r.map((p) => dot(p, n));
  const { cx, cy, radius } = fitCircle(X, Y);

  // The angle about the centre, unwrapped. In the (u, w) plane u × w = B̂, so a growing angle is anticlockwise
  // as seen with B pointing toward the viewer.
  const angle = [Math.atan2(Y[0]! - cy, X[0]! - cx)];
  for (let i = 1; i < X.length; i++) {
    let a = Math.atan2(Y[i]! - cy, X[i]! - cx);
    const prev = angle[i - 1]!;
    while (a - prev > Math.PI) a -= 2 * Math.PI;
    while (a - prev < -Math.PI) a += 2 * Math.PI;
    angle.push(a);
  }
  const turned = (i: number) => Math.abs(angle[i]! - angle[0]!);
  const i = angle.findIndex((_, j) => turned(j) >= 2 * Math.PI);
  if (i < 1) throw new RangeError('the trace is shorter than one full turn; trace for longer');
  const f = (2 * Math.PI - turned(i - 1)) / (turned(i) - turned(i - 1));
  const lerp = (a: number[]) => a[i - 1]! + f * (a[i]! - a[i - 1]!);
  return {
    radius,
    centre: add(add(scale(u, cx), scale(w, cy)), scale(n, S[0]!)),
    period: lerp(trace.t),
    pitch: lerp(S) - S[0]!,
    sense: angle[i]! < angle[0]! ? 'clockwise' : 'anticlockwise',
  };
}

/** The least-squares circle x² + y² + Dx + Ey + F = 0 through the points (Kåsa's fit), on centred, scaled data. */
function fitCircle(X: number[], Y: number[]): { cx: number; cy: number; radius: number } {
  const count = X.length;
  const mx = X.reduce((s, x) => s + x, 0) / count;
  const my = Y.reduce((s, y) => s + y, 0) / count;
  const spread = Math.sqrt(X.reduce((s, x, i) => s + (x - mx) ** 2 + (Y[i]! - my) ** 2, 0) / count);
  if (!(spread > 0)) throw new RangeError('the charge does not move across B, so there is no orbit to measure');
  // Normal equations for [D, E, F] with points (x, y) = ((X − mx), (Y − my)) / spread.
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const b = [0, 0, 0];
  for (let i = 0; i < count; i++) {
    const x = (X[i]! - mx) / spread;
    const y = (Y[i]! - my) / spread;
    const row = [x, y, 1];
    const rhs = -(x * x + y * y);
    for (let r = 0; r < 3; r++) {
      b[r]! += row[r]! * rhs;
      for (let c = 0; c < 3; c++) A[r]![c]! += row[r]! * row[c]!;
    }
  }
  const [D, E, F] = solve3(A, b);
  const cx = -D / 2;
  const cy = -E / 2;
  return { cx: mx + cx * spread, cy: my + cy * spread, radius: Math.sqrt(cx * cx + cy * cy - F) * spread };
}

/** A 3 × 3 linear solve by Cramer's rule. */
function solve3(A: number[][], b: number[]): [number, number, number] {
  const det = (m: number[][]) =>
    m[0]![0]! * (m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!) - m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) + m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!);
  const d = det(A);
  if (Math.abs(d) < 1e-14) throw new RangeError('the positions do not lie on a circle');
  const swap = (c: number) => A.map((row, r) => row.map((x, k) => (k === c ? b[r]! : x)));
  return [det(swap(0)) / d, det(swap(1)) / d, det(swap(2)) / d];
}

/**
 * The force between two long parallel wires a distance d apart, on a `length` of wire 2: wire 2 sits in the field
 * of wire 1 (fieldOfWire, numerically integrated) and F = I2 L × B1.
 *
 * Geometry and signs: wire 1 runs along the z axis and wire 2 along the line x = d, y = 0. I1 and I2 are signed,
 * positive along +z. `F` is the force on wire 2; its x component is negative (toward wire 1) when the currents
 * are parallel, so they attract, and positive when they are opposite, so they repel. The force on wire 1 is −F.
 */
export function forceBetweenWires({ I1, I2, d, length }: { I1: number; I2: number; d: number; length: number }): { F: Vec3; magnitude: number; perLength: number; attractive: boolean } {
  finite('I2', I2);
  positive('length', length);
  const B1 = fieldOfWire({ I: I1, d });
  const F = scale(cross([0, 0, length], B1), I2);
  const magnitude = norm(F);
  return { F, magnitude, perLength: magnitude / length, attractive: F[0] < 0 };
}

/**
 * The torque on a flat coil of N turns of area A carrying I in a uniform field of size B, found by summing r × F
 * over the four sides of a square coil of that area (F = N I L × B on each side). The torque on a flat coil in a
 * uniform field depends only on its area, not its shape.
 *
 * Geometry and signs: B is along +z. `angle` (radians) is the angle between B and the coil's normal, the normal
 * taken by the right-hand rule with the current (fingers along the current, thumb along the normal); the normal
 * is [sin angle, 0, cos angle]. `moment` is the magnetic moment N I A along that normal. The torque turns the
 * moment toward B: for 0 < angle < π it is along −y. `energy` is −m·B, least with the moment along B (angle 0,
 * stable) and greatest against it (angle π, unstable); both have zero torque.
 */
export function torqueOnLoop({ I, N, A, B, angle }: { I: number; N: number; A: number; B: number; angle: number }): { torque: Vec3; magnitude: number; moment: Vec3; momentMagnitude: number; energy: number } {
  finite('I', I);
  positive('N', N);
  positive('A', A);
  finite('B', B);
  finite('angle', angle);
  const field: Vec3 = [0, 0, B];
  const normal: Vec3 = [Math.sin(angle), 0, Math.cos(angle)];
  // e1 × e2 = normal, so going round the corners in this order is the current's way round.
  const e1: Vec3 = [0, 1, 0];
  const e2 = cross(normal, e1);
  const half = Math.sqrt(A) / 2;
  const corner = (a: number, b: number) => add(scale(e1, a * half), scale(e2, b * half));
  const corners = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
  let torque: Vec3 = [0, 0, 0];
  corners.forEach((p, k) => {
    const q = corners[(k + 1) % 4]!;
    const force = scale(cross(sub(q, p), field), N * I);
    torque = add(torque, cross(scale(add(p, q), 0.5), force));
  });
  const moment = scale(normal, N * I * A);
  return { torque, magnitude: norm(torque), moment, momentMagnitude: norm(moment), energy: -dot(moment, field) };
}
