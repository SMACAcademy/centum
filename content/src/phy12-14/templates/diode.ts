import type { CircuitFigure, CurveFigure, Difficulty, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { diodeForwardCurrent } from '@centum/content-schema/lite';
import type { Template } from '@centum/generators';
import { diodeCircuit, diodeSeries } from '@centum/modern-sim';
import { roundSig } from '@centum/units';
import { CBSE_ADV, CHAPTER, IDEAL, MATERIALS, SILICON, agrees, chosen, knee, mcq, n, near, numeric, readNumbers, show } from './kit';

/**
 * Junction diodes in DC circuits (concepts `diode-bias`, `diode-iv`, `diode-circuits`; reprint 14.6, 14.7). Every
 * prompt states the diode model: ideal, or a constant forward voltage once it conducts and no reverse current. Every
 * answer is re-solved by @centum/modern-sim's case analysis (`diodeSeries`, `diodeCircuit`) from the numbers printed
 * in the prompt: a resistance or forward voltage the learner finds is put back into the circuit, and the circuit must
 * give the current the prompt states.
 */

const STAGE: Record<Difficulty, LearningStage> = { easy: 'foundation', medium: 'practice', complex: 'board' };
const meta = (name: string, conceptId: string, difficulty: Difficulty) => ({
  id: `${CHAPTER}.${name}`,
  chapterId: CHAPTER,
  conceptId,
  difficulty,
  learningStage: STAGE[difficulty],
  exams: CBSE_ADV,
  version: 1,
});

const EMFS = [2, 3, 4.5, 5, 6, 9, 12] as const;
const RESISTORS = [100, 150, 200, 220, 250, 300, 330, 400, 470, 500, 680, 750, 1000] as const;
const mA = (amps: number) => amps * 1000;
/** The number in an option such as “12.4 mA”. */
const lead = (text: string) => Number(text.replace('−', '-').match(/-?\d+(?:\.\d+)?/)?.[0] ?? NaN);

/** The loop the diode-forward and diode-reverse scenes draw: cell E, diode D, resistor R. */
const loop = (forward: boolean, labels: Record<string, string>, summary: string): CircuitFigure => ({
  type: 'circuit',
  scene: forward ? 'diode-forward' : 'diode-reverse',
  params: {},
  labels: { D: 'D', ...labels },
  ariaSummary: summary,
});

export const seriesIdeal: Template<NumericQuestion> = {
  ...meta('series-ideal', 'diode-circuits', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const E = rng.pick(EMFS);
    const R = rng.pick(RESISTORS);
    const I = E / R;
    return numeric({
      prompt: `A ${n(E)} V cell, a junction diode and a ${R} Ω resistor are joined in series, with the diode forward biased. ${IDEAL} What is the current in the circuit, in mA?`,
      figure: loop(true, { E: `${n(E)} V`, R: `${R} Ω`, I: 'I' }, 'A cell, a forward-biased diode D and a resistor R in one loop, with the current I marked.'),
      hints: ['An ideal diode that conducts has no voltage across it, so the whole emf is across the resistor.', 'I = E/R; then turn amperes into milliamperes.'],
      working: [
        { title: 'Formula', text: 'With no voltage across the ideal diode, $I = \\dfrac{E}{R}$' },
        { title: 'Substitute', text: `$I = \\dfrac{${n(E)}\\,\\text{V}}{${R}\\,\\Omega} = ${show(I, 3).tex}\\,\\text{A}$` },
        { title: 'Answer', text: `$I = ${show(mA(I), 3).tex}\\,\\text{mA}$` },
      ],
      explanation: 'A forward-biased ideal diode is a closed switch: the resistor alone sets the current.',
      exact: mA(I),
      sig: 3,
      unit: 'mA',
      unitChoices: ['mA', 'A'],
      current: true,
      errors: [
        { value: I, mistake: 'Gave the current in amperes', why: 'The question asks for milliamperes: multiply amperes by 1000.', key: true, misconceptionId: 'ma-slip' },
        { value: mA((E - 0.7) / R), mistake: 'Took 0.7 V across the diode', why: 'The diode is ideal: it has no voltage across it when it conducts.', misconceptionId: 'ideal-has-drop' },
        { value: 0, mistake: 'Said a diode blocks the current', why: 'This diode is forward biased: its p side is toward the + terminal, so it conducts.', misconceptionId: 'forward-blocks' },
      ],
    });
  },
  verify: (q) => {
    const [E, R] = readNumbers(q.prompt);
    return agrees(q, mA(diodeSeries({ emf: E!, resistance: R! }).current));
  },
};

export const seriesKnee: Template<NumericQuestion> = {
  ...meta('series-knee', 'diode-circuits', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const m = rng.pick(MATERIALS);
    const E = rng.pick(EMFS);
    const R = rng.pick(RESISTORS);
    const I = (E - m.knee) / R;
    return numeric({
      prompt: `A ${m.name} diode is forward biased in series with a ${R} Ω resistor across a ${n(E)} V cell. ${knee(m.name, m.knee)} What is the current in the circuit, in mA?`,
      figure: loop(true, { E: `${n(E)} V`, R: `${R} Ω`, I: 'I' }, 'A cell, a forward-biased diode D and a resistor R in one loop, with the current I marked.'),
      hints: [`Once it conducts, the diode keeps ${m.knee} V across itself; the rest of the emf is across the resistor.`, 'I = (E − V_D)/R.'],
      working: [
        { title: 'Formula', text: '$I = \\dfrac{E - V_D}{R}$' },
        { title: 'Substitute', text: `$I = \\dfrac{${n(E)} - ${m.knee}}{${R}}\\,\\text{A} = ${show(I, 3).tex}\\,\\text{A}$` },
        { title: 'Answer', text: `$I = ${show(mA(I), 3).tex}\\,\\text{mA}$` },
      ],
      explanation: 'The loop’s emf is shared: the diode takes its forward voltage and the resistor takes what is left, which sets the current.',
      exact: mA(I),
      sig: 3,
      unit: 'mA',
      unitChoices: ['mA', 'A'],
      current: true,
      errors: [
        { value: mA(E / R), mistake: 'Left out the diode’s forward voltage', why: `A conducting ${m.name} diode keeps about ${m.knee} V across itself, so only E − ${m.knee} V is across the resistor.`, key: true, misconceptionId: 'forgot-knee' },
        { value: mA((E + m.knee) / R), mistake: 'Added the forward voltage to the emf', why: 'The diode’s voltage opposes the cell round the loop: subtract it.', misconceptionId: 'knee-added' },
        { value: I, mistake: 'Gave the current in amperes', why: 'Multiply by 1000 for milliamperes.', misconceptionId: 'ma-slip' },
      ],
    });
  },
  verify: (q) => {
    const [R, E, Vk] = readNumbers(q.prompt);
    return agrees(q, mA(diodeSeries({ emf: E!, resistance: R!, diode: { knee: Vk! } }).current));
  },
};

export const resistorVoltage: Template<NumericQuestion> = {
  ...meta('resistor-voltage', 'diode-circuits', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const m = rng.pick(MATERIALS);
    const E = rng.pick(EMFS);
    const R = rng.pick(RESISTORS);
    const VR = E - m.knee;
    return numeric({
      prompt: `A ${n(E)} V cell drives current through a ${m.name} diode and a ${R} Ω resistor in series, the diode forward biased. ${knee(m.name, m.knee)} What is the potential difference across the resistor, in V?`,
      figure: loop(true, { E: `${n(E)} V`, R: `${R} Ω` }, 'A cell, a forward-biased diode D and a resistor R in one loop.'),
      hints: ['Go round the loop: the emf equals the diode’s voltage plus the resistor’s.'],
      working: [
        { title: 'Formula', text: '$V_R = E - V_D$ (Kirchhoff’s loop rule)' },
        { title: 'Substitute', text: `$V_R = ${n(E)} - ${m.knee}$` },
        { title: 'Answer', text: `$V_R = ${show(VR, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The resistor takes whatever the conducting diode leaves of the emf; the resistance only matters for the current.',
      exact: VR,
      sig: 3,
      unit: 'V',
      errors: [
        { value: E, mistake: 'Put the whole emf across the resistor', why: `The conducting diode keeps about ${m.knee} V across itself.`, key: true, misconceptionId: 'forgot-knee' },
        { value: E + m.knee, mistake: 'Added the diode’s voltage', why: 'Round the loop the two drops share the emf: subtract.', misconceptionId: 'knee-added' },
        { value: m.knee, mistake: 'Gave the diode’s voltage', why: 'The question asks about the resistor, not the diode.', misconceptionId: 'resistor-diode-swap' },
      ],
    });
  },
  verify: (q) => {
    const [E, R, Vk] = readNumbers(q.prompt);
    return agrees(q, diodeSeries({ emf: E!, resistance: R!, diode: { knee: Vk! } }).resistorVoltage);
  },
};

export const reverseSeries: Template<McqQuestion> = {
  ...meta('reverse-series', 'diode-bias', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const m = rng.pick(MATERIALS);
    // Across a germanium diode's 0.2 V, a larger emf would put the wrong options within 4% of each other.
    const E = m.name === 'germanium' ? rng.pick([2, 3, 4.5] as const) : rng.pick(EMFS);
    const R = rng.pick(RESISTORS);
    const amps = (x: number) => `${show(mA(x), 3).display} mA`;
    return mcq(
      rng,
      {
        prompt: `A ${n(E)} V cell, a ${R} Ω resistor and a ${m.name} diode are in series, with the diode’s p side joined to the cell’s negative terminal. ${knee(m.name, m.knee)} What is the current in the circuit?`,
        figure: loop(false, { E: `${n(E)} V`, R: `${R} Ω` }, 'A cell, a diode D turned with its arrow against the cell, and a resistor R in one loop.'),
        hints: ['Which side of the junction is at the higher potential?', 'With the p side at the lower potential the diode is reverse biased.'],
        working: [
          { title: 'Bias', text: 'The p side is joined to the negative terminal, so the junction is reverse biased.' },
          { title: 'Answer', text: 'A reverse-biased diode in this model passes no current, so the current is 0 mA and the whole emf is across the diode.' },
        ],
        explanation: 'Reverse bias raises the barrier: only the tiny reverse current of minority carriers flows, which this model takes as zero.',
        correct: '0 mA',
        errors: [
          { value: amps((E - m.knee) / R), mistake: 'Treated the diode as forward biased', why: 'The p side is at the lower potential: the diode is reverse biased and does not conduct.', key: true, misconceptionId: 'bias-reverse-conducts' },
          { value: amps(E / R), mistake: 'Ignored the diode altogether', why: 'A reverse-biased diode is an open switch, not a wire.', misconceptionId: 'bias-diode-ignored' },
          { value: amps((E + m.knee) / R), mistake: 'Added the forward voltage to the emf', why: 'No forward voltage appears: the diode is reverse biased and blocks.', misconceptionId: 'bias-reverse-conducts' },
        ],
      },
      { correct: 0, of: lead },
    );
  },
  verify: (q) => {
    const [E, R, Vk] = readNumbers(q.prompt);
    return near(lead(chosen(q)), mA(diodeSeries({ emf: E!, resistance: R!, diode: { knee: Vk! }, forward: false }).current), 0.005);
  },
};

export const reverseDiodeVoltage: Template<NumericQuestion> = {
  ...meta('reverse-diode-voltage', 'diode-circuits', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const m = rng.pick(MATERIALS);
    const E = rng.pick(EMFS);
    const R = rng.pick(RESISTORS);
    return numeric({
      prompt: `A cell of emf ${n(E)} V, a ${R} Ω resistor and a ${m.name} diode are in series, the diode reverse biased. ${knee(m.name, m.knee)} What is the size of the potential difference across the diode, in V?`,
      figure: loop(false, { E: 'E', R: `${R} Ω` }, 'A cell E, a diode D turned with its arrow against the cell, and a resistor R in one loop.'),
      hints: ['With no current, what is the potential difference across the resistor?', 'Round the loop, the emf is shared between the resistor and the diode.'],
      working: [
        { title: 'Current', text: 'The diode is reverse biased, so $I = 0$ and $V_R = IR = 0$.' },
        { title: 'Loop rule', text: `$V_D = E - V_R = ${n(E)} - 0$` },
        { title: 'Answer', text: `$|V_D| = ${show(E, 3).tex}\\,\\text{V}$, with the n side positive.` },
      ],
      explanation: 'A blocking diode takes the whole emf: this is why a diode must be able to withstand the largest reverse voltage its circuit applies.',
      exact: E,
      sig: 3,
      unit: 'V',
      errors: [
        { value: 0, mistake: 'Said no voltage is across a diode that passes no current', why: 'No current means no voltage across the resistor, so the whole emf is across the diode.', key: true, misconceptionId: 'reverse-voltage-zero' },
        { value: E - m.knee, mistake: 'Took the forward voltage off', why: `The ${m.knee} V belongs to a conducting diode; this one is reverse biased.`, misconceptionId: 'reverse-conducts' },
        { value: m.knee, mistake: 'Gave the forward voltage', why: 'The forward voltage applies only when the diode conducts.', misconceptionId: 'reverse-conducts' },
      ],
    });
  },
  verify: (q) => {
    const [E, R, Vk] = readNumbers(q.prompt);
    return agrees(q, -diodeSeries({ emf: E!, resistance: R!, diode: { knee: Vk! }, forward: false }).diodeVoltage);
  },
};

const TARGET_MA = [4, 5, 8, 10, 12, 15, 20, 25, 30] as const;

export const limitingResistor: Template<NumericQuestion> = {
  ...meta('limiting-resistor', 'diode-circuits', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const m = rng.pick(MATERIALS);
    const E = rng.pick([3, 4.5, 5, 6, 9, 12] as const);
    const I = rng.pick(TARGET_MA);
    const R = (E - m.knee) / (I / 1000);
    return numeric({
      prompt: `A ${m.name} diode is to carry a forward current of ${I} mA from a ${n(E)} V supply, through a resistor in series with it. ${knee(m.name, m.knee)} What resistance is needed, in Ω?`,
      figure: loop(true, { E: `${n(E)} V`, R: 'R', I: `${I} mA` }, 'A supply, a forward-biased diode D and a resistor R in one loop, with the current marked.'),
      hints: ['The resistor takes E − V_D.', 'R = (E − V_D)/I, with I in amperes.'],
      working: [
        { title: 'Formula', text: '$R = \\dfrac{E - V_D}{I}$' },
        { title: 'Substitute', text: `$R = \\dfrac{${n(E)} - ${m.knee}}{${I}\\times10^{-3}}\\,\\Omega$` },
        { title: 'Answer', text: `$R = ${show(R, 3).tex}\\,\\Omega$` },
      ],
      explanation: 'A series resistor limits a diode’s current: without it the diode would carry a current set only by the supply’s own resistance, and overheat.',
      exact: R,
      sig: 3,
      unit: 'Ω',
      unitChoices: ['Ω', 'kΩ'],
      errors: [
        { value: E / (I / 1000), mistake: 'Left out the diode’s forward voltage', why: `Only E − ${m.knee} V is across the resistor.`, key: true, misconceptionId: 'forgot-knee' },
        { value: (E + m.knee) / (I / 1000), mistake: 'Added the forward voltage', why: 'Subtract the diode’s voltage from the emf.', misconceptionId: 'knee-added' },
        { value: (E - m.knee) / I, mistake: 'Left the current in milliamperes', why: 'Use amperes: divide the mA value by 1000 first.', misconceptionId: 'ma-slip' },
      ],
    });
  },
  verify: (q) => {
    const [I, E, Vk] = readNumbers(q.prompt);
    const back = mA(diodeSeries({ emf: E!, resistance: q.exact!, diode: { knee: Vk! } }).current);
    return near(back, I!, 1e-6) && q.answer === roundSig(q.exact!, q.sigFigs ?? 3);
  },
};

export const forwardDrop: Template<NumericQuestion> = {
  ...meta('forward-drop', 'diode-iv', 'medium'),
  // v2 (rulings-2-phy12-14 R2-08): the “mA slip” gave a negative forward voltage of hundreds of volts; dropped.
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const si = rng.bool(0.6);
    const Vk = si ? rng.pick([0.62, 0.65, 0.68, 0.7, 0.72, 0.75] as const) : rng.pick([0.2, 0.22, 0.25, 0.28, 0.3] as const);
    const E = rng.pick([2, 3, 4, 5, 6] as const);
    const R = rng.pick([100, 200, 250, 500] as const);
    const I = Number((((E - Vk) * 1000) / R).toFixed(6));
    if (!Number.isInteger(Number((I * 100).toFixed(6)))) return null;
    return numeric({
      prompt: `A ${si ? 'silicon' : 'germanium'} diode in series with a ${R} Ω resistor and a ${E} V cell, forward biased, carries a current of ${n(I)} mA. Treat the diode as having a constant forward voltage once it conducts. What is that forward voltage, in V?`,
      figure: loop(true, { E: `${E} V`, R: `${R} Ω`, I: `${n(I)} mA`, VD: 'V_D' }, 'A cell, a forward-biased diode D and a resistor R in one loop, with the current and the diode’s voltage V_D marked.'),
      hints: ['First find the voltage across the resistor, V = IR.', 'The diode takes the rest of the emf.'],
      working: [
        { title: 'Resistor', text: `$V_R = IR = ${n(I)}\\times10^{-3}\\times${R} = ${n(E - Vk)}\\,\\text{V}$` },
        { title: 'Loop rule', text: `$V_D = E - V_R = ${E} - ${n(E - Vk)}$` },
        { title: 'Answer', text: `$V_D = ${show(Vk, 2).tex}\\,\\text{V}$` },
      ],
      explanation: `A forward voltage near ${si ? '0.7 V marks silicon' : '0.2 V–0.3 V marks germanium'}: the knee of the characteristic, beyond which the current rises sharply.`,
      exact: Vk,
      sig: 2,
      unit: 'V',
      errors: [
        { value: E - Vk, mistake: 'Gave the resistor’s voltage', why: 'IR is the voltage across the resistor; the diode has the rest of the emf.', key: true, misconceptionId: 'resistor-voltage-as-knee' },
        { value: E, mistake: 'Took the whole emf across the diode', why: 'The diode conducts, so the resistor carries current and takes IR.', misconceptionId: 'whole-emf-across-diode' },
      ],
    });
  },
  verify: (q) => {
    const [R, E, I] = readNumbers(q.prompt);
    const back = mA(diodeSeries({ emf: E!, resistance: R!, diode: { knee: q.exact! } }).current);
    return near(back, I!, 1e-6) && q.answer === roundSig(q.exact!, q.sigFigs ?? 2);
  },
};

/**
 * The `diode-iv` figure's knee and end current that put its drawn curve through both labelled points (V1, I1) and
 * (V2, I2), so the points it marks at (V, I(V)) sit at the labelled currents. The ratio I(V2)/I(V1) rises with the
 * knee, so bisection finds it; the knee is not labelled, so it only shapes the curve.
 */
function curveThrough(V1: number, I1: number, V2: number, I2: number, Vmax: number): { Vk: number; Imax: number } {
  const at = (Vk: number, V: number) => diodeForwardCurrent({ Vk, Vmax, Imax: 1 }, V);
  let lo = 0;
  // Past V2 the ratio still rises (to e^((V2 − V1)/width) on the exponential tail), so the bracket reaches beyond it.
  let hi = V2 + 1;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid, V2) / at(mid, V1) < I2 / I1) lo = mid;
    else hi = mid;
  }
  const Vk = (lo + hi) / 2;
  return { Vk, Imax: I1 / at(Vk, V1) };
}

export const dynamicResistance: Template<NumericQuestion> = {
  ...meta('dynamic-resistance', 'diode-iv', 'medium'),
  // v2 (plan 2D final review): the figure's curve is drawn through the labelled points; near the knee they sat up to
  // about 16% off their labelled currents.
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const Vk = rng.pick([0.6, 0.65, 0.7] as const);
    const r = rng.pick([4, 5, 6, 8, 10, 12, 15, 20] as const);
    const I1 = rng.pick([5, 8, 10, 12, 15] as const);
    const I2 = I1 + rng.pick([5, 10, 15, 20] as const);
    const V1 = Number((Vk + (r * I1) / 1000).toFixed(6));
    const V2 = Number((Vk + (r * I2) / 1000).toFixed(6));
    if ((V1 === 0.7 && I1 === 10) || (V2 === 0.8 && I2 === 20) || V2 > 1.2) return null;
    const Vmax = Number((V2 + 0.1).toFixed(3));
    const fit = curveThrough(V1, I1, V2, I2, Vmax);
    // Both points must lie past the drawn knee (at least its width, 0.03 Vmax), where the curve is nearly straight.
    if (V1 - fit.Vk < 0.03 * Vmax) return null;
    const figure: CurveFigure = {
      type: 'curve',
      scene: 'diode-iv',
      params: { ...fit, Vmax, V1, V2 },
      labels: { x: 'V (V)', y: 'I (mA)', O: 'O', p1: `(${n(V1)} V, ${I1} mA)`, p2: `(${n(V2)} V, ${I2} mA)` },
      ariaSummary: 'The forward characteristic of a silicon diode: almost no current up to the knee, then a steep, nearly straight rise, with two marked points.',
    };
    return numeric({
      prompt: `Two points are read off the forward characteristic of a silicon diode: ${I1} mA at ${n(V1)} V and ${I2} mA at ${n(V2)} V. Treat the characteristic as a straight line between them. What is the diode’s dynamic resistance in this range, in Ω?`,
      figure,
      hints: ['Dynamic resistance is the change in voltage divided by the change in current.', 'Turn the change in current into amperes.'],
      working: [
        { title: 'Formula', text: '$r_d = \\dfrac{\\Delta V}{\\Delta I}$' },
        { title: 'Substitute', text: `$r_d = \\dfrac{${n(V2)} - ${n(V1)}}{(${I2} - ${I1})\\times10^{-3}}\\,\\Omega$` },
        { title: 'Answer', text: `$r_d = ${show(r, 2).tex}\\,\\Omega$` },
      ],
      explanation: 'Beyond the knee a small change in voltage gives a large change in current, so the dynamic resistance is only a few ohms.',
      exact: r,
      sig: 2,
      unit: 'Ω',
      errors: [
        { value: (V2 * 1000) / I2, mistake: 'Divided one voltage by its current', why: 'That is the static resistance V/I at one point; the dynamic resistance uses the changes ΔV/ΔI.', key: true, misconceptionId: 'static-resistance' },
        { value: (V1 * 1000) / I1, mistake: 'Divided the first voltage by its current', why: 'Use the changes between the two points, not one point’s ratio.', misconceptionId: 'static-resistance' },
        { value: r / 1000, mistake: 'Left the current change in milliamperes', why: 'ΔV in volts over ΔI in amperes gives ohms.', misconceptionId: 'iv-ma-slip' },
      ],
    });
  },
  verify: (q) => {
    const [I1, V1, I2, V2] = readNumbers(q.prompt);
    // A diode modelled as its knee plus r_d (the straight line through the first point), in series with 100 Ω, must
    // carry the second point's current when the emf puts the second point's voltage across it.
    const model = { knee: V1! - q.exact! * (I1! / 1000), resistance: q.exact! };
    const back = mA(diodeSeries({ emf: V2! + 100 * (I2! / 1000), resistance: 100, diode: model }).current);
    return model.knee > 0 && near(back, I2!, 1e-6) && q.answer === roundSig(q.exact!, q.sigFigs ?? 2);
  },
};

export const twoDiodesSeries: Template<NumericQuestion> = {
  ...meta('two-diodes-series', 'diode-circuits', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const mixed = rng.bool();
    const k1 = 0.7;
    const k2 = mixed ? 0.2 : 0.7;
    const E = rng.pick([3, 4.5, 5, 6, 9, 12] as const);
    const R = rng.pick(RESISTORS);
    const I = (E - k1 - k2) / R;
    const model = mixed
      ? `Take the silicon diode D₁ to have a constant forward voltage of ${k1} V and the germanium diode D₂ ${k2} V once they conduct, and neither to pass reverse current.`
      : knee('silicon', 0.7, true);
    return numeric({
      prompt: `${mixed ? 'A silicon diode D₁ and a germanium diode D₂' : 'Two silicon diodes D₁ and D₂'} are joined in series, both forward biased, with a ${R} Ω resistor across a ${n(E)} V supply. ${model} What is the current in the circuit, in mA?`,
      hints: ['Both diodes conduct, and each keeps its own forward voltage.', 'The resistor takes the emf less both forward voltages.'],
      working: [
        { title: 'Formula', text: '$I = \\dfrac{E - V_{D1} - V_{D2}}{R}$' },
        { title: 'Substitute', text: `$I = \\dfrac{${n(E)} - ${k1} - ${k2}}{${R}}\\,\\text{A}$` },
        { title: 'Answer', text: `$I = ${show(mA(I), 3).tex}\\,\\text{mA}$` },
      ],
      explanation: 'Diodes in series add their forward voltages, just as any voltages in series add round a loop.',
      exact: mA(I),
      sig: 3,
      unit: 'mA',
      current: true,
      errors: [
        { value: mA((E - k1) / R), mistake: 'Took the forward voltage of only one diode', why: 'Both diodes conduct, and each keeps its forward voltage.', key: true, misconceptionId: 'one-drop-series' },
        { value: mA(E / R), mistake: 'Left out the forward voltages', why: 'Each conducting diode takes its forward voltage from the emf.', misconceptionId: 'forgot-knee' },
        { value: I, mistake: 'Gave the current in amperes', why: 'Multiply by 1000 for milliamperes.', misconceptionId: 'ma-slip' },
      ],
    });
  },
  verify: (q) => {
    const [R, E, k1, k2] = readNumbers(q.prompt.replace(/D₁|D₂/g, ''));
    const r = diodeCircuit({
      elements: [
        { kind: 'V', id: 'E', pos: 'p', neg: '0', volts: E! },
        { kind: 'R', id: 'R', a: 'b', b: '0', ohms: R! },
      ],
      diodes: [
        { id: 'D1', anode: 'p', cathode: 'a', model: { knee: k1! } },
        { id: 'D2', anode: 'a', cathode: 'b', model: { knee: k2 ?? k1! } },
      ],
    });
    return agrees(q, mA(r.currents.D1!));
  },
};

export const opposedDiodes: Template<McqQuestion> = {
  ...meta('opposed-diodes', 'diode-circuits', 'medium'),
  // v2 (rulings-2-phy12-14 R2-07): no “double the current” option, which no mistake gives; two forward voltages is the
  // series slip.
  version: 2,
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const E = rng.pick([3, 4.5, 5, 6, 9, 12] as const);
    const R = rng.pick(RESISTORS);
    const amps = (x: number) => `${show(mA(x), 3).display} mA`;
    const I = (E - SILICON.knee) / R;
    return mcq(
      rng,
      {
        prompt: `Two silicon diodes D₁ and D₂ are joined side by side between points P and Q: D₁ has its p side at P, and D₂ has its p side at Q. P is joined to the positive terminal of a ${n(E)} V cell, and Q through a ${R} Ω resistor to its negative terminal. ${knee('silicon', SILICON.knee, true)} What is the current drawn from the cell?`,
        hints: ['Which diode has its p side at the higher potential?', 'D₁ conducts and D₂ is reverse biased; one forward voltage is in the loop.'],
        working: [
          { title: 'Bias', text: 'P is the more positive point, so D₁ (p side at P) is forward biased and D₂ (p side at Q) is reverse biased.' },
          { title: 'Formula', text: '$I = \\dfrac{E - V_D}{R}$, through D₁ alone' },
          { title: 'Answer', text: `$I = \\dfrac{${n(E)} - 0.7}{${R}}\\,\\text{A} = ${show(mA(I), 3).tex}\\,\\text{mA}$` },
        ],
        explanation: 'Two diodes facing opposite ways in parallel let current through in either direction, but only one conducts at a time.',
        correct: amps(I),
        errors: [
          { value: '0 mA', mistake: 'Said the opposing diodes block each other', why: 'They are side by side, not in series: D₁ gives the current a path.', key: true, misconceptionId: 'parallel-blocks' },
          { value: amps(E / R), mistake: 'Left out D₁’s forward voltage', why: 'The conducting diode keeps 0.7 V across itself.', misconceptionId: 'forgot-knee' },
          { value: amps((E - 2 * SILICON.knee) / R), mistake: 'Subtracted two forward voltages, as if the diodes were in series', why: 'They are side by side, and only D₁ conducts: one forward voltage is in the loop.', misconceptionId: 'one-drop-series' },
        ],
      },
      { correct: mA(I), of: lead },
    );
  },
  verify: (q) => {
    const [E, R, Vk] = readNumbers(q.prompt.replace(/D₁|D₂/g, ''));
    const r = diodeCircuit({
      elements: [
        { kind: 'V', id: 'E', pos: 'P', neg: '0', volts: E! },
        { kind: 'R', id: 'R', a: 'Q', b: '0', ohms: R! },
      ],
      diodes: [
        { id: 'D1', anode: 'P', cathode: 'Q', model: { knee: Vk! } },
        { id: 'D2', anode: 'Q', cathode: 'P', model: { knee: Vk! } },
      ],
    });
    return near(lead(chosen(q)), mA(r.currents.D1! + r.currents.D2!) || 0, 0.005);
  },
};

export const parallelBranches: Template<NumericQuestion> = {
  ...meta('parallel-branches', 'diode-circuits', 'complex'),
  // v2 (rulings-2-phy12-14 R2-01): Entrance. Two conducting branches whose diodes fix equal voltages on their resistors
  // is a network beyond any loop the reprint or the CBSE papers work; JEE and NEET set it.
  exams: ['jee-main', 'jee-adv', 'neet'],
  learningStage: 'entrance',
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const E = rng.pick([5, 6, 9, 10, 12] as const);
    const R1 = rng.pick([100, 150, 200, 220, 330] as const);
    const R2 = rng.pick([200, 300, 470, 500, 680] as const);
    const R3 = rng.pick([200, 300, 470, 500, 680] as const);
    const both = rng.bool();
    const Vk = SILICON.knee;
    const par = (R2 * R3) / (R2 + R3);
    const I = both ? (E - Vk) / (R1 + par) : (E - Vk) / (R1 + R2);
    const d2 = both ? 'its p side toward the junction J' : 'its n side toward the junction J';
    return numeric({
      prompt: `A ${E} V cell drives current through a ${R1} Ω resistor to a junction J. From J two branches return to the cell’s negative terminal: one is a silicon diode D₁ with its p side toward J, in series with a ${R2} Ω resistor; the other is a silicon diode D₂ with ${d2}, in series with a ${R3} Ω resistor. ${knee('silicon', Vk, true)} What is the current drawn from the cell, in mA?`,
      hints: ['Decide first which diodes are forward biased: a diode conducts when its p side is at the higher potential.', both ? 'Both diodes conduct, each with 0.7 V across it: the two resistors then share the same voltage, so they are in parallel.' : 'D₂ is reverse biased, so its branch carries nothing.'],
      working: [
        { title: 'Bias', text: both ? 'J is above the negative terminal, and both diodes have their p sides toward J: both conduct.' : 'D₁ is forward biased and conducts; D₂ is reverse biased and its branch carries no current.' },
        both
          ? { title: 'Formula', text: `Each branch has 0.7 V across its diode, so $${R2}\\,\\Omega$ and $${R3}\\,\\Omega$ share one voltage: $I = \\dfrac{E - V_D}{R_1 + R_2 \\parallel R_3}$, with $R_2 \\parallel R_3 = ${show(par, 3).tex}\\,\\Omega$` }
          : { title: 'Formula', text: '$I = \\dfrac{E - V_D}{R_1 + R_2}$' },
        { title: 'Substitute', text: `$I = \\dfrac{${E} - 0.7}{${R1} + ${both ? show(par, 4).tex : R2}}\\,\\text{A}$` },
        { title: 'Answer', text: `$I = ${show(mA(I), 3).tex}\\,\\text{mA}$` },
      ],
      explanation: 'Solve a diode circuit in two steps: decide which diodes conduct, then replace each by its forward voltage (or by a break when it is reverse biased) and use Kirchhoff’s rules.',
      exact: mA(I),
      sig: 3,
      unit: 'mA',
      current: true,
      errors: both
        ? [
            { value: mA((E - Vk) / (R1 + R2)), mistake: 'Ignored D₂’s branch', why: 'D₂ also has its p side toward J, so it conducts too.', key: true, misconceptionId: 'blocked-branch-ignored' },
            { value: mA(E / (R1 + par)), mistake: 'Left out the forward voltage', why: 'Each conducting diode keeps 0.7 V across itself.', misconceptionId: 'forgot-knee' },
            { value: mA((E - 2 * Vk) / (R1 + par)), mistake: 'Subtracted both diodes’ forward voltages', why: 'The diodes are in parallel branches: the loop through either branch meets only one of them.', misconceptionId: 'one-drop-series' },
          ]
        : [
            { value: mA((E - Vk) / (R1 + par)), mistake: 'Let D₂’s branch carry current', why: 'D₂ has its n side toward J: it is reverse biased and blocks.', key: true, misconceptionId: 'reverse-conducts' },
            { value: mA(E / (R1 + R2)), mistake: 'Left out the forward voltage', why: 'D₁ conducts and keeps 0.7 V across itself.', misconceptionId: 'forgot-knee' },
            { value: mA((E - Vk) / (R1 + R2 + R3)), mistake: 'Put all three resistors in series', why: 'R₂ and R₃ are in different branches from J; only D₁’s branch carries the current.', misconceptionId: 'blocked-branch-ignored' },
          ],
    });
  },
  verify: (q) => {
    const [E, R1, R2, R3, Vk] = readNumbers(q.prompt.replace(/D₁|D₂/g, ''));
    const d2Forward = /D₂ with its p side toward/.test(q.prompt);
    const r = diodeCircuit({
      elements: [
        { kind: 'V', id: 'E', pos: 'p', neg: '0', volts: E! },
        { kind: 'R', id: 'R1', a: 'p', b: 'J', ohms: R1! },
        { kind: 'R', id: 'R2', a: 'a', b: '0', ohms: R2! },
        { kind: 'R', id: 'R3', a: 'b', b: '0', ohms: R3! },
      ],
      diodes: [
        { id: 'D1', anode: 'J', cathode: 'a', model: { knee: Vk! } },
        d2Forward ? { id: 'D2', anode: 'J', cathode: 'b', model: { knee: Vk! } } : { id: 'D2', anode: 'b', cathode: 'J', model: { knee: Vk! } },
      ],
    });
    return agrees(q, mA(Math.abs(r.elements.R1!.current)));
  },
};

const BIAS = {
  forward: 'Forward biased, and it conducts',
  reverse: 'Reverse biased, and it does not conduct',
  forwardOff: 'Forward biased, but it does not conduct',
  reverseOn: 'Reverse biased, but it conducts',
} as const;

export const biasFromPotentials: Template<McqQuestion> = {
  ...meta('bias-from-potentials', 'diode-bias', 'medium'),
  // v2 (rulings-2-phy12-14 R2-07): in reverse bias, “forward biased but not conducting” no longer repeats the key's
  // “read the bias the wrong way round”, which leads to “forward biased, and it conducts”.
  version: 2,
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const levels = [-10, -8, -6, -5, -4, -3, -2, 0, 2, 3, 4, 5, 6, 8, 10];
    const Vp = rng.pick(levels);
    const Vn = rng.pick(levels);
    if (Math.abs(Vp - Vn) < 2) return null;
    const forward = Vp > Vn;
    const signed = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
    const bothNegative = Vp < 0 && Vn < 0;
    return mcq(rng, {
      prompt: `The p side of a silicon diode is joined to a point held at a potential of ${signed(Vp)} V, and its n side, through a 1000 Ω resistor, to a point held at ${signed(Vn)} V. ${knee('silicon', SILICON.knee)} How is the diode biased, and does it conduct?`,
      hints: ['Compare the two potentials: which side of the junction is higher?', 'Forward bias means the p side is at the higher potential, whatever the signs.'],
      working: [
        { title: 'Compare', text: `The p side is at ${signed(Vp)} V and the n side’s end at ${signed(Vn)} V, so the p side is ${forward ? 'higher' : 'lower'}.` },
        { title: 'Answer', text: forward ? `Forward biased by ${Math.abs(Vp - Vn)} V, more than 0.7 V, so it conducts.` : 'Reverse biased, so in this model it passes no current.' },
      ],
      explanation: 'Only the difference matters: a p side at −2 V is forward biased against an n side at −5 V.',
      correct: forward ? BIAS.forward : BIAS.reverse,
      errors: forward
        ? [
            { value: BIAS.reverse, mistake: bothNegative ? 'Judged the bias by the negative signs' : 'Read the bias the wrong way round', why: 'Forward bias needs the p side higher than the n side, which it is here.', key: true, misconceptionId: 'bias-by-sign' },
            { value: BIAS.forwardOff, mistake: 'Thought the diode needs more voltage to conduct', why: `${Math.abs(Vp - Vn)} V is well above the 0.7 V forward voltage.`, misconceptionId: 'bias-needs-more' },
            { value: BIAS.reverseOn, mistake: 'Mixed up the bias with conduction', why: 'A reverse-biased diode blocks; this one is forward biased.', misconceptionId: 'bias-reverse-conducts' },
          ]
        : [
            { value: BIAS.forward, mistake: Vp > 0 || bothNegative ? 'Judged the bias by one potential alone' : 'Read the bias the wrong way round', why: 'The n side is at the higher potential, so the junction is reverse biased.', key: true, misconceptionId: 'bias-by-sign' },
            { value: BIAS.reverseOn, mistake: 'Let a reverse-biased diode conduct', why: 'Reverse bias raises the barrier; this model has no reverse current.', misconceptionId: 'bias-reverse-conducts' },
            { value: BIAS.forwardOff, mistake: 'Called it forward biased, then thought it too weakly biased to conduct', why: `The n side is ${Math.abs(Vp - Vn)} V higher: the junction is reverse biased, and that, not the size of the voltage, is why it does not conduct.`, misconceptionId: 'bias-by-sign' },
          ],
    });
  },
  verify: (q) => {
    const [Vp, R, Vn, Vk] = readNumbers(q.prompt);
    const r = diodeCircuit({
      elements: [
        { kind: 'V', id: 'Vp', pos: 'p', neg: '0', volts: Vp! },
        { kind: 'R', id: 'R', a: 'n', b: 'c', ohms: R! },
        { kind: 'V', id: 'Vn', pos: 'c', neg: '0', volts: Vn! },
      ],
      diodes: [{ id: 'D', anode: 'p', cathode: 'n', model: { knee: Vk! } }],
    });
    const forward = r.nodeVoltages.p! > r.nodeVoltages.c!;
    const on = r.states.D === 'on';
    const text = chosen(q);
    return text === (forward ? (on ? BIAS.forward : BIAS.forwardOff) : on ? BIAS.reverseOn : BIAS.reverse);
  },
};

export const diodeTemplates: Template[] = [
  seriesIdeal,
  seriesKnee,
  resistorVoltage,
  reverseSeries,
  reverseDiodeVoltage,
  limitingResistor,
  forwardDrop,
  dynamicResistance,
  twoDiodesSeries,
  opposedDiodes,
  parallelBranches,
  biasFromPotentials,
] as Template[];
