import { readFileSync, readdirSync } from 'node:fs';
import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { fieldOfLoop, fieldOfSolenoid, fieldOfWire, norm } from './index';

const mu0 = fact('mu0').value;
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('fieldOfLoop: Biot–Savart summed round the loop (plan 2B Task 3)', () => {
  it('gives μ0I/2R at the centre within 1e-6, along +x for a current anticlockwise seen from +x', () => {
    for (const [I, R] of [[1, 0.1], [5, 0.05], [0.2, 2]] as const) {
      const B = fieldOfLoop({ I, R, x: 0 });
      expect(rel(B[0], (mu0 * I) / (2 * R))).toBeLessThan(1e-6);
      expect(Math.abs(B[1]) + Math.abs(B[2])).toBeLessThan(1e-12 * Math.abs(B[0]));
    }
  });

  it('reverses with the current', () => {
    expect(fieldOfLoop({ I: -2, R: 0.1, x: 0 })[0]).toBeLessThan(0);
  });

  it('agrees with μ0IR²/2(R²+x²)^3/2 along the axis, on both sides', () => {
    for (const x of [-0.3, -0.05, 0.02, 0.1, 0.5]) {
      const B = fieldOfLoop({ I: 3, R: 0.1, x });
      expect(rel(B[0], (mu0 * 3 * 0.01) / (2 * (0.01 + x * x) ** 1.5))).toBeLessThan(1e-6);
    }
  });
});

describe('fieldOfWire: Biot–Savart along the wire', () => {
  it('gives μ0I/2πd for a long wire within 1e-6, along +y at +x for a current along +z', () => {
    for (const [I, d] of [[1, 0.01], [10, 0.05], [0.5, 1]] as const) {
      const B = fieldOfWire({ I, d });
      expect(rel(B[1], (mu0 * I) / (2 * Math.PI * d))).toBeLessThan(1e-6);
      expect(Math.abs(B[0]) + Math.abs(B[2])).toBeLessThan(1e-12 * Math.abs(B[1]));
    }
  });

  it('gives μ0I(2 sin α)/4πd for a finite wire seen from its perpendicular bisector', () => {
    const [I, d, L] = [4, 0.03, 0.08];
    const sinA = L / 2 / Math.hypot(L / 2, d);
    expect(rel(fieldOfWire({ I, d, length: L })[1], ((mu0 * I) / (4 * Math.PI * d)) * 2 * sinA)).toBeLessThan(1e-6);
  });

  it('reverses with the current and refuses a point on the wire', () => {
    expect(fieldOfWire({ I: -1, d: 0.1 })[1]).toBeLessThan(0);
    expect(() => fieldOfWire({ I: 1, d: 0 })).toThrow(RangeError);
  });
});

describe('fieldOfSolenoid: stacked loops (Entrance items and the qualitative check)', () => {
  it('approaches μ0nI inside a long solenoid, and about half of that at an end', () => {
    const [n, I, length, radius] = [1000, 2, 0.5, 0.005];
    const centre = fieldOfSolenoid({ n, I, length, radius, x: 0 });
    const end = fieldOfSolenoid({ n, I, length, radius, x: length / 2 });
    expect(rel(centre[0], mu0 * n * I)).toBeLessThan(1e-3);
    expect(rel(end[0], (mu0 * n * I) / 2)).toBeLessThan(2e-2);
    expect(norm(centre)).toBeGreaterThan(norm(end));
  });

  it('is far weaker outside than inside', () => {
    const inside = fieldOfSolenoid({ n: 500, I: 1, length: 0.4, radius: 0.01, x: 0 });
    const outside = fieldOfSolenoid({ n: 500, I: 1, length: 0.4, radius: 0.01, x: 0.6 });
    expect(norm(outside)).toBeLessThan(norm(inside) / 100);
  });
});

describe('constants', () => {
  it('μ0 and the charges and masses come from fact(), never a literal in the source', () => {
    const dir = new URL('.', import.meta.url);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))) {
      const src = readFileSync(new URL(file, dir), 'utf8');
      expect(src, file).not.toMatch(/1e-7|1\.2566|1\.6e-19|9\.1e-31|1\.67?e-27/);
    }
  });
});
