import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-8 (master prompt §7.6). */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'displacement-current', name: 'Displacement current', tex: 'i_d = \\varepsilon_0\\dfrac{d\\Phi_E}{dt}', symbols: 'Φ_E in V m, i_d in A', validity: 'Any changing electric field.', why: 'Between charging plates Φ_E = Q/ε₀, so ε₀ dΦ_E/dt = dQ/dt.' },
    { id: 'ampere-maxwell', name: 'Ampère–Maxwell law', tex: '\\oint \\mathbf{B}\\cdot d\\mathbf{l} = \\mu_0\\left(i_c + \\varepsilon_0\\dfrac{d\\Phi_E}{dt}\\right)', symbols: 'i_c conduction current', validity: 'Any loop and any surface on it.', why: 'The total current is then the same through every surface.' },
    { id: 'speed-vacuum', name: 'Speed in vacuum', tex: 'c = \\dfrac{1}{\\sqrt{\\mu_0\\varepsilon_0}} = \\nu\\lambda', symbols: 'c = 3 × 10⁸ m s⁻¹', validity: 'Every electromagnetic wave, every wavelength.', why: 'It comes out of Maxwell’s equations and matches the speed of light.' },
    { id: 'speed-medium', name: 'Speed in a medium', tex: 'v = \\dfrac{1}{\\sqrt{\\mu\\varepsilon}} = \\dfrac{c}{\\sqrt{\\mu_r\\varepsilon_r}}', symbols: 'ε = ε_rε₀, μ = μ_rμ₀', validity: 'A non-conducting medium.', why: 'The medium’s ε and μ replace those of free space.' },
    { id: 'plane-wave', name: 'A plane wave along z', tex: 'E_x = E_0\\sin(kz - \\omega t), \\quad B_y = B_0\\sin(kz - \\omega t)', symbols: 'k = 2π/λ, ω = 2πν', validity: 'Vacuum; E, B and z mutually perpendicular.', why: 'The fields are in phase, and ω = ck.' },
    { id: 'amplitudes', name: 'Amplitudes', tex: 'E_0 = cB_0', symbols: 'E₀ in V m⁻¹, B₀ in T', validity: 'Vacuum; also at every instant, E = cB.', why: 'From Maxwell’s equations for the plane wave.' },
    { id: 'id-plates', name: 'Between parallel plates (Entrance)', tex: 'i_d = \\varepsilon_0A\\dfrac{dE}{dt} = C\\dfrac{dV}{dt}', symbols: 'A in m², C in F', validity: 'Uniform field between the plates.', why: 'Φ_E = EA and E = V/d.' },
    { id: 'b-inside', name: 'B inside circular plates (Entrance)', tex: 'B = \\dfrac{\\mu_0 i r}{2\\pi R^2} \\;(r < R)', symbols: 'R plate radius, r from the axis', validity: 'Uniform field between the plates.', why: 'A loop of radius r encloses r²/R² of the displacement current.' },
    { id: 'energy-density', name: 'Energy density (Entrance)', tex: '\\langle u\\rangle = \\tfrac{1}{2}\\varepsilon_0E_0^2 = \\dfrac{B_0^2}{2\\mu_0}', symbols: 'u in J m⁻³', validity: 'Average over a cycle, both fields together.', why: 'The two fields hold equal shares; sin² averages to ½.' },
    { id: 'intensity', name: 'Intensity (Entrance)', tex: 'I = \\langle u\\rangle c = \\tfrac{1}{2}c\\varepsilon_0E_0^2', symbols: 'I in W m⁻²', validity: 'Plane wave in vacuum.', why: 'The energy is carried along at c.' },
  ],
  derivations: [{ title: 'Why Ampère’s law needs the displacement current', storyboardId: 'sb-displacement-current' }],
  diagrams: [
    { title: 'Charging capacitor and two surfaces', labels: ['capacitor plates and leads', 'current i in the leads', 'circular loop round the lead', 'flat surface cut by the lead', 'pouch-shaped surface through the gap', 'E between the plates'] },
    { title: 'Plane electromagnetic wave', labels: ['E along x', 'B along y', 'direction of travel z', 'wavelength λ', 'E and B in phase'] },
    { title: 'The electromagnetic spectrum', labels: ['gamma, X-rays, UV, visible, IR, microwaves, radio', 'wavelength increasing to the right', 'frequency increasing to the left', 'visible 400–700 nm'] },
  ],
  traps: [
    'Displacement current is a changing electric field, not moving charge; between charging plates it equals the current in the leads.',
    'A steady field gives no displacement current.',
    'Uniform circular motion is accelerated motion, so the charge radiates; uniform straight-line motion does not.',
    'The radiated frequency equals the oscillation frequency of the charge, not twice it.',
    'E × B (not B × E) points along the direction of travel.',
    'All electromagnetic waves have the same speed c in vacuum; they differ only in λ and ν.',
    'Change kHz, MHz, GHz and nm to powers of ten before using c = νλ.',
    'B₀ = E₀/c: divide by c, do not multiply.',
    'Increasing wavelength is decreasing frequency: say which order you are using.',
    'Ordinary glass absorbs ultraviolet; ozone absorbs most of the sun’s UV.',
  ],
};
