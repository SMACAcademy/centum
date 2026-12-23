import { describe, expect, it } from 'vitest';
import { FACTS, MATERIALS, OPTICAL_MEDIA, fact, type FactId } from './index';

describe('chapter XII-9 and XII-10 data (plan 2A Task 1)', () => {
  it('D is the least distance of distinct vision, 25 cm', () => {
    expect(fact('D_near')).toMatchObject({ value: 25, unit: 'cm' });
  });

  it('optical media carry the refractive indices of the ray optics chapter, with a source and date', () => {
    expect(Object.fromEntries(Object.values(OPTICAL_MEDIA).map((m) => [m.id, m.n]))).toEqual({
      water: 1.33,
      glass: 1.5,
      crownGlass: 1.52,
      denseFlint: 1.62,
      diamond: 2.42,
    });
    for (const m of Object.values(OPTICAL_MEDIA)) {
      expect(m.source).toMatch(/2026-27 reprint/);
      expect(m.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(m.statedInQuestion).toBe(true);
    }
  });
});

describe('chapter XII-3 data (plan 1C Task 4)', () => {
  it('n_cu is the textbook free-electron density of copper, 8.5 × 10²⁸ m⁻³', () => {
    expect(fact('n_cu').value).toBe(8.5e28);
  });

  it('materials carry ρ₀ and α with a source, and are flagged to be stated in the question', () => {
    expect(MATERIALS.copper).toMatchObject({ rho0: 1.7e-8, alpha: 3.9e-3 });
    expect(MATERIALS.nichrome).toMatchObject({ rho0: 100e-8, alpha: 0.4e-3 });
    for (const m of Object.values(MATERIALS)) {
      expect(m.statedInQuestion).toBe(true);
      expect(m.source).toMatch(/not in the 2026-27 reprint/);
      expect(m.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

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
  // NCERT Physics Part II 2026-27 reprint, chapter 13 (atomic masses).
  ['u', 1.660539e-27],
  ['mp_u', 1.00727],
  ['mn_u', 1.008665],
  ['mH_u', 1.007825],
  // NCERT Physics Part I 2026-27 reprint, chapter 7 (Gravitation).
  ['G', 6.67e-11],
  ['M_earth', 6.0e24],
  ['R_earth', 6.4e6],
  // NCERT Physics Part II 2026-27 reprint, chapter 9 (Mechanical Properties of Fluids).
  ['P_atm', 1.01e5],
  // NCERT Physics Part II 2026-27 reprint, chapter 10 (Thermal Properties of Matter).
  ['sigma_SB', 5.67e-8],
  ['b_wien', 2.9e-3],
  // CODATA 2018, rounded to four figures.
  ['R_gas', 8.314],
  // NCERT Physics Part II 2026-27 reprint, chapter 12 (Kinetic Theory).
  ['k_B', 1.38e-23],
];

describe('chapter XI-7 data', () => {
  it('g and GM/R² of the Earth agree within half a percent, so an answer does not depend on which a learner uses', () => {
    const fromG = (fact('G').value * fact('M_earth').value) / fact('R_earth').value ** 2;
    expect(Math.abs(fromG / fact('g').value - 1)).toBeLessThan(0.005);
  });
});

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
