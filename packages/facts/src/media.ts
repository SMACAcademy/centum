/**
 * Refractive indices of transparent media, with respect to air, for the optics labs and questions (plan 2A Task 1;
 * house rules §8: tabulated data, shown as data). Water, crown glass, dense flint glass and diamond are the values
 * the ray optics chapter tabulates with their critical angles; plain "glass" is the n = 1.5 its worked examples
 * and exercises use. Questions state the index they use in their own text (house rules §8), so
 * `statedInQuestion` is always true.
 */
export type OpticalMediumId = 'water' | 'glass' | 'crownGlass' | 'denseFlint' | 'diamond';

export interface OpticalMedium {
  id: OpticalMediumId;
  name: string;
  /** Refractive index with respect to air (n of air taken as 1). */
  n: number;
  source: string;
  checked: string;
  statedInQuestion: true;
}

const TABLE = 'NCERT Physics Part II 2026-27 reprint, chapter 9, table of critical angles of transparent media';
const WORKED = 'NCERT Physics Part II 2026-27 reprint, chapter 9 worked examples and exercises (glass taken as n = 1.5)';
const CHECKED = '2026-11-28';
const medium = (id: OpticalMediumId, name: string, n: number, source: string): OpticalMedium => ({ id, name, n, source, checked: CHECKED, statedInQuestion: true });

export const OPTICAL_MEDIA: Record<OpticalMediumId, OpticalMedium> = {
  water: medium('water', 'Water', 1.33, TABLE),
  glass: medium('glass', 'Glass', 1.5, WORKED),
  crownGlass: medium('crownGlass', 'Crown glass', 1.52, TABLE),
  denseFlint: medium('denseFlint', 'Dense flint glass', 1.62, TABLE),
  diamond: medium('diamond', 'Diamond', 2.42, TABLE),
};
