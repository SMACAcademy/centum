import { describe, expect, it } from 'vitest';
import { singleSlit, ydse } from './index';

const close = (a: number, b: number, rel = 1e-9) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

describe('ydse: fringes from the path difference (plan 2A Task 2)', () => {
  const d = 0.5e-3;
  const D = 1.2;
  const lambda = 600e-9;
  const y = ydse({ d, D, lambda });

  it('gives the fringe width λD/d', () => {
    expect(close(y.beta, (lambda * D) / d)).toBe(true);
    expect(close(y.beta, 1.44e-3)).toBe(true);
  });

  it('puts the nth bright fringe at nλD/d and the nth dark fringe at (2n − 1)λD/2d, symmetric about O', () => {
    expect(y.yBright(0)).toBe(0);
    expect(close(y.yBright(3), (3 * lambda * D) / d)).toBe(true);
    expect(close(y.yBright(-2), -y.yBright(2))).toBe(true);
    expect(close(y.yDark(1), (lambda * D) / (2 * d))).toBe(true);
    expect(close(y.yDark(4), (7 * lambda * D) / (2 * d))).toBe(true);
    expect(close(y.yDark(-1), -y.yDark(1))).toBe(true);
  });

  it('the angular fringe width is λ/d', () => {
    expect(close(y.angularWidth, lambda / d)).toBe(true);
  });

  it('the exact path difference S2P − S1P at the small-angle fringes is nλ or (n − ½)λ, to the small-angle error', () => {
    // The error of d·sinθ ≈ d·y/D is of order (y/D)², about 1e-5 here.
    expect(close(y.pathDifference(y.yBright(5)), 5 * lambda, 1e-4)).toBe(true);
    expect(close(y.pathDifference(y.yDark(2)), 1.5 * lambda, 1e-4)).toBe(true);
    expect(y.pathDifference(0)).toBe(0);
  });

  it('refuses an order the slits cannot give (nλ > d) and non-positive inputs', () => {
    expect(() => ydse({ d: 1e-6, D: 1, lambda: 600e-9 }).yBright(2)).toThrow(RangeError);
    expect(() => ydse({ d: 0, D: 1, lambda: 600e-9 })).toThrow(RangeError);
  });
});

describe('singleSlit: minima where the edge-to-edge path difference is nλ', () => {
  const s = singleSlit({ a: 0.2e-3, D: 2, lambda: 500e-9 });

  it('puts the nth minimum at nλD/a and makes the central maximum 2λD/a wide', () => {
    expect(close(s.yMin(1), (500e-9 * 2) / 0.2e-3)).toBe(true);
    expect(close(s.yMin(-2), -2 * s.yMin(1))).toBe(true);
    expect(close(s.centralWidth, (2 * 500e-9 * 2) / 0.2e-3)).toBe(true);
    expect(close(s.centralWidth, 10e-3)).toBe(true);
    expect(close(s.angularWidth, (2 * 500e-9) / 0.2e-3)).toBe(true);
  });

  it('puts the secondary maxima near (n + ½)λD/a', () => {
    expect(close(s.yMax(1), (1.5 * 500e-9 * 2) / 0.2e-3)).toBe(true);
  });

  it('refuses n = 0 for a minimum (the centre is the central maximum)', () => {
    expect(() => s.yMin(0)).toThrow(RangeError);
  });
});
