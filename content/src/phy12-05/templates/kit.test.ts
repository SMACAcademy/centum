import { fieldOfLoop } from '@centum/em-sim';
import { describe, expect, it } from 'vitest';
import { K, curvedFlux, dipoleByLoop, numeric, paramagnetRatio, readNumbers, show, surfaceFlux } from './kit';

/** The XII-5 authoring kit's independent checks (verify only), against results worked out by hand. */
describe('a tiny current loop as a dipole (Biot–Savart, verify only)', () => {
  it('on the axis it gives (μ₀/4π)·2m/r³ along m, as em-sim’s loop does', () => {
    const B = dipoleByLoop(0.5, [0.2, 0, 0]);
    expect(B[0] / ((K * 2 * 0.5) / 0.2 ** 3)).toBeCloseTo(1, 6);
    expect(Math.abs(B[1]) + Math.abs(B[2])).toBeLessThan(1e-12);
    const R = 1e-4;
    const loop = fieldOfLoop({ I: 0.5 / (Math.PI * R * R), R, x: 0.2 });
    expect(loop[0] / B[0]).toBeCloseTo(1, 6);
  });

  it('on the equator it gives (μ₀/4π)·m/r³ against m', () => {
    const B = dipoleByLoop(2, [0, 0.2, 0]);
    expect(B[0] / (-(K * 2) / 0.2 ** 3)).toBeCloseTo(1, 6);
  });
});

describe('flux through a surface by numerical integration (verify only)', () => {
  it('a uniform field through a flat disc gives Bπr²', () => {
    const r = 0.1;
    const disc = (u: number, v: number): [number, number, number] => [u * r * Math.cos(v), u * r * Math.sin(v), 0];
    expect(surfaceFlux(disc, [0, 1], [0, 2 * Math.PI], [0, 0, 0.4]) / (0.4 * Math.PI * r * r)).toBeCloseTo(1, 6);
  });

  it('the curved part of a closed hemisphere or cone carries the flux the flat face loses (Gauss’s law)', () => {
    for (const shape of ['hemisphere', 'cone'] as const) {
      expect(curvedFlux(shape, 0.05, 0.08, [0, 0, 0.3]) / (0.3 * Math.PI * 0.05 ** 2), shape).toBeCloseTo(1, 5);
      // Tilted 60° from the axis: only the axial part, B cos 60°, gets through.
      const B = 0.3;
      const t = Math.PI / 3;
      expect(curvedFlux(shape, 0.05, 0.08, [B * Math.sin(t), 0, B * Math.cos(t)]) / (B * Math.cos(t) * Math.PI * 0.05 ** 2), shape).toBeCloseTo(1, 5);
    }
  });
});

describe('a two-state paramagnet (verify only)', () => {
  it('in a weak field its magnetisation goes as B/T: Curie’s law', () => {
    expect(paramagnetRatio(300, 150)).toBeCloseTo(2, 8);
    expect(paramagnetRatio(300, 150, 1, 3)).toBeCloseTo(6, 8);
  });
});

describe('show and readNumbers', () => {
  it('displays and reads back powers of ten', () => {
    expect(show(1.256e-3, 3).display).toBe('1.26 × 10⁻³');
    expect(show(4.5e5, 2).display).toBe('4.5 × 10⁵');
    expect(readNumbers('A $2.0\\times10^{-6}$ m² bar has $m = 0.4$ A m² at −73 °C')).toEqual([2.0e-6, 0.4, -73]);
  });
});

describe('numeric: wrong values are told apart by their relative size (rulings-2c follow-up F-07)', () => {
  const base = { prompt: 'p', conventions: [], hints: ['h'], working: [{ title: 't', text: 'x' }], explanation: 'e', sig: 3, unit: 'J' };
  const err = (value: number, mistake: string) => ({ value, mistake, why: 'w', misconceptionId: 'm' });

  it('keeps every distinct wrong value near 10⁻¹² (energies in J)', () => {
    const q = numeric({ ...base, exact: 1.77e-12, errors: [err(3.54e-12, 'doubled'), err(8.85e-13, 'halved'), err(1.77e-10, 'scaled')] });
    expect(q!.errors.map((e) => e.mistake)).toEqual(['doubled', 'halved', 'scaled']);
  });

  it('still drops a true repeat, and a wrong value within 2% of the answer', () => {
    const q = numeric({ ...base, exact: 1.77e-12, errors: [err(3.54e-12, 'first'), err(3.54e-12 * (1 + 1e-12), 'repeat'), err(1.78e-12, 'too close')] });
    expect(q!.errors.map((e) => e.mistake)).toEqual(['first']);
  });
});
