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
  'phy12-08': [
    'Basic idea of displacement current',
    'EM waves and their characteristics',
    'transverse nature (qualitative only)',
    'EM spectrum (radio, micro, IR, visible, UV, X, gamma) with elementary facts about their uses',
  ],
  'phy12-09': [
    'Reflection',
    'spherical mirrors',
    'mirror formula',
    'refraction',
    'TIR and optical fibres',
    'refraction at spherical surfaces',
    'lenses',
    'thin lens formula',
    "lens maker's formula",
    'magnification',
    'power of a lens',
    'thin lenses in contact',
    'refraction through a prism',
    'microscopes and astronomical telescopes (reflecting and refracting) and their magnifying powers',
  ],
  'phy12-10': [
    "Wavefront and Huygens' principle",
    'reflection and refraction of a plane wave at a plane surface using wavefronts',
    "proof of the laws of reflection and refraction by Huygens' principle",
    'interference',
    'YDSE and fringe width (no derivation, final expression only)',
    'coherent sources and sustained interference',
    'diffraction at a single slit',
    'width of central maximum (qualitative only)',
  ],
};
