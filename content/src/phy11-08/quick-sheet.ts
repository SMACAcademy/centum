import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-8 (master prompt §7.6). */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'stress', name: 'Stress', tex: '\\text{stress} = \\dfrac{F}{A}, \\quad A = \\pi r^2', symbols: 'F the tension in N, A in m²', validity: 'Body at rest.', why: 'Restoring force = applied force.' },
    { id: 'strain', name: 'Strain', tex: '\\dfrac{\\Delta L}{L}, \\quad \\dfrac{x}{L}\\approx\\theta, \\quad \\dfrac{\\Delta V}{V} = 3\\,\\dfrac{\\Delta L}{L}', symbols: 'x the shift of a face, L its distance from the fixed face', validity: 'Small changes; the 3 for equal strains in all directions.', why: 'Change divided by the original size.' },
    { id: 'hooke', name: 'Hooke’s law', tex: '\\text{stress} = k\\times\\text{strain}, \\quad \\dfrac{\\Delta L_2}{\\Delta L_1} = \\dfrac{F_2}{F_1}', symbols: 'k the modulus of elasticity, in Pa', validity: 'Up to the proportional limit.', why: 'An experimental law.' },
    { id: 'young', name: 'Young’s modulus', tex: 'Y = \\dfrac{FL}{A\\,\\Delta L}, \\quad \\Delta L = \\dfrac{FL}{AY}', symbols: 'L the length without a load', validity: 'Solids; proportional limit.', why: 'Longitudinal stress over longitudinal strain.' },
    { id: 'series', name: 'Wires end to end', tex: '\\Delta L = \\dfrac{F}{A_1Y_1}L_1 + \\dfrac{F}{A_2Y_2}L_2', symbols: 'F the load, the same in both', validity: 'Own weights ignored.', why: 'Each wire holds the whole load.' },
    { id: 'parallel', name: 'Wires side by side', tex: '\\dfrac{T_1}{T_2} = \\dfrac{Y_1A_1}{Y_2A_2}, \\quad T_1 + T_2 = W', symbols: 'equal lengths, bar level', validity: 'Equal extensions.', why: 'Equal strains.' },
    { id: 'own-weight', name: 'Hanging wire (entrance)', tex: '\\Delta L = \\dfrac{\\rho gL^2}{2Y}', symbols: 'ρ the density of the metal', validity: 'No load at the end.', why: 'The average stress is half of ρgL.' },
    { id: 'shear', name: 'Shear modulus', tex: 'G = \\dfrac{F/A}{\\theta}, \\quad x = \\dfrac{Fh}{AG}', symbols: 'A the face along which F acts', validity: 'Solids; numbers only in entrance papers.', why: 'Resistance to a change of shape.' },
    { id: 'bulk', name: 'Bulk modulus', tex: 'B = -\\dfrac{p}{\\Delta V/V}, \\quad k = \\dfrac{1}{B}', symbols: 'p the increase in pressure; k the compressibility', validity: 'Solids, liquids and gases.', why: 'ΔV is negative, so B is positive.' },
    { id: 'poisson', name: 'Poisson’s ratio (CBSE)', tex: '\\sigma = \\dfrac{\\Delta d/d}{\\Delta L/L}', symbols: 'd the diameter', validity: 'Within the elastic limit.', why: 'The lateral strain is proportional to the longitudinal strain.' },
    { id: 'energy', name: 'Energy of a stretched wire (CBSE)', tex: 'U = \\tfrac{1}{2}F\\,\\Delta L, \\quad u = \\tfrac{1}{2}\\times\\text{stress}\\times\\text{strain}', symbols: 'u in J/m³', validity: 'Proportional limit.', why: 'The average pull is half of the final one.' },
    { id: 'beam', name: 'Sag of a beam (CBSE)', tex: '\\delta = \\dfrac{Wl^3}{4bd^3Y}', symbols: 'l the span, b the breadth, d the depth', validity: 'Supported at the ends, load at the middle.', why: 'Depth counts as d³.' },
  ],
  derivations: [
    { title: 'The stress–strain curve and its parts', storyboardId: 'sb-curve' },
    { title: 'The energy of a stretched wire, ½ × stress × strain × volume', storyboardId: 'sb-energy' },
    { title: 'Why a girder has an I-section', storyboardId: 'sb-beam' },
  ],
  diagrams: [
    { title: 'Stress–strain curve of a ductile metal', labels: ['O to A: straight, Hooke’s law', 'B: yield point (elastic limit)', 'permanent set after unloading from C', 'D: ultimate tensile strength', 'E: fracture'] },
    { title: 'Shearing strain', labels: ['fixed lower face', 'force F along the upper face', 'shift x', 'height L', 'angle θ ≈ x/L'] },
    { title: 'Hydraulic stress', labels: ['ball in a fluid', 'equal pressure from all sides', 'smaller volume, same shape'] },
    { title: 'I-section', labels: ['wide top', 'thin upright part', 'wide bottom', 'depth d'] },
  ],
  traps: [
    'Diameter or radius? Halve the diameter before you square it.',
    'The tension is F, not 2F, when a wire is pulled with F at each end.',
    'A mass in kg is not a force: multiply by g.',
    '1 mm² = 10⁻⁶ m² and 1 cm² = 10⁻⁴ m².',
    'Write a percentage as a fraction before you use it as a strain.',
    'The extension, not the length, is proportional to the load.',
    'A modulus belongs to the material; it does not change with the size or the load.',
    'More elastic means harder to deform: steel is more elastic than rubber.',
    'Elastic up to the yield point; proportional only up to the proportional limit.',
    'End to end: same tension. Side by side with a level bar: same extension.',
    'Shearing: use the face along which the force acts.',
    'Energy: ½FΔL, not FΔL.',
    'Large bulk modulus: small compressibility.',
  ],
};
