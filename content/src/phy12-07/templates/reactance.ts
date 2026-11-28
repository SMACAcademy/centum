import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { acSeries } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { roundSig } from '@centum/units';
import { CBSE, CHAPTER, NAMES, ROOT2_NOTE, agrees, circuit, figureClashes, henryOverPi, mcq, microOverPi, n, numeric, precision, readNumbers, show } from './kit';

/**
 * A pure inductor and a pure capacitor on AC (concepts `inductor` and `capacitor`): X_L = ωL, X_C = 1/ωC and the
 * currents they pass. CBSE numbers are chosen to work out by hand: an inductance of k/π H or a capacitance of m/π µF
 * on a 50 Hz supply gives a round reactance, and where ω is given it is a round number of rad/s. `verify` reads the
 * printed values and solves the circuit with em-sim acSeries (complex impedance, rms values sampled over a period).
 */

/** The inductance and frequency a prompt prints: k/π H at 50 Hz, or L mH at ω rad/s. */
function readCoil(prompt: string): { L: number; f: number } {
  const overPi = /\\dfrac\{([\d.]+)\}\{\\pi\}\\,\\text\{H\}/.exec(prompt);
  if (overPi) return { L: Number(overPi[1]) / Math.PI, f: 50 };
  const L = /([\d.]+) mH/.exec(prompt)!;
  const w = /([\d.]+) rad\/s/.exec(prompt)!;
  return { L: Number(L[1]) / 1000, f: Number(w[1]) / (2 * Math.PI) };
}

/** The capacitance and frequency a prompt prints: m/π µF at 50 Hz, or C µF at ω rad/s. */
function readCapacitor(prompt: string): { C: number; f: number } {
  const overPi = /\\dfrac\{([\d.]+)\}\{\\pi\}\\,\\mu\\text\{F\}/.exec(prompt);
  if (overPi) return { C: (Number(overPi[1]) / Math.PI) * 1e-6, f: 50 };
  const C = /([\d.]+) µF/.exec(prompt)!;
  const w = /([\d.]+) rad\/s/.exec(prompt)!;
  return { C: Number(C[1]) * 1e-6, f: Number(w[1]) / (2 * Math.PI) };
}

export const inductiveReactance: Template<NumericQuestion> = {
  id: `${CHAPTER}.inductive-reactance`,
  chapterId: CHAPTER,
  conceptId: 'inductor',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const k = rng.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.5, 2]);
      const XL = 100 * k;
      return numeric({
        prompt: `A coil of negligible resistance has an inductance of $${henryOverPi(k)}$. What is its reactance on a 50 Hz supply?`,
        conventions: [precision(3)],
        hints: ['X_L = ωL = 2πfL.', 'The π in L cancels the π in ω.'],
        working: [
          { title: 'Formula', text: '$X_L = 2\\pi f L$' },
          { title: 'Substitute', text: `$X_L = 2\\pi\\times50\\times\\dfrac{${n(k)}}{\\pi}$` },
          { title: 'Answer', text: `$X_L = ${show(XL, 3).tex}\\,\\Omega$` },
        ],
        explanation: 'Writing L as a multiple of 1/π is a common way to make X_L come out round at 50 Hz: X_L = 100 × that multiple.',
        exact: XL,
        sig: 3,
        unit: 'Ω',
        unitChoices: ['Ω', 'H', 'A'],
        errors: [
          { value: (50 * k) / Math.PI, mistake: 'Used X_L = fL', why: 'The reactance uses the angular frequency ω = 2πf.', misconceptionId: 'xl-no-2pi' },
          { value: 1 / (100 * k), mistake: 'Used 1/(ωL)', why: 'That is the form of a capacitor’s reactance; a coil’s grows with ω: X_L = ωL.', misconceptionId: 'xl-inverse' },
        ],
      });
    }
    const Lmh = rng.pick([20, 40, 50, 100, 200, 250, 500]);
    const w = rng.pick([100, 200, 400, 500, 1000]);
    const XL = (w * Lmh) / 1000;
    if (XL < 2) return null;
    return numeric({
      prompt: `An ideal inductor of ${Lmh} mH is connected to an AC source of angular frequency ${w} rad/s. What is its inductive reactance?`,
      conventions: [precision(3)],
      hints: ['X_L = ωL, with L in henry.'],
      working: [
        { title: 'Formula', text: '$X_L = \\omega L$' },
        { title: 'Substitute', text: `$X_L = ${w}\\times${n(Lmh / 1000, 3)}$` },
        { title: 'Answer', text: `$X_L = ${show(XL, 3).tex}\\,\\Omega$` },
      ],
      explanation: 'The angular frequency is already given, so no 2π is needed.',
      exact: XL,
      sig: 3,
      unit: 'Ω',
      unitChoices: ['Ω', 'H', 'A'],
      errors: [
        { value: w * Lmh, mistake: 'Left the inductance in millihenry', why: '1 mH = 10⁻³ H.', misconceptionId: 'xl-millihenry' },
        { value: 2 * Math.PI * XL, mistake: 'Multiplied by 2π again', why: 'ω is given in rad/s; 2π is needed only to turn f into ω.', misconceptionId: 'xl-no-2pi' },
        { value: 1000 / (w * Lmh), mistake: 'Used 1/(ωL)', why: 'A coil’s reactance grows with ω: X_L = ωL.', misconceptionId: 'xl-inverse' },
      ],
    });
  },
  verify: (q) => agrees(q, acSeries({ ...readCoil(q.prompt), Vrms: 1 }).XL),
};

export const inductorCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.inductor-current`,
  chapterId: CHAPTER,
  conceptId: 'inductor',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const k = rng.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1, 2]);
    const V = rng.pick([100, 110, 200, 220, 230, 240]);
    const XL = 100 * k;
    const I = V / XL;
    const askPeak = rng.bool(0.4);
    const exact = askPeak ? I * Math.SQRT2 : I;
    if (askPeak && roundSig(exact, 3) !== roundSig(I * 1.414, 3)) return null;
    const figure = circuit('ac-l', { V: `${V} V`, L: `${n(k)}/π H` }, `An AC source of ${V} V rms, 50 Hz, across an inductor of ${n(k)}/π henry.`);
    if (figureClashes(figure, exact)) return null;
    return numeric({
      prompt: `A choke coil of negligible resistance and inductance $${henryOverPi(k)}$ is connected to a ${V} V, 50 Hz supply, as shown. What is the ${askPeak ? 'peak value of the current' : 'rms current'} in the circuit?`,
      figure,
      conventions: ['The supply voltage is an rms value.', ...(askPeak ? [ROOT2_NOTE] : []), precision(3)],
      hints: ['Find X_L = 2πfL first.', 'I = V/X_L, with rms values.', ...(askPeak ? ['The peak current is √2 times the rms current.'] : [])],
      working: [
        { title: 'Reactance', text: `$X_L = 2\\pi\\times50\\times\\dfrac{${n(k)}}{\\pi} = ${n(XL)}\\,\\Omega$` },
        { title: 'Current', text: `$I = \\dfrac{V}{X_L} = \\dfrac{${V}}{${n(XL)}} = ${show(I, 3).tex}\\,\\text{A}$` },
        ...(askPeak ? [{ title: 'Peak', text: `$i_m = \\sqrt{2}\\,I = 1.414\\times${show(I, 3).tex}$` }] : []),
        { title: 'Answer', text: `$${askPeak ? 'i_m' : 'I'} = ${show(exact, 3).tex}\\,\\text{A}$` },
      ],
      explanation: 'An ideal coil limits the current by its reactance alone; it takes no average power.',
      exact,
      sig: 3,
      unit: 'A',
      unitChoices: ['A', 'V', 'Ω'],
      errors: [
        { value: (V * Math.PI) / (50 * k) * (askPeak ? Math.SQRT2 : 1), mistake: 'Used X_L = fL', why: 'X_L = 2πfL; the 2π matters.', misconceptionId: 'xl-no-2pi' },
        askPeak
          ? { value: I, mistake: 'Gave the rms current', why: 'V/X_L with an rms voltage gives the rms current; the peak is √2 times it.', misconceptionId: 'inductor-peak-rms' }
          : { value: I * Math.SQRT2, mistake: 'Gave the peak current', why: 'With the rms voltage, V/X_L is already the rms current.', misconceptionId: 'inductor-peak-rms' },
        { value: V * XL, mistake: 'Multiplied V by X_L', why: 'The reactance opposes the current: divide, I = V/X_L.', misconceptionId: 'xl-inverse' },
      ],
    });
  },
  verify: (q) => {
    const [V] = readNumbers(q.prompt.split('supply')[0]!.split('connected to a')[1]!);
    const s = acSeries({ ...readCoil(q.prompt), Vrms: V! });
    return agrees(q, /peak value/.test(q.prompt) ? s.Ipeak : s.Irms);
  },
};

export const capacitiveReactance: Template<NumericQuestion> = {
  id: `${CHAPTER}.capacitive-reactance`,
  chapterId: CHAPTER,
  conceptId: 'capacitor',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const m = rng.pick([10, 20, 25, 40, 50, 100, 200]);
      const XC = 1e4 / m;
      return numeric({
        prompt: `A capacitor of capacitance $${microOverPi(m)}$ is connected to a 50 Hz supply. What is its reactance?`,
        conventions: [precision(3)],
        hints: ['X_C = 1/(ωC) = 1/(2πfC).', 'Put C in farad: 1 µF = 10⁻⁶ F.'],
        working: [
          { title: 'Formula', text: '$X_C = \\dfrac{1}{2\\pi f C}$' },
          { title: 'Substitute', text: `$X_C = \\dfrac{1}{2\\pi\\times50\\times\\dfrac{${m}}{\\pi}\\times10^{-6}} = \\dfrac{10^{6}}{${100 * m}}$` },
          { title: 'Answer', text: `$X_C = ${show(XC, 3).tex}\\,\\Omega$` },
        ],
        explanation: 'At 50 Hz a capacitance of m/π µF has X_C = 10⁴/m ohms.',
        exact: XC,
        sig: 3,
        unit: 'Ω',
        unitChoices: ['Ω', 'F', 'A'],
        errors: [
          { value: 100 * m * 1e-6, mistake: 'Used X_C = ωC', why: 'A capacitor’s reactance falls as ω or C grows: X_C = 1/(ωC).', misconceptionId: 'xc-not-inverse' },
          { value: 2 * Math.PI * XC, mistake: 'Used X_C = 1/(fC)', why: 'The reactance uses ω = 2πf.', misconceptionId: 'xc-no-2pi' },
          { value: XC * 1e-6, mistake: 'Used the capacitance in µF as if in F', why: 'Convert: 1 µF = 10⁻⁶ F.', misconceptionId: 'xc-microfarad' },
        ],
      });
    }
    const C = rng.pick([1, 2, 5, 10, 20, 50]);
    const w = rng.pick([100, 200, 500, 1000, 2000]);
    const XC = 1e6 / (w * C);
    if (XC < 5 || XC > 5000) return null;
    return numeric({
      prompt: `A ${C} µF capacitor is connected to an AC source of angular frequency ${w} rad/s. What is its capacitive reactance?`,
      conventions: [precision(3)],
      hints: ['X_C = 1/(ωC), with C in farad.'],
      working: [
        { title: 'Formula', text: '$X_C = \\dfrac{1}{\\omega C}$' },
        { title: 'Substitute', text: `$X_C = \\dfrac{1}{${w}\\times${C}\\times10^{-6}}$` },
        { title: 'Answer', text: `$X_C = ${show(XC, 3).tex}\\,\\Omega$` },
      ],
      explanation: 'The faster the supply reverses, the more charge flows on and off the plates each second, so X_C falls as ω rises.',
      exact: XC,
      sig: 3,
      unit: 'Ω',
      unitChoices: ['Ω', 'F', 'A'],
      errors: [
        { value: w * C * 1e-6, mistake: 'Used X_C = ωC', why: 'X_C = 1/(ωC).', misconceptionId: 'xc-not-inverse' },
        { value: 1 / (w * C), mistake: 'Used the capacitance in µF as if in F', why: 'Convert: 1 µF = 10⁻⁶ F.', misconceptionId: 'xc-microfarad' },
        { value: XC / (2 * Math.PI), mistake: 'Divided by 2π again', why: 'ω is already in rad/s.', misconceptionId: 'xc-no-2pi' },
      ],
    });
  },
  verify: (q) => agrees(q, acSeries({ ...readCapacitor(q.prompt), Vrms: 1 }).XC),
};

export const capacitorCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.capacitor-current`,
  chapterId: CHAPTER,
  conceptId: 'capacitor',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const m = rng.pick([20, 25, 40, 50, 100, 200]);
    const V = rng.pick([100, 110, 200, 220, 230, 240]);
    const XC = 1e4 / m;
    const I = V / XC;
    const askPeak = rng.bool(0.4);
    const exact = askPeak ? I * Math.SQRT2 : I;
    if (askPeak && roundSig(exact, 3) !== roundSig(I * 1.414, 3)) return null;
    const figure = circuit('ac-c', { V: `${V} V`, C: `${m}/π µF` }, `An AC source of ${V} V rms, 50 Hz, across a capacitor of ${m}/π microfarad.`);
    if (figureClashes(figure, exact)) return null;
    return numeric({
      prompt: `A capacitor of $${microOverPi(m)}$ is connected across a ${V} V, 50 Hz supply, as shown. What is the ${askPeak ? 'peak value of the current' : 'rms current'} in the circuit?`,
      figure,
      conventions: ['The supply voltage is an rms value.', ...(askPeak ? [ROOT2_NOTE] : []), precision(3)],
      hints: ['Find X_C = 1/(2πfC) first.', 'I = V/X_C, with rms values.', ...(askPeak ? ['The peak current is √2 times the rms current.'] : [])],
      working: [
        { title: 'Reactance', text: `$X_C = \\dfrac{1}{2\\pi\\times50\\times\\dfrac{${m}}{\\pi}\\times10^{-6}} = ${n(XC)}\\,\\Omega$` },
        { title: 'Current', text: `$I = \\dfrac{V}{X_C} = \\dfrac{${V}}{${n(XC)}} = ${show(I, 3).tex}\\,\\text{A}$` },
        ...(askPeak ? [{ title: 'Peak', text: `$i_m = \\sqrt{2}\\,I = 1.414\\times${show(I, 3).tex}$` }] : []),
        { title: 'Answer', text: `$${askPeak ? 'i_m' : 'I'} = ${show(exact, 3).tex}\\,\\text{A}$` },
      ],
      explanation: 'Charge flows on and off the plates every half cycle, so an AC current flows although no charge crosses the gap.',
      exact,
      sig: 3,
      unit: 'A',
      unitChoices: ['A', 'V', 'Ω'],
      errors: [
        { value: (V / (1e2 * m * 1e-6)) * (askPeak ? Math.SQRT2 : 1), mistake: 'Used X_C = ωC', why: 'X_C = 1/(ωC): the current is VωC, not V/(ωC).', misconceptionId: 'xc-not-inverse' },
        askPeak
          ? { value: I, mistake: 'Gave the rms current', why: 'V/X_C with an rms voltage is the rms current; the peak is √2 times it.', misconceptionId: 'capacitor-peak-rms' }
          : { value: I * Math.SQRT2, mistake: 'Gave the peak current', why: 'With the rms voltage, V/X_C is already the rms current.', misconceptionId: 'capacitor-peak-rms' },
        { value: (V / (2 * Math.PI * XC)) * (askPeak ? Math.SQRT2 : 1), mistake: 'Used X_C = 1/(fC)', why: 'The reactance uses ω = 2πf.', misconceptionId: 'xc-no-2pi' },
      ],
    });
  },
  verify: (q) => {
    const [V] = readNumbers(q.prompt.split('supply')[0]!.split('connected across a')[1]!);
    const s = acSeries({ ...readCapacitor(q.prompt), Vrms: V! });
    return agrees(q, /peak value/.test(q.prompt) ? s.Ipeak : s.Irms);
  },
};

export const frequencyChange: Template<McqQuestion> = {
  id: `${CHAPTER}.frequency-change`,
  chapterId: CHAPTER,
  conceptId: 'capacitor',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const I0 = rng.pick([0.5, 1, 1.5, 2, 2.5, 3]);
    const V = rng.pick([100, 200, 220]);
    const f2 = rng.pick([25, 100, 150, 200]);
    const k = f2 / 50;
    const I = I0 * k;
    const amps = (x: number) => `${n(x, 3)} A`;
    const who = rng.pick(NAMES);
    return mcq(
      rng,
      {
        prompt: `${who} connects a capacitor to a ${V} V, 50 Hz supply and it draws an rms current of ${n(I0)} A. The frequency is changed to ${f2} Hz, keeping the rms voltage the same. What rms current does the capacitor draw now?`,
        hints: ['X_C = 1/(2πfC): how does it change with f?', 'I = V/X_C = 2πfCV.'],
        working: [
          { title: 'Reactance', text: `$X_C \\propto \\dfrac{1}{f}$: at ${f2} Hz it is $\\dfrac{50}{${f2}}$ of its old value` },
          { title: 'Current', text: `$I = \\dfrac{V}{X_C} \\propto f$: $I = ${n(I0)}\\times\\dfrac{${f2}}{50}$` },
          { title: 'Answer', text: amps(I) },
        ],
        explanation: 'A capacitor passes high frequencies more easily: its current is in proportion to the frequency.',
        correct: amps(I),
        errors: [
          { value: amps(I0 / k), mistake: 'Took X_C to rise with frequency', why: 'X_C = 1/(2πfC) falls as f rises, so the current rises.', misconceptionId: 'xc-rises-with-f', key: true },
          { value: amps(I0), mistake: 'Thought the frequency does not matter', why: 'A capacitor’s reactance depends on f; only a resistor’s does not.', misconceptionId: 'xc-fixed' },
          { value: amps(I0 * k * k), mistake: 'Squared the frequency ratio', why: 'X_C goes as 1/f, not 1/f², so the current changes by the ratio itself.', misconceptionId: 'xc-square-f' },
        ],
      },
      { correct: I, of: (t) => Number(t.replace(' A', '')) },
    );
  },
  verify: (q) => {
    const [V, , I0, f2] = readNumbers(q.prompt);
    const C = I0! / (2 * Math.PI * 50 * V!);
    const I = acSeries({ C, Vrms: V!, f: f2! }).Irms;
    return q.options.find((o) => o.id === q.answer)?.text === `${n(I, 3)} A`;
  },
};

export const reactanceTemplates = [inductiveReactance, inductorCurrent, capacitiveReactance, capacitorCurrent, frequencyChange] as Template[];
