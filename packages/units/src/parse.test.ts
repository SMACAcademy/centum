import { describe, expect, it } from 'vitest';
import { parseNumber } from './parse';

describe('parseNumber reads numbers the way students type them', () => {
  it.each(['3.2e-4', '3.2E-4', '3.2 × 10^-4', '3.2x10^-4', '3.2*10^-4', '3.2×10⁻⁴', '3.2 × 10^(−4)', '3.2 X 10^-4'])('%s is 0.00032', (text) => {
    expect(parseNumber(text)?.value).toBeCloseTo(0.00032, 12);
  });

  it('reads a leading decimal point', () => {
    expect(parseNumber('.5')?.value).toBe(0.5);
  });

  it('reads a Unicode minus', () => {
    expect(parseNumber('−2.5')?.value).toBe(-2.5);
  });

  it('separates a typed unit', () => {
    expect(parseNumber('3.2 A')).toEqual({ value: 3.2, digits: 2, unitText: 'A' });
    expect(parseNumber('4.0×10^3 Ω')).toMatchObject({ value: 4000, digits: 2, unitText: 'Ω' });
  });

  it('reads a thousands separator', () => {
    expect(parseNumber('1,200')?.value).toBe(1200);
  });

  it.each(['3,2', 'abc', '', '1.2.3', '-', 'e5'])('refuses %j', (text) => {
    expect(parseNumber(text)).toBeNull();
  });

  it('counts the significant figures written', () => {
    expect(parseNumber('6.0')?.digits).toBe(2);
    expect(parseNumber('0.0450')?.digits).toBe(3);
    expect(parseNumber('3.20 × 10^-4')?.digits).toBe(3);
  });
});
