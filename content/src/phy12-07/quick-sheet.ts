import type { QuickSheet } from '@centum/content-schema';

/** The one-page revision sheet for XII-7 (master prompt §7.6). φ is the angle by which the voltage leads the current. */
export const quickSheet: QuickSheet = {
  formulas: [
    { id: 'ac', name: 'Alternating voltage', tex: 'v = v_m\\sin\\omega t, \\quad \\omega = 2\\pi f = \\dfrac{2\\pi}{T}', symbols: 'v_m peak; ω in rad/s', validity: 'A sinusoidal supply.', why: 'A coil turning steadily in a field.' },
    { id: 'rms', name: 'rms values', tex: 'I = \\dfrac{i_m}{\\sqrt{2}} = 0.707\\,i_m, \\quad V = \\dfrac{v_m}{\\sqrt{2}}, \\quad P = I^2R = VI', symbols: 'I, V rms', validity: 'Sinusoids only.', why: 'The average of sin² over a cycle is ½.' },
    { id: 'xl', name: 'Inductor', tex: 'X_L = \\omega L = 2\\pi fL, \\quad i = i_m\\sin(\\omega t - \\tfrac{\\pi}{2})', symbols: 'X_L in Ω, L in H', validity: 'Ideal coil.', why: 'v = L di/dt.' },
    { id: 'xc', name: 'Capacitor', tex: 'X_C = \\dfrac{1}{\\omega C} = \\dfrac{1}{2\\pi fC}, \\quad i = i_m\\sin(\\omega t + \\tfrac{\\pi}{2})', symbols: 'C in F', validity: 'Ideal capacitor.', why: 'i = C dv/dt.' },
    { id: 'z', name: 'Series LCR', tex: 'Z = \\sqrt{R^2 + (X_L - X_C)^2}, \\quad I = \\dfrac{V}{Z}, \\quad \\tan\\varphi = \\dfrac{X_L - X_C}{R}', symbols: 'φ: voltage ahead of current', validity: 'R, L, C in series (phasors).', why: 'Pythagoras on the phasor triangle.' },
    { id: 'voltages', name: 'Element voltages', tex: 'V^2 = V_R^2 + (V_L - V_C)^2', symbols: 'rms readings', validity: 'Series circuit.', why: 'V_L and V_C are opposite; V_R is at right angles.' },
    { id: 'resonance', name: 'Resonance', tex: '\\omega_0 = \\dfrac{1}{\\sqrt{LC}}, \\quad f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}, \\quad Z = R', symbols: 'ω₀ in rad/s, f₀ in Hz', validity: 'Both L and C present.', why: 'X_L = X_C.' },
    { id: 'power', name: 'Average power', tex: 'P = VI\\cos\\varphi = I^2R, \\quad \\cos\\varphi = \\dfrac{R}{Z}', symbols: 'rms V and I', validity: 'Steady AC.', why: 'The cos(2ωt − φ) term averages to zero.' },
    { id: 'wattless', name: 'Wattless current', tex: 'I_q = I\\sin\\varphi, \\quad I_p = I\\cos\\varphi', symbols: 'I_q takes no power', validity: 'Any AC circuit.', why: 'Resolve I along and across V.' },
    { id: 'generator', name: 'AC generator', tex: '\\varepsilon = NBA\\omega\\sin\\omega t, \\quad \\varepsilon_0 = NBA\\omega', symbols: 'A in m², ω = 2πν', validity: 'Axis perpendicular to B.', why: 'Faraday’s law on NBA cos ωt.' },
    { id: 'transformer', name: 'Transformer', tex: '\\dfrac{V_s}{V_p} = \\dfrac{N_s}{N_p} = \\dfrac{I_p}{I_s}', symbols: 'rms values', validity: 'Ideal transformer.', why: 'Same flux per turn; power in = power out.' },
    { id: 'line', name: 'Line loss', tex: 'P_\\text{loss} = \\left(\\dfrac{P}{V}\\right)^2 r', symbols: 'V sending voltage, r line resistance', validity: 'Power factor 1.', why: 'The line carries I = P/V.' },
    { id: 'q', name: 'Sharpness (Entrance)', tex: '\\Delta\\omega = \\dfrac{R}{L}, \\quad Q = \\dfrac{\\omega_0L}{R} = \\dfrac{1}{R}\\sqrt{\\dfrac{L}{C}}', symbols: 'Δω in rad/s', validity: 'Series LCR.', why: 'Half power where |X_L − X_C| = R.' },
    { id: 'lc', name: 'LC oscillations (JEE Advanced)', tex: 'q = q_0\\cos\\omega_0t, \\quad i_{\\max} = q_0\\omega_0, \\quad \\dfrac{q^2}{2C} + \\dfrac{Li^2}{2} = \\dfrac{q_0^2}{2C}', symbols: 'ω₀ = 1/√(LC)', validity: 'No resistance.', why: 'Like a mass on a spring.' },
  ],
  derivations: [
    { title: 'rms value of an alternating current', storyboardId: 'sb-rms' },
    { title: 'Impedance and phase of a series LCR circuit from the phasor diagram', storyboardId: 'sb-lcr-impedance' },
    { title: 'Emf of an AC generator', storyboardId: 'sb-generator-emf' },
    { title: 'Turns ratio of an ideal transformer', storyboardId: 'sb-transformer' },
  ],
  diagrams: [
    { title: 'Phasors for R, L and C alone', labels: ['V and I together for R', 'I a quarter turn behind V for L', 'I a quarter turn ahead of V for C', 'the arrows turn anticlockwise at ω'] },
    { title: 'Series LCR phasor diagram', labels: ['I as reference', 'V_R along I', 'V_L ahead and V_C behind by π/2', 'V as the hypotenuse, φ between V and I'] },
    { title: 'Impedance triangle', labels: ['R along the base', 'X_L − X_C upright', 'Z the hypotenuse', 'φ at the base'] },
    { title: 'Resonance curves', labels: ['i_m against ω', 'peak at ω₀ for both', 'smaller R: taller, sharper peak'] },
    { title: 'AC generator', labels: ['armature coil', 'N and S poles', 'axis perpendicular to B', 'slip rings and brushes', 'output to the load'] },
    { title: 'Step-up transformer', labels: ['laminated soft-iron core', 'primary (fewer turns) to the AC input', 'secondary (more turns) to the output', 'input and output voltages marked'] },
  ],
  traps: [
    'Write whether each value is rms or peak: $I = i_m/\\sqrt{2}$, and ratings and meters are rms.',
    '$\\omega = 2\\pi f$: in $\\sin(100\\pi t)$ the frequency is 50 Hz, not 100 Hz or 314 Hz.',
    'Inductor: current **lags** by π/2; capacitor: current **leads** by π/2 (ELI the ICE man).',
    '$X_L = \\omega L$ rises with f; $X_C = 1/\\omega C$ falls with f. Put L in H and C in F.',
    '$Z = \\sqrt{R^2 + (X_L - X_C)^2}$: the reactances **subtract**, and R adds by Pythagoras.',
    'The rms voltages across R, L and C do not add up to the supply voltage.',
    'At resonance Z = R (not zero) and cos φ = 1; V_L and V_C can each exceed the supply.',
    '$P = VI\\cos\\varphi = I^2R$: never I²Z, and zero for pure L or C.',
    'Wattless current is $I\\sin\\varphi$, not $I\\cos\\varphi$; it still flows.',
    'Generator: emf greatest when the coil’s plane is **along** B; use A in m² and ω = 2πν.',
    'Transformer: $V_s/V_p = N_s/N_p$ but $I_s/I_p = N_p/N_s$; no transformer works on DC.',
    'Say which way φ is measured: here the voltage leads by φ; NCERT writes the current as $i_m\\sin(\\omega t + \\varphi)$.',
  ],
};
