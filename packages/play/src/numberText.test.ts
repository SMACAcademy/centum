import { describe, expect, it } from 'vitest';
import { minusSign, numberText } from './numberText';

describe('numberText (the chapter kits’ show(), shared)', () => {
  it('rounds to the significant figures and keeps trailing zeros', () => {
    expect(numberText(12.345, 3)).toEqual({ value: 12.3, display: '12.3', tex: '12.3' });
    expect(numberText(2, 3).display).toBe('2.00');
    expect(numberText(0.05, 2).display).toBe('0.050');
  });

  it('writes powers of ten below 0.01 and from 10⁴', () => {
    expect(numberText(0.001234, 3)).toEqual({ value: 0.00123, display: '1.23 × 10⁻³', tex: '1.23\\times10^{-3}' });
    expect(numberText(45678, 3).display).toBe('4.57 × 10⁴');
    expect(numberText(9999.6, 3).display).toBe('1.00 × 10⁴');
  });

  it('writes negative values and zero', () => {
    expect(numberText(-3.456, 3).display).toBe('-3.46');
    expect(numberText(0, 3).display).toBe('0.00');
  });
});

describe('minusSign', () => {
  it('writes a leading hyphen as a minus sign, for the screen, and leaves everything else alone', () => {
    expect(minusSign('-0.900')).toBe('−0.900');
    expect(minusSign('-1.20 × 10⁻³')).toBe('−1.20 × 10⁻³');
    expect(minusSign('3.46')).toBe('3.46');
    expect(minusSign('anti-clockwise')).toBe('anti-clockwise');
  });
});
