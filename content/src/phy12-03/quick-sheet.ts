import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-3 (master prompt §7.6). */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'current', name: 'Current', tex: 'I = \\dfrac{q}{t}, \\quad n = \\dfrac{q}{e}', symbols: 'I in A, q in C, n electrons', validity: 'Steady current.', why: 'Charge crossing a section per second.' },
    { id: 'ohm', name: 'Ohm’s law', tex: 'V = IR', symbols: 'V in V, I in A, R in Ω', validity: 'Ohmic conductor at constant temperature.', why: 'Drift velocity, and so current, is proportional to the field.' },
    { id: 'resistance', name: 'Resistance of a wire', tex: 'R = \\rho\\dfrac{l}{A}, \\quad \\sigma = \\dfrac{1}{\\rho}', symbols: 'ρ in Ω m, σ in S m⁻¹', validity: 'Uniform wire.', why: 'Longer means more collisions in series; wider means more paths side by side.' },
    { id: 'local-ohm', name: 'Ohm’s law inside a conductor', tex: 'j = \\dfrac{I}{A} = \\sigma E, \\quad E = \\rho j', symbols: 'j in A m⁻², E in V m⁻¹', validity: 'Ohmic material.', why: 'The local form of V = IR.' },
    { id: 'drift', name: 'Drift and current', tex: 'v_d = \\dfrac{eE\\tau}{m}, \\quad I = neAv_d', symbols: 'n per m³, τ in s', validity: 'Steady drift in a metal.', why: 'Each electron gains eEτ/m between collisions.' },
    { id: 'resistivity-micro', name: 'Resistivity from the electron picture', tex: '\\rho = \\dfrac{m}{ne^2\\tau}', symbols: 'm, e of the electron', validity: 'Free-electron model.', why: 'Combine I = neAv_d with v_d = eEτ/m.' },
    { id: 'mobility', name: 'Mobility', tex: '\\mu = \\dfrac{v_d}{E} = \\dfrac{e\\tau}{m}', symbols: 'μ in m² V⁻¹ s⁻¹', validity: 'Any carrier.', why: 'Drift speed per unit field.' },
    { id: 'temperature', name: 'Temperature dependence', tex: '\\rho_T = \\rho_0[1 + \\alpha(T - T_0)]', symbols: 'α in °C⁻¹', validity: 'Metals over a moderate range.', why: 'Hotter ions shorten τ.' },
    { id: 'power', name: 'Power', tex: 'P = VI = I^2R = \\dfrac{V^2}{R}', symbols: 'P in W; 1 kWh = 3.6 × 10⁶ J', validity: 'Any resistor.', why: 'Energy given up per second by the charges.' },
    { id: 'line-loss', name: 'Transmission loss', tex: 'P_c = \\dfrac{P^2R_c}{V^2}', symbols: 'R_c of the cables', validity: 'Power P sent at voltage V.', why: 'Higher V, smaller I, smaller I²R.' },
    { id: 'cell', name: 'A real cell', tex: 'I = \\dfrac{\\varepsilon}{R + r}, \\quad V = \\varepsilon - Ir', symbols: 'ε emf, r internal resistance', validity: 'Discharging; charging gives V = ε + Ir.', why: 'A drop of Ir inside the cell.' },
    { id: 'cells-series', name: 'Cells in series', tex: '\\varepsilon_{eq} = \\varepsilon_1 + \\varepsilon_2, \\quad r_{eq} = r_1 + r_2', symbols: 'ε in V, r in Ω', validity: 'A reversed cell subtracts its ε but still adds its r.', why: 'Potentials add along the chain.' },
    { id: 'cells-parallel', name: 'Cells in parallel', tex: '\\varepsilon_{eq} = \\dfrac{\\varepsilon_1r_2 + \\varepsilon_2r_1}{r_1 + r_2}, \\quad r_{eq} = \\dfrac{r_1r_2}{r_1 + r_2}', symbols: 'ε in V, r in Ω', validity: 'Positive terminals joined.', why: 'Junction rule at the common terminals.' },
    { id: 'kirchhoff', name: 'Kirchhoff’s rules', tex: '\\sum I = 0, \\quad \\sum \\Delta V = 0', symbols: 'I into a junction counted positive; ΔV round a loop', validity: 'Any steady circuit.', why: 'Conservation of charge and of energy.' },
    { id: 'wheatstone', name: 'Balanced bridge', tex: '\\dfrac{R_2}{R_1} = \\dfrac{R_4}{R_3}', symbols: 'R₂ = AB, R₄ = BC, R₁ = AD, R₃ = DC', validity: 'Galvanometer reads zero.', why: 'B and D at the same potential.' },
    { id: 'series-parallel', name: 'Resistors (Entrance)', tex: 'R_s = R_1 + R_2, \\quad \\dfrac{1}{R_p} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}', symbols: 'R in Ω', validity: 'Ideal wires.', why: 'Same current in series, same voltage in parallel.' },
    { id: 'metre-bridge', name: 'Metre bridge (Entrance)', tex: '\\dfrac{X}{R} = \\dfrac{l}{100 - l}', symbols: 'l in cm from X’s end', validity: 'Uniform wire, balanced.', why: 'Wire resistance is proportional to length.' },
  ],
  derivations: [
    { title: 'I = neAv_d and ρ = m/(ne²τ)', storyboardId: 'sb-drift' },
    { title: 'Two cells in parallel', storyboardId: 'sb-cells-parallel' },
    { title: 'Wheatstone balance condition', storyboardId: 'sb-wheatstone' },
  ],
  diagrams: [
    { title: 'Wheatstone bridge', labels: ['A, B, C, D', 'R₁ (AD), R₂ (AB), R₃ (DC), R₄ (BC)', 'galvanometer G from B to D', 'cell from A to C'] },
    { title: 'A cell driving a load', labels: ['emf ε and internal resistance r inside a dashed box', 'load R', 'current direction', 'terminal voltage V across the terminals'] },
    { title: 'Two cells in parallel', labels: ['ε₁, r₁ and ε₂, r₂', 'positive terminals joined', 'currents I₁, I₂ and I = I₁ + I₂'] },
  ],
  traps: [
    'Terminal voltage equals the emf only when no current flows.',
    'Charging a cell: $V = \\varepsilon + Ir$, not $\\varepsilon - Ir$.',
    'A wire stretched to k times its length has $k^2$ times the resistance.',
    'Resistivity is a property of the material, not of the wire’s size.',
    'Drift speed is tiny (fractions of a mm per second); the signal is fast.',
    'Semiconductors conduct better when hot; metals worse; alloys hardly change.',
    'A negative current in a Kirchhoff answer just flows the other way.',
    'Bridge balance does not depend on the cell or on the galvanometer.',
    'At a fixed resistance, power goes as $V^2$: 10% less voltage is about 19% less power.',
    'Use $\\alpha(T - T_0)$, the change in temperature, never $\\alpha T$.',
  ],
};
