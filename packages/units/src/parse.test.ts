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
    expect(parseNumber('3.2 A')).toMatchObject({ value: 3.2, digits: 2, unitText: 'A' });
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

describe('parseNumber review fixes', () => {
  it.each(['3.2 x 10^{-4}', '3.2·10^-4', '3.2 × 10^ - 4', '3.2 E -4', '3.2 ×10^{−4}'])('%s is 0.00032', (text) => {
    expect(parseNumber(text)?.value).toBeCloseTo(0.00032, 12);
  });

  it.each([
    ['3 m/s²', 3, 'm/s²'],
    ['3 m/s^2', 3, 'm/s^2'],
    ['3m/s^2', 3, 'm/s^2'],
    ['15 kg m²/s', 15, 'kg m²/s'],
    ['0.5 kg m^2', 0.5, 'kg m^2'],
    ['4 rad s⁻²', 4, 'rad s⁻²'],
    ['4 rad s^-2', 4, 'rad s^-2'],
    ['4 rad s^{-2}', 4, 'rad s^{-2}'],
    ['2 × 10^3 m^2', 2000, 'm^2'],
    ['2 × 10³ m²', 2000, 'm²'],
  ])('reads %j: a power on a unit is not a broken exponent (23 Dec)', (text, value, unitText) => {
    expect(parseNumber(text)).toMatchObject({ value, unitText });
  });

  it.each(['3.2 x^4', '3.2 e^4', '3.2 x²', '3.2 ²', '3.2 m ^', '3.2 m^'])('still refuses %j', (text) => {
    expect(parseNumber(text)).toBeNull();
  });

  it.each(['10²', '3.2 x', '3.2 10^-4', '3.2 ^4', '3.2 {4}', '3.2 e-'])('refuses %j instead of reading the mantissa alone', (text) => {
    expect(parseNumber(text)).toBeNull();
  });

  it('reports the place of the last written digit', () => {
    expect(parseNumber('3.2 × 10⁻⁴')?.lastPlace).toBeCloseTo(1e-5, 18);
    expect(parseNumber('250')?.lastPlace).toBe(1);
    expect(parseNumber('2.50')?.lastPlace).toBeCloseTo(0.01, 15);
  });
});
