import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-7 (master prompt §7.6). */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'kepler', name: 'Kepler’s laws', tex: '\\dfrac{\\Delta A}{\\Delta t} = \\dfrac{L}{2m}, \\quad T^2\\propto a^3, \\quad r_pv_p = r_av_a', symbols: 'a the semi-major axis; p nearest, a farthest point', validity: 'Bodies round the same centre.', why: 'The pull has no torque about the Sun, so L is constant.' },
    { id: 'law', name: 'Law of gravitation', tex: 'F = \\dfrac{Gm_1m_2}{r^2}', symbols: 'r between particles or centres of uniform spheres', validity: 'Particles; uniform spheres and shells from outside.', why: 'Inverse square law; pulls add as vectors.' },
    { id: 'shell', name: 'Uniform shell', tex: 'r > R:\\; F = \\dfrac{GMm}{r^2}, \\quad r < R:\\; F = 0', symbols: 'r from the centre of the shell', validity: 'The pull of the shell itself.', why: 'Inside, opposite patches cancel.' },
    { id: 'weigh', name: 'Weighing a planet', tex: 'M = \\dfrac{gR^2}{G}, \\quad \\rho = \\dfrac{3g}{4\\pi GR}', symbols: 'g at the surface; R in m', validity: 'Rotation ignored.', why: 'Weight = pull of the planet.' },
    { id: 'g', name: 'g at the surface', tex: 'g = \\dfrac{GM}{R^2} = \\tfrac{4}{3}\\pi G\\rho R', symbols: 'ρ the mean density', validity: 'Uniform sphere.', why: 'The mass of the falling body cancels.' },
    { id: 'g-height', name: 'g at a height', tex: 'g(h) = \\dfrac{g}{(1 + h/R)^2} \\approx g\\left(1 - \\dfrac{2h}{R}\\right)', symbols: 'h above the surface', validity: 'First form always; second only for h much smaller than R.', why: 'The distance from the centre is R + h.' },
    { id: 'g-depth', name: 'g at a depth', tex: 'g(d) = g\\left(1 - \\dfrac{d}{R}\\right)', symbols: 'd below the surface', validity: 'Uniform Earth.', why: 'Only the inner sphere pulls; its mass goes as (R − d)³.' },
    { id: 'pe', name: 'Potential energy', tex: 'U = -\\dfrac{GMm}{r}, \\quad \\Delta U = \\dfrac{mgh}{1 + h/R}', symbols: 'r from the centre, r ≥ R', validity: 'Zero at infinity.', why: 'The work done against a pull that falls as 1/r².' },
    { id: 'potential', name: 'Potential and field', tex: 'V = -\\dfrac{GM}{r}, \\quad E = \\dfrac{GM}{r^2}, \\quad W = m(V_2 - V_1)', symbols: 'V in J/kg, E in N/kg', validity: 'Zero of V at infinity; outside the mass.', why: 'Energy and force for a unit mass.' },
    { id: 'escape', name: 'Escape speed', tex: 'v_e = \\sqrt{\\dfrac{2GM}{R}} = \\sqrt{2gR}, \\quad v_\\infty^2 = v_0^2 - v_e^2', symbols: 'v₀ the launch speed', validity: 'No air resistance; any direction.', why: 'Total energy zero.' },
    { id: 'orbit', name: 'Satellite', tex: 'v = \\sqrt{\\dfrac{GM}{r}}, \\quad T^2 = \\dfrac{4\\pi^2}{GM}r^3', symbols: 'r = R + h', validity: 'Circular orbit.', why: 'The pull is the centripetal force.' },
    { id: 'orbit-energy', name: 'Energy of a satellite', tex: 'K = \\dfrac{GMm}{2r}, \\quad U = -2K, \\quad E = -\\dfrac{GMm}{2r}', symbols: 'r = R + h', validity: 'Circular orbit; zero of U at infinity.', why: 'From mv² = GMm/r.' },
  ],
  derivations: [
    { title: 'The law of areas from the conservation of angular momentum', storyboardId: 'sb-areas' },
    { title: 'g at a depth, g(1 − d/R)', storyboardId: 'sb-g-depth' },
    { title: 'The potential energy −GMm/r', storyboardId: 'sb-pe' },
    { title: 'The escape speed, √(2gR)', storyboardId: 'sb-escape' },
    { title: 'The speed and the period of a satellite', storyboardId: 'sb-orbit' },
  ],
  diagrams: [
    { title: 'Elliptical orbit', labels: ['Sun at one focus', 'perihelion: nearest, fastest', 'aphelion: farthest, slowest', 'equal areas swept in equal times'] },
    { title: 'g at a depth', labels: ['Earth of radius R', 'inner sphere of radius R − d, which pulls', 'shell of thickness d, no force', 'body at the depth d'] },
    { title: 'g against r', labels: ['zero at the centre', 'straight line up to r = R', 'greatest value g at the surface', 'falls as 1/r² outside'] },
    { title: 'Energies of a satellite against r', labels: ['K = GMm/(2r), positive', 'E = −GMm/(2r)', 'U = −GMm/r, lowest', 'all approach zero for large r'] },
  ],
  traps: [
    'Is the distance from the centre or from the surface? Write r = R + h first.',
    'Change km to m before using G.',
    'Add pulls and fields as vectors, potentials and energies as numbers with their signs.',
    'G is a constant of nature; g changes from place to place.',
    '1 − 2h/R is for small heights only; at a depth it is 1 − d/R, without the 2.',
    'Same mass or same density? g ∝ 1/R² for the first, g ∝ R for the second.',
    'U and V are negative with the zero at infinity; nearer zero means larger.',
    'mgh fails for heights comparable with R.',
    'Zero field does not mean zero potential.',
    'Escape speed: √(2gR). Orbit close to the surface: √(gR).',
    'The mass of a satellite or of an escaping body cancels.',
    'Weightless in orbit does not mean that there is no gravity.',
  ],
};
