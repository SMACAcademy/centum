import { describe, expect, it } from 'vitest';
import { emfFromFlux, motionalEmf } from './index';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('emfFromFlux: emf = −dΦ/dt by a numerical derivative (Faraday, Lenz)', () => {
  it('rising flux gives a negative emf (it opposes the rise), falling flux a positive one', () => {
    expect(emfFromFlux((t) => 3 * t, 1)).toBeLessThan(0);
    expect(rel(emfFromFlux((t) => 3 * t, 1), -3)).toBeLessThan(1e-9);
    expect(rel(emfFromFlux((t) => 5 - 0.4 * t * t, 2), 1.6)).toBeLessThan(1e-9);
  });

  it('a coil turning in B (Φ = NBA cos ωt) gives NBAω sin ωt', () => {
    const [N, B, A, w] = [100, 0.2, 0.01, 2 * Math.PI * 50];
    const phi = (t: number) => N * B * A * Math.cos(w * t);
    for (const t of [0.001, 0.0031, 0.0125]) expect(rel(emfFromFlux(phi, t), N * B * A * w * Math.sin(w * t))).toBeLessThan(1e-6);
  });

  it('holds over a whole period, through the zeros, at mains and audio frequencies without a step', () => {
    for (const f of [50, 1000, 20000]) {
      const w = 2 * Math.PI * f;
      for (let k = 0; k < 200; k++) {
        const t = (k + 0.37) / (200 * f) + 3 / f;
        expect(Math.abs(emfFromFlux((s) => 0.02 * Math.cos(w * s), t) - 0.02 * w * Math.sin(w * t))).toBeLessThan(1e-8 * 0.02 * w);
      }
      expect(Math.abs(emfFromFlux((s) => 0.02 * Math.cos(w * s), 1 / f))).toBeLessThan(1e-8 * 0.02 * w);
    }
  });

  it('takes a step for fast changes', () => {
    const w = 2 * Math.PI * 1e6;
    expect(rel(emfFromFlux((t) => Math.sin(w * t), 1e-7, 1e-11), -w * Math.cos(w * 1e-7))).toBeLessThan(1e-6);
  });
});

describe('motionalEmf: from the changing flux through the rails-and-rod circuit, not Blv', () => {
  it('has size Blv; a rod moving along +x in B along +z drives its current along −y', () => {
    const out = motionalEmf({ B: 0.5, l: 0.2, v: 4 });
    expect(rel(out.magnitude, 0.5 * 0.2 * 4)).toBeLessThan(1e-9);
    expect(out.emf).toBeLessThan(0);
    expect(out.rodCurrent).toBe('-y');
  });

  it('turns round with the velocity or the field, and is none for a rod at rest', () => {
    expect(motionalEmf({ B: 0.5, l: 0.2, v: -4 }).rodCurrent).toBe('+y');
    expect(motionalEmf({ B: -0.5, l: 0.2, v: 4 }).rodCurrent).toBe('+y');
    const still = motionalEmf({ B: 0.5, l: 0.2, v: 0 });
    expect(still.rodCurrent).toBe('none');
    expect(still.magnitude).toBe(0);
  });
});
