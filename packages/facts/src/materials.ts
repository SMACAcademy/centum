/**
 * Resistivity ρ₀ at 0 °C and temperature coefficient α of common conductors (plan 1C Task 4). The 2026-27
 * reprint no longer prints a resistivity table, so these are the values of the earlier NCERT edition's table,
 * which exam papers still use. Because a student cannot look them up in the current book, every question that
 * needs one states it in its own text (house rules §8): `statedInQuestion` is always true.
 */
export type MaterialId = 'copper' | 'aluminium' | 'iron' | 'nichrome' | 'manganin';

export interface Material {
  id: MaterialId;
  name: string;
  /** Ω m at 0 °C */
  rho0: number;
  /** per °C */
  alpha: number;
  source: string;
  checked: string;
  statedInQuestion: true;
}

const SOURCE = 'NCERT Physics Part I, earlier edition, resistivity table (not in the 2026-27 reprint)';
const CHECKED = '2026-11-28';
const m = (id: MaterialId, name: string, rho0: number, alpha: number): Material => ({ id, name, rho0, alpha, source: SOURCE, checked: CHECKED, statedInQuestion: true });

export const MATERIALS: Record<MaterialId, Material> = {
  // The earlier table printed 6.8 × 10⁻³ per °C for copper; measured copper is about 3.9 × 10⁻³ per °C, which is used
  // here (plan 1C ruling, confirmed in docs/plans/rulings-1.md). That α, like ρ₀ = 1.7 × 10⁻⁸ Ω m, is the value near
  // room temperature (about 20 °C); referred to 0 °C copper's α is about 4.3 × 10⁻³. Questions state their own α.
  copper: { ...m('copper', 'Copper', 1.7e-8, 3.9e-3), source: 'Measured value for copper (the earlier NCERT table printed 6.8e-3; not in the 2026-27 reprint)' },
  aluminium: m('aluminium', 'Aluminium', 2.7e-8, 4.3e-3),
  iron: m('iron', 'Iron', 10e-8, 6.5e-3),
  nichrome: m('nichrome', 'Nichrome', 100e-8, 0.4e-3),
  manganin: m('manganin', 'Manganin', 48e-8, 0.002e-3),
};
