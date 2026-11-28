import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { forceBetweenWires, forceOnCharge, measureOrbit, norm, torqueOnLoop, traceCharge, type Vec3 } from './index';

const mu0 = fact('mu0').value;
const e = fact('e').value;
const mp = fact('mp').value;
const me = fact('me').value;
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);
const close = (a: Vec3, b: Vec3, tol = 1e-12) => a.every((x, i) => Math.abs(x - b[i]!) <= tol * Math.max(1, norm(b)));

describe('forceOnCharge: q(E + v × B)', () => {
  it('pushes a positive charge moving along +x in B along +z toward −y, and a negative one toward +y', () => {
    expect(close(forceOnCharge({ q: 2, v: [3, 0, 0], B: [0, 0, 5] }), [0, -30, 0])).toBe(true);
    expect(close(forceOnCharge({ q: -2, v: [3, 0, 0], B: [0, 0, 5] }), [0, 30, 0])).toBe(true);
  });

  it('adds the electric force, and is zero for motion along B', () => {
    expect(close(forceOnCharge({ q: 1, v: [0, 0, 4], E: [1, 2, 3], B: [0, 0, 7] }), [1, 2, 3])).toBe(true);
  });
});

describe('traceCharge + measureOrbit: RK4 motion, measured from the positions (Entrance)', () => {
  it('a proton across B moves on a circle of radius mv/qB and period 2πm/qB, clockwise with B out of the page', () => {
    const [v, B] = [2e6, 0.5];
    const T = (2 * Math.PI * mp) / (e * B);
    const trace = traceCharge({ q: e, m: mp, v0: [v, 0, 0], B: [0, 0, B], t: 1.5 * T, steps: 3000 });
    const orbit = measureOrbit(trace, [0, 0, B]);
    expect(rel(orbit.radius, (mp * v) / (e * B))).toBeLessThan(1e-6);
    expect(rel(orbit.period, T)).toBeLessThan(1e-6);
    expect(Math.abs(orbit.pitch)).toBeLessThan(1e-9 * orbit.radius);
    expect(orbit.sense).toBe('clockwise');
  });

  it('an electron goes round the other way', () => {
    const B = 1e-3;
    const T = (2 * Math.PI * me) / (e * B);
    const trace = traceCharge({ q: -e, m: me, v0: [1e6, 0, 0], B: [0, 0, B], t: 1.2 * T, steps: 2400 });
    const orbit = measureOrbit(trace, [0, 0, B]);
    expect(orbit.sense).toBe('anticlockwise');
    expect(rel(orbit.radius, (me * 1e6) / (e * B))).toBeLessThan(1e-6);
  });

  it('a velocity at 30° to B gives a helix: radius m v sin θ/qB and pitch v cos θ · 2πm/qB', () => {
    const [v, B, theta] = [3e5, 0.2, Math.PI / 6];
    const T = (2 * Math.PI * mp) / (e * B);
    const v0: Vec3 = [v * Math.sin(theta), 0, v * Math.cos(theta)];
    const orbit = measureOrbit(traceCharge({ q: e, m: mp, v0, B: [0, 0, B], t: 2.2 * T, steps: 4000 }), [0, 0, B]);
    expect(rel(orbit.radius, (mp * v * Math.sin(theta)) / (e * B))).toBeLessThan(1e-6);
    expect(rel(orbit.pitch, v * Math.cos(theta) * T)).toBeLessThan(1e-6);
    expect(rel(orbit.period, T)).toBeLessThan(1e-6);
  });

  it('works for B along any axis, and refuses a trace shorter than one turn', () => {
    const B: Vec3 = [0.3, -0.4, 0];
    const T = (2 * Math.PI * mp) / (e * 0.5);
    const orbit = measureOrbit(traceCharge({ q: e, m: mp, v0: [0, 0, 1e5], B, t: 1.3 * T, steps: 2600 }), B);
    expect(rel(orbit.radius, (mp * 1e5) / (e * 0.5))).toBeLessThan(1e-6);
    expect(() => measureOrbit(traceCharge({ q: e, m: mp, v0: [0, 0, 1e5], B, t: 0.5 * T, steps: 500 }), B)).toThrow(/one full turn/);
  });
});

describe('forceBetweenWires: wire 2 in the numerically integrated field of wire 1', () => {
  it('parallel currents attract with μ0 I1 I2 L/2πd; opposite currents repel', () => {
    const [I1, I2, d, length] = [5, 3, 0.02, 0.5];
    const same = forceBetweenWires({ I1, I2, d, length });
    expect(rel(same.magnitude, (mu0 * I1 * I2 * length) / (2 * Math.PI * d))).toBeLessThan(1e-6);
    expect(rel(same.perLength, (mu0 * I1 * I2) / (2 * Math.PI * d))).toBeLessThan(1e-6);
    expect(same.attractive).toBe(true);
    expect(same.F[0]).toBeLessThan(0);
    const opposite = forceBetweenWires({ I1, I2: -I2, d, length });
    expect(opposite.attractive).toBe(false);
    expect(opposite.F[0]).toBeGreaterThan(0);
  });
});

describe('torqueOnLoop: the forces on each side of a coil, summed as r × F', () => {
  it('has size NIAB sin θ, turns the moment toward B, and the moment is NIA', () => {
    const [I, N, A, B] = [2, 50, 4e-3, 0.3];
    for (const angle of [0, Math.PI / 6, Math.PI / 2, (2 * Math.PI) / 3]) {
      const t = torqueOnLoop({ I, N, A, B, angle });
      expect(Math.abs(t.magnitude - N * I * A * B * Math.sin(angle))).toBeLessThan(1e-12);
      expect(rel(t.momentMagnitude, N * I * A)).toBeLessThan(1e-12);
      if (angle > 0) expect(t.torque[1]).toBeLessThan(0);
    }
  });

  it('is zero with the moment along B and stable there (lowest energy)', () => {
    const aligned = torqueOnLoop({ I: 1, N: 1, A: 1, B: 1, angle: 0 });
    const opposed = torqueOnLoop({ I: 1, N: 1, A: 1, B: 1, angle: Math.PI });
    expect(aligned.magnitude).toBeLessThan(1e-12);
    expect(aligned.energy).toBeLessThan(opposed.energy);
  });
});
