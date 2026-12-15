import { fact } from '@centum/facts';
import { describe, expect, it } from 'vitest';
import { BANDS, bandIndex, bandMistakes, cTex, inside, lambdaText, mu0Tex, numeric, readNumbers, readPiTerms, show, tex } from './kit';

/** The authoring kit for XII-8 generators (plan 2A Task 4). */
describe('show and tex', () => {
  it.each([
    [2e-8, 2, '2.0 × 10⁻⁸'],
    [6e14, 2, '6.0 × 10¹⁴'],
    [0.025, 2, '0.025'],
    [150, 2, '150'],
  ])('show(%d, %d) displays %s', (x, sig, display) => {
    expect(show(x, sig).display).toBe(display);
  });

  it('prints given values so readNumbers reads them back exactly', () => {
    for (const x of [3e8, 8.854e-12, 5e-15, 0.03, 250, 1.5e12]) expect(readNumbers(`$${tex(x)}$`)).toEqual([x]);
  });
});

describe('printed constants', () => {
  it('print c and μ₀ from the facts module, and read back to the same values', () => {
    expect(readNumbers(cTex)[0]).toBe(fact('c').value);
    expect(Math.abs(readPiTerms(mu0Tex)[0]! * Math.PI - fact('mu0').value) / fact('mu0').value).toBeLessThan(1e-12);
  });
});

describe('bands', () => {
  it('every wavelength used for a band lies in that band', () => {
    for (const [id, values] of Object.entries(inside)) for (const l of values) expect(BANDS[bandIndex(l)]!.id, `${l} m`).toBe(id);
  });

  it('offers at least three distinct named mistakes for every band, none of them the band itself', () => {
    for (let i = 0; i < BANDS.length; i++) {
      const ids = bandMistakes(i).map((m) => m.index);
      expect(new Set(ids).size, BANDS[i]!.id).toBeGreaterThanOrEqual(3);
      expect(ids).not.toContain(i);
      expect(bandMistakes(i).filter((m) => m.key)).toHaveLength(1);
    }
  });

  it('prints a wavelength in a unit that reads back to the same length', () => {
    for (const values of Object.values(inside)) {
      for (const l of values) {
        const t = lambdaText(l);
        expect(Math.abs(readNumbers(`$${t.tex}$`)[0]! * t.factor - l) / l, `${l} m`).toBeLessThan(1e-9);
      }
    }
  });
});

describe('numeric: wrong values are told apart by their relative size (rulings-2c follow-up F-07)', () => {
  const base = { prompt: 'p', conventions: [], hints: ['h'], working: [{ title: 't', text: 'x' }], explanation: 'e', sig: 3, unit: 'F' };
  const err = (value: number, mistake: string) => ({ value, mistake, why: 'w', misconceptionId: 'm' });

  it('keeps every distinct wrong value near 10⁻¹² (capacitances in F)', () => {
    const q = numeric({ ...base, exact: 1.77e-12, errors: [err(3.54e-12, 'doubled'), err(8.85e-13, 'halved'), err(1.77e-10, 'scaled')] });
    expect(q!.errors.map((e) => e.mistake)).toEqual(['doubled', 'halved', 'scaled']);
  });

  it('still drops a true repeat, and a wrong value within 2% of the answer', () => {
    const q = numeric({ ...base, exact: 1.77e-12, errors: [err(3.54e-12, 'first'), err(3.54e-12 * (1 + 1e-12), 'repeat'), err(1.78e-12, 'too close')] });
    expect(q!.errors.map((e) => e.mistake)).toEqual(['first']);
  });
});
