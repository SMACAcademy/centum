/**
 * CBSE Class XII Physics content lines (2026-27), one list per chapter, copied from docs/research/cbse-physics.md §3.1
 * (coverage.test.ts checks the copy). A chapter is added here when it is authored; every line must then be covered
 * by its pack's `syllabus` (master prompt §5.3).
 */
export const CBSE12_PHYSICS: Record<string, string[]> = {
  'phy12-03': [
    'Electric current',
    'flow of charges in a metallic conductor',
    'drift velocity, mobility and their relation with current',
    "Ohm's law",
    'V-I characteristics (linear and non-linear)',
    'electrical energy and power',
    'resistivity and conductivity',
    'temperature dependence of resistance',
    'internal resistance',
    'potential difference and emf of a cell',
    'cells in series and in parallel',
    "Kirchhoff's rules",
    'Wheatstone bridge',
  ],
};
