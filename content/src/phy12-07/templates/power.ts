import type { NumericQuestion } from '@centum/content-schema';
import { acSeries } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, TRIPLES, agrees, n, numeric, precision, readNumbers, show } from './kit';

/**
 * Power in AC circuits (concepts `ac-power` and `wattless`): P = V I cos φ with cos φ = R/Z, and the wattless
 * component I sin φ. Resistances and reactances are Pythagorean pairs, so cos φ is a simple fraction. `verify`
 * solves the circuit with em-sim acSeries, whose average power is measured by sampling v·i over a period.
 */

const W50 = 2 * Math.PI * 50;
/** The series circuit at 50 Hz with these reactances (an absent element has reactance 0). */
const at50 = (R: number, XL: number, XC: number, Vrms = 1) => acSeries({ R, ...(XL > 0 ? { L: XL / W50 } : {}), ...(XC > 0 ? { C: 1 / (W50 * XC) } : {}), Vrms, f: 50 });

/** A circuit from a scaled Pythagorean pair: R, a net reactance X = X_L − X_C (either sign) and Z. */
function circuitFrom(rng: Parameters<Template['generate']>[0], scales: number[]) {
  const [a, b, c] = rng.pick(TRIPLES);
  const s = rng.pick(scales);
  const XC = rng.pick([20, 40, 50, 60, 100]);
  const inductive = rng.bool() || XC <= b * s;
  return { a, b, c, R: a * s, X: b * s, Z: c * s, XL: inductive ? XC + b * s : XC - b * s, XC };
}

export const powerFactor: Template<NumericQuestion> = {
  id: `${CHAPTER}.power-factor`,
  chapterId: CHAPTER,
  conceptId: 'ac-power',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const { a, c, R, Z, XL, XC } = circuitFrom(rng, [2, 4, 5, 10]);
    const pf = a / c;
    return numeric({
      prompt: `A series LCR circuit has R = ${R} Ω, X_L = ${XL} Ω and X_C = ${XC} Ω. What is its power factor?`,
      conventions: [precision(3)],
      hints: ['cos φ = R/Z.', 'Z = √(R² + (X_L − X_C)²).'],
      working: [
        { title: 'Impedance', text: `$Z = \\sqrt{${R}^2 + (${XL} - ${XC})^2} = ${Z}\\,\\Omega$` },
        { title: 'Formula', text: `$\\cos\\varphi = \\dfrac{R}{Z} = \\dfrac{${R}}{${Z}}$` },
        { title: 'Answer', text: `$\\cos\\varphi = ${show(pf, 3).tex}$` },
      ],
      explanation: 'The power factor is the side along the current (R) over the hypotenuse (Z) of the impedance triangle.',
      exact: pf,
      sig: 3,
      unit: '1',
      errors: [
        { value: Z / R, mistake: 'Took Z/R', why: 'A power factor is never more than 1: cos φ = R/Z.', misconceptionId: 'power-factor-inverted' },
        { value: Math.abs(XL - XC) / Z, mistake: 'Took X/Z', why: 'That is sin φ; the power factor is cos φ = R/Z.', misconceptionId: 'power-factor-uses-x' },
      ],
    });
  },
  verify: (q) => {
    const [R, XL, XC] = readNumbers(q.prompt);
    return agrees(q, at50(R!, XL!, XC!).powerFactor);
  },
};

export const averagePower: Template<NumericQuestion> = {
  id: `${CHAPTER}.average-power`,
  chapterId: CHAPTER,
  conceptId: 'ac-power',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const { R, Z, XL, XC } = circuitFrom(rng, [2, 4, 5, 10]);
    const currents = [0.5, 1, 2, 2.5, 4, 5].filter((i) => Z * i <= 400 && Z * i >= 20 && (Z * i) % 1 === 0);
    if (currents.length === 0) return null;
    const I = rng.pick(currents);
    const V = Z * I;
    const P = I * I * R;
    return numeric({
      prompt: `A series LCR circuit with R = ${R} Ω, X_L = ${XL} Ω and X_C = ${XC} Ω is connected to a ${V} V AC supply. What average power does it take from the supply?`,
      conventions: ['The supply voltage is an rms value.', precision(3)],
      hints: ['Find Z, then I = V/Z.', 'P = V I cos φ, which equals I²R.'],
      working: [
        { title: 'Impedance', text: `$Z = \\sqrt{${R}^2 + (${XL} - ${XC})^2} = ${Z}\\,\\Omega$, $\\quad I = \\dfrac{${V}}{${Z}} = ${n(I)}\\,\\text{A}$` },
        { title: 'Formula', text: `$P = VI\\cos\\varphi = VI\\dfrac{R}{Z} = I^2R$` },
        { title: 'Substitute', text: `$P = ${n(I)}^2\\times${R}$` },
        { title: 'Answer', text: `$P = ${show(P, 3).tex}\\,\\text{W}$` },
      ],
      explanation: 'Only the resistance takes power on average; the inductor and capacitor store energy and give it back each cycle.',
      exact: P,
      sig: 3,
      unit: 'W',
      unitChoices: ['W', 'V', 'A'],
      errors: [
        { value: V * I, mistake: 'Left out the power factor', why: 'The current is out of step with the voltage: P = VI cos φ.', misconceptionId: 'power-no-factor' },
        { value: I * I * Z, mistake: 'Used I²Z', why: 'Only R dissipates energy: P = I²R.', misconceptionId: 'power-in-reactance' },
        { value: (V * V) / R, mistake: 'Used V²/R with the supply voltage', why: 'The whole supply voltage is not across R; the current is V/Z.', misconceptionId: 'power-v2-over-r' },
      ],
    });
  },
  verify: (q) => {
    const [R, XL, XC, V] = readNumbers(q.prompt);
    return agrees(q, at50(R!, XL!, XC!, V!).power);
  },
};

export const wattlessCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.wattless-current`,
  chapterId: CHAPTER,
  conceptId: 'wattless',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    if (rng.bool()) {
      const [a, b, c] = rng.pick([
        [3, 4, 5],
        [4, 3, 5],
        [7, 24, 25],
        [24, 7, 25],
      ] as const);
      const I = rng.pick([2, 2.5, 4, 5, 10, 12.5]);
      const wattless = (I * b) / c;
      return numeric({
        prompt: `An inductive AC circuit draws an rms current of ${n(I)} A at a power factor of ${n(a / c)}. What is the wattless component of the current?`,
        conventions: [precision(3)],
        hints: ['The wattless component is at π/2 to the voltage: I sin φ.', 'sin φ = √(1 − cos²φ).'],
        working: [
          { title: 'sin φ', text: `$\\sin\\varphi = \\sqrt{1 - ${n(a / c)}^2} = ${n(b / c)}$` },
          { title: 'Formula', text: `$I_q = I\\sin\\varphi = ${n(I)}\\times${n(b / c)}$` },
          { title: 'Answer', text: `$I_q = ${show(wattless, 3).tex}\\,\\text{A}$` },
        ],
        explanation: 'The component I cos φ in phase with the voltage carries the power; the component I sin φ at right angles to it carries none.',
        exact: wattless,
        sig: 3,
        unit: 'A',
        unitChoices: ['A', 'W', 'V'],
        errors: [
          { value: (I * a) / c, mistake: 'Took I cos φ', why: 'I cos φ is the power component, in phase with the voltage.', misconceptionId: 'wattless-uses-cos' },
          { value: I, mistake: 'Took the whole current as wattless', why: 'Only a pure L or C (cos φ = 0) makes all the current wattless.', misconceptionId: 'pure-l-takes-power' },
        ],
      });
    }
    const [a, b, c] = rng.pick(TRIPLES);
    const s = rng.pick([2, 4, 5, 10]);
    const R = a * s;
    const XL = b * s;
    const Z = c * s;
    const currents = [1, 2, 4, 5].filter((i) => Z * i <= 400 && (Z * i) % 1 === 0);
    if (currents.length === 0) return null;
    const I = rng.pick(currents);
    const V = Z * I;
    const wattless = (I * XL) / Z;
    return numeric({
      prompt: `A coil of resistance ${R} Ω and inductive reactance ${XL} Ω is connected to a ${V} V (rms) AC supply. What is the wattless component of the current?`,
      conventions: [precision(3)],
      hints: ['Find Z and the rms current I = V/Z.', 'The wattless component is I sin φ, with sin φ = X_L/Z.'],
      working: [
        { title: 'Current', text: `$Z = \\sqrt{${R}^2 + ${XL}^2} = ${Z}\\,\\Omega$, $\\quad I = \\dfrac{${V}}{${Z}} = ${n(I)}\\,\\text{A}$` },
        { title: 'Formula', text: `$I_q = I\\sin\\varphi = I\\dfrac{X_L}{Z} = ${n(I)}\\times\\dfrac{${XL}}{${Z}}$` },
        { title: 'Answer', text: `$I_q = ${show(wattless, 3).tex}\\,\\text{A}$` },
      ],
      explanation: 'A real coil has both resistance and reactance, so only part of its current is wattless.',
      exact: wattless,
      sig: 3,
      unit: 'A',
      unitChoices: ['A', 'W', 'V'],
      errors: [
        { value: (I * R) / Z, mistake: 'Took I cos φ', why: 'I cos φ = IR/Z is the power component.', misconceptionId: 'wattless-uses-cos' },
        { value: V / XL, mistake: 'Took V/X_L', why: 'The coil’s resistance and reactance act together: I = V/Z, then I sin φ.', misconceptionId: 'pure-l-takes-power' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (/power factor/.test(q.prompt)) {
      const [I, pf] = nums;
      // A circuit with R = cos φ and X_L = sin φ ohms (Z = 1 Ω) driven at I volts carries I amperes at that power factor.
      const s = acSeries({ R: pf!, L: Math.sqrt(1 - pf! * pf!) / W50, Vrms: I!, f: 50 });
      return agrees(q, s.Irms * Math.sin(s.phase));
    }
    const [R, XL, V] = nums;
    const s = at50(R!, XL!, 0, V!);
    return agrees(q, s.Irms * Math.sin(s.phase));
  },
};

export const powerTemplates = [powerFactor, averagePower, wattlessCurrent] as Template[];
