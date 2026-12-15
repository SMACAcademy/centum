import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-13 (master prompt §7.6). NCERT-only and entrance lines say so. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'amu', name: 'Atomic mass unit', tex: '1\\ \\text{u} = \\tfrac{1}{12}m(^{12}\\text{C}) = 1.660539\\times10^{-27}\\ \\text{kg}', symbols: 'mₚ = 1.00727 u, mₙ = 1.00866 u', validity: 'The mass scale of nuclear physics.', why: 'A carbon-12 atom is defined as exactly 12 u.' },
    { id: 'radius', name: 'Nuclear radius', tex: 'R = R_0A^{1/3},\\quad R_0 = 1.2\\ \\text{fm}', symbols: 'A mass number; 1 fm = 10⁻¹⁵ m', validity: 'An estimate for all nuclei.', why: 'Volume ∝ A: each nucleon takes the same room.' },
    { id: 'density', name: 'Nuclear density', tex: '\\rho = \\dfrac{3m_u}{4\\pi R_0^3} \\approx 2.3\\times10^{17}\\ \\text{kg m}^{-3}', symbols: 'mᵤ mass of a nucleon', validity: 'The same for every nucleus.', why: 'Mass and volume both ∝ A.' },
    { id: 'mass-energy', name: 'Mass–energy relation', tex: 'E = mc^2,\\quad 1\\ \\text{u} \\equiv 931.5\\ \\text{MeV}', symbols: 'c = 3 × 10⁸ m/s', validity: 'Any change of energy.', why: 'Mass is a form of energy.' },
    { id: 'defect', name: 'Mass defect', tex: '\\Delta M = [Zm_p + (A - Z)m_n] - M', symbols: 'use m(¹H) for mₚ with atomic masses', validity: 'Any nucleus.', why: 'Binding lowers the mass of the whole.' },
    { id: 'binding', name: 'Binding energy', tex: 'E_b = \\Delta M c^2,\\quad E_{bn} = \\dfrac{E_b}{A}', symbols: 'E_b in MeV = ΔM in u × 931.5', validity: 'Any nucleus.', why: 'The energy needed to free every nucleon.' },
    { id: 'q', name: 'Q-value', tex: 'Q = (\\Sigma m_{\\text{initial}} - \\Sigma m_{\\text{final}})c^2', symbols: 'Q > 0 exothermic; Q < 0 endothermic', validity: 'Any nuclear reaction (A and Z balance).', why: 'Lost rest mass becomes kinetic energy.' },
    { id: 'from-curve', name: 'Energy from the curve', tex: 'Q = \\Sigma(A\\,E_{bn})_{\\text{after}} - \\Sigma(A\\,E_{bn})_{\\text{before}}', symbols: 'free nucleons have E_bn = 0', validity: 'Estimates for fission and fusion.', why: 'The energy released is the gain in binding energy.' },
    { id: 'decay', name: 'Decay rules (NCERT only)', tex: '\\alpha: A - 4,\\ Z - 2;\\quad \\beta^-: Z + 1;\\quad \\beta^+: Z - 1', symbols: 'γ: no change of A or Z', validity: 'Radioactive decay (JEE, NEET).', why: 'Charge and nucleon number are conserved.' },
  ],
  derivations: [
    { title: 'Nuclear density does not depend on A', storyboardId: 'sb-nuclear-density' },
    { title: 'Binding energy and binding energy per nucleon', storyboardId: 'sb-binding-energy' },
    { title: 'Energy of a fission from the binding-energy curve', storyboardId: 'sb-fission-energy' },
  ],
  diagrams: [
    { title: 'Binding energy per nucleon against mass number', labels: ['axes E_bn (MeV) and A', 'steep rise for light nuclei', 'peak near A = 56, about 8.75 MeV', 'flat at about 8 MeV for 30 < A < 170', 'about 7.6 MeV at A = 238', 'fusion and fission regions'] },
    { title: 'Potential energy of a pair of nucleons against separation', labels: ['axes U (MeV) and r (fm)', 'minimum at r₀ ≈ 0.8 fm', 'repulsive for r < r₀', 'attractive for r > r₀', 'zero beyond a few fm'] },
  ],
  traps: [
    'With atomic masses use m(¹H), not mₚ; with a nucleus’s own mass use mₚ.',
    'The mass defect is the parts minus the whole: it is positive.',
    'Per nucleon means divide by A, not by Z.',
    'The most stable nucleus has the largest binding energy per nucleon, not the largest total.',
    'R ∝ A^(1/3): take the cube root of a ratio of mass numbers.',
    'Nuclear density is the same for all nuclei.',
    'Q = initial mass − final mass; count every neutron on both sides.',
    'Splitting a light nucleus or joining heavy ones absorbs energy.',
    'The nuclear force repels inside r₀ ≈ 0.8 fm; it is not always attractive.',
    'Fission releases about 200 MeV per nucleus: tens of millions of times a chemical reaction per atom (a few eV).',
  ],
};
