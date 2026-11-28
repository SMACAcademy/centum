import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { acSeries, resonance } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, agrees, an, henryOverPi, mcq, microOverPi, n, numeric, precision, readNumbers, show } from './kit';

/**
 * Series resonance (concept `resonance`): ω₀ = 1/√(LC), Z = R and the large voltages across L and C, tuning, and
 * which side of resonance a circuit is on. L and C are chosen so that LC is a perfect square of a power of ten (or,
 * written over π, so that f₀ = 500/√(ab) Hz is round). `verify` finds resonance with em-sim resonance (the sign
 * change of the reactance, by bisection) and the circuit there with acSeries.
 */

/** Inductance (H), capacitance (µF) and ω₀ (rad/s) with ω₀ = 1/√(LC) a round number. */
const PAIRS: readonly (readonly [number, number, number])[] = [
  [1, 1, 1000],
  [0.1, 10, 1000],
  [0.25, 4, 1000],
  [0.2, 5, 1000],
  [0.5, 8, 500],
  [2, 2, 500],
  [0.4, 10, 500],
  [1, 4, 500],
  [0.1, 40, 500],
  [0.8, 5, 500],
  [1, 25, 200],
  [0.5, 50, 200],
  [0.25, 100, 200],
  [1, 16, 250],
  [0.4, 40, 250],
  [0.5, 0.5, 2000],
  [0.1, 2.5, 2000],
];

/** a and b with L = a/π H and C = b/π µF, so that f₀ = 500/√(ab) Hz. */
const OVER_PI: readonly (readonly [number, number])[] = [
  [1, 1],
  [1, 4],
  [2, 2],
  [0.5, 2],
  [1, 25],
  [0.5, 50],
  [0.4, 10],
  [0.1, 10],
  [0.25, 100],
  [2, 50],
  [4, 25],
];

/** L (H) and C (F) read from a prompt that prints "L = … H" and "C = … µF", either plainly or over π. */
function readLC(prompt: string): { L: number; C: number } {
  const lOver = /\\dfrac\{([\d.]+)\}\{\\pi\}\\,\\text\{H\}/.exec(prompt);
  const cOver = /\\dfrac\{([\d.]+)\}\{\\pi\}\\,\\mu\\text\{F\}/.exec(prompt);
  if (lOver && cOver) return { L: Number(lOver[1]) / Math.PI, C: (Number(cOver[1]) / Math.PI) * 1e-6 };
  return { L: Number(/L = ([\d.]+) H/.exec(prompt)![1]), C: Number(/C = ([\d.]+) µF/.exec(prompt)![1]) * 1e-6 };
}

export const resonantFrequency: Template<NumericQuestion> = {
  id: `${CHAPTER}.resonant-frequency`,
  chapterId: CHAPTER,
  conceptId: 'resonance',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const [L, C, w0] = rng.pick(PAIRS);
      return numeric({
        prompt: `A series LCR circuit has L = ${n(L)} H and C = ${n(C)} µF. At what angular frequency of the source is it in resonance?`,
        conventions: [precision(3)],
        hints: ['At resonance X_L = X_C, so ω₀L = 1/(ω₀C).', 'ω₀ = 1/√(LC).'],
        working: [
          { title: 'Formula', text: '$\\omega_0 = \\dfrac{1}{\\sqrt{LC}}$' },
          { title: 'Substitute', text: `$\\omega_0 = \\dfrac{1}{\\sqrt{${n(L)}\\times${n(C)}\\times10^{-6}}} = \\dfrac{1}{\\sqrt{${show(L * C * 1e-6, 2).tex}}}$` },
          { title: 'Answer', text: `$\\omega_0 = ${show(w0, 3).tex}\\,\\text{rad s}^{-1}$` },
        ],
        explanation: 'The resistance does not affect where resonance happens; it decides how large the current is there.',
        exact: w0,
        sig: 3,
        unit: 'rad/s',
        unitChoices: ['rad/s', 'Hz', 's'],
        errors: [
          { value: w0 / (2 * Math.PI), mistake: 'Divided by 2π', why: 'ω₀ = 1/√(LC) is already the angular frequency; f₀ = ω₀/2π is the frequency in hertz.', misconceptionId: 'f0-is-omega0' },
          { value: 1 / (L * C * 1e-6), mistake: 'Left out the square root', why: 'ω₀² = 1/(LC), so ω₀ = 1/√(LC).', misconceptionId: 'f0-no-root' },
        ],
      });
    }
    const [a, b] = rng.pick(OVER_PI);
    const f0 = 500 / Math.sqrt(a * b);
    return numeric({
      prompt: `A series LCR circuit has an inductor of $${henryOverPi(a)}$ and a capacitor of $${microOverPi(b)}$. At what frequency, in hertz, is it in resonance?`,
      conventions: [precision(3)],
      hints: ['f₀ = 1/(2π√(LC)).', 'The π in L and C comes out of the square root and cancels.'],
      working: [
        { title: 'Formula', text: '$f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}$' },
        { title: 'Substitute', text: `$\\sqrt{LC} = \\sqrt{\\dfrac{${n(a)}\\times${n(b)}\\times10^{-6}}{\\pi^2}} = \\dfrac{${n(Math.sqrt(a * b))}\\times10^{-3}}{\\pi}$, so $f_0 = \\dfrac{1}{2\\times${n(Math.sqrt(a * b))}\\times10^{-3}}$` },
        { title: 'Answer', text: `$f_0 = ${show(f0, 3).tex}\\,\\text{Hz}$` },
      ],
      explanation: 'At f₀ the reactances are equal and cancel, so only R is left to limit the current.',
      exact: f0,
      sig: 3,
      unit: 'Hz',
      unitChoices: ['Hz', 'rad/s', 's'],
      errors: [
        { value: 2 * Math.PI * f0, mistake: 'Gave ω₀ instead of f₀', why: '1/√(LC) is the angular frequency; divide by 2π for hertz.', misconceptionId: 'f0-is-omega0' },
        { value: 1 / (2 * Math.PI * ((a * b * 1e-6) / (Math.PI * Math.PI))), mistake: 'Left out the square root', why: 'f₀ = 1/(2π√(LC)).', misconceptionId: 'f0-no-root' },
      ],
    });
  },
  verify: (q) => {
    const r = resonance({ ...readLC(q.prompt), R: 1 });
    return agrees(q, q.unit === 'Hz' ? r.f0 : r.omega0);
  },
};

type Asked = 'inductor' | 'capacitor' | 'current' | 'power';

export const resonanceVoltage: Template<NumericQuestion> = {
  id: `${CHAPTER}.resonance-voltage`,
  chapterId: CHAPTER,
  conceptId: 'resonance',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const [L, C, w0] = rng.pick(PAIRS);
    const R = rng.pick([10, 20, 25, 40, 50, 100]);
    const V = rng.pick([10, 20, 50, 100, 200, 220]);
    const asked = rng.pick<Asked>(['inductor', 'inductor', 'capacitor', 'current', 'power']);
    const I = V / R;
    const XL = w0 * L;
    const VL = I * XL;
    if (VL > 20000 || XL < 2 * R) return null;
    const exact = asked === 'current' ? I : asked === 'power' ? V * I : VL;
    const unit = asked === 'current' ? 'A' : asked === 'power' ? 'W' : 'V';
    const what = asked === 'current' ? 'the rms current' : asked === 'power' ? 'the average power taken from the source' : `the rms voltage across the ${asked}`;
    const sym = asked === 'inductor' ? 'V_L' : asked === 'capacitor' ? 'V_C' : asked === 'current' ? 'I' : 'P';
    return numeric({
      prompt: `A series circuit of L = ${n(L)} H, C = ${n(C)} µF and R = ${R} Ω is driven by a variable-frequency source of ${V} V (rms). The frequency is set so that the circuit is in resonance. What is ${what}?`,
      conventions: [precision(3)],
      hints: ['At resonance Z = R, so I = V/R.', ...(asked === 'inductor' || asked === 'capacitor' ? ['Find ω₀ = 1/√(LC), then X_L = ω₀L (which equals X_C).'] : asked === 'power' ? ['The power factor is 1 at resonance: P = VI = V²/R.'] : [])],
      working: [
        { title: 'Resonance', text: `$\\omega_0 = \\dfrac{1}{\\sqrt{LC}} = ${w0}\\,\\text{rad s}^{-1}$, $Z = R = ${R}\\,\\Omega$` },
        { title: 'Current', text: `$I = \\dfrac{V}{R} = \\dfrac{${V}}{${R}} = ${n(I, 3)}\\,\\text{A}$` },
        ...(asked === 'inductor' || asked === 'capacitor'
          ? [{ title: 'Voltage', text: `$X_L = X_C = \\omega_0 L = ${n(XL)}\\,\\Omega$, $${sym} = I X = ${n(I, 3)}\\times${n(XL)}$` }]
          : asked === 'power'
            ? [{ title: 'Power', text: `$P = VI\\cos\\varphi = ${V}\\times${n(I, 3)}\\times1$` }]
            : []),
        { title: 'Answer', text: `$${sym} = ${show(exact, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'At resonance V_L and V_C are equal and opposite, so they cancel in the sum, but each can be many times the supply voltage.',
      exact,
      sig: 3,
      unit,
      errors:
        asked === 'inductor' || asked === 'capacitor'
          ? [
              { value: V, mistake: 'Took the voltage across the element as the supply voltage', why: 'At resonance V_L = V_C = IX can be far larger than V.', misconceptionId: 'vl-at-most-supply' },
              { value: V * XL / Math.hypot(R, XL), mistake: 'Kept X_L in the impedance', why: 'At resonance X_L − X_C = 0, so Z = R.', misconceptionId: 'resonance-x-kept' },
            ]
          : asked === 'current'
            ? [{ value: V / Math.hypot(R, XL), mistake: 'Kept X_L in the impedance', why: 'At resonance X_L and X_C cancel: Z = R.', misconceptionId: 'resonance-x-kept' }]
            : [{ value: (V * V * R) / (R * R + XL * XL), mistake: 'Kept X_L in the impedance', why: 'At resonance Z = R and cos φ = 1.', misconceptionId: 'resonance-x-kept' }],
    });
  },
  verify: (q) => {
    const { L, C } = readLC(q.prompt);
    const [, , R, V] = readNumbers(q.prompt);
    const r = resonance({ L, C, R: R! });
    const s = acSeries({ R: R!, L, C, Vrms: V!, f: r.f0 });
    const x = /current/.test(q.prompt) ? s.Irms : /power/.test(q.prompt) ? s.power : /inductor/.test(q.prompt) ? s.VL : s.VC;
    return agrees(q, x);
  },
};

export const tuning: Template<NumericQuestion> = {
  id: `${CHAPTER}.tuning`,
  chapterId: CHAPTER,
  conceptId: 'resonance',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const [L, C, w0] = rng.pick(PAIRS);
    const findC = rng.bool();
    const who = rng.pick(NAMES);
    if (findC) {
      return numeric({
        prompt: `${who} wants a series LCR circuit with ${an(L)} ${n(L)} H inductor to resonate at an angular frequency of ${w0} rad/s. What capacitance, in microfarad, is needed?`,
        conventions: [precision(3)],
        hints: ['At resonance ω₀² = 1/(LC).', 'C = 1/(ω₀²L).'],
        working: [
          { title: 'Formula', text: '$C = \\dfrac{1}{\\omega_0^2 L}$' },
          { title: 'Substitute', text: `$C = \\dfrac{1}{${w0}^2\\times${n(L)}}\\,\\text{F}$` },
          { title: 'Answer', text: `$C = ${show(C, 3).tex}\\,\\mu\\text{F}$` },
        ],
        explanation: 'A radio is tuned this way: the capacitor is changed until the circuit’s resonant frequency matches the station’s.',
        exact: C,
        sig: 3,
        unit: 'µF',
        unitChoices: ['µF', 'H', 'Ω'],
        errors: [{ value: 1e6 / (w0 * L), mistake: 'Used ω₀ instead of ω₀²', why: 'X_L = X_C gives ω₀L = 1/(ω₀C), so C = 1/(ω₀²L).', misconceptionId: 'tuning-no-square' }],
      });
    }
    return numeric({
      prompt: `${who} has ${an(C)} ${n(C)} µF capacitor and wants a series LCR circuit to resonate at an angular frequency of ${w0} rad/s. What inductance, in henry, is needed?`,
      conventions: [precision(3)],
      hints: ['At resonance ω₀² = 1/(LC).', 'L = 1/(ω₀²C).'],
      working: [
        { title: 'Formula', text: '$L = \\dfrac{1}{\\omega_0^2 C}$' },
        { title: 'Substitute', text: `$L = \\dfrac{1}{${w0}^2\\times${n(C)}\\times10^{-6}}$` },
        { title: 'Answer', text: `$L = ${show(L, 3).tex}\\,\\text{H}$` },
      ],
      explanation: 'The larger the capacitance, the smaller the inductance needed for the same resonant frequency.',
      exact: L,
      sig: 3,
      unit: 'H',
      unitChoices: ['H', 'µF', 'Ω'],
      errors: [
        { value: 1 / (w0 * C * 1e-6), mistake: 'Used ω₀ instead of ω₀²', why: 'L = 1/(ω₀²C).', misconceptionId: 'tuning-no-square' },
        { value: 1 / (w0 * w0 * C), mistake: 'Left C in microfarad', why: 'Use C in farad: 1 µF = 10⁻⁶ F.', misconceptionId: 'tuning-microfarad' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (q.unit === 'µF') {
      const [L, w0] = nums;
      return agrees(q, q.exact!) && Math.abs(resonance({ L: L!, C: q.exact! * 1e-6, R: 1 }).omega0 - w0!) <= 1e-6 * w0!;
    }
    const [C, w0] = nums;
    return agrees(q, q.exact!) && Math.abs(resonance({ L: q.exact!, C: C! * 1e-6, R: 1 }).omega0 - w0!) <= 1e-6 * w0!;
  },
};

export const resonanceSide: Template<McqQuestion> = {
  id: `${CHAPTER}.resonance-side`,
  chapterId: CHAPTER,
  conceptId: 'resonance',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const [L, C, w0] = rng.pick(PAIRS);
    const k = rng.pick([0.5, 1, 2]);
    const w = w0 * k;
    const R = rng.pick([10, 20, 50]);
    const XL = w * L;
    const XC = 1e6 / (w * C);
    const inductive = 'It is inductive: the current lags the voltage';
    const capacitive = 'It is capacitive: the current leads the voltage';
    const resistive = 'It is resistive: the current is in phase with the voltage';
    const unlimited = 'Its impedance is zero: the current is limited only by the source';
    const correct = k > 1 ? inductive : k < 1 ? capacitive : resistive;
    const errors =
      k > 1
        ? [
            { value: capacitive, mistake: 'Thought the circuit is capacitive above resonance', why: 'Above ω₀, X_L = ωL has grown and X_C = 1/ωC has shrunk: X_L wins.', misconceptionId: 'above-resonance-capacitive', key: true as const },
            { value: resistive, mistake: 'Took the circuit to be in resonance', why: 'Resonance needs X_L = X_C, which happens only at ω₀ = 1/√(LC).', misconceptionId: 'any-lc-resonant' },
            { value: unlimited, mistake: 'Took the impedance as zero', why: 'Even at resonance Z = R, never zero.', misconceptionId: 'resonance-z-zero' },
          ]
        : k < 1
          ? [
              { value: inductive, mistake: 'Thought the circuit is inductive below resonance', why: 'Below ω₀, X_C = 1/ωC is the larger reactance: the circuit is capacitive.', misconceptionId: 'below-resonance-inductive', key: true as const },
              { value: resistive, mistake: 'Took the circuit to be in resonance', why: 'Resonance needs X_L = X_C, which happens only at ω₀ = 1/√(LC).', misconceptionId: 'any-lc-resonant' },
              { value: unlimited, mistake: 'Took the impedance as zero', why: 'Even at resonance Z = R, never zero.', misconceptionId: 'resonance-z-zero' },
            ]
          : [
              { value: unlimited, mistake: 'Took the impedance at resonance as zero', why: 'The reactances cancel, leaving Z = R.', misconceptionId: 'resonance-z-zero', key: true as const },
              { value: inductive, mistake: 'Thought the current is out of step at resonance', why: 'X_L = X_C, so V_L and V_C cancel and the supply voltage is across R, in step with the current.', misconceptionId: 'resonance-phase-shift' },
              { value: capacitive, mistake: 'Thought the current is out of step at resonance', why: 'X_L = X_C, so the net reactance is zero and φ = 0.', misconceptionId: 'resonance-phase-shift' },
            ];
    return mcq(rng, {
      prompt: `A series circuit has L = ${n(L)} H, C = ${n(C)} µF and R = ${R} Ω. It is driven by an AC source of angular frequency ${w} rad/s. Which describes the circuit?`,
      hints: ['Work out X_L = ωL and X_C = 1/(ωC) at this ω.', 'Whichever reactance is larger decides the phase.'],
      working: [
        { title: 'Reactances', text: `$X_L = ${w}\\times${n(L)} = ${n(XL)}\\,\\Omega$, $\\quad X_C = \\dfrac{1}{${w}\\times${n(C)}\\times10^{-6}} = ${n(XC)}\\,\\Omega$` },
        { title: 'Compare', text: k > 1 ? '$X_L > X_C$: inductive.' : k < 1 ? '$X_C > X_L$: capacitive.' : '$X_L = X_C$: resonance, Z = R.' },
        { title: 'Answer', text: correct },
      ],
      explanation: `Here ω₀ = 1/√(LC) = ${w0} rad/s. Above ω₀ a series LCR circuit is inductive, below it capacitive, and at ω₀ purely resistive.`,
      correct,
      errors,
    });
  },
  verify: (q) => {
    const [L, C, R, w] = readNumbers(q.prompt);
    const phase = acSeries({ R: R!, L: L!, C: C! * 1e-6, Vrms: 1, f: w! / (2 * Math.PI) }).phase;
    const text = q.options.find((o) => o.id === q.answer)!.text;
    if (Math.abs(phase) < 1e-9) return text.startsWith('It is resistive');
    return phase > 0 ? text.startsWith('It is inductive') : text.startsWith('It is capacitive');
  },
};

export const resonanceTemplates = [resonantFrequency, resonanceVoltage, tuning, resonanceSide] as Template[];
