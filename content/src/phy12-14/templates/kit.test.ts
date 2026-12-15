import { describe, expect, it } from 'vitest';
import { IDEAL, knee, n, numeric, readNumbers, show } from './kit';

/** A numeric body with the given exact answer and wrong values, for the kit's filters. */
const body = (exact: number, values: number[]) =>
  numeric({
    prompt: 'p',
    hints: [],
    working: [],
    explanation: 'e',
    exact,
    sig: 3,
    unit: 'A',
    errors: values.map((value, i) => ({ value, mistake: `m${i}`, why: 'w', misconceptionId: 'x' })),
  });

/** rulings-2-phy12-14 R2-08, after XII-11's R2-06: the repeat check is relative, so tiny values are not all one value. */
describe('numeric keeps every distinct wrong value, however small', () => {
  it('keeps reverse currents in amperes that differ by a factor of ten', () => {
    expect(body(2.4e-9, [1e-10, 1e-11, 2.4e-12])!.errors.map((e) => e.value)).toEqual([1e-10, 1e-11, 2.4e-12]);
  });

  it('still drops a true repeat, and a value within 2% of the answer', () => {
    expect(body(5e-8, [1e-10, 1e-10 * (1 + 1e-12), 5.05e-8])!.errors.map((e) => e.value)).toEqual([1e-10]);
    expect(body(4, [0, 0, 8])!.errors.map((e) => e.value)).toEqual([0, 8]);
  });
});

/** The authoring kit for XII-14 generators (plan 2D Task 4). */
describe('show', () => {
  it.each([
    [21.5, 3, '21.5'],
    [4.3, 3, '4.30'],
    [0.8, 2, '0.80'],
    [215, 3, '215'],
    [1000, 3, '1000'],
  ])('show(%d, %d) displays %s', (x, sig, display) => {
    expect(show(x, sig).display).toBe(display);
  });
});

describe('the diode models a prompt states', () => {
  it('the ideal model gives no number to misread', () => {
    expect(readNumbers(IDEAL)).toEqual([]);
  });

  it('the forward-voltage model reads back as its value, after the circuit’s numbers', () => {
    expect(knee('silicon', 0.7)).toBe('Take the silicon diode to have a constant forward voltage of 0.7 V once it conducts, and no reverse current.');
    expect(knee('germanium', 0.2, true)).toBe('Take each germanium diode to have a constant forward voltage of 0.2 V once it conducts, and no reverse current.');
    expect(readNumbers(`A 5 V cell, a 200 Ω resistor and diodes D₁ and D₂. ${knee('silicon', 0.7)}`)).toEqual([5, 200, 0.7]);
  });

  it('n() trims trailing zeros', () => {
    expect(n(0.7)).toBe('0.7');
    expect(n(4.720000001)).toBe('4.72');
  });
});
