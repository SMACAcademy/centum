import { GRAV_SURFACE_G } from "./gravity-constants";

/**
 * What the XI-13 models (`spring`, `pendulum`) share: the exact solution of simple harmonic motion, and the g of three worlds.
 * No model steps an equation of motion: every place is read from its formula at the time t, so no error can pile up.
 */

export const SHM_TURN = 2 * Math.PI;

export type ShmWorld = "earth" | "moon" | "mars";
export const SHM_WORLD_ORDER: readonly ShmWorld[] = ["earth", "moon", "mars"];
/**
 * g at the surface, m/s². Earth: the facts module (9.8), as in every lab. Moon 1.6 and Mars 3.7: NASA Planetary Fact Sheet,
 * https://nssdc.gsfc.nasa.gov/planetary/factsheet/, checked 2026-12-23; its value for the Earth is 9.8 too.
 */
export const SHM_WORLDS: Record<ShmWorld, { name: string; g: number }> = {
  earth: { name: "Earth", g: GRAV_SURFACE_G },
  moon: { name: "Moon", g: 1.6 },
  mars: { name: "Mars", g: 3.7 },
};

export const shmClamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
export const shmPick = <T extends string>(order: readonly T[], id: T): T => (order.includes(id) ? id : order[0]!);
/** Whole results come out whole, the noise of cos 90° as 0, and −0 as 0. */
export const shmTidy = (v: number) => (Math.abs(v) < 1e-12 ? 0 : Number(v.toPrecision(13)));

/** An angle without its whole turns, 0 to 2π. */
export function shmWithin(angle: number): number {
  const rest = ((angle % SHM_TURN) + SHM_TURN) % SHM_TURN;
  return SHM_TURN - rest < 1e-9 ? 0 : shmTidy(rest);
}

/** x = A cos(ωt + φ), with its velocity and its acceleration. */
export function shmState(amplitude: number, omega: number, phase: number, t: number) {
  const angle = omega * t + phase;
  const x = amplitude * Math.cos(angle);
  return { x: shmTidy(x), v: shmTidy(-omega * amplitude * Math.sin(angle)), a: shmTidy(-omega * omega * x), angle: shmWithin(angle) };
}

/** A clock that starts again from 0 when it has reached the end of its graph. */
export const shmClock = (t: number, dt: number, end: number) => (t + dt > end ? (t + dt) % end : Math.max(0, t + dt));

/** The arithmetic–geometric mean. */
export function shmMean(a: number, b: number): number {
  for (let i = 0; i < 40 && Math.abs(a - b) > 1e-15 * a; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return (a + b) / 2;
}

/** True period of a simple pendulum let go at θ₀ (radians), divided by 2π√(L/g). */
export const shmWideFactor = (start: number) => 1 / shmMean(1, Math.cos(start / 2));

/** Jacobi's elliptic sine sn(u | m), 0 ≤ m < 1, by the arithmetic–geometric mean (Abramowitz and Stegun 16.4). */
export function shmSn(u: number, m: number): number {
  if (m < 1e-14) return Math.sin(u);
  const [a, c] = [[1], [Math.sqrt(m)]];
  let b = Math.sqrt(1 - m);
  let n = 0;
  while (c[n]! > 1e-15 && n < 30) {
    a.push((a[n]! + b) / 2);
    c.push((a[n]! - b) / 2);
    b = Math.sqrt(a[n]! * b);
    n++;
  }
  let angle = 2 ** n * a[n]! * u;
  for (let i = n; i > 0; i--) angle = (angle + Math.asin((c[i]! / a[i]!) * Math.sin(angle))) / 2;
  return Math.sin(angle);
}

/** The angle at the time t of a pendulum let go at rest at θ₀, for any swing below 180°: sin(θ/2) = k sn(K − ω₀t | k²), k = sin(θ₀/2). */
export function shmPendulumAngle(start: number, omega: number, t: number): number {
  const k = Math.sin(start / 2);
  const quarter = (Math.PI / 2) * shmWideFactor(start);
  return shmTidy(2 * Math.asin(Math.min(1, Math.max(-1, k * shmSn(quarter - omega * t, k * k)))));
}
