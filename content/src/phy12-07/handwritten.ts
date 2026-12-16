import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-7 (plan 2B Task 5): qualitative MCQs and assertion–reason items, derivation steps
 * in order, and long answers in the CBSE layout with marks per point (a 5-mark transformer answer and a 5-mark LCR
 * answer in the style of the 2026-27 sample paper), plus entrance-form items on Q and on LC oscillations. Original
 * wording (ADR 0005). φ is the angle by which the voltage leads the current wherever a sign matters.
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
const JEE_ADV: ExamTag[] = ['jee-adv'];
const id = (k: number) => `hw:${CH}:${String(k).padStart(2, '0')}`;
const common = (k: number, conceptId: string, difficulty: Question['difficulty'], learningStage: Question['learningStage'], marks: number, exams: ExamTag[] = CBSE) => ({
  id: id(k),
  templateId: null,
  chapterId: CH,
  conceptId,
  difficulty,
  learningStage,
  exams,
  marks,
});

const ar = (k: number, conceptId: string, q: Omit<ArQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'prompt' | 'conventions'>): ArQuestion => ({
  ...common(k, conceptId, 'medium', 'board', 1, BOARD_NEET),
  kind: 'ar',
  prompt: 'Read the assertion (A) and the reason (R), then choose the correct option.',
  conventions: [],
  ...q,
});

const IDS = ['a', 'b', 'c', 'd'] as const;

/**
 * An MCQ written with the right answer first; it is moved to position `at` (0–3, from the question number), so
 * answers are spread over a, b, c and d. Option ids, the answer and the errors are relabelled to match.
 */
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, exams: ExamTag[] = CBSE, conventions: string[] = []): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, stage === 'entrance' ? 4 : 1, exams),
    kind: 'mcq',
    conventions,
    ...q,
    options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
    answer: relabel.get(q.answer)!,
    errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
  };
};

const order = (k: number, conceptId: string, marks: number, q: Omit<OrderQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>): OrderQuestion => ({
  ...common(k, conceptId, 'medium', 'board', marks, BOARD),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, conventions: string[] = []): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.', ...conventions],
  ...q,
});

/** Phase B W6: the case study shared by hw:phy12-07:38 to :40. */
const HYDRO = {
  id: 'cs-hill-hydro',
  title: 'Power from a hill stream',
  text: 'A small hydroelectric plant beside a hill stream generates 22 kW at 220 V (rms). An ideal step-up transformer with turns ratio N_p : N_s = 1 : 50 feeds the power into a transmission line of total resistance 1 Ω, which carries it to a step-down transformer in a village below.',
};

export const handwritten: Question[] = [
  ar(1, 'alternating', {
    assertion: 'An alternating current heats a resistor although its average value over a complete cycle is zero.',
    reason: 'The rate of heating is i²R, and i² is never negative.',
    answer: 'A',
    hints: ['What does the heating depend on: i or i²?'],
    working: [{ title: 'Judge each', text: 'Both are true. The current is negative half the time, so its mean is zero, but i² is positive throughout: R explains A.' }],
    explanation: 'This is why AC needs the rms value, the square root of the mean of i².',
    errors: [{ value: 'D', mistake: 'Thought the heating follows the average current, which is zero', why: 'Heating depends on i², whose average is i_m²/2, so both statements are true.', misconceptionId: 'ac-average-zero-no-heat' }],
  }),
  mcq(2, 'rms', 'foundation', {
    prompt: 'Which statement defines the rms value of an alternating current?',
    options: [
      { id: 'a', text: 'The steady current that produces the same heat in a resistor in the same time' },
      { id: 'b', text: 'The average of the current over a complete cycle' },
      { id: 'c', text: 'The average of the current over a half cycle' },
      { id: 'd', text: 'Half the peak value of the current' },
    ],
    answer: 'a',
    hints: ['The ampere for AC is fixed by heating, which does not depend on the direction of the current.'],
    working: [{ title: 'Definition', text: 'rms means the square root of the mean of i²; for heating, it plays the part of a steady current.' }],
    explanation: 'For a sinusoid it is i_m/√2 = 0.707 i_m.',
    errors: [
      { value: 'b', mistake: 'Took the full-cycle average', why: 'That is zero for any sinusoid.', misconceptionId: 'rms-is-mean', key: true },
      { value: 'c', mistake: 'Took the half-cycle average', why: 'That is 2i_m/π ≈ 0.637 i_m, a different average.', misconceptionId: 'rms-is-mean' },
      { value: 'd', mistake: 'Halved the peak', why: 'The factor is 1/√2, not 1/2.', misconceptionId: 'rms-factor-two' },
    ],
  }),
  mcq(3, 'alternating', 'foundation', {
    prompt: 'In a phasor diagram for an AC circuit, what does the length of the current phasor represent?',
    options: [
      { id: 'a', text: 'The peak value of the current' },
      { id: 'b', text: 'The rms value of the current' },
      { id: 'c', text: 'The instantaneous value of the current' },
      { id: 'd', text: 'The direction in which the current flows in the wire' },
    ],
    answer: 'a',
    hints: ['The projection of the turning arrow gives i = i_m sin ωt.'],
    working: [{ title: 'Phasor', text: 'Length = amplitude i_m; vertical projection = instantaneous value.' }],
    explanation: 'A phasor diagram drawn with rms lengths is only scaled by 1/√2; the standard one uses peak values.',
    errors: [
      { value: 'b', mistake: 'Took the length as the rms value', why: 'The projection is i_m sin ωt, so the length is i_m, the peak.', misconceptionId: 'phasor-length-rms', key: true },
      { value: 'c', mistake: 'Took the length as the instantaneous value', why: 'The instantaneous value is the projection, which changes as the arrow turns.', misconceptionId: 'phasor-length-rms' },
      { value: 'd', mistake: 'Took the phasor as a direction in space', why: 'Current is not a vector; the phasor is a drawing aid.', misconceptionId: 'phasor-is-vector' },
    ],
  }),
  ar(4, 'inductor', {
    assertion: 'An ideal inductor lets a steady current pass without any opposition but opposes an alternating current.',
    reason: 'The inductive reactance X_L = 2πfL is zero for f = 0 and grows with frequency.',
    answer: 'A',
    hints: ['What is the frequency of a steady current?'],
    working: [{ title: 'Judge each', text: 'Both are true. A steady current does not change, so there is no back emf: X_L = 0. An alternating current changes all the time: X_L = 2πfL. R explains A.' }],
    explanation: 'That is why a choke is used to block AC while letting DC through.',
    errors: [{ value: 'D', mistake: 'Thought a coil opposes DC', why: 'An ideal coil has no resistance, and a steady current induces no emf: X_L = 0 at f = 0, so both statements are true.', misconceptionId: 'inductor-blocks-dc' }],
  }),
  mcq(5, 'capacitor', 'foundation', {
    prompt: 'How does the reactance of a capacitor change as the frequency of the supply is increased?',
    options: [
      { id: 'a', text: 'It decreases, in inverse proportion to the frequency' },
      { id: 'b', text: 'It increases, in proportion to the frequency' },
      { id: 'c', text: 'It does not change' },
      { id: 'd', text: 'It decreases, in inverse proportion to the square of the frequency' },
    ],
    answer: 'a',
    hints: ['X_C = 1/(2πfC).'],
    working: [{ title: 'Reactance', text: '$X_C = \\dfrac{1}{2\\pi fC} \\propto \\dfrac{1}{f}$' }],
    explanation: 'A capacitor blocks DC and passes high frequencies easily.',
    errors: [
      { value: 'b', mistake: 'Gave a capacitor an inductor’s behaviour', why: 'It is X_L that rises with f; X_C falls.', misconceptionId: 'xc-rises-with-f', key: true },
      { value: 'c', mistake: 'Treated X_C like a resistance', why: 'X_C depends on f.', misconceptionId: 'xc-fixed' },
      { value: 'd', mistake: 'Squared the frequency', why: 'X_C goes as 1/f, not 1/f².', misconceptionId: 'xc-square-f' },
    ],
  }),
  ar(6, 'lcr-series', {
    assertion: 'In a series LCR circuit the sum of the rms voltages across R, L and C can be greater than the rms supply voltage.',
    reason: 'The voltages across R, L and C are not in phase, so they add as phasors and not as numbers.',
    answer: 'A',
    hints: ['V_R is along I, V_L ahead of it and V_C behind it by π/2.'],
    working: [{ title: 'Judge each', text: 'Both are true. $V^2 = V_R^2 + (V_L - V_C)^2$, which is less than $(V_R + V_L + V_C)^2$: R explains A.' }],
    explanation: 'Kirchhoff’s loop rule still holds at every instant; it is only the rms values that do not add.',
    errors: [{ value: 'D', mistake: 'Expected the rms voltages to add up', why: 'They are rms values of voltages out of phase with each other.', misconceptionId: 'voltages-add-arithmetic' }],
  }),
  mcq(7, 'lcr-series', 'practice', {
    prompt: 'In a series LCR circuit X_C is larger than X_L. Which statement is correct?',
    options: [
      { id: 'a', text: 'The circuit is capacitive and the current leads the voltage' },
      { id: 'b', text: 'The circuit is inductive and the current lags the voltage' },
      { id: 'c', text: 'The circuit is capacitive and the current lags the voltage' },
      { id: 'd', text: 'The current is in phase with the voltage' },
    ],
    answer: 'a',
    hints: ['tan φ = (X_L − X_C)/R: which sign is φ here?'],
    working: [{ title: 'Phase', text: '$X_C > X_L$: $V_C$ outweighs $V_L$, so V falls behind I. The current leads.' }],
    explanation: 'The larger reactance decides the character of the circuit.',
    errors: [
      { value: 'b', mistake: 'Took the circuit as inductive', why: 'With X_C > X_L the net reactance is capacitive.', misconceptionId: 'inductive-current-leads', key: true },
      { value: 'c', mistake: 'Gave a capacitive circuit a lagging current', why: 'In a capacitive circuit the current leads, as in a capacitor alone.', misconceptionId: 'inductive-current-leads' },
      { value: 'd', mistake: 'Ignored the net reactance', why: 'Only when X_L = X_C is the current in phase.', misconceptionId: 'ohm-uses-r' },
    ],
  }),
  ar(8, 'resonance', {
    assertion: 'A series RC circuit is in resonance when X_C equals R.',
    reason: 'At resonance the impedance of a series circuit equals its reactance.',
    answer: 'D',
    hints: ['What has to cancel for resonance?', 'What is Z at resonance?'],
    working: [{ title: 'Judge each', text: 'A is false: resonance needs X_L and X_C to cancel, and an RC circuit has no X_L. R is false: at resonance Z equals the resistance, not a reactance.' }],
    explanation: 'Resonance needs both L and C; then Z = R.',
    errors: [
      { value: 'A', mistake: 'Thought an RC circuit can resonate', why: 'Nothing cancels the capacitive reactance.', misconceptionId: 'resonance-rl', key: true },
      { value: 'C', mistake: 'Accepted A', why: 'An RC circuit has no inductive reactance to cancel X_C, so it has no resonance at all; X_C = R only makes φ = 45°.', misconceptionId: 'resonance-rl' },
    ],
  }),
  mcq(9, 'resonance', 'foundation', {
    prompt: 'When a radio is tuned to a station, what is usually changed in its tuning circuit, and why?',
    options: [
      { id: 'a', text: 'The capacitance, so that the circuit’s resonant frequency equals the station’s frequency' },
      { id: 'b', text: 'The resistance, so that the circuit’s resonant frequency equals the station’s frequency' },
      { id: 'c', text: 'The capacitance, so that the circuit’s impedance becomes zero' },
      { id: 'd', text: 'The aerial, so that only one station’s signal is picked up' },
    ],
    answer: 'a',
    hints: ['f₀ = 1/(2π√(LC)).'],
    working: [{ title: 'Tuning', text: 'Changing C moves f₀; at f₀ = the station’s frequency, that signal drives the largest current.' }],
    explanation: 'The aerial picks up every station; resonance picks one out.',
    errors: [
      { value: 'b', mistake: 'Thought R sets the resonant frequency', why: 'f₀ depends only on L and C; R sets the height of the peak.', misconceptionId: 'any-lc-resonant', key: true },
      { value: 'c', mistake: 'Took Z as zero at resonance', why: 'At resonance Z = R.', misconceptionId: 'resonance-z-zero' },
      { value: 'd', mistake: 'Credited the aerial with the choice', why: 'The aerial drives the tuning circuit at every frequency at once.', misconceptionId: 'any-lc-resonant' },
    ],
  }),
  ar(10, 'ac-power', {
    assertion: 'A pure inductor connected to an AC source takes no average power from it.',
    reason: 'In a pure inductor the current lags the voltage by π/2, so the power factor cos φ is zero.',
    answer: 'A',
    hints: ['P = VI cos φ.'],
    working: [{ title: 'Judge each', text: 'Both are true, and with φ = π/2, P = VI cos(π/2) = 0: R explains A.' }],
    explanation: 'The coil stores energy for a quarter cycle and returns it in the next.',
    errors: [{ value: 'D', mistake: 'Thought a coil takes power', why: 'A pure coil has no resistance; P = VI cos 90° = 0, so both statements are true.', misconceptionId: 'power-in-reactance' }],
  }),
  mcq(11, 'ac-power', 'practice', {
    prompt: 'An electric heater is labelled 2 kW, 230 V. What does the 2 kW refer to?',
    options: [
      { id: 'a', text: 'The average power it takes on 230 V rms mains' },
      { id: 'b', text: 'The peak value of its power on 230 V rms mains' },
      { id: 'c', text: 'Its power on a 230 V peak supply' },
      { id: 'd', text: 'The power it would take on a 230 V DC supply only' },
    ],
    answer: 'a',
    hints: ['Ratings are given for normal use on the mains.'],
    working: [{ title: 'Rating', text: 'The power rating of an AC appliance is its average power; the 230 V is an rms value.' }],
    explanation: 'For a resistive heater the average power is V²/R with V rms; the instantaneous power swings between 0 and twice that.',
    errors: [
      { value: 'b', mistake: 'Took the rating as the peak power', why: 'The rating is the average over a cycle.', misconceptionId: 'rating-is-peak', key: true },
      { value: 'c', mistake: 'Took 230 V as a peak value', why: 'Mains ratings are rms values.', misconceptionId: 'rating-is-peak' },
      { value: 'd', mistake: 'Thought the rating applies to DC only', why: 'An rms voltage heats a resistor exactly as the same DC voltage does.', misconceptionId: 'power-v2-over-r' },
    ],
  }),
  mcq(12, 'wattless', 'practice', {
    prompt: 'A tube light needs its current cut down. Why is a choke coil used for this rather than a resistor?',
    options: [
      { id: 'a', text: 'The current through the choke is almost wattless, so very little energy is wasted' },
      { id: 'b', text: 'The choke has a larger resistance than any resistor' },
      { id: 'c', text: 'The choke wastes the same energy as a resistor but is cheaper' },
      { id: 'd', text: 'No current flows through a choke' },
    ],
    answer: 'a',
    hints: ['A choke has a large inductance and a small resistance.'],
    working: [{ title: 'Power factor', text: 'For a choke, φ is nearly π/2 and cos φ nearly 0, so P = VI cos φ is small.' }],
    explanation: 'A resistor cuts the current by turning energy into heat; a choke cuts it by its reactance.',
    errors: [
      { value: 'b', mistake: 'Thought the choke works by resistance', why: 'It works by its reactance ωL; its resistance is small.', misconceptionId: 'choke-like-resistor', key: true },
      { value: 'c', mistake: 'Thought the losses are equal', why: 'Only the resistance wastes power, and the choke has little.', misconceptionId: 'choke-like-resistor' },
      { value: 'd', mistake: 'Took wattless to mean no current', why: 'The current flows; it just takes almost no power.', misconceptionId: 'wattless-no-current' },
    ],
  }),
  ar(13, 'wattless', {
    assertion: 'A low power factor increases the power wasted in the lines that supply a factory.',
    reason: 'For the same power taken at the same voltage, a smaller cos φ means a larger current.',
    answer: 'A',
    hints: ['P = VI cos φ: what must I be for fixed P and V?', 'The lines lose I²r.'],
    working: [{ title: 'Judge each', text: 'Both are true. I = P/(V cos φ) grows as cos φ falls, and the line loss I²r grows with it: R explains A.' }],
    explanation: 'Suppliers ask large users to keep their power factor near 1, often with capacitors across inductive loads.',
    errors: [{ value: 'D', mistake: 'Thought the wattless current costs nothing and the current is P/V whatever the power factor', why: 'I = P/(V cos φ) grows as cos φ falls, and that whole current, wattless part included, heats the lines.', misconceptionId: 'wattless-no-line-loss' }],
  }),
  mcq(14, 'generator', 'practice', {
    prompt: 'The coil of an AC generator is turned twice as fast. What happens to the peak emf and to the frequency of its output?',
    options: [
      { id: 'a', text: 'Both double' },
      { id: 'b', text: 'The frequency doubles; the peak emf is unchanged' },
      { id: 'c', text: 'The peak emf doubles; the frequency is unchanged' },
      { id: 'd', text: 'The peak emf becomes four times; the frequency doubles' },
    ],
    answer: 'a',
    hints: ['ε₀ = NBAω and f = ω/2π.'],
    working: [{ title: 'Both', text: 'Doubling ω doubles ε₀ = NBAω and doubles f = ω/2π.' }],
    explanation: 'The flux changes twice as fast, so the emf is twice as large and alternates twice as often.',
    errors: [
      { value: 'b', mistake: 'Thought speed changes only the frequency', why: 'The peak emf NBAω grows with ω too.', misconceptionId: 'gen-speed-frequency-only', key: true },
      { value: 'c', mistake: 'Forgot that the frequency follows the speed', why: 'One cycle of emf per revolution: f = ω/2π.', misconceptionId: 'gen-speed-frequency-only' },
      { value: 'd', mistake: 'Squared the speed', why: 'ε₀ is in proportion to ω, not ω².', misconceptionId: 'gen-rev-as-omega' },
    ],
  }),
  ar(15, 'generator', {
    assertion: 'The emf of an AC generator is greatest when the plane of its coil is parallel to the magnetic field.',
    reason: 'In that position the magnetic flux through the coil is greatest.',
    answer: 'C',
    hints: ['Where is the flux NBA cos θ greatest, and where is it changing fastest?'],
    working: [{ title: 'Judge each', text: 'A is true: there sin θ = 1. R is false: with the plane along B the flux through the coil is zero, though it is changing fastest.' }],
    explanation: 'The emf depends on the rate of change of flux, not on the flux itself.',
    errors: [{ value: 'A', mistake: 'Linked the emf to the size of the flux', why: 'The flux is zero there; it is its rate of change that is greatest.', misconceptionId: 'gen-max-at-max-flux', key: true }],
  }),
  ar(16, 'transformer', {
    assertion: 'A transformer cannot be used to step up the voltage of a battery.',
    reason: 'A steady current in the primary produces no changing flux in the core.',
    answer: 'A',
    hints: ['A transformer works by mutual induction.'],
    working: [{ title: 'Judge each', text: 'Both are true. With no change of flux there is no induced emf in the secondary: R explains A.' }],
    explanation: 'A transformer needs an alternating (or changing) primary current.',
    errors: [{ value: 'D', mistake: 'Thought a transformer works on DC', why: 'Induction needs a changing flux, and a steady current gives none, so both statements are true.', misconceptionId: 'transformer-dc' }],
  }),
  mcq(17, 'transformer', 'foundation', {
    prompt: 'Why is the core of a transformer made of thin insulated sheets (laminated) rather than a solid block of iron?',
    options: [
      { id: 'a', text: 'To reduce the eddy currents in the core' },
      { id: 'b', text: 'To reduce the resistance of the windings' },
      { id: 'c', text: 'To increase the number of turns that fit on the core' },
      { id: 'd', text: 'To let the transformer work on DC' },
    ],
    answer: 'a',
    hints: ['The alternating flux also induces currents in the iron itself.'],
    working: [{ title: 'Laminations', text: 'The insulating layers break the paths of the induced currents, cutting the eddy-current heating.' }],
    explanation: 'Copper losses are cut with thick wire; hysteresis with a suitable core material; flux leakage with good winding.',
    errors: [
      { value: 'b', mistake: 'Mixed up core and copper losses', why: 'The windings’ resistance is cut with thick wire.', misconceptionId: 'solid-core', key: true },
      { value: 'c', mistake: 'Gave laminations a winding purpose', why: 'They are about the iron, not the coils.', misconceptionId: 'solid-core' },
      { value: 'd', mistake: 'Thought laminations allow DC', why: 'No core makes a transformer work on DC.', misconceptionId: 'transformer-dc' },
    ],
  }),
  ar(18, 'transformer', {
    assertion: 'In a step-up transformer the current in the secondary is smaller than the current in the primary.',
    reason: 'An ideal transformer gives out the same power as it takes in.',
    answer: 'A',
    hints: ['I_pV_p = I_sV_s and V_s > V_p.'],
    working: [{ title: 'Judge each', text: 'Both are true. With equal power and V_s > V_p, I_s = I_pV_p/V_s < I_p: R explains A.' }],
    explanation: 'A step-up transformer does not make energy: the current falls as the voltage rises.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Power in = power out is exactly why the current falls as the voltage rises.', misconceptionId: 'step-up-more-power' }],
  }),
  order(19, 'lcr-series', 3, {
    prompt: 'Put the steps of the phasor derivation of the impedance of a series LCR circuit in order.',
    items: [
      { id: 'current', text: 'Take the current phasor I, the same for R, L and C in series, as the reference.' },
      { id: 'elements', text: 'Draw V_R along I, V_L π/2 ahead of I and V_C π/2 behind it, with lengths i_mR, i_mX_L and i_mX_C.' },
      { id: 'combine', text: 'Combine V_L and V_C, which are opposite, into one phasor of length |v_Lm − v_Cm|.' },
      { id: 'pythagoras', text: 'Apply Pythagoras to the right triangle with sides V_R and V_L + V_C: v_m² = v_Rm² + (v_Lm − v_Cm)².' },
      { id: 'impedance', text: 'Substitute the lengths: i_m = v_m/√(R² + (X_L − X_C)²), so Z = √(R² + (X_L − X_C)²).' },
      { id: 'phase', text: 'Read the phase from the triangle: tan φ = (X_L − X_C)/R.' },
    ],
    answer: ['current', 'elements', 'combine', 'pythagoras', 'impedance', 'phase'],
    hints: ['Start from the one thing all three elements share.'],
    working: [{ title: 'Order', text: 'Reference current, element voltages, combine V_L and V_C, Pythagoras, impedance, phase.' }],
    explanation: 'The current is common to all three, so it is the natural reference for the phasor diagram.',
    errors: [{ value: 'combine', mistake: 'Used Pythagoras before combining V_L and V_C', why: 'V_L and V_C lie on one line; they must be combined before the right triangle can be drawn.', misconceptionId: 'z-all-squared' }],
  }),
  order(20, 'generator', 3, {
    prompt: 'Put the steps of the derivation of the emf of an AC generator in order.',
    items: [
      { id: 'setup', text: 'A coil of N turns and area A turns at ω in a uniform field B, about an axis perpendicular to B.' },
      { id: 'angle', text: 'At time t the coil’s normal makes an angle θ = ωt with B.' },
      { id: 'flux', text: 'The flux linkage is NBA cos ωt.' },
      { id: 'faraday', text: 'By Faraday’s law, ε = −d(NBA cos ωt)/dt.' },
      { id: 'result', text: 'So ε = NBAω sin ωt, with peak value ε₀ = NBAω.' },
    ],
    answer: ['setup', 'angle', 'flux', 'faraday', 'result'],
    hints: ['The flux comes before its derivative.'],
    working: [{ title: 'Order', text: 'Set-up, angle, flux, Faraday’s law, result.' }],
    explanation: 'Each line earns about ½ mark, with 1 mark for the labelled diagram.',
    errors: [{ value: 'flux', mistake: 'Wrote the flux before fixing the angle', why: 'The flux NBA cos θ needs θ = ωt first.', misconceptionId: 'gen-plane-normal' }],
  }),
  order(21, 'transformer', 2, {
    prompt: 'Put the steps leading to V_s/V_p = N_s/N_p for an ideal transformer in order.',
    items: [
      { id: 'flux', text: 'The same flux Φ through each turn links both coils (no leakage).' },
      { id: 'secondary', text: 'The secondary emf is −N_s dΦ/dt, equal to v_s for a small secondary current.' },
      { id: 'primary', text: 'The primary back emf is −N_p dΦ/dt, equal to the applied voltage v_p.' },
      { id: 'divide', text: 'Divide the two: v_s/v_p = N_s/N_p.' },
    ],
    answer: ['flux', 'secondary', 'primary', 'divide'],
    hints: ['Both emfs come from the one flux.'],
    working: [{ title: 'Order', text: 'Common flux, the two emfs (either may come first), divide.' }],
    explanation: 'With no losses, I_pV_p = I_sV_s then gives I_s/I_p = N_p/N_s.',
    errors: [{ value: 'divide', mistake: 'Divided before writing both emfs', why: 'The ratio needs the emf of each coil first.', misconceptionId: 'ratio-inverted' }],
  }),
  long(22, 'rms', 'medium', {
    prompt: 'Define the rms value of an alternating current. Show that it is 0.707 times the peak value for a sinusoidal current. (2 marks)',
    hints: ['Average i²R over one cycle.'],
    working: [{ title: 'Points', text: 'Definition; average of sin²; equate to I²R; result.' }],
    explanation: 'The DC formulas then hold in rms values.',
    model: [
      { text: 'Definition: the steady current that would produce the same heat in a resistor in the same time as the alternating current.', marks: 0.5 },
      { text: 'p = i_m²R sin²ωt, and the average of sin²ωt over a cycle is ½.', marks: 0.5 },
      { text: 'So the average power is ½ i_m²R; setting it equal to I²R gives I² = i_m²/2.', marks: 0.5 },
      { text: 'I = i_m/√2 = 0.707 i_m.', marks: 0.5 },
    ],
  }),
  long(23, 'wattless', 'medium', {
    prompt: 'What is meant by a wattless current? Give one example of a circuit in which the whole current is wattless. (2 marks)',
    hints: ['Resolve the current along and across the voltage.'],
    working: [{ title: 'Points', text: 'Definition; why no power; example.' }],
    explanation: 'The wattless component still flows and heats the supply lines.',
    model: [
      { text: 'Wattless current: the component of the current at π/2 to the voltage, I sin φ.', marks: 0.5 },
      { text: 'Its contribution to the average power is VI sin φ cos(π/2) = 0: it takes no power.', marks: 0.5 },
      { text: 'Example: a pure inductor (or a pure capacitor) on an AC supply, where φ = π/2.', marks: 0.5 },
      { text: 'There cos φ = 0, so P = VI cos φ = 0 although a current flows.', marks: 0.5 },
    ],
  }),
  long(24, 'capacitor', 'complex', {
    prompt: 'An AC voltage v = v_m sin ωt is applied across a capacitor C. Show that the current leads the voltage by π/2, and obtain the capacitive reactance. Draw the phasor diagram. (3 marks)',
    hints: ['Start from q = Cv and differentiate.'],
    working: [{ title: 'Points', text: 'q = Cv; i = dq/dt; phase form; reactance; phasor diagram.' }],
    explanation: 'The capacitor’s current comes first because charge must flow before its voltage can build up.',
    model: [
      { text: 'q = Cv = Cv_m sin ωt.', marks: 0.5 },
      { text: 'i = dq/dt = ωCv_m cos ωt.', marks: 0.5 },
      { text: 'cos ωt = sin(ωt + π/2), so i = i_m sin(ωt + π/2): the current leads by π/2.', marks: 0.5 },
      { text: 'i_m = v_m/(1/ωC), so X_C = 1/(ωC) = 1/(2πfC).', marks: 0.5 },
      { text: 'Phasor diagram: I a quarter turn ahead of V, both turning anticlockwise at ω, with labels.', marks: 1 },
    ],
  }),
  long(25, 'ac-power', 'complex', {
    prompt: 'Show that the average power in a series LCR circuit is P = V I cos φ. Write what the power factor is when the circuit is (i) purely resistive and (ii) purely inductive. (3 marks)',
    hints: ['p = vi with i = i_m sin(ωt − φ); average the time-dependent term to zero.'],
    working: [{ title: 'Points', text: 'Instantaneous power; product to sum; average; rms form; the two cases.' }],
    explanation: 'Only the resistance takes power on average.',
    model: [
      { text: 'p = vi = v_m i_m sin ωt sin(ωt − φ).', marks: 0.5 },
      { text: '= (v_m i_m/2)[cos φ − cos(2ωt − φ)].', marks: 0.5 },
      { text: 'The cos(2ωt − φ) term averages to zero over a cycle, so P = (v_m i_m/2) cos φ.', marks: 0.5 },
      { text: 'With V = v_m/√2 and I = i_m/√2: P = VI cos φ; cos φ is the power factor.', marks: 0.5 },
      { text: '(i) Purely resistive: φ = 0, cos φ = 1, the most power.', marks: 0.5 },
      { text: '(ii) Purely inductive: φ = π/2, cos φ = 0, no average power (wattless current).', marks: 0.5 },
    ],
  }),
  long(26, 'generator', 'complex', {
    prompt: 'State the principle of an AC generator. With a labelled diagram, obtain the expression for the emf it produces. (3 marks)',
    hints: ['The flux through the turning coil is NBA cos ωt.'],
    working: [{ title: 'Points', text: 'Principle; diagram; flux; Faraday’s law; result.' }],
    explanation: 'The emf is greatest when the coil’s plane is along B and zero when it is across B.',
    model: [
      { text: 'Principle: electromagnetic induction. A coil turned in a magnetic field has a changing flux through it, so an emf is induced.', marks: 0.5 },
      { text: 'Labelled diagram: armature coil, poles N and S, axis of rotation, slip rings, brushes and the external circuit.', marks: 1 },
      { text: 'With the normal at θ = ωt to B, the flux linkage is NBA cos ωt.', marks: 0.5 },
      { text: 'ε = −d(NBA cos ωt)/dt = NBAω sin ωt.', marks: 0.5 },
      { text: 'So ε = ε₀ sin ωt with ε₀ = NBAω, an alternating emf of frequency ω/2π.', marks: 0.5 },
    ],
  }),
  long(27, 'transformer', 'complex', {
    prompt: '(a) Draw a neat labelled diagram of a step-up transformer and state the principle on which it works. (b) Obtain the relation between the primary and secondary voltages, and between the currents, for an ideal transformer. (c) Write two causes of energy loss in a real transformer and how each is reduced. (5 marks)',
    hints: ['One flux in the core links both coils.', 'An ideal transformer loses no power.'],
    working: [{ title: 'Points', text: 'Diagram; principle; the two emfs; voltage ratio; current ratio; two losses with remedies.' }],
    explanation: 'Power is stepped up to a high voltage for transmission because the line loss falls as the square of the current.',
    model: [
      { text: '(a) Diagram: a laminated soft-iron core with the primary (fewer turns) to the AC input and the secondary (more turns) to the output, input and output marked.', marks: 1 },
      { text: '(a) Principle: mutual induction. The alternating primary current makes an alternating flux in the core; the same flux threads the secondary coil, and its change drives an emf across it.', marks: 1 },
      { text: '(b) With flux Φ in each turn: ε_s = −N_s dΦ/dt and ε_p = −N_p dΦ/dt, with v_p = ε_p and v_s = ε_s.', marks: 1 },
      { text: '(b) Dividing: V_s/V_p = N_s/N_p (greater than 1 for a step-up transformer).', marks: 0.5 },
      { text: '(b) No losses: I_pV_p = I_sV_s, so I_s/I_p = N_p/N_s: the current is stepped down.', marks: 0.5 },
      { text: '(c) Any two: eddy currents (laminated core), flux leakage (coils wound one over the other), copper loss (thick wire), hysteresis (a core material with low hysteresis loss).', marks: 1 },
    ],
  }),
  long(28, 'lcr-series', 'complex', {
    prompt: '(a) A series LCR circuit is connected to a source v = v_m sin ωt. Draw its phasor diagram, and from it find the circuit’s impedance and the phase angle between the source voltage and the current. (b) What is the condition for resonance? Obtain the resonant frequency, and sketch how the current amplitude varies with ω for two different resistances. (5 marks)',
    hints: ['Take the current as the reference phasor.', 'At resonance X_L = X_C.'],
    working: [{ title: 'Points', text: 'Phasor diagram; Pythagoras; Z; tan φ; condition; ω₀; graph.' }],
    explanation: 'CBSE asks the series LCR circuit by phasors only; no differential equation is needed.',
    model: [
      { text: '(a) Phasor diagram: I as reference, V_R along I, V_L π/2 ahead, V_C π/2 behind, and V as the resultant.', marks: 1 },
      { text: '(a) v_m² = v_Rm² + (v_Lm − v_Cm)² = i_m²[R² + (X_L − X_C)²].', marks: 0.5 },
      { text: '(a) Z = v_m/i_m = √(R² + (X_L − X_C)²).', marks: 1 },
      { text: '(a) tan φ = (X_L − X_C)/R, φ being the angle by which V leads I.', marks: 0.5 },
      { text: '(b) Condition: X_L = X_C, i.e. ω₀L = 1/(ω₀C), so ω₀ = 1/√(LC) and f₀ = 1/(2π√(LC)).', marks: 1 },
      { text: '(b) Sketch: i_m against ω for two values of R, both peaking at ω₀; the smaller R gives the taller, sharper peak.', marks: 1 },
    ],
  }),
  long(
    29,
    'lcr-series',
    'complex',
    {
      prompt: 'A 60 Ω resistor, an inductor of 1.2/π H and a capacitor of 50/π µF are joined in series across a 220 V, 50 Hz supply. Find (i) the impedance, (ii) the rms current, (iii) the power factor and (iv) the average power. Does the current lead or lag? (3 marks)',
      hints: ['X_L = 2πfL and X_C = 1/(2πfC): the π cancels.', 'Z = √(R² + (X_L − X_C)²).'],
      working: [{ title: 'Points', text: 'Reactances; Z; I; cos φ; P; lead or lag.' }],
      explanation: 'X_C > X_L, so the circuit is capacitive and the current leads.',
      model: [
        { text: 'X_L = 2π × 50 × 1.2/π = 120 Ω; X_C = 1/(2π × 50 × 50/π × 10⁻⁶) = 200 Ω.', marks: 1 },
        { text: '(i) Z = √(60² + (120 − 200)²) = √(3600 + 6400) = 100 Ω.', marks: 0.5 },
        { text: '(ii) I = 220/100 = 2.2 A (rms).', marks: 0.5 },
        { text: '(iii) cos φ = R/Z = 60/100 = 0.6; X_C > X_L, so the current leads the voltage.', marks: 0.5 },
        { text: '(iv) P = I²R = 2.2² × 60 = 290 W (to 2 significant figures).', marks: 0.5 },
      ],
    },
    ['The supply voltage is an rms value.'],
  ),
  long(
    30,
    'resonance',
    'complex',
    {
      prompt: 'A series circuit of L = 0.5 H, C = 8 µF and R = 25 Ω is connected to a 100 V (rms) source of variable frequency. Find (i) the angular frequency at which it resonates, (ii) the rms current at resonance and (iii) the rms voltage across the inductor at resonance. (3 marks)',
      hints: ['ω₀ = 1/√(LC).', 'At resonance Z = R.'],
      working: [{ title: 'Points', text: 'ω₀; I = V/R; X_L; V_L.' }],
      explanation: 'The coil’s voltage is ten times the supply, yet V_L and V_C cancel in the loop.',
      model: [
        { text: '(i) ω₀ = 1/√(0.5 × 8 × 10⁻⁶) = 1/√(4 × 10⁻⁶) = 500 rad/s.', marks: 1 },
        { text: '(ii) Z = R = 25 Ω, so I = 100/25 = 4 A (rms).', marks: 1 },
        { text: '(iii) X_L = ω₀L = 250 Ω, so V_L = IX_L = 4 × 250 = 1000 V (rms).', marks: 1 },
      ],
    },
    ['Values are rms unless called peak.'],
  ),
  mcq(
    31,
    'sharpness',
    'entrance',
    {
      prompt: 'A series LCR circuit has L = 0.1 H, C = 10 µF and R = 20 Ω. What is the quality factor of its resonance?',
      options: [
        { id: 'a', text: '5' },
        { id: 'b', text: '0.2' },
        { id: 'c', text: '0.0005' },
        { id: 'd', text: '100' },
      ],
      answer: 'a',
      hints: ['ω₀ = 1/√(LC), Q = ω₀L/R.'],
      working: [{ title: 'Q', text: '$\\omega_0 = 1/\\sqrt{10^{-6}} = 1000$ rad/s, $Q = 1000\\times0.1/20 = 5$.' }],
      explanation: 'Equivalently Q = (1/R)√(L/C) = (1/20)√(10⁴) = 5.',
      errors: [
        { value: 'b', mistake: 'Turned Q upside down', why: 'Q = ω₀L/R, not R/(ω₀L).', misconceptionId: 'q-inverted', key: true },
        { value: 'c', mistake: 'Used √(C/L)', why: 'Q = (1/R)√(L/C).', misconceptionId: 'q-uses-c' },
        { value: 'd', mistake: 'Left out R', why: 'ω₀L = 100 Ω is the reactance at resonance; divide it by R.', misconceptionId: 'q-no-r' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    32,
    'lc-oscillations',
    'entrance',
    {
      prompt: 'In the analogy between an LC circuit and a mass on a spring, which pair is correct?',
      options: [
        { id: 'a', text: 'Inductance ↔ mass, and 1/capacitance ↔ spring constant' },
        { id: 'b', text: 'Inductance ↔ spring constant, and capacitance ↔ mass' },
        { id: 'c', text: 'Charge ↔ velocity, and current ↔ displacement' },
        { id: 'd', text: 'Capacitance ↔ spring constant, and inductance ↔ mass' },
      ],
      answer: 'a',
      hints: ['Compare Li²/2 with mv²/2, and q²/2C with kx²/2.'],
      working: [{ title: 'Energies', text: '$\\tfrac12Li^2 \\leftrightarrow \\tfrac12mv^2$ and $\\tfrac{q^2}{2C} \\leftrightarrow \\tfrac12kx^2$, so L ↔ m and 1/C ↔ k.' }],
      explanation: 'Then ω₀ = 1/√(LC) matches ω = √(k/m).',
      errors: [
        { value: 'b', mistake: 'Swapped the pairs', why: 'The coil’s energy Li²/2 matches the kinetic energy mv²/2.', misconceptionId: 'lc-analogy-swapped', key: true },
        { value: 'c', mistake: 'Swapped charge and current', why: 'Charge is the displacement; current, its rate of change, is the velocity.', misconceptionId: 'lc-analogy-swapped' },
        { value: 'd', mistake: 'Matched C itself to k', why: 'The energy is q²/2C, so it is 1/C that plays the spring constant.', misconceptionId: 'lc-analogy-swapped' },
      ],
    },
    JEE_ADV,
  ),
  mcq(
    33,
    'lc-oscillations',
    'entrance',
    {
      prompt: 'In an ideal LC circuit the charge on the capacitor falls from q₀ to q₀/2. What fraction of the total energy is now in the inductor?',
      options: [
        { id: 'a', text: '3/4' },
        { id: 'b', text: '1/2' },
        { id: 'c', text: '1/4' },
        { id: 'd', text: '0' },
      ],
      answer: 'a',
      hints: ['The capacitor’s energy goes as q².'],
      working: [{ title: 'Energy', text: 'The capacitor holds $(q/q_0)^2 = 1/4$ of the energy; the inductor holds the remaining 3/4.' }],
      explanation: 'With no resistance the total q²/2C + Li²/2 stays q₀²/2C.',
      errors: [
        { value: 'b', mistake: 'Shared the energy in proportion to the charge', why: 'The capacitor’s energy is q²/2C, so halving q leaves a quarter there.', misconceptionId: 'lc-energy-share', key: true },
        { value: 'c', mistake: 'Gave the capacitor’s share', why: 'The question asks for the inductor’s share: 1 − 1/4.', misconceptionId: 'lc-energy-share' },
        { value: 'd', mistake: 'Thought the energy is lost from the circuit', why: 'An ideal LC circuit keeps all its energy.', misconceptionId: 'lc-energy-lost' },
      ],
    },
    JEE_ADV,
  ),
  // Phase B W6: one item of each new kind (integer, Statement I/II, match, multi-correct), then a case study of three
  // board MCQs. Only the case study is on the ladder (Mixed practice); the entrance kinds reach learners
  // through chapter tests and the JEE and NEET sectionals, which draw from every hand-written question.
  {
    ...common(34, 'ac-power', 'medium', 'entrance', 4, ['jee-main']),
    kind: 'integer',
    prompt: 'A 30 Ω resistor, an 80 mH inductor and a 25 µF capacitor are joined in series across a 200 V (rms) source of angular frequency 1000 rad/s. What is the average power taken by the circuit, in watts?',
    answer: 480,
    unit: 'W',
    conventions: ['Give a whole number of watts.', 'The inductor and capacitor are ideal (no resistance or leakage).'],
    hints: ['Find X_L = ωL and X_C = 1/(ωC), then Z = √(R² + (X_L − X_C)²).', 'The average power is I²R, or V I cos φ with cos φ = R/Z.'],
    working: [
      { title: 'Reactances', text: '$X_L = \\omega L = 1000 \\times 0.08 = 80\\,\\Omega$, and $X_C = \\dfrac{1}{\\omega C} = \\dfrac{1}{1000 \\times 25\\times10^{-6}} = 40\\,\\Omega$' },
      { title: 'Impedance and current', text: '$Z = \\sqrt{30^2 + (80 - 40)^2} = 50\\,\\Omega$, so $I = \\dfrac{200\\,\\text{V}}{50\\,\\Omega} = 4\\,\\text{A}$' },
      { title: 'Power', text: '$P = I^2R = 4^2 \\times 30 = 480\\,\\text{W}$, the same as $VI\\cos\\varphi = 200 \\times 4 \\times \\dfrac{30}{50}$' },
    ],
    explanation: 'Only the resistor takes average power; the ideal inductor and capacitor hand back each quarter cycle what they take.',
    errors: [
      { value: 800, mistake: 'Left out the power factor', why: 'VI = 800 W is the apparent power; the average power is VI cos φ, and cos φ = 30/50.', misconceptionId: 'power-no-factor' },
      { value: 640, mistake: 'Used X/Z as the power factor', why: '(X_L − X_C)/Z = 0.8 is sin φ; the power factor is R/Z = 0.6.', misconceptionId: 'power-factor-uses-x' },
    ],
  },
  {
    ...common(35, 'resonance', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'statements',
    prompt: 'Read the two statements about a series LCR circuit driven at its resonant frequency, then choose.',
    statements: [
      'The rms voltage across the inductor can be larger than the rms voltage of the source.',
      'The impedance of the circuit is zero, so the current is limited only by the source.',
    ],
    answer: 'C',
    conventions: ['The source has negligible internal resistance; R is not zero.'],
    hints: ['At resonance X_L = X_C: what is left of Z = √(R² + (X_L − X_C)²)?', 'The voltage across the inductor is I X_L, with I = V/R.'],
    working: [
      { title: 'Statement I', text: 'At resonance $I = V/R$, so $V_L = IX_L = V\\dfrac{X_L}{R}$, which is larger than $V$ whenever $X_L > R$. The voltages across L and C are equal and opposite, so they cancel in the sum. True.' },
      { title: 'Statement II', text: 'The reactances cancel but the resistance does not: $Z = R$, the least impedance, not zero. False.' },
    ],
    explanation: 'At resonance the impedance falls to R and the current peaks at V/R; the opposed voltages across L and C can each exceed the source.',
    errors: [
      { value: 'A', mistake: 'Took the impedance at resonance as zero', why: 'Only X_L − X_C vanishes; R remains, so Z = R.', misconceptionId: 'resonance-z-zero' },
      { value: 'D', mistake: 'Capped the inductor voltage at the source voltage, and took the impedance at resonance as zero', why: 'V_L and V_C are equal and opposite, so each can be far larger than the source while their sum is zero. And Z = R, not 0.', misconceptionId: 'vl-at-most-supply' },
      { value: 'B', mistake: 'Capped the inductor voltage at the source voltage', why: 'With X_L larger than R, V_L = V X_L/R exceeds V.', misconceptionId: 'vl-at-most-supply' },
    ],
  },
  {
    ...common(36, 'ac-power', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'match',
    prompt: 'Each circuit in List I is joined across the same AC source; the reactances are at the source frequency. Match each circuit with its power factor in List II.',
    listI: [
      { id: 'A', text: 'R = 30 Ω in series with X_L = 40 Ω' },
      { id: 'B', text: 'R = 40 Ω in series with X_C = 30 Ω' },
      { id: 'C', text: 'R = 50 Ω in series with X_L = 70 Ω and X_C = 70 Ω' },
      { id: 'D', text: 'A pure inductor with X_L = 50 Ω' },
    ],
    listII: [
      { id: '1', text: '0.8' },
      { id: '2', text: '1' },
      { id: '3', text: '0' },
      { id: '4', text: '0.6' },
    ],
    options: [
      { id: 'a', pairs: { A: '1', B: '4', C: '2', D: '3' } },
      { id: 'b', pairs: { A: '4', B: '1', C: '2', D: '3' } },
      { id: 'c', pairs: { A: '1', B: '4', C: '3', D: '2' } },
      { id: 'd', pairs: { A: '4', B: '1', C: '3', D: '2' } },
    ],
    answer: 'b',
    conventions: ['The inductors and capacitors are ideal.'],
    hints: ['The power factor is cos φ = R/Z, with Z = √(R² + (X_L − X_C)²).', 'A pure inductor has R = 0.'],
    working: [
      { title: 'A', text: '$Z = \\sqrt{30^2 + 40^2} = 50\\,\\Omega$, so $\\cos\\varphi = 30/50 = 0.6$' },
      { title: 'B', text: '$Z = \\sqrt{40^2 + 30^2} = 50\\,\\Omega$, so $\\cos\\varphi = 40/50 = 0.8$' },
      { title: 'C', text: 'The reactances cancel, so $Z = R$ and $\\cos\\varphi = 1$ (resonance).' },
      { title: 'D', text: '$R = 0$, so $\\cos\\varphi = 0$: the current is wattless.' },
    ],
    explanation: 'A–4, B–1, C–2, D–3. The power factor is the resistance over the impedance; whether the reactance is inductive or capacitive does not change its size.',
    errors: [
      { value: 'c', mistake: 'Used X/Z (sin φ) as the power factor', why: 'X/Z gives 0.8, 0.6, 0 and 1; the power factor is R/Z.', misconceptionId: 'power-factor-uses-x' },
      { value: 'a', mistake: 'Used X/Z for the two mixed circuits', why: 'For A, 40/50 is sin φ; cos φ is 30/50 = 0.6. For B, cos φ is 40/50 = 0.8.', misconceptionId: 'power-factor-uses-x' },
      { value: 'd', mistake: 'Let the pure inductor take full power and the resonant circuit none', why: 'A pure inductor takes no average power (cos 90° = 0); at resonance the circuit is purely resistive (cos 0 = 1).', misconceptionId: 'power-in-reactance' },
    ],
  },
  {
    ...common(37, 'resonance', 'complex', 'entrance', 4, ['jee-adv']),
    kind: 'multi',
    prompt: 'A series circuit of L = 0.1 H, C = 10 µF and R = 10 Ω is joined to a 100 V (rms) source whose frequency can be varied. Which statements are correct?',
    options: [
      { id: 'a', text: 'The circuit resonates at a frequency of 1000 Hz.' },
      { id: 'b', text: 'At resonance the rms current is 10 A.' },
      { id: 'c', text: 'At resonance the rms voltage across the inductor is 1000 V.' },
      { id: 'd', text: 'At an angular frequency of 2000 rad/s, the current lags the source voltage.' },
    ],
    answer: ['b', 'c', 'd'],
    conventions: ['The inductor and capacitor are ideal; the source has negligible internal resistance.'],
    hints: ['ω₀ = 1/√(LC) is an angular frequency; f₀ = ω₀/2π.', 'At resonance Z = R; V_L = I X_L.', 'Above resonance, which reactance is larger?'],
    working: [
      { title: 'Resonance', text: '$\\omega_0 = \\dfrac{1}{\\sqrt{0.1 \\times 10\\times10^{-6}}} = 1000\\,\\text{rad s}^{-1}$, so $f_0 = \\dfrac{1000}{2\\pi} \\approx 159\\,\\text{Hz}$, not 1000 Hz.' },
      { title: 'Current', text: '$Z = R$, so $I = \\dfrac{100\\,\\text{V}}{10\\,\\Omega} = 10\\,\\text{A}$' },
      { title: 'Inductor voltage', text: '$X_L = \\omega_0L = 100\\,\\Omega$, so $V_L = 10 \\times 100 = 1000\\,\\text{V}$, ten times the source voltage.' },
      { title: 'At 2000 rad/s', text: '$X_L = 200\\,\\Omega$ and $X_C = \\dfrac{1}{2000 \\times 10^{-5}} = 50\\,\\Omega$: the circuit is inductive, so the current lags.' },
    ],
    explanation: 'b, c and d are correct. 1000 is ω₀ in rad/s; the frequency is about 159 Hz.',
    errors: [
      { value: 'a', mistake: 'Gave ω₀ as the frequency in hertz', why: '1/√(LC) is the angular frequency; divide by 2π for hertz.', misconceptionId: 'f0-is-omega0' },
      { value: 'c', mistake: 'Capped the inductor voltage at the source voltage', why: 'At resonance V_L = V X_L/R = 1000 V; it is cancelled in the sum by the equal, opposite V_C.', misconceptionId: 'vl-at-most-supply' },
      { value: 'd', mistake: 'Took the circuit above resonance as capacitive', why: 'Above ω₀, X_L grows and X_C shrinks, so X_L wins and the current lags.', misconceptionId: 'above-resonance-capacitive' },
    ],
  },
  mcq(
    38,
    'transformer',
    'board',
    {
      case: HYDRO,
      prompt: 'What rms current flows in the transmission line?',
      options: [
        { id: 'a', text: '2 A' },
        { id: 'b', text: '5000 A' },
        { id: 'c', text: '100 A' },
        { id: 'd', text: '1.1 × 10⁴ A' },
      ],
      answer: 'a',
      hints: ['First find the secondary voltage from the turns ratio.', 'An ideal transformer passes on all the power: V_p I_p = V_s I_s.'],
      working: [
        { title: 'Secondary voltage', text: '$V_s = V_p\\dfrac{N_s}{N_p} = 220\\,\\text{V} \\times 50 = 11\\,000\\,\\text{V}$' },
        { title: 'Line current', text: '$I_s = \\dfrac{P}{V_s} = \\dfrac{22\\,000\\,\\text{W}}{11\\,000\\,\\text{V}} = 2\\,\\text{A}$' },
      ],
      explanation: 'Stepping the voltage up 50 times steps the current down 50 times, from 100 A to 2 A.',
      errors: [
        { value: 'b', mistake: 'Put the currents in the turns ratio', why: 'For the same power, I_s/I_p = N_p/N_s: the current falls as the voltage rises.', misconceptionId: 'current-ratio-same', key: true },
        { value: 'c', mistake: 'Kept the generator’s current in the line', why: '100 A at 11 kV would be 1.1 MW, fifty times the power put in.', misconceptionId: 'line-current-unchanged' },
        { value: 'd', mistake: 'Divided the sending voltage by the line resistance', why: 'The 11 kV is not across the line; most of it is across the load at the far end.', misconceptionId: 'loss-uses-line-voltage' },
      ],
    },
    BOARD,
  ),
  mcq(
    39,
    'transformer',
    'board',
    {
      case: HYDRO,
      prompt: 'How much power is lost as heat in the transmission line?',
      options: [
        { id: 'a', text: '4 W' },
        { id: 'b', text: '1.21 × 10⁸ W' },
        { id: 'c', text: '2 W' },
        { id: 'd', text: '1.0 × 10⁴ W' },
      ],
      answer: 'a',
      hints: ['The heat in the line is I²r, with I the line current.'],
      working: [
        { title: 'Line current', text: '$I = \\dfrac{22\\,000\\,\\text{W}}{11\\,000\\,\\text{V}} = 2\\,\\text{A}$' },
        { title: 'Loss', text: '$P_{\\text{loss}} = I^2r = (2\\,\\text{A})^2 \\times 1\\,\\Omega = 4\\,\\text{W}$' },
      ],
      explanation: 'Sent at 220 V, the line would carry 100 A and waste 10 kW of the 22 kW; at 11 kV it wastes 4 W.',
      errors: [
        { value: 'b', mistake: 'Used V²/r with the sending voltage', why: 'The 11 kV is across the line and the load together; the line drop is only Ir = 2 V.', misconceptionId: 'loss-uses-line-voltage', key: true },
        { value: 'c', mistake: 'Took the loss as I r', why: 'The heat goes as the square of the current: I²r.', misconceptionId: 'loss-linear-in-current' },
        { value: 'd', mistake: 'Used the generator’s 100 A in the line', why: 'After the step-up transformer the line carries 2 A.', misconceptionId: 'line-current-unchanged' },
      ],
    },
    BOARD,
  ),
  mcq(
    40,
    'rms',
    'board',
    {
      case: HYDRO,
      prompt: 'What is the peak voltage between the ends of the secondary coil?',
      options: [
        { id: 'a', text: '15.6 kV' },
        { id: 'b', text: '11 kV' },
        { id: 'c', text: '7.78 kV' },
        { id: 'd', text: '22 kV' },
      ],
      answer: 'a',
      hints: ['The 220 V is rms, so the 11 kV it steps up to is rms too.', 'V_peak = √2 × V_rms.'],
      working: [{ title: 'Peak', text: '$V_0 = \\sqrt2\\,V_{\\text{rms}} = 1.414 \\times 11\\,\\text{kV} = 15.6\\,\\text{kV}$' }],
      explanation: 'Line insulators must stand the peak voltage, about 41% above the rms value.',
      errors: [
        { value: 'b', mistake: 'Took the rms value as the peak', why: 'An AC rating gives the rms value; the peak is √2 times larger.', misconceptionId: 'meters-read-peak', key: true },
        { value: 'c', mistake: 'Divided by √2', why: 'The peak is larger than the rms value: multiply by √2.', misconceptionId: 'rms-root2-wrong-way' },
        { value: 'd', mistake: 'Multiplied by 2', why: 'The factor between rms and peak for a sine wave is √2, not 2.', misconceptionId: 'rms-factor-two' },
      ],
    },
    BOARD,
  ),
];
