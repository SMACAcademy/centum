import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-4 (master prompt §7.6). Directions: x right, y up the page, ⊙ out of it. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'lorentz', name: 'Lorentz force', tex: '\\vec F = q\\left(\\vec E + \\vec v\\times\\vec B\\right), \\quad F_B = qvB\\sin\\theta', symbols: 'θ between v and B; q signed', validity: 'Any charge in any fields.', why: 'The magnetic part is at right angles to v, so it does no work.' },
    { id: 'crossed', name: 'Straight through crossed fields', tex: 'v = \\dfrac{E}{B}', symbols: 'E, B, v mutually at right angles', validity: 'qE and qv × B opposite.', why: 'The two forces cancel for any charge.' },
    { id: 'wire', name: 'Force on a current', tex: '\\vec F = I\\vec l\\times\\vec B, \\quad F = BIl\\sin\\theta', symbols: 'l in m, along I', validity: 'Straight wire, uniform B.', why: 'The sum of the forces on the drifting charges.' },
    { id: 'orbit', name: 'Circle in B (Entrance)', tex: 'r = \\dfrac{mv}{|q|B}, \\quad T = \\dfrac{2\\pi m}{|q|B}, \\quad p = v\\cos\\theta\\,T', symbols: 'p the pitch of a helix', validity: 'Uniform B, non-relativistic.', why: 'qvB supplies mv²/r.' },
    { id: 'biot-savart', name: 'Biot–Savart law', tex: 'd\\vec B = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{I\\,d\\vec l\\times\\vec r}{r^3}, \\quad \\dfrac{\\mu_0}{4\\pi} = 10^{-7}\\,\\text{T m/A}', symbols: 'r from the element to the point', validity: 'Steady currents, vacuum.', why: 'Each element adds its own field.' },
    { id: 'loop', name: 'Circular loop', tex: 'B = \\dfrac{\\mu_0 N I R^2}{2(R^2 + x^2)^{3/2}}, \\quad B_0 = \\dfrac{\\mu_0 N I}{2R}', symbols: 'x along the axis from the centre', validity: 'On the axis.', why: 'Perpendicular parts cancel; axial parts add.' },
    { id: 'ampere', name: 'Ampère’s circuital law', tex: '\\oint \\vec B\\cdot d\\vec l = \\mu_0 I_e', symbols: 'I_e the net current through the loop', validity: 'Steady currents.', why: 'Equivalent to Biot–Savart; useful with symmetry.' },
    { id: 'straight', name: 'Long straight wire', tex: 'B = \\dfrac{\\mu_0 I}{2\\pi r}', symbols: 'r in m', validity: 'Infinitely long wire.', why: 'B · 2πr = μ₀I round a circle.' },
    { id: 'solenoid', name: 'Long solenoid', tex: 'B = \\mu_0 n I \\;\\text{(Entrance)}', symbols: 'n turns per metre', validity: 'Inside, away from the ends. CBSE: pattern only.', why: 'Ampère round a rectangle half inside.' },
    { id: 'parallel', name: 'Parallel currents', tex: 'f = \\dfrac{\\mu_0 I_1 I_2}{2\\pi d}', symbols: 'f per metre; d in m', validity: 'Long parallel wires.', why: 'One wire’s field acts on the other’s current.' },
    { id: 'torque', name: 'Torque on a coil', tex: '\\vec\\tau = \\vec m\\times\\vec B, \\quad \\tau = NIAB\\sin\\theta', symbols: 'θ between the normal and B', validity: 'Plane coil, uniform B.', why: 'The forces on two sides form a couple.' },
    { id: 'moment', name: 'Magnetic moment and dipole field', tex: 'm = NIA, \\quad B_{\\text{axis}} = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{2m}{x^3}, \\quad B_{\\text{plane}} = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{m}{x^3}', symbols: 'm in A m², along the normal', validity: 'Far from the loop.', why: 'The loop’s axial field for x ≫ R.' },
    { id: 'galvanometer', name: 'Moving coil galvanometer', tex: 'k\\phi = NIAB, \\quad \\dfrac{\\phi}{I} = \\dfrac{NAB}{k}, \\quad \\dfrac{\\phi}{V} = \\dfrac{NAB}{kG}', symbols: 'k torsion constant (N m/rad); G the coil’s resistance', validity: 'Radial field.', why: 'Magnetic torque balances the spring.' },
    { id: 'meters', name: 'Ammeter and voltmeter', tex: 'S = \\dfrac{I_g G}{I - I_g} \\;\\text{(parallel)}, \\quad R = \\dfrac{V}{I_g} - G \\;\\text{(series)}', symbols: 'G coil resistance, Ig full-scale current', validity: 'Full-scale conditions.', why: 'Same p.d. across coil and shunt; same current through coil and series R.' },
  ],
  derivations: [
    { title: 'Field on the axis of a circular loop (Biot–Savart)', storyboardId: 'sb-loop-axis' },
    { title: 'Field of a long straight wire (Ampère)', storyboardId: 'sb-ampere-wire' },
    { title: 'Force between parallel currents and the ampere', storyboardId: 'sb-parallel-force' },
    { title: 'Torque on a rectangular loop', storyboardId: 'sb-torque-loop' },
    { title: 'Galvanometer to ammeter and voltmeter', storyboardId: 'sb-meters' },
  ],
  diagrams: [
    { title: 'Field lines of a straight current', labels: ['wire ⊙ or ⊗', 'concentric circles', 'arrows by the grip rule'] },
    { title: 'Circular loop, side view', labels: ['current ⊙ on top, ⊗ below', 'closed field lines through the loop', 'B along the axis', 'P on the axis at x'] },
    { title: 'Solenoid field', labels: ['uniform parallel lines inside', 'weak field outside', 'N and S ends', 'current direction in the turns'] },
    { title: 'Parallel wires', labels: ['Iₐ and I_b', 'Bₐ at wire b', 'forces towards each other (parallel currents)', 'd'] },
    { title: 'Rectangular loop in B', labels: ['sides a and b', 'normal at θ to B', 'forces IbB on two sides', 'arm a sin θ'] },
    { title: 'Moving coil galvanometer', labels: ['coil', 'curved pole pieces', 'soft-iron core', 'radial field', 'spring', 'pointer and scale'] },
    { title: 'Ammeter and voltmeter circuits', labels: ['G with shunt S in parallel', 'G with R in series', 'Ig and I'] },
  ],
  traps: [
    'The magnetic force is at right angles to v and B: never along either, and it does no work.',
    'Reverse v × B for a negative charge: an electron is pushed the opposite way to a proton.',
    'F = BIl sin θ and τ = NIAB sin θ: in the torque, θ is from the normal, not from the plane of the coil.',
    'Long wire $\\mu_0 I/2\\pi r$; loop centre $\\mu_0 N I/2R$: do not swap them.',
    'On the axis of a loop the power is 3/2: $(R^2 + x^2)^{3/2}$.',
    'Parallel currents attract and antiparallel repel: the opposite of charges.',
    'The ampere’s defining force is 2 × 10⁻⁷ N per metre at 1 m, not 1 N.',
    'Ammeter: small shunt in parallel. Voltmeter: large resistance in series. Subtract G in R = V/Ig − G.',
    'Put lengths in metres and fields in tesla (1 mT = 10⁻³ T, 1 gauss = 10⁻⁴ T).',
    'The solenoid is qualitative for CBSE; charge motion in B (radius, period, helix) is Entrance.',
  ],
};
