import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { acSeries } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { roundSig } from '@centum/units';
import { CBSE, CHAPTER, NAMES, TRIPLES, agrees, an, circuit, figureClashes, henryOverPi, mcq, microOverPi, n, numeric, precision, readNumbers, show } from './kit';

/**
 * The series LCR circuit by phasors (concept `lcr-series`, CBSE "phasors only"): impedance, current, phase and the
 * voltages across the elements. Resistances and net reactances are Pythagorean pairs, so every impedance works out
 * by hand. `verify` builds the circuit from the printed values (reactances turned back into L and C at 50 Hz) and
 * solves it with em-sim acSeries.
 */

const W50 = 2 * Math.PI * 50;
/** The series circuit at 50 Hz with these reactances (an absent capacitor is XC = 0). */
const at50 = (R: number, XL: number, XC: number, Vrms = 1) => acSeries({ R, ...(XL > 0 ? { L: XL / W50 } : {}), ...(XC > 0 ? { C: 1 / (W50 * XC) } : {}), Vrms, f: 50 });

/** A resistance R, a net reactance X and the impedance Z from a scaled Pythagorean pair, with reactances that fit. */
function pick(rng: Parameters<Template['generate']>[0], scales: number[], capacitive: number[]) {
  const [a, b, c] = rng.pick(TRIPLES);
  const s = rng.pick(scales);
  const R = a * s;
  const X = b * s;
  const Z = c * s;
  const XC = rng.pick(capacitive);
  const inductive = rng.bool() || XC <= X;
  const XL = inductive ? XC + X : XC - X;
  return { R, X, Z, XL, XC, inductive };
}

export const lcrImpedance: Template<NumericQuestion> = {
  id: `${CHAPTER}.lcr-impedance`,
  chapterId: CHAPTER,
  conceptId: 'lcr-series',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const { R, Z, XL, XC } = pick(rng, [1, 2, 4, 5, 10], [20, 40, 50, 60, 80, 100, 150]);
    if (Z > 1000 || XL <= 0) return null;
    return numeric({
      prompt: `A resistor, an inductor and a capacitor are joined in series across an AC source. The resistance is ${R} Ω, the inductive reactance ${XL} Ω and the capacitive reactance ${XC} Ω. What is the impedance of the circuit?`,
      conventions: [precision(3)],
      hints: ['V_L and V_C are opposite in phase, so the reactances subtract.', 'Z = √(R² + (X_L − X_C)²).'],
      working: [
        { title: 'Net reactance', text: `$X_L - X_C = ${XL} - ${XC} = ${XL - XC}\\,\\Omega$` },
        { title: 'Formula', text: `$Z = \\sqrt{R^2 + (X_L - X_C)^2} = \\sqrt{${R}^2 + ${Math.abs(XL - XC)}^2}$` },
        { title: 'Answer', text: `$Z = ${show(Z, 3).tex}\\,\\Omega$` },
      ],
      explanation: 'In the impedance triangle R is along the current and X_L − X_C at right angles to it; Z is the hypotenuse.',
      exact: Z,
      sig: 3,
      unit: 'Ω',
      unitChoices: ['Ω', 'A', 'V'],
      errors: [
        { value: R + Math.abs(XL - XC), mistake: 'Added R and X_L − X_C as plain numbers', why: 'R and X are at right angles in the phasor diagram: use Pythagoras.', misconceptionId: 'z-arithmetic-sum' },
        { value: Math.hypot(R, XL + XC), mistake: 'Added X_L and X_C', why: 'V_L leads the current by π/2 and V_C lags it by π/2: they cancel in part.', misconceptionId: 'z-reactances-add' },
        { value: Math.sqrt(R * R + XL * XL + XC * XC), mistake: 'Squared each reactance separately', why: 'The net reactance X_L − X_C is squared, not X_L and X_C one by one.', misconceptionId: 'z-all-squared' },
      ],
    });
  },
  verify: (q) => {
    const [R, XL, XC] = readNumbers(q.prompt);
    return agrees(q, at50(R!, XL!, XC!).Z);
  },
};

export const lcrCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.lcr-current`,
  chapterId: CHAPTER,
  conceptId: 'lcr-series',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const { R, Z, XL, XC } = pick(rng, [2, 4, 5, 10, 20], [50, 100, 200, 250, 400, 500]);
    if (XL <= 0 || XL > 1000 || XL % 1 !== 0) return null;
    const k = XL / 100;
    const m = 1e4 / XC;
    const V = rng.pick([100, 110, 200, 220, 230, 240, 250]);
    const I = V / Z;
    const figure = circuit('lcr-series', { V: `${V} V`, R: `${R} Ω`, L: `${n(k)}/π H`, C: `${n(m)}/π µF` }, `A ${V} V rms, 50 Hz source in series with a ${R} ohm resistor, an inductor of ${n(k)}/π henry and a capacitor of ${n(m)}/π microfarad.`);
    if (figureClashes(figure, I) || I < 0.05) return null;
    return numeric({
      prompt: `${an(R) === 'an' ? 'An' : 'A'} ${R} Ω resistor, an inductor of $${henryOverPi(k)}$ and a capacitor of $${microOverPi(m)}$ are joined in series across a ${V} V, 50 Hz supply, as shown. What is the rms current in the circuit?`,
      figure,
      conventions: ['The supply voltage is an rms value.', precision(3)],
      hints: ['Find X_L = 2πfL and X_C = 1/(2πfC) first: the π cancels.', 'Z = √(R² + (X_L − X_C)²), then I = V/Z.'],
      working: [
        { title: 'Reactances', text: `$X_L = 2\\pi\\times50\\times\\dfrac{${n(k)}}{\\pi} = ${XL}\\,\\Omega$, $\\quad X_C = \\dfrac{1}{2\\pi\\times50\\times\\dfrac{${n(m)}}{\\pi}\\times10^{-6}} = ${XC}\\,\\Omega$` },
        { title: 'Impedance', text: `$Z = \\sqrt{${R}^2 + (${XL} - ${XC})^2} = ${Z}\\,\\Omega$` },
        { title: 'Current', text: `$I = \\dfrac{V}{Z} = \\dfrac{${V}}{${Z}}$` },
        { title: 'Answer', text: `$I = ${show(I, 3).tex}\\,\\text{A}$` },
      ],
      explanation: 'The rms voltage over the impedance gives the rms current; the reactances partly cancel because V_L and V_C are opposite in phase.',
      exact: I,
      sig: 3,
      unit: 'A',
      unitChoices: ['A', 'V', 'Ω'],
      errors: [
        { value: V / R, mistake: 'Divided by R alone', why: 'The reactances also limit the current: I = V/Z.', misconceptionId: 'ohm-uses-r' },
        { value: V / Math.hypot(R, XL + XC), mistake: 'Added the two reactances', why: 'V_L and V_C point opposite ways in the phasor diagram: use X_L − X_C.', misconceptionId: 'z-reactances-add' },
        { value: V / (R + Math.abs(XL - XC)), mistake: 'Added R and X_L − X_C as plain numbers', why: 'R and the net reactance are at right angles: Z is their Pythagorean sum.', misconceptionId: 'z-arithmetic-sum' },
        { value: I * Math.SQRT2, mistake: 'Gave the peak current', why: 'An rms voltage over Z gives the rms current.', misconceptionId: 'rms-peak-mixed-lcr' },
      ],
    });
  },
  verify: (q) => {
    const [R] = readNumbers(q.prompt);
    const k = Number(/\\dfrac\{([\d.]+)\}\{\\pi\}\\,\\text\{H\}/.exec(q.prompt)![1]);
    const m = Number(/\\dfrac\{([\d.]+)\}\{\\pi\}\\,\\mu\\text\{F\}/.exec(q.prompt)![1]);
    const V = Number(/across a (\d+) V, 50 Hz/.exec(q.prompt)![1]);
    return agrees(q, acSeries({ R: R!, L: k / Math.PI, C: (m / Math.PI) * 1e-6, Vrms: V, f: 50 }).Irms);
  },
};

export const lcrPhase: Template<McqQuestion> = {
  id: `${CHAPTER}.lcr-phase`,
  chapterId: CHAPTER,
  conceptId: 'lcr-series',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const [a, b] = rng.pick([
      [3, 4],
      [4, 3],
    ] as const);
    const s = rng.pick([5, 10, 20, 25]);
    const R = a * s;
    const X = b * s;
    const XC = rng.pick([40, 60, 100, 150, 200]);
    const inductive = rng.bool() || XC <= X;
    const XL = inductive ? XC + X : XC - X;
    const phi = b > a ? 53 : 37;
    const other = 90 - phi;
    const say = (way: 'lags' | 'leads', deg: number) => `The current ${way} the voltage by ${deg}°`;
    const correct = say(inductive ? 'lags' : 'leads', phi);
    return mcq(rng, {
      prompt: `In a series LCR circuit, R = ${R} Ω, X_L = ${XL} Ω and X_C = ${XC} Ω. How is the current related in phase to the source voltage?`,
      conventions: ['Take tan 37° = 3/4 and tan 53° = 4/3.'],
      hints: ['tan φ = (X_L − X_C)/R.', 'If X_L > X_C the circuit is inductive and the current lags.'],
      working: [
        { title: 'Phase', text: `$\\tan\\varphi = \\dfrac{X_L - X_C}{R} = \\dfrac{${XL - XC}}{${R}} = ${inductive ? '' : '-'}\\dfrac{${b}}{${a}}$` },
        { title: 'Which way', text: inductive ? 'X_L > X_C: inductive, so the current lags.' : 'X_C > X_L: capacitive, so the current leads.' },
        { title: 'Answer', text: correct },
      ],
      explanation: 'The voltage phasor V is the sum of V_R (along I) and V_L − V_C (at right angles); the angle between V and I is φ.',
      correct,
      errors: [
        { value: say(inductive ? 'leads' : 'lags', phi), mistake: 'Got the direction backwards', why: inductive ? 'With X_L > X_C, V_L wins and the voltage is ahead of the current.' : 'With X_C > X_L, V_C wins and the current is ahead of the voltage.', misconceptionId: 'inductive-current-leads', key: true },
        { value: say(inductive ? 'lags' : 'leads', other), mistake: 'Used tan φ = R/(X_L − X_C)', why: 'The tangent is the side opposite φ (the net reactance) over the side along I (R).', misconceptionId: 'phase-tan-inverted' },
        { value: 'The current is in phase with the voltage', mistake: 'Ignored the reactances', why: 'Only at resonance, when X_L = X_C, is the current in phase.', misconceptionId: 'ohm-uses-r' },
      ],
    });
  },
  verify: (q) => {
    const [R, XL, XC] = readNumbers(q.prompt);
    const phase = at50(R!, XL!, XC!).phase;
    const deg = Math.round((Math.abs(phase) * 180) / Math.PI);
    const want = `The current ${phase > 0 ? 'lags' : 'leads'} the voltage by ${deg}°`;
    return q.options.find((o) => o.id === q.answer)?.text === want;
  },
};

type Across = 'resistor' | 'inductor' | 'capacitor';

export const elementVoltages: Template<NumericQuestion> = {
  id: `${CHAPTER}.element-voltages`,
  chapterId: CHAPTER,
  conceptId: 'lcr-series',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const { R, Z, XL, XC } = pick(rng, [2, 4, 5, 10], [30, 40, 50, 60, 80, 100, 120]);
    if (XL <= 0) return null;
    const currents = [0.5, 1, 2, 2.5, 4, 5].filter((i) => Z * i <= 500 && Z * i >= 20 && (Z * i) % 1 === 0);
    if (currents.length === 0) return null;
    const I = rng.pick(currents);
    const V = Z * I;
    const across = rng.pick<Across>(['inductor', 'capacitor', 'resistor']);
    const X = across === 'inductor' ? XL : across === 'capacitor' ? XC : R;
    const Vx = I * X;
    const sym = across === 'inductor' ? 'V_L' : across === 'capacitor' ? 'V_C' : 'V_R';
    const total = I * (R + XL + XC);
    return numeric({
      prompt: `A series LCR circuit has R = ${R} Ω, X_L = ${XL} Ω and X_C = ${XC} Ω. It is connected to an AC supply of ${V} V. What is the rms voltage across the ${across}?`,
      conventions: ['The supply voltage is an rms value.', precision(3)],
      hints: ['First find Z and the rms current I = V/Z.', `The voltage across the ${across} is I times its own ${across === 'resistor' ? 'resistance' : 'reactance'}.`],
      working: [
        { title: 'Impedance', text: `$Z = \\sqrt{${R}^2 + (${XL} - ${XC})^2} = ${Z}\\,\\Omega$` },
        { title: 'Current', text: `$I = \\dfrac{V}{Z} = \\dfrac{${V}}{${Z}} = ${n(I)}\\,\\text{A}$` },
        { title: 'Voltage', text: `$${sym} = I\\times${X} = ${n(I)}\\times${X}$` },
        { title: 'Answer', text: `$${sym} = ${show(Vx, 3).tex}\\,\\text{V}$` },
      ],
      explanation: `The rms voltages across R, L and C add up to ${n(total)} V, more than the ${V} V supply: they are out of phase and add as phasors, V² = V_R² + (V_L − V_C)².`,
      exact: Vx,
      sig: 3,
      unit: 'V',
      unitChoices: ['V', 'A', 'Ω'],
      errors: [
        { value: (V * X) / (R + XL + XC), mistake: 'Shared the supply voltage in proportion to the ohms', why: 'The element voltages are out of phase; they do not add up to the supply.', misconceptionId: 'voltages-add-arithmetic' },
        { value: (V / R) * X, mistake: 'Took the current as V/R', why: 'The current is V/Z, with the reactances included.', misconceptionId: 'ohm-uses-r' },
        { value: I * Math.SQRT2 * X, mistake: 'Used the peak current', why: 'An rms supply gives rms currents and voltages throughout.', misconceptionId: 'rms-peak-mixed-lcr' },
      ],
    });
  },
  verify: (q) => {
    const [R, XL, XC, V] = readNumbers(q.prompt);
    const s = at50(R!, XL!, XC!, V!);
    return agrees(q, /across the inductor/.test(q.prompt) ? s.VL : /across the capacitor/.test(q.prompt) ? s.VC : s.VR);
  },
};

export const voltmeterSupply: Template<NumericQuestion> = {
  id: `${CHAPTER}.voltmeter-supply`,
  chapterId: CHAPTER,
  conceptId: 'lcr-series',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [a, b, c] = rng.pick(TRIPLES);
    const s = rng.pick([2, 4, 5, 10]);
    const VR = a * s;
    const net = b * s;
    const V = c * s;
    const who = rng.pick(NAMES);
    if (rng.bool(0.35)) {
      // A resistor and a coil only.
      return numeric({
        prompt: `${who} joins a resistor and a pure inductor in series to an AC source. AC voltmeters across the resistor and the inductor read ${VR} V and ${net} V. What does a voltmeter across the source read?`,
        conventions: ['AC voltmeters read rms values.', precision(3)],
        hints: ['V_R is along the current and V_L is π/2 ahead of it.', 'V = √(V_R² + V_L²).'],
        working: [
          { title: 'Phasors', text: '$V_R$ and $V_L$ are at right angles' },
          { title: 'Formula', text: `$V = \\sqrt{V_R^2 + V_L^2} = \\sqrt{${VR}^2 + ${net}^2}$` },
          { title: 'Answer', text: `$V = ${show(V, 3).tex}\\,\\text{V}$` },
        ],
        explanation: 'The two readings are rms values of voltages a quarter cycle apart, so they add as perpendicular phasors.',
        exact: V,
        sig: 3,
        unit: 'V',
        unitChoices: ['V', 'A', 'Ω'],
        errors: [{ value: VR + net, mistake: 'Added the readings', why: 'The voltages are out of phase by π/2: add them as phasors.', misconceptionId: 'voltages-add-arithmetic' }],
      });
    }
    const VC = rng.pick([20, 40, 60, 80, 100, 150]);
    const inductive = rng.bool() || VC <= net;
    const VL = inductive ? VC + net : VC - net;
    if (VL <= 0) return null;
    return numeric({
      prompt: `${who} sets up a series LCR circuit on an AC source. AC voltmeters across the resistor, the inductor and the capacitor read ${VR} V, ${VL} V and ${VC} V. What does a voltmeter across the source read?`,
      conventions: ['AC voltmeters read rms values.', precision(3)],
      hints: ['V_L and V_C are opposite in phase; V_R is at right angles to both.', 'V = √(V_R² + (V_L − V_C)²).'],
      working: [
        { title: 'Phasors', text: `$V_L - V_C = ${VL} - ${VC} = ${VL - VC}\\,\\text{V}$, at right angles to $V_R$` },
        { title: 'Formula', text: `$V = \\sqrt{V_R^2 + (V_L - V_C)^2} = \\sqrt{${VR}^2 + ${net}^2}$` },
        { title: 'Answer', text: `$V = ${show(V, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The three readings are rms values of out-of-phase voltages; only their phasor sum equals the supply.',
      exact: V,
      sig: 3,
      unit: 'V',
      unitChoices: ['V', 'A', 'Ω'],
      errors: [
        { value: VR + VL + VC, mistake: 'Added all three readings', why: 'The voltages are out of phase: add them as phasors.', misconceptionId: 'voltages-add-arithmetic' },
        { value: VR + Math.abs(VL - VC), mistake: 'Added V_R and V_L − V_C as numbers', why: 'V_R is at right angles to V_L − V_C: use Pythagoras.', misconceptionId: 'z-arithmetic-sum' },
        { value: Math.sqrt(VR * VR + VL * VL + VC * VC), mistake: 'Squared each reading separately', why: 'V_L and V_C are opposite; square their difference.', misconceptionId: 'z-all-squared' },
      ],
    });
  },
  verify: (q) => {
    // With a current of 1 A, each element's ohms equal its voltmeter reading: the supply then reads |Z| × 1 A.
    const [VR, VL, VC = 0] = readNumbers(q.prompt);
    const one = at50(VR!, VL!, VC);
    const back = at50(VR!, VL!, VC, q.exact!);
    return agrees(q, one.Z) && Math.abs(back.VR - VR!) <= 1e-6 * VR! && roundSig(back.Irms, 6) === 1;
  },
};

export const lcrTemplates = [lcrImpedance, lcrCurrent, lcrPhase, elementVoltages, voltmeterSupply] as Template[];

