import { describe, expect, it } from 'vitest';
import { an, minDeviationByScan, mirrorFocusByReflection, numeric, readNumbers, show, traceSurfaces } from './kit';

/** The authoring kit for XII-9 generators, copied from XII-3's (plan 2A Task 4), and its exact tracers. */
describe('exact tracers (verify only)', () => {
  it('a concave mirror of R = −30 cm focuses parallel light at −15 cm', () => {
    expect(mirrorFocusByReflection(-30)).toBeCloseTo(-15, 6);
  });

  it('a convex glass surface (n = 1.5, R = +10 cm) images a point 30 cm away at +90 cm', () => {
    expect(traceSurfaces(-30, [{ x0: 0, R: 10, n1: 1, n2: 1.5 }], 10)).toBeCloseTo(90, 5);
  });

  it('an equiconvex lens of n = 1.5 and R = 20 cm has f = 20 cm', () => {
    const surfaces = [
      { x0: 0, R: 20, n1: 1, n2: 1.5 },
      { x0: 0, R: -20, n1: 1.5, n2: 1 },
    ];
    expect(traceSurfaces(-Infinity, surfaces, 20)).toBeCloseTo(20, 5);
  });

  it('a 60° prism of n = √2 has a least deviation of 30°', () => {
    expect(minDeviationByScan(60, Math.SQRT2)).toBeCloseTo(30, 4);
  });
});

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

describe('numeric: wrong values are told apart by their relative size (rulings-2c follow-up F-07)', () => {
  const base = { prompt: 'p', conventions: [], hints: ['h'], working: [{ title: 't', text: 'x' }], explanation: 'e', sig: 3, unit: 'm' };
  const err = (value: number, mistake: string) => ({ value, mistake, why: 'w', misconceptionId: 'm' });

  it('keeps every distinct wrong value near 10⁻¹² (lengths in m)', () => {
    const q = numeric({ ...base, exact: 1.77e-12, errors: [err(3.54e-12, 'doubled'), err(8.85e-13, 'halved'), err(1.77e-10, 'scaled')] });
    expect(q!.errors.map((e) => e.mistake)).toEqual(['doubled', 'halved', 'scaled']);
  });

  it('still drops a true repeat, and a wrong value within 2% of the answer', () => {
    const q = numeric({ ...base, exact: 1.77e-12, errors: [err(3.54e-12, 'first'), err(3.54e-12 * (1 + 1e-12), 'repeat'), err(1.78e-12, 'too close')] });
    expect(q!.errors.map((e) => e.mistake)).toEqual(['first']);
  });
});
