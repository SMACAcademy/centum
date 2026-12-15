import type { CircuitFigure, Difficulty, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { diodeCircuit, rectifier } from '@centum/modern-sim';
import { CBSE_ADV, CHAPTER, IDEAL, IDEAL_ALL, SILICON, agrees, chosen, knee, mcq, n, numeric, readNumbers, show } from './kit';

/**
 * Rectifiers (concepts `half-wave` and `full-wave`, reprint 14.7): the half-wave rectifier and the centre-tap
 * full-wave rectifier the syllabus draws. Every answer is re-solved by @centum/modern-sim: `rectifier` samples the
 * circuit over one cycle (its pulses, output frequency, peak output, which diode conducts in each half-cycle and the
 * output's sign), and `diodeCircuit` solves it at the instant of the input's peak for the reverse voltage on a
 * diode. No input frequency is 50 Hz, so no item repeats the reprint's exercise.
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

const FREQUENCIES = [60, 100, 120, 200, 250, 400, 500, 1000] as const;
const PEAKS = [5, 6, 9, 10, 12, 15, 18, 20, 24] as const;
const SQRT2 = Math.SQRT2;

const halfWaveFigure = (reversed: boolean, labels: Record<string, string>, summary: string): CircuitFigure => ({
  type: 'circuit',
  scene: 'half-wave',
  params: { reversed: reversed ? 1 : 0 },
  labels: { Vin: 'AC input', D: 'D', RL: 'R_L', ...labels },
  ariaSummary: summary,
});
const fullWaveFigure = (reversed: boolean, labels: Record<string, string>, summary: string): CircuitFigure => ({
  type: 'circuit',
  scene: 'full-wave',
  params: { reversed: reversed ? 1 : 0 },
  labels: { Vin: 'AC input', A: 'A', B: 'B', CT: 'Centre tap', D1: 'D₁', D2: 'D₂', RL: 'R_L', ...labels },
  ariaSummary: summary,
});

export const halfWaveFrequency: Template<NumericQuestion> = {
  ...meta('half-wave-frequency', 'half-wave', 'easy'),
  // v2 (rulings-2-phy12-14 R2-09): the answer is shown as the whole number the convention asks for (was 60.0 Hz).
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const f = rng.pick(FREQUENCIES);
    return numeric({
      prompt: `A half-wave rectifier is fed an alternating voltage of frequency ${f} Hz. ${IDEAL} What is the frequency of the output pulses, in Hz?`,
      hints: ['How many pulses does the load get in one cycle of the input?'],
      working: [
        { title: 'Pulses', text: 'The diode conducts in one half of each cycle only: one pulse a cycle.' },
        { title: 'Answer', text: `$f_{out} = f = ${f}\\,\\text{Hz}$` },
      ],
      explanation: 'A half-wave rectifier passes one half-cycle and blocks the other, so the pulses repeat once a cycle, at the input frequency.',
      exact: f,
      sig: String(f).length,
      conventions: ['Give the answer as a whole number.'],
      unit: 'Hz',
      errors: [
        { value: 2 * f, mistake: 'Doubled the frequency', why: 'Only one half-cycle in each cycle gives a pulse in a half-wave rectifier; doubling belongs to full-wave.', key: true, misconceptionId: 'half-wave-doubles' },
        { value: f / 2, mistake: 'Halved the frequency', why: 'The output has one pulse in every cycle of the input, so the pulses repeat at the input frequency.', misconceptionId: 'half-wave-halves' },
      ],
    });
  },
  verify: (q) => {
    const [f] = readNumbers(q.prompt);
    return agrees(q, rectifier({ kind: 'half-wave', peak: 10, frequency: f!, samples: 72 }).outputFrequency);
  },
};

export const fullWaveFrequency: Template<NumericQuestion> = {
  ...meta('full-wave-frequency', 'full-wave', 'easy'),
  // v2 (rulings-2-phy12-14 R2-09): the answer is shown as the whole number the convention asks for (was 120.0 Hz).
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const f = rng.pick(FREQUENCIES);
    return numeric({
      prompt: `A centre-tap full-wave rectifier is fed an alternating voltage of frequency ${f} Hz. ${IDEAL_ALL} What is the frequency of the output pulses, in Hz?`,
      hints: ['Each diode gives one pulse a cycle, in its own half-cycle.'],
      working: [
        { title: 'Pulses', text: 'D₁ conducts in one half-cycle and D₂ in the other: two pulses a cycle, both the same way through the load.' },
        { title: 'Answer', text: `$f_{out} = 2f = 2\\times${f} = ${2 * f}\\,\\text{Hz}$` },
      ],
      explanation: 'Full-wave rectification turns both half-cycles into pulses the same way, so the output ripples at twice the input frequency.',
      exact: 2 * f,
      sig: String(2 * f).length,
      conventions: ['Give the answer as a whole number.'],
      unit: 'Hz',
      errors: [
        { value: f, mistake: 'Gave the input frequency', why: 'Both half-cycles give a pulse, so there are two pulses in every cycle.', key: true, misconceptionId: 'full-wave-same-frequency' },
        { value: f / 2, mistake: 'Halved the frequency', why: 'Each diode conducts once a cycle, so the pulses come twice as often as the cycles, not half as often.', misconceptionId: 'full-wave-same-frequency' },
        { value: 4 * f, mistake: 'Counted four pulses a cycle', why: 'Two diodes, each conducting once a cycle, give two pulses.', misconceptionId: 'full-wave-same-frequency' },
      ],
    });
  },
  verify: (q) => {
    const [f] = readNumbers(q.prompt);
    return agrees(q, rectifier({ kind: 'centre-tap', peak: 10, frequency: f!, samples: 72 }).outputFrequency);
  },
};

export const pulseInterval: Template<NumericQuestion> = {
  ...meta('pulse-interval', 'full-wave', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const f = rng.pick([60, 100, 120, 200, 250, 400, 500] as const);
    const ms = 1000 / (2 * f);
    return numeric({
      prompt: `A centre-tap full-wave rectifier is fed an alternating voltage of frequency ${f} Hz. ${IDEAL_ALL} How long is it from the start of one output pulse to the start of the next, in ms?`,
      hints: ['How many pulses are there in each cycle?', 'The time per cycle is 1/f.'],
      working: [
        { title: 'Pulses', text: 'Two pulses a cycle, one from each diode.' },
        { title: 'Formula', text: '$t = \\dfrac{T}{2} = \\dfrac{1}{2f}$' },
        { title: 'Answer', text: `$t = \\dfrac{1}{2\\times${f}}\\,\\text{s} = ${show(ms, 3).tex}\\,\\text{ms}$` },
      ],
      explanation: 'One pulse every half-cycle: the pulses come at twice the input frequency.',
      exact: ms,
      sig: 3,
      unit: 'ms',
      unitChoices: ['ms', 's'],
      errors: [
        { value: 1000 / f, mistake: 'Took one pulse a cycle', why: 'That is the half-wave output; in a full-wave rectifier each half-cycle gives a pulse.', key: true, misconceptionId: 'full-wave-same-frequency' },
        { value: 1000 / (4 * f), mistake: 'Took a quarter of the cycle', why: 'Each pulse lasts a whole half-cycle.', misconceptionId: 'full-wave-same-frequency' },
        { value: 1 / (2 * f), mistake: 'Gave the time in seconds', why: 'Multiply seconds by 1000 for milliseconds.', misconceptionId: 'fw-ms-slip' },
      ],
    });
  },
  verify: (q) => {
    const [f] = readNumbers(q.prompt);
    return agrees(q, 1000 / rectifier({ kind: 'centre-tap', peak: 10, frequency: f!, samples: 72 }).outputFrequency);
  },
};

export const pulsesInTime: Template<NumericQuestion> = {
  ...meta('pulses-in-time', 'full-wave', 'medium'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const f = rng.pick([60, 100, 120, 200, 250] as const);
    const t = rng.pick([0.1, 0.2, 0.5, 2, 3] as const);
    const count = Math.round(2 * f * t);
    return numeric({
      prompt: `A centre-tap full-wave rectifier is fed an alternating voltage of frequency ${f} Hz. ${IDEAL_ALL} How many output pulses does the load receive in ${t} s?`,
      hints: ['First count the cycles in that time: f × t.', 'Each cycle gives two pulses.'],
      working: [
        { title: 'Cycles', text: `$N_{cycles} = f t = ${f}\\times${t} = ${n(f * t)}$` },
        { title: 'Answer', text: `Two pulses a cycle: $N = 2\\times${n(f * t)} = ${count}$` },
      ],
      explanation: 'Counting pulses is counting half-cycles: a full-wave rectifier sends one through the load for each.',
      exact: count,
      sig: String(count).length,
      conventions: ['Give the answer as a whole number.'],
      unit: '1',
      errors: [
        { value: Math.round(f * t), mistake: 'Counted one pulse a cycle', why: 'Both half-cycles give a pulse in a full-wave rectifier.', key: true, misconceptionId: 'full-wave-same-frequency' },
        { value: Math.round(4 * f * t), mistake: 'Counted four pulses a cycle', why: 'Two diodes, each conducting once a cycle.', misconceptionId: 'full-wave-same-frequency' },
      ],
    });
  },
  verify: (q) => {
    const [f, t] = readNumbers(q.prompt);
    return agrees(q, rectifier({ kind: 'centre-tap', peak: 10, frequency: f!, samples: 72 }).pulsesPerCycle * f! * t!);
  },
};

export const halfWavePeak: Template<NumericQuestion> = {
  ...meta('half-wave-peak', 'half-wave', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const Vm = rng.pick(PEAKS);
    const out = Vm - SILICON.knee;
    return numeric({
      prompt: `A half-wave rectifier uses a silicon diode, and the transformer’s secondary gives a peak voltage of ${Vm} V. ${knee('silicon', SILICON.knee)} What is the peak voltage across the load, in V?`,
      figure: halfWaveFigure(false, { X: 'X', Y: 'Y', Vout: 'Output' }, 'A transformer feeds a diode D and a load resistor R_L in series; the output is taken across R_L between X and Y.'),
      hints: ['When the diode conducts it keeps its forward voltage; the load gets the rest.'],
      working: [
        { title: 'Formula', text: '$V_{out,\\,peak} = V_m - V_D$' },
        { title: 'Substitute', text: `$V_{out,\\,peak} = ${Vm} - 0.7$` },
        { title: 'Answer', text: `$V_{out,\\,peak} = ${show(out, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'At the top of the input half-cycle the conducting diode still takes its forward voltage, so the output peak is a little below the input peak.',
      exact: out,
      sig: 3,
      unit: 'V',
      errors: [
        { value: Vm, mistake: 'Left out the diode’s forward voltage', why: 'The conducting silicon diode keeps 0.7 V across itself even at the peak.', key: true, misconceptionId: 'peak-ignores-drop' },
        { value: Vm + SILICON.knee, mistake: 'Added the forward voltage', why: 'The diode’s voltage is taken off the input, not added.', misconceptionId: 'peak-ignores-drop' },
        { value: out / SQRT2, mistake: 'Gave the rms value', why: 'The question asks for the peak.', misconceptionId: 'hw-rms-as-peak' },
      ],
    });
  },
  verify: (q) => {
    const [Vm, Vk] = readNumbers(q.prompt);
    return agrees(q, rectifier({ kind: 'half-wave', peak: Vm!, diode: { knee: Vk! }, samples: 72 }).peakOutput, 1e-5);
  },
};

export const centreTapPeak: Template<NumericQuestion> = {
  ...meta('centre-tap-peak', 'full-wave', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const Vs = rng.pick([12, 16, 18, 20, 24, 30, 36] as const);
    const ideal = rng.bool(0.4);
    const Vk = ideal ? 0 : SILICON.knee;
    const out = Vs / 2 - Vk;
    return numeric({
      prompt: `In a centre-tap full-wave rectifier the whole secondary, from end A to end B, has a peak voltage of ${Vs} V. ${ideal ? IDEAL_ALL : knee('silicon', Vk, true)} What is the peak voltage across the load, in V?`,
      figure: fullWaveFigure(false, { X: 'X', Y: 'Y', Vout: 'Output' }, 'A centre-tapped secondary with ends A and B feeds diodes D₁ and D₂, whose outputs join at X; the load R_L is between X and the centre tap.'),
      hints: ['Each diode works from one half of the secondary, between an end and the centre tap.', ideal ? 'An ideal diode takes no voltage when it conducts.' : 'The conducting diode keeps 0.7 V.'],
      working: [
        { title: 'Half the secondary', text: `Each half has peak $\\dfrac{${Vs}}{2} = ${n(Vs / 2)}\\,\\text{V}$` },
        { title: 'Formula', text: ideal ? '$V_{out,\\,peak} = \\dfrac{V_s}{2}$' : '$V_{out,\\,peak} = \\dfrac{V_s}{2} - V_D$' },
        { title: 'Answer', text: `$V_{out,\\,peak} = ${show(out, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The centre tap gives full-wave output, but each diode only ever sees half the secondary: that is the price of this circuit.',
      exact: out,
      sig: 3,
      unit: 'V',
      errors: ideal
        ? [
            { value: Vs, mistake: 'Used the whole secondary', why: 'The load is between one end and the centre tap: it gets half the secondary’s voltage.', key: true, misconceptionId: 'whole-secondary' },
            { value: Vs / 2 - SILICON.knee, mistake: 'Took 0.7 V off an ideal diode', why: 'An ideal diode has no voltage across it when it conducts.', misconceptionId: 'ct-ideal-drop' },
            { value: Vs / 4, mistake: 'Halved twice', why: 'Halve once: each diode works from half the secondary.', misconceptionId: 'whole-secondary' },
          ]
        : [
            { value: Vs - Vk, mistake: 'Used the whole secondary', why: 'The load is between one end and the centre tap: it gets half the secondary’s voltage.', key: true, misconceptionId: 'whole-secondary' },
            { value: Vs / 2, mistake: 'Left out the forward voltage', why: 'The conducting diode keeps 0.7 V across itself.', misconceptionId: 'ct-ignores-drop' },
            { value: Vs / 2 - 2 * Vk, mistake: 'Subtracted two forward voltages', why: 'Only one diode conducts at a time in the centre-tap circuit.', misconceptionId: 'both-diodes-conduct' },
          ],
    });
  },
  verify: (q) => {
    const [Vs, Vk] = readNumbers(q.prompt);
    // The centre tap splits the secondary into two equal halves: rectifier's `peak` is one half's amplitude.
    return agrees(q, rectifier({ kind: 'centre-tap', peak: Vs! / 2, diode: { knee: Vk ?? 0 }, samples: 72 }).peakOutput, 1e-5);
  },
};

const CONDUCTS = {
  d1xy: 'D₁; current passes through R_L from X to Y',
  d1yx: 'D₁; current passes through R_L from Y to X',
  d2xy: 'D₂; current passes through R_L from X to Y',
  d2yx: 'D₂; current passes through R_L from Y to X',
} as const;

export const conductingDiode: Template<McqQuestion> = {
  ...meta('conducting-diode', 'full-wave', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const reversed = rng.bool(0.35);
    const aPositive = rng.bool();
    const end = aPositive ? 'A' : 'B';
    const d1 = aPositive !== reversed;
    const xy = !reversed;
    const pick = (one: boolean, forward: boolean) => (one ? (forward ? CONDUCTS.d1xy : CONDUCTS.d1yx) : forward ? CONDUCTS.d2xy : CONDUCTS.d2yx);
    return mcq(rng, {
      prompt: `In the centre-tap full-wave rectifier shown, both diodes point ${reversed ? 'toward' : 'away from'} the secondary. Consider the half-cycle in which end ${end} of the secondary is positive with respect to the centre tap. ${IDEAL_ALL} Which diode conducts, and which way does current pass through the load?`,
      figure: fullWaveFigure(reversed, { X: 'X', Y: 'Y' }, `A centre-tapped secondary with ends A and B feeds diodes D₁ and D₂${reversed ? ', both drawn pointing toward the secondary,' : ''} whose other ends join at X; the load R_L is between X and the centre tap Y.`),
      hints: ['A diode conducts when its p side (the arrow’s tail) is at the higher potential.', 'Then follow the current round the loop: through the conducting diode in the direction of its arrow, and through R_L.'],
      working: [
        {
          title: 'Which diode',
          text: `With ${end} positive, the other end is negative. The diodes point ${reversed ? 'toward' : 'away from'} the secondary, so the one joined to the ${reversed ? 'negative' : 'positive'} end, ${d1 ? 'D₁' : 'D₂'}, has its p side at the higher potential and conducts; the other is reverse biased.`,
        },
        {
          title: 'Load',
          text: reversed
            ? 'The current leaves the centre tap, passes through R_L from Y to X, then through the conducting diode to the negative end.'
            : 'The current comes through the conducting diode to X and returns to the centre tap through R_L, from X to Y.',
        },
      ],
      explanation: 'In either half-cycle the current goes through the load the same way: that is what makes the output direct.',
      correct: pick(d1, xy),
      errors: [
        { value: pick(!d1, xy), mistake: 'Picked the diode on the other end', why: `${d1 ? 'D₁' : 'D₂'} is the diode with its p side at the higher potential in this half-cycle.`, key: true, misconceptionId: 'wrong-diode' },
        { value: pick(d1, !xy), mistake: 'Reversed the current in the load', why: 'A conducting diode passes current in the direction of its arrow; follow the loop from it through R_L.', misconceptionId: 'load-current-reverses' },
        { value: pick(!d1, !xy), mistake: 'Took the other diode and the other direction', why: 'Check which diode has its p side at the higher potential, then follow the current.', misconceptionId: 'wrong-diode' },
      ],
    });
  },
  verify: (q) => {
    const reversed = q.figure?.type === 'circuit' && q.figure.params.reversed === 1;
    const r = rectifier({ kind: 'centre-tap', peak: 10, reversed, samples: 72 });
    const aPositive = /end A of the secondary is positive/.test(q.prompt);
    const conducting = aPositive ? r.positiveHalf : r.negativeHalf;
    // The output is X relative to Y: positive means current goes down through the load from X to Y.
    const xy = r.polarity === 'positive';
    const text = chosen(q);
    return conducting.length === 1 && text.startsWith(conducting[0] === 'D1' ? 'D₁' : 'D₂') && text.endsWith(xy ? 'from X to Y' : 'from Y to X');
  },
};

const POLARITY = {
  x: 'X is positive with respect to Y in both half-cycles',
  y: 'Y is positive with respect to X in both half-cycles',
  alternates: 'X is positive in one half-cycle and Y in the other',
  none: 'Neither: the diodes block both half-cycles',
} as const;

export const outputPolarity: Template<McqQuestion> = {
  ...meta('output-polarity', 'full-wave', 'medium'),
  // v2 (rulings-2-phy12-14 R2-07): “turned-round diodes block everything” is offered as that only when they are turned
  // round.
  version: 2,
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const reversed = rng.bool();
    return mcq(rng, {
      prompt: `The centre-tap full-wave rectifier shown has its diodes drawn ${reversed ? 'with their arrows pointing toward the secondary' : 'with their arrows pointing away from the secondary'}. ${IDEAL_ALL} What is the polarity of the output across the load?`,
      figure: fullWaveFigure(reversed, { X: 'X', Y: 'Y' }, `A centre-tapped secondary with ends A and B feeds diodes D₁ and D₂ pointing ${reversed ? 'toward' : 'away from'} the secondary; their other ends join at X, and the load R_L is between X and the centre tap Y.`),
      hints: ['Conventional current leaves a conducting diode on its arrow side (the n side).', 'In which direction does current then pass through R_L?'],
      working: [
        { title: 'Current', text: reversed ? 'Current comes from the centre tap up through R_L to X, then through whichever diode conducts to the negative end.' : 'Current from whichever diode conducts reaches X and returns to the centre tap through R_L.' },
        { title: 'Answer', text: reversed ? 'Current passes from Y to X in the load in both half-cycles, so Y is positive with respect to X.' : 'Current passes from X to Y in the load in both half-cycles, so X is positive with respect to Y.' },
      ],
      explanation: 'Turning both diodes round turns the output round: the rectifier still gives one-way pulses, now of the other sign.',
      correct: reversed ? POLARITY.y : POLARITY.x,
      errors: [
        { value: reversed ? POLARITY.x : POLARITY.y, mistake: 'Followed the current the wrong way', why: 'A conducting diode passes current from its p side to its n side, in the direction of its arrow.', key: true, misconceptionId: 'load-current-reverses' },
        { value: POLARITY.alternates, mistake: 'Let the output alternate', why: 'Each half-cycle has its own diode, and both send current the same way through the load.', misconceptionId: 'output-alternates' },
        reversed
          ? { value: POLARITY.none, mistake: 'Thought turned-round diodes block everything', why: 'In each half-cycle one of the two diodes is forward biased.', misconceptionId: 'output-alternates' }
          : { value: POLARITY.none, mistake: 'Thought the two diodes, joined n side to n side, block each other', why: 'They are not in series with each other: in each half-cycle one of them is forward biased and conducts.', misconceptionId: 'output-alternates' },
      ],
    });
  },
  verify: (q) => {
    const reversed = q.figure?.type === 'circuit' && q.figure.params.reversed === 1;
    const r = rectifier({ kind: 'centre-tap', peak: 10, reversed, samples: 72 });
    const expected = r.polarity === 'positive' ? POLARITY.x : r.polarity === 'negative' ? POLARITY.y : POLARITY.none;
    return chosen(q) === expected;
  },
};

const HALF = {
  x: 'In one half-cycle only, with X positive with respect to Y',
  y: 'In one half-cycle only, with Y positive with respect to X',
  both: 'In both half-cycles, with X positive with respect to Y',
  alternate: 'In both half-cycles, with X and Y taking turns to be positive',
} as const;

export const halfWaveReversed: Template<McqQuestion> = {
  ...meta('half-wave-reversed', 'half-wave', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const reversed = rng.bool();
    return mcq(rng, {
      prompt: `In the half-wave rectifier shown, the diode points ${reversed ? 'back toward the secondary' : 'away from the secondary, toward X'}. ${IDEAL} When does current pass through the load, and what is the polarity of X with respect to Y then?`,
      figure: halfWaveFigure(reversed, { X: 'X', Y: 'Y' }, `A transformer feeds a diode D, pointing ${reversed ? 'toward the secondary' : 'toward X'}, and a load resistor R_L between X and Y.`),
      hints: ['The single diode conducts only in the half-cycle that forward biases it.', 'Conventional current leaves the diode on its arrow side.'],
      working: [
        { title: 'When', text: 'One diode conducts in only one half-cycle; in the other it is reverse biased and the output is zero.' },
        { title: 'Polarity', text: reversed ? 'The current comes up through R_L from Y to X and into the diode, so Y is positive.' : 'The current leaves the diode at X and passes down through R_L to Y, so X is positive.' },
      ],
      explanation: 'A half-wave rectifier gives one pulse a cycle; which terminal is positive depends only on which way the diode points.',
      correct: reversed ? HALF.y : HALF.x,
      errors: [
        { value: reversed ? HALF.x : HALF.y, mistake: 'Followed the current the wrong way', why: 'A conducting diode passes current in the direction of its arrow.', key: true, misconceptionId: 'hw-wrong-polarity' },
        { value: HALF.both, mistake: 'Let both half-cycles through', why: 'With one diode, the other half-cycle reverse biases it and nothing passes.', misconceptionId: 'output-both-halves' },
        { value: HALF.alternate, mistake: 'Let the output alternate', why: 'The diode blocks one half-cycle entirely; it does not pass it the other way.', misconceptionId: 'output-both-halves' },
      ],
    });
  },
  verify: (q) => {
    const reversed = q.figure?.type === 'circuit' && q.figure.params.reversed === 1;
    const r = rectifier({ kind: 'half-wave', peak: 10, reversed, samples: 72 });
    if (r.pulsesPerCycle !== 1) return chosen(q) === HALF.both;
    return chosen(q) === (r.polarity === 'positive' ? HALF.x : HALF.y);
  },
};

export const breakdownRating: Template<NumericQuestion> = {
  ...meta('breakdown-rating', 'half-wave', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const mains = rng.pick([220, 230, 240] as const);
    const ratio = rng.pick([4, 5, 8, 10, 12, 15, 20] as const);
    const rms = mains / ratio;
    const Vm = rms * SQRT2;
    return numeric({
      prompt: `A transformer with turns ratio ${ratio}:1 steps down ${mains} V (rms) mains for a half-wave rectifier. ${IDEAL} In the half-cycle when the diode blocks, what is the largest reverse voltage across it, in V? (The diode’s reverse breakdown voltage must be more than this.)`,
      hints: ['The secondary’s rms voltage is the mains voltage divided by the turns ratio.', 'Peak = √2 × rms. When the diode blocks, there is no current, so the whole secondary voltage is across it.'],
      working: [
        { title: 'Secondary', text: `$V_{rms} = \\dfrac{${mains}}{${ratio}} = ${show(rms, 4).tex}\\,\\text{V}$, so $V_m = \\sqrt{2}\\times${show(rms, 4).tex} = ${show(Vm, 4).tex}\\,\\text{V}$` },
        { title: 'Blocking', text: 'With no current the load has no voltage, so the diode takes the whole secondary voltage: its largest value is $V_m$.' },
        { title: 'Answer', text: `$V_{reverse,\\,max} = ${show(Vm, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'A rectifier diode must withstand the peak of the half-cycle it blocks, or it breaks down and conducts backwards.',
      exact: Vm,
      sig: 3,
      unit: 'V',
      errors: [
        { value: rms, mistake: 'Used the rms value', why: 'The diode has to withstand the peak, which is √2 times the rms value.', key: true, misconceptionId: 'rms-as-peak' },
        { value: 2 * Vm, mistake: 'Doubled the peak', why: 'In the half-wave circuit the blocking diode faces one secondary’s peak, not twice it.', misconceptionId: 'piv-twice' },
        { value: mains * SQRT2, mistake: 'Used the mains peak', why: 'The diode is on the secondary side: divide by the turns ratio.', misconceptionId: 'primary-for-secondary' },
      ],
    });
  },
  verify: (q) => {
    const [ratio, , mains] = readNumbers(q.prompt);
    const Vm = (mains! / ratio!) * SQRT2;
    // At the negative peak of the secondary the half-wave circuit is solved directly: the diode's anode-to-cathode voltage.
    const r = diodeCircuit({
      elements: [
        { kind: 'V', id: 'S', pos: 'in', neg: '0', volts: -Vm },
        { kind: 'R', id: 'RL', a: 'out', b: '0', ohms: 1000 },
      ],
      diodes: [{ id: 'D', anode: 'in', cathode: 'out' }],
    });
    return r.states.D === 'off' && agrees(q, -r.voltages.D!);
  },
};

const LOADS = [100, 200, 250, 400, 500, 1000] as const;

export const halfWaveLoadCurrent: Template<NumericQuestion> = {
  ...meta('half-wave-load-current', 'half-wave', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const rms = rng.pick([6, 9, 10, 12, 15, 18] as const);
    const R = rng.pick(LOADS);
    const Vm = rms * SQRT2;
    const I = (Vm - SILICON.knee) / R;
    return numeric({
      prompt: `A half-wave rectifier with a silicon diode feeds a ${R} Ω load from a secondary of ${rms} V (rms). ${knee('silicon', SILICON.knee)} What is the peak current through the load, in mA?`,
      figure: halfWaveFigure(false, { X: 'X', Y: 'Y', RL: `${R} Ω` }, 'A transformer feeds a diode D and a load resistor R_L in series; the output is taken across R_L between X and Y.'),
      hints: ['First turn the rms voltage into the peak: multiply by √2.', 'At the peak, the load has V_m − 0.7 V across it.'],
      working: [
        { title: 'Peak input', text: `$V_m = \\sqrt{2}\\times${rms} = ${show(Vm, 4).tex}\\,\\text{V}$` },
        { title: 'Formula', text: '$I_{peak} = \\dfrac{V_m - V_D}{R_L}$' },
        { title: 'Substitute', text: `$I_{peak} = \\dfrac{${show(Vm, 4).tex} - 0.7}{${R}}\\,\\text{A}$` },
        { title: 'Answer', text: `$I_{peak} = ${show(I * 1000, 3).tex}\\,\\text{mA}$` },
      ],
      explanation: 'Rms values describe the transformer; peaks decide what the diode and load see at the top of each pulse.',
      exact: I * 1000,
      sig: 3,
      unit: 'mA',
      current: true,
      errors: [
        { value: ((rms - SILICON.knee) / R) * 1000, mistake: 'Used the rms value as the peak', why: 'The peak is √2 times the rms value.', key: true, misconceptionId: 'rms-as-peak' },
        { value: (Vm / R) * 1000, mistake: 'Left out the forward voltage', why: 'The conducting diode keeps 0.7 V across itself.', misconceptionId: 'peak-ignores-drop' },
        { value: I, mistake: 'Gave the current in amperes', why: 'Multiply by 1000 for milliamperes.', misconceptionId: 'hw-ma-slip' },
      ],
    });
  },
  verify: (q) => {
    const [R, rms, Vk] = readNumbers(q.prompt);
    const r = rectifier({ kind: 'half-wave', peak: rms! * SQRT2, load: R!, diode: { knee: Vk! }, samples: 72 });
    return agrees(q, (r.peakOutput / R!) * 1000, 1e-5);
  },
};

export const centreTapLoadCurrent: Template<NumericQuestion> = {
  ...meta('centre-tap-load-current', 'full-wave', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const rms = rng.pick([12, 18, 20, 24, 30, 36] as const);
    const R = rng.pick(LOADS);
    const half = (rms * SQRT2) / 2;
    const I = (half - SILICON.knee) / R;
    return numeric({
      prompt: `A centre-tap full-wave rectifier with silicon diodes feeds a ${R} Ω load. The whole secondary, from end A to end B, gives ${rms} V (rms). ${knee('silicon', SILICON.knee, true)} What is the peak current through the load, in mA?`,
      figure: fullWaveFigure(false, { X: 'X', Y: 'Y', RL: `${R} Ω` }, 'A centre-tapped secondary with ends A and B feeds diodes D₁ and D₂, whose outputs join at X; the load is between X and the centre tap Y.'),
      hints: ['Each diode works from half the secondary.', 'Peak of each half = √2 × rms ÷ 2; the conducting diode keeps 0.7 V.'],
      working: [
        { title: 'Half the secondary', text: `$V_m = \\dfrac{\\sqrt{2}\\times${rms}}{2} = ${show(half, 4).tex}\\,\\text{V}$` },
        { title: 'Formula', text: '$I_{peak} = \\dfrac{V_m - V_D}{R_L}$' },
        { title: 'Substitute', text: `$I_{peak} = \\dfrac{${show(half, 4).tex} - 0.7}{${R}}\\,\\text{A}$` },
        { title: 'Answer', text: `$I_{peak} = ${show(I * 1000, 3).tex}\\,\\text{mA}$` },
      ],
      explanation: 'The load sits between one end of the secondary and the centre tap, so each pulse is driven by half the secondary’s voltage.',
      exact: I * 1000,
      sig: 3,
      unit: 'mA',
      current: true,
      errors: [
        { value: ((rms * SQRT2 - SILICON.knee) / R) * 1000, mistake: 'Used the whole secondary', why: 'The load is between one end and the centre tap: half the secondary.', key: true, misconceptionId: 'whole-secondary' },
        { value: ((rms / 2 - SILICON.knee) / R) * 1000, mistake: 'Used the rms value as the peak', why: 'Peak = √2 × rms.', misconceptionId: 'fw-rms-as-peak' },
        { value: (half / R) * 1000, mistake: 'Left out the forward voltage', why: 'The conducting diode keeps 0.7 V across itself.', misconceptionId: 'ct-ignores-drop' },
      ],
    });
  },
  verify: (q) => {
    const [R, rms, Vk] = readNumbers(q.prompt);
    // The centre tap splits the secondary into two equal halves: rectifier's `peak` is one half's amplitude.
    const r = rectifier({ kind: 'centre-tap', peak: (rms! * SQRT2) / 2, load: R!, diode: { knee: Vk! }, samples: 72 });
    return agrees(q, (r.peakOutput / R!) * 1000, 1e-5);
  },
};

export const rectifierTemplates: Template[] = [
  halfWaveFrequency,
  halfWavePeak,
  halfWaveReversed,
  breakdownRating,
  halfWaveLoadCurrent,
  fullWaveFrequency,
  pulseInterval,
  pulsesInTime,
  centreTapPeak,
  conductingDiode,
  outputPolarity,
  centreTapLoadCurrent,
] as Template[];
