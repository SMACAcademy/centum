import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-14 (master prompt §7.6). Entrance-only lines say so. Bands are qualitative. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'resistivity', name: 'Resistivity ranges', tex: '\\rho_{metal} \\sim 10^{-2}\\text{–}10^{-8},\\quad \\rho_{semi} \\sim 10^{-5}\\text{–}10^{6},\\quad \\rho_{ins} \\sim 10^{11}\\text{–}10^{19}\\ \\Omega\\,\\text{m}', symbols: 'ρ resistivity', validity: 'Room temperature; orders of magnitude.', why: 'The number of free carriers differs enormously.' },
    { id: 'bands', name: 'Bands (qualitative)', tex: 'E_g = 0\\ \\text{(metal)},\\quad E_g < 3\\ \\text{eV (semiconductor)},\\quad E_g > 3\\ \\text{eV (insulator)}', symbols: 'E_g energy gap: Si 1.1 eV, Ge 0.7 eV, C 5.4 eV', validity: 'No calculation is asked.', why: 'Thermal energy lifts electrons across a small gap only.' },
    { id: 'intrinsic', name: 'Intrinsic semiconductor', tex: 'n_e = n_h = n_i, \\quad I = I_e + I_h', symbols: 'nᵢ intrinsic carrier concentration', validity: 'Pure crystal.', why: 'Carriers are made in electron–hole pairs.' },
    { id: 'mass-action', name: 'Doped semiconductor', tex: 'n_e\\,n_h = n_i^2', symbols: 'n-type: nₑ ≈ N_D; p-type: nₕ ≈ N_A', validity: 'Thermal equilibrium, one temperature.', why: 'Extra majority carriers recombine with minority ones.' },
    { id: 'barrier', name: 'Barrier under bias', tex: 'V_{barrier} = V_0 - V\\ \\text{(forward)}, \\quad V_0 + V\\ \\text{(reverse)}', symbols: 'V₀ barrier potential, V applied voltage', validity: 'Below breakdown.', why: 'Forward bias opposes the junction field; reverse bias adds to it.' },
    { id: 'dynamic', name: 'Dynamic resistance', tex: 'r_d = \\dfrac{\\Delta V}{\\Delta I}', symbols: 'from two nearby points of the characteristic', validity: 'Small changes, beyond the knee.', why: 'The curve is not a straight line through the origin.' },
    { id: 'diode-loop', name: 'A diode in a loop', tex: 'I = \\dfrac{E - V_D}{R}', symbols: 'V_D = 0 (ideal), about 0.7 V (Si), 0.2 V (Ge)', validity: 'Forward biased; reverse biased, I = 0 and the diode takes E.', why: 'Kirchhoff’s loop rule.' },
    { id: 'pulse-frequency', name: 'Output pulse frequency', tex: 'f_{out} = f\\ \\text{(half-wave)}, \\quad f_{out} = 2f\\ \\text{(full-wave)}', symbols: 'f input frequency', validity: 'Any rectifier.', why: 'One or two conducting half-cycles a cycle.' },
    { id: 'peak-out', name: 'Peak output', tex: 'V_{out} = V_m - V_D', symbols: 'Vₘ peak of the voltage driving the conducting diode (half the secondary for the centre-tap circuit)', validity: 'No filter.', why: 'The conducting diode keeps its forward voltage.' },
    { id: 'average-out', name: 'Average output and PIV (Entrance)', tex: 'V_{dc} = \\dfrac{V_m}{\\pi}\\ \\text{or}\\ \\dfrac{2V_m}{\\pi}, \\quad PIV = V_m\\ \\text{or}\\ 2V_m', symbols: 'half-wave, then full-wave (centre-tap)', validity: 'Ideal diodes, no filter.', why: 'The mean of a half-sine is 2/π of its peak.' },
  ],
  derivations: [
    { title: 'The half-wave rectifier, in order', storyboardId: 'sb-half-wave' },
    { title: 'The centre-tap full-wave rectifier, in order', storyboardId: 'sb-full-wave' },
  ],
  diagrams: [
    { title: 'Energy bands of a conductor, a semiconductor and an insulator', labels: ['valence band', 'conduction band', 'energy gap E_g', 'overlap (metal)'] },
    { title: 'n-type and p-type lattices', labels: ['Si atoms in covalent bonds', 'donor atom and its free electron', 'acceptor atom and its hole'] },
    { title: 'p-n junction', labels: ['p and n regions', 'depletion layer', '− ions on the p side, + ions on the n side', 'field from n to p', 'barrier V₀'] },
    { title: 'Diode characteristic circuits', labels: ['battery and potentiometer', 'voltmeter across the diode', 'milliammeter (forward)', 'microammeter (reverse)'] },
    { title: 'I–V characteristic', labels: ['cut-in voltage', 'steep forward rise (mA)', 'small reverse current (µA)', 'breakdown'] },
    { title: 'Half-wave rectifier with waveforms', labels: ['transformer', 'diode D', 'load R_L', 'input sine', 'output pulses in alternate half-cycles'] },
    { title: 'Centre-tap full-wave rectifier with waveforms', labels: ['ends A and B', 'centre tap', 'D₁ and D₂', 'load R_L', 'output pulses every half-cycle, marked D₁ and D₂'] },
  ],
  traps: [
    'n-type and p-type crystals are electrically neutral: the fixed ions balance the carriers.',
    'Doping lowers the minority carriers below nᵢ: use nₑnₕ = nᵢ², not nₑ + nₕ.',
    'The junction field points from n to p, and the n side is at the higher potential.',
    'Reverse bias widens the depletion layer; the reverse current hardly changes with the voltage until breakdown.',
    'A diode is not ohmic: find r_d from ΔV/ΔI, never from V/I at one point.',
    'A blocking diode takes the whole emf; the resistor in series with it has no voltage across it.',
    'Half-wave pulses come at the input frequency, full-wave at twice it.',
    'In the centre-tap circuit each diode works from half the secondary.',
    'The filter capacitor goes across the load, and a larger one gives a smaller ripple.',
    'Energy bands are qualitative for CBSE: draw and describe; do not calculate.',
  ],
};
