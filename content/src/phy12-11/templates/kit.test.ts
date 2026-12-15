import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { GIVEN, change, given, numeric, readNumbers, sci, show, stopsAt } from './kit';

/** The authoring kit for XII-11 generators (plan 2D Task 4). */
describe('show', () => {
  it.each([
    [1.5, 2, '1.5', '1.5'],
    [0.0625, 2, '0.062', '0.062'],
    [6.25e-5, 2, '6.2 × 10⁻⁵', '6.2\\times10^{-5}'],
    [3.978e-19, 3, '3.98 × 10⁻¹⁹', '3.98\\times10^{-19}'],
    [5.03e15, 3, '5.03 × 10¹⁵', '5.03\\times10^{15}'],
  ])('show(%d, %d) displays %s', (x, sig, display, tex) => {
    expect(show(x, sig).display).toBe(display);
    expect(show(x, sig).tex).toBe(tex);
  });
});

describe('sci', () => {
  it('writes a power of ten with the mantissa to the places asked', () => {
    expect(sci(6.0e14, 1)).toBe('6.0 × 10¹⁴');
    expect(sci(6.63e-34, 2)).toBe('6.63 × 10⁻³⁴');
    expect(sci(3e8, 0)).toBe('3 × 10⁸');
  });
});

describe('the constants a prompt states', () => {
  it('each line is built from @centum/facts and reads back as the fact’s value', () => {
    expect(GIVEN.h).toBe('h = 6.63 × 10⁻³⁴ J s');
    expect(GIVEN.c).toBe('c = 3 × 10⁸ m/s');
    expect(GIVEN.eV).toBe('1 eV = 1.6 × 10⁻¹⁹ J');
    expect(GIVEN.e).toBe('e = 1.6 × 10⁻¹⁹ C');
    expect(GIVEN.me).toBe('mₑ = 9.1 × 10⁻³¹ kg');
    expect(readNumbers(GIVEN.h)).toEqual([fact('h').value]);
    expect(readNumbers(GIVEN.c)).toEqual([fact('c').value]);
    expect(readNumbers(GIVEN.eV)).toEqual([1, fact('e').value]);
    expect(readNumbers(GIVEN.me)).toEqual([fact('me').value]);
  });

  it('given() joins them into one sentence, in the order asked', () => {
    expect(given('h')).toBe('Take h = 6.63 × 10⁻³⁴ J s.');
    expect(given('h', 'eV')).toBe('Take h = 6.63 × 10⁻³⁴ J s and 1 eV = 1.6 × 10⁻¹⁹ J.');
    expect(given('h', 'c', 'eV')).toBe('Take h = 6.63 × 10⁻³⁴ J s, c = 3 × 10⁸ m/s and 1 eV = 1.6 × 10⁻¹⁹ J.');
  });
});

describe('readNumbers', () => {
  it('reads plain numbers, Unicode and TeX powers of ten in order', () => {
    expect(readNumbers('Light of frequency 6.0 × 10¹⁴ Hz falls on a metal of work function 2.3 eV')).toEqual([6.0e14, 2.3]);
    expect(readNumbers('$E = 3.98\\times10^{-19}\\,\\text{J}$')).toEqual([3.98e-19]);
  });
});

describe('change: a factor as an MCQ option', () => {
  it('reads 1, whole factors and their reciprocals, after clearing float noise', () => {
    expect(change(1)).toBe('It stays the same');
    expect(change(2.0000000001)).toBe('It becomes 2 times as large');
    expect(change(1 / 3)).toBe('It falls to 1/3 of its value');
    expect(change(Math.SQRT2)).toBe('It becomes 1.414 times as large');
    expect(change(1 / Math.SQRT2)).toBe('It falls to 1/1.414 of its value');
  });
});

describe('numeric: wrong values are told apart by their relative size (rulings-2-phy12-11 R2-06)', () => {
  const base = { prompt: 'p', hints: ['h'], working: [{ title: 't', text: 'x' }], explanation: 'e', sig: 3, unit: 'J' };
  const err = (value: number, mistake: string) => ({ value, mistake, why: 'w', misconceptionId: 'm' });

  it('keeps two different wrong values that are both far below 10⁻⁹', () => {
    const q = numeric({ ...base, exact: 2.4e-16, errors: [err(4.8e-16, 'doubled'), err(1.2e-16, 'halved'), err(3.84e-35, 'times e')] });
    expect(q!.errors.map((e) => e.mistake)).toEqual(['doubled', 'halved', 'times e']);
  });

  it('still drops a true repeat, and a wrong value within 2% of the answer', () => {
    const q = numeric({ ...base, exact: 2.4e-16, errors: [err(4.8e-16, 'first'), err(4.8e-16 * (1 + 1e-12), 'repeat'), err(2.41e-16, 'too close')] });
    expect(q!.errors.map((e) => e.mistake)).toEqual(['first']);
  });
});

describe('stopsAt:a stopping potential checked on the moving electron', () => {
  it('is true only when V just stops an electron of kinetic energy K', () => {
    const K = 2.0 * fact('e').value;
    expect(stopsAt(K, 2.0)).toBe(true);
    expect(stopsAt(K, 1.9)).toBe(false);
    expect(stopsAt(K, 2.1)).toBe(false);
  });
});
