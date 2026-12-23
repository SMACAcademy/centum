import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-12 Kinetic Theory: qualitative MCQs and assertion–reason items; long answers with marks per
 * point on the equation of state, the pressure of an ideal gas (5 marks), equipartition with the heat capacities of gases, and
 * the mean free path; the meaning of temperature in order; a case study on a stall with helium balloons (three 1-mark MCQs);
 * the Phase B entrance kinds (integer, Statement I/II, match, one-or-more-correct); and two entrance MCQs. Only items on the gas
 * laws, the equation of state, mixtures and the heat capacities of monatomic and diatomic gases carry jee-adv. Original
 * wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
const MAIN_NEET: ExamTag[] = ['jee-main', 'neet'];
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

const IDEAL_GAS = 'The gas behaves as an ideal gas.';

/** PV/(μRT) against P for one gas at two temperatures; the ideal gas would give the value 1 throughout. */
const REAL_GAS: GraphFigure = {
  type: 'graph',
  xLabel: 'pressure P',
  yLabel: 'PV/(μRT)',
  xUnit: 'MPa',
  yUnit: 'no unit',
  x: [0, 12],
  y: [0.6, 1.2],
  gridStep: [2, 0.1],
  series: [
    { label: 'X', points: [[0, 1], [2, 0.98], [4, 0.965], [6, 0.955], [8, 0.95], [10, 0.955], [11, 0.96]], style: 'solid' },
    { label: 'Y', points: [[0, 1], [2, 0.92], [4, 0.84], [6, 0.77], [8, 0.73], [10, 0.74], [11, 0.76]], style: 'dashed' },
  ],
  ariaSummary: 'The ratio PV/(μRT) against pressure for one gas at two temperatures. Both curves start at 1 at zero pressure. Curve X falls only to 0.95 at 8 megapascal, curve Y falls to 0.73 there.',
};

const BALLOONS: CaseStudy = {
  id: 'cs-balloon-stall',
  title: 'The balloon stall',
  text: 'At a school fair a pupil fills rubber balloons with helium from a steel bottle. The bottle has a volume of 10 litres, and the helium in it is at an absolute pressure of 12 × 10⁵ Pa. Each balloon is filled until it has a volume of 2.5 litres at an absolute pressure of 1.0 × 10⁵ Pa. The bottle can fill balloons only as long as its own pressure is higher than 1.0 × 10⁵ Pa. Bottle, balloons and the air around them all have the same temperature. The air is mainly nitrogen, with a little argon. The molar masses are 4 g/mol for helium, 28 g/mol for nitrogen and 40 g/mol for argon. All gases behave as ideal gases.',
};

export const handwritten: Question[] = [
  mcq(
    1,
    'molecular-nature',
    'foundation',
    {
      prompt: 'One bottle holds 1 kg of hydrogen, another one 1 kg of oxygen. Which bottle holds more molecules?',
      conventions: ['Molar masses: hydrogen 2 g/mol, oxygen 32 g/mol.'],
      options: [
        { id: 'a', text: 'The one with hydrogen, 16 times as many' },
        { id: 'b', text: 'The one with oxygen, 16 times as many' },
        { id: 'c', text: 'Both hold equally many, because the masses are equal.' },
        { id: 'd', text: 'Both hold equally many, because both gases have two atoms in a molecule.' },
      ],
      answer: 'a',
      hints: ['How many moles is 1 kg of each gas?'],
      working: [{ title: 'Moles', text: '$\\dfrac{1000}{2} = 500$ mol of hydrogen, $\\dfrac{1000}{32} = 31.25$ mol of oxygen. The ratio is 16.' }],
      explanation: 'The lighter the single molecule, the more of them make up a kilogram.',
      errors: [
        { value: 'c', mistake: 'Took equal masses for equal numbers', why: 'Equal numbers of moles have equal numbers of molecules, not equal masses.', misconceptionId: 'grams-as-moles', key: true },
        { value: 'b', mistake: 'Turned the ratio upside down', why: 'One molecule of oxygen is 16 times as heavy, so a kilogram needs 16 times fewer of them.', misconceptionId: 'mole-ratio-inverted' },
        { value: 'd', mistake: 'Looked at the number of atoms in a molecule', why: 'Two atoms in both cases say nothing about the mass of a molecule.', misconceptionId: 'atoms-for-molecules' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(2, 'molecular-nature', {
    assertion: 'A gas can be pressed into a much smaller volume, a liquid cannot.',
    reason: 'In a gas the molecules are far apart compared with their size, in a liquid they lie side by side.',
    answer: 'A',
    hints: ['Where is there empty space that can be taken away?'],
    working: [{ title: 'Judge each', text: 'Both are true. Pressing takes away the space between the molecules. A gas has much of it, a liquid hardly any. So R explains A.' }],
    explanation: 'The molecules themselves keep their size in both cases.',
    errors: [
      { value: 'B', mistake: 'Did not connect the two statements', why: 'The empty space between the molecules is just what makes the compression possible.', misconceptionId: 'molecules-change-size', key: true },
      { value: 'C', mistake: 'Thought that the molecules of a gas are large and soft', why: 'The molecules of a gas are as large as those of the liquid. Only their distances differ.', misconceptionId: 'molecules-change-size' },
    ],
  }),
  mcq(3, 'gas-laws', 'foundation', {
    prompt: 'A fixed amount of a thin gas is compressed slowly at a constant temperature. The product PV is drawn against P. What does the graph look like?',
    conventions: [IDEAL_GAS],
    options: [
      { id: 'a', text: 'A horizontal straight line' },
      { id: 'b', text: 'A curve that falls as P grows' },
      { id: 'c', text: 'A straight line that rises from the origin' },
      { id: 'd', text: 'A straight line that falls to zero' },
    ],
    answer: 'a',
    hints: ['What does Boyle’s law say about PV?'],
    working: [{ title: 'Boyle’s law', text: 'At a constant temperature PV has the same value for every pressure. So the graph has the same height everywhere.' }],
    explanation: 'This is a sharp test for a real gas: the smallest deviation from Boyle’s law shows as a slope.',
    errors: [
      { value: 'b', mistake: 'Drew V against P', why: 'V falls as P grows, like 1/P. The product PV does not.', misconceptionId: 'one-change-forgotten', key: true },
      { value: 'c', mistake: 'Let P grow and forgot that V shrinks', why: 'When P is doubled V is halved, so the product stays.', misconceptionId: 'one-change-forgotten' },
      { value: 'd', mistake: 'Let V shrink faster than P grows', why: 'V goes with 1/P exactly, so the two changes cancel.', misconceptionId: 'ratio-inverted' },
    ],
  }),
  mcq(4, 'gas-laws', 'practice', {
    prompt: 'The volumes of different thin gases are measured at a constant pressure between 0 °C and 100 °C. The straight lines are drawn on to lower temperatures, and all of them meet the axis V = 0 at about −273 °C. What does this show?',
    options: [
      { id: 'a', text: 'There is a lowest temperature, and an ideal gas would have no volume there; real gases turn liquid before.' },
      { id: 'b', text: 'Every gas that is cooled to −273 °C vanishes.' },
      { id: 'c', text: 'All gases turn liquid at −273 °C.' },
      { id: 'd', text: 'It is an accident, because each gas has a different line.' },
    ],
    answer: 'a',
    hints: ['Which part of each line was measured, and which part was only drawn?'],
    working: [{ title: 'Measured and drawn', text: 'Only the part from 0 °C to 100 °C was measured. The common point tells where the ideal-gas law points to: the zero of the absolute scale. No real gas follows the line down to it.' }],
    explanation: 'With temperatures counted from this point, V is simply proportional to T.',
    errors: [
      { value: 'b', mistake: 'Took the drawn line for a measurement', why: 'The molecules have a volume of their own, and the gas turns liquid long before.', misconceptionId: 'zero-reached', key: true },
      { value: 'c', mistake: 'Took absolute zero for a boiling point', why: 'Each gas has its own boiling point, and all of them lie above −273 °C.', misconceptionId: 'zero-reached' },
      { value: 'd', mistake: 'Let the kind of gas decide', why: 'The slopes differ with the amount of gas, but the meeting point is the same for all.', misconceptionId: 'gas-decides' },
    ],
  }),
  mcq(5, 'ideal-gas-equation', 'foundation', {
    prompt: 'Two flasks of equal size have the same pressure. Flask 1 is at 200 K, flask 2 at 600 K. Which flask holds more molecules?',
    conventions: ['Both gases behave as ideal gases. Flask 1 holds argon, flask 2 helium.'],
    options: [
      { id: 'a', text: 'Flask 1, three times as many' },
      { id: 'b', text: 'Flask 2, three times as many' },
      { id: 'c', text: 'Both hold equally many, because P and V are equal.' },
      { id: 'd', text: 'Flask 2, ten times as many, because helium atoms are ten times lighter' },
    ],
    answer: 'a',
    hints: ['N = PV/(k_BT).'],
    working: [{ title: 'Compare', text: 'P and V are the same, so N goes with 1/T. At one third of the temperature there are three times as many molecules.' }],
    explanation: 'The cooler molecules push less, so more of them are needed for the same pressure.',
    errors: [
      { value: 'c', mistake: 'Left out the temperature', why: 'Equal volumes hold equally many molecules only at the same pressure and the same temperature.', misconceptionId: 'one-temperature-for-both', key: true },
      { value: 'b', mistake: 'Turned the ratio upside down', why: 'At the same P and V the product NT is fixed. A higher T goes with a smaller N.', misconceptionId: 'one-temperature-for-both' },
      { value: 'd', mistake: 'Let the mass of the atoms decide', why: 'The mass does not appear in PV = Nk_BT.', misconceptionId: 'molar-mass-misused' },
    ],
  }),
  mcq(6, 'ideal-gas-equation', 'practice', {
    prompt: 'The graph shows PV/(μRT) for one and the same real gas at two temperatures, X and Y. Which curve belongs to the higher temperature?',
    figure: REAL_GAS,
    conventions: ['Both temperatures are ordinary ones, at which the attraction between the molecules still makes PV smaller than μRT.'],
    options: [
      { id: 'a', text: 'X, because it stays nearer to the value of an ideal gas' },
      { id: 'b', text: 'Y, because hot molecules attract each other more' },
      { id: 'c', text: 'Neither: at zero pressure both have the value 1, so the temperatures are equal.' },
      { id: 'd', text: 'Neither: for a real gas PV/(μRT) is 1 at all pressures.' },
    ],
    answer: 'a',
    hints: ['What value would an ideal gas have?', 'Does a fast molecule feel the attraction of the others more or less?'],
    working: [{ title: 'Compare with 1', text: 'For an ideal gas the ratio is 1 at every pressure. At a higher temperature the molecules are faster, and the attraction changes their motion less. So the curve nearer to 1 belongs to the higher temperature: X.' }],
    explanation: 'At very low pressure every gas becomes ideal. This is why both curves start at 1.',
    errors: [
      { value: 'b', mistake: 'Expected a hot gas to be less ideal', why: 'The forces do not grow with T. For fast molecules they matter less.', misconceptionId: 'always-ideal', key: true },
      { value: 'c', mistake: 'Looked at the first point only', why: 'At very low pressure the ratio is 1 at any temperature. The curves differ at higher pressure.', misconceptionId: 'one-temperature-for-both' },
      { value: 'd', mistake: 'Took the real gas for an ideal one', why: 'This holds only for an ideal gas. The graph shows values down to 0.73.', misconceptionId: 'always-ideal' },
    ],
  }),
  ar(7, 'ideal-gas-equation', {
    assertion: 'A real gas behaves most nearly like an ideal gas at high pressure and low temperature.',
    reason: 'At high pressure the molecules of a gas are farther apart than at low pressure.',
    answer: 'D',
    hints: ['Judge each statement by itself first.', 'What does pressing do to the distances?'],
    working: [{ title: 'Judge each', text: 'A is false: low pressure and high temperature are needed. R is false too: at a high pressure more molecules share each cubic metre, so they are closer together.' }],
    explanation: 'Far apart and fast: then the size of the molecules and the forces between them do not matter.',
    errors: [
      { value: 'A', mistake: 'Turned both conditions round', why: 'High pressure and low temperature are the way to make a gas liquid, not ideal.', misconceptionId: 'always-ideal', key: true },
      { value: 'C', mistake: 'Kept the wrong conditions but saw that R is false', why: 'A is false as well: a dense, cold gas is far from ideal.', misconceptionId: 'always-ideal' },
    ],
  }),
  long(8, 'ideal-gas-equation', 'medium', {
    prompt: 'Write the equation of state of an ideal gas for μ moles and for N molecules. How are the two constants in it related? Under which conditions does a real gas follow the equation closely, and why? (3 marks)',
    hints: ['N = μN_A links the two forms.', 'Think of the size of the molecules and of the forces between them.'],
    working: [{ title: 'Points', text: 'The two forms; the relation of the constants; the conditions with the reason.' }],
    explanation: 'The equation is a limit that every real gas comes near to as its pressure falls.',
    model: [
      { text: 'PV = μRT for μ moles and PV = Nk_BT for N molecules, with T the absolute temperature.', marks: 1 },
      { text: 'N = μN_A, so k_B = R/N_A: Boltzmann’s constant is the gas constant for one molecule, 1.38 × 10⁻²³ J/K.', marks: 1 },
      { text: 'At low pressure and high temperature. Then the molecules are far apart and fast, so their own volume and the forces between them can be neglected.', marks: 1 },
    ],
  }),
  mcq(9, 'partial-pressures', 'practice', {
    prompt: 'A vessel holds equal masses of hydrogen and helium at one temperature. What is the ratio of the partial pressure of the hydrogen to that of the helium?',
    conventions: ['Both behave as ideal gases. Molar masses: hydrogen 2 g/mol, helium 4 g/mol.'],
    options: [
      { id: 'a', text: '2 : 1' },
      { id: 'b', text: '1 : 1' },
      { id: 'c', text: '1 : 2' },
      { id: 'd', text: '4 : 1' },
    ],
    answer: 'a',
    hints: ['How many moles of each gas are in 4 g?'],
    working: [{ title: 'Moles', text: 'In 4 g there are 2 mol of hydrogen and 1 mol of helium. At the same V and T the partial pressures are in the ratio of the moles, 2 : 1.' }],
    explanation: 'It does not matter that a hydrogen molecule has two atoms: it moves and hits the wall as one.',
    errors: [
      { value: 'b', mistake: 'Shared the pressure by the masses', why: 'The equation of state counts moles, not grams.', misconceptionId: 'shared-by-mass', key: true },
      { value: 'c', mistake: 'Took the ratio of the molar masses', why: 'The lighter molecules are more numerous in the same mass, so the ratio is the other way round.', misconceptionId: 'shared-by-mass' },
      { value: 'd', mistake: 'Counted the two atoms of hydrogen apart', why: 'The atoms of a molecule fly together. The molecule counts once.', misconceptionId: 'atoms-counted' },
    ],
  }),
  integer(10, 'partial-pressures', 'medium', {
    prompt: 'A rigid vessel of 8.31 litres holds 16 g of oxygen and 14 g of nitrogen at 47 °C. What is the pressure in it, in kPa?',
    answer: 320,
    unit: 'kPa',
    conventions: ['Both behave as ideal gases, and they do not react. Molar masses: oxygen 32 g/mol, nitrogen 28 g/mol.', 'R = 8.31 J/(mol K). T (in K) = t (in °C) + 273. 1 kPa × 1 litre = 1 J.', 'Give a whole number.'],
    hints: ['How many moles are there in all?'],
    working: [
      { title: 'Moles', text: '$\\dfrac{16}{32} + \\dfrac{14}{28} = 0.5 + 0.5 = 1.0$ mol' },
      { title: 'Pressure', text: '$P = \\dfrac{1.0\\times8.31\\times320}{8.31} = 320$ kPa' },
    ],
    explanation: 'Each gas makes one half of the pressure, although their masses differ.',
    errors: [
      { value: 160, mistake: 'Counted one gas only', why: 'Both gases press on the walls. Each has a partial pressure of 160 kPa.', misconceptionId: 'one-gas-only', key: true },
      { value: 47, mistake: 'Used the temperature in °C', why: 'The equation of state needs kelvin: 47 °C is 320 K.', misconceptionId: 'celsius-in-gas-law' },
    ],
  }),
  long(11, 'kinetic-pressure', 'complex', {
    prompt: 'State three assumptions of the kinetic theory of gases. Then derive the formula for the pressure of an ideal gas in terms of the number density n, the mass m of a molecule and the mean square speed. (5 marks)',
    hints: ['Begin with one molecule that hits a wall at right angles to the x-axis.', 'No direction is preferred.'],
    working: [{ title: 'Points', text: 'Assumptions; momentum given by one hit; number of hits; pressure along x; three equal directions.' }],
    explanation: 'With the density ρ = nm the result is also P = ⅓ρ × (mean square speed).',
    model: [
      { text: 'Any three: a gas has a very large number of molecules, which move at random; they are very small compared with their distances; there are no forces between them except during collisions; the collisions are elastic and very short.', marks: 1 },
      { text: 'A molecule with the component v_x hits a wall of area A and comes back with −v_x. It gives the momentum 2mv_x to the wall.', marks: 1 },
      { text: 'In the time Δt only molecules within the distance v_xΔt reach the wall, and one half of them moves towards it: ½nAv_xΔt hits.', marks: 1 },
      { text: 'The momentum given in Δt is ½nAv_xΔt × 2mv_x = nmAv_x²Δt. The force is this divided by Δt, the pressure the force divided by A. With the mean over all molecules, P = nm × mean of v_x².', marks: 1 },
      { text: 'All directions are equally likely, so the mean of v_x² is one third of the mean of v². Hence P = ⅓nm × (mean square speed).', marks: 1 },
    ],
  }),
  mcq(
    12,
    'kinetic-pressure',
    'foundation',
    {
      prompt: 'Suppose every molecule of a gas in a rigid vessel suddenly became three times as fast. What would happen to the pressure?',
      conventions: [IDEAL_GAS],
      options: [
        { id: 'a', text: 'It would become 9 times as large.' },
        { id: 'b', text: 'It would become 3 times as large.' },
        { id: 'c', text: 'It would become 27 times as large.' },
        { id: 'd', text: 'It would become 6 times as large.' },
      ],
      answer: 'a',
      hints: ['How hard does each molecule hit? How often does it come?'],
      working: [{ title: 'Two effects', text: 'Each hit gives 3 times the momentum, and the hits come 3 times as often: 3 × 3 = 9. The formula says the same: P = ⅓nm × (mean square speed).' }],
      explanation: 'The absolute temperature would also be 9 times as large, as P/T is constant at a fixed volume.',
      errors: [
        { value: 'b', mistake: 'Counted only the harder hits', why: 'Faster molecules also cross the vessel in less time, so they hit the wall more often.', misconceptionId: 'speed-not-squared', key: true },
        { value: 'c', mistake: 'Counted a factor for each direction', why: 'There are two effects, harder and more often, whatever the direction. So the speed counts twice.', misconceptionId: 'speed-not-squared' },
        { value: 'd', mistake: 'Added the two effects', why: 'Three times as many hits, each three times as hard, make 3 × 3 and not 3 + 3.', misconceptionId: 'speed-not-squared' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(13, 'kinetic-pressure', {
    assertion: 'When an ideal gas is compressed slowly at a constant temperature, its molecules hit each square centimetre of the wall more often.',
    reason: 'When an ideal gas is compressed slowly at a constant temperature, the average speed of its molecules grows.',
    answer: 'C',
    hints: ['Judge each statement by itself first.', 'What fixes the average speed?'],
    working: [{ title: 'Judge each', text: 'A is true: more molecules share each cubic centimetre, so more of them arrive. R is false: at a constant temperature the average speed stays the same.' }],
    explanation: 'So the pressure grows because the hits are more frequent, not because they are harder.',
    errors: [
      { value: 'A', mistake: 'Let the smaller room make the molecules faster', why: 'The average speed depends on the temperature only, and this is kept constant.', misconceptionId: 'faster-in-less-room', key: true },
      { value: 'D', mistake: 'Explained the higher pressure by forces between the molecules, not by more hits', why: 'No forces act between them in free flight. More molecules arrive at the wall because more are in each cubic centimetre.', misconceptionId: 'collisions-make-pressure' },
    ],
  }),
  mcq(
    14,
    'kinetic-temperature',
    'foundation',
    {
      prompt: 'Two equal bottles of neon stand in the same room. One has a pressure of 5 × 10⁵ Pa, the other one of 1 × 10⁵ Pa. In which bottle is the average kinetic energy of an atom larger?',
      conventions: [IDEAL_GAS, 'Both have stood in the room for a long time.'],
      options: [
        { id: 'a', text: 'In neither: it is the same in both.' },
        { id: 'b', text: 'In the bottle with the higher pressure' },
        { id: 'c', text: 'In the bottle with the lower pressure, because each atom has more room' },
        { id: 'd', text: 'That depends on how large the bottles are.' },
      ],
      answer: 'a',
      hints: ['What do the two bottles have in common?'],
      working: [{ title: 'Same temperature', text: 'Both bottles have the temperature of the room. The average is (3/2)k_BT for each atom, so it is the same.' }],
      explanation: 'The higher pressure comes from the number of atoms: five times as many in the same volume.',
      errors: [
        { value: 'b', mistake: 'Took a high pressure for fast atoms', why: 'P = nk_BT. Here n is larger, not T.', misconceptionId: 'energy-by-mass', key: true },
        { value: 'c', mistake: 'Let the free room decide', why: 'Room for an atom changes how often it collides, not its average energy.', misconceptionId: 'energy-by-mass' },
        { value: 'd', mistake: 'Let the volume decide', why: 'Neither P nor V stands in (3/2)k_BT.', misconceptionId: 'energy-by-mass' },
      ],
    },
    NO_ADVANCED,
  ),
  order(15, 'kinetic-temperature', 3, {
    prompt: 'Put the steps in order that lead from the pressure formula of kinetic theory to the meaning of temperature.',
    items: [
      { id: 'start', text: 'Kinetic theory gives P = ⅓nm × (mean square speed).' },
      { id: 'volume', text: 'Both sides are multiplied by V; with nV = N this becomes PV = ⅓Nm × (mean square speed).' },
      { id: 'energy', text: 'The right side is written with the average kinetic energy E of a molecule: PV = ⅔NE.' },
      { id: 'compare', text: 'This is set equal to the PV of the equation of state, so ⅔NE = Nk_BT.' },
      { id: 'result', text: 'N cancels, and E = (3/2)k_BT is left.' },
    ],
    answer: ['start', 'volume', 'energy', 'compare', 'result'],
    hints: ['The equation of state has PV on one side. How do you get PV out of P?', 'Two expressions for PV can be compared.'],
    working: [{ title: 'Order', text: 'The pressure formula; times V; the kinetic energy; the comparison with the equation of state; the result.' }],
    explanation: 'So the absolute temperature is a measure of the average translational kinetic energy of a molecule.',
    errors: [
      { value: 'compare', mistake: 'Compared before the kinetic energy was there', why: 'The step uses PV = ⅔NE, so that has to be found first.', misconceptionId: 'derivation-order' },
      { value: 'energy', mistake: 'Wrote PV before V was brought in', why: 'The first formula has P alone. It must be multiplied by V first.', misconceptionId: 'derivation-order' },
    ],
  }),
  statements(16, 'kinetic-temperature', 'medium', {
    statements: ['In a mixture of two ideal gases in thermal equilibrium, the molecules of both gases have the same average translational kinetic energy.', 'In a mixture of two different ideal gases in thermal equilibrium, the molecules of both gases have the same rms speed.'],
    answer: 'C',
    conventions: ['The molecules of the two gases have different masses.'],
    hints: ['Which of the two quantities contains the mass?'],
    working: [
      { title: 'Statement I', text: 'True: the average is (3/2)k_BT for both, and T is the same.' },
      { title: 'Statement II', text: 'False: with the same ½mv² the heavier molecules have the smaller speed, √(3k_BT/m).' },
    ],
    explanation: 'Collisions make the energies equal, not the speeds.',
    errors: [
      { value: 'A', mistake: 'Took equal energies for equal speeds', why: 'The masses differ, so at equal kinetic energies the speeds must differ.', misconceptionId: 'energy-by-mass', key: true },
      { value: 'D', mistake: 'Let the mass decide on the energy', why: 'The heavier molecules are slower, and the average kinetic energy is the same.', misconceptionId: 'energy-by-mass' },
    ],
  }),
  match(17, 'kinetic-temperature', 'medium', {
    prompt: 'Match each quantity of an ideal gas in List I with what it depends on in List II.',
    listI: [
      { id: 'A', text: 'Average translational kinetic energy of a molecule' },
      { id: 'B', text: 'rms speed of the molecules' },
      { id: 'C', text: 'Mean free path of the molecules' },
      { id: 'D', text: 'Pressure' },
    ],
    listII: [
      { id: '1', text: 'Number density and temperature' },
      { id: '2', text: 'Temperature and molar mass' },
      { id: '3', text: 'Temperature only' },
      { id: '4', text: 'Number density and diameter of the molecules' },
    ],
    options: [
      { id: 'a', pairs: { A: '2', B: '3', C: '4', D: '1' } },
      { id: 'b', pairs: { A: '3', B: '2', C: '1', D: '4' } },
      { id: 'c', pairs: { A: '1', B: '2', C: '4', D: '3' } },
      { id: 'd', pairs: { A: '3', B: '2', C: '4', D: '1' } },
    ],
    answer: 'd',
    conventions: [],
    hints: ['Write down the formula of each quantity and see which letters it contains.'],
    working: [
      { title: 'Energy and speed', text: 'E = (3/2)k_BT: A–3. v_rms = √(3RT/M): B–2.' },
      { title: 'Path and pressure', text: 'l = 1/(√2 πnd²): C–4. P = nk_BT: D–1.' },
    ],
    explanation: 'A–3, B–2, C–4, D–1.',
    errors: [
      { value: 'a', mistake: 'Swapped the energy and the speed', why: 'The mass cancels in the average energy but not in the speed.', misconceptionId: 'energy-by-mass', key: true },
      { value: 'b', mistake: 'Swapped the mean free path and the pressure', why: 'The size of the molecules decides how often they meet. In P = nk_BT it does not appear.', misconceptionId: 'dependence-mixed' },
      { value: 'c', mistake: 'Let the number density decide on the energy', why: 'More molecules in a cubic metre make a higher pressure, but each has the same average energy.', misconceptionId: 'dependence-mixed' },
    ],
  }),
  mcq(
    18,
    'rms-speed',
    'foundation',
    {
      prompt: 'The absolute temperature of a gas is made three times as high. What happens to the rms speed of its molecules?',
      conventions: [`${IDEAL_GAS} Take √3 = 1.73.`],
      options: [
        { id: 'a', text: 'It becomes 1.73 times as large.' },
        { id: 'b', text: 'It becomes 3 times as large.' },
        { id: 'c', text: 'It becomes 9 times as large.' },
        { id: 'd', text: 'It stays the same if the volume is constant.' },
      ],
      answer: 'a',
      hints: ['Which quantity is proportional to T, the speed or its square?'],
      working: [{ title: 'Root', text: 'v_rms = √(3RT/M), so v_rms goes with √T: √3 = 1.73.' }],
      explanation: 'The average kinetic energy does become three times as large.',
      errors: [
        { value: 'b', mistake: 'Took the speed as proportional to T', why: 'The mean of v² is proportional to T, not v itself.', misconceptionId: 'speed-goes-with-t', key: true },
        { value: 'c', mistake: 'Squared in place of taking the root', why: 'T goes with the square of the speed. So the speed goes with the root of T.', misconceptionId: 'root-forgotten' },
        { value: 'd', mistake: 'Let the volume decide', why: 'The rms speed depends on T and on the mass of a molecule only.', misconceptionId: 'speed-by-volume' },
      ],
    },
    NO_ADVANCED,
  ),
  mcq(
    19,
    'rms-speed',
    'practice',
    {
      prompt: 'High up in the air hydrogen escapes from the Earth much more easily than oxygen at the same temperature. Why?',
      conventions: ['The escape speed at a given height is the same for all molecules.'],
      options: [
        { id: 'a', text: 'Hydrogen molecules are lighter, so at the same temperature they are faster on average.' },
        { id: 'b', text: 'Hydrogen molecules have a larger average kinetic energy at the same temperature.' },
        { id: 'c', text: 'Oxygen molecules are heavier, so they are faster and fall back sooner.' },
        { id: 'd', text: 'Both have the same rms speed, but a light molecule needs a smaller speed to escape.' },
      ],
      answer: 'a',
      hints: ['What is equal for both gases at the same temperature, and what is not?'],
      working: [{ title: 'Same T', text: 'Both have the same average kinetic energy (3/2)k_BT. With the smaller mass hydrogen has the larger speed: v_rms = √(3RT/M). So more of its molecules are faster than the escape speed.' }],
      explanation: 'Even for hydrogen the rms speed is well below the escape speed. Only the fastest molecules leave, but over a very long time this is enough.',
      errors: [
        { value: 'b', mistake: 'Took a larger speed for a larger energy', why: 'At the same temperature the average kinetic energies are equal.', misconceptionId: 'same-speed-at-same-t', key: true },
        { value: 'c', mistake: 'Made the heavier molecules faster', why: 'At the same average kinetic energy the heavier molecules are the slower ones.', misconceptionId: 'mass-ratio-inverted' },
        { value: 'd', mistake: 'Took equal temperatures for equal speeds', why: 'The escape speed is the same for all molecules. The rms speeds differ, because the masses do.', misconceptionId: 'same-speed-at-same-t' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(20, 'rms-speed', {
    assertion: 'In a gas at rest the average velocity of the molecules is zero, but their rms speed is not.',
    reason: 'The squares of the speeds are never negative, so they cannot cancel one another, while velocities in opposite directions can.',
    answer: 'A',
    hints: ['Which average keeps the directions?'],
    working: [{ title: 'Judge each', text: 'A is true: all directions are equally likely, so the velocities add up to zero. R is true, and it says just why the rms speed is not zero as well.' }],
    explanation: 'The rms speed is zero only if every molecule stands still.',
    errors: [
      { value: 'D', mistake: 'Took the average velocity for the average speed', why: 'The average of vectors can be zero although none of them is.', misconceptionId: 'velocity-for-speed', key: true },
      { value: 'B', mistake: 'Did not connect the two statements', why: 'That squares cannot cancel and velocities can is exactly the difference named in A.', misconceptionId: 'velocity-for-speed' },
    ],
  }),
  mcq(
    21,
    'degrees-of-freedom',
    'foundation',
    {
      prompt: 'A molecule of nitrogen is a rigid pair of atoms. Why is its turn about the line through the two atoms not counted as a degree of freedom?',
      options: [
        { id: 'a', text: 'About this line the molecule has practically no moment of inertia, so the turn holds no energy.' },
        { id: 'b', text: 'Because a molecule can turn about one axis only' },
        { id: 'c', text: 'Because this turn is a vibration' },
        { id: 'd', text: 'Because the turn is so fast that it cannot be measured' },
      ],
      answer: 'a',
      hints: ['Where does the mass of an atom sit?'],
      working: [{ title: 'Moment of inertia', text: 'Nearly the whole mass is in the tiny nuclei, and both lie on the line. So the moment of inertia about it is practically zero. About the two axes at right angles to it, it is not.' }],
      explanation: 'So a rigid pair of atoms has 3 translations and 2 rotations.',
      errors: [
        { value: 'b', mistake: 'Missed one of the two other axes', why: 'There are two axes at right angles to the line, and a turn counts about both.', misconceptionId: 'rotation-miscounted', key: true },
        { value: 'c', mistake: 'Took a rotation for a vibration', why: 'In a vibration the distance of the atoms changes. In this turn it does not.', misconceptionId: 'rotation-miscounted' },
        { value: 'd', mistake: 'Took “not counted” for “not seen”', why: 'It is not a question of measuring. This way of moving takes up no energy at ordinary temperatures.', misconceptionId: 'rotation-miscounted' },
      ],
    },
    NO_ADVANCED,
  ),
  mcq(
    22,
    'degrees-of-freedom',
    'practice',
    {
      prompt: 'Two equal vessels at the same temperature and pressure hold argon and oxygen. What is the ratio of the number of degrees of freedom of all molecules, argon to oxygen?',
      conventions: ['Both behave as ideal gases. Oxygen molecules have two atoms and do not vibrate. Molar masses: argon 40 g/mol, oxygen 32 g/mol.'],
      options: [
        { id: 'a', text: '3 : 5' },
        { id: 'b', text: '1 : 1' },
        { id: 'c', text: '1 : 2' },
        { id: 'd', text: '3 : 4' },
      ],
      answer: 'a',
      hints: ['How do the numbers of molecules compare?', 'How many degrees of freedom has one molecule of each gas?'],
      working: [
        { title: 'Molecules', text: 'Same P, V and T: equally many molecules in both vessels.' },
        { title: 'Degrees of freedom', text: 'A single atom has 3, a rigid pair of atoms 3 + 2 = 5. So the ratio is 3 : 5.' },
      ],
      explanation: 'The internal energies of the two gases are in the same ratio.',
      errors: [
        { value: 'b', mistake: 'Counted the molecules only', why: 'There are equally many molecules, but an oxygen molecule can also turn about two axes.', misconceptionId: 'rotation-left-out', key: true },
        { value: 'c', mistake: 'Counted the atoms', why: 'Two atoms tied together have 5 degrees of freedom, not twice 3.', misconceptionId: 'one-for-all' },
        { value: 'd', mistake: 'Counted the turn about one axis only', why: 'A pair of atoms can turn about two axes at right angles to its line.', misconceptionId: 'rotation-miscounted' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(23, 'equipartition', {
    assertion: 'At the same temperature one mole of nitrogen has more internal energy than one mole of argon, both taken as ideal gases.',
    reason: 'At the same temperature a nitrogen molecule has a larger average translational kinetic energy than an argon atom.',
    answer: 'C',
    hints: ['How large is the share of each degree of freedom?', 'Which ways of moving does nitrogen have that argon has not?'],
    working: [{ title: 'Judge each', text: 'A is true: nitrogen has (5/2)RT or more for a mole, argon (3/2)RT. R is false: the average translational kinetic energy is (3/2)k_BT for both. The surplus of nitrogen is energy of rotation.' }],
    explanation: 'Equal temperature means equal shares, not equal totals.',
    errors: [
      { value: 'A', mistake: 'Put the surplus into the translation', why: 'The three translations have the same share in every gas at this temperature.', misconceptionId: 'rotation-energy-left-out', key: true },
      { value: 'D', mistake: 'Gave all gases the same internal energy at the same temperature', why: 'Molecules that also turn hold more energy at the same temperature.', misconceptionId: 'rotation-energy-left-out' },
    ],
  }),
  mcq(
    24,
    'equipartition',
    'practice',
    {
      prompt: 'In a gas of rigid molecules in thermal equilibrium the law of equipartition gives each rotation the energy ½k_BT. What does this mean for a single molecule at one moment?',
      options: [
        { id: 'a', text: 'Its energy of rotation may be larger or smaller; ½k_BT is an average over very many molecules or over a long time.' },
        { id: 'b', text: 'It has exactly ½k_BT in each rotation.' },
        { id: 'c', text: 'It has either no energy of rotation or exactly ½k_BT.' },
        { id: 'd', text: 'Its whole energy is ½k_BT, shared among all its ways of moving.' },
      ],
      answer: 'a',
      hints: ['What happens to the molecule at the next collision?'],
      working: [{ title: 'Average', text: 'At every collision a molecule gains or loses energy. So its energy changes all the time. Only the average is fixed by the temperature.' }],
      explanation: 'With 10²³ molecules the average is so steady that nobody notices the changes of a single one.',
      errors: [
        { value: 'b', mistake: 'Took the average for the value of each molecule', why: 'The molecules of a gas have very different energies at any moment.', misconceptionId: 'equal-at-each-moment', key: true },
        { value: 'c', mistake: 'Took the average for a fixed portion', why: '½k_BT is an average, not a portion that is handed out.', misconceptionId: 'equal-at-each-moment' },
        { value: 'd', mistake: 'Shared one ½k_BT among all ways of moving', why: 'Each degree of freedom has ½k_BT of its own.', misconceptionId: 'half-forgotten' },
      ],
    },
    NO_ADVANCED,
  ),
  long(25, 'gas-heat-capacities', 'medium', {
    prompt: 'State the law of equipartition of energy. Use it to find Cᵥ, Cₚ and γ (i) for a monatomic ideal gas, (ii) for an ideal gas of rigid diatomic molecules. (3 marks)',
    hints: ['Write down the internal energy of one mole first.', 'Cₚ = Cᵥ + R.'],
    working: [{ title: 'Points', text: 'The law; the monatomic gas; the diatomic gas.' }],
    explanation: 'If the diatomic molecule also vibrates, Cᵥ becomes larger by R.',
    model: [
      { text: 'In thermal equilibrium at the temperature T the energy is shared equally among all degrees of freedom; each has ½k_BT on average for a molecule.', marks: 1 },
      { text: '(i) f = 3: U = (3/2)RT for a mole, so Cᵥ = (3/2)R, Cₚ = (5/2)R and γ = 5/3 = 1.67.', marks: 1 },
      { text: '(ii) f = 3 + 2 = 5: U = (5/2)RT, so Cᵥ = (5/2)R, Cₚ = (7/2)R and γ = 7/5 = 1.40.', marks: 1 },
    ],
  }),
  multi(26, 'gas-heat-capacities', 'complex', {
    prompt: 'One mole of an ideal monatomic gas M and one mole of an ideal gas D of rigid diatomic molecules have the same temperature. Which statements are right?',
    options: [
      { id: 'a', text: 'The difference Cₚ − Cᵥ is the same for both.' },
      { id: 'b', text: 'The ratio Cₚ/Cᵥ is larger for M.' },
      { id: 'c', text: 'Both have the same internal energy.' },
      { id: 'd', text: 'If both do the same work in an adiabatic expansion, M cools more.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['Only the kinetic energy of the molecules counts as internal energy.'],
    hints: ['Compare Cᵥ of the two gases first.', 'In an adiabatic expansion the work is paid with internal energy.'],
    working: [
      { title: 'Difference and ratio', text: 'Cₚ − Cᵥ = R for every ideal gas: a is true. The ratios are 5/3 for M and 7/5 for D: b is true.' },
      { title: 'Internal energy', text: '(3/2)RT for M and (5/2)RT for D: c is false.' },
      { title: 'Cooling', text: 'W = Cᵥ × (fall of T) for one mole. The same W with the smaller Cᵥ gives the larger fall: d is true.' },
    ],
    explanation: 'The more ways of moving a molecule has, the less the temperature changes for the same energy.',
    errors: [{ value: 'c', mistake: 'Took the same temperature for the same internal energy', why: 'The molecules of D also turn, and this takes 2 × ½RT more for a mole.', misconceptionId: 'wrong-freedom', key: true }],
  }),
  integer(27, 'gas-heat-capacities', 'complex', {
    prompt: '3 mol of helium are mixed with x mol of hydrogen, whose molecules are rigid. The mixture has Cₚ/Cᵥ = 1.5. How large is x, in mol?',
    answer: 3,
    unit: 'mol',
    conventions: ['Both behave as ideal gases, and they do not react. A helium molecule is a single atom, a hydrogen molecule has two atoms.', 'Give a whole number.'],
    hints: ['Find Cᵥ of the mixture from the ratio first.', 'Cᵥ of a mixture is the average over the moles.'],
    working: [
      { title: 'From the ratio', text: '$1 + \\dfrac{R}{C_V} = 1.5$, so $C_V = 2R$' },
      { title: 'From the parts', text: '$\\dfrac{3\\times\\tfrac{3}{2}R + x\\times\\tfrac{5}{2}R}{3 + x} = 2R$, so $4.5 + 2.5x = 6 + 2x$ and $x = 3$' },
    ],
    explanation: '2R lies midway between (3/2)R and (5/2)R, so the two gases have equal numbers of moles.',
    errors: [
      { value: 5, mistake: 'Balanced the degrees of freedom, 3 × 5 = 5 × 3', why: 'The average of Cᵥ over the moles must be 2R. With 5 mol of hydrogen it is 2.125 R.', misconceptionId: 'moles-left-out', key: true },
      { value: 6, mistake: 'Counted the atoms of hydrogen as moles', why: 'Moles of molecules count. The two atoms are already in the 5 degrees of freedom.', misconceptionId: 'wrong-freedom' },
    ],
  }),
  mcq(
    28,
    'mean-free-path',
    'foundation',
    {
      prompt: 'Two gases have equally many molecules in a cubic metre. The molecules of gas B have three times the diameter of those of gas A. How does the mean free path in B compare with that in A?',
      options: [
        { id: 'a', text: 'It is one ninth as long.' },
        { id: 'b', text: 'It is one third as long.' },
        { id: 'c', text: 'It is nine times as long.' },
        { id: 'd', text: 'It is just as long, because the number of molecules is the same.' },
      ],
      answer: 'a',
      hints: ['How large a target does each molecule offer?'],
      working: [{ title: 'Cross-section', text: 'l goes with 1/(nd²). Three times the diameter means nine times the area, so one ninth of the path.' }],
      explanation: 'Even so, l is still much longer than the molecule itself in a thin gas.',
      errors: [
        { value: 'b', mistake: 'Did not square the diameter', why: 'What counts is the area of the target, πd².', misconceptionId: 'diameter-misused', key: true },
        { value: 'c', mistake: 'Turned the ratio upside down', why: 'Thicker molecules are hit more easily, so the path becomes shorter.', misconceptionId: 'density-inverted' },
        { value: 'd', mistake: 'Left out the size of the molecules', why: 'Points would never meet. The larger the molecules, the sooner they collide.', misconceptionId: 'diameter-misused' },
      ],
    },
    NO_ADVANCED,
  ),
  mcq(
    29,
    'mean-free-path',
    'practice',
    {
      prompt: 'A gas in a rigid sealed vessel is heated until its absolute temperature is 16 times as high. How does the number of collisions of a molecule in each second change?',
      conventions: [IDEAL_GAS],
      options: [
        { id: 'a', text: 'It becomes 4 times as large.' },
        { id: 'b', text: 'It becomes 16 times as large.' },
        { id: 'c', text: 'It stays the same, because the mean free path stays the same.' },
        { id: 'd', text: 'It falls to one quarter.' },
      ],
      answer: 'a',
      hints: ['Number of collisions in a second = speed ÷ mean free path.', 'What happens to each of the two?'],
      working: [
        { title: 'Path', text: 'The same molecules are in the same volume, so n and the mean free path stay the same.' },
        { title: 'Speed', text: 'The speed goes with √T: √16 = 4. So each molecule collides 4 times as often.' },
      ],
      explanation: 'The way between two collisions is as long as before, but it takes a quarter of the time.',
      errors: [
        { value: 'c', mistake: 'Left out that the molecules are faster', why: 'The path is the same, but a faster molecule covers it in less time.', misconceptionId: 'rate-inverted', key: true },
        { value: 'b', mistake: 'Took the speed as proportional to T', why: 'The speed goes with the root of T, so it becomes only 4 times as large.', misconceptionId: 'path-with-temperature' },
        { value: 'd', mistake: 'Gave the change of the time between two collisions', why: 'The time falls to one quarter, so the number of collisions in a second becomes 4 times as large.', misconceptionId: 'rate-inverted' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(30, 'mean-free-path', {
    assertion: 'A smell spreads only slowly through a room with still air, although the molecules fly at some hundred metres per second.',
    reason: 'In a rigid sealed vessel the mean free path of the molecules of an ideal gas does not depend on the temperature.',
    answer: 'B',
    hints: ['Judge each statement by itself first.', 'Which fact would really explain A?'],
    working: [{ title: 'Judge each', text: 'A is true: a molecule collides very often and moves on in a zigzag. R is true as well, because n does not change in such a vessel. But R says nothing about why the smell is slow.' }],
    explanation: 'The explanation is that the mean free path is very short, not that it is independent of T.',
    errors: [
      { value: 'A', mistake: 'Took two true statements as cause and effect', why: 'The smell is slow because the free path is short. Whether it changes with T is another question.', misconceptionId: 'spreading-misread', key: true },
      { value: 'C', mistake: 'Let the free path change with the temperature in a sealed vessel', why: 'The same molecules in the same volume are just as crowded, so the path is as long as before.', misconceptionId: 'path-with-temperature' },
    ],
  }),
  long(31, 'mean-free-path', 'medium', {
    prompt: 'What is the mean free path of the molecules of a gas? Write its formula and name the quantities in it. How does it change when the gas is heated (i) in a rigid sealed vessel, (ii) at constant pressure? Give reasons. (3 marks)',
    hints: ['What happens to the number of molecules in a cubic metre in each case?'],
    working: [{ title: 'Points', text: 'The definition; the formula; the two cases with reasons.' }],
    explanation: 'Temperature acts on the free path only through the number density.',
    model: [
      { text: 'The mean free path is the average distance that a molecule travels between two collisions.', marks: 1 },
      { text: 'l = 1/(√2 πnd²), with n the number of molecules in a unit volume and d the diameter of a molecule.', marks: 1 },
      { text: '(i) n stays the same, so l stays the same. (ii) n = P/(k_BT) falls as T rises, so l grows in proportion to T.', marks: 1 },
    ],
  }),
  mcq(
    32,
    'gas-laws',
    'entrance',
    {
      prompt: 'An ideal gas is changed in such a way that the product PT stays constant all the time. How does its volume depend on its absolute temperature?',
      conventions: ['The amount of gas is fixed.'],
      options: [
        { id: 'a', text: 'V is proportional to T².' },
        { id: 'b', text: 'V is proportional to T.' },
        { id: 'c', text: 'V is proportional to 1/T.' },
        { id: 'd', text: 'V does not change.' },
      ],
      answer: 'a',
      hints: ['Write P as a constant divided by T, and put it into PV = μRT.'],
      working: [{ title: 'Put P in', text: '$P = \\dfrac{c}{T}$, so $V = \\dfrac{\\mu RT}{P} = \\dfrac{\\mu R}{c}\\,T^2$' }],
      explanation: 'When such a gas is heated its pressure falls, so it expands even more than at constant pressure.',
      errors: [
        { value: 'b', mistake: 'Used the law for a constant pressure', why: 'Here P falls as T grows, and this makes V larger once more by the factor T.', misconceptionId: 'one-change-forgotten', key: true },
        { value: 'c', mistake: 'Turned the relation round', why: 'P goes with 1/T. V = μRT/P has P below the line.', misconceptionId: 'ratio-inverted' },
        { value: 'd', mistake: 'Let the two changes cancel', why: 'V would stay the same if P/T were constant, not PT.', misconceptionId: 'one-change-forgotten' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    33,
    'gas-heat-capacities',
    'entrance',
    {
      prompt: 'The heat capacities of hydrogen gas are measured from very low to very high temperatures. The molar Cᵥ grows in steps, from about (3/2)R to (5/2)R and then on towards (7/2)R. What happens to γ = Cₚ/Cᵥ?',
      conventions: [IDEAL_GAS],
      options: [
        { id: 'a', text: 'It falls, from 5/3 to 7/5 and then on towards 9/7.' },
        { id: 'b', text: 'It grows, from 5/3 to 5/2 and then on towards 7/2.' },
        { id: 'c', text: 'It is 7/5 all the time, because hydrogen is diatomic.' },
        { id: 'd', text: 'It falls, from 3/5 to 5/7 and then on towards 7/9.' },
      ],
      answer: 'a',
      hints: ['What is Cₚ in each of the three ranges?'],
      working: [
        { title: 'Cₚ in each range', text: 'Cₚ = Cᵥ + R: (5/2)R, (7/2)R, then towards (9/2)R.' },
        { title: 'Ratio', text: '5/3 = 1.67, 7/5 = 1.40, 9/7 = 1.29.' },
      ],
      explanation: 'First only the translations take in heat, then the rotations as well, and at last the vibration.',
      errors: [
        { value: 'c', mistake: 'Took the degrees of freedom as fixed', why: 'Rotation and vibration take part only when the gas is warm enough. The formula counts the active ways of moving.', misconceptionId: 'vibration-miscounted', key: true },
        { value: 'b', mistake: 'Compared Cᵥ of a later range with R', why: 'γ is Cₚ divided by Cᵥ in the same range. It never exceeds 5/3 for an ideal gas.', misconceptionId: 'gamma-misused' },
        { value: 'd', mistake: 'Turned the ratio upside down', why: 'Cₚ is the larger of the two, so γ is always greater than 1. The numbers 3/5, 5/7, 7/9 would even grow.', misconceptionId: 'cp-cv-swapped' },
      ],
    },
    MAIN_NEET,
  ),
  mcq(
    34,
    'ideal-gas-equation',
    'board',
    {
      case: BALLOONS,
      prompt: 'How many balloons can the bottle fill?',
      conventions: ['No helium is lost, and the balloons are empty at first.'],
      options: [
        { id: 'a', text: '44' },
        { id: 'b', text: '48' },
        { id: 'c', text: '4' },
        { id: 'd', text: '40' },
      ],
      answer: 'a',
      hints: ['At a constant temperature the amount of gas is proportional to PV.', 'How much helium stays in the bottle at the end?'],
      working: [
        { title: 'Helium that can leave', text: 'The pressure of the bottle falls from 12 × 10⁵ Pa to 1.0 × 10⁵ Pa. Measured at 1.0 × 10⁵ Pa, $(12 - 1)\\times10 = 110$ litres leave it.' },
        { title: 'Balloons', text: '$\\dfrac{110}{2.5} = 44$' },
      ],
      explanation: 'At the end 10 litres of helium at 1.0 × 10⁵ Pa stay in the bottle. Without a pump nobody gets them out.',
      errors: [
        { value: 'b', mistake: 'Forgot the helium that stays in the bottle', why: '120 ÷ 2.5 = 48 would empty the bottle completely. It stops when its pressure has fallen to 1.0 × 10⁵ Pa.', misconceptionId: 'left-for-used', key: true },
        { value: 'c', mistake: 'Divided the volumes and left out the pressures', why: '10 ÷ 2.5 = 4 would be right for helium at 1.0 × 10⁵ Pa in the bottle. It is much denser there.', misconceptionId: 'one-temperature-for-both' },
        { value: 'd', mistake: 'Took off the volume of the bottle twice', why: '(120 − 20) ÷ 2.5 = 40. Only 10 litres stay behind.', misconceptionId: 'left-for-used' },
      ],
    },
    BOARD,
  ),
  mcq(
    35,
    'kinetic-temperature',
    'board',
    {
      case: BALLOONS,
      prompt: 'Compare the average translational kinetic energy of a helium molecule in the bottle, of one in a balloon, and of a nitrogen molecule in the air.',
      options: [
        { id: 'a', text: 'All three are equal.' },
        { id: 'b', text: 'It is largest in the bottle, because the pressure is highest there.' },
        { id: 'c', text: 'Helium has the same in bottle and balloon, but nitrogen has more, because its molecules are heavier.' },
        { id: 'd', text: 'Helium has the same in bottle and balloon, but nitrogen has less, because its molecules are slower.' },
      ],
      answer: 'a',
      hints: ['What does the case say about the temperatures?'],
      working: [{ title: 'Same temperature', text: 'The average is (3/2)k_BT for a molecule of any ideal gas at any pressure, and all three gases have the same T.' }],
      explanation: 'The high pressure in the bottle comes from the number of molecules, not from their energy.',
      errors: [
        { value: 'b', mistake: 'Let the pressure decide', why: 'P = nk_BT. The bottle has the larger n, but the same T.', misconceptionId: 'energy-by-mass', key: true },
        { value: 'c', mistake: 'Looked at the mass only', why: 'The heavier molecules are slower, and this just makes up for the mass.', misconceptionId: 'energy-by-mass' },
        { value: 'd', mistake: 'Looked at the speed only', why: 'The slower molecules are heavier, and this just makes up for the speed.', misconceptionId: 'energy-by-mass' },
      ],
    },
    BOARD,
  ),
  mcq(
    36,
    'rms-speed',
    'board',
    {
      case: BALLOONS,
      prompt: 'Rubber has very fine pores, and faster molecules find their way through more often. How many times as large is the rms speed of the helium in a balloon as that of the argon in the air around it?',
      conventions: ['Take √10 = 3.16.'],
      options: [
        { id: 'a', text: '3.16' },
        { id: 'b', text: '10' },
        { id: 'c', text: '1, because both have the same temperature' },
        { id: 'd', text: '0.316' },
      ],
      answer: 'a',
      hints: ['Equal temperature: what is equal, and what is not?'],
      working: [{ title: 'Ratio', text: '$\\dfrac{v_1}{v_2} = \\sqrt{\\dfrac{M_2}{M_1}} = \\sqrt{\\dfrac{40}{4}} = \\sqrt{10} = 3.16$, with 1 for helium and 2 for argon' }],
      explanation: 'Helium is faster than the nitrogen of the air as well. This is one reason why a balloon with helium gets slack much sooner than one with air.',
      errors: [
        { value: 'c', mistake: 'Took equal temperatures for equal speeds', why: 'The average energies are equal. The lighter molecules must then be faster.', misconceptionId: 'same-speed-at-same-t', key: true },
        { value: 'b', mistake: 'Forgot the root', why: 'The ratio of the masses is 10, but the energy contains the square of the speed.', misconceptionId: 'root-forgotten' },
        { value: 'd', mistake: 'Turned the ratio of the masses upside down', why: '1 ÷ 3.16 = 0.316 would make the helium slower. The lighter molecules are faster.', misconceptionId: 'mass-ratio-inverted' },
      ],
    },
    BOARD,
  ),
];
