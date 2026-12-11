import { describe, expect, it } from 'vitest';
import * as kit01 from '../phy12-01/templates/kit';
import * as kit02 from '../phy12-02/templates/kit';

/**
 * Plan 2C follow-up 4: the XII-1 and XII-2 kits read numbers back from printed prompts with one reader. The XII-1
 * reader skipped Unicode powers (4 × 10⁻⁶ read as 4 and 10); the XII-2 reader needed a mantissa before 10ⁿ and
 * dropped the sign of a signed power of ten.
 */
const CASES: [string, number[]][] = [
  ['a charge of 4 × 10⁻⁶ C', [4e-6]],
  ['a charge of 4×10⁻⁶ C', [4e-6]],
  ['Take ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻².', [8.854e-12]],
  ['Take e = 1.6 × 10⁻¹⁹ C.', [1.6e-19]],
  ['a capacitance of 10⁻¹² F', [1e-12]],
  ['a field of 10³ V/m and 2 × 10⁵ N/C', [1000, 2e5]],
  ['a charge of −3.2 × 10⁻¹⁹ C and one of +2 × 10⁻⁹ C', [-3.2e-19, 2e-9]],
  ['a charge of $-1.6\\times10^{-6}$ C', [-1.6e-6]],
  ['a capacitance of $10^{-12}$ F', [1e-12]],
  ['q₁ = +4 µC and q₂ = −3 µC are 5 cm apart', [4, -3, 5]],
  ['a card of area 20 cm² at 0.5 m', [20, 0.5]],
  ['$x^{2}$ and $q_{1}$ with 7', [7]],
];

describe('readNumbers: one shared reader for the XII-1 and XII-2 kits (follow-up 4)', () => {
  it.each([
    ['phy12-01', kit01.readNumbers],
    ['phy12-02', kit02.readNumbers],
  ] as const)('the %s kit reads Unicode and TeX powers of ten, signs and plain numbers', (_id, read) => {
    for (const [text, want] of CASES) expect(read(text), text).toEqual(want);
  });

  it('a power of ten is parsed exactly, without float noise from 10 ** n', () => {
    expect(kit01.readNumbers('1.6 × 10⁻¹⁹')[0]).toBe(1.6e-19);
    expect(kit02.readNumbers('8.854×10⁻¹²')[0]).toBe(8.854e-12);
  });

  it('both kits use the same function', () => {
    expect(kit01.readNumbers).toBe(kit02.readNumbers);
  });
});
