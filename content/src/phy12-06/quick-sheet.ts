import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-6 (master prompt §7.6). Entrance-only lines are marked. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'flux', name: 'Magnetic flux', tex: '\\Phi_B = \\vec B\\cdot\\vec A = BA\\cos\\theta', symbols: 'θ between B and the normal; Wb = T m²', validity: 'Uniform B over a flat area.', why: 'Only the area facing the field counts.' },
    { id: 'faraday', name: 'Faraday’s law', tex: '\\varepsilon = -N\\dfrac{d\\Phi}{dt}, \\quad I = \\dfrac{\\varepsilon}{R}', symbols: 'NΦ the flux linkage', validity: 'Any change of B, A or θ.', why: 'Each turn adds the same emf.' },
    { id: 'charge', name: 'Charge through a circuit', tex: 'q = \\dfrac{N\\,\\Delta\\Phi}{R}', symbols: 'Independent of the time taken', validity: 'Closed circuit of resistance R.', why: '∫ε dt is the change of flux linkage.' },
    { id: 'lenz', name: 'Lenz’s law', tex: '\\text{induced current opposes the change of flux}', symbols: 'The minus sign in Faraday’s law', validity: 'Always.', why: 'Conservation of energy.' },
    { id: 'motional', name: 'Motional emf (Entrance; NCERT 6.6)', tex: '\\varepsilon = Blv, \\quad F = \\dfrac{B^2l^2v}{R}, \\quad P = \\dfrac{B^2l^2v^2}{R}', symbols: 'l, v and B mutually perpendicular', validity: 'Rod on rails closing a circuit of resistance R.', why: 'Area grows by lv each second; or the force qvB on each charge.' },
    { id: 'rotating', name: 'Rod turning about one end (Entrance)', tex: '\\varepsilon = \\tfrac12B\\omega L^2', symbols: 'ω in rad/s', validity: 'Plane of rotation perpendicular to B.', why: 'Speeds from 0 to ωL, average ωL/2.' },
    { id: 'mutual', name: 'Mutual inductance', tex: 'N_1\\Phi_1 = MI_2, \\quad \\varepsilon_1 = -M\\dfrac{dI_2}{dt}, \\quad M_{12} = M_{21}', symbols: 'M in henry', validity: 'Any pair of coils.', why: 'Flux linkage is proportional to the current.' },
    { id: 'solenoids', name: 'Coaxial solenoids', tex: 'M = \\mu_r\\mu_0n_1n_2\\pi r_1^2l = \\dfrac{\\mu_r\\mu_0N_1N_2A_1}{l}', symbols: 'r₁, A₁ of the inner solenoid', validity: 'Long solenoids, ends neglected.', why: 'The shared flux is confined to the inner one.' },
    { id: 'self', name: 'Self-inductance', tex: 'N\\Phi = LI, \\quad \\varepsilon = -L\\dfrac{dI}{dt}', symbols: '1 H = 1 V s A⁻¹', validity: 'Any coil.', why: 'A coil’s own field links its own turns.' },
    { id: 'solenoid', name: 'Long solenoid', tex: 'L = \\mu_r\\mu_0n^2Al = \\dfrac{\\mu_r\\mu_0N^2A}{l}', symbols: 'n turns per metre, N in all', validity: 'Ends neglected.', why: 'B = μ₀nI through all nl turns.' },
    { id: 'energy', name: 'Energy in an inductor', tex: 'U = \\tfrac12LI^2, \\quad u = \\dfrac{B^2}{2\\mu_0}', symbols: 'u per unit volume', validity: 'Resistive losses ignored.', why: 'Work done against the back emf, ∫LI dI.' },
    { id: 'lr', name: 'LR circuit (Entrance: JEE Advanced)', tex: 'i = \\dfrac{E}{R}\\left(1 - e^{-t/\\tau}\\right), \\quad i = I_0e^{-t/\\tau}, \\quad \\tau = \\dfrac{L}{R}', symbols: 'τ in s (ms for mH and Ω)', validity: 'Ideal battery.', why: 'E − iR = L di/dt.' },
    { id: 'generator', name: 'AC generator (JEE, NEET; CBSE in XII-7)', tex: '\\varepsilon = NBA\\omega\\sin\\omega t, \\quad \\varepsilon_0 = NBA\\omega, \\quad \\omega = 2\\pi\\nu', symbols: 'θ = ωt from the normal', validity: 'Steady spin in uniform B.', why: 'Φ = NBA cos ωt, differentiated.' },
  ],
  derivations: [
    { title: 'Mutual inductance of two long coaxial solenoids', storyboardId: 'sb-mutual-solenoids' },
    { title: 'Self-inductance of a long solenoid', storyboardId: 'sb-self-solenoid' },
    { title: 'Energy stored in an inductor', storyboardId: 'sb-inductor-energy' },
    { title: 'Motional emf from the change of flux (Entrance)', storyboardId: 'sb-motional-emf' },
  ],
  diagrams: [
    { title: 'Magnet and coil (Lenz’s law)', labels: ['N pole approaching', 'induced current anticlockwise seen from the magnet', 'near face N', 'galvanometer'] },
    { title: 'Coil and coil with a tapping key', labels: ['primary with battery and key K', 'secondary with galvanometer', 'iron rod along the axis'] },
    { title: 'Two coaxial solenoids', labels: ['inner S₁: r₁, n₁', 'outer S₂: n₂', 'common length l'] },
    { title: 'Rod on rails (Entrance)', labels: ['field ⊗ or ⊙', 'velocity v', 'induced current', 'force F against v'] },
  ],
  traps: [
    'θ in Φ = BA cos θ is measured from the normal, not from the plane of the coil.',
    'Convert cm² to m² (× 10⁻⁴) and mH to H (× 10⁻³) before substituting.',
    'The emf depends on the rate of change of flux, not on the flux: a steady flux, however large, induces nothing.',
    'A coil turned through 180° changes its flux by 2BA, not BA.',
    'Lenz’s law opposes the change of flux, not the field: a falling flux is propped up.',
    'An approaching pole is repelled and a receding one attracted, whichever pole it is.',
    'The back emf acts against the current only while the current rises; it acts along it while the current falls.',
    'L ∝ N² (same length); M for coaxial solenoids uses the inner cross-section.',
    'Energy in an inductor is ½LI²: twice the current, four times the energy.',
    'The charge sent round by a change of flux is NΔΦ/R, whatever the time taken.',
  ],
};
