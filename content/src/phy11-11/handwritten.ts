import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-11 Thermodynamics: qualitative MCQs and assertion–reason items; long answers with marks per
 * point on the first law and its special cases, the isothermal and the adiabatic work, a cycle, the second law and
 * reversible processes; Cp − Cv = R in order; a case study on a closed bicycle pump (three 1-mark MCQs); the Phase B
 * entrance kinds (integer, Statement I/II, match, one-or-more-correct); and two JEE Advanced MCQs on engines. Items on
 * thermal equilibrium do not carry jee-adv; the one on intensive variables carries cbse11 alone, whose line "state
 * variables" asks for it. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
const ADVANCED: ExamTag[] = ['jee-adv'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse11'];
const BOARD_NEET: ExamTag[] = ['cbse11', 'neet'];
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

type Fixed = 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions';
type Own = Exclude<Fixed, 'conventions'>;

const ar = (k: number, conceptId: string, q: Omit<ArQuestion, Fixed | 'prompt'>): ArQuestion => ({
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, Fixed> & { conventions?: string[] }, exams: ExamTag[] = CBSE): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, stage === 'entrance' ? 4 : 1, exams),
    kind: 'mcq',
    conventions: [],
    ...q,
    options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
    answer: relabel.get(q.answer)!,
    errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
  };
};

const order = (k: number, conceptId: string, marks: number, q: Omit<OrderQuestion, Fixed>): OrderQuestion => ({
  ...common(k, conceptId, 'medium', 'board', marks, BOARD),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, Fixed>): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.'],
  ...q,
});

/**
 * Phase B: the entrance kinds, 4 marks each, tagged as the form is set (content.test.ts): an integer answer by JEE
 * Main, Statement I/II and match by NEET and JEE Main, one-or-more-correct by JEE Advanced. They carry no cbse11 and
 * sit in no ladder level: chapter tests and the sectionals draw them.
 */
const integer = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<IntegerQuestion, Own>): IntegerQuestion => ({
  ...common(k, conceptId, difficulty, 'entrance', 4, ['jee-main']),
  kind: 'integer',
  ...q,
});

const statements = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<StatementsQuestion, Own | 'prompt'>): StatementsQuestion => ({
  ...common(k, conceptId, difficulty, 'entrance', 4, ['neet', 'jee-main']),
  kind: 'statements',
  prompt: 'Read the two statements, then choose the correct option.',
  ...q,
});

const match = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<MatchQuestion, Own>): MatchQuestion => ({
  ...common(k, conceptId, difficulty, 'entrance', 4, ['neet', 'jee-main']),
  kind: 'match',
  ...q,
});

const multi = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<MultiQuestion, Own>): MultiQuestion => ({
  ...common(k, conceptId, difficulty, 'entrance', 4, ['jee-adv']),
  kind: 'multi',
  ...q,
});

/** Three ways from (2 litres, 350 kPa) to (7 litres, 150 kPa). */
const THREE_WAYS: GraphFigure = {
  type: 'graph',
  xLabel: 'volume V',
  yLabel: 'pressure P',
  xUnit: 'litres',
  yUnit: 'kPa',
  x: [0, 8],
  y: [0, 400],
  gridStep: [1, 50],
  series: [
    { label: 'X', points: [[2, 350], [7, 350], [7, 150]], style: 'solid' },
    { label: 'Y', points: [[2, 350], [7, 150]], style: 'dashed' },
    { label: 'Z', points: [[2, 350], [2, 150], [7, 150]], style: 'solid' },
  ],
  ariaSummary: 'Pressure against volume: three ways from A at 2 litres and 350 kPa to B at 7 litres and 150 kPa. X goes right along 350 kPa to 7 litres and then down. Y is the straight line from A to B. Z goes down to 150 kPa at 2 litres and then right along 150 kPa.',
};

const PUMP: CaseStudy = {
  id: 'cs-bicycle-pump',
  title: 'The closed bicycle pump',
  text: 'A pupil pulls out the handle of a bicycle pump, closes the outlet with a stopper, and pushes the handle in. The pump then holds a fixed amount of air, at first at 27 °C and 100 kPa with a volume of 100 cm³. One quick push brings the volume down to 40 cm³; during the push hardly any heat can pass. Then the handle is held fast, and the air slowly cools back to the temperature of the room, 27 °C. For air γ = 1.4; take 2.5^0.4 = 1.44. No air escapes.',
};

export const handwritten: Question[] = [
  mcq(
    1,
    'thermal-equilibrium',
    'foundation',
    {
      prompt: 'A steel chair and a wooden chair have stood overnight in a closed room at 18 °C. In the morning the steel chair feels colder to the hand. Then the two chairs are pushed together. What is true?',
      conventions: ['The room has kept its temperature all night.'],
      options: [
        { id: 'a', text: 'Both chairs are at 18 °C, and no heat passes between them.' },
        { id: 'b', text: 'The steel chair is colder, so heat passes to it from the wooden one.' },
        { id: 'c', text: 'Both are at 18 °C, but heat passes to the steel, because steel conducts better.' },
        { id: 'd', text: 'They are not yet in thermal equilibrium, because they have not touched before.' },
      ],
      answer: 'a',
      hints: ['With what has each chair been in contact all night?'],
      working: [{ title: 'Zeroth law', text: 'Each chair is in thermal equilibrium with the air of the room. So the two chairs are in thermal equilibrium with each other.' }],
      explanation: 'The hand is warmer than both. Steel carries the heat of the hand away faster, and that is what we feel.',
      errors: [
        { value: 'b', mistake: 'Took the feeling of the hand for a temperature', why: 'The hand feels how fast heat leaves it. A thermometer shows 18 °C on both chairs.', misconceptionId: 'equilibrium-misjudged', key: true },
        { value: 'c', mistake: 'Let the material drive the heat', why: 'A good conductor passes heat easily, but only if there is a difference of temperature.', misconceptionId: 'heat-by-energy' },
        { value: 'd', mistake: 'Took contact as necessary for thermal equilibrium', why: 'Equal temperatures are enough. Both chairs got theirs from the air.', misconceptionId: 'equilibrium-misjudged' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(2, 'thermal-equilibrium', {
    assertion: 'A nurse leaves a thermometer in contact with a patient for a while before reading it.',
    reason: 'A thermometer shows its own temperature, and this equals that of the patient only when the two are in thermal equilibrium.',
    answer: 'A',
    hints: ['Whose temperature does the thermometer show at the first moment?'],
    working: [{ title: 'Judge each', text: 'Both are true. At first the thermometer has the temperature of the room. Heat passes to it until both have the same temperature, and this takes some time. So R gives the reason for A.' }],
    explanation: 'A small thermometer needs little heat, so it is quick and hardly changes the temperature it measures.',
    errors: [
      { value: 'B', mistake: 'Did not connect the two statements', why: 'The waiting time is just the time that the two need to come into thermal equilibrium.', misconceptionId: 'equilibrium-misjudged', key: true },
      { value: 'C', mistake: 'Thought that contact alone makes the temperatures equal', why: 'Contact only lets heat pass. Equal temperatures come at the end of this.', misconceptionId: 'equilibrium-misjudged' },
    ],
  }),
  mcq(3, 'internal-energy', 'foundation', {
    prompt: 'A gas goes from a state A to a state B in many different ways. Which of these is the same for all of them?',
    conventions: ['ΔQ is the heat taken in by the gas, and ΔW is the work done by the gas.'],
    options: [
      { id: 'a', text: 'ΔQ − ΔW' },
      { id: 'b', text: 'ΔQ' },
      { id: 'c', text: 'ΔW' },
      { id: 'd', text: 'ΔQ + ΔW' },
    ],
    answer: 'a',
    hints: ['Which of them is the change of a state variable?'],
    working: [{ title: 'First law', text: 'ΔQ − ΔW = ΔU, and U has one value in A and one in B. ΔQ and ΔW taken alone depend on the path.' }],
    explanation: 'This is the experience behind the first law: the difference of two path quantities does not depend on the path.',
    errors: [
      { value: 'd', mistake: 'Added the work done by the gas', why: 'The work done by the gas leaves it, so ΔU = ΔQ − ΔW.', misconceptionId: 'sign-of-work', key: true },
      { value: 'b', mistake: 'Took heat for a state variable', why: 'On a path with more work more heat is needed.', misconceptionId: 'path-dependent-u' },
      { value: 'c', mistake: 'Took work for a state variable', why: 'Work is the area under the P–V curve, and different paths have different areas.', misconceptionId: 'path-dependent-u' },
    ],
  }),
  mcq(4, 'internal-energy', 'practice', {
    prompt: 'A fixed amount of an ideal gas is changed so that in the end its pressure is three times as large and its volume one third of what it was. How has its internal energy changed?',
    options: [
      { id: 'a', text: 'It is the same as before.' },
      { id: 'b', text: 'It is three times as large.' },
      { id: 'c', text: 'It is one third as large.' },
      { id: 'd', text: 'That depends on the way on which the gas was changed.' },
    ],
    answer: 'a',
    hints: ['Find T from PV = μRT.'],
    working: [{ title: 'Temperature', text: '3P × V/3 = PV, so μRT and with it T is as before. U of an ideal gas depends on T only.' }],
    explanation: 'On the way T may have changed, but only the two end states count.',
    errors: [
      { value: 'b', mistake: 'Judged by the pressure alone', why: 'A higher pressure can also come from a smaller volume. T goes with the product PV.', misconceptionId: 'energy-by-one-variable', key: true },
      { value: 'c', mistake: 'Judged by the volume alone', why: 'T goes with the product PV, not with V.', misconceptionId: 'energy-by-one-variable' },
      { value: 'd', mistake: 'Let the internal energy depend on the path', why: 'U is a state variable. Both states have the same T, so the same U.', misconceptionId: 'path-dependent-u' },
    ],
  }),
  mcq(
    5,
    'internal-energy',
    'practice',
    {
      prompt: 'A box of gas is in equilibrium. A thin wall is pushed in and divides it into a part with one quarter of the volume and a part with three quarters. Which quantities have the same value in both parts?',
      options: [
        { id: 'a', text: 'Pressure and temperature' },
        { id: 'b', text: 'Pressure and internal energy' },
        { id: 'c', text: 'Temperature and number of moles' },
        { id: 'd', text: 'Pressure, temperature and internal energy' },
      ],
      answer: 'a',
      hints: ['Which quantities would add up to the value for the whole box?'],
      working: [{ title: 'Two kinds of variables', text: 'V, μ and U are extensive: the values of the parts add up to that of the whole, so the larger part has three times as much. P and T are intensive: every part has the value of the whole.' }],
      explanation: 'Both sides of PV = μRT agree: P times an extensive V, and T times an extensive μ.',
      errors: [
        { value: 'd', mistake: 'Took the internal energy as intensive', why: 'The larger part has three times as many molecules, so three times the energy.', misconceptionId: 'intensive-extensive', key: true },
        { value: 'b', mistake: 'Took the internal energy as intensive and forgot the temperature', why: 'The internal energies of the parts add up, so they differ. The temperature is the same everywhere.', misconceptionId: 'intensive-extensive' },
        { value: 'c', mistake: 'Took the number of moles as intensive', why: 'The moles are shared out between the parts, one quarter and three quarters.', misconceptionId: 'intensive-extensive' },
      ],
    },
    BOARD,
  ),
  mcq(6, 'internal-energy', 'foundation', {
    prompt: 'A lift carries a closed gas bottle from the ground to the twentieth floor. What happens to the internal energy of the gas?',
    conventions: ['The temperature of the building is the same on all floors.'],
    options: [
      { id: 'a', text: 'It stays the same.' },
      { id: 'b', text: 'It grows by the potential energy that the gas gains.' },
      { id: 'c', text: 'It grows while the lift moves and falls again when it stops.' },
      { id: 'd', text: 'It falls, because the gas has to climb.' },
    ],
    answer: 'a',
    hints: ['Which energies of the molecules belong to the internal energy?'],
    working: [{ title: 'What counts', text: 'U is the energy of the random motion of the molecules and of the forces between them. T and V are unchanged, so U is unchanged.' }],
    explanation: 'The energy of the bottle as a whole does grow, but that is mechanical energy, not internal energy.',
    errors: [
      { value: 'b', mistake: 'Counted the height of the bottle', why: 'mgh belongs to the bottle as a whole. It does not make the gas hotter.', misconceptionId: 'bulk-motion-counted', key: true },
      { value: 'c', mistake: 'Counted the motion of the bottle', why: 'The common motion of all molecules is not random. It does not belong to U.', misconceptionId: 'bulk-motion-counted' },
      { value: 'd', mistake: 'Let the gas pay for the climb', why: 'The motor of the lift does this work.', misconceptionId: 'bulk-motion-counted' },
    ],
  }),
  long(7, 'first-law', 'medium', {
    prompt: 'State the first law of thermodynamics as an equation and say what each term and its sign mean. What does it become (i) for a change without heat, (ii) for a change at constant volume? (3 marks)',
    hints: ['Which term vanishes in each of the two cases?'],
    working: [{ title: 'Points', text: 'The equation with its meaning; the signs; the two special cases.' }],
    explanation: 'The law is the conservation of energy with heat included.',
    model: [
      { text: 'ΔQ = ΔU + ΔW: the heat given to a system is the sum of the growth of its internal energy and the work done by it.', marks: 1 },
      { text: 'ΔQ is positive when the system takes in heat, ΔW when the system does work on the surroundings, ΔU when the internal energy grows.', marks: 1 },
      { text: '(i) ΔQ = 0, so ΔU = −ΔW: the work done by the system comes from its internal energy. (ii) ΔV = 0, so ΔW = 0 and ΔQ = ΔU: all the heat becomes internal energy.', marks: 1 },
    ],
  }),
  mcq(8, 'first-law', 'practice', {
    prompt: 'In a chemistry book the first law reads ΔU = q + w. For a gas it gives q = +130 J and w = −45 J. What has happened, in the language of physics?',
    conventions: ['In chemistry w is the work done on the gas. In physics ΔW is the work done by the gas.'],
    options: [
      { id: 'a', text: 'The gas has done 45 J of work, and its internal energy has grown by 85 J.' },
      { id: 'b', text: '45 J of work have been done on the gas, and its internal energy has grown by 175 J.' },
      { id: 'c', text: 'The gas has done 45 J of work, and its internal energy has grown by 175 J.' },
      { id: 'd', text: '45 J of work have been done on the gas, and its internal energy has grown by 85 J.' },
    ],
    answer: 'a',
    hints: ['A negative w: who does the work?'],
    working: [
      { title: 'Work', text: 'w = −45 J of work on the gas means +45 J of work by the gas: ΔW = +45 J.' },
      { title: 'Internal energy', text: 'ΔU = 130 − 45 = 85 J, in both books.' },
    ],
    explanation: 'Only the name of the work changes. What happens to the gas is the same.',
    errors: [
      { value: 'c', mistake: 'Added the work done by the gas', why: 'Both books lower U when the gas does work: 130 − 45.', misconceptionId: 'sign-of-work', key: true },
      { value: 'b', mistake: 'Left out the minus sign of w', why: 'A negative work on the gas is a positive work by the gas.', misconceptionId: 'sign-convention-mixed' },
      { value: 'd', mistake: 'Read w as if it were positive', why: 'If work were done on the gas, w would be +45 J and U would grow by 175 J.', misconceptionId: 'sign-convention-mixed' },
    ],
  }),
  ar(9, 'first-law', {
    assertion: 'A gas can get colder although it takes in heat.',
    reason: 'Heat and work are both measured in joules.',
    answer: 'B',
    hints: ['Judge each statement by itself first.', 'What if the gas does more work than the heat it takes in?'],
    working: [{ title: 'Judge each', text: 'A is true: if ΔW is larger than ΔQ, ΔU = ΔQ − ΔW is negative, and an ideal gas gets colder. R is true as well. But the common unit does not explain A; the first law does.' }],
    explanation: 'Such an expansion lies between an isothermal and an adiabatic one.',
    errors: [
      { value: 'A', mistake: 'Took two true statements as cause and effect', why: 'Equal units let us add heat and work. They do not tell us that the gas gets colder.', misconceptionId: 'only-heat-warms', key: true },
      { value: 'D', mistake: 'Thought that heat always warms', why: 'The gas may give away more energy as work than it gets as heat.', misconceptionId: 'work-ignored' },
    ],
  }),
  integer(10, 'first-law', 'medium', {
    prompt: 'A gas takes in 460 J of heat while it expands by 2 litres at a constant pressure of 1.1 × 10⁵ Pa. By how many joules does its internal energy grow?',
    answer: 240,
    unit: 'J',
    conventions: ['1 litre = 10⁻³ m³.', 'Give a whole number.'],
    hints: ['Find the work done by the gas first.'],
    working: [
      { title: 'Work', text: '$\\Delta W = P\\,\\Delta V = 1.1\\times10^5\\times2\\times10^{-3} = 220$ J' },
      { title: 'First law', text: '$\\Delta U = 460 - 220 = 240$ J' },
    ],
    explanation: 'Nearly half of the heat leaves the gas at once as work.',
    errors: [
      { value: 460, mistake: 'Left out the work', why: 'The gas pushes the surroundings away and spends 220 J for it.', misconceptionId: 'work-ignored', key: true },
      { value: 680, mistake: 'Added the work', why: 'The gas does this work, so it lowers the internal energy.', misconceptionId: 'sign-of-work' },
    ],
  }),
  mcq(11, 'work-pv', 'foundation', {
    prompt: 'The graph shows three ways X, Y and Z on which a gas goes from A at the upper left to B at the lower right. Compare the work done by the gas.',
    figure: THREE_WAYS,
    options: [
      { id: 'a', text: 'Largest on X, smallest on Z' },
      { id: 'b', text: 'The same on all three, because A and B are the same' },
      { id: 'c', text: 'Largest on Y, because it is the shortest way' },
      { id: 'd', text: 'Largest on Z, smallest on X' },
    ],
    answer: 'a',
    hints: ['What does the area under each way mean?'],
    working: [{ title: 'Areas', text: 'All three ways cover the same change of volume. X does it at the highest pressure, Z at the lowest, and Y lies between. So the areas down to P = 0 are largest for X and smallest for Z.' }],
    explanation: 'ΔU is the same on all three, so the gas also takes in the most heat on X.',
    errors: [
      { value: 'b', mistake: 'Let the work depend only on the two states', why: 'That is true of ΔU. Work is the area under the path.', misconceptionId: 'path-ignored', key: true },
      { value: 'c', mistake: 'Judged by the length of the line', why: 'The length of a line in a P–V diagram has no meaning. The area under it counts.', misconceptionId: 'path-ignored' },
      { value: 'd', mistake: 'Took the steps at a constant volume for work', why: 'On the vertical parts no work is done. Look at the height at which the volume grows.', misconceptionId: 'work-at-constant-volume' },
    ],
  }),
  mcq(12, 'work-pv', 'practice', {
    prompt: 'A gas expands at the constant pressure P from the volume V to 3V. Then it is cooled at a constant volume until the pressure is P/2. At this pressure it is compressed to 2V. What is the total work done by the gas?',
    options: [
      { id: 'a', text: '1.5PV' },
      { id: 'b', text: '2.5PV' },
      { id: 'c', text: '2PV' },
      { id: 'd', text: 'PV' },
    ],
    answer: 'a',
    hints: ['Give each of the three steps its own sign.'],
    working: [
      { title: 'Expansion', text: '$P(3V - V) = 2PV$' },
      { title: 'Cooling', text: '0, because the volume is constant' },
      { title: 'Compression', text: '$\\tfrac{1}{2}P(2V - 3V) = -0.5PV$' },
      { title: 'Sum', text: '$2PV - 0.5PV = 1.5PV$' },
    ],
    explanation: 'On the way back the surroundings do work on the gas, so this part is subtracted.',
    errors: [
      { value: 'b', mistake: 'Counted the compression as positive work of the gas', why: 'The volume shrinks, so the work done by the gas is negative there.', misconceptionId: 'compression-sign', key: true },
      { value: 'c', mistake: 'Left out the compression', why: 'In the last step −0.5PV is added.', misconceptionId: 'compression-sign' },
      { value: 'd', mistake: 'Took the final product of pressure and volume', why: 'P/2 × 2V = PV belongs to the last state. Work is the area under the path.', misconceptionId: 'product-as-work' },
    ],
  }),
  long(13, 'isothermal', 'medium', {
    prompt: 'μ moles of an ideal gas expand slowly at the constant temperature T from the volume V₁ to V₂. Derive the work done by the gas. (3 marks)',
    hints: ['Start from the work as an integral over the volume.', 'What takes the place of P?'],
    working: [{ title: 'Points', text: 'The integral; P from the equation of state; the logarithm.' }],
    explanation: 'Because ΔU = 0, this is also the heat that the gas takes in.',
    model: [
      { text: 'For a small expansion the work is PdV, so for the whole one W = ∫PdV from V₁ to V₂.', marks: 1 },
      { text: 'For an ideal gas P = μRT/V. T is constant, so W = μRT ∫dV/V.', marks: 1 },
      { text: 'Integration gives W = μRT ln(V₂/V₁).', marks: 1 },
    ],
  }),
  mcq(14, 'isothermal', 'foundation', {
    prompt: 'An ideal gas takes in 75 J of heat while its temperature stays the same. What has become of these 75 J?',
    conventions: ['No gas escapes.'],
    options: [
      { id: 'a', text: 'The gas has done 75 J of work.' },
      { id: 'b', text: 'They are now internal energy of the gas.' },
      { id: 'c', text: 'This cannot happen: with heat going in, the temperature must rise.' },
      { id: 'd', text: 'One part is now internal energy, the other part has become work.' },
    ],
    answer: 'a',
    hints: ['What is ΔU of an ideal gas at a constant temperature?'],
    working: [{ title: 'First law', text: 'T is constant, so ΔU = 0 and ΔW = ΔQ = 75 J.' }],
    explanation: 'The gas has expanded, and its pressure has fallen.',
    errors: [
      { value: 'c', mistake: 'Linked heat to a rise of temperature', why: 'If the gas does just as much work as it gets heat, its temperature stays the same.', misconceptionId: 'no-heat-isothermal', key: true },
      { value: 'b', mistake: 'Let the internal energy grow at a constant temperature', why: 'U of an ideal gas depends on T only, so it is as before.', misconceptionId: 'energy-changes' },
      { value: 'd', mistake: 'Shared the heat between U and work', why: 'That would make the gas warmer. At a constant temperature all of it becomes work.', misconceptionId: 'energy-changes' },
    ],
  }),
  ar(15, 'isothermal', {
    assertion: 'In an isothermal expansion of an ideal gas no heat passes, because the temperature stays the same.',
    reason: 'In an isothermal expansion the internal energy of an ideal gas falls by the work that it does.',
    answer: 'D',
    hints: ['Use the first law with ΔU = 0.'],
    working: [{ title: 'Judge each', text: 'A is false: ΔU = 0, so the gas takes in as much heat as it does work. R is false: the internal energy of an ideal gas depends on T only and stays the same. It would fall in an adiabatic expansion.' }],
    explanation: 'Isothermal: ΔU = 0. Adiabatic: ΔQ = 0. The two statements mix these up.',
    errors: [
      { value: 'A', mistake: 'Took “isothermal” for “without heat”', why: 'Without heat the gas would cool while it expands. The bath has to supply heat.', misconceptionId: 'no-heat-isothermal', key: true },
      { value: 'C', mistake: 'Accepted the assertion', why: 'A constant temperature says that U is constant, not that ΔQ is zero.', misconceptionId: 'no-heat-isothermal' },
    ],
  }),
  long(16, 'adiabatic', 'complex', {
    prompt: 'An ideal gas goes slowly and without heat from P₁, V₁, T₁ to P₂, V₂, T₂, so that PV^γ is constant. Derive the work done by μ moles of the gas in terms of T₁ and T₂. (3 marks)',
    hints: ['Call the constant K and write P = K/V^γ.', 'K equals P₁V₁^γ and also P₂V₂^γ.'],
    working: [{ title: 'Points', text: 'P under the integral; the integration; K put back, and the equation of state.' }],
    explanation: 'With Cᵥ = R/(γ − 1) this is μCᵥ(T₁ − T₂), the loss of internal energy.',
    model: [
      { text: 'PV^γ = K, so W = ∫PdV = K∫dV/V^γ from V₁ to V₂.', marks: 1 },
      { text: 'W = K/(1 − γ) × [1/V₂^(γ−1) − 1/V₁^(γ−1)].', marks: 1 },
      { text: 'With K = P₂V₂^γ = P₁V₁^γ: W = (P₂V₂ − P₁V₁)/(1 − γ) = μR(T₁ − T₂)/(γ − 1), because PV = μRT.', marks: 1 },
    ],
  }),
  mcq(17, 'adiabatic', 'foundation', {
    prompt: 'Over a warm field a large mass of dry air rises. Higher up the pressure of the air around it is lower. Why does the rising air get colder?',
    conventions: ['Air is a poor conductor, so the rising air takes in and gives out hardly any heat.'],
    options: [
      { id: 'a', text: 'It expands and does work, and it pays for this with its internal energy.' },
      { id: 'b', text: 'It gives heat to the cold air around it.' },
      { id: 'c', text: 'It does not get colder, because hardly any heat passes.' },
      { id: 'd', text: 'It is compressed by the air around it.' },
    ],
    answer: 'a',
    hints: ['ΔQ is nearly zero. What does the air do while the pressure around it falls?'],
    working: [{ title: 'Adiabatic expansion', text: 'The rising air expands and pushes the air around it away, so ΔW is positive. With ΔQ = 0, ΔU = −ΔW is negative, and the air cools.' }],
    explanation: 'Dry air cools by about 1 °C for every 100 m. This is one reason why mountains are cold.',
    errors: [
      { value: 'c', mistake: 'Thought that without heat the temperature cannot change', why: 'The work of the expansion lowers the internal energy, and with it the temperature.', misconceptionId: 'temperature-constant', key: true },
      { value: 'b', mistake: 'Explained the cooling by heat', why: 'The large mass of air gives out hardly any heat, as the question says. The work is what counts.', misconceptionId: 'temperature-constant' },
      { value: 'd', mistake: 'Turned the change of the volume round', why: 'At a lower pressure the air expands. A compression would make it warmer.', misconceptionId: 'ratio-inverted' },
    ],
  }),
  ar(18, 'adiabatic', {
    assertion: 'Where an adiabat and an isotherm of the same ideal gas cross in a P–V diagram, the adiabat is the steeper one.',
    reason: 'The ratio γ = Cₚ/Cᵥ of an ideal gas is smaller than 1.',
    answer: 'C',
    hints: ['In which expansion does the gas also cool?', 'Which of Cₚ and Cᵥ is larger?'],
    working: [{ title: 'Judge each', text: 'A is true: the slope is −P/V for the isotherm and −γP/V for the adiabat, and γ is above 1. Without heat the gas also cools, so its pressure falls faster. R is false: Cₚ = Cᵥ + R, so γ is larger than 1.' }],
    explanation: 'For air the adiabat is 1.4 times as steep.',
    errors: [
      { value: 'A', mistake: 'Did not check the ratio', why: 'With γ below 1 the adiabat would be the flatter curve. Cₚ is the larger heat capacity.', misconceptionId: 'steepness-swapped', key: true },
      { value: 'D', mistake: 'Took the isotherm for the steeper curve', why: 'In an isothermal expansion heat comes in and holds the pressure up, so this curve is the flatter one.', misconceptionId: 'steepness-swapped' },
    ],
  }),
  order(19, 'isobaric-isochoric', 3, {
    prompt: 'Put the steps of the proof that Cₚ − Cᵥ = R for one mole of an ideal gas in order.',
    items: [
      { id: 'law', text: 'The first law for a small warming by ΔT is written down: ΔQ = ΔU + PΔV.' },
      { id: 'cv', text: 'In this equation ΔV is set to zero, which gives Cᵥ = ΔU/ΔT.' },
      { id: 'cp', text: 'Next, the equation is used for a constant pressure; with the result for Cᵥ it gives Cₚ = Cᵥ + PΔV/ΔT.' },
      { id: 'state', text: 'To find this last term, PV = RT is used at a constant pressure: PΔV = RΔT.' },
      { id: 'result', text: 'Putting this in gives Cₚ = Cᵥ + R.' },
    ],
    answer: ['law', 'cv', 'cp', 'state', 'result'],
    hints: ['Which law links heat and work? It comes first.', 'Cᵥ must be known before Cₚ can be written with it.'],
    working: [{ title: 'Order', text: 'The first law; constant volume; constant pressure; the equation of state; the result.' }],
    explanation: 'R is the work that one mole does while it is warmed by 1 K at a constant pressure.',
    errors: [
      { value: 'cp', mistake: 'Wrote Cₚ before Cᵥ was known', why: 'This step uses the result Cᵥ = ΔU/ΔT, so that has to be found first.', misconceptionId: 'derivation-order' },
      { value: 'state', mistake: 'Used the equation of state too early', why: 'It serves to replace PΔV/ΔT, and this term appears only with the constant pressure.', misconceptionId: 'derivation-order' },
    ],
  }),
  statements(20, 'adiabatic', 'medium', {
    statements: ['In an adiabatic compression the internal energy of an ideal gas grows by the work done on it.', 'In every adiabatic process the temperature of the gas stays the same.'],
    answer: 'C',
    conventions: [],
    hints: ['Use the first law with ΔQ = 0.'],
    working: [
      { title: 'Statement I', text: 'True: ΔQ = 0, so ΔU = −ΔW, and −ΔW is the work done on the gas.' },
      { title: 'Statement II', text: 'False: with U the temperature changes too. In a compression the gas gets warmer.' },
    ],
    explanation: 'The free expansion of an ideal gas is adiabatic and leaves T unchanged, but “every” makes the second statement false.',
    errors: [
      { value: 'A', mistake: 'Took “adiabatic” for “at a constant temperature”', why: 'Adiabatic means that no heat passes. Work can still change the temperature.', misconceptionId: 'temperature-constant', key: true },
      { value: 'B', mistake: 'Used PV = constant for the compression', why: 'Then U would stay the same. Without heat it cannot, because the work stays in the gas.', misconceptionId: 'boyle-used' },
    ],
  }),
  match(21, 'isobaric-isochoric', 'medium', {
    prompt: 'Match each slow process of an ideal gas in List I with what is true of it in List II.',
    listI: [
      { id: 'A', text: 'Isothermal expansion' },
      { id: 'B', text: 'Adiabatic expansion' },
      { id: 'C', text: 'Heating at a constant volume' },
      { id: 'D', text: 'Heating at a constant pressure' },
    ],
    listII: [
      { id: '1', text: 'All the heat becomes internal energy.' },
      { id: '2', text: 'All the heat becomes work.' },
      { id: '3', text: 'The heat becomes partly internal energy and partly work.' },
      { id: '4', text: 'Work is done without any heat.' },
    ],
    options: [
      { id: 'a', pairs: { A: '4', B: '2', C: '1', D: '3' } },
      { id: 'b', pairs: { A: '2', B: '4', C: '3', D: '1' } },
      { id: 'c', pairs: { A: '2', B: '4', C: '1', D: '3' } },
      { id: 'd', pairs: { A: '3', B: '4', C: '1', D: '2' } },
    ],
    answer: 'c',
    conventions: [],
    hints: ['For each process ask which of ΔQ, ΔU and ΔW is zero.'],
    working: [
      { title: 'Two expansions', text: 'Isothermal: ΔU = 0, so ΔQ = ΔW, A–2. Adiabatic: ΔQ = 0, B–4.' },
      { title: 'Two heatings', text: 'Constant volume: ΔW = 0, C–1. Constant pressure: T rises and the gas expands, D–3.' },
    ],
    explanation: 'A–2, B–4, C–1, D–3.',
    errors: [
      { value: 'a', mistake: 'Swapped isothermal and adiabatic', why: '“Isothermal” fixes T, and heat must pass. “Adiabatic” means that no heat passes.', misconceptionId: 'share-mixed', key: true },
      { value: 'b', mistake: 'Let the gas do work at a constant volume', why: 'Without a change of volume there is no work, so all the heat warms the gas.', misconceptionId: 'work-at-constant-volume' },
      { value: 'd', mistake: 'Let all the heat become work at a constant pressure', why: 'The volume grows at a constant pressure, so T rises, and a part of the heat stays in the gas.', misconceptionId: 'share-mixed' },
    ],
  }),
  integer(22, 'adiabatic', 'medium', {
    prompt: 'An ideal gas with γ = 1.5 at 27 °C is compressed slowly and adiabatically to one ninth of its volume. What is its absolute temperature then, in K?',
    answer: 900,
    unit: 'K',
    conventions: ['T (in K) = t (in °C) + 273.', 'Give a whole number.'],
    hints: ['TV^(γ − 1) is constant, and γ − 1 = 1/2.'],
    working: [
      { title: 'First temperature', text: '$27 + 273 = 300$ K' },
      { title: 'Power', text: '$9^{0.5} = 3$' },
      { title: 'Answer', text: '$T_2 = 300\\times3 = 900$ K' },
    ],
    explanation: 'The pressure becomes 9 × 3 = 27 times as large.',
    errors: [
      { value: 81, mistake: 'Used 27 °C as it stands', why: 'The relation holds for absolute temperatures: start from 300 K.', misconceptionId: 'celsius-in-gas-law', key: true },
      { value: 8100, mistake: 'Used the exponent γ', why: '9^1.5 = 27 belongs to the pressure. For T the exponent is γ − 1.', misconceptionId: 'exponent-mixed' },
      { value: 100, mistake: 'Turned the ratio of the volumes upside down', why: 'A gas gets hotter in an adiabatic compression.', misconceptionId: 'ratio-inverted' },
    ],
  }),
  mcq(23, 'isobaric-isochoric', 'foundation', {
    prompt: 'Two equal amounts of nitrogen are at the same temperature. One is in a rigid bottle, the other under a piston that can move freely. Both take in the same heat. Which one gets hotter?',
    conventions: ['Nitrogen behaves as an ideal gas here.'],
    options: [
      { id: 'a', text: 'The one in the rigid bottle' },
      { id: 'b', text: 'The one under the piston' },
      { id: 'c', text: 'Both get equally hot, because the heat is the same.' },
      { id: 'd', text: 'Only the one in the bottle gets hotter; the other one just expands.' },
    ],
    answer: 'a',
    hints: ['Where does a part of the heat leave the gas as work?'],
    working: [{ title: 'Compare', text: 'In the bottle all the heat becomes internal energy. Under the piston a part of it becomes work, so U and with it T grow less.' }],
    explanation: 'In other words, Cᵥ is smaller than Cₚ.',
    errors: [
      { value: 'c', mistake: 'Took the two heat capacities as equal', why: 'The gas under the piston spends a part of its heat on work.', misconceptionId: 'cp-cv-equal', key: true },
      { value: 'b', mistake: 'Swapped Cₚ and Cᵥ', why: 'Cₚ is the larger one, so at a constant pressure the same heat gives the smaller rise.', misconceptionId: 'cp-cv-swapped' },
      { value: 'd', mistake: 'Turned all the heat into work at a constant pressure', why: 'If the volume grows at a constant pressure, T must rise too: V goes with T.', misconceptionId: 'share-mixed' },
    ],
  }),
  multi(24, 'adiabatic', 'complex', {
    prompt: 'From one and the same state an ideal gas expands slowly to twice its volume: once at a constant pressure, once at a constant temperature, and once adiabatically. Which statements are right?',
    options: [
      { id: 'a', text: 'It does the most work at the constant pressure.' },
      { id: 'b', text: 'In the end its pressure is lowest after the adiabatic expansion.' },
      { id: 'c', text: 'It takes in heat in all three expansions.' },
      { id: 'd', text: 'In the end its internal energy is largest after the expansion at the constant pressure.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['The amount of gas does not change.'],
    hints: ['Draw the three curves from one point.', 'Compare the final temperatures.'],
    working: [
      { title: 'Work', text: 'Constant pressure: the highest line, so the largest area. The isotherm lies below it, the adiabat lowest: a is true.' },
      { title: 'Final pressure', text: 'P, then P/2, then P/2^γ, which is less than P/2: b is true.' },
      { title: 'Heat', text: 'In the adiabatic expansion ΔQ = 0: c is false.' },
      { title: 'Final temperature', text: '2T at the constant pressure, T on the isotherm, less than T on the adiabat: d is true.' },
    ],
    explanation: 'The order isobaric, isothermal, adiabatic is the same for the work, the heat and the final temperature.',
    errors: [
      { value: 'c', mistake: 'Let heat pass in an adiabatic process', why: 'Adiabatic means that no heat passes. The gas does its work with its internal energy.', misconceptionId: 'boyle-used', key: true },
    ],
  }),
  mcq(25, 'cyclic', 'practice', {
    prompt: 'A gas is taken once round a closed curve in a P–V diagram, anticlockwise. The curve encloses the area S. What is true of the heat?',
    options: [
      { id: 'a', text: 'In all, the gas has given out the net heat S.' },
      { id: 'b', text: 'In all, the gas has taken in the net heat S.' },
      { id: 'c', text: 'The net heat is zero, because the gas is back in its first state.' },
      { id: 'd', text: 'Nothing can be said, because an area in a P–V diagram is work and not heat.' },
    ],
    answer: 'a',
    hints: ['What is the sign of the net work done by the gas?', 'Use ΔU = 0.'],
    working: [
      { title: 'Work', text: 'Anticlockwise the gas is compressed at the higher pressures, so the net work done by the gas is −S.' },
      { title: 'Heat', text: 'ΔU = 0 over the cycle, so the net heat is −S too: the gas has given it out.' },
    ],
    explanation: 'A refrigerator runs like this: it gives out more heat than it takes in.',
    errors: [
      { value: 'b', mistake: 'Did not look at the direction', why: 'That is right for a clockwise cycle. Anticlockwise all signs are reversed.', misconceptionId: 'direction-ignored', key: true },
      { value: 'c', mistake: 'Let the net heat vanish together with ΔU', why: 'Heat is not a state variable. Only ΔU is zero.', misconceptionId: 'no-net-work' },
      { value: 'd', mistake: 'Left out the first law', why: 'The area is the net work, and with ΔU = 0 the net heat equals the net work.', misconceptionId: 'no-net-work' },
    ],
  }),
  long(26, 'cyclic', 'medium', {
    prompt: 'What is a cyclic process? Show that in a cyclic process the net heat taken in by a system equals the net work done by it. (2 marks)',
    hints: ['What do you know about U at the end of a cycle?'],
    working: [{ title: 'Points', text: 'The definition; the first law with ΔU = 0 and its reason.' }],
    explanation: 'In a P–V diagram both equal the area inside the closed curve.',
    model: [
      { text: 'In a cyclic process the system comes back to its first state after a series of changes.', marks: 1 },
      { text: 'U is a state variable, so it has its first value again: ΔU = 0. The first law ΔQ = ΔU + ΔW then gives ΔQ = ΔW for the whole cycle.', marks: 1 },
    ],
  }),
  mcq(27, 'second-law', 'practice', {
    prompt: 'On a hot day someone closes all doors and windows of the kitchen and leaves the door of the running refrigerator wide open. What happens to the kitchen in the course of a few hours?',
    conventions: ['The walls of the kitchen let no heat pass. The refrigerator stands inside the kitchen, together with its warm back.'],
    options: [
      { id: 'a', text: 'It gets warmer.' },
      { id: 'b', text: 'It gets cooler.' },
      { id: 'c', text: 'Its temperature stays the same, because the heat only goes round.' },
      { id: 'd', text: 'It gets warmer only if the refrigerator has no good cooling gas.' },
    ],
    answer: 'a',
    hints: ['Take the kitchen with the refrigerator as one system. What goes in from outside?'],
    working: [{ title: 'First law for the kitchen', text: 'The heat taken out of the air in front is given back to the air behind, together with the work of the motor. In all, the electrical energy of the motor goes into the kitchen, and nothing goes out.' }],
    explanation: 'An air conditioner cools a room only because its warm side is outside.',
    errors: [
      { value: 'b', mistake: 'Forgot the warm back of the refrigerator', why: 'All the heat that is taken out of the air comes back at the rear, and the work of the motor with it.', misconceptionId: 'fridge-cools-room', key: true },
      { value: 'c', mistake: 'Left out the work of the motor', why: 'The motor uses electrical energy all the time, and this ends up as internal energy of the kitchen.', misconceptionId: 'fridge-cools-room' },
      { value: 'd', mistake: 'Let the working substance decide', why: 'Every refrigerator gives out more heat than it takes in, whatever its substance.', misconceptionId: 'substance-decides' },
    ],
  }),
  long(28, 'second-law', 'medium', {
    prompt: 'Give the Kelvin–Planck statement and the Clausius statement of the second law of thermodynamics. Why does a refrigerator not go against the law? (3 marks)',
    hints: ['Both statements contain the words “only result”.'],
    working: [{ title: 'Points', text: 'Kelvin–Planck; Clausius; the work in the refrigerator.' }],
    explanation: 'Each of the two statements follows from the other.',
    model: [
      { text: 'Kelvin–Planck: no process is possible whose only result is that heat is taken from a reservoir and turned completely into work.', marks: 1 },
      { text: 'Clausius: no process is possible whose only result is that heat passes from a colder body to a hotter one.', marks: 1 },
      { text: 'In a refrigerator heat does go from cold to hot, but this is not the only result: work from outside is used up and becomes heat as well.', marks: 1 },
    ],
  }),
  ar(29, 'second-law', {
    assertion: 'A running refrigerator gives more heat to the kitchen than it takes out of its cold space.',
    reason: 'In each cycle the work of the motor is given out as heat, together with the heat from the cold space.',
    answer: 'A',
    hints: ['Use the first law for one cycle of the machine.'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: over a cycle ΔU = 0, so the heat given out is the heat taken in plus the work.' }],
    explanation: 'So the back of a refrigerator needs free air around it.',
    errors: [
      { value: 'D', mistake: 'Thought that a refrigerator makes heat disappear', why: 'It only moves heat from one place to another, and its work comes on top.', misconceptionId: 'fridge-cools-room', key: true },
      { value: 'B', mistake: 'Did not connect the two statements', why: 'The difference between the two amounts of heat is just the work of the motor.', misconceptionId: 'fridge-cools-room' },
    ],
  }),
  mcq(30, 'reversible', 'foundation', {
    prompt: 'A gas in a metal cylinder expands and pushes a piston. How can this be brought nearer to a reversible process?',
    options: [
      { id: 'a', text: 'Let the piston move more slowly, and take away its friction.' },
      { id: 'b', text: 'Let the piston move as fast as possible, so that no heat is lost.' },
      { id: 'c', text: 'Let it move slowly; the friction does not matter then.' },
      { id: 'd', text: 'Press the gas back afterwards; then every expansion is reversible.' },
    ],
    answer: 'a',
    hints: ['Two conditions must be met.'],
    working: [{ title: 'Two conditions', text: 'The gas must always be as good as in equilibrium, so the change must be slow. And no work may be turned into heat by friction.' }],
    explanation: 'In a slow expansion the pressure of the gas is only a tiny bit larger than the pressure from outside. A tiny change turns it round.',
    errors: [
      { value: 'c', mistake: 'Took slowness as sufficient', why: 'Friction turns work into heat, however slowly the piston moves.', misconceptionId: 'slow-is-enough', key: true },
      { value: 'b', mistake: 'Took “without heat” for “reversible”', why: 'In a fast expansion the gas is not in equilibrium. Adiabatic and reversible are two different things.', misconceptionId: 'adiabatic-is-reversible' },
      { value: 'd', mistake: 'Looked only at the gas', why: 'The surroundings must also be as they were at the end. After a fast expansion they are not.', misconceptionId: 'system-only' },
    ],
  }),
  long(31, 'reversible', 'medium', {
    prompt: 'What is a reversible process? Name the two conditions that it must satisfy, and give two examples of irreversible processes. (3 marks)',
    hints: ['Do not forget the surroundings in the definition.'],
    working: [{ title: 'Points', text: 'The definition; the two conditions; two examples.' }],
    explanation: 'A reversible process is an ideal. Real processes can only come near to it.',
    model: [
      { text: 'A process is reversible if it can be turned back so that both the system and its surroundings are again in their first states, with no other change anywhere.', marks: 1 },
      { text: 'It must be quasi-static, so that the system is always as good as in equilibrium, and there must be no friction or other loss of this kind.', marks: 1 },
      { text: 'Irreversible, any two: heat that passes from a hot body to a cold one, free expansion of a gas, two gases that mix, motion with friction, a burning fuel.', marks: 1 },
    ],
  }),
  ar(32, 'reversible', {
    assertion: 'When an ideal gas expands freely into an empty, insulated vessel, its final temperature is the same as at first.',
    reason: 'By a slow compression in contact with a bath the gas can be brought back to its first volume at its first temperature.',
    answer: 'B',
    hints: ['Judge each statement by itself first.', 'Which law gives you the final temperature?'],
    working: [{ title: 'Judge each', text: 'A is true: no work and no heat, so ΔU = 0, and T of an ideal gas is as before. R is true too: an isothermal compression does this, with work from outside. But R does not explain A, and it does not make the free expansion reversible.' }],
    explanation: 'After the way back, the bath has gained heat and someone has done work: the surroundings have changed.',
    errors: [
      { value: 'A', mistake: 'Took two true statements as cause and effect', why: 'The final temperature follows from the first law with W = 0 and Q = 0, not from what is done with the gas later.', misconceptionId: 'system-only', key: true },
      { value: 'D', mistake: 'Let the gas do work against the vacuum and cool', why: 'In an empty vessel there is nothing to push away, so W = 0, and U does not change.', misconceptionId: 'work-against-vacuum' },
    ],
  }),
  mcq(
    33,
    'heat-engine',
    'entrance',
    {
      prompt: 'A reversible engine has an efficiency of 1/8. It is now run backwards as a refrigerator between the same two reservoirs. What is its coefficient of performance?',
      conventions: ['The coefficient of performance is the heat taken from the cold reservoir divided by the work.'],
      options: [
        { id: 'a', text: '7' },
        { id: 'b', text: '8' },
        { id: 'c', text: '1/7' },
        { id: 'd', text: '7/8' },
      ],
      answer: 'a',
      hints: ['Take W = 1 J. How large are Q₁ and Q₂?'],
      working: [
        { title: 'Engine', text: '$\\eta = \\dfrac{W}{Q_1} = \\dfrac{1}{8}$: for W = 1 J, Q₁ = 8 J and Q₂ = 7 J.' },
        { title: 'Refrigerator', text: 'Run backwards, all amounts stay the same: $\\alpha = \\dfrac{Q_2}{W} = 7$.' },
      ],
      explanation: 'In general α = 1/η − 1. A poor engine makes a good refrigerator.',
      errors: [
        { value: 'b', mistake: 'Used Q₁ instead of Q₂', why: 'Q₁/W = 8 counts the heat for the warm side. A refrigerator is judged by Q₂.', misconceptionId: 'heat-balance', key: true },
        { value: 'c', mistake: 'Turned the ratio upside down', why: 'α is Q₂/W, not W/Q₂.', misconceptionId: 'cop-inverted' },
        { value: 'd', mistake: 'Took Q₂/Q₁', why: 'This is the part of the heat that the engine gives out. For the refrigerator divide by W.', misconceptionId: 'rejected-as-efficiency' },
      ],
    },
    ADVANCED,
  ),
  mcq(
    34,
    'carnot',
    'entrance',
    {
      prompt: 'Two Carnot engines work one after the other. The first one takes heat from a source at 900 K and gives heat to a body at the temperature T. The second one takes in this heat at T and gives heat to a sink at 400 K. Both have the same efficiency. How large is T?',
      options: [
        { id: 'a', text: '600 K' },
        { id: 'b', text: '650 K' },
        { id: 'c', text: '500 K' },
        { id: 'd', text: '600 °C' },
      ],
      answer: 'a',
      hints: ['Equal efficiencies mean equal ratios of the temperatures.'],
      working: [
        { title: 'Equal efficiencies', text: '$1 - \\dfrac{T}{900} = 1 - \\dfrac{400}{T}$, so $T^2 = 900\\times400$' },
        { title: 'Answer', text: '$T = 30\\times20 = 600$ K. Each engine has the efficiency 1/3.' },
      ],
      explanation: 'If the two engines did equal work, T would be the plain mean, 650 K.',
      errors: [
        { value: 'b', mistake: 'Took the plain mean of the two temperatures', why: 'Equal differences of temperature do not give equal efficiencies. The ratio counts: 650/900 is not 400/650.', misconceptionId: 'efficiency-by-source', key: true },
        { value: 'c', mistake: 'Took the difference of the two temperatures', why: '900 − 400 is the whole drop. T must make the ratios T/900 and 400/T equal.', misconceptionId: 'wrong-denominator' },
        { value: 'd', mistake: 'Gave the number with the wrong unit', why: 'The ratios hold for absolute temperatures, so T is 600 K, which is 327 °C.', misconceptionId: 'celsius-in-efficiency' },
      ],
    },
    ADVANCED,
  ),
  mcq(35, 'reversible', 'practice', {
    prompt: 'An ice cube melts on a plate in a warm room. The water is then put into a freezer and becomes an ice cube again. Was the melting reversible?',
    options: [
      { id: 'a', text: 'No: the ice is as before, but the surroundings are not.' },
      { id: 'b', text: 'Yes, because the ice is again in its first state.' },
      { id: 'c', text: 'Yes, because the ice melted very slowly.' },
      { id: 'd', text: 'No, because heat passed; only a process without heat can be reversible.' },
    ],
    answer: 'a',
    hints: ['What did the freezer need, and what did it give out?'],
    working: [{ title: 'Look at everything', text: 'Heat passed from the warm room to the cold ice, across a real difference of temperature. To undo it, the freezer needed work, and it gave extra heat to the room. The surroundings have changed.' }],
    explanation: 'Melting comes near to reversible if ice and surroundings are both at 0 °C, so that a tiny change turns it round.',
    errors: [
      { value: 'b', mistake: 'Looked only at the system', why: 'A process is reversible only if the surroundings can also be brought back.', misconceptionId: 'system-only', key: true },
      { value: 'c', mistake: 'Took slowness as sufficient', why: 'The room was warmer than the ice by a real amount, however slowly the ice melted.', misconceptionId: 'slow-is-enough' },
      { value: 'd', mistake: 'Took “without heat” for “reversible”', why: 'A slow isothermal change can be reversible although heat passes, and a free expansion without heat is not reversible.', misconceptionId: 'adiabatic-is-reversible' },
    ],
  }),
  mcq(
    36,
    'adiabatic',
    'board',
    {
      case: PUMP,
      prompt: 'What is the absolute temperature of the air just after the quick push?',
      conventions: ['The air behaves as an ideal gas. Use TV^(γ − 1) = constant and T (in K) = t (in °C) + 273.'],
      options: [
        { id: 'a', text: '432 K' },
        { id: 'b', text: '300 K' },
        { id: 'c', text: '1080 K' },
        { id: 'd', text: '208 K' },
      ],
      answer: 'a',
      hints: ['The volume becomes 2.5 times smaller.'],
      working: [
        { title: 'Before', text: '$T_1 = 27 + 273 = 300$ K, $\\ \\dfrac{V_1}{V_2} = \\dfrac{100}{40} = 2.5$' },
        { title: 'After', text: '$T_2 = 300\\times2.5^{0.4} = 300\\times1.44 = 432$ K' },
      ],
      explanation: 'This is 159 °C. The barrel feels only warm, because so little air is in it.',
      errors: [
        { value: 'b', mistake: 'Kept the temperature because no heat passes', why: 'The push does work on the air, and this work stays in it.', misconceptionId: 'temperature-constant', key: true },
        { value: 'c', mistake: 'Used the exponent γ', why: 'The exponent γ belongs to P and V. For the temperature the exponent is γ − 1.', misconceptionId: 'exponent-mixed' },
        { value: 'd', mistake: 'Turned the ratio of the volumes upside down', why: 'The air is compressed, so it gets hotter: multiply by 1.44.', misconceptionId: 'ratio-inverted' },
      ],
    },
    BOARD,
  ),
  mcq(
    37,
    'adiabatic',
    'board',
    {
      case: PUMP,
      prompt: 'What is the pressure of the air just after the quick push?',
      conventions: ['The air behaves as an ideal gas. Use PV^γ = constant.'],
      options: [
        { id: 'a', text: '360 kPa' },
        { id: 'b', text: '250 kPa' },
        { id: 'c', text: '144 kPa' },
        { id: 'd', text: '27.8 kPa' },
      ],
      answer: 'a',
      hints: ['2.5^1.4 = 2.5 × 2.5^0.4.'],
      working: [
        { title: 'Power', text: '$2.5^{1.4} = 2.5\\times1.44 = 3.6$' },
        { title: 'Pressure', text: '$P_2 = P_1\\left(\\dfrac{V_1}{V_2}\\right)^{\\gamma} = 100\\times3.6 = 360$ kPa' },
      ],
      explanation: 'While the air cools later, the pressure falls to 250 kPa, the value for a constant temperature.',
      errors: [
        { value: 'b', mistake: 'Used PV = constant', why: '100 × 2.5 = 250 kPa holds only at the first temperature. Just after the push the air is hotter.', misconceptionId: 'boyle-used', key: true },
        { value: 'c', mistake: 'Used the exponent γ − 1', why: '1.44 belongs to the temperature. For P and V the exponent is γ.', misconceptionId: 'exponent-mixed' },
        { value: 'd', mistake: 'Turned the ratio of the volumes upside down', why: 'The air is compressed, so its pressure grows: multiply by 3.6.', misconceptionId: 'ratio-inverted' },
      ],
    },
    BOARD,
  ),
  mcq(
    38,
    'first-law',
    'board',
    {
      case: PUMP,
      prompt: 'Now the handle is held fast, and the air cools back to 27 °C. How much heat does the air give out meanwhile?',
      conventions: ['Take W for the work that was done on the air during the push. The air behaves as an ideal gas.'],
      options: [
        { id: 'a', text: 'Just as much as W' },
        { id: 'b', text: 'Less than W, because the air also does work while it cools' },
        { id: 'c', text: 'None, because the air is back at its first temperature' },
        { id: 'd', text: 'More than W, because the air also gives up the internal energy that it had before the push' },
      ],
      answer: 'a',
      hints: ['Compare the internal energy before the push and at the end.', 'Does the handle move while the air cools?'],
      working: [
        { title: 'Whole way', text: 'The temperature is 27 °C at the start and at the end, so in all ΔU = 0.' },
        { title: 'Balance', text: 'W went in during the push. While the air cools, its volume is constant and no work is done, so the same amount leaves as heat.' },
      ],
      explanation: 'The pressure stays above 100 kPa all the same: the air now fills only 40 cm³.',
      errors: [
        { value: 'b', mistake: 'Let the air do work although the handle is held fast', why: 'Without a change of volume there is no work.', misconceptionId: 'sign-of-work', key: true },
        { value: 'c', mistake: 'Left out the heat', why: 'The air was hotter just after the push. It can only have cooled by giving out heat.', misconceptionId: 'heat-ignored' },
        { value: 'd', mistake: 'Took the whole internal energy away', why: 'At 27 °C the air has the internal energy that it had before the push. It gives up only what the push added.', misconceptionId: 'sign-of-energy' },
      ],
    },
    BOARD,
  ),
];
