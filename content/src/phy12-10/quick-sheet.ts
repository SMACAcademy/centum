import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-10 (master prompt §7.6). Entrance-only lines say so. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'huygens-snell', name: 'Snell’s law from wavelets', tex: '\\dfrac{\\sin i}{\\sin r} = \\dfrac{v_1}{v_2} = \\dfrac{n_2}{n_1}', symbols: 'v₁, v₂ speeds; n = c/v', validity: 'Plane wave at a plane surface.', why: 'BC = v₁t and AE = v₂t share the hypotenuse AC.' },
    { id: 'medium', name: 'Light in a medium', tex: 'v = \\dfrac{c}{n}, \\quad \\lambda_m = \\dfrac{\\lambda}{n}, \\quad \\nu\\ \\text{unchanged}', symbols: 'c = 3 × 10⁸ m s⁻¹', validity: 'Light entering from air or vacuum.', why: 'The source fixes ν; v = νλ.' },
    { id: 'phase', name: 'Phase from path', tex: '\\phi = \\dfrac{2\\pi}{\\lambda}\\Delta', symbols: 'Δ path difference, φ in rad', validity: 'Same medium for both waves.', why: 'One wavelength is one cycle, 2π.' },
    { id: 'conditions', name: 'Bright and dark', tex: '\\Delta = n\\lambda\\ \\text{(bright)}, \\quad \\Delta = \\left(n + \\tfrac12\\right)\\lambda\\ \\text{(dark)}', symbols: 'n = 0, 1, 2, …', validity: 'Sources in phase.', why: 'Crest on crest, or crest on trough.' },
    { id: 'intensity', name: 'Two-wave intensity', tex: 'I = 4I_0\\cos^2\\dfrac{\\phi}{2}', symbols: 'I₀ from one source', validity: 'Equal coherent sources; incoherent: I = 2I₀.', why: 'Resultant amplitude 2a cos(φ/2).' },
    { id: 'fringe-width', name: 'Fringe width (CBSE: final expression only)', tex: '\\beta = \\dfrac{\\lambda D}{d}', symbols: 'd slit separation, D slits to screen', validity: 'D ≫ d, small angles.', why: 'Path difference yd/D.' },
    { id: 'positions', name: 'Fringe positions', tex: 'y_n = \\dfrac{n\\lambda D}{d}, \\quad y = \\left(n + \\tfrac12\\right)\\dfrac{\\lambda D}{d}', symbols: 'bright; dark (n = 0 for the first dark)', validity: 'As above.', why: 'Δ = yd/D set to nλ or (n + ½)λ.' },
    { id: 'angular', name: 'Angular fringe width', tex: '\\theta = \\dfrac{\\lambda}{d}', symbols: 'θ in rad', validity: 'Small angles.', why: 'β/D.' },
    { id: 'medium-fringes', name: 'Fringes in a liquid', tex: '\\beta\\prime = \\dfrac{\\beta}{n}', symbols: 'n of the liquid', validity: 'Whole set-up immersed.', why: 'λ becomes λ/n.' },
    { id: 'single-slit', name: 'Single-slit minima', tex: 'a\\sin\\theta = n\\lambda, \\quad \\theta \\approx \\dfrac{n\\lambda}{a}', symbols: 'n = ±1, ±2, …; a slit width', validity: 'Parallel beam, normal incidence.', why: 'Wavelets across the slit cancel.' },
    { id: 'central', name: 'Central maximum (Entrance number; CBSE qualitative)', tex: 'w = \\dfrac{2\\lambda D}{a}', symbols: 'twice each secondary maximum', validity: 'Small angles.', why: 'Between the first minima at ±λ/a.' },
    { id: 'malus', name: 'Malus’s law (Entrance)', tex: 'I = I_0\\cos^2\\theta', symbols: 'I₀ after the first polaroid (half the unpolarised light)', validity: 'Ideal polaroids.', why: 'Only E cos θ passes.' },
    { id: 'brewster', name: 'Brewster’s law (Entrance: JEE Main, NEET)', tex: '\\tan i_B = n, \\quad i_B + r = 90^\\circ', symbols: 'from air onto index n', validity: 'Reflected light completely polarised.', why: 'Reflected and refracted rays at right angles.' },
  ],
  derivations: [
    { title: 'Snell’s law from Huygens’ construction', storyboardId: 'sb-huygens-refraction' },
    { title: 'The law of reflection from Huygens’ construction', storyboardId: 'sb-huygens-reflection' },
    { title: 'Fringe width (understanding and entrance; CBSE needs the result only)', storyboardId: 'sb-ydse' },
  ],
  diagrams: [
    { title: 'Refraction of a plane wave', labels: ['incident wavefront AB', 'surface PP′', 'BC = v₁t', 'wavelet AE = v₂t', 'refracted wavefront CE', 'angles i and r with the normal'] },
    { title: 'Reflection of a plane wave', labels: ['incident wavefront AB', 'mirror MN', 'BC = vt', 'wavelet AE = vt', 'reflected wavefront CE', 'angles i and r'] },
    { title: 'Young’s double slit', labels: ['source S', 'slits S₁ and S₂, d apart', 'screen at D', 'centre O and point P at height y', 'bright and dark fringes, width β'] },
    { title: 'Single-slit intensity pattern', labels: ['intensity against θ', 'central maximum at θ = 0', 'minima at ±λ/a, ±2λ/a', 'fading secondary maxima'] },
  ],
  traps: [
    'The frequency never changes on refraction; v and λ both fall by n.',
    'β = λD/d, not λd/D: closer slits give wider fringes.',
    'The central bright fringe is n = 0; the third bright fringe is 3β from it.',
    'The first dark fringe is β/2 from the centre.',
    'Same side: subtract the fringe positions; opposite sides: add them.',
    'In a liquid the fringes shrink to β/n.',
    'Two separate lamps give no steady fringes: the intensities add to 2I₀.',
    'A narrower slit gives a wider central maximum; red spreads more than blue.',
    'The central maximum is twice as wide as each secondary maximum.',
    'Entrance only: a polaroid passes half of unpolarised light before Malus’s law applies.',
  ],
};
