import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XI-12 (master prompt §7.6). */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'moles', name: 'Moles and molecules', tex: '\\mu = \\dfrac{m}{M}, \\quad N = \\mu N_A', symbols: 'N_A = 6.02 × 10²³ per mole', validity: 'Every substance.', why: 'A mole is a fixed number of molecules.' },
    { id: 'gas-law', name: 'Gas laws', tex: '\\dfrac{P_1V_1}{T_1} = \\dfrac{P_2V_2}{T_2}', symbols: 'T in K; P and V in any unit, the same on both sides', validity: 'Fixed amount of an ideal gas.', why: 'PV/T = μR.' },
    { id: 'state', name: 'Equation of state', tex: 'PV = \\mu RT = Nk_BT, \\quad P = nk_BT', symbols: 'R = 8.31 J/(mol K), k_B = R/N_A = 1.38 × 10⁻²³ J/K, n = N/V', validity: 'Ideal gas; real gas at low pressure and high temperature.', why: 'Only the number of molecules counts.' },
    { id: 'density', name: 'Density of a gas', tex: '\\rho = \\dfrac{PM}{RT}', symbols: 'M in kg/mol, ρ in kg/m³', validity: 'Ideal gas.', why: 'μ = m/M in the equation of state.' },
    { id: 'dalton', name: 'Partial pressures', tex: 'P = P_1 + P_2, \\quad P_1 = \\dfrac{\\mu_1RT}{V} = \\dfrac{\\mu_1}{\\mu_1 + \\mu_2}\\,P', symbols: 'μ₁, μ₂ moles of the two gases', validity: 'Ideal gases that do not react.', why: 'Each gas has the whole vessel.' },
    { id: 'pressure', name: 'Pressure from the molecules', tex: 'P = \\tfrac{1}{3}nm\\,\\overline{v^2} = \\tfrac{1}{3}\\rho\\,v_{rms}^2', symbols: 'm mass of one molecule', validity: 'Ideal gas in equilibrium.', why: 'Each hit gives 2mv_x; three equal directions.' },
    { id: 'energy', name: 'Meaning of temperature', tex: '\\tfrac{1}{2}m\\,\\overline{v^2} = \\tfrac{3}{2}k_BT, \\quad E = \\tfrac{3}{2}PV', symbols: 'E translational kinetic energy of the whole gas', validity: 'Every ideal gas.', why: 'Compare the two formulas for PV.' },
    { id: 'rms', name: 'rms speed', tex: 'v_{rms} = \\sqrt{\\dfrac{3RT}{M}} = \\sqrt{\\dfrac{3k_BT}{m}}', symbols: 'M in kg/mol', validity: 'Ideal gas.', why: 'Root of the mean of the squares.' },
    { id: 'share', name: 'Equipartition', tex: '\\tfrac{1}{2}k_BT\\ \\text{for each degree of freedom}, \\quad U = \\dfrac{f}{2}\\,\\mu RT', symbols: 'f = 3, 5, 6: single atom, atoms on one line, atoms not on one line', validity: 'Thermal equilibrium; rigid molecules. A vibration has k_BT.', why: 'Collisions share the energy out.' },
    { id: 'capacities', name: 'Heat capacities of gases', tex: 'C_V = \\dfrac{f}{2}R, \\quad C_P = C_V + R, \\quad \\gamma = 1 + \\dfrac{2}{f}', symbols: 'molar, in J/(mol K)', validity: 'Ideal gas, f active translations and rotations.', why: 'C_V is U/T for a mole.' },
    { id: 'mixture', name: 'Mixture (entrance)', tex: 'C_V = \\dfrac{\\mu_1C_{V1} + \\mu_2C_{V2}}{\\mu_1 + \\mu_2}, \\quad \\gamma = \\dfrac{C_V + R}{C_V}', symbols: 'average over the moles', validity: 'Ideal gases that do not react.', why: 'The heats add up.' },
    { id: 'path', name: 'Mean free path', tex: 'l = \\dfrac{1}{\\sqrt2\\,\\pi\\,n\\,d^2} = \\dfrac{k_BT}{\\sqrt2\\,\\pi\\,d^2P}', symbols: 'd diameter, √2 π = 4.44; collisions in a second: v/l', validity: 'Thin gas, molecules as balls.', why: 'One molecule in the tube that is swept.' },
  ],
  derivations: [
    { title: 'Pressure of an ideal gas', storyboardId: 'sb-gas-pressure' },
    { title: 'What temperature means', storyboardId: 'sb-temperature' },
  ],
  diagrams: [
    { title: 'P–V curves of a gas at two temperatures', labels: ['pressure', 'volume', 'higher curve: higher temperature'] },
    { title: 'V–T lines of a gas at two pressures', labels: ['volume', 'temperature in K', 'lower line: higher pressure', 'dashed part down to 0 K'] },
    { title: 'A molecule that hits a wall', labels: ['v_x before', '−v_x after', 'wall of area A', 'distance v_xΔt'] },
    { title: 'Zigzag path of a molecule', labels: ['free paths', 'collisions', 'diameter d'] },
  ],
  traps: [
    'T in kelvin everywhere in this chapter: in a ratio, under a root, in an energy.',
    'R goes with moles, k_B with molecules.',
    'n is the number of molecules in a cubic metre, μ the number of moles.',
    'M in kg/mol for the rms speed and with a density in kg/m³.',
    'Partial pressures share out as the moles, not as the masses.',
    'When a tap is opened, each gas gets more room: its own pressure falls first.',
    'A molecule bounces back: 2mv_x, not mv_x.',
    'Same temperature: same average translational energy, not same speed.',
    'The average velocity is zero; the average speed and the rms speed are not.',
    'γ = 1 + 2/f holds while f counts the active translations and rotations; a vibration adds R to Cᵥ.',
    'Never average γ of a mixture.',
    'Heated in a sealed rigid vessel, a gas keeps its mean free path.',
    'Absolute zero is where the ideal-gas lines point to; no real gas follows them down to it.',
  ],
};
