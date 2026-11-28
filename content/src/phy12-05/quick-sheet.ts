import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-5 (master prompt §7.6). Entrance and NCERT-only lines say so. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'gauss', name: 'Gauss’s law for magnetism', tex: '\\sum_{\\text{all}} \\vec B\\cdot\\Delta\\vec S = 0', symbols: 'Any closed surface', validity: 'Always: there are no magnetic monopoles.', why: 'Every field line that leaves comes back in.' },
    { id: 'magnetisation', name: 'Magnetisation', tex: 'M = \\dfrac{m_{\\text{net}}}{V}', symbols: 'M in A m⁻¹, m in A m², V in m³', validity: 'Any sample.', why: 'Moment per unit volume, independent of size.' },
    { id: 'core', name: 'Field in a cored solenoid', tex: 'B = B_0 + \\mu_0 M, \\quad B_0 = \\mu_0 nI', symbols: 'n turns per metre', validity: 'A long solenoid filled with the material.', why: 'The core adds the field of its own aligned dipoles.' },
    { id: 'torque', name: 'Torque on a magnet', tex: '\\vec\\tau = \\vec m\\times\\vec B, \\quad \\tau = mB\\sin\\theta', symbols: 'θ between m and B', validity: 'Uniform field; no net force. Qualitative for CBSE.', why: 'The two end forces form a couple.' },
    { id: 'energy', name: 'Energy of a magnet', tex: 'U = -\\vec m\\cdot\\vec B = -mB\\cos\\theta', symbols: 'Zero at θ = 90°', validity: 'Least at 0° (stable), greatest at 180° (unstable).', why: 'The work done against the torque.' },
    { id: 'dipole', name: 'Field of a short magnet (Entrance numericals)', tex: 'B_A = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{2m}{r^3}, \\quad B_E = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{m}{r^3}', symbols: 'μ₀/4π = 10⁻⁷ T m A⁻¹, r in m', validity: 'r ≫ l; B_A along m, B_E against m. Qualitative for CBSE.', why: 'The electric dipole with p → m, 1/4πε₀ → μ₀/4π.' },
    { id: 'solenoid-moment', name: 'Equivalent solenoid (Entrance numericals)', tex: 'm = NIA', symbols: 'A in m²', validity: 'Along the axis, S end to N end.', why: 'Each turn is a current loop of moment IA.' },
    { id: 'bhm', name: 'H, B and M (NCERT only)', tex: '\\vec B = \\mu_0(\\vec H + \\vec M), \\quad H = nI', symbols: 'H in A m⁻¹', validity: 'Not in the CBSE 2026-27 theory syllabus.', why: 'H from the free current, M from the material.' },
    { id: 'chi', name: 'Susceptibility and permeability (NCERT only)', tex: 'M = \\chi H, \\quad \\mu_r = 1 + \\chi, \\quad B = \\mu_0\\mu_r H', symbols: 'χ, μᵣ have no unit', validity: 'Dia: χ < 0; para: small χ > 0; ferro: χ ≫ 1.', why: 'A linear response of M to H.' },
    { id: 'curie', name: 'Curie’s law (Entrance)', tex: '\\chi = \\dfrac{C}{T}, \\quad \\chi_1T_1 = \\chi_2T_2', symbols: 'T in kelvin', validity: 'Paramagnets whose atoms carry their own moments.', why: 'Thermal motion scrambles the moments.' },
  ],
  derivations: [
    { title: 'Why a bar magnet behaves like a solenoid (qualitative)', storyboardId: 'sb-equivalent-solenoid' },
    { title: 'Gauss’s law for magnetism from closed field lines', storyboardId: 'sb-gauss-magnetism' },
  ],
  diagrams: [
    { title: 'Field lines of a bar magnet', labels: ['N and S poles', 'closed loops with arrows', 'S to N inside', 'crowded near the poles'] },
    { title: 'Field lines of a finite solenoid', labels: ['current direction in the turns', 'N end (anticlockwise seen from it)', 'lines leaving one end, entering the other'] },
    { title: 'Closed surface round a pole', labels: ['lines leaving', 'lines entering', 'net flux zero'] },
    { title: 'Magnet in a uniform field', labels: ['B', 'm', 'angle θ', 'torque turning m towards B'] },
    { title: 'Field lines near a dia- and a paramagnetic sample', labels: ['lines pushed out of the diamagnet', 'lines drawn into the paramagnet'] },
    { title: 'Domains', labels: ['random domains (unmagnetised)', 'domains aligned with B₀'] },
  ],
  traps: [
    'Field lines run S to N inside a magnet; they never start, stop or cross.',
    'Cutting a magnet gives two magnets, never two poles: there are no monopoles.',
    'Only repulsion proves that a bar is a magnet.',
    'A uniform field gives a torque but no net force; θ = 180° is unstable, θ = 0 stable.',
    'τ = mB sin θ (largest at 90°), but U = −mB cos θ (least at 0°).',
    'On the equator the field points against m; on the axis it is along m and twice as strong.',
    'A dipole field falls as $1/r^3$: put r in metres.',
    'Gauss’s law is about the net flux through a closed surface; the parts are not each zero.',
    'Magnetisation is per unit volume: convert cm³ to m³ (× 10⁻⁶).',
    'Diamagnets are pushed towards weaker fields; copper and water are diamagnetic, aluminium paramagnetic.',
    'Heating weakens para- and ferromagnetism; a ferromagnet becomes paramagnetic, not diamagnetic.',
    'Soft iron for electromagnets, hard ferromagnets (alnico) for permanent magnets.',
  ],
};
