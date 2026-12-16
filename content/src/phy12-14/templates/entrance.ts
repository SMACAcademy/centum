import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { diodeCircuit, rectifier } from '@centum/modern-sim';
import { CHAPTER, ENTRANCE, IDEAL, IDEAL_ALL, agrees, numeric, readNumbers, show } from './kit';

/**
 * Entrance extras (concept `rectifier-values`, JEE Main only; JEE Advanced has no semiconductor devices): the average (dc) output of an ideal
 * rectifier, V_m/π half-wave and 2V_m/π full-wave, and the largest reverse voltage a centre-tap diode must stand,
 * twice the half-secondary's peak. Neither is in the CBSE syllabus. `rectifier` averages the output over a cycle;
 * `diodeCircuit` solves the centre-tap circuit at the input's peak.
 */

const meta = (name: string) => ({
  id: `${CHAPTER}.${name}`,
  chapterId: CHAPTER,
  conceptId: 'rectifier-values',
  difficulty: 'medium' as const,
  learningStage: 'entrance' as const,
  exams: ENTRANCE,
  version: 1,
});

export const averageOutput: Template<NumericQuestion> = {
  ...meta('average-output'),
  // v2 (rulings-2-phy12-14 R2-07): the half-wave “rms” option was V_m/(2√2), the rms of nothing; it is now the input's
  // rms V_m/√2, as in the full-wave branch.
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const full = rng.bool();
    const Vm = rng.pick([5, 10, 12, 15, 20, 24, 30] as const);
    const avg = ((full ? 2 : 1) * Vm) / Math.PI;
    return numeric({
      prompt: `An ideal ${full ? 'centre-tap full-wave' : 'half-wave'} rectifier gives output pulses of peak ${Vm} V across a resistive load. ${full ? IDEAL_ALL : IDEAL} What is the average (dc) value of the output voltage over a cycle, in V?`,
      hints: ['The mean of one half-sine of peak V_m over its own half-cycle is 2V_m/π.', full ? 'Full-wave: every half-cycle has a pulse.' : 'Half-wave: the other half-cycle gives zero, which halves the mean.'],
      working: [
        { title: 'Formula', text: full ? '$V_{dc} = \\dfrac{2V_m}{\\pi}$' : '$V_{dc} = \\dfrac{V_m}{\\pi}$' },
        { title: 'Substitute', text: `$V_{dc} = \\dfrac{${full ? `2\\times${Vm}` : Vm}}{\\pi}$` },
        { title: 'Answer', text: `$V_{dc} = ${show(avg, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The dc value is the mean over a whole cycle: full-wave output has twice the half-wave mean because no half-cycle is wasted.',
      exact: avg,
      sig: 3,
      unit: 'V',
      errors: full
        ? [
            { value: Vm / Math.PI, mistake: 'Used the half-wave result', why: 'Both half-cycles give a pulse: the mean is 2V_m/π.', key: true, misconceptionId: 'average-half-full' },
            { value: Vm / Math.SQRT2, mistake: 'Gave the rms value of the input', why: 'The dc value is the mean of the pulses, not an rms value.', misconceptionId: 'average-rms' },
            { value: Vm / 2, mistake: 'Took half the peak', why: 'A sine is not a triangle: the mean of a half-sine is 2/π of its peak.', misconceptionId: 'average-is-peak-half' },
          ]
        : [
            { value: (2 * Vm) / Math.PI, mistake: 'Used the full-wave result', why: 'Half the cycle gives no output, which halves the mean: V_m/π.', key: true, misconceptionId: 'average-half-full' },
            { value: Vm / 2, mistake: 'Took half the peak', why: 'A sine is not a triangle: the mean of a half-sine is 2/π of its peak.', misconceptionId: 'average-is-peak-half' },
            { value: Vm / Math.SQRT2, mistake: 'Gave the rms value of the input', why: 'The dc value is the mean of the pulses, not an rms value.', misconceptionId: 'average-rms' },
          ],
    });
  },
  verify: (q) => {
    const [Vm] = readNumbers(q.prompt);
    const kind = /full-wave/.test(q.prompt) ? 'centre-tap' : 'half-wave';
    return agrees(q, rectifier({ kind, peak: Vm!, samples: 720 }).averageOutput, 1e-4);
  },
};

export const centreTapPiv: Template<NumericQuestion> = {
  ...meta('centre-tap-piv'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const Vs = rng.pick([12, 16, 18, 20, 24, 30, 40] as const);
    return numeric({
      prompt: `In a centre-tap full-wave rectifier the whole secondary, from end A to end B, has a peak voltage of ${Vs} V. ${IDEAL_ALL} What is the largest reverse voltage across either diode while it blocks, in V?`,
      hints: ['At the peak, the conducting diode joins the output to one end, and the blocking diode is joined to the other end.', 'The blocking diode then has the whole secondary across it.'],
      working: [
        { title: 'Conducting side', text: `With A at its peak, D₁ conducts and the output is at $+\\dfrac{V_s}{2}$; B is at $-\\dfrac{V_s}{2}$.` },
        { title: 'Blocking diode', text: '$V_{D2} = \\dfrac{V_s}{2} - \\left(-\\dfrac{V_s}{2}\\right) = V_s$' },
        { title: 'Answer', text: `$V_{reverse} = ${show(Vs, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'Each centre-tap diode must stand twice the half-secondary’s peak, the whole secondary: the circuit’s main drawback.',
      exact: Vs,
      sig: 3,
      unit: 'V',
      errors: [
        { value: Vs / 2, mistake: 'Took half the secondary', why: 'The blocking diode has the output (+V_s/2) on one side and the far end (−V_s/2) on the other.', key: true, misconceptionId: 'piv-half' },
        { value: 2 * Vs, mistake: 'Doubled the whole secondary', why: 'The two half-secondaries together make V_s, no more.', misconceptionId: 'piv-half' },
      ],
    });
  },
  verify: (q) => {
    const [Vs] = readNumbers(q.prompt);
    // The secondary at its peak: A at +Vs/2 and B at −Vs/2 from the centre tap (ground), as two equal halves.
    const r = diodeCircuit({
      elements: [
        { kind: 'V', id: 'SA', pos: 'A', neg: '0', volts: Vs! / 2 },
        { kind: 'V', id: 'SB', pos: '0', neg: 'B', volts: Vs! / 2 },
        { kind: 'R', id: 'RL', a: 'out', b: '0', ohms: 1000 },
      ],
      diodes: [
        { id: 'D1', anode: 'A', cathode: 'out' },
        { id: 'D2', anode: 'B', cathode: 'out' },
      ],
    });
    return r.states.D2 === 'off' && agrees(q, -r.voltages.D2!);
  },
};

export const entranceTemplates: Template[] = [averageOutput, centreTapPiv] as Template[];
