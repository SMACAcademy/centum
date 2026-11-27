import { describe, expect, it } from 'vitest';
import { linearScale, niceTicks } from './scale';

/** Replaces d3-scale's scaleLinear in the graph frame (plan 1C Task 5). */
describe('linearScale', () => {
  it('maps and inverts like scaleLinear on 20 sample points, including a reversed range', () => {
    const s = linearScale([-2, 6], [300, 20]);
    for (let i = 0; i < 20; i++) {
      const v = -2 + (8 * i) / 19;
      const px = 300 + ((v + 2) / 8) * (20 - 300);
      expect(s(v)).toBeCloseTo(px, 10);
      expect(s.invert(px)).toBeCloseTo(v, 10);
    }
  });

  it('extrapolates outside the domain and returns the range midpoint for a zero-width domain', () => {
    const s = linearScale([0, 10], [0, 100]);
    expect(s(20)).toBe(200);
    expect(linearScale([5, 5], [0, 100])(5)).toBe(50);
  });
});

describe('niceTicks (d3-array ticks)', () => {
  it.each([
    [0, 10, 5, [0, 2, 4, 6, 8, 10]],
    [-2, 6, 5, [-2, 0, 2, 4, 6]],
    [0, 100, 5, [0, 20, 40, 60, 80, 100]],
    [0.5, 50, 5, [10, 20, 30, 40, 50]],
    [0, 7, 5, [0, 1, 2, 3, 4, 5, 6, 7]],
    [0, 1, 5, [0, 0.2, 0.4, 0.6, 0.8, 1]],
    [10, 0, 5, [10, 8, 6, 4, 2, 0]],
  ])('ticks(%d, %d, %d)', (a, b, n, want) => {
    expect(niceTicks(a, b, n)).toEqual(want);
  });
});
