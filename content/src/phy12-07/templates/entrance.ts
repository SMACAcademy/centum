import type { NumericQuestion } from '@centum/content-schema';
import { emfFromFlux, resonance } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CALCULATOR_NOTE, CHAPTER, ENTRANCE, JEE_ADV, agrees, n, numeric, precision, readNumbers, show } from './kit';

/**
 * Entrance extras (content-plan §3.2 row 7), never in a CBSE level: the sharpness of resonance (Q and bandwidth,
 * which the 2026-27 text names only in its summary table) and LC oscillations (JEE Advanced). Numbers may need a
 * calculator, and the questions say so. `verify` uses em-sim resonance (half-power frequencies by bisection) and, for
 * the LC current, a numerical derivative of the charge (em-sim emfFromFlux on q(t)).
 */

export const qualityFactor: Template<NumericQuestion> = {
  id: `${CHAPTER}.quality-factor`,
  chapterId: CHAPTER,
  conceptId: 'sharpness',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const L = rng.pick([0.05, 0.1, 0.2, 0.3, 0.5, 0.8, 1.2]);
    const C = rng.pick([0.5, 1, 2, 4, 5, 10, 20]);
    const R = rng.pick([4, 5, 8, 10, 12, 15, 20, 25]);
    const w0 = 1 / Math.sqrt(L * C * 1e-6);
    const Q = (w0 * L) / R;
    if (Q < 2 || Q > 300) return null;
    return numeric({
      prompt: `A series LCR circuit has L = ${n(L)} H, C = ${n(C)} µF and R = ${R} Ω. What is the quality factor of its resonance?`,
      conventions: [CALCULATOR_NOTE, precision(3)],
      hints: ['Q = ω₀L/R, with ω₀ = 1/√(LC).', 'Equivalently Q = (1/R)√(L/C).'],
      working: [
        { title: 'Resonance', text: `$\\omega_0 = \\dfrac{1}{\\sqrt{LC}} = ${show(w0, 3).tex}\\,\\text{rad s}^{-1}$` },
        { title: 'Formula', text: `$Q = \\dfrac{\\omega_0 L}{R} = \\dfrac{1}{R}\\sqrt{\\dfrac{L}{C}}$` },
        { title: 'Answer', text: `$Q = ${show(Q, 3).tex}$` },
      ],
      explanation: 'Q is ω₀ over the bandwidth R/L: a smaller resistance gives a taller, narrower resonance peak, and at resonance V_L = V_C = Q V.',
      exact: Q,
      sig: 3,
      unit: '1',
      errors: [
        { value: 1 / Q, mistake: 'Turned Q upside down', why: 'Q = ω₀L/R is large for a sharp resonance.', misconceptionId: 'q-inverted' },
        { value: Math.sqrt((C * 1e-6) / L) / R, mistake: 'Used √(C/L)', why: 'Q = (1/R)√(L/C).', misconceptionId: 'q-uses-c' },
      ],
    });
  },
  verify: (q) => {
    const [L, C, R] = readNumbers(q.prompt);
    return agrees(q, resonance({ L: L!, C: C! * 1e-6, R: R! }).Q);
  },
};

export const bandwidth: Template<NumericQuestion> = {
  id: `${CHAPTER}.bandwidth`,
  chapterId: CHAPTER,
  conceptId: 'sharpness',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const L = rng.pick([0.05, 0.1, 0.2, 0.25, 0.4, 0.5, 1]);
    const C = rng.pick([1, 2, 5, 10, 25]);
    const R = rng.pick([2, 5, 10, 20, 40, 50]);
    const inHz = rng.bool();
    const dw = R / L;
    const exact = inHz ? dw / (2 * Math.PI) : dw;
    return numeric({
      prompt: `A series LCR circuit has L = ${n(L)} H, C = ${n(C)} µF and R = ${R} Ω. What is the bandwidth of its resonance, ${inHz ? 'in hertz' : 'as an angular frequency in rad/s'}, between the two half-power frequencies?`,
      conventions: [CALCULATOR_NOTE, precision(3)],
      hints: ['At the half-power frequencies |X_L − X_C| = R.', 'Δω = ω₂ − ω₁ = R/L, which does not depend on C.'],
      working: [
        { title: 'Formula', text: `$\\Delta\\omega = \\dfrac{R}{L}${inHz ? ', \\quad \\Delta f = \\dfrac{R}{2\\pi L}' : ''}$` },
        { title: 'Substitute', text: `$\\Delta\\omega = \\dfrac{${R}}{${n(L)}}${inHz ? ' \\div 2\\pi' : ''}$` },
        { title: 'Answer', text: `$${inHz ? '\\Delta f' : '\\Delta\\omega'} = ${show(exact, 3).tex}\\,\\text{${inHz ? 'Hz' : 'rad s}^{-1}'}}$` },
      ],
      explanation: 'Between ω₁ and ω₂ the power is at least half its value at resonance; the narrower this band, the more selective the circuit.',
      exact,
      sig: 3,
      unit: inHz ? 'Hz' : 'rad/s',
      unitChoices: ['Hz', 'rad/s'],
      errors: inHz
        ? [{ value: dw, mistake: 'Gave R/L as a bandwidth in hertz', why: 'R/L is in rad/s; divide by 2π for hertz.', misconceptionId: 'bandwidth-units' }]
        : [{ value: dw / (2 * Math.PI), mistake: 'Divided by 2π', why: 'R/L is already the angular bandwidth in rad/s.', misconceptionId: 'bandwidth-units' }],
    });
  },
  verify: (q) => {
    const [L, C, R] = readNumbers(q.prompt);
    const r = resonance({ L: L!, C: C! * 1e-6, R: R! });
    return agrees(q, q.unit === 'Hz' ? r.bandwidth : r.omegaBandwidth);
  },
};

export const lcCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.lc-current`,
  chapterId: CHAPTER,
  conceptId: 'lc-oscillations',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: JEE_ADV,
  version: 1,
  marks: 4,
  generate(rng) {
    const C = rng.pick([2, 5, 10, 20, 25, 50]);
    const Lmh = rng.pick([5, 10, 20, 40, 50, 80, 100]);
    const V0 = rng.pick([5, 10, 12, 20, 50]);
    const L = Lmh / 1000;
    const q0 = C * 1e-6 * V0;
    const w0 = 1 / Math.sqrt(L * C * 1e-6);
    const imax = q0 * w0;
    const half = rng.bool();
    const exact = half ? imax * Math.sqrt(3) / 2 : imax;
    return numeric({
      prompt: `A ${C} µF capacitor charged to ${V0} V is connected across an ideal ${Lmh} mH inductor at t = 0. What is the current in the circuit ${half ? 'at the instant when the charge on the capacitor has fallen to half its starting value' : 'at its largest'}?`,
      conventions: ['Ignore all resistance.', CALCULATOR_NOTE, precision(3)],
      hints: ['q = q₀ cos ω₀t, with q₀ = CV₀ and ω₀ = 1/√(LC).', half ? 'Energy is conserved: q²/2C + Li²/2 = q₀²/2C, so i = ω₀√(q₀² − q²).' : 'The current is greatest when the capacitor is empty: i_max = q₀ω₀.'],
      working: [
        { title: 'Charge and ω₀', text: `$q_0 = CV_0 = ${show(q0, 3).tex}\\,\\text{C}$, $\\quad \\omega_0 = \\dfrac{1}{\\sqrt{LC}} = ${show(w0, 3).tex}\\,\\text{rad s}^{-1}$` },
        { title: 'Formula', text: half ? '$i = \\omega_0\\sqrt{q_0^2 - (q_0/2)^2} = \\dfrac{\\sqrt{3}}{2}q_0\\omega_0$' : '$i_{\\max} = q_0\\omega_0 = V_0\\sqrt{C/L}$' },
        { title: 'Answer', text: `$i = ${show(exact, 3).tex}\\,\\text{A}$` },
      ],
      explanation: 'The LC circuit is the electrical twin of a mass on a spring: q is the displacement, i the velocity, L the mass and 1/C the spring constant.',
      exact,
      sig: 3,
      unit: 'A',
      unitChoices: ['A', 'C', 'V'],
      errors: [
        { value: q0, mistake: 'Gave the charge q₀ as the current', why: 'The current is the rate of flow of charge: i_max = q₀ω₀.', misconceptionId: 'lc-imax-is-q0' },
        { value: (half ? Math.sqrt(3) / 2 : 1) * (q0 / w0), mistake: 'Divided q₀ by ω₀', why: 'i = dq/dt brings a factor ω₀, not 1/ω₀.', misconceptionId: 'lc-imax-is-q0' },
        ...(half ? [{ value: imax / 2, mistake: 'Took the current as ω₀(q₀ − q)', why: 'Energy, not charge, is shared: i = ω₀√(q₀² − q²).', misconceptionId: 'lc-current-linear' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [C, V0, Lmh] = readNumbers(q.prompt.replace('t = 0', ''));
    const L = Lmh! / 1000;
    const Cf = C! * 1e-6;
    const w0 = resonance({ L, C: Cf, R: 0 }).omega0;
    const charge = (t: number) => Cf * V0! * Math.cos(w0 * t);
    // The current is −dq/dt; emfFromFlux returns −dΦ/dt, so it gives the current when handed q(t).
    const t = (/half/.test(q.prompt) ? Math.PI / 3 : Math.PI / 2) / w0;
    return agrees(q, Math.abs(emfFromFlux(charge, t, 1e-6 / w0)));
  },
};

export const entranceTemplates = [qualityFactor, bandwidth, lcCurrent] as Template[];
