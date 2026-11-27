import { describe, expect, it } from 'vitest';
import { FACTS, fact, type FactId } from './index';

// Values pinned by docs/house-rules-physics.md §7 and the CBSE 2026-27 sample-paper constants list.
const PINNED: [FactId, number][] = [
  ['e', 1.6e-19],
  ['c', 3e8],
  ['h', 6.63e-34],
  ['eps0', 8.854e-12],
  ['k', 9e9],
  ['mu0', 4 * Math.PI * 1e-7],
  ['me', 9.1e-31],
  ['mp', 1.7e-27],
  ['NA', 6.023e23],
  ['u_MeV', 931.5],
  ['g', 9.8],
];

describe('FACTS', () => {
  it.each(PINNED)('%s has the house-rule value %d', (id, value) => {
    expect(fact(id).value).toBeCloseTo(value, 50);
    expect(fact(id).value / value).toBeCloseTo(1, 12);
  });

  it('every fact names its source and the date it was checked', () => {
    for (const f of Object.values(FACTS)) {
      expect(f.source.trim()).not.toBe('');
      expect(f.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(f.unit).toBeTypeOf('string');
      expect(f.tex.trim()).not.toBe('');
    }
  });

  it('each entry is stored under its own id', () => {
    for (const [id, f] of Object.entries(FACTS)) expect(f.id).toBe(id);
  });
});
