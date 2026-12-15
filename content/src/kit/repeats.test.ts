import { describe, expect, it } from 'vitest';
import { sameValue } from './repeats';

/** The repeat rule every chapter kit's numeric() applies to its wrong values (rulings-2c follow-up F-07). */
describe('sameValue', () => {
  it('tells apart values far below 10⁻⁹ by their relative size', () => {
    expect(sameValue(3.54e-12, 8.85e-13)).toBe(false);
    expect(sameValue(6.63e-34, 1.33e-33)).toBe(false);
  });

  it('takes values within 1 part in 10⁹ for the same, at any size', () => {
    expect(sameValue(3.54e-12, 3.54e-12 * (1 + 1e-12))).toBe(true);
    expect(sameValue(2.5e20, 2.5e20 * (1 - 1e-12))).toBe(true);
    expect(sameValue(0, 0)).toBe(true);
  });

  it('keeps zero apart from a small value, and a value apart from its negative', () => {
    expect(sameValue(0, 1e-15)).toBe(false);
    expect(sameValue(-4e-6, 4e-6)).toBe(false);
  });
});
