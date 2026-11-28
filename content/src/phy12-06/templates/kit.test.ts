import { describe, expect, it } from 'vitest';
import { MU0, dipoleFluxThroughDisc, loopCentreField, readNumbers, rk4, show, simpson, solenoidFieldPerNI } from './kit';
import { workToBuild } from './energy';

/** The authoring kit for XII-6 generators and the independent routes its verify functions use. */
describe('independent routes (verify only)', () => {
  it('the Biot–Savart field at the centre of the long solenoid is μ₀ per (turns per metre × ampere) to 1 part in 10⁴', () => {
    expect(Math.abs(solenoidFieldPerNI() / MU0 - 1)).toBeLessThan(1e-4);
  });

  it('the field at the centre of a loop is μ₀I/2R', () => {
    expect(loopCentreField(3, 0.1) / ((MU0 * 3) / 0.2)).toBeCloseTo(1, 8);
  });

  it('the integrated dipole flux through a coaxial disc matches μ₀ma²/2(a² + d²)^{3/2}', () => {
    const [m, a, d] = [2, 0.05, 0.12];
    expect(dipoleFluxThroughDisc(m, a, d) / ((MU0 * m * a * a) / (2 * (a * a + d * d) ** 1.5))).toBeCloseTo(1, 6);
  });

  it('the work done against the back emf in building a current I is ½LI²', () => {
    expect(workToBuild(0.25, 4)).toBeCloseTo(2, 9);
  });

  it('RK4 grows an LR current to (E/R)(1 − e^{−1}) in one time constant', () => {
    const [E, R, L] = [12, 10, 0.1];
    expect(rk4((_t, i) => (E - i * R) / L, 0, L / R)).toBeCloseTo((E / R) * (1 - Math.exp(-1)), 9);
  });

  it('Simpson integrates a cubic exactly', () => {
    expect(simpson((x) => x ** 3, 0, 2, 4)).toBeCloseTo(4, 12);
  });
});

describe('show and readNumbers', () => {
  it.each([
    [1.5, 3, '1.50'],
    [0.236, 3, '0.236'],
    [6.25e-5, 2, '6.2 × 10⁻⁵'],
  ])('show(%d, %d) displays %s', (x, sig, display) => {
    expect(show(x, sig).display).toBe(display);
  });

  it('reads plain, decimal and negative numbers in order, skipping superscripts', () => {
    expect(readNumbers('A coil of 200 turns, each of area 50 cm², in 0.4 T, from −3 A')).toEqual([200, 50, 0.4, -3]);
  });
});
