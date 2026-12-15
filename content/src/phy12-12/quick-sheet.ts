import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-12 (master prompt §7.6). Entrance-only lines say so. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'closest-approach', name: 'Distance of closest approach', tex: 'd = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{2Ze^2}{K}', symbols: 'K kinetic energy of the alpha particle in J; Z atomic number of the target', validity: 'Head-on approach; the nucleus stays at rest.', why: 'All of K becomes Coulomb potential energy at the turning point.' },
    { id: 'orbit-energy-classical', name: 'Energy of an orbiting electron', tex: 'K = \\dfrac{e^2}{8\\pi\\varepsilon_0 r},\\ U = -\\dfrac{e^2}{4\\pi\\varepsilon_0 r},\\ E = -\\dfrac{e^2}{8\\pi\\varepsilon_0 r}', symbols: 'r orbit radius', validity: 'Hydrogen; zero of U at infinity.', why: 'The Coulomb pull provides the centripetal force.' },
    { id: 'quantum-condition', name: 'Bohr’s quantum condition', tex: 'L = mvr = \\dfrac{nh}{2\\pi}', symbols: 'n = 1, 2, 3, …', validity: 'Stationary orbits.', why: 'Bohr’s second postulate; de Broglie: 2πr = nλ.' },
    { id: 'radius', name: 'Radius of the nth orbit', tex: 'r_n = \\dfrac{\\varepsilon_0 n^2h^2}{\\pi me^2} = n^2 r_1', symbols: 'r₁ ≈ 5.3 × 10⁻¹¹ m (Bohr radius)', validity: 'Hydrogen.', why: 'Force balance with mvr = nh/2π.' },
    { id: 'speed', name: 'Speed in the nth orbit', tex: 'v_n = \\dfrac{e^2}{2\\varepsilon_0 nh} = \\dfrac{v_1}{n}', symbols: 'v₁ ≈ 2.2 × 10⁶ m/s', validity: 'Hydrogen.', why: 'Divide the force balance by the quantum condition.' },
    { id: 'energy', name: 'Energy of the nth orbit', tex: 'E_n = -\\dfrac{me^4}{8n^2\\varepsilon_0^2h^2} = -\\dfrac{13.6}{n^2}\\ \\text{eV}', symbols: 'K = −Eₙ, U = 2Eₙ', validity: 'Hydrogen.', why: 'Put rₙ into E = −e²/(8πε₀r).' },
    { id: 'photon', name: 'Photon from a jump', tex: 'h\\nu = E_i - E_f', symbols: 'Eᵢ starting level, E_f final level', validity: 'Any atom; one photon per jump.', why: 'Bohr’s third postulate: energy is conserved.' },
    { id: 'line-count', name: 'Number of lines from level n', tex: '\\dfrac{n(n-1)}{2}', symbols: 'n highest level reached', validity: 'A gas of many atoms.', why: 'One line for each pair of levels.' },
    { id: 'debroglie-orbit', name: 'De Broglie’s standing-wave condition', tex: '2\\pi r_n = n\\lambda = \\dfrac{nh}{mv_n}', symbols: 'λ = h/mv', validity: 'Stationary orbits.', why: 'Only standing waves that close on themselves survive.' },
    { id: 'rydberg', name: 'Rydberg formula (Entrance)', tex: '\\dfrac{1}{\\lambda} = R\\left(\\dfrac{1}{n_f^2} - \\dfrac{1}{n_i^2}\\right),\\ R = 1.097\\times10^7\\ \\text{m}^{-1}', symbols: 'n_f = 1 Lyman, 2 Balmer, 3 Paschen', validity: 'Hydrogen; times Z² for hydrogen-like ions.', why: 'hc/λ = Eᵢ − E_f with Eₙ ∝ −1/n².' },
  ],
  derivations: [
    { title: 'Distance of closest approach', storyboardId: 'sb-closest-approach' },
    { title: 'Radius and speed of the nth orbit', storyboardId: 'sb-bohr-radius' },
    { title: 'Energy of the nth orbit', storyboardId: 'sb-bohr-energy' },
    { title: 'De Broglie’s explanation of L = nh/2π', storyboardId: 'sb-debroglie-orbit' },
  ],
  diagrams: [
    { title: 'Geiger–Marsden apparatus', labels: ['radioactive source', 'lead collimator', 'thin gold foil', 'zinc sulphide screen', 'microscope on a rotating arm', 'vacuum chamber', 'scattering angle θ'] },
    { title: 'Alpha-particle paths near a nucleus', labels: ['nucleus', 'impact parameter b', 'small deflection for large b', 'head-on path turning back'] },
    { title: 'Hydrogen energy-level diagram', labels: ['n = 1, −13.6 eV', 'n = 2, −3.40 eV', 'n = 3, −1.51 eV', 'n = 4, −0.85 eV', 'n = ∞, 0 eV', 'downward arrows for emission'] },
    { title: 'Standing wave round an orbit', labels: ['circular orbit', 'n whole wavelengths round the circumference'] },
  ],
  traps: [
    'The alpha particle’s charge is 2e, and K must be in joules (1 MeV = 1.6 × 10⁻¹³ J).',
    'The distance of closest approach is an upper limit on the nuclear size, not its radius.',
    'Orbit radius goes as n², speed as 1/n, angular momentum as n, energy as −1/n².',
    'K = −E and U = 2E in every Bohr orbit; the total energy is negative.',
    'Excitation energy is a difference of two levels, E(upper) − E(lower); subtract with the signs.',
    'n = 2 is the first excited state, not the second.',
    'A ground-state atom absorbs only photons that match a gap; an electron can give up part of its energy.',
    'Line spectra are qualitative for CBSE: series names and regions, never a series wavelength to calculate.',
    'The photon’s frequency comes from ΔE/h, not from the electron’s frequency of revolution.',
  ],
};
