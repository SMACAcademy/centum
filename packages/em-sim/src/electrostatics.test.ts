import { readFileSync } from 'node:fs';
import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import {
  coulombConstant,
  dipole,
  fieldOfCharges,
  fieldOfLine,
  fieldOfRing,
  fieldOfSheet,
  fieldOfShell,
  forceOnCharge,
  surfaceFlux,
  gaussFlux,
  norm,
  potentialOfCharges,
  type PointCharge,
  type Vec3,
} from './index';

// The closed forms the generators use: the numerical routes must agree with them (plan 2C Task 2).
const k = fact('k').value;
const eps0 = fact('eps0').value;
const kEps = 1 / (4 * Math.PI * eps0);
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);
const near = (a: Vec3, b: Vec3, tol: number) => norm([a[0] - b[0], a[1] - b[1], a[2] - b[2]]) <= tol * Math.max(norm(b), 1e-300);

describe('coulombConstant', () => {
  it('is fact k (9 × 10⁹) or 1/4πε0 from fact eps0', () => {
    expect(coulombConstant('k')).toBe(k);
    expect(rel(coulombConstant('eps0'), kEps)).toBeLessThan(1e-15);
    expect(coulombConstant()).toBe(k);
  });
});

describe('fieldOfCharges and potentialOfCharges: superposition (Review Focus 3)', () => {
  const pair: PointCharge[] = [
    { q: 2e-6, at: [0, 0, 0] },
    { q: -3e-6, at: [0.3, 0, 0] },
  ];

  it('one charge gives kq/r² pointing away from a positive charge and toward a negative one', () => {
    const E = fieldOfCharges([{ q: 1e-9, at: [0, 0, 0] }], [0, 0.2, 0]);
    expect(rel(E[1], (k * 1e-9) / 0.04)).toBeLessThan(1e-12);
    expect(fieldOfCharges([{ q: -1e-9, at: [0, 0, 0] }], [0, 0.2, 0])[1]).toBeLessThan(0);
  });

  it('adds vectors: between +2 μC and −3 μC both fields point toward the negative charge (+x)', () => {
    const E = fieldOfCharges(pair, [0.1, 0, 0]);
    expect(rel(E[0], (k * 2e-6) / 0.01 + (k * 3e-6) / 0.04)).toBeLessThan(1e-12);
    expect(Math.abs(E[1]) + Math.abs(E[2])).toBe(0);
  });

  it('the potential is the scalar sum kq/r, and can be zero between unlike charges', () => {
    expect(rel(potentialOfCharges(pair, [0.1, 0, 0]), (k * 2e-6) / 0.1 - (k * 3e-6) / 0.2)).toBeLessThan(1e-12);
    // V = 0 where 2/x = 3/(0.3 − x): x = 0.12 m.
    expect(Math.abs(potentialOfCharges(pair, [0.12, 0, 0]))).toBeLessThan(1e-9);
  });

  it('uses 1/4πε0 when asked, and refuses a point on a charge', () => {
    expect(rel(fieldOfCharges([{ q: 1, at: [0, 0, 0] }], [1, 0, 0], { constant: 'eps0' })[0], kEps)).toBeLessThan(1e-12);
    expect(() => fieldOfCharges(pair, [0, 0, 0])).toThrow(RangeError);
    expect(() => potentialOfCharges(pair, [0.3, 0, 0])).toThrow(RangeError);
  });
});

describe('forceOnCharge(charges, index): the vector sum of Coulomb forces on one charge', () => {
  it('repels like charges and attracts unlike ones along the line joining them', () => {
    const charges: PointCharge[] = [
      { q: 1e-6, at: [0, 0, 0] },
      { q: 1e-6, at: [0.1, 0, 0] },
      { q: -2e-6, at: [0.3, 0, 0] },
    ];
    const F = forceOnCharge(charges, 1);
    // Pushed +x by the first, pulled +x toward the third.
    expect(rel(F[0], (k * 1e-12) / 0.01 + (k * 2e-12) / 0.04)).toBeLessThan(1e-12);
    expect(forceOnCharge(charges, 0)[0]).toBeLessThan(0);
  });

  it('equal charges on an equilateral triangle: √3 kq²/a² on each, outward along the bisector', () => {
    const [q, a] = [2e-6, 0.1];
    const charges: PointCharge[] = [
      { q, at: [0, (a * Math.sqrt(3)) / 2, 0] },
      { q, at: [-a / 2, 0, 0] },
      { q, at: [a / 2, 0, 0] },
    ];
    const F = forceOnCharge(charges, 0);
    expect(rel(F[1], (Math.sqrt(3) * k * q * q) / (a * a))).toBeLessThan(1e-12);
    expect(Math.abs(F[0])).toBeLessThan(1e-12 * F[1]);
  });

  it('a charge at the centre of a square of equal charges feels no force', () => {
    const corners: Vec3[] = [[1, 1, 0], [-1, 1, 0], [-1, -1, 0], [1, -1, 0]];
    const charges: PointCharge[] = [...corners.map((at) => ({ q: 5e-9, at })), { q: 1e-9, at: [0, 0, 0] }];
    expect(norm(forceOnCharge(charges, 4))).toBeLessThan(1e-12 * ((k * 5e-18) / 2));
  });

  it('refuses an index that is not a charge, and two charges at one place', () => {
    expect(() => forceOnCharge([{ q: 1, at: [0, 0, 0] }], 1)).toThrow(RangeError);
    expect(() => forceOnCharge([{ q: 1, at: [0, 0, 0] }, { q: 1, at: [0, 0, 0] }], 0)).toThrow(RangeError);
  });

  it('keeps the Lorentz form for a moving charge (plan 2B)', () => {
    expect(forceOnCharge({ q: 2, v: [3, 0, 0], B: [0, 0, 5] })[1]).toBe(-30);
  });
});

describe('continuous distributions summed as point elements (Review Focus 3)', () => {
  it('a ring: kQx/(R² + x²)^3/2 on the axis within 1e-4, zero at the centre, along ±x', () => {
    const [Q, R] = [3e-9, 0.05];
    for (const x of [-0.2, -0.03, 0.01, 0.05, 0.4]) {
      const E = fieldOfRing({ Q, R, x });
      expect(rel(E[0], (k * Q * x) / (R * R + x * x) ** 1.5)).toBeLessThan(1e-4);
      expect(Math.abs(E[1]) + Math.abs(E[2])).toBeLessThan(1e-9 * Math.abs(E[0]));
    }
    expect(Math.abs(fieldOfRing({ Q, R, x: 0 })[0])).toBeLessThan(1e-9 * ((k * Q) / (R * R)));
  });

  it('a long line: λ/2πε0d within 1e-4, along +x for λ > 0; a finite one gives (λ/4πε0d)·2 sin α', () => {
    for (const [lambda, d] of [[1e-6, 0.01], [-2e-7, 0.5]] as const) {
      const E = fieldOfLine({ lambda, d });
      expect(rel(E[0], lambda / (2 * Math.PI * eps0 * d))).toBeLessThan(1e-4);
      expect(Math.sign(E[0])).toBe(Math.sign(lambda));
    }
    const [lambda, d, L] = [5e-8, 0.04, 0.1];
    const sinA = L / 2 / Math.hypot(L / 2, d);
    expect(rel(fieldOfLine({ lambda, d, length: L })[0], ((lambda * kEps) / d) * 2 * sinA)).toBeLessThan(1e-4);
    // With k instead: 2kλ/d.
    expect(rel(fieldOfLine({ lambda, d, constant: 'k' })[0], (2 * k * lambda) / d)).toBeLessThan(1e-4);
  });

  it('a sheet: σ/2ε0 within 1e-4 when infinite, away from it on both sides; a square gives its own closed form', () => {
    const sigma = 4e-6;
    expect(rel(fieldOfSheet({ sigma, x: 0.02 })[0], sigma / (2 * eps0))).toBeLessThan(1e-4);
    expect(rel(fieldOfSheet({ sigma, x: -0.02 })[0], -sigma / (2 * eps0))).toBeLessThan(1e-4);
    // A square of side a, at height x on its axis: (σ/πε0) arctan(a²/(4x√(x² + a²/2))).
    for (const [side, x] of [[0.1, 0.05], [0.2, 0.01], [0.05, 0.3]] as const) {
      const closed = (sigma / (Math.PI * eps0)) * Math.atan((side * side) / (4 * x * Math.sqrt(x * x + (side * side) / 2)));
      expect(rel(fieldOfSheet({ sigma, side, x })[0], closed)).toBeLessThan(1e-4);
    }
  });

  it('a shell: kQ/r² outside within 1e-4, and zero inside to within 1e-6 of the field just outside', () => {
    const [Q, R] = [8e-9, 0.1];
    for (const r of [0.1001, 0.15, 0.5, 3]) expect(rel(fieldOfShell({ Q, R, r })[0], (k * Q) / (r * r))).toBeLessThan(1e-4);
    const outside = (k * Q) / (R * R);
    for (const r of [0, 0.02, 0.05, 0.08, 0.095, 0.099]) expect(norm(fieldOfShell({ Q, R, r }))).toBeLessThan(1e-6 * outside);
    expect(() => fieldOfShell({ Q, R, r: R })).toThrow(RangeError);
  });
});

describe('gaussFlux: a numerical surface integral of E·dA (Gauss’s theorem)', () => {
  const q = 3e-9;
  const E = (charges: PointCharge[]) => (p: Vec3) => fieldOfCharges(charges, p, { constant: 'eps0' });

  it('a sphere round an off-centre charge passes q/ε0', () => {
    const flux = gaussFlux(E([{ q, at: [0.03, -0.02, 0.01] }]), 'sphere', { radius: 0.1 });
    expect(rel(flux, q / eps0)).toBeLessThan(1e-6);
  });

  it('a box round an off-centre charge passes q/ε0, whatever its shape', () => {
    const flux = gaussFlux(E([{ q, at: [0.01, 0.02, -0.005] }]), 'box', { size: [0.1, 0.08, 0.06] });
    expect(rel(flux, q / eps0)).toBeLessThan(1e-6);
    const moved = gaussFlux(E([{ q: -q, at: [1.02, 0, 0] }]), 'box', { size: [0.1, 0.1, 0.1], centre: [1, 0, 0] });
    expect(rel(moved, -q / eps0)).toBeLessThan(1e-6);
  });

  it('a charge outside the surface passes no net flux; only the enclosed charge counts', () => {
    const outside = gaussFlux(E([{ q, at: [0.2, 0, 0] }]), 'sphere', { radius: 0.1 });
    expect(Math.abs(outside)).toBeLessThan(1e-6 * (q / eps0));
    const both = gaussFlux(E([{ q, at: [0, 0, 0] }, { q: 5 * q, at: [0, 0.3, 0] }]), 'box', { size: [0.2, 0.2, 0.2] });
    expect(rel(both, q / eps0)).toBeLessThan(1e-6);
  });

  it('a coaxial cylinder round a long line passes λL/ε0, all through its curved side', () => {
    const lambda = 2e-8;
    const line = (p: Vec3): Vec3 => {
      const d = Math.hypot(p[0], p[1]);
      const size = fieldOfLine({ lambda, d })[0];
      return [(size * p[0]) / d, (size * p[1]) / d, 0];
    };
    expect(rel(gaussFlux(line, 'cylinder', { radius: 0.05, length: 0.3 }), (lambda * 0.3) / eps0)).toBeLessThan(1e-4);
  });

  it('refuses a surface it does not know and sizes that are not positive', () => {
    expect(() => gaussFlux(() => [0, 0, 0], 'cone' as never, { radius: 1 } as never)).toThrow(RangeError);
    expect(() => gaussFlux(() => [0, 0, 0], 'sphere', { radius: 0 })).toThrow(RangeError);
  });
});

describe('surfaceFlux: a numerical integral of E·dA over a flat open surface (plan 2C follow-up 1)', () => {
  const q = 3e-9;
  const E = (charges: PointCharge[]) => (p: Vec3) => fieldOfCharges(charges, p, { constant: 'eps0' });

  it('a uniform field through a rectangle and a disc gives EA cos θ, θ measured from the normal', () => {
    const field = 2000;
    for (const deg of [0, 30, 60, 90, 120, 180]) {
      const t = (deg * Math.PI) / 180;
      // The field in the xz plane at θ to +z; the surfaces lie in z = 0 with normal +z.
      const uniform = (): Vec3 => [field * Math.sin(t), 0, field * Math.cos(t)];
      const rect = surfaceFlux(uniform, 'rectangle', { normal: [0, 0, 1], width: 0.05, height: 0.02 });
      const disc = surfaceFlux(uniform, 'disc', { normal: [0, 0, 1], radius: 0.03 });
      const want = (A: number) => field * A * Math.cos(t);
      expect(Math.abs(rect - want(0.05 * 0.02))).toBeLessThan(1e-12 * field * 0.05 * 0.02);
      expect(Math.abs(disc - want(Math.PI * 0.03 ** 2))).toBeLessThan(1e-12 * field * Math.PI * 0.03 ** 2);
    }
  });

  it('a tilted normal: the flux is E·n̂ A, and turning the normal round flips its sign', () => {
    const uniform = (): Vec3 => [300, -400, 1200];
    const n: Vec3 = [1, 2, 2];
    const A = 0.04 * 0.03;
    const want = ((300 * 1 - 400 * 2 + 1200 * 2) / 3) * A;
    expect(rel(surfaceFlux(uniform, 'rectangle', { normal: n, width: 0.04, height: 0.03, centre: [1, 2, 3] }), want)).toBeLessThan(1e-12);
    expect(rel(surfaceFlux(uniform, 'rectangle', { normal: [-1, -2, -2], width: 0.04, height: 0.03 }), -want)).toBeLessThan(1e-12);
  });

  it('a non-uniform field: a field growing along x through a rectangle off the axis gives its value at the centre times A', () => {
    // E = (0, 0, a·x): linear, so the integral over the rectangle is a·x_centre·A exactly; the width runs along `along`.
    const a = 5e4;
    const linear = (p: Vec3): Vec3 => [0, 0, a * p[0]];
    const flux = surfaceFlux(linear, 'rectangle', { normal: [0, 0, 1], width: 0.2, height: 0.1, centre: [0.3, 0, 0], along: [1, 0, 0] });
    expect(rel(flux, a * 0.3 * 0.2 * 0.1)).toBeLessThan(1e-12);
  });

  it('a non-uniform field: a point charge above a square face passes q/6ε0, and above a disc q(1 − cos α)/2ε0', () => {
    const h = 0.05;
    const square = surfaceFlux(E([{ q, at: [0, 0, 0] }]), 'rectangle', { normal: [0, 0, 1], width: 2 * h, height: 2 * h, centre: [0, 0, h] });
    expect(rel(square, q / (6 * eps0))).toBeLessThan(1e-6);
    const R = 0.12;
    const disc = surfaceFlux(E([{ q: -q, at: [0.01, -0.02, -0.04] }]), 'disc', { normal: [0, 0, 1], radius: R, centre: [0.01, -0.02, 0] });
    const cosAlpha = 0.04 / Math.hypot(0.04, R);
    expect(rel(disc, (-q * (1 - cosAlpha)) / (2 * eps0))).toBeLessThan(1e-6);
  });

  it('refuses a surface it does not know, a zero normal and sizes that are not positive', () => {
    expect(() => surfaceFlux(() => [0, 0, 0], 'triangle' as never, { normal: [0, 0, 1], radius: 1 } as never)).toThrow(RangeError);
    expect(() => surfaceFlux(() => [0, 0, 0], 'disc', { normal: [0, 0, 0], radius: 1 })).toThrow(RangeError);
    expect(() => surfaceFlux(() => [0, 0, 0], 'rectangle', { normal: [0, 0, 1], width: 0, height: 1 })).toThrow(RangeError);
    expect(() => surfaceFlux(() => [0, 0, 0], 'disc', { normal: [0, 0, 1], radius: -1 })).toThrow(RangeError);
    expect(() => surfaceFlux(() => [0, 0, 0], 'rectangle', { normal: [0, 0, 1], width: 1, height: 1, along: [0, 0, 2] })).toThrow(RangeError);
  });
});

describe('dipole: the forces on its two charges in a uniform field (Review Focus 1)', () => {
  const [q, d, E] = [2e-9, 0.01, 4e4];

  it('p = qd from −q to +q; torque pE sin θ about the centre; energy −pE cos θ; no net force', () => {
    for (const deg of [0, 30, 90, 150, 180]) {
      const angle = (deg * Math.PI) / 180;
      const out = dipole({ q, d, E, angle });
      expect(rel(norm(out.p), q * d)).toBeLessThan(1e-12);
      expect(near(out.p, [q * d * Math.cos(angle), q * d * Math.sin(angle), 0], 1e-12)).toBe(true);
      expect(Math.abs(norm(out.torque) - q * d * E * Math.sin(angle))).toBeLessThan(1e-12 * q * d * E);
      expect(Math.abs(out.energy + q * d * E * Math.cos(angle))).toBeLessThan(1e-12 * q * d * E);
      expect(norm(out.force)).toBeLessThan(1e-12 * q * E);
    }
  });

  it('the torque turns p toward E: −z (into the page) for p anticlockwise of E, +z for clockwise', () => {
    const anti = dipole({ q, d, E, angle: Math.PI / 6 }).torque;
    expect(anti[2]).toBeLessThan(0);
    expect(Math.abs(anti[0]) + Math.abs(anti[1])).toBe(0);
    expect(dipole({ q, d, E, angle: -Math.PI / 6 }).torque[2]).toBeGreaterThan(0);
    // Stable along E (least energy), unstable against it.
    expect(dipole({ q, d, E, angle: 0 }).energy).toBeLessThan(dipole({ q, d, E, angle: Math.PI }).energy);
  });
});

describe('constants', () => {
  it('k, ε0 and e come from fact(), never a literal in the source', () => {
    for (const file of ['electrostatics.ts', 'capacitors.ts']) {
      const src = readFileSync(new URL(file, import.meta.url), 'utf8');
      expect(src, file).not.toMatch(/9e9|9e\+9|8\.99|8\.85|1\.6e-19|10\s*\*\*\s*9|1e-9\s*\/\s*36/);
    }
  });
});
