import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-3 (plan 1C Task 11): qualitative MCQs and assertion–reason items, derivation steps
 * in order, and long answers in the CBSE layout with marks per point. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, exams: ExamTag[] = CBSE): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, 1, exams),
    kind: 'mcq',
    conventions: [],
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

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.'],
  ...q,
});

/** Phase B (plan W5): each new form carries only the tags of the exams that set it (content.test.ts). */
const JEE_MAIN: ExamTag[] = ['jee-main'];
const NEET_JEE: ExamTag[] = ['neet', 'jee-main'];
const JEE_ADV: ExamTag[] = ['jee-adv'];

/** The board case study of hw 33–35: one passage, the same on each question. */
const ROOM_HEATER = {
  id: 'cs-room-heater',
  title: 'A room heater on a winter night',
  text: 'A family in Shimla runs a room heater rated 1100 W at 220 V. Its coil is made of an alloy whose temperature coefficient of resistance is 2.0 × 10⁻⁴ °C⁻¹. At the room temperature of 20 °C, before it is switched on, the coil’s resistance is 40 Ω; once it glows steadily, its resistance has risen to the working value.',
};

export const handwritten: Question[] = [
  ar(1, 'ohm-limits', {
    assertion: 'A junction diode does not obey Ohm’s law.',
    reason: 'The current through a diode depends on the direction of the applied voltage as well as on its size.',
    answer: 'A',
    hints: ['Is the assertion true? Is the reason true?', 'Does the reason explain why the diode is non-ohmic?'],
    working: [{ title: 'Judge each', text: 'A is true. R is true, and a direction-dependent current is one of the ways Ohm’s law fails, so R explains A.' }],
    explanation: 'An ohmic device has the same V–I line on both sides of the origin; a diode does not.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Direction-dependence is exactly why the diode breaks Ohm’s law.', misconceptionId: 'ohm-universal' }],
  }),
  mcq(2, 'ohm-limits', 'practice', {
    prompt: 'Which observation shows that a device does not obey Ohm’s law?',
    options: [
      { id: 'a', text: 'One value of current is obtained at two different voltages' },
      { id: 'b', text: 'Its V–I graph is a straight line through the origin' },
      { id: 'c', text: 'Doubling the voltage doubles the current' },
      { id: 'd', text: 'Its resistance stays the same when V is reversed' },
    ],
    answer: 'a',
    hints: ['An ohmic device has a single straight V–I line through the origin.'],
    working: [{ title: 'Non-ohmic', text: 'If one I matches two values of V, V/I is not a single constant, so the device is non-ohmic.' }],
    explanation: 'The other three describe an ohmic device.',
    errors: [
      { value: 'b', mistake: 'Picked an ohmic sign', why: 'A straight line through the origin is what Ohm’s law predicts.', misconceptionId: 'ohm-universal', key: true },
      { value: 'c', mistake: 'Picked an ohmic sign', why: 'Proportional current and voltage is Ohm’s law itself.', misconceptionId: 'ohm-universal' },
      { value: 'd', mistake: 'Picked an ohmic sign', why: 'The same behaviour in both directions is ohmic.', misconceptionId: 'ohm-universal' },
    ],
  }),
  ar(3, 'temperature', {
    assertion: 'Manganin is used to make standard resistance coils.',
    reason: 'The resistivity of manganin changes very little with temperature.',
    answer: 'A',
    hints: ['What matters most for a standard resistor?'],
    working: [{ title: 'Judge each', text: 'Both are true, and a resistance that hardly drifts with temperature is why it suits a standard coil.' }],
    explanation: 'A standard resistor must keep its value in a warm or cold room.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The small temperature coefficient is the reason manganin is chosen.', misconceptionId: 'all-rise-with-t' }],
  }),
  ar(4, 'temperature', {
    assertion: 'The resistivity of a pure semiconductor falls as its temperature rises.',
    reason: 'At a higher temperature its charge carriers collide less often.',
    answer: 'C',
    hints: ['Which factor in ρ = m/(ne²τ) changes most for a semiconductor?'],
    working: [{ title: 'Judge each', text: 'A is true. R is false: collisions become more frequent, but many more carriers are freed, so n rises faster than τ falls.' }],
    explanation: 'The fall in resistivity of a semiconductor comes from the number of carriers, not from fewer collisions.',
    errors: [{ value: 'A', mistake: 'Accepted the wrong reason', why: 'τ actually falls when hot; the rise in n is what lowers ρ.', misconceptionId: 'semiconductor-tau' }],
  }),
  mcq(5, 'temperature', 'practice', {
    prompt: 'Why does the resistivity of a metal increase when it is heated?',
    options: [
      { id: 'a', text: 'The average time between collisions of its free electrons decreases' },
      { id: 'b', text: 'The number of free electrons per unit volume decreases' },
      { id: 'c', text: 'The charge on each electron decreases' },
      { id: 'd', text: 'The electrons become heavier' },
    ],
    answer: 'a',
    hints: ['Use ρ = m/(ne²τ). Which quantity changes with temperature in a metal?'],
    working: [{ title: 'Reason', text: 'In a metal n hardly changes; the ions vibrate more, so collisions come sooner and τ falls, raising ρ.' }],
    explanation: 'The same formula explains semiconductors, where n changes instead.',
    errors: [
      { value: 'b', mistake: 'Blamed the number of electrons', why: 'In a metal n is almost unchanged by heating; τ is what changes.', misconceptionId: 'semiconductor-tau', key: true },
      { value: 'c', mistake: 'Changed the electron charge', why: 'e is a constant.', misconceptionId: 'all-rise-with-t' },
      { value: 'd', mistake: 'Changed the electron mass', why: 'The electron mass is a constant.', misconceptionId: 'all-rise-with-t' },
    ],
  }),
  ar(6, 'kirchhoff', {
    assertion: 'At any junction of a circuit, the sum of the currents entering equals the sum of the currents leaving.',
    reason: 'In a steady state, charge cannot pile up at a junction.',
    answer: 'A',
    hints: ['Which conservation law is behind the junction rule?'],
    working: [{ title: 'Judge each', text: 'Both are true; the junction rule is conservation of charge, which is what R states.' }],
    explanation: 'The junction rule is conservation of charge; the loop rule is conservation of energy.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'R is the very reason the junction rule holds.', misconceptionId: 'junction-sign' }],
  }),
  ar(7, 'kirchhoff', {
    assertion: 'Round any closed loop of a circuit, the changes in potential add up to zero.',
    reason: 'The electrostatic field is conservative, so a charge taken round a loop returns with the same potential energy.',
    answer: 'A',
    hints: ['Which conservation law is behind the loop rule?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R is the reason: energy is conserved round a closed path.' }],
    explanation: 'The loop rule is conservation of energy for the charges going round.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'A conservative field is exactly why the potential changes cancel round a loop.', misconceptionId: 'loop-sign-resistor' }],
  }),
  mcq(8, 'wheatstone', 'practice', {
    prompt: 'A Wheatstone bridge is balanced. Which change keeps it balanced?',
    options: [
      { id: 'a', text: 'Replacing the cell by one of twice the emf' },
      { id: 'b', text: 'Doubling R₁ only' },
      { id: 'c', text: 'Halving R₄ only' },
      { id: 'd', text: 'Doubling R₂ only' },
    ],
    answer: 'a',
    hints: ['The balance condition is R₂/R₁ = R₄/R₃. Which change leaves both ratios equal?'],
    working: [{ title: 'Condition', text: '$\\dfrac{R_2}{R_1} = \\dfrac{R_4}{R_3}$ contains no emf, so changing the cell keeps the balance; changing one arm alone upsets it.' }],
    explanation: 'At balance B and D are at the same potential whatever the cell.',
    errors: [
      { value: 'b', mistake: 'Changed one arm', why: 'Doubling R₁ alone halves R₂/R₁, so the ratios no longer match.', misconceptionId: 'balance-ratio-wrong', key: true },
      { value: 'c', mistake: 'Changed one arm', why: 'Halving R₄ alone halves R₄/R₃.', misconceptionId: 'balance-ratio-wrong' },
      { value: 'd', mistake: 'Changed one arm', why: 'Doubling R₂ alone doubles R₂/R₁.', misconceptionId: 'balance-ratio-wrong' },
    ],
  }),
  ar(9, 'wheatstone', {
    assertion: 'The resistance of the galvanometer does not affect the balance condition of a Wheatstone bridge.',
    reason: 'At balance no current flows through the galvanometer.',
    answer: 'A',
    hints: ['If no current flows through G, does its resistance enter any equation?'],
    working: [{ title: 'Judge each', text: 'Both are true. With I_g = 0 there is no drop across G, so its resistance never appears in the condition.' }],
    explanation: 'This is why the bridge is a null method: it compares ratios without depending on the meter.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Zero current through G is exactly why its resistance does not matter.', misconceptionId: 'balance-needs-emf' }],
  }),
  mcq(10, 'drift', 'foundation', {
    prompt: 'Free electrons drift through a wire at less than a millimetre per second, yet a lamp lights almost as soon as the switch is closed. Why?',
    options: [
      { id: 'a', text: 'The electric field is set up along the whole circuit almost at once, so electrons everywhere start drifting together' },
      { id: 'b', text: 'The electrons rush from the switch to the lamp at very high speed' },
      { id: 'c', text: 'The lamp contains its own supply of moving charge' },
      { id: 'd', text: 'Drift speed is the same as the speed of light' },
    ],
    answer: 'a',
    hints: ['Must an electron travel all the way from the switch before the filament glows?'],
    working: [{ title: 'Reason', text: 'The field travels round the circuit very fast; every free electron, including those in the filament, starts drifting at once.' }],
    explanation: 'The signal is fast; the drift is slow.',
    errors: [
      { value: 'b', mistake: 'Thought the electrons travel fast', why: 'Drift speeds are tiny; it is the field that spreads quickly.', misconceptionId: 'drift-is-fast', key: true },
      { value: 'c', mistake: 'Thought the lamp stores charge', why: 'The filament’s own free electrons move, but only because the field reaches them.', misconceptionId: 'drift-is-fast' },
      { value: 'd', mistake: 'Confused drift with the signal', why: 'Drift speeds are around 10⁻⁴ m/s.', misconceptionId: 'drift-is-fast' },
    ],
  }),
  ar(11, 'cell', {
    assertion: 'The terminal voltage of a cell can be greater than its emf.',
    reason: 'While a cell is being charged, its terminal voltage is ε + Ir.',
    answer: 'A',
    hints: ['Think of current being forced into the positive terminal.'],
    working: [{ title: 'Judge each', text: 'Both are true, and charging is the case where V exceeds ε, so R explains A.' }],
    explanation: 'Discharging gives V = ε − Ir; charging gives V = ε + Ir.',
    errors: [{ value: 'C', mistake: 'Thought V can never exceed ε', why: 'While charging, the charger must overcome both ε and the internal drop.', misconceptionId: 'charging-sign' }],
  }),
  mcq(12, 'cell', 'foundation', {
    prompt: 'When is the potential difference across the terminals of a cell equal to its emf?',
    options: [
      { id: 'a', text: 'When no current is drawn from the cell' },
      { id: 'b', text: 'Whenever the cell is in use' },
      { id: 'c', text: 'When the external resistance equals the internal resistance' },
      { id: 'd', text: 'When the cell is short-circuited' },
    ],
    answer: 'a',
    hints: ['Use V = ε − Ir.'],
    working: [{ title: 'Condition', text: '$V = \\varepsilon - Ir$ equals $\\varepsilon$ only when $I = 0$.' }],
    explanation: 'This is how an emf is defined: the terminal voltage on open circuit.',
    errors: [
      { value: 'b', mistake: 'Equated V and ε always', why: 'A current drops Ir inside the cell.', misconceptionId: 'terminal-equals-emf', key: true },
      { value: 'c', mistake: 'Confused it with maximum power', why: 'At R = r the terminal voltage is ε/2.', misconceptionId: 'terminal-equals-emf' },
      { value: 'd', mistake: 'Chose a short circuit', why: 'Short-circuited, V is almost zero.', misconceptionId: 'cell-constant-current' },
    ],
  }),
  ar(13, 'power', {
    assertion: 'Electric power is sent over long distances at a very high voltage.',
    reason: 'For a given power, the loss in the cables is proportional to the square of the current.',
    answer: 'A',
    hints: ['For a given power, what does a high voltage do to the current?'],
    working: [{ title: 'Judge each', text: 'Both are true. A high voltage means a small current, and the loss I²R falls as the square of it.' }],
    explanation: 'P_c = P²R_c/V²: ten times the voltage, a hundredth of the loss.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The I² dependence of the loss is why the voltage is raised.', misconceptionId: 'high-v-more-loss' }],
  }),
  mcq(14, 'ohm-resistivity', 'foundation', {
    prompt: 'The resistivity of a wire depends on',
    options: [
      { id: 'a', text: 'its material and its temperature' },
      { id: 'b', text: 'its length' },
      { id: 'c', text: 'its cross-sectional area' },
      { id: 'd', text: 'both its length and its area' },
    ],
    answer: 'a',
    hints: ['Resistance depends on the shape; resistivity does not.'],
    working: [{ title: 'Reason', text: 'R = ρl/A puts the shape in l/A; ρ is a property of the material at a given temperature.' }],
    explanation: 'Cutting a wire in half halves its resistance but leaves its resistivity unchanged.',
    errors: [
      { value: 'b', mistake: 'Confused ρ with R', why: 'Length changes R, not ρ.', misconceptionId: 'rho-depends-on-size', key: true },
      { value: 'c', mistake: 'Confused ρ with R', why: 'Area changes R, not ρ.', misconceptionId: 'rho-depends-on-size' },
      { value: 'd', mistake: 'Confused ρ with R', why: 'Both change R; ρ belongs to the material.', misconceptionId: 'rho-depends-on-size' },
    ],
  }),
  mcq(15, 'cell-combination', 'practice', {
    prompt: 'Two identical cells, each of emf ε and internal resistance r, are joined in parallel. The combination behaves like a single cell of',
    options: [
      { id: 'a', text: 'emf ε and internal resistance r/2' },
      { id: 'b', text: 'emf 2ε and internal resistance 2r' },
      { id: 'c', text: 'emf 2ε and internal resistance r/2' },
      { id: 'd', text: 'emf ε/2 and internal resistance r' },
    ],
    answer: 'a',
    hints: ['Use ε_eq = (ε₁r₂ + ε₂r₁)/(r₁ + r₂) with equal values.'],
    working: [{ title: 'Equal cells', text: '$\\varepsilon_{eq} = \\dfrac{2\\varepsilon r}{2r} = \\varepsilon$, $r_{eq} = \\dfrac{r^2}{2r} = \\dfrac{r}{2}$' }],
    explanation: 'Parallel cells share the current: same emf, smaller internal resistance.',
    errors: [
      { value: 'c', mistake: 'Added the emfs', why: 'Parallel cells share one terminal voltage; their emfs do not add.', misconceptionId: 'parallel-emfs-add', key: true },
      { value: 'b', mistake: 'Treated them as series', why: 'That is the result for cells in series.', misconceptionId: 'parallel-emfs-add' },
      { value: 'd', mistake: 'Halved the emf', why: 'Equal emfs in parallel keep the same emf.', misconceptionId: 'parallel-emf-average' },
    ],
  }),
  order(16, 'drift', 2, {
    prompt: 'Put the steps of the derivation of I = neAv_d in order.',
    items: [
      { id: 'force', text: 'A field E exerts a force eE on each free electron, giving acceleration eE/m.' },
      { id: 'drift', text: 'Averaged over collisions τ apart, the electrons gain a drift velocity v_d = eEτ/m.' },
      { id: 'volume', text: 'In time Δt the electrons in a length v_dΔt of the wire cross a section of area A.' },
      { id: 'charge', text: 'Their number is nAv_dΔt, so the charge crossing is neAv_dΔt.' },
      { id: 'current', text: 'Dividing by Δt gives I = neAv_d.' },
    ],
    answer: ['force', 'drift', 'volume', 'charge', 'current'],
    hints: ['Start from the force on one electron; end with the current.'],
    working: [{ title: 'Order', text: 'Force and acceleration, drift velocity, the volume swept, the charge crossing, then the current.' }],
    explanation: 'Each step earns its own mark in the board scheme.',
    errors: [{ value: 'current', mistake: 'Wrote the result before the working', why: 'The current comes from dividing the charge crossing by the time, so it is last.', misconceptionId: 'drift-is-fast' }],
  }),
  order(17, 'kirchhoff', 2, {
    prompt: 'Put the steps for solving a network by Kirchhoff’s rules in order.',
    items: [
      { id: 'mark', text: 'Mark a current with a direction in every branch.' },
      { id: 'junction', text: 'Write the junction rule to reduce the number of unknown currents.' },
      { id: 'loops', text: 'Write the loop rule round enough independent loops.' },
      { id: 'solve', text: 'Solve the equations; a negative current flows against its arrow.' },
    ],
    answer: ['mark', 'junction', 'loops', 'solve'],
    hints: ['Currents must be named before any rule can be written.'],
    working: [{ title: 'Order', text: 'Name the currents, use the junctions, write the loops, solve and interpret signs.' }],
    explanation: 'Using junctions first keeps the number of loop equations small.',
    errors: [{ value: 'solve', mistake: 'Solved before writing the equations', why: 'Solving needs the junction and loop equations first.', misconceptionId: 'negative-current-wrong' }],
  }),
  order(18, 'wheatstone', 3, {
    prompt: 'Put the steps of the derivation of the Wheatstone bridge balance condition in order.',
    items: [
      { id: 'zero', text: 'At balance, no current flows through the galvanometer: I_g = 0.' },
      { id: 'junction', text: 'The junction rule at B and D gives I₂ = I₄ and I₁ = I₃.' },
      { id: 'loop1', text: 'The loop rule for ADBA gives −I₁R₁ + I₂R₂ = 0.' },
      { id: 'loop2', text: 'The loop rule for CBDC gives I₂R₄ − I₁R₃ = 0.' },
      { id: 'divide', text: 'Dividing the two loop equations gives R₂/R₁ = R₄/R₃.' },
    ],
    answer: ['zero', 'junction', 'loop1', 'loop2', 'divide'],
    hints: ['Start from the meaning of balance.'],
    working: [{ title: 'Order', text: 'Balance, junctions, two loops, then divide.' }],
    explanation: 'Each line earns marks in the derivation.',
    errors: [{ value: 'divide', mistake: 'Stated the result first', why: 'The condition comes from dividing the loop equations, so it is last.', misconceptionId: 'balance-ratio-wrong' }],
  }),
  long(19, 'drift', 'medium', {
    prompt: 'Define drift velocity and mobility of free electrons in a conductor, and write the relation between them. (2 marks)',
    hints: ['Drift velocity is an average velocity; mobility is drift per unit field.'],
    working: [{ title: 'Points', text: 'Definition of drift velocity, definition of mobility, the relation, the unit.' }],
    explanation: 'Each definition must say what is averaged or compared.',
    model: [
      { text: 'Drift velocity: the average velocity with which free electrons move in a conductor under an electric field.', marks: 0.5 },
      { text: 'Mobility: the drift velocity per unit electric field.', marks: 0.5 },
      { text: 'Relation: $\\mu = \\dfrac{v_d}{E} = \\dfrac{e\\tau}{m}$.', marks: 0.5 },
      { text: 'Unit of mobility: m² V⁻¹ s⁻¹.', marks: 0.5 },
    ],
  }),
  long(20, 'kirchhoff', 'medium', {
    prompt: 'State Kirchhoff’s two rules for electric circuits and name the conservation law on which each is based. (2 marks)',
    hints: ['One rule is about a junction, the other about a closed loop.'],
    working: [{ title: 'Points', text: 'Junction rule and its law; loop rule and its law.' }],
    explanation: 'Each rule earns ½ for the statement and ½ for the law.',
    model: [
      { text: 'Junction rule: the sum of the currents entering a junction equals the sum of those leaving it.', marks: 0.5 },
      { text: 'It follows from conservation of charge.', marks: 0.5 },
      { text: 'Loop rule: the algebraic sum of the changes in potential round any closed loop is zero.', marks: 0.5 },
      { text: 'It follows from conservation of energy.', marks: 0.5 },
    ],
  }),
  long(21, 'drift', 'complex', {
    prompt: 'Derive an expression for the current in a conductor in terms of the drift velocity of its free electrons. Hence show that the resistivity is ρ = m/(ne²τ). (3 marks)',
    hints: ['Start with the drift velocity v_d = eEτ/m.', 'Count the charge crossing a section in time Δt.'],
    working: [{ title: 'Points', text: 'Drift velocity, charge crossing, I = neAv_d, current density, comparison with j = E/ρ.' }],
    explanation: 'Draw a short section of wire with the drift against the field.',
    model: [
      { text: 'Average drift velocity $v_d = \\dfrac{eE\\tau}{m}$ (from the force eE between collisions).', marks: 0.5 },
      { text: 'Charge crossing area A in time Δt: $q = neAv_d\\Delta t$.', marks: 0.5 },
      { text: 'So $I = neAv_d$.', marks: 0.5 },
      { text: 'Current density $j = \\dfrac{I}{A} = \\dfrac{ne^2\\tau}{m}E$.', marks: 0.5 },
      { text: 'Comparing with $j = \\dfrac{E}{\\rho}$:', marks: 0.5 },
      { text: '$\\rho = \\dfrac{m}{ne^2\\tau}$.', marks: 0.5 },
    ],
  }),
  long(22, 'cell-combination', 'complex', {
    prompt: 'Two cells of emfs ε₁ and ε₂ and internal resistances r₁ and r₂ are connected in parallel. Derive expressions for the emf and internal resistance of the single cell that could replace them. (3 marks)',
    hints: ['Write each cell’s current from V = ε − Ir.', 'Add the currents at the common terminal.'],
    working: [{ title: 'Points', text: 'Figure, junction rule, terminal-voltage equations, final results.' }],
    explanation: 'Draw the two cells with their positive terminals joined and label the currents.',
    model: [
      { text: 'Labelled figure: positive terminals joined at one point, currents I₁, I₂ and I = I₁ + I₂.', marks: 0.5 },
      { text: 'Junction rule: $I = I_1 + I_2$.', marks: 0.5 },
      { text: 'Same terminal voltage V: $I_1 = \\dfrac{\\varepsilon_1 - V}{r_1}$, $I_2 = \\dfrac{\\varepsilon_2 - V}{r_2}$.', marks: 0.5 },
      { text: 'Adding and rearranging: $V = \\dfrac{\\varepsilon_1r_2 + \\varepsilon_2r_1}{r_1 + r_2} - I\\dfrac{r_1r_2}{r_1 + r_2}$.', marks: 0.5 },
      { text: '$\\varepsilon_{eq} = \\dfrac{\\varepsilon_1r_2 + \\varepsilon_2r_1}{r_1 + r_2}$.', marks: 0.5 },
      { text: '$r_{eq} = \\dfrac{r_1r_2}{r_1 + r_2}$.', marks: 0.5 },
    ],
  }),
  long(23, 'wheatstone', 'complex', {
    prompt: 'Draw a Wheatstone bridge and use Kirchhoff’s rules to obtain the condition for it to be balanced. (3 marks)',
    hints: ['At balance I_g = 0.', 'Use two loops, each through the galvanometer.'],
    working: [{ title: 'Points', text: 'Labelled figure, I_g = 0, junction rule, two loop equations, result.' }],
    explanation: 'Label A, B, C, D, all four arms, G and the cell.',
    model: [
      { text: 'Labelled bridge: R₂ = AB, R₄ = BC, R₁ = AD, R₃ = DC, G from B to D, cell from A to C.', marks: 1 },
      { text: 'At balance I_g = 0, so I₂ = I₄ and I₁ = I₃.', marks: 0.5 },
      { text: 'Loop ADBA: $-I_1R_1 + I_2R_2 = 0$.', marks: 0.5 },
      { text: 'Loop CBDC: $I_2R_4 - I_1R_3 = 0$.', marks: 0.5 },
      { text: 'Dividing: $\\dfrac{R_2}{R_1} = \\dfrac{R_4}{R_3}$.', marks: 0.5 },
    ],
  }),
  long(24, 'drift', 'complex', {
    prompt: '(a) Show that the resistivity of a metal is ρ = m/(ne²τ). (2) (b) Use this to explain why the resistivity of a metal rises with temperature while that of a semiconductor falls. (2) (c) A copper wire of cross-section 4.0 × 10⁻⁶ m² carries 6.8 A. Taking n = 8.5 × 10²⁸ m⁻³ and e = 1.6 × 10⁻¹⁹ C, find the drift speed of its electrons. (1) (5 marks)',
    hints: ['(a) Start from v_d = eEτ/m and I = neAv_d.', '(b) Ask which of n and τ changes in each material.', '(c) v_d = I/(neA).'],
    working: [{ title: 'Numerical', text: '$v_d = \\dfrac{6.8}{8.5\\times10^{28}\\times1.6\\times10^{-19}\\times4.0\\times10^{-6}} = 1.25\\times10^{-4}\\,\\text{m s}^{-1}$' }],
    explanation: 'Part (b) earns its marks only when it names the quantity that changes.',
    model: [
      { text: '(a) Drift velocity $v_d = \\dfrac{eE\\tau}{m}$.', marks: 0.5 },
      { text: '(a) Charge crossing a section gives $I = neAv_d$.', marks: 0.5 },
      { text: '(a) So $j = \\dfrac{I}{A} = \\dfrac{ne^2\\tau}{m}E$.', marks: 0.5 },
      { text: '(a) Comparing with $j = E/\\rho$: $\\rho = \\dfrac{m}{ne^2\\tau}$.', marks: 0.5 },
      { text: '(b) Metal: n is nearly constant; heating makes the ions vibrate more, τ falls, so ρ rises.', marks: 1 },
      { text: '(b) Semiconductor: heating frees many more carriers, n rises faster than τ falls, so ρ falls.', marks: 1 },
      { text: '(c) $v_d = \\dfrac{I}{neA}$ with values substituted.', marks: 0.5 },
      { text: '(c) $v_d = 1.25\\times10^{-4}\\,\\text{m s}^{-1}$ (with unit).', marks: 0.5 },
    ],
  }),
  long(25, 'ohm-limits', 'medium', {
    prompt: 'State three ways in which a device can fail to obey Ohm’s law, with a sketch of the V–I graph for each. (2 marks)',
    hints: ['Think of the shape of the graph, the direction of V, and whether V is unique.'],
    working: [{ title: 'Points', text: 'Three behaviours, each with a sketch.' }],
    explanation: 'Each point needs both the statement and a matching small sketch.',
    model: [
      { text: 'V–I graph not a straight line (current not proportional to V), with a curved sketch.', marks: 0.5 },
      { text: 'Behaviour depends on the sign of V, as in a diode, with a sketch different on the two sides of the origin.', marks: 0.5 },
      { text: 'More than one V for the same I, as in a material such as gallium arsenide, with a sketch that turns back.', marks: 0.5 },
      { text: 'Sketches labelled with V and I axes.', marks: 0.5 },
    ],
  }),
  long(26, 'cell', 'medium', {
    prompt: 'Distinguish between the emf and the terminal voltage of a cell. Sketch how the terminal voltage of a cell varies with the current drawn from it, and state what the intercept and slope give. (3 marks)',
    hints: ['Emf: no current. Terminal voltage: with current.', 'V = ε − Ir is a straight line in I.'],
    working: [{ title: 'Points', text: 'Two definitions, the relation, the graph, intercept and slope.' }],
    explanation: 'The graph turns the relation V = ε − Ir into a way of measuring ε and r.',
    model: [
      { text: 'Emf: the potential difference between the terminals when no current is drawn.', marks: 0.5 },
      { text: 'Terminal voltage: the potential difference between the terminals while a current flows.', marks: 0.5 },
      { text: '$V = \\varepsilon - Ir$, so V is less than ε while the cell delivers current.', marks: 0.5 },
      { text: 'Sketch: a straight line falling as I increases.', marks: 0.5 },
      { text: 'Intercept on the V axis = ε.', marks: 0.5 },
      { text: 'Slope = −r (the internal resistance).', marks: 0.5 },
    ],
  }),
  mcq(
    27,
    'resistor-combination',
    'entrance',
    {
      prompt: 'Three resistors, each of resistance R, are joined to form a triangle. What is the resistance between any two corners?',
      options: [
        { id: 'a', text: '2R/3' },
        { id: 'b', text: '3R' },
        { id: 'c', text: 'R/3' },
        { id: 'd', text: '3R/2' },
      ],
      answer: 'a',
      hints: ['Between two corners, one resistor is in parallel with the other two in series.'],
      working: [{ title: 'Reduce', text: '$R \\parallel 2R = \\dfrac{R\\times2R}{R + 2R} = \\dfrac{2R}{3}$' }],
      explanation: 'Look for the two paths between the chosen corners.',
      errors: [
        { value: 'b', mistake: 'Added all three', why: 'The resistors are not all in series between two corners.', misconceptionId: 'parallel-adds', key: true },
        { value: 'c', mistake: 'Put all three in parallel', why: 'Two of them are in series on the longer path.', misconceptionId: 'parallel-reciprocal-left' },
        { value: 'd', mistake: 'Took 1/R for the pair', why: 'R ∥ 2R is 2R/3, not its reciprocal.', misconceptionId: 'parallel-reciprocal-left' },
      ],
    },
    ['jee-main', 'jee-adv', 'neet'],
  ),
  mcq(
    28,
    'metre-bridge',
    'entrance',
    {
      prompt: 'Why is the balance point of a metre bridge best kept near the middle of the wire?',
      options: [
        { id: 'a', text: 'It reduces the effect of end resistances and makes the reading most sensitive' },
        { id: 'b', text: 'The wire is only uniform near the middle' },
        { id: 'c', text: 'The galvanometer works only near 50 cm' },
        { id: 'd', text: 'The current is largest at the middle of the wire' },
      ],
      answer: 'a',
      hints: ['Think about small errors in l when l is very small or very large.'],
      working: [{ title: 'Reason', text: 'Near the middle, l and 100 − l are both large, so end resistances and reading errors matter least.' }],
      explanation: 'That is also why the resistors are swapped and the two readings averaged.',
      errors: [
        { value: 'b', mistake: 'Blamed the wire', why: 'The whole wire is meant to be uniform; the issue is relative error.', misconceptionId: 'metre-bridge-end', key: true },
        { value: 'c', mistake: 'Blamed the galvanometer', why: 'The galvanometer only detects a null, wherever it is.', misconceptionId: 'metre-bridge-total' },
        { value: 'd', mistake: 'Thought the current varies along the wire', why: 'The same current flows all along the wire.', misconceptionId: 'metre-bridge-total' },
      ],
    },
    ['jee-main', 'neet'],
  ),
  // Phase B (plan W5): the entrance forms, drawn only by Entrance form, then a board case study drawn by Mixed practice.
  {
    ...common(29, 'cell', 'medium', 'entrance', 4, JEE_MAIN),
    kind: 'integer',
    prompt: 'A cell drives a current of 2 A through a 4 Ω resistor, and a current of 1 A through a 10 Ω resistor. What is its emf, in volts?',
    answer: 12,
    unit: 'V',
    conventions: ['The cell’s emf and internal resistance stay the same.', 'Give the answer as a whole number.'],
    hints: ['ε = I(R + r) for each resistor.', 'Two equations, two unknowns: ε and r.'],
    working: [
      { title: 'Two equations', text: '$\\varepsilon = 2\\,\\text{A}\\times(4\\,\\Omega + r)$ and $\\varepsilon = 1\\,\\text{A}\\times(10\\,\\Omega + r)$.' },
      { title: 'Internal resistance', text: '$8 + 2r = 10 + r$, so $r = 2\\,\\Omega$.' },
      { title: 'Emf', text: '$\\varepsilon = 2\\,\\text{A}\\times(4\\,\\Omega + 2\\,\\Omega) = 12\\,\\text{V}$' },
    ],
    explanation: 'The emf must drive the current through the internal resistance as well: ε = 12 V with r = 2 Ω.',
    errors: [
      { value: 8, mistake: 'Took ε = IR with the 4 Ω resistor', why: '2 A × 4 Ω = 8 V is the terminal voltage; the emf also covers the drop Ir inside the cell.', misconceptionId: 'terminal-equals-emf' },
      { value: 10, mistake: 'Took ε = IR with the 10 Ω resistor', why: '1 A × 10 Ω = 10 V is the terminal voltage; the emf is larger by Ir = 2 V.', misconceptionId: 'terminal-equals-emf' },
      { value: 2, mistake: 'Gave the internal resistance as the answer', why: 'r = 2 Ω is a step on the way; the emf is I(R + r) = 12 V.', misconceptionId: 'terminal-is-drop' },
    ],
  },
  {
    ...common(30, 'temperature', 'medium', 'entrance', 4, NEET_JEE),
    kind: 'statements',
    prompt: 'Read the two statements about how resistivity changes with temperature, then choose.',
    statements: [
      'The resistivity of a metal rises with temperature because its free electrons collide with the vibrating ions more often.',
      'The resistivity of a semiconductor falls with temperature because its electrons collide less often when it is hotter.',
    ],
    answer: 'C',
    conventions: [],
    hints: ['ρ = m/(ne²τ): which of n and τ changes most in each material?'],
    working: [
      { title: 'Statement I', text: 'In a metal n hardly changes with temperature; the ions vibrate more, so τ gets shorter and $\\rho = m/(ne^2\\tau)$ rises. True.' },
      { title: 'Statement II', text: 'A semiconductor’s resistivity does fall, but because heat frees many more charge carriers, so n rises sharply. τ actually gets a little shorter. The reason given is wrong, so the statement is false.' },
    ],
    explanation: 'Statement I is true and Statement II is false: the semiconductor’s resistivity falls because n rises, not because τ grows.',
    errors: [
      { value: 'A', mistake: 'Explained the semiconductor by fewer collisions', why: 'Hotter, the semiconductor has many more free carriers; its collisions are slightly more frequent, not less.', misconceptionId: 'semiconductor-tau' },
      { value: 'B', mistake: 'Thought hotter metal electrons collide less often', why: 'The ions vibrate more when hot, so collisions are more frequent and τ is shorter: Statement I is true.', misconceptionId: 'hot-metal-collides-less' },
      { value: 'D', mistake: 'Gave both materials the semiconductor’s reason', why: 'Fewer collisions is right for neither: in a metal τ shortens, and in a semiconductor n rises.', misconceptionId: 'semiconductor-tau' },
    ],
  },
  {
    ...common(31, 'ohm-resistivity', 'medium', 'entrance', 4, NEET_JEE),
    kind: 'match',
    prompt: 'A wire has resistance R. Match each change in List I with the new resistance in List II.',
    listI: [
      { id: 'A', text: 'The wire is stretched uniformly to twice its length' },
      { id: 'B', text: 'A wire of the same material and length, with twice the diameter' },
      { id: 'C', text: 'Half of the wire, cut off' },
      { id: 'D', text: 'A wire of the same length and diameter, of a material with twice the resistivity' },
    ],
    listII: [
      { id: '1', text: '$R/4$' },
      { id: '2', text: '$4R$' },
      { id: '3', text: '$2R$' },
      { id: '4', text: '$R/2$' },
    ],
    options: [
      { id: 'a', pairs: { A: '3', B: '1', C: '4', D: '2' } },
      { id: 'b', pairs: { A: '1', B: '2', C: '4', D: '3' } },
      { id: 'c', pairs: { A: '2', B: '1', C: '3', D: '4' } },
      { id: 'd', pairs: { A: '2', B: '1', C: '4', D: '3' } },
    ],
    answer: 'd',
    conventions: ['The temperature does not change.'],
    hints: ['R = ρl/A, with A = πd²/4.', 'Stretching keeps the volume lA fixed.'],
    working: [
      { title: 'Stretched', text: 'l doubles and, with lA fixed, A halves: $R\\to\\rho(2l)/(A/2) = 4R$ (A–2).' },
      { title: 'Thicker', text: 'Twice the diameter gives four times the area: $R/4$ (B–1).' },
      { title: 'Half and new material', text: 'Half the length gives $R/2$ (C–4); twice the resistivity gives $2R$ (D–3).' },
    ],
    explanation: 'A–2, B–1, C–4, D–3: R grows with ρ and l and falls with the area, which goes as the diameter squared.',
    errors: [
      { value: 'a', mistake: 'Forgot that stretching also thins the wire', why: 'Twice the length at the same volume means half the area, so R becomes 4R, not 2R.', misconceptionId: 'area-not-squared' },
      { value: 'b', mistake: 'Made R grow with area and fall with length', why: 'R = ρl/A: the stretched wire’s R rises to 4R and the thicker wire’s falls to R/4.', misconceptionId: 'resistance-inverted' },
      { value: 'c', mistake: 'Treated twice the resistivity as twice the conductivity', why: 'Resistivity is in the numerator of R = ρl/A, so doubling it doubles R.', misconceptionId: 'conductivity-is-resistivity' },
    ],
  },
  {
    ...common(32, 'wheatstone', 'complex', 'entrance', 4, JEE_ADV),
    kind: 'multi',
    prompt: 'In a Wheatstone bridge ABCD, arm AB is 2 Ω, BC is 4 Ω, AD is 3 Ω and DC is 6 Ω. A cell of emf 12 V and negligible internal resistance is joined between A and C, and a galvanometer between B and D. Which statements are correct?',
    options: [
      { id: 'a', text: 'No current flows through the galvanometer.' },
      { id: 'b', text: 'The current in arm AB is 2 A.' },
      { id: 'c', text: 'Doubling the emf of the cell would upset the balance.' },
      { id: 'd', text: 'The potential difference across arm BC is 8 V.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['Conventional current.'],
    hints: ['Check whether AB/BC equals AD/DC.', 'At balance the galvanometer branch carries nothing, so ABC is a simple 6 Ω path across 12 V.'],
    working: [
      { title: 'Balance', text: '$\\dfrac{2\\,\\Omega}{4\\,\\Omega} = \\dfrac{3\\,\\Omega}{6\\,\\Omega} = \\dfrac12$: balanced, so (a) is correct.' },
      { title: 'Arm AB', text: 'With no galvanometer current, AB and BC are in series across 12 V: $I = \\dfrac{12\\,\\text{V}}{6\\,\\Omega} = 2\\,\\text{A}$, so (b) is correct, and $V_{BC} = 2\\,\\text{A}\\times4\\,\\Omega = 8\\,\\text{V}$, so (d) is correct.' },
      { title: 'Emf', text: 'The balance condition has only the four resistances in it; a larger emf raises every current in proportion and B and D stay at one potential: (c) is wrong.' },
    ],
    explanation: '(a), (b) and (d): the ratios match, so the bridge is balanced at any emf, and each side is a simple series path.',
    errors: [
      { value: 'c', mistake: 'Thought the balance depends on the emf', why: 'Balance needs only AB/BC = AD/DC; changing the emf scales every potential together.', misconceptionId: 'balance-needs-emf' },
      { value: 'a', mistake: 'Looked for equal opposite arms', why: 'Balance needs equal ratios, AB/BC = AD/DC, not AB = DC and BC = AD.', misconceptionId: 'balance-ratio-wrong' },
    ],
  },
  {
    ...mcq(33, 'power', 'board', {
      case: ROOM_HEATER,
      prompt: 'What is the resistance of the coil when the heater works at its rating?',
      options: [
        { id: 'a', text: '44 Ω' },
        { id: 'b', text: '0.20 Ω' },
        { id: 'c', text: '5.0 Ω' },
        { id: 'd', text: '0.023 Ω' },
      ],
      answer: 'a',
      hints: ['P = V²/R.'],
      working: [{ title: 'Working resistance', text: '$R = \\dfrac{V^2}{P} = \\dfrac{(220\\,\\text{V})^2}{1100\\,\\text{W}} = \\dfrac{48400}{1100}\\,\\Omega = 44\\,\\Omega$' }],
      explanation: 'From the rating, R = V²/P = 44 Ω, more than the 40 Ω of the cold coil.',
      errors: [
        { value: 'b', mistake: 'Divided V by P', why: 'V/P has no meaning here; the rating gives R = V²/P.', misconceptionId: 'power-formula-mixed', key: true },
        { value: 'c', mistake: 'Gave P/V, which is the current', why: 'P/V = 5.0 A is the current drawn, not the resistance.', misconceptionId: 'power-formula-mixed' },
        { value: 'd', mistake: 'Turned V²/P upside down', why: 'R = V²/P, not P/V².', misconceptionId: 'power-formula-mixed' },
      ],
    }, BOARD),
    conventions: ['Give the answer to 2 significant figures.'],
  },
  {
    ...mcq(34, 'power', 'board', {
      case: ROOM_HEATER,
      prompt: 'One evening the mains voltage dips to 198 V. If the coil’s resistance stays at its working value of 44 Ω, what power does the heater draw?',
      options: [
        { id: 'a', text: '891 W' },
        { id: 'b', text: '990 W' },
        { id: 'c', text: '1100 W' },
        { id: 'd', text: '4.5 W' },
      ],
      answer: 'a',
      hints: ['P = V²/R at the new voltage.', '198 V is 0.9 of 220 V.'],
      working: [{ title: 'New power', text: '$P = \\dfrac{V^2}{R} = \\dfrac{(198\\,\\text{V})^2}{44\\,\\Omega} = \\dfrac{39204}{44}\\,\\text{W} = 891\\,\\text{W}$, which is $0.9^2 = 0.81$ of 1100 W.' }],
      explanation: 'At fixed resistance the power goes as V²: a 10% dip in voltage cuts the power by 19%.',
      errors: [
        { value: 'b', mistake: 'Cut the power in proportion to V', why: 'At fixed R, P = V²/R goes as V², so it falls to 0.81 of its rating, not 0.9.', misconceptionId: 'power-linear-in-v', key: true },
        { value: 'c', mistake: 'Kept the rated power', why: 'The rating holds only at 220 V; at a lower voltage the heater draws less.', misconceptionId: 'power-formula-mixed' },
        { value: 'd', mistake: 'Worked out V/R', why: 'V/R = 4.5 A is the current; the power is V²/R.', misconceptionId: 'power-formula-mixed' },
      ],
    }, BOARD),
    conventions: ['Give the answer to 3 significant figures.'],
  },
  {
    ...mcq(35, 'temperature', 'board', {
      case: ROOM_HEATER,
      prompt: 'The coil’s resistance is 40 Ω at 20 °C and 44 Ω when it glows steadily. What is its working temperature?',
      options: [
        { id: 'a', text: '520 °C' },
        { id: 'b', text: '500 °C' },
        { id: 'c', text: '475 °C' },
        { id: 'd', text: '5520 °C' },
      ],
      answer: 'a',
      hints: ['R_T = R₀[1 + α(T − T₀)], with R₀ at T₀ = 20 °C.', 'Find the rise T − T₀ first, then add T₀.'],
      working: [
        { title: 'Rise', text: '$T - T_0 = \\dfrac{R_T - R_0}{R_0\\alpha} = \\dfrac{44\\,\\Omega - 40\\,\\Omega}{40\\,\\Omega\\times2.0\\times10^{-4}\\,^\\circ\\text{C}^{-1}} = 500\\,^\\circ\\text{C}$' },
        { title: 'Temperature', text: '$T = 20\\,^\\circ\\text{C} + 500\\,^\\circ\\text{C} = 520\\,^\\circ\\text{C}$' },
      ],
      explanation: 'The coil warms by 500 °C above the room’s 20 °C, to 520 °C.',
      errors: [
        { value: 'b', mistake: 'Gave the rise as the temperature', why: '500 °C is how much the coil warms; add the starting 20 °C.', misconceptionId: 'forgot-reference-temperature', key: true },
        { value: 'c', mistake: 'Divided by the hot resistance', why: 'α is measured against the reference resistance R₀ = 40 Ω, not the 44 Ω at the end.', misconceptionId: 'alpha-reference' },
        { value: 'd', mistake: 'Took R₀αΔT as the new resistance', why: 'The new resistance is R₀ plus R₀αΔT; only the increase, 4 Ω, equals R₀αΔT.', misconceptionId: 'alpha-change-only' },
      ],
    }, BOARD),
    conventions: ['Give the answer to the nearest degree.'],
  },
];
