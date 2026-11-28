/** A vector [x, y, z] in SI units on right-handed axes (x × y = z). */
export type Vec3 = readonly [number, number, number];

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The length of a vector. */
export const norm = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);

/** Two unit vectors u, w with u × w = n̂, spanning the plane perpendicular to n. */
export function planeBasis(n: Vec3): { n: Vec3; u: Vec3; w: Vec3 } {
  const size = norm(n);
  if (!(size > 0)) throw new RangeError('a direction must be a non-zero vector');
  const nh = scale(n, 1 / size);
  // Start from the axis least aligned with n, so the cross product is well conditioned.
  const seed: Vec3 = Math.abs(nh[0]) <= Math.abs(nh[1]) && Math.abs(nh[0]) <= Math.abs(nh[2]) ? [1, 0, 0] : Math.abs(nh[1]) <= Math.abs(nh[2]) ? [0, 1, 0] : [0, 0, 1];
  const u0 = sub(seed, scale(nh, dot(seed, nh)));
  const u = scale(u0, 1 / norm(u0));
  return { n: nh, u, w: cross(nh, u) };
}

export const finite = (name: string, x: number) => {
  if (!Number.isFinite(x)) throw new RangeError(`${name} must be a finite number (got ${x})`);
};
export const positive = (name: string, x: number) => {
  if (!Number.isFinite(x) || x <= 0) throw new RangeError(`${name} must be positive (got ${x})`);
};
