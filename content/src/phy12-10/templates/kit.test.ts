import { describe, expect, it } from 'vitest';
import { an, readNumbers, show } from './kit';

/** The authoring kit for XII-10 generators (plan 2A Task 4; copied from XII-3). */
describe('show', () => {
  it.each([
    [1.5, 2, '1.5', '1.5'],
    [1.5, 3, '1.50', '1.50'],
    [120, 2, '120', '120'],
    [0.0625, 2, '0.062', '0.062'],
    [6.25e-5, 2, '6.2 × 10⁻⁵', '6.2\\times10^{-5}'],
    [2.5e19, 2, '2.5 × 10¹⁹', '2.5\\times10^{19}'],
    [12500, 3, '1.25 × 10⁴', '1.25\\times10^{4}'],
  ])('show(%d, %d) displays %s', (x, sig, display, tex) => {
    expect(show(x, sig).display).toBe(display);
    expect(show(x, sig).tex).toBe(tex);
  });
});

describe('readNumbers', () => {
  it('reads plain, decimal, negative and TeX powers of ten in order, skipping subscripts', () => {
    expect(readNumbers('A $2.0\\times10^{-6}$ m² wire carries 1.5 A for 20 s at −4 V and $R_2 = 6\\,\\Omega$')).toEqual([2.0e-6, 1.5, 20, -4, 6]);
  });
});

describe('an', () => {
  it.each([
    [8, 'an'],
    [80, 'an'],
    [11, 'an'],
    [18, 'an'],
    [8.5, 'an'],
    [1, 'a'],
    [10, 'a'],
    [110, 'a'],
    [180, 'a'],
    [2.5, 'a'],
  ])('an(%d) is %s', (x, article) => {
    expect(an(x as number)).toBe(article);
  });
});
