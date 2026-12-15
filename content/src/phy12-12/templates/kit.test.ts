import { fact } from '@centum/facts';
import { BOHR_PRECISE, bohrOrbit } from '@centum/modern-sim';
import { describe, expect, it } from 'vitest';
import { A0_STATED, E1_STATED, GIVEN, RH_STATED, V1_STATED, change, given, levelEV, readNumbers, sci, show, turningPoint } from './kit';

/** The authoring kit for XII-12 generators (plan 2D Task 4). */
describe('show and sci', () => {
  it.each([
    [13.6, 3, '13.6'],
    [-3.4, 3, '-3.40'],
    [4.77e-10, 3, '4.77 × 10⁻¹⁰'],
    [2.18e6, 3, '2.18 × 10⁶'],
  ])('show(%d, %d) displays %s', (x, sig, display) => {
    expect(show(x, sig).display).toBe(display);
  });

  it('writes a power of ten with the mantissa to the places asked', () => {
    expect(sci(5.3e-11, 1)).toBe('5.3 × 10⁻¹¹');
    expect(sci(8.854e-12, 3)).toBe('8.854 × 10⁻¹²');
  });
});

describe('the constants and stated values a prompt gives', () => {
  it('each constant line is built from @centum/facts and reads back as the fact’s value', () => {
    expect(GIVEN.h).toBe('h = 6.63 × 10⁻³⁴ J s');
    expect(GIVEN.me).toBe('mₑ = 9.1 × 10⁻³¹ kg');
    expect(GIVEN.e).toBe('e = 1.6 × 10⁻¹⁹ C');
    expect(GIVEN.eps0).toBe('ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻²');
    expect(GIVEN.k).toBe('1/(4πε₀) = 9 × 10⁹ N m² C⁻²');
    expect(GIVEN.MeV).toBe('1 MeV = 1.6 × 10⁻¹³ J');
    expect(readNumbers(GIVEN.h)).toEqual([fact('h').value]);
    expect(readNumbers(GIVEN.eps0)[0]).toBe(fact('eps0').value);
    expect(readNumbers(GIVEN.k).at(-1)).toBe(fact('k').value);
  });

  it('the stated Bohr values are the reprint’s, and agree with modern-sim’s precise constants to 1%', () => {
    expect(GIVEN.En).toBe('Eₙ = −13.6/n² eV');
    expect(GIVEN.r1).toBe('r₁ = 5.3 × 10⁻¹¹ m');
    expect(GIVEN.v1).toBe('v₁ = 2.2 × 10⁶ m/s');
    const ground = bohrOrbit({ n: 1, constants: BOHR_PRECISE });
    expect(Math.abs(-ground.energy / BOHR_PRECISE.e - E1_STATED) / E1_STATED).toBeLessThan(1e-3);
    expect(Math.abs(ground.radius - A0_STATED) / A0_STATED).toBeLessThan(0.01);
    expect(Math.abs(ground.speed - V1_STATED) / V1_STATED).toBeLessThan(0.01);
    // R from the Bohr levels: E₁/(hc), with the precise constants.
    const R = -ground.energy / (BOHR_PRECISE.h * BOHR_PRECISE.c);
    expect(Math.abs(R - RH_STATED) / RH_STATED).toBeLessThan(1e-3);
  });

  it('levelEV gives a level’s energy in eV from modern-sim’s precise orbit', () => {
    expect(levelEV(1)).toBeCloseTo(-13.6057, 3);
    expect(levelEV(2)).toBeCloseTo(-3.4014, 3);
  });

  it('given() joins them into one sentence, in the order asked', () => {
    expect(given('En')).toBe('Take Eₙ = −13.6/n² eV.');
    expect(given('h', 'eV')).toBe('Take h = 6.63 × 10⁻³⁴ J s and 1 eV = 1.6 × 10⁻¹⁹ J.');
  });
});

describe('turningPoint: where an alpha particle aimed head-on stops', () => {
  it('finds the distance where the potential energy, from em-sim’s potential, equals the kinetic energy', () => {
    // 2Zke²/K for Z = 79 and K = 7.7 MeV is about 2.95 × 10⁻¹⁴ m.
    const K = 7.7 * 1e6 * fact('e').value;
    const d = turningPoint({ Z: 79, kineticEnergy: K });
    expect(d).toBeCloseTo((2 * 79 * fact('k').value * fact('e').value ** 2) / K, 20);
    expect(turningPoint({ Z: 79, kineticEnergy: 2 * K })).toBeCloseTo(d / 2, 20);
  });
});

describe('change: a factor as an MCQ option', () => {
  it('reads 1, whole factors and their reciprocals, after clearing float noise', () => {
    expect(change(1)).toBe('It stays the same');
    expect(change(9.0000000001)).toBe('It becomes 9 times as large');
    expect(change(1 / 4)).toBe('It falls to 1/4 of its value');
  });
});
