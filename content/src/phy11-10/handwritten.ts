import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-10 Thermal Properties of Matter: qualitative MCQs and assertion–reason items; long answers
 * with marks per point on the expansion of a gas, γ = 3α, the thermal stress, Cp and Cv, the method of mixtures, latent heat
 * and the laws of radiation in words; the junction of two rods in order; a case study on a solar water heater (three 1-mark
 * MCQs); the Phase B entrance kinds (integer, Statement I/II, match, one-or-more-correct); and two entrance MCQs. Items on
 * temperature scales do not carry jee-adv; those on Wien's law and the cooling curve carry cbse11 and jee-adv, whose
 * syllabuses name them. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
/** Blackbody, Wien and Stefan in words, and the cooling curve: named by CBSE (its practicals) and by JEE Advanced. */
const LAWS: ExamTag[] = ['cbse11', 'jee-adv'];
const ADVANCED: ExamTag[] = ['jee-adv'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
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

/** Two bodies of equal mass on equal heaters. */
const TWO_BODIES: GraphFigure = {
  type: 'graph',
  xLabel: 'heat taken in',
  yLabel: 'temperature',
  xUnit: 'kJ',
  yUnit: '°C',
  x: [0, 12],
  y: [0, 80],
  gridStep: [3, 20],
  series: [
    { label: 'P', points: [[0, 20], [9, 65]], style: 'solid' },
    { label: 'Q', points: [[0, 20], [12, 40]], style: 'dashed' },
  ],
  ariaSummary: 'Temperature against heat taken in for two bodies P and Q. Both lines are straight and start at 20 °C. P reaches 65 °C after 9 kJ. Q is less steep: it passes 35 °C at 9 kJ and reaches 40 °C after 12 kJ.',
};

/** 0.2 kg of naphthalene on a 100 W heater. */
const MELTING: GraphFigure = {
  type: 'graph',
  xLabel: 'time',
  yLabel: 'temperature',
  xUnit: 'min',
  yUnit: '°C',
  x: [0, 10],
  y: [0, 120],
  gridStep: [1, 20],
  series: [{ label: 'the substance', points: [[0, 27], [3, 80], [8, 80], [10, 107]], style: 'solid' }],
  ariaSummary: 'Temperature against time. The line rises from 27 °C at the start to 80 °C at 3 minutes, stays at 80 °C until 8 minutes, and then rises again to 107 °C at 10 minutes.',
};

const HEATER: CaseStudy = {
  id: 'cs-solar-heater',
  title: 'The solar water heater',
  text: 'A solar water heater stands on the roof of a house. On a clear day it warms 150 kg of water from 22 °C to 52 °C. A straight copper pipe, 7 m long, leads the water down from the tank; it can move freely at its lower end. The wall of the tank is a layer of foam, 5 cm thick, with an area of 2.5 m². Specific heat capacity of water = 4200 J/(kg K); coefficient of linear expansion of copper = 1.7 × 10⁻⁵ per K; thermal conductivity of the foam = 0.03 W/(m K).',
};

export const handwritten: Question[] = [
  mcq(
    1,
    'temperature',
    'foundation',
    {
      prompt: 'Which sentence uses the word “heat” as physics does?',
      options: [
        { id: 'a', text: 'While the tea stood on the table, heat passed from it to the air.' },
        { id: 'b', text: 'The hot tea contains more heat than the cold milk.' },
        { id: 'c', text: 'The heat of the tea is 70 °C.' },
        { id: 'd', text: 'Heat passes from a cool lake to a cup of hot tea, because the lake has more energy.' },
      ],
      answer: 'a',
      hints: ['Heat is energy on its way. What makes it go?'],
      working: [{ title: 'Definition', text: 'Heat is energy that passes from one body to another because their temperatures differ. Only the first sentence speaks of such a transfer, and in the right direction, from hot to cold.' }],
      explanation: 'What a body has is internal energy; how hot it is, is its temperature.',
      errors: [
        { value: 'b', mistake: 'Took heat as something stored in a body', why: 'A body has internal energy. The word heat is kept for the transfer.', misconceptionId: 'heat-as-content', key: true },
        { value: 'c', mistake: 'Used heat for temperature', why: '70 °C is a temperature. Heat is an energy, in joules.', misconceptionId: 'heat-as-content' },
        { value: 'd', mistake: 'Let the larger amount of energy decide the direction', why: 'The temperatures decide: heat passes from the hotter tea to the cooler lake.', misconceptionId: 'heat-flows-by-energy' },
      ],
    },
    NO_ADVANCED,
  ),
  integer(2, 'temperature', 'medium', {
    prompt: 'The water in a pan has a temperature whose number on the Fahrenheit scale is larger by 100 than its number on the Celsius scale. What is this temperature, in °C?',
    answer: 85,
    unit: '°C',
    conventions: ['Both thermometers are correct.', 'Give a whole number.'],
    hints: ['Write t_F = (9/5)t_C + 32 and t_F = t_C + 100.'],
    working: [
      { title: 'Equation', text: '$\\dfrac{9}{5}\\,t + 32 = t + 100$' },
      { title: 'Solve', text: '$\\dfrac{4}{5}\\,t = 68$, so $t = 85$ °C' },
      { title: 'Check', text: '$1.8\\times85 + 32 = 153 + 32 = 185 = 85 + 100$' },
    ],
    explanation: 'The two numbers move apart as it gets hotter, by 0.8 for each °C.',
    errors: [
      { value: 125, mistake: 'Left out the 32', why: '1.8t = t + 100 gives 125. At the ice point the Fahrenheit number is already larger by 32.', misconceptionId: 'offset-forgotten', key: true },
      { value: 53, mistake: 'Added the 32 before multiplying', why: '1.8(t + 32) = t + 100 gives 53. First change the size of the degrees, then shift the zero.', misconceptionId: 'steps-swapped' },
    ],
  }),
  mcq(3, 'gas-temperature', 'practice', {
    prompt: 'The pressure of air in a closed bulb is plotted against its temperature in °C. The line is straight; continued backwards, it meets the temperature axis at −273 °C. Now half of the air is let out, the bulb is closed again, and the experiment is repeated. How does the new line look?',
    conventions: ['The volume of the bulb stays the same.'],
    options: [
      { id: 'a', text: 'Less steep, and it meets the axis at −273 °C again' },
      { id: 'b', text: 'Parallel to the first line, but lower' },
      { id: 'c', text: 'Less steep, and it meets the axis at a higher temperature than −273 °C' },
      { id: 'd', text: 'The same line as before, because the volume is the same' },
    ],
    answer: 'a',
    hints: ['Write PV = μRT. What changes: the slope, the zero or both?'],
    working: [{ title: 'P = (μR/V)T', text: 'Half the moles give half the pressure at every temperature, so half the slope. P = 0 still belongs to T = 0, that is −273 °C.' }],
    explanation: 'The absolute zero does not depend on the amount of the gas, nor on its kind.',
    errors: [
      { value: 'b', mistake: 'Took the same amount off at every temperature', why: 'The pressure is halved everywhere, so the drop is larger where the pressure was larger. A parallel line would also have another zero.', misconceptionId: 'zero-differs-by-gas', key: true },
      { value: 'c', mistake: 'Let the zero depend on the amount of gas', why: 'Half of zero is zero: both lines meet the axis at the same point.', misconceptionId: 'zero-differs-by-gas' },
      { value: 'd', mistake: 'Left out the amount of the gas', why: 'P = μRT/V: with half the moles in the same volume the pressure is half as large.', misconceptionId: 'volume-ratio-inverted' },
    ],
  }),
  mcq(4, 'gas-temperature', 'practice', {
    prompt: 'At which temperature is the coefficient of volume expansion of an ideal gas at constant pressure 2.5 × 10⁻³ per K?',
    conventions: ['Take T (in K) = t (in °C) + 273.'],
    options: [
      { id: 'a', text: '127 °C' },
      { id: 'b', text: '400 °C' },
      { id: 'c', text: '0 °C' },
      { id: 'd', text: '673 °C' },
    ],
    answer: 'a',
    hints: ['How does γ of an ideal gas depend on T?'],
    working: [
      { title: 'Absolute temperature', text: '$T = \\dfrac{1}{\\gamma} = \\dfrac{1}{2.5\\times10^{-3}} = 400$ K' },
      { title: 'In °C', text: '$t = 400 - 273 = 127$ °C' },
    ],
    explanation: 'At 0 °C the coefficient is 1/273 = 3.7 × 10⁻³ per K; it falls as the gas gets hotter.',
    errors: [
      { value: 'b', mistake: 'Gave the absolute temperature as °C', why: '1/γ is in kelvin: 400 K, not 400 °C.', misconceptionId: 'kelvin-left', key: true },
      { value: 'c', mistake: 'Took the value for 0 °C as the only one', why: 'At 0 °C γ is 1/273 = 3.7 × 10⁻³ per K. A smaller γ belongs to a hotter gas.', misconceptionId: 'gamma-fixed' },
      { value: 'd', mistake: 'Added 273 instead of subtracting it', why: '400 K is already the absolute temperature. For °C subtract 273.', misconceptionId: 'kelvin-left' },
    ],
  }),
  long(5, 'gas-temperature', 'medium', {
    prompt: 'Show that the coefficient of volume expansion of an ideal gas at constant pressure is 1/T. (2 marks)',
    hints: ['Write PV = μRT for the temperatures T and T + ΔT at the same pressure.'],
    working: [{ title: 'Points', text: 'The equation for the change; the division.' }],
    explanation: 'So γ is the same for all ideal gases at one temperature, and it falls when T grows.',
    model: [
      { text: 'For the same P: PV = μRT and P(V + ΔV) = μR(T + ΔT). Subtracting gives PΔV = μRΔT.', marks: 1 },
      { text: 'Dividing by PV = μRT: ΔV/V = ΔT/T. So γ = (1/V)(ΔV/ΔT) = 1/T.', marks: 1 },
    ],
  }),
  mcq(6, 'solid-expansion', 'foundation', {
    prompt: 'A flat steel ring has a narrow cut, so that it looks like the letter C. The whole ring is heated evenly. What happens to the width of the cut and to the inner diameter?',
    options: [
      { id: 'a', text: 'Both grow.' },
      { id: 'b', text: 'Both shrink, because the steel expands into the free space.' },
      { id: 'c', text: 'The cut gets narrower, and the inner diameter grows.' },
      { id: 'd', text: 'The cut stays as it is, and the inner diameter grows.' },
    ],
    answer: 'a',
    hints: ['Think of a photograph of the ring that is made a little larger.'],
    working: [{ title: 'Same fraction everywhere', text: 'Every distance grows by the fraction αΔT, also distances across empty space: the cut would be filled exactly by a piece of steel that grows with the ring.' }],
    explanation: 'The hot ring is a slightly enlarged copy of the cold one.',
    errors: [
      { value: 'b', mistake: 'Let the metal grow into the holes', why: 'If the ring were a full disc, the parts in the hole and in the cut would grow too. They cannot be asked to shrink.', misconceptionId: 'hole-shrinks', key: true },
      { value: 'c', mistake: 'Let the two ends of the cut grow towards each other', why: 'The ends do get longer, but the ring they sit on gets wider. In total the cut grows by αΔT, like everything else.', misconceptionId: 'hole-shrinks' },
      { value: 'd', mistake: 'Thought that empty space cannot expand', why: 'The width of the cut is a distance between two points of the steel, and all of these grow.', misconceptionId: 'hole-shrinks' },
    ],
  }),
  long(7, 'solid-expansion', 'medium', {
    prompt: 'A solid has the coefficient of linear expansion α. Prove that its coefficient of volume expansion is γ = 3α. (3 marks)',
    hints: ['Take a cube of edge l and let each edge grow by Δl.', 'Which terms are too small to matter?'],
    working: [{ title: 'Points', text: 'The new edge; the change of the volume without the small terms; the division.' }],
    explanation: 'The relation is not exact, but α is only about 10⁻⁵ per K, so the error is tiny.',
    model: [
      { text: 'Take a cube of edge l, V = l³. When it is warmed by ΔT, each edge grows by Δl = αlΔT, so the new volume is (l + Δl)³.', marks: 1 },
      { text: 'ΔV = (l + Δl)³ − l³ = 3l²Δl + 3l(Δl)² + (Δl)³ ≈ 3l²Δl, because Δl is much smaller than l.', marks: 1 },
      { text: 'Dividing by V = l³: ΔV/V = 3Δl/l = 3αΔT. With ΔV/V = γΔT it follows that γ = 3α.', marks: 1 },
    ],
  }),
  ar(8, 'solid-expansion', {
    assertion: 'A platinum wire can be sealed into hot, soft glass, and the glass does not crack when both cool down. With a copper wire it cracks.',
    reason: 'Platinum has nearly the same coefficient of linear expansion as this glass, but copper has a larger one.',
    answer: 'A',
    hints: ['What happens at the joint if one of the two shrinks more than the other?'],
    working: [{ title: 'Judge each', text: 'R is true: about 0.9 for platinum and for ordinary glass, 1.7 for copper, in 10⁻⁵ per K. While they cool, platinum and glass shrink by the same fraction and stay together. Copper shrinks more and pulls away from the glass, which cannot bear this and cracks. So A is true, and R explains it.' }],
    explanation: 'Old lamp bulbs had such joints wherever a wire passed through the glass.',
    errors: [
      { value: 'B', mistake: 'Did not connect the two statements', why: 'Equal coefficients mean equal shrinking, and that is just why the joint holds.', misconceptionId: 'expansion-same-for-all', key: true },
      { value: 'C', mistake: 'Thought that all metals expand alike', why: 'Metals differ a lot: platinum 0.9, copper 1.7, aluminium 2.5, in 10⁻⁵ per K. That is why the choice of the metal matters here.', misconceptionId: 'expansion-same-for-all' },
    ],
  }),
  mcq(9, 'liquid-expansion', 'practice', {
    prompt: 'A small sealed glass bulb, weighted with lead shot, just floats at rest inside water at 4 °C. In one trial the water is slowly warmed to 8 °C, in another it is slowly cooled to 1 °C. What does the bulb do?',
    conventions: ['The volume of the bulb does not change.'],
    options: [
      { id: 'a', text: 'It sinks in both trials.' },
      { id: 'b', text: 'It rises in both trials.' },
      { id: 'c', text: 'It sinks when the water is warmed, and rises when it is cooled.' },
      { id: 'd', text: 'It rises when the water is warmed, and sinks when it is cooled.' },
    ],
    answer: 'a',
    hints: ['Compare the density of the bulb with that of the water in each trial.'],
    working: [
      { title: 'At 4 °C', text: 'The bulb floats at rest inside the water, so it has the same density as water at 4 °C, the largest that water can have.' },
      { title: 'At 8 °C and at 1 °C', text: 'Water is less dense on both sides of 4 °C. The bulb is then denser than the water, and it sinks.' },
    ],
    explanation: 'Such a bulb would be a poor thermometer: it cannot tell 1 °C from 8 °C.',
    errors: [
      { value: 'c', mistake: 'Let water behave like other liquids', why: 'Most liquids get denser whenever they are cooled. Water does so only down to 4 °C.', misconceptionId: 'water-regular', key: true },
      { value: 'b', mistake: 'Took 4 °C for the temperature of the smallest density', why: 'At 4 °C the volume of the water is smallest, so its density is largest.', misconceptionId: 'density-volume-mixed' },
      { value: 'd', mistake: 'Let water get denser when it is warmed at any temperature', why: 'That is true only below 4 °C. From 4 °C to 8 °C water expands and gets less dense.', misconceptionId: 'water-regular' },
    ],
  }),
  ar(10, 'liquid-expansion', {
    assertion: 'A flask is full to the brim with water at 4 °C. If the expansion of the glass is ignored, some water runs over when the flask is warmed, and also when it is cooled a little.',
    reason: 'At 4 °C water has its smallest density.',
    answer: 'C',
    hints: ['Is the volume of the water smallest or largest at 4 °C?', 'What does this mean for the density?'],
    working: [{ title: 'Judge each', text: 'A is true: at 4 °C a given mass of water has its smallest volume, so any change of the temperature makes the volume larger. R is false: the smallest volume means the largest density.' }],
    explanation: 'The volume and the density of a fixed mass always change in opposite ways.',
    errors: [
      { value: 'A', mistake: 'Took the smallest volume for the smallest density', why: 'Density is mass divided by volume. The same mass in the smallest volume has the largest density.', misconceptionId: 'density-volume-mixed', key: true },
      { value: 'D', mistake: 'Let the water shrink when it is cooled below 4 °C', why: 'Between 4 °C and 0 °C water expands when it is cooled.', misconceptionId: 'water-regular' },
    ],
  }),
  mcq(11, 'thermal-stress', 'foundation', {
    prompt: 'On a warm afternoon a steel wire is fixed between two rigid posts so that it is just straight, without tension. The night is cold. What is true of the wire then?',
    options: [
      { id: 'a', text: 'It is under tension, although its length has not changed.' },
      { id: 'b', text: 'It has no stress, because its length has not changed.' },
      { id: 'c', text: 'It is compressed, because cold metal shrinks.' },
      { id: 'd', text: 'It is under tension, and the longer the wire, the larger the stress.' },
    ],
    answer: 'a',
    hints: ['How long would the wire be at night if one end were free?'],
    working: [{ title: 'Compare with the free wire', text: 'A free wire would shrink by αLΔT. The posts keep it longer than that, so it is stretched by the strain αΔT, and its stress is YαΔT, whatever its length.' }],
    explanation: 'Overhead cables are hung loosely so that they do not snap in winter.',
    errors: [
      { value: 'b', mistake: 'Took “same length” as “no strain”', why: 'Strain compares the length with the natural length at the present temperature. This one has become shorter.', misconceptionId: 'no-strain-no-stress', key: true },
      { value: 'c', mistake: 'Took the shrinking for a compression', why: 'The wire wants to shrink, but the posts hold it: they pull it. That is tension.', misconceptionId: 'no-strain-no-stress' },
      { value: 'd', mistake: 'Let the stress grow with the length', why: 'A longer wire would shrink more, but the strain ΔL/L is the same.', misconceptionId: 'length-counts' },
    ],
  }),
  long(12, 'thermal-stress', 'medium', {
    prompt: 'A rod of length L and cross-section A is fixed between two rigid walls. Its temperature rises by ΔT. Derive the thermal stress in the rod and the force on the walls. (3 marks)',
    hints: ['By how much would the rod grow if it were free?', 'Use Young’s modulus.'],
    working: [{ title: 'Points', text: 'The strain that the walls make; the stress; the force.' }],
    explanation: 'The length does not appear in the result. A longer rod would grow more, but in the same ratio.',
    model: [
      { text: 'If the rod were free, it would grow by ΔL = αLΔT. The walls prevent this, so they compress the rod by the strain ΔL/L = αΔT.', marks: 1 },
      { text: 'Stress = Young’s modulus × strain, so the thermal stress is YαΔT.', marks: 1 },
      { text: 'Force on each wall = stress × area: F = YAαΔT.', marks: 1 },
    ],
  }),
  mcq(13, 'specific-heat', 'practice', {
    prompt: 'Two bodies P and Q have equal masses. The graph shows how their temperatures rise with the heat that they take in. What is the ratio of their specific heat capacities, s_P : s_Q?',
    figure: TWO_BODIES,
    options: [
      { id: 'a', text: '1 : 3' },
      { id: 'b', text: '3 : 1' },
      { id: 'c', text: '1 : 1' },
      { id: 'd', text: '13 : 7' },
    ],
    answer: 'a',
    hints: ['Read both temperatures at the same heat, 9 kJ.', 'The rise counts, not the final temperature.'],
    working: [
      { title: 'Rises for 9 kJ', text: 'P: 65 − 20 = 45 K. Q: 35 − 20 = 15 K.' },
      { title: 'Ratio', text: 's = Q/(mΔT): with the same heat and mass, s is inversely proportional to ΔT. So s_P : s_Q = 15 : 45 = 1 : 3.' },
    ],
    explanation: 'The flatter line belongs to the larger heat capacity.',
    errors: [
      { value: 'b', mistake: 'Gave the steeper line the larger specific heat capacity', why: 'Steep means: little heat makes a large rise. That is a small s.', misconceptionId: 'slope-inverted', key: true },
      { value: 'c', mistake: 'Took the same s because the masses and the heats are equal', why: 'Then the rises would be equal as well. They are 45 K and 15 K.', misconceptionId: 'one-factor-only' },
      { value: 'd', mistake: 'Compared the final temperatures, and in the wrong direction', why: '65 : 35 = 13 : 7 uses the temperatures themselves. Both bodies start at 20 °C; only the rises count, and s goes with 1/ΔT.', misconceptionId: 'final-for-change' },
    ],
  }),
  ar(14, 'specific-heat', {
    assertion: 'An empty iron pan on a flame gets hot much faster than the same mass of water on an equal flame.',
    reason: 'Iron has a larger specific heat capacity than water.',
    answer: 'C',
    hints: ['Which of the two needs more heat for each kilogram and kelvin?'],
    working: [{ title: 'Judge each', text: 'A is true: with the same mass and the same heat, the temperature of the iron rises about nine times as much. R is false: iron has 450 J/(kg K), water about 4200. The iron gets hot fast just because its s is small.' }],
    explanation: 'So a pan must not stand empty on a flame.',
    errors: [
      { value: 'A', mistake: 'Thought that a large specific heat capacity makes a body hot', why: 'A large s means a small rise for the same heat.', misconceptionId: 'capacity-warms-more', key: true },
      { value: 'D', mistake: 'Judged the assertion from the false reason', why: 'With a larger s the iron would warm more slowly. But it is the water that has the larger s.', misconceptionId: 'capacity-warms-more' },
    ],
  }),
  match(15, 'specific-heat', 'medium', {
    prompt: 'Match each quantity in List I with its SI unit in List II.',
    listI: [
      { id: 'A', text: 'Heat capacity of a body' },
      { id: 'B', text: 'Specific heat capacity' },
      { id: 'C', text: 'Latent heat of fusion' },
      { id: 'D', text: 'Thermal conductivity' },
    ],
    listII: [
      { id: '1', text: 'J kg⁻¹' },
      { id: '2', text: 'J s⁻¹ m⁻¹ K⁻¹' },
      { id: '3', text: 'J K⁻¹' },
      { id: '4', text: 'J kg⁻¹ K⁻¹' },
    ],
    options: [
      { id: 'a', pairs: { A: '4', B: '3', C: '1', D: '2' } },
      { id: 'b', pairs: { A: '3', B: '4', C: '1', D: '2' } },
      { id: 'c', pairs: { A: '3', B: '1', C: '4', D: '2' } },
      { id: 'd', pairs: { A: '2', B: '4', C: '1', D: '3' } },
    ],
    answer: 'b',
    conventions: [],
    hints: ['“Specific” means: for each kilogram.', 'During melting the temperature does not change, so no kelvin stands in the unit.'],
    working: [
      { title: 'Heating', text: 'Heat capacity Q/ΔT: J/K, A–3. Specific heat capacity Q/(mΔT): J/(kg K), B–4.' },
      { title: 'Melting and conducting', text: 'Latent heat Q/m: J/kg, C–1. Thermal conductivity H L/(AΔT): J/(s m K), D–2.' },
    ],
    explanation: 'A–3, B–4, C–1, D–2.',
    errors: [
      { value: 'a', mistake: 'Swapped heat capacity and specific heat capacity', why: 'The word “specific” brings the kilogram into the unit.', misconceptionId: 'quantities-mixed', key: true },
      { value: 'c', mistake: 'Swapped specific heat capacity and latent heat', why: 'The latent heat acts at a constant temperature, so its unit has no kelvin.', misconceptionId: 'quantities-mixed' },
      { value: 'd', mistake: 'Swapped heat capacity and thermal conductivity', why: 'Only the conductivity speaks of a flow of heat, so only its unit has a second in it.', misconceptionId: 'quantities-mixed' },
    ],
  }),
  long(39, 'specific-heat', 'easy', {
    prompt: 'Explain why the molar specific heat capacity of a gas at constant pressure is larger than that at constant volume. (2 marks)',
    hints: ['What does the gas do to the piston while it is warmed at constant pressure?'],
    working: [{ title: 'Points', text: 'Constant volume; constant pressure and the extra work.' }],
    explanation: 'For solids and liquids the expansion is so small that the two values hardly differ.',
    model: [
      { text: 'At a constant volume the gas does no work. All the heat raises its internal energy, and so its temperature.', marks: 1 },
      { text: 'At a constant pressure the gas expands and does work on its surroundings. For the same rise of temperature it needs the same internal energy and, in addition, the heat for this work. So Cₚ is larger than Cᵥ.', marks: 1 },
    ],
  }),
  mcq(16, 'calorimetry', 'practice', {
    prompt: 'A pupil finds the specific heat capacity of a metal by dropping a hot piece of it into cold water. While the water warms, some heat escapes to the room, but the pupil calculates as if none did. What happens to the result?',
    conventions: ['All masses and the first temperatures are measured correctly. The final temperature is above that of the room.'],
    options: [
      { id: 'a', text: 'It is too small.' },
      { id: 'b', text: 'It is too large.' },
      { id: 'c', text: 'It is correct, because the metal and the water lose heat together.' },
      { id: 'd', text: 'It is too small or too large, depending on the mass of the metal.' },
    ],
    answer: 'a',
    hints: ['Is the final temperature that is read too low or too high?', 'Look at both differences of temperature in the formula for s.'],
    working: [
      { title: 'The reading', text: 'Because of the loss the highest temperature T is too low.' },
      { title: 'The formula', text: 's = (heat gained by the water)/(m(T₁ − T)). The heat gained, which goes with T − T₂, comes out too small, and T₁ − T too large. Both make s too small.' },
    ],
    explanation: 'That is why a calorimeter has an insulating jacket, and why the solid is moved quickly.',
    errors: [
      { value: 'b', mistake: 'Added the lost heat to the metal', why: 'The metal did give out this heat, but the calculation does not know of it: it counts only what stayed in the water.', misconceptionId: 'loss-direction', key: true },
      { value: 'c', mistake: 'Thought that the loss cancels', why: 'The balance “lost = gained” is written for the metal and the water. Heat that leaves both is missing on one side.', misconceptionId: 'loss-direction' },
      { value: 'd', mistake: 'Let the mass decide the direction', why: 'The mass changes the size of the error. Its direction is always the same.', misconceptionId: 'loss-direction' },
    ],
  }),
  long(17, 'calorimetry', 'medium', {
    prompt: 'Describe how the specific heat capacity of a solid is found by the method of mixtures. State the principle used. (3 marks)',
    hints: ['Which masses and temperatures must be measured?', 'What takes in the heat that the solid gives out?'],
    working: [{ title: 'Points', text: 'The measurements; the principle and the balance; the formula.' }],
    explanation: 'Name a precaution if you can: a quick transfer, stirring, an insulating jacket.',
    model: [
      { text: 'The solid of mass m is heated for a long time to a known temperature T₁, for example in boiling water. It is then put quickly into water of mass M at the temperature T₂ in a calorimeter with the water equivalent w. The mixture is stirred, and its highest temperature T is read.', marks: 1 },
      { text: 'Principle: if no heat is lost to the surroundings, the heat lost by the solid equals the heat gained by the water and the calorimeter: ms(T₁ − T) = (M + w)s_w(T − T₂).', marks: 1 },
      { text: 'So s = (M + w)s_w(T − T₂)/(m(T₁ − T)), with s_w the specific heat capacity of water.', marks: 1 },
    ],
  }),
  integer(18, 'calorimetry', 'complex', {
    prompt: 'Three liquids A, B and C have temperatures of 10 °C, 22 °C and 50 °C. Equal masses of A and B give a mixture at 18 °C. Equal masses of B and C give a mixture at 29 °C. What is the temperature of a mixture of equal masses of A and C, in °C?',
    answer: 26,
    unit: '°C',
    conventions: ['No heat is lost to the surroundings, and the liquids do not react.', 'Give a whole number.'],
    hints: ['Each mixture gives a ratio of two specific heat capacities.', 'A and B: s_A(18 − 10) = s_B(22 − 18).'],
    working: [
      { title: 'A and B', text: '$8s_A = 4s_B$, so $s_B = 2s_A$' },
      { title: 'B and C', text: '$7s_B = 21s_C$, so $s_C = \\dfrac{s_B}{3} = \\dfrac{2}{3}s_A$' },
      { title: 'A and C', text: '$s_A(t - 10) = \\dfrac{2}{3}s_A(50 - t)$, so $3t - 30 = 100 - 2t$ and $t = 26$ °C' },
    ],
    explanation: 'The answer lies nearer to 10 °C, because A has the larger specific heat capacity of the two.',
    errors: [
      { value: 30, mistake: 'Took the plain average of 10 °C and 50 °C', why: 'Equal masses are not enough. The specific heat capacities of A and C differ.', misconceptionId: 'plain-average', key: true },
      { value: 34, mistake: 'Used the ratio of the specific heat capacities upside down', why: 's_C = (3/2)s_A would give 34 °C. The liquid whose temperature changes less has the larger s.', misconceptionId: 'changes-swapped' },
    ],
  }),
  mcq(19, 'latent-heat', 'foundation', {
    prompt: 'Potatoes are boiling in an open pot on a small flame. The cook turns the flame up. What does this change?',
    conventions: ['The pressure stays at 1 atm, and there is still enough water in the pot.'],
    options: [
      { id: 'a', text: 'The water stays at the same temperature and only boils away faster.' },
      { id: 'b', text: 'The water gets hotter, so the potatoes cook faster.' },
      { id: 'c', text: 'Nothing at all: the water boils away as slowly as before.' },
      { id: 'd', text: 'The water stays at the same temperature, but the potatoes get hotter than the water.' },
    ],
    answer: 'a',
    hints: ['Where does the extra heat go while water boils?'],
    working: [{ title: 'Heat for the change of state', text: 'Boiling water at 1 atm stays at 100 °C as long as some of it is left. More heat per second turns more water into steam per second: Q = mL.' }],
    explanation: 'Once the water boils, a small flame cooks just as fast and saves fuel.',
    errors: [
      { value: 'b', mistake: 'Let the temperature rise because more heat goes in', why: 'During a change of state all the heat goes into the change, not into a higher temperature.', misconceptionId: 'temperature-must-rise', key: true },
      { value: 'c', mistake: 'Lost sight of the extra heat', why: 'The extra heat must go somewhere: it turns more water into steam in each second.', misconceptionId: 'latent-forgotten' },
      { value: 'd', mistake: 'Let the food get hotter than the water around it', why: 'The potatoes get their heat from the water, so they cannot become hotter than it.', misconceptionId: 'temperature-must-rise' },
    ],
  }),
  mcq(20, 'latent-heat', 'practice', {
    prompt: 'A heater gives 100 W to 0.2 kg of a solid. The graph shows the temperature of the substance against time. What is its latent heat of fusion?',
    conventions: ['All the heat goes into the substance.'],
    figure: MELTING,
    options: [
      { id: 'a', text: '1.5 × 10⁵ J/kg' },
      { id: 'b', text: '2.4 × 10⁵ J/kg' },
      { id: 'c', text: '3.0 × 10⁴ J/kg' },
      { id: 'd', text: '2.5 × 10³ J/kg' },
    ],
    answer: 'a',
    hints: ['In which part of the graph does the substance melt?', 'Heat = power × time, with the time in seconds.'],
    working: [
      { title: 'Time of melting', text: 'The flat part lasts from 3 min to 8 min: 5 min = 300 s.' },
      { title: 'Heat', text: '$Q = 100\\times300 = 3\\times10^4$ J' },
      { title: 'Latent heat', text: '$L = \\dfrac{Q}{m} = \\dfrac{3\\times10^4}{0.2} = 1.5\\times10^5$ J/kg' },
    ],
    explanation: 'The substance is probably naphthalene, the stuff of moth balls: it melts at 80 °C.',
    errors: [
      { value: 'b', mistake: 'Counted the time from the start', why: '100 × 480/0.2 = 2.4 × 10⁵. In the first 3 minutes the solid only gets warmer.', misconceptionId: 'flat-part-misread', key: true },
      { value: 'c', mistake: 'Left out the mass', why: '3 × 10⁴ J melts 0.2 kg. The latent heat is the heat for one kilogram.', misconceptionId: 'mass-ignored' },
      { value: 'd', mistake: 'Left the time in minutes', why: '100 × 5/0.2 = 2500. A watt is a joule per second, so the time must be in seconds.', misconceptionId: 'units-not-matched' },
    ],
  }),
  long(21, 'latent-heat', 'medium', {
    prompt: 'What is meant by the latent heat of a substance? Why does the temperature of melting ice not rise although it takes in heat? Give the latent heats of fusion and of vaporisation of water. (3 marks)',
    hints: ['Q = mL.', 'What does the heat do to the molecules?'],
    working: [{ title: 'Points', text: 'The definition with its unit; the reason; the two values.' }],
    explanation: 'The value depends on the pressure; these are for 1 atm.',
    model: [
      { text: 'The latent heat is the heat for each kilogram that changes the state of a substance at a constant temperature and pressure: L = Q/m, in J/kg.', marks: 1 },
      { text: 'During melting the heat is used to loosen the molecules from their places against the forces between them. It does not make them move faster, so the temperature stays at 0 °C until all the ice has melted.', marks: 1 },
      { text: 'Water: fusion 3.33 × 10⁵ J/kg at 0 °C, vaporisation 22.6 × 10⁵ J/kg at 100 °C (1 atm).', marks: 1 },
    ],
  }),
  multi(22, 'latent-heat', 'complex', {
    prompt: '160 g of ice at 0 °C is put into 240 g of water at 40 °C in an insulated vessel. Which statements are right?',
    options: [
      { id: 'a', text: 'In the end the temperature is 0 °C.' },
      { id: 'b', text: 'In the end the temperature is a little above 0 °C.' },
      { id: 'c', text: '40 g of ice are left in the end.' },
      { id: 'd', text: 'With only 100 g of ice, all of it would have melted.' },
    ],
    answer: ['a', 'c', 'd'],
    conventions: ['Latent heat of fusion of ice = 3.36 × 10⁵ J/kg. Specific heat capacity of water = 4200 J/(kg K). The vessel takes in no heat.'],
    hints: ['How much heat does the water give when it cools to 0 °C?', 'How much ice can this heat melt?'],
    working: [
      { title: 'Heat from the water', text: '$0.240\\times4200\\times40 = 40320$ J' },
      { title: 'Ice that it can melt', text: '$\\dfrac{40320}{3.36\\times10^5} = 0.120$ kg = 120 g' },
      { title: 'Compare', text: 'There are 160 g, so 40 g are left, and ice and water together have 0 °C: a and c are true, b is false. 100 g is less than 120 g, so all of it would melt: d is true.' },
    ],
    explanation: 'The formula for “all the ice melts” would give −8 °C here. An answer below 0 °C shows that the assumption was wrong.',
    errors: [
      { value: 'b', mistake: 'Assumed that all the ice melts', why: 'The water can melt only 120 g. As long as ice is left, the mixture stays at 0 °C.', misconceptionId: 'all-ice-melts', key: true },
    ],
  }),
  ar(40, 'latent-heat', {
    assertion: 'Rice is cooked in a shorter time in a pressure cooker than in an open pot.',
    reason: 'The latent heat of vaporisation of water is much larger than its latent heat of fusion.',
    answer: 'B',
    hints: ['Judge each statement by itself first.', 'What is different inside the cooker?'],
    working: [{ title: 'Judge each', text: 'A is true. R is true: 22.6 × 10⁵ against 3.33 × 10⁵ J/kg. But R does not explain A. The reason for A is the higher pressure: water then boils at about 120 °C, and the rice cooks at this higher temperature.' }],
    explanation: 'The cooker saves fuel as well, because hardly any steam escapes.',
    errors: [
      { value: 'A', mistake: 'Took two true statements as cause and effect', why: 'The latent heats are the same kind of number for the open pot. What differs is the temperature at which the water boils.', misconceptionId: 'temperature-must-rise', key: true },
      { value: 'D', mistake: 'Thought that boiling water always has 100 °C', why: 'That is so at 1 atm. Under a higher pressure water boils at a higher temperature.', misconceptionId: 'state-does-not-matter' },
    ],
  }),
  mcq(23, 'conduction', 'foundation', {
    prompt: 'A strip of paper is wrapped tightly round a thick copper rod, another round a wooden rod. Both are held in a flame for a few seconds. The paper on the wood is scorched, that on the copper is not. Why?',
    options: [
      { id: 'a', text: 'Copper quickly carries the heat away from the paper, so the paper does not get hot enough.' },
      { id: 'b', text: 'Copper is always colder than wood, even in the same room.' },
      { id: 'c', text: 'Copper sends cold into the paper.' },
      { id: 'd', text: 'Wood makes heat of its own and adds it to that of the flame.' },
    ],
    answer: 'a',
    hints: ['Where does the heat go after it has reached the paper?'],
    working: [{ title: 'Two conductivities', text: 'The flame gives the same heat to both strips. Copper (385 W/(m K)) spreads it at once through the whole rod. Wood (0.12 W/(m K)) hardly passes it on, so the heat stays in the paper.' }],
    explanation: 'If the copper rod is thin or is held in the flame for long, its paper burns too.',
    errors: [
      { value: 'b', mistake: 'Took a good conductor for a cold body', why: 'Before the test both rods have the temperature of the room. They differ in how fast they pass heat on.', misconceptionId: 'feel-as-temperature', key: true },
      { value: 'c', mistake: 'Thought that cold flows', why: 'Only heat flows, here from the hot paper into the cooler copper.', misconceptionId: 'feel-as-temperature' },
      { value: 'd', mistake: 'Let a poor conductor produce heat', why: 'Wood gives no heat to the paper here; it only fails to take it away.', misconceptionId: 'cloth-gives-heat' },
    ],
  }),
  ar(24, 'conduction', {
    assertion: 'Two thin blankets keep a sleeper warmer than one blanket that is as thick as both together.',
    reason: 'The layer of still air between two blankets conducts heat very poorly.',
    answer: 'A',
    hints: ['What lies between the two thin blankets?'],
    working: [{ title: 'Judge each', text: 'R is true: still air has a thermal conductivity of only about 0.024 W/(m K). Two blankets enclose an extra layer of air, and its thermal resistance is added to that of the cloth. So A is true, and R explains it.' }],
    explanation: 'Wool, feathers and glass wool work in the same way: they hold still air.',
    errors: [
      { value: 'C', mistake: 'Took the air for a good conductor', why: 'Air carries heat well only when it can flow. The thin layer between blankets is nearly still.', misconceptionId: 'cloth-gives-heat', key: true },
      { value: 'D', mistake: 'Counted only the thickness of the cloth', why: 'The cloth is the same in both cases, but the two blankets have an extra layer of air between them.', misconceptionId: 'one-factor-only' },
    ],
  }),
  order(25, 'conduction', 3, {
    prompt: 'Two lagged rods of equal cross-section, with conductivities K₁ and K₂ and lengths L₁ and L₂, are joined end to end. Their free ends are kept at T₁ and T₂. Put the steps that give the temperature T₀ of the junction in order.',
    items: [
      { id: 'steady', text: 'In the steady state the temperature of the junction no longer changes, so no heat is stored there.' },
      { id: 'equal', text: 'It follows that the heat currents in the two rods are equal: H₁ = H₂.' },
      { id: 'write', text: 'Both are written out in this equation: K₁A(T₁ − T₀)/L₁ = K₂A(T₀ − T₂)/L₂.' },
      { id: 'cancel', text: 'The area A cancels, and the terms with T₀ are collected on one side.' },
      { id: 'result', text: 'Division gives T₀ = (K₁T₁/L₁ + K₂T₂/L₂)/(K₁/L₁ + K₂/L₂).' },
    ],
    answer: ['steady', 'equal', 'write', 'cancel', 'result'],
    hints: ['Why may the two heat currents be set equal? This reason comes first.', 'An equation must be written before anything in it can cancel.'],
    working: [{ title: 'Order', text: 'The steady state; equal currents; both currents written out; the area cancels; the result.' }],
    explanation: 'For equal rods of one metal the formula gives the plain average of T₁ and T₂, as it must.',
    errors: [
      { value: 'equal', mistake: 'Set the heat currents equal before the steady state was stated', why: 'While the rods are still warming up, a part of the heat stays in them, and the currents differ.', misconceptionId: 'derivation-order' },
      { value: 'cancel', mistake: 'Cancelled the area before the currents were written', why: 'A stands in the formula for the heat current, so this has to be written first.', misconceptionId: 'derivation-order' },
    ],
  }),
  mcq(
    26,
    'conduction',
    'entrance',
    {
      prompt: 'The air above a lake stays at a constant temperature below 0 °C. Ice of thickness x has formed in the time t. How much longer does it take until the ice has the thickness 3x?',
      conventions: ['The water below the ice is at 0 °C. The heat needed to cool the ice itself is ignored.'],
      options: [
        { id: 'a', text: '8t' },
        { id: 'b', text: '9t' },
        { id: 'c', text: '2t' },
        { id: 'd', text: '3t' },
      ],
      answer: 'a',
      hints: ['The heat set free below must pass through the ice that is already there.', 'The time from the start is proportional to the square of the thickness.'],
      working: [
        { title: 'Growth', text: 'For a thin new layer dy under ice of thickness y: $\\rho AL\\,dy = \\dfrac{KA\\,\\Delta T}{y}\\,dt$, so $dt\\propto y\\,dy$ and the time from the start goes as $y^2$.' },
        { title: 'From x to 3x', text: 'For 3x the time from the start is $9t$. So $9t - t = 8t$ more.' },
      ],
      explanation: 'The ice protects the lake: the thicker it is, the more slowly it grows.',
      errors: [
        { value: 'b', mistake: 'Gave the whole time instead of the extra time', why: '9t is counted from the start. The first t is already over.', misconceptionId: 'ice-grows-evenly', key: true },
        { value: 'c', mistake: 'Let the ice grow evenly', why: 'Equal layers do not take equal times: the heat has a longer way through thicker ice.', misconceptionId: 'ice-grows-evenly' },
        { value: 'd', mistake: 'Let the ice grow evenly, and counted from the start', why: 'The time goes as the square of the thickness, and the question asks for the extra time.', misconceptionId: 'ice-grows-evenly' },
      ],
    },
    ENTRANCE,
  ),
  mcq(27, 'convection', 'foundation', {
    prompt: 'A crowded hall has small openings high up in its walls, just below the ceiling, and doors at floor level. No fan is running. How do the high openings help?',
    options: [
      { id: 'a', text: 'The air warmed by the people is pushed up and leaves at the top, and cooler air comes in below.' },
      { id: 'b', text: 'The warm air sinks and leaves through the doors, and cooler air comes in at the top.' },
      { id: 'c', text: 'Heat rises through the still air by itself and leaves; the air does not need to move.' },
      { id: 'd', text: 'They do not help: without a fan the air cannot move at all.' },
    ],
    answer: 'a',
    hints: ['Is the warmed air more or less dense than the air outside?'],
    working: [{ title: 'Natural convection', text: 'Warm air is less dense, so the cooler air around it pushes it up. It leaves at the top, and fresh air flows in at the doors to take its place.' }],
    explanation: 'The same upward stream draws the smoke out of a kitchen with a chimney.',
    errors: [
      { value: 'b', mistake: 'Let the warm air sink', why: 'Warm air is less dense than cool air, so it goes up.', misconceptionId: 'warm-sinks', key: true },
      { value: 'c', mistake: 'Took “warm air rises” as “heat rises”', why: 'Still air is a very poor conductor. The heat leaves because the air itself moves.', misconceptionId: 'heat-always-rises' },
      { value: 'd', mistake: 'Thought that convection always needs a machine', why: 'Differences of density and gravity are enough: that is natural convection.', misconceptionId: 'heat-always-rises' },
    ],
  }),
  statements(28, 'convection', 'medium', {
    statements: ['An air conditioner cools a room better when it is mounted near the ceiling than near the floor.', 'In a spacecraft that coasts in its orbit, a warm patch of air rises just as it does on the ground.'],
    answer: 'C',
    conventions: [],
    hints: ['Which way does cold air move by itself?', 'What pushes warm air up?'],
    working: [
      { title: 'Statement I', text: 'True: the cooled air is denser and sinks, warmer air comes up to the machine, and the whole room takes part in the loop.' },
      { title: 'Statement II', text: 'False: natural convection needs gravity to pull the denser air down. In free fall there is no apparent weight, so nothing pushes the warm air up.' },
    ],
    explanation: 'A room heater, for the same reason, stands near the floor. Spacecraft need fans.',
    errors: [
      { value: 'A', mistake: 'Thought that warm air rises everywhere', why: 'It rises only because denser air around it is pulled down more strongly. Without apparent weight this difference has no effect.', misconceptionId: 'convection-everywhere', key: true },
      { value: 'B', mistake: 'Let the cold air stay near the ceiling', why: 'Cold air is denser than the air around it, so it sinks.', misconceptionId: 'warm-sinks' },
    ],
  }),
  mcq(29, 'convection', 'practice', {
    prompt: 'In which of these does natural convection carry the heat?',
    conventions: ['All of them are on the ground, at rest.'],
    options: [
      { id: 'a', text: 'Thin soup in a pot that is warmed from below' },
      { id: 'b', text: 'An iron block that is warmed from below' },
      { id: 'c', text: 'The empty space between a hot plate and a cold plate in a vacuum chamber' },
      { id: 'd', text: 'A layer of oil whose upper surface is warmed by a lamp' },
    ],
    answer: 'a',
    hints: ['Ask two things: can the matter flow, and is the lighter part below the denser part?'],
    working: [{ title: 'Two conditions', text: 'The matter must be able to flow: not true for the iron, and in the vacuum there is no matter. And the warm, less dense part must lie below the cooler part, so that it is pushed up: true for the soup, not for the oil, whose warm part is on top from the start.' }],
    explanation: 'Iron passes heat on by conduction, and across the vacuum only radiation is left.',
    errors: [
      { value: 'd', mistake: 'Looked only for a liquid that is warmed', why: 'The warm oil is already on top. Nothing pushes it down, so no loop starts.', misconceptionId: 'warm-sinks', key: true },
      { value: 'b', mistake: 'Let a solid carry heat by convection', why: 'The parts of a solid cannot flow past each other. Heat goes through iron by conduction.', misconceptionId: 'convection-everywhere' },
      { value: 'c', mistake: 'Let convection happen in a vacuum', why: 'Convection is a flow of matter. In a vacuum there is none, and heat crosses it by radiation only.', misconceptionId: 'convection-everywhere' },
    ],
  }),
  mcq(30, 'radiation', 'practice', {
    prompt: 'A thermos flask has two glass walls with a vacuum between them. Both walls are silvered. Which losses of heat does the vacuum prevent, and what is the silver for?',
    options: [
      { id: 'a', text: 'The vacuum prevents conduction and convection; the silver reduces radiation.' },
      { id: 'b', text: 'The vacuum prevents all three; the silver is only for looks.' },
      { id: 'c', text: 'The vacuum prevents radiation; the silver reduces conduction.' },
      { id: 'd', text: 'The vacuum prevents conduction only; the silver absorbs the rest of the heat.' },
    ],
    answer: 'a',
    hints: ['Which ways of heat transfer need matter?'],
    working: [{ title: 'Three ways', text: 'Conduction and convection need matter, and the vacuum has none. Radiation crosses a vacuum, as sunlight does; a silvered wall reflects it and emits very little.' }],
    explanation: 'The flask keeps cold drinks cold in the same way. The small loss that is left goes mainly through the stopper.',
    errors: [
      { value: 'b', mistake: 'Let the vacuum stop radiation as well', why: 'Radiation needs no matter: the heat of the sun reaches us through empty space.', misconceptionId: 'needs-matter', key: true },
      { value: 'c', mistake: 'Swapped the tasks of the vacuum and of the silver', why: 'Silver is an excellent conductor; what helps is that it reflects radiation.', misconceptionId: 'needs-matter' },
      { value: 'd', mistake: 'Took a bright surface for a good absorber', why: 'A silvered surface reflects nearly all radiation; it absorbs and emits very little.', misconceptionId: 'reflector-as-emitter' },
    ],
  }),
  ar(31, 'radiation', {
    assertion: 'A panel that is to give off the waste heat of a satellite into empty space should have a brightly polished surface.',
    reason: 'A surface that reflects most of the radiation falling on it is also a good emitter.',
    answer: 'D',
    hints: ['In empty space only one way of heat transfer is left.', 'Does a polished surface absorb well?'],
    working: [{ title: 'Judge each', text: 'R is false: what reflects most radiation absorbs little, and a poor absorber is a poor emitter. A polished panel is such a surface, so it would lose little heat: A is false too. The panel needs a surface that absorbs infrared waves well, because this one also emits them well.' }],
    explanation: 'Real panels are turned away from the sun, so that they do not take in more than they give off.',
    errors: [
      { value: 'A', mistake: 'Took a shiny surface for a good emitter', why: 'A polished surface reflects well, so it absorbs little, and therefore it also emits little.', misconceptionId: 'reflector-as-emitter', key: true },
      { value: 'C', mistake: 'Saw that a good reflector emits little, but not what this means for the panel', why: 'In empty space radiation is the only way out for the heat. A panel that emits little keeps the satellite hot.', misconceptionId: 'reflector-as-emitter' },
    ],
  }),
  mcq(
    32,
    'radiation',
    'foundation',
    {
      prompt: 'Two hollow boxes, one of iron and one of clay, are heated to the same high temperature. Each has one small hole, and the holes are equally large. Compare the radiation that comes out of the two holes.',
      options: [
        { id: 'a', text: 'It is the same in strength and in colour.' },
        { id: 'b', text: 'That from the iron box is stronger, because metals radiate more.' },
        { id: 'c', text: 'It is equally strong, but the peak lies at different wavelengths.' },
        { id: 'd', text: 'That from the box with the thicker walls is stronger, because it holds more energy.' },
      ],
      answer: 'a',
      hints: ['What kind of body does a small hole in a hollow, hot box act like?'],
      working: [{ title: 'Both holes are blackbodies', text: 'Whatever enters a small hole hardly ever comes out again, so the hole absorbs all radiation: it acts like a blackbody. The radiation of a blackbody depends only on its temperature, and this is the same.' }],
      explanation: 'That is why furnace workers can read the temperature from the colour of a small spy hole, whatever the walls are made of.',
      errors: [
        { value: 'b', mistake: 'Let the material decide', why: 'The outer walls of the two boxes do radiate differently. But the holes act like blackbodies, and for these only the temperature counts.', misconceptionId: 'material-decides', key: true },
        { value: 'c', mistake: 'Let the material move the peak', why: 'Wien’s law contains only the absolute temperature: equal T, equal λₘ.', misconceptionId: 'material-decides' },
        { value: 'd', mistake: 'Let the amount of energy inside decide', why: 'The power depends on the temperature and on the area of the hole, not on what is stored in the walls.', misconceptionId: 'wien-stefan-mixed' },
      ],
    },
    LAWS,
  ),
  long(33, 'radiation', 'medium', {
    prompt: 'What is a blackbody? State Wien’s displacement law and Stefan’s law in words. (3 marks)',
    hints: ['One mark for each of the three.', 'Do not forget the word “absolute”.'],
    working: [{ title: 'Points', text: 'Blackbody; Wien; Stefan.' }],
    explanation: 'As formulas: λₘT = constant and P = σAT⁴.',
    model: [
      { text: 'A blackbody is a body that absorbs all the radiation that falls on it, at all wavelengths. At a given temperature it is also the best emitter.', marks: 1 },
      { text: 'Wien’s displacement law: the wavelength at which a blackbody radiates most is inversely proportional to its absolute temperature. The hotter the body, the shorter this wavelength.', marks: 1 },
      { text: 'Stefan’s law: the total energy that a blackbody radiates per second from each unit of area is proportional to the fourth power of its absolute temperature.', marks: 1 },
    ],
  }),
  mcq(
    34,
    'newton-cooling',
    'practice',
    {
      prompt: 'Two equal cups are filled with equal amounts of water, P at 70 °C and Q at 45 °C. They are put side by side in a room at 20 °C at the same moment. What is true?',
      conventions: ['Take Newton’s law of cooling to hold for both.'],
      options: [
        { id: 'a', text: 'P cools faster than Q, but at every moment P is still the hotter one.' },
        { id: 'b', text: 'P cools faster than Q, so after some time P is the colder one.' },
        { id: 'c', text: 'Both cool by the same number of degrees in every minute.' },
        { id: 'd', text: 'Q reaches 20 °C first and then goes on cooling below it.' },
      ],
      answer: 'a',
      hints: ['When P has cooled to 45 °C, how does it behave from then on?'],
      working: [
        { title: 'Rates', text: 'P has the larger excess over the room at first (50 K against 25 K), so it cools faster.' },
        { title: 'No overtaking', text: 'When P reaches 45 °C, it repeats exactly what Q did, only later. By then Q is cooler. So P is always behind.' },
      ],
      explanation: 'Both curves come nearer and nearer to 20 °C, and the distance between them shrinks.',
      errors: [
        { value: 'b', mistake: 'Let the faster one overtake', why: 'P cools faster only as long as it is hotter. At the same temperature both would cool equally fast.', misconceptionId: 'hotter-overtakes', key: true },
        { value: 'c', mistake: 'Took a constant rate of cooling', why: 'The rate is proportional to the excess over the room, and this differs.', misconceptionId: 'constant-rate' },
        { value: 'd', mistake: 'Let a body cool below its surroundings', why: 'At 20 °C the excess is zero, and so is the rate of cooling.', misconceptionId: 'cools-past-room' },
      ],
    },
    LAWS,
  ),
  mcq(
    35,
    'newton-cooling',
    'entrance',
    {
      prompt: 'Two bodies A and B cool in the same room, and both obey Newton’s law of cooling. In a graph of ln(T − T₀) against time, their straight lines start at the same point, and the line of A falls twice as steeply. At the start each is 40 K above the room. How far above the room is A at the moment when B is 10 K above it?',
      conventions: ['T₀ is the temperature of the room.'],
      options: [
        { id: 'a', text: '2.5 K' },
        { id: 'b', text: '5 K' },
        { id: 'c', text: '20 K' },
        { id: 'd', text: '10 K' },
      ],
      answer: 'a',
      hints: ['The slope of the line is −k.', 'By what factor has the excess of B fallen? Twice the slope squares this factor.'],
      working: [
        { title: 'B', text: '$\\dfrac{10}{40} = \\dfrac{1}{4} = e^{-kt}$' },
        { title: 'A', text: '$e^{-2kt} = \\left(\\dfrac{1}{4}\\right)^2 = \\dfrac{1}{16}$, so the excess is $\\dfrac{40}{16} = 2.5$ K' },
      ],
      explanation: 'On a scale of logarithms twice the slope means twice the fall of the logarithm, so the square of the factor.',
      errors: [
        { value: 'b', mistake: 'Halved the excess of B', why: 'k stands in the exponent. Twice k squares the factor ¼; it does not halve the excess.', misconceptionId: 'constant-rate', key: true },
        { value: 'c', mistake: 'Gave the steeper line the slower cooling', why: 'With half the k of B the factor would be ½. But A has the larger k and cools faster.', misconceptionId: 'rate-inverted' },
        { value: 'd', mistake: 'Took the same cooling for both bodies', why: 'They start together, but the lines have different slopes.', misconceptionId: 'constant-rate' },
      ],
    },
    ADVANCED,
  ),
  mcq(
    36,
    'specific-heat',
    'board',
    {
      case: HEATER,
      prompt: 'How much heat does the water take in on a clear day?',
      options: [
        { id: 'a', text: '18.9 MJ' },
        { id: 'b', text: '32.8 MJ' },
        { id: 'c', text: '191 MJ' },
        { id: 'd', text: '0.126 MJ' },
      ],
      answer: 'a',
      hints: ['Q = msΔT, with the change of the temperature.'],
      working: [
        { title: 'Change of temperature', text: '$52 - 22 = 30$ K' },
        { title: 'Heat', text: '$Q = 150\\times4200\\times30 = 1.89\\times10^7$ J = 18.9 MJ' },
      ],
      explanation: 'An electric heater of 2 kW would need more than two and a half hours for it.',
      errors: [
        { value: 'b', mistake: 'Used the final temperature instead of the change', why: '150 × 4200 × 52 = 32.8 MJ. The water starts at 22 °C, not at 0 °C.', misconceptionId: 'final-for-change', key: true },
        { value: 'c', mistake: 'Added 273 to the change of temperature', why: '150 × 4200 × 303 = 191 MJ. A rise of 30 °C is a rise of 30 K.', misconceptionId: 'offset-in-difference' },
        { value: 'd', mistake: 'Left out the mass', why: '4200 × 30 = 126 000 J warms one kilogram only.', misconceptionId: 'mass-ignored' },
      ],
    },
    BOARD,
  ),
  mcq(
    37,
    'solid-expansion',
    'board',
    {
      case: HEATER,
      prompt: 'On a cold morning the copper pipe is at 12 °C. Later, water at 52 °C fills it, and the whole pipe takes this temperature. By how much does the length of the pipe grow?',
      options: [
        { id: 'a', text: '4.76 mm' },
        { id: 'b', text: '6.19 mm' },
        { id: 'c', text: '14.3 mm' },
        { id: 'd', text: '9.52 mm' },
      ],
      answer: 'a',
      hints: ['ΔL = αLΔT.'],
      working: [
        { title: 'Change of temperature', text: '$52 - 12 = 40$ K' },
        { title: 'Growth', text: '$\\Delta L = 1.7\\times10^{-5}\\times7\\times40 = 4.76\\times10^{-3}$ m = 4.76 mm' },
      ],
      explanation: 'Because the lower end can move, there is no stress in the pipe.',
      errors: [
        { value: 'b', mistake: 'Used the final temperature instead of the change', why: '1.7 × 10⁻⁵ × 7 × 52 = 6.19 mm. The pipe is already at 12 °C.', misconceptionId: 'final-for-change', key: true },
        { value: 'c', mistake: 'Used 3α', why: 'The coefficient 3α belongs to a volume. A length grows with α.', misconceptionId: 'wrong-dimension' },
        { value: 'd', mistake: 'Used 2α', why: 'The coefficient 2α belongs to an area. A length grows with α.', misconceptionId: 'wrong-dimension' },
      ],
    },
    BOARD,
  ),
  mcq(
    38,
    'conduction',
    'board',
    {
      case: HEATER,
      prompt: 'In the evening the inner side of the foam is at 50 °C and its outer side at 20 °C. How much heat passes through the foam per second?',
      options: [
        { id: 'a', text: '45 W' },
        { id: 'b', text: '0.45 W' },
        { id: 'c', text: '75 W' },
        { id: 'd', text: '0.1125 W' },
      ],
      answer: 'a',
      hints: ['H = KA(T₁ − T₂)/L, with the thickness in metres.'],
      working: [{ title: 'Heat current', text: '$H = \\dfrac{0.03\\times2.5\\times(50 - 20)}{0.05} = \\dfrac{2.25}{0.05} = 45$ W' }],
      explanation: 'In ten hours this is only 1.6 MJ, so the water stays warm overnight.',
      errors: [
        { value: 'b', mistake: 'Left the thickness in cm', why: '2.25/5 = 0.45. K is given per metre, so use 0.05 m.', misconceptionId: 'units-not-matched', key: true },
        { value: 'c', mistake: 'Used only the higher temperature', why: '0.03 × 2.5 × 50/0.05 = 75 W. The difference, 30 K, drives the heat.', misconceptionId: 'difference-ignored' },
        { value: 'd', mistake: 'Multiplied by the thickness', why: '2.25 × 0.05 = 0.1125. A thicker layer lets less heat through, so divide.', misconceptionId: 'length-inverted' },
      ],
    },
    BOARD,
  ),
];
