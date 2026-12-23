import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-14 Waves: qualitative MCQs and assertion–reason items; long answers with marks per point on the
 * speed of sound after Newton and Laplace, the standing wave (5 marks), the harmonics of a string, and beats; the closed pipe in
 * order; a case study on the resonance tube (three 1-mark MCQs); the Phase B entrance kinds (integer, Statement I/II, match,
 * one-or-more-correct); and two entrance MCQs. The items on the speed on a string and on reflection carry no jee-adv, the two on
 * the Doppler effect carry jee-adv alone. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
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

/** A wave on a string at one moment; it runs towards larger x. */
const PHOTO: GraphFigure = {
  type: 'graph',
  xLabel: 'position x',
  yLabel: 'displacement y',
  xUnit: 'cm',
  yUnit: 'mm',
  x: [0, 120],
  y: [-6, 6],
  gridStep: [15, 2],
  series: [{ label: 'string', points: Array.from({ length: 49 }, (_, i): [number, number] => [i * 2.5, Number((5 * Math.sin((2 * Math.PI * i) / 24)).toFixed(3))]), style: 'solid' }],
  ariaSummary: 'A sine wave on a string at one moment, displacement in millimetres against position in centimetres. Crests stand at 15 and 75 centimetres, troughs at 45 and 105 centimetres. The curve crosses the axis at 0, 30, 60, 90 and 120 centimetres.',
};

const TUBE: CaseStudy = {
  id: 'cs-resonance-tube',
  title: 'The resonance tube',
  text: 'In the school laboratory a long glass tube stands upright. A vessel with water is joined to it by a rubber hose, so that the water in the tube can be raised and lowered. A pupil holds a sounding fork of 490 Hz above the open end and lowers the water slowly. The air column becomes loud for the first time when it is 16.4 cm long, and for the second time when it is 51.0 cm long. Between these two lengths the sound stays weak. The antinode at the open end lies a little above the rim of the tube, by the same small distance each time.',
};

export const handwritten: Question[] = [
  mcq(1, 'wave-types', 'foundation', {
    prompt: 'A small rock hits the Moon. An astronaut who stands not far away sees the flash. What reaches the astronaut from the impact, and how?',
    conventions: ['The Moon has no air.'],
    options: [
      { id: 'a', text: 'The light through empty space, and a shaking through the ground, but no sound through space' },
      { id: 'b', text: 'The light and the sound through empty space, the sound a little later' },
      { id: 'c', text: 'Only the light, because no wave at all runs without air' },
      { id: 'd', text: 'Nothing but the sound, because light needs a medium' },
    ],
    answer: 'a',
    hints: ['Which kinds of waves need a medium?', 'Is there a medium under the feet of the astronaut?'],
    working: [{ title: 'Two kinds of waves', text: 'Light is an electromagnetic wave and needs no medium. Mechanical waves need one: there is none above the ground, but the rock of the Moon itself carries them.' }],
    explanation: 'Instruments on the Moon have recorded such waves in its ground.',
    errors: [
      { value: 'b', mistake: 'Let sound run through empty space', why: 'Sound is a mechanical wave. Without a medium there is nothing that can be squeezed.', misconceptionId: 'medium-always', key: true },
      { value: 'c', mistake: 'Forgot that solids carry waves too', why: 'The ground is a medium. Longitudinal and transverse waves run through it.', misconceptionId: 'longitudinal-gas-only' },
      { value: 'd', mistake: 'Changed over light and sound', why: 'It is the sound that needs a medium. Sunlight reaches us through empty space.', misconceptionId: 'medium-always' },
    ],
  }),
  ar(2, 'wave-types', {
    assertion: 'A transverse mechanical wave cannot run through the inside of a gas.',
    reason: 'A gas does not resist a change of its shape.',
    answer: 'A',
    hints: ['What must pull a layer back when it has slid sideways?'],
    working: [{ title: 'Judge each', text: 'Both are true. In a transverse wave the layers slide past each other. Only a medium that resists a change of shape pulls them back, and a gas does not. So R explains A.' }],
    explanation: 'A gas does resist a change of volume, so longitudinal waves can run through it.',
    errors: [
      { value: 'B', mistake: 'Did not connect the two statements', why: 'The force that resists the change of shape is just what a transverse wave needs.', misconceptionId: 'transverse-in-gas', key: true },
      { value: 'D', mistake: 'Let every medium carry both kinds of waves', why: 'Air carries sound, which is longitudinal. A layer of air that slides sideways is not pulled back.', misconceptionId: 'transverse-in-gas' },
    ],
  }),
  mcq(3, 'progressive-wave', 'foundation', {
    prompt: 'Which of these equations describes a wave that runs towards −x?',
    conventions: ['x and y are in metres, t is in seconds.'],
    options: [
      { id: 'a', text: 'y = 0.01 cos(11x + 77t)' },
      { id: 'b', text: 'y = 0.01 sin(11x − 77t)' },
      { id: 'c', text: 'y = −0.01 sin(77t − 11x)' },
      { id: 'd', text: 'y = 0.01 sin 11x cos 77t' },
    ],
    answer: 'a',
    hints: ['Follow a crest: how must x change when t grows?'],
    working: [{ title: 'Like or unlike signs', text: 'In $11x + 77t$ a growing t must be made up by a falling x, so the crest runs towards $-x$. In b and c the signs before x and t are unlike: towards $+x$. In d nothing runs: x and t stand in separate factors.' }],
    explanation: 'Sine or cosine and a minus sign in front of the whole wave change only the initial phase, never the direction.',
    errors: [
      { value: 'b', mistake: 'Took the minus sign for the direction −x', why: 'Unlike signs before x and t mean a wave towards +x.', misconceptionId: 'direction-sign', key: true },
      { value: 'c', mistake: 'Took the minus sign in front for the direction', why: 'It only turns crests into troughs. Inside the bracket the signs are unlike, so the wave runs towards +x.', misconceptionId: 'direction-sign' },
      { value: 'd', mistake: 'Took a standing wave for a running one', why: 'There is no bracket in which x and t stand together, so no crest moves along.', misconceptionId: 'phase-misread' },
    ],
  }),
  mcq(4, 'wavelength-frequency', 'foundation', {
    prompt: 'A singer goes over to a note of three times the frequency. What happens to the sound in the air?',
    conventions: ['The temperature of the air stays the same.'],
    options: [
      { id: 'a', text: 'Its wavelength becomes one third, its speed stays.' },
      { id: 'b', text: 'Its speed becomes three times as large, its wavelength stays.' },
      { id: 'c', text: 'Its wavelength becomes three times as large, its speed stays.' },
      { id: 'd', text: 'Its speed and its wavelength both stay.' },
    ],
    answer: 'a',
    hints: ['What sets the speed, the singer or the air?'],
    working: [{ title: 'v = fλ', text: 'The air sets v, and it has not changed. With three times the frequency λ must become one third.' }],
    explanation: 'High notes have short waves, low notes long ones.',
    errors: [
      { value: 'b', mistake: 'Let the frequency change the speed', why: 'The speed belongs to the medium. High and low notes are equally fast.', misconceptionId: 'frequency-changes', key: true },
      { value: 'c', mistake: 'Let λ grow with f', why: 'The product fλ is fixed. When one factor grows, the other one falls.', misconceptionId: 'ratio-inverted' },
      { value: 'd', mistake: 'Kept both and forgot v = fλ', why: 'If λ and v both stayed, f could not have changed.', misconceptionId: 'frequency-changes' },
    ],
  }),
  mcq(5, 'progressive-wave', 'practice', {
    prompt: 'The graph shows a string at one moment. The wave runs towards larger x. How does the point of the string at x = 30 cm move just now?',
    figure: PHOTO,
    options: [
      { id: 'a', text: 'Upwards, at its greatest speed' },
      { id: 'b', text: 'Downwards, at its greatest speed' },
      { id: 'c', text: 'It is at rest for a moment.' },
      { id: 'd', text: 'Towards larger x, together with the wave' },
    ],
    answer: 'a',
    hints: ['Draw the wave a moment later: move the whole curve a little to the right.', 'Where does a particle in simple harmonic motion have its greatest speed?'],
    working: [
      { title: 'A moment later', text: 'On the left of this point there is a crest. It comes nearer, so the point goes up.' },
      { title: 'Speed', text: 'The point passes its rest place, and there the speed ωa of a simple harmonic motion is reached.' },
    ],
    explanation: 'The curve falls towards larger x at this point. For a wave towards +x a falling slope means a point that rises.',
    errors: [
      { value: 'b', mistake: 'Read the motion from the slope of the curve', why: 'The graph is a photo of the string, not the track of the point. Move the curve to the right and look again.', misconceptionId: 'direction-sign', key: true },
      { value: 'c', mistake: 'Took a displacement of zero for a speed of zero', why: 'A swinging point is at rest at its turning points, at a crest or a trough. At the rest place it is fastest.', misconceptionId: 'phase-misread' },
      { value: 'd', mistake: 'Let the point run with the wave', why: 'Only the crest runs along. The points of the string swing across.', misconceptionId: 'particle-for-wave' },
    ],
  }),
  mcq(
    6,
    'wave-speed-string',
    'foundation',
    {
      prompt: 'A hand shakes the end of a stretched string three times as fast as before. What happens to the wave on the string?',
      conventions: ['The tension stays the same, and the amplitude is small.'],
      options: [
        { id: 'a', text: 'It runs at the old speed, and its wavelength becomes one third.' },
        { id: 'b', text: 'It runs three times as fast, with the old wavelength.' },
        { id: 'c', text: 'It runs √3 times as fast.' },
        { id: 'd', text: 'It runs more slowly, because the hand has less time for each swing.' },
      ],
      answer: 'a',
      hints: ['Which quantities stand in the formula for the speed on a string?'],
      working: [{ title: 'Speed and wavelength', text: '$v = \\sqrt{T/\\mu}$ contains neither f nor the amplitude, so v stays. With $\\lambda = v/f$ the wavelength becomes one third.' }],
      explanation: 'To make the wave faster, pull the string tighter or take a lighter one.',
      errors: [
        { value: 'b', mistake: 'Let the source set the speed', why: 'The hand sets the frequency. The string sets the speed by its tension and its mass per length.', misconceptionId: 'source-sets-speed', key: true },
        { value: 'c', mistake: 'Put the frequency under the root', why: 'The root holds the tension and the mass per length, not the frequency.', misconceptionId: 'source-sets-speed' },
        { value: 'd', mistake: 'Let the haste of the hand slow the wave down', why: 'The pulses run on by themselves, once they are made.', misconceptionId: 'source-sets-speed' },
      ],
    },
    NO_ADVANCED,
  ),
  mcq(7, 'sound-speed', 'foundation', {
    prompt: 'What makes the sound in a hall reach the last row sooner?',
    conventions: ['The air behaves as an ideal gas of constant composition.'],
    options: [
      { id: 'a', text: 'Heating the air' },
      { id: 'b', text: 'Raising the pressure of the air at the same temperature' },
      { id: 'c', text: 'Speaking louder' },
      { id: 'd', text: 'Speaking in a higher voice' },
    ],
    answer: 'a',
    hints: ['v = √(γRT/M).'],
    working: [{ title: 'What stands in the formula', text: 'γ, R and M are fixed, so only T is left. Pressure, loudness and pitch do not appear.' }],
    explanation: 'From a cold hall to a warm one the gain is only a few per cent, because the speed goes with the root of the absolute temperature.',
    errors: [
      { value: 'b', mistake: 'Let the pressure decide', why: 'At the same temperature the density grows in the same ratio, so P/ρ and the speed stay.', misconceptionId: 'pressure-changes-speed', key: true },
      { value: 'c', mistake: 'Took loud for fast', why: 'A louder sound has a larger amplitude, not a higher speed.', misconceptionId: 'loud-is-fast' },
      { value: 'd', mistake: 'Took high for fast', why: 'A higher note has a shorter wavelength. The product fλ stays the same.', misconceptionId: 'loud-is-fast' },
    ],
  }),
  long(8, 'sound-speed', 'medium', {
    prompt: 'What did Newton assume about the changes in a sound wave in a gas, and what was wrong with the result for air? How did Laplace correct the formula? (3 marks)',
    hints: ['Which bulk modulus belongs to changes at a constant temperature?', 'Think of the time and the way that heat would need in a sound wave.'],
    working: [{ title: 'Points', text: 'Isothermal changes and B = P; the value is too small; adiabatic changes and B = γP.' }],
    explanation: 'With γ = 1.4 for air the correction makes the speed 1.18 times as large, and this agrees with the measurement.',
    model: [
      { text: 'Newton took the changes in a sound wave as isothermal. Then PV is constant, the bulk modulus is B = P, and v = √(P/ρ).', marks: 1 },
      { text: 'For air this value is about 15% smaller than the measured speed.', marks: 1 },
      { text: 'Laplace: the changes are so quick, and air conducts heat so badly, that no heat flows. They are adiabatic, PV^γ is constant, B = γP, and v = √(γP/ρ).', marks: 1 },
    ],
  }),
  ar(9, 'sound-speed', {
    assertion: 'Sound runs much faster in steel than in air, although steel is much denser.',
    reason: 'The elastic modulus of steel is larger than that of air by a far greater factor than its density is.',
    answer: 'A',
    hints: ['Which two quantities stand under the root?'],
    working: [{ title: 'Judge each', text: 'Both are true. The speed is √(modulus/density). Steel has some thousand times the density of air, but more than a million times its modulus. So the quotient is much larger, and R explains A.' }],
    explanation: 'Never judge the speed of sound by the density alone.',
    errors: [
      { value: 'D', mistake: 'Judged by the density alone', why: 'A greater density would slow the wave down, but the much greater stiffness outweighs it.', misconceptionId: 'density-alone', key: true },
      { value: 'B', mistake: 'Did not connect the two statements', why: 'The speed depends just on the quotient of these two quantities.', misconceptionId: 'density-alone' },
    ],
  }),
  ar(10, 'sound-speed', {
    assertion: 'At a constant temperature sound runs faster in air when the pressure of the air is raised.',
    reason: 'At a constant temperature the density of air does not depend on its pressure.',
    answer: 'D',
    hints: ['Judge each statement by itself first.', 'What does the equation of state say about P/ρ?'],
    working: [{ title: 'Judge each', text: 'R is false: at a constant temperature the density grows in proportion to the pressure. So P/ρ stays the same, and with it √(γP/ρ). A is false too.' }],
    explanation: 'If R were true, A would be true as well. Both fail for the same reason.',
    errors: [
      { value: 'A', mistake: 'Kept the density fixed', why: 'Pressed air is denser air. The two changes cancel in P/ρ.', misconceptionId: 'pressure-changes-speed', key: true },
      { value: 'C', mistake: 'Saw that the density changes but kept the old result', why: 'Just because the density grows as much as the pressure, the speed does not change.', misconceptionId: 'pressure-changes-speed' },
    ],
  }),
  mcq(11, 'superposition', 'foundation', {
    prompt: 'Two waves of the same frequency and direction have the amplitudes 9 mm and 4 mm. Which amplitude can their sum not have?',
    conventions: ['Both make the string swing up and down. The phase difference is not known.'],
    options: [
      { id: 'a', text: '3 mm' },
      { id: 'b', text: '5 mm' },
      { id: 'c', text: '9 mm' },
      { id: 'd', text: '13 mm' },
    ],
    answer: 'a',
    hints: ['What are the largest and the smallest possible value?'],
    working: [{ title: 'Limits', text: 'In step: $9 + 4 = 13$ mm. In opposite phase: $9 - 4 = 5$ mm. Every value from 5 mm to 13 mm is possible, so 3 mm is not.' }],
    explanation: 'Two waves can cancel completely only if their amplitudes are equal.',
    errors: [
      { value: 'd', mistake: 'Did not allow the plain sum', why: 'When the waves are in step the amplitudes do add up to 13 mm.', misconceptionId: 'cosine-misused', key: true },
      { value: 'b', mistake: 'Did not allow the plain difference', why: 'In opposite phase the larger wave is left over with 9 − 4 = 5 mm.', misconceptionId: 'cosine-misused' },
      { value: 'c', mistake: 'Thought that the sum must differ from both waves', why: 'With a suitable angle between 90° and 180° the sum is just as large as the larger wave.', misconceptionId: 'amplitudes-added' },
    ],
  }),
  ar(12, 'superposition', {
    assertion: 'Two small pulses that have met on a rope run on afterwards with their old shapes.',
    reason: 'Two waves of equal frequency that are in step add up to a wave of the largest possible amplitude.',
    answer: 'B',
    hints: ['Is each statement true?', 'Does the second one say anything about what happens after the meeting?'],
    working: [{ title: 'Judge each', text: 'Both are true. But A follows from the fact that each wave runs as if the other were not there. R speaks of the amplitude while two waves overlap. It does not explain A.' }],
    explanation: 'Both statements come from the principle of superposition, but neither is the reason for the other.',
    errors: [
      { value: 'A', mistake: 'Took two true statements for cause and effect', why: 'The size of the sum during the overlap says nothing about the shapes afterwards.', misconceptionId: 'path-and-phase', key: true },
      { value: 'D', mistake: 'Let the pulses change each other', why: 'Each pulse runs on as if it were alone. This is what we see on a rope.', misconceptionId: 'waves-destroy' },
    ],
  }),
  mcq(
    13,
    'reflection',
    'foundation',
    {
      prompt: 'A hump of height h runs along a rope to an end that can slide freely up and down. How high does this end rise, and what comes back?',
      conventions: ['Nothing is lost by friction.'],
      options: [
        { id: 'a', text: 'It rises to 2h, and an upright hump comes back.' },
        { id: 'b', text: 'It rises to h, and an upright hump comes back.' },
        { id: 'c', text: 'It does not rise at all, and the hump comes back upside down.' },
        { id: 'd', text: 'It rises to 2h, and nothing comes back.' },
      ],
      answer: 'a',
      hints: ['At the end the incoming and the reflected pulse add up.'],
      working: [{ title: 'Superposition at the end', text: 'At a free end the pulse is reflected without a change of phase. When its top is at the end, both displacements are h, and the sum is 2h.' }],
      explanation: 'A fixed end is the opposite case: there the pulse and its reflection add up to zero.',
      errors: [
        { value: 'c', mistake: 'Described a fixed end', why: 'This end is free, so nothing holds it at rest.', misconceptionId: 'ends-swapped', key: true },
        { value: 'b', mistake: 'Forgot the reflected pulse at the end', why: 'At the end the hump and its reflection are there at the same time, and their displacements add.', misconceptionId: 'wave-altered' },
        { value: 'd', mistake: 'Let the wave vanish at the end', why: 'The energy has to go somewhere. It runs back along the rope.', misconceptionId: 'wave-altered' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(14, 'reflection', {
    assertion: 'A pulse that is reflected at the fixed end of a rope comes back upside down.',
    reason: 'In a reflection the speed of the pulse on the rope becomes smaller.',
    answer: 'C',
    hints: ['What must the two pulses add up to at the fixed end?', 'Does the rope itself change?'],
    working: [{ title: 'Judge each', text: 'A is true: at the fixed end the displacement must be zero, so the reflected pulse has the opposite sign. R is false: the rope and its tension are the same, so the speed is too.' }],
    explanation: 'Speed, frequency and wavelength do not change in a reflection.',
    errors: [
      { value: 'A', mistake: 'Accepted a change of the speed', why: 'The speed depends on tension and mass per length. Neither has changed.', misconceptionId: 'wave-altered', key: true },
      { value: 'D', mistake: 'Mixed up fixed and free ends', why: 'The upright pulse comes back from a free end. A fixed end turns the pulse over.', misconceptionId: 'ends-swapped' },
    ],
  }),
  long(15, 'standing-waves', 'complex', {
    prompt: 'Two waves of equal amplitude, frequency and wavelength run along a string in opposite directions. Derive the equation of the wave that they form together. Find the places of the nodes and of the antinodes. (5 marks)',
    hints: ['Write one wave with kx − ωt and the other one with kx + ωt.', 'sin(A − B) + sin(A + B) = 2 sin A cos B.'],
    working: [{ title: 'Points', text: 'The two waves; their sum; what the result means; nodes; antinodes.' }],
    explanation: 'Neighbouring nodes are λ/2 apart, and a node is λ/4 away from the next antinode.',
    model: [
      { text: 'The two waves are y₁ = a sin(kx − ωt) and y₂ = a sin(kx + ωt).', marks: 1 },
      { text: 'By superposition y = y₁ + y₂ = 2a sin kx cos ωt.', marks: 1 },
      { text: 'This is a standing wave: each point swings with the same ω, and its amplitude |2a sin kx| depends on its place. No pattern moves along.', marks: 1 },
      { text: 'Nodes: sin kx = 0, so kx = nπ and x = nλ/2 with n = 0, 1, 2 …', marks: 1 },
      { text: 'Antinodes: |sin kx| = 1, so kx = (n + ½)π and x = (n + ½)λ/2 with n = 0, 1, 2 … The amplitude there is 2a.', marks: 1 },
    ],
  }),
  ar(16, 'standing-waves', {
    assertion: 'A standing wave carries no energy along the string on average.',
    reason: 'It consists of two equal waves that carry equal amounts of energy in opposite directions.',
    answer: 'A',
    hints: ['What does each of the two running waves do with its energy?'],
    working: [{ title: 'Judge each', text: 'Both are true. One wave carries as much energy to the right as the other one to the left, so nothing is left over. R explains A.' }],
    explanation: 'The energy only changes between motion and stretching within each loop.',
    errors: [
      { value: 'B', mistake: 'Did not connect the two statements', why: 'Equal streams in opposite directions cancel. This is just the reason.', misconceptionId: 'standing-runs', key: true },
      { value: 'D', mistake: 'Let the standing wave carry energy along', why: 'No energy can pass a node on average, because the string is always at rest there.', misconceptionId: 'standing-runs' },
    ],
  }),
  mcq(17, 'standing-waves', 'practice', {
    prompt: 'A string swings in a standing wave. At one moment it is quite straight. Where is the energy of the wave at this moment?',
    conventions: ['Nothing is lost by friction.'],
    options: [
      { id: 'a', text: 'All of it is kinetic energy, most of it near the antinodes.' },
      { id: 'b', text: 'It is zero, because the displacement is zero everywhere.' },
      { id: 'c', text: 'All of it is potential energy of the stretched string.' },
      { id: 'd', text: 'It is gathered at the nodes, which hold it.' },
    ],
    answer: 'a',
    hints: ['Is the string at rest when it is straight?', 'y = 2a sin kx cos ωt. When is cos ωt = 0?'],
    working: [{ title: 'The straight moment', text: 'cos ωt = 0, so y = 0 everywhere. At this moment sin ωt is 1 or −1, and every point has its greatest speed. Near the antinodes the points are fastest.' }],
    explanation: 'A quarter of a period later the string is at rest and farthest out. Then all the energy is potential.',
    errors: [
      { value: 'b', mistake: 'Took no displacement for no energy', why: 'The string moves through its rest line at full speed.', misconceptionId: 'standing-runs', key: true },
      { value: 'c', mistake: 'Changed over the two turning points of the energy', why: 'The potential energy is largest when the string is farthest out, not when it is straight.', misconceptionId: 'phase-in-loops' },
      { value: 'd', mistake: 'Took the nodes for places that store the motion', why: 'The nodes never move, so there is no kinetic energy at them.', misconceptionId: 'standing-runs' },
    ],
  }),
  long(18, 'string-harmonics', 'medium', {
    prompt: 'A string of length L is fixed at both ends. Show that its frequencies are whole-number multiples of a lowest one. How does this lowest frequency depend on the length, the tension and the mass per length? (3 marks)',
    hints: ['What must be at each end?', 'How long is one loop?'],
    working: [{ title: 'Points', text: 'The condition at the ends; the frequencies; the fundamental with √(T/μ).' }],
    explanation: 'So a string sounds higher when it is shorter, tighter or lighter.',
    model: [
      { text: 'Both ends are nodes, and nodes are λ/2 apart. So L = nλ/2, that is λ = 2L/n, with n = 1, 2, 3 …', marks: 1 },
      { text: 'With f = v/λ: fₙ = nv/2L = nf₁. All multiples of the fundamental f₁ = v/2L are there.', marks: 1 },
      { text: 'With v = √(T/μ): f₁ = (1/2L)√(T/μ). It is proportional to 1/L, to √T and to 1/√μ.', marks: 1 },
    ],
  }),
  mcq(19, 'string-harmonics', 'foundation', {
    prompt: 'A string that is fixed at both ends swings in four loops. What is this oscillation called?',
    options: [
      { id: 'a', text: 'The fourth harmonic, which is the third overtone' },
      { id: 'b', text: 'The fourth harmonic, which is the fourth overtone' },
      { id: 'c', text: 'The third harmonic, which is the fourth overtone' },
      { id: 'd', text: 'The second harmonic, because four loops are two whole waves' },
    ],
    answer: 'a',
    hints: ['Is the fundamental an overtone?'],
    working: [{ title: 'Count', text: 'n loops are harmonic n, because the frequency is n times the fundamental. The overtones begin with harmonic 2, so harmonic 4 is overtone 3.' }],
    explanation: '“Overtone” means a tone above the fundamental.',
    errors: [
      { value: 'b', mistake: 'Counted the fundamental as the first overtone', why: 'The fundamental is the first harmonic, but the first tone above it is the second harmonic.', misconceptionId: 'overtone-is-harmonic', key: true },
      { value: 'c', mistake: 'Moved the numbers the wrong way', why: 'The number of the overtone is one smaller than that of the harmonic, not larger.', misconceptionId: 'overtone-is-harmonic' },
      { value: 'd', mistake: 'Counted whole waves', why: 'The number of a harmonic tells how many half waves, or loops, the string has.', misconceptionId: 'loop-is-wave' },
    ],
  }),
  mcq(20, 'string-harmonics', 'practice', {
    prompt: 'A guitar player plucks a string and then touches it very lightly exactly in the middle for a moment. Which harmonics of the string go on sounding?',
    conventions: ['The light touch stops every motion at this point but does not change the tension.'],
    options: [
      { id: 'a', text: 'Only the even ones: 2, 4, 6 …' },
      { id: 'b', text: 'Only the odd ones: 1, 3, 5 …' },
      { id: 'c', text: 'All of them, only softer' },
      { id: 'd', text: 'Only the fundamental' },
    ],
    answer: 'a',
    hints: ['Which harmonics have a node in the middle?'],
    working: [{ title: 'Node in the middle', text: 'Harmonic n has nodes at L/n, 2L/n … One of them lies at L/2 only if n is even. The odd harmonics have an antinode in the middle, and the finger stops them.' }],
    explanation: 'The string now sounds an octave higher, although its length and its tension are as before.',
    errors: [
      { value: 'b', mistake: 'Took the rule of a pipe closed at one end', why: 'The odd harmonics swing most just in the middle, where the finger is.', misconceptionId: 'closed-pipe-rule', key: true },
      { value: 'c', mistake: 'Let the touch weaken all harmonics alike', why: 'A harmonic with a node at the finger is not disturbed at all, the others are stopped.', misconceptionId: 'harmonic-ignored' },
      { value: 'd', mistake: 'Kept the fundamental, which swings most in the middle', why: 'The fundamental has its only antinode there, so it is the first to be stopped.', misconceptionId: 'harmonic-ignored' },
    ],
  }),
  order(21, 'pipe-harmonics', 3, {
    prompt: 'Put the steps in order that lead to the frequencies of an air column in a pipe closed at one end.',
    items: [
      { id: 'ends', text: 'The closed end is a displacement node, the open end an antinode.' },
      { id: 'fit', text: 'From a node to an antinode it is an odd number of quarter wavelengths, so L = (2n + 1)λ/4.' },
      { id: 'wave', text: 'Solved for the wavelength: λ = 4L/(2n + 1), with n = 0, 1, 2 …' },
      { id: 'freq', text: 'With f = v/λ the frequencies are f = (2n + 1)v/4L.' },
      { id: 'odd', text: 'They are 1, 3, 5 … times the fundamental v/4L: only odd harmonics.' },
    ],
    answer: ['ends', 'fit', 'wave', 'freq', 'odd'],
    hints: ['Begin with what the two ends do to the air.', 'The frequency can be found only when the wavelength is known.'],
    working: [{ title: 'Order', text: 'The ends; the condition for the length; the wavelength; the frequency; the kinds of harmonics.' }],
    explanation: 'For an open pipe only the first step differs, and the result is then all harmonics of v/2L.',
    errors: [
      { value: 'freq', mistake: 'Wrote the frequency before the wavelength', why: 'f = v/λ needs the wavelength, and this comes from the length of the pipe.', misconceptionId: 'derivation-order' },
      { value: 'fit', mistake: 'Used the quarter wavelengths before the ends were described', why: 'That odd numbers of quarters fit follows from a node at one end and an antinode at the other.', misconceptionId: 'derivation-order' },
    ],
  }),
  mcq(22, 'pipe-harmonics', 'foundation', {
    prompt: 'Which series of frequencies can a pipe give that is closed at one end?',
    conventions: ['No end correction.'],
    options: [
      { id: 'a', text: '130 Hz, 390 Hz, 650 Hz' },
      { id: 'b', text: '130 Hz, 260 Hz, 390 Hz' },
      { id: 'c', text: '130 Hz, 260 Hz, 520 Hz' },
      { id: 'd', text: '130 Hz, 520 Hz, 1170 Hz' },
    ],
    answer: 'a',
    hints: ['Divide each frequency by the lowest one.'],
    working: [{ title: 'Ratios', text: 'A pipe closed at one end has only odd harmonics: 1 : 3 : 5. This is 130, 390 and 650 Hz.' }],
    explanation: 'The series 1 : 2 : 3 belongs to an open pipe or to a string.',
    errors: [
      { value: 'b', mistake: 'Gave the pipe all harmonics', why: 'The second harmonic would need an antinode or a node at both ends.', misconceptionId: 'even-in-closed', key: true },
      { value: 'c', mistake: 'Took octaves for harmonics', why: 'Harmonics are 1, 2, 3 … times the fundamental, and here even the even ones are missing.', misconceptionId: 'even-in-closed' },
      { value: 'd', mistake: 'Took the squares of the numbers', why: '1 : 4 : 9 are squares. The frequencies grow in equal steps.', misconceptionId: 'fraction-inverted' },
    ],
  }),
  mcq(23, 'pipe-harmonics', 'practice', {
    prompt: 'A room becomes warmer during a concert. What happens to the fundamental of an organ pipe?',
    conventions: ['The length of the pipe does not change.'],
    options: [
      { id: 'a', text: 'It becomes higher, and its wavelength in the pipe stays the same.' },
      { id: 'b', text: 'It becomes higher, because the wavelength in the pipe becomes shorter.' },
      { id: 'c', text: 'It stays the same, because the length of the pipe stays the same.' },
      { id: 'd', text: 'It becomes lower, because warm air is thinner.' },
    ],
    answer: 'a',
    hints: ['What fixes the wavelength in the pipe?', 'What does the temperature change?'],
    working: [{ title: 'Two steps', text: 'The length fixes λ, which is 2L or 4L. The speed of sound grows with √T. So $f = v/\\lambda$ grows.' }],
    explanation: 'A string behaves the other way: it becomes longer and slacker when it is warm, and its note falls.',
    errors: [
      { value: 'c', mistake: 'Took the length for the only thing that counts', why: 'The length fixes the wavelength. The frequency also needs the speed of sound.', misconceptionId: 'one-length-enough', key: true },
      { value: 'b', mistake: 'Let the wavelength change', why: 'The wave must fit into the pipe, and the pipe is as long as before.', misconceptionId: 'open-closed-swapped' },
      { value: 'd', mistake: 'Took thin air for slow sound', why: 'In warm air P/ρ is larger, so sound is faster.', misconceptionId: 'fraction-inverted' },
    ],
  }),
  long(24, 'beats', 'medium', {
    prompt: 'Two oscillations of equal amplitude and slightly different frequencies f₁ and f₂ meet at the ear. Show that the sound becomes loud |f₁ − f₂| times in a second. (3 marks)',
    hints: ['cos A + cos B = 2 cos((A − B)/2) cos((A + B)/2).', 'The slow factor gives a loud sound at +1 and at −1.'],
    working: [{ title: 'Points', text: 'The sum as a product; the meaning of the two factors; two loud moments in each slow period.' }],
    explanation: 'The note that is heard has the mean frequency ½(f₁ + f₂).',
    model: [
      { text: 's = a cos 2πf₁t + a cos 2πf₂t = 2a cos(2π·½(f₁ − f₂)t) · cos(2π·½(f₁ + f₂)t).', marks: 1 },
      { text: 'The second factor is a fast oscillation with the mean frequency. The first one changes slowly and acts as the amplitude.', marks: 1 },
      { text: 'The sound is loud when the slow factor is +1 or −1, so twice in each of its periods: 2 × ½|f₁ − f₂| = |f₁ − f₂| times in a second.', marks: 1 },
    ],
  }),
  mcq(25, 'beats', 'foundation', {
    prompt: 'Two notes of 310 Hz and 465 Hz are played together, equally loud. Why does nobody hear beats?',
    options: [
      { id: 'a', text: 'The strength of the sound changes too quickly for the ear, 155 times in a second.' },
      { id: 'b', text: 'The two notes do not superpose, because their frequencies differ.' },
      { id: 'c', text: 'Beats need two notes of exactly the same frequency.' },
      { id: 'd', text: 'The beats are too slow, because the two frequencies are high.' },
    ],
    answer: 'a',
    hints: ['Work out |f₁ − f₂|.', 'How many changes in a second can the ear follow?'],
    working: [{ title: 'Difference', text: '$465 - 310 = 155$ in a second. The ear can follow only about ten changes in a second, so it hears two separate notes.' }],
    explanation: 'Beats are heard only when the two notes are nearly equal.',
    errors: [
      { value: 'c', mistake: 'Took equal frequencies for the condition of beats', why: 'With equal frequencies the difference is zero, and the loudness never changes.', misconceptionId: 'sum-or-mean', key: true },
      { value: 'b', mistake: 'Limited superposition to equal frequencies', why: 'The displacements of all small waves add up, whatever their frequencies are.', misconceptionId: 'sum-or-mean' },
      { value: 'd', mistake: 'Mixed up the time between two beats with their number', why: 'A large difference means many beats in a second, so a very short time between them.', misconceptionId: 'time-inverted' },
    ],
  }),
  mcq(26, 'beats', 'practice', {
    prompt: 'A string gives 3 beats in a second with a fork of 365 Hz. It is tightened slowly. The beats become slower, stop, and then become faster again, until there are 3 in a second once more. What is the frequency of the string now?',
    options: [
      { id: 'a', text: '368 Hz, because it has passed the note of the fork' },
      { id: 'b', text: '362 Hz, because the beats are the same as at first' },
      { id: 'c', text: '365 Hz, because the beats stopped' },
      { id: 'd', text: '371 Hz, because 3 beats were added twice' },
    ],
    answer: 'a',
    hints: ['What does tightening do to the note?', 'On which side of 365 Hz was the string at first?'],
    working: [
      { title: 'At first', text: 'Tightening raises the note, and it came closer to the fork. So the string began at $365 - 3 = 362$ Hz.' },
      { title: 'Now', text: 'When the beats stopped it had 365 Hz. It went on rising, so with 3 beats it has $365 + 3 = 368$ Hz.' },
    ],
    explanation: 'The same number of beats can mean two different notes. What happened in between tells which.',
    errors: [
      { value: 'b', mistake: 'Took the same beats for the same note', why: 'The note has risen all the time, so it cannot be back at its old value.', misconceptionId: 'other-side', key: true },
      { value: 'c', mistake: 'Stopped at the moment without beats', why: 'After this moment the string was tightened further, and the beats came back.', misconceptionId: 'later-beats-used' },
      { value: 'd', mistake: 'Added the change to the note of the fork', why: 'The string has risen by 6 Hz, but from 362 Hz and not from 365 Hz.', misconceptionId: 'other-side' },
    ],
  }),
  integer(27, 'string-harmonics', 'medium', {
    prompt: 'A string 1.4 m long is fixed at both ends and pulled with 44.1 N. Each metre of it has a mass of 1.0 g. In how many loops does it swing when it is driven with 450 Hz?',
    answer: 6,
    unit: '1',
    conventions: ['Give a whole number.'],
    hints: ['Find the speed of the wave first, with μ in kg/m.', 'How many half wavelengths fit into the string?'],
    working: [
      { title: 'Speed', text: '$v = \\sqrt{\\dfrac{44.1}{1.0\\times10^{-3}}} = \\sqrt{44100} = 210$ m/s' },
      { title: 'Half a wavelength', text: '$\\dfrac{\\lambda}{2} = \\dfrac{v}{2f} = \\dfrac{210}{900} = 0.2333$ m' },
      { title: 'Loops', text: '$\\dfrac{1.4}{0.2333} = 6$' },
    ],
    explanation: 'The fundamental of this string is 75 Hz, and 450 Hz is six times as much.',
    errors: [
      { value: 3, mistake: 'Counted whole wavelengths', why: 'Three whole waves fit, and each of them has two loops.', misconceptionId: 'loop-is-wave', key: true },
      { value: 7, mistake: 'Counted the nodes', why: 'Six loops have seven nodes, with the two ends. The question asks for loops.', misconceptionId: 'harmonic-ignored' },
    ],
  }),
  integer(28, 'pipe-harmonics', 'complex', {
    prompt: 'A pipe 55 cm long is closed at one end. How many of its harmonics, with the fundamental, lie below 1500 Hz?',
    answer: 5,
    unit: '1',
    conventions: ['Speed of sound in the pipe: 341 m/s. No end correction.', 'Give a whole number.'],
    hints: ['Find the fundamental first.', 'Which multiples of it exist in this pipe?'],
    working: [
      { title: 'Fundamental', text: '$f_1 = \\dfrac{341}{4\\times0.55} = 155$ Hz' },
      { title: 'Odd multiples', text: '155, 465, 775, 1085 and 1395 Hz. The next one, 1705 Hz, is too high.' },
    ],
    explanation: 'All multiples below 1500 Hz would be nine, but the even ones do not fit into this pipe.',
    errors: [
      { value: 9, mistake: 'Counted the even harmonics too', why: 'With a node at one end and an antinode at the other only odd multiples of 155 Hz are possible.', misconceptionId: 'even-in-closed', key: true },
      { value: 4, mistake: 'Used the formula of a pipe open at both ends', why: 'An open pipe would have 310, 620, 930 and 1240 Hz. This one is closed at one end.', misconceptionId: 'open-closed-swapped' },
    ],
  }),
  statements(29, 'pipe-harmonics', 'medium', {
    statements: ['In a standing sound wave the pressure changes most strongly where the air does not move.', 'At the open end of a pipe the pressure changes more strongly than at any other place in the pipe.'],
    answer: 'C',
    conventions: ['No end correction.'],
    hints: ['Think of the air just in front of a closed end.', 'What pressure does the air outside keep at the open end?'],
    working: [
      { title: 'Statement I', text: 'True: at a displacement node the air is pushed together from both sides and then drawn apart. The node of the displacement is an antinode of the pressure.' },
      { title: 'Statement II', text: 'False: at the open end the pressure stays at that of the air outside. There is a pressure node.' },
    ],
    explanation: 'Displacement and pressure change places: where one has a node, the other has an antinode.',
    errors: [
      { value: 'A', mistake: 'Gave the open end both antinodes', why: 'The open end is an antinode of the displacement, and just for this reason a node of the pressure.', misconceptionId: 'node-antinode-swapped', key: true },
      { value: 'D', mistake: 'Took the pressure to follow the displacement', why: 'Where the air cannot move away it is squeezed most.', misconceptionId: 'node-antinode-swapped' },
    ],
  }),
  match(30, 'pipe-harmonics', 'medium', {
    prompt: 'A string and three pipes all have the length L, and the speed of the waves in each of them is v. Match each oscillation in List I with its frequency in List II.',
    listI: [
      { id: 'A', text: 'String fixed at both ends, swinging in three loops' },
      { id: 'B', text: 'Pipe open at both ends, fundamental' },
      { id: 'C', text: 'Pipe closed at one end, fundamental' },
      { id: 'D', text: 'Pipe closed at one end, first overtone' },
    ],
    listII: [
      { id: '1', text: 'v/4L' },
      { id: '2', text: '3v/4L' },
      { id: '3', text: 'v/2L' },
      { id: '4', text: '3v/2L' },
    ],
    options: [
      { id: 'a', pairs: { A: '2', B: '3', C: '1', D: '4' } },
      { id: 'b', pairs: { A: '4', B: '3', C: '1', D: '2' } },
      { id: 'c', pairs: { A: '4', B: '1', C: '3', D: '2' } },
      { id: 'd', pairs: { A: '3', B: '4', C: '1', D: '2' } },
    ],
    answer: 'b',
    conventions: ['No end correction.'],
    hints: ['Count the half waves or the quarter waves that fit into L.'],
    working: [
      { title: 'Half waves', text: 'Three loops: L = 3λ/2, so f = 3v/2L: A–4. Open pipe: L = λ/2, so f = v/2L: B–3.' },
      { title: 'Quarter waves', text: 'Closed pipe: L = λ/4, so f = v/4L: C–1. Its first overtone is harmonic 3: L = 3λ/4, so f = 3v/4L: D–2.' },
    ],
    explanation: 'A–4, B–3, C–1, D–2.',
    errors: [
      { value: 'c', mistake: 'Swapped the open and the closed pipe', why: 'The closed pipe holds only a quarter wave, so its fundamental is the lower one.', misconceptionId: 'open-closed-swapped', key: true },
      { value: 'a', mistake: 'Swapped the string and the closed pipe', why: 'The string has a node at both ends, so half waves fit. Quarter waves belong to the closed pipe.', misconceptionId: 'open-closed-swapped' },
      { value: 'd', mistake: 'Swapped the string with three loops and the open pipe', why: 'The fundamental of the open pipe is one half wave, the string holds three.', misconceptionId: 'overtone-is-harmonic' },
    ],
  }),
  multi(31, 'standing-waves', 'complex', {
    prompt: 'A string swings as y = 2a sin kx cos ωt. Which statements are right?',
    options: [
      { id: 'a', text: 'Neighbouring nodes are π/k apart.' },
      { id: 'b', text: 'All points that are not nodes pass the rest line at the same moment.' },
      { id: 'c', text: 'The wave carries energy towards +x at the speed ω/k.' },
      { id: 'd', text: 'The greatest speed of any point of the string is 2aω.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['All quantities are in SI units. Nothing is lost by friction.'],
    hints: ['Where is sin kx zero? When is cos ωt zero?', 'Does the factor cos ωt contain the place?'],
    working: [
      { title: 'Nodes', text: 'sin kx = 0 at kx = 0, π, 2π …: a is true.' },
      { title: 'Rest line', text: 'cos ωt = 0 makes y = 0 for all x at once: b is true.' },
      { title: 'Energy', text: 'Two equal waves carry equal amounts of energy in opposite directions: c is false.' },
      { title: 'Speed', text: 'A point swings with the amplitude |2a sin kx|, so its greatest speed is |2a sin kx| ω. At an antinode this is 2aω: d is true.' },
    ],
    explanation: 'ω/k is the speed of each of the two running waves, not of the standing wave.',
    errors: [{ value: 'c', mistake: 'Let the standing wave carry energy along', why: 'x and t stand in separate factors, so nothing runs. On average no energy passes a node.', misconceptionId: 'standing-runs', key: true }],
  }),
  multi(32, 'doppler', 'complex', {
    prompt: 'Two cars drive one behind the other on a straight road, both at the same constant speed u, which is much smaller than the speed of sound v. The driver of the front car sounds a horn of frequency f. Which statements are right?',
    options: [
      { id: 'a', text: 'The driver behind hears the frequency f.' },
      { id: 'b', text: 'A person who stands beside the road behind both cars hears a frequency smaller than f.' },
      { id: 'c', text: 'In the air behind the front car the wavelength of the sound is (v + u)/f.' },
      { id: 'd', text: 'In the air behind the front car the wavelength is v/f, because the driver behind hears the frequency f.' },
    ],
    answer: ['a', 'b', 'c'],
    conventions: ['The air is at rest.'],
    hints: ['Find the wavelength in the air first. It depends on the source alone.', 'At what speed does the car behind meet the crests?'],
    working: [
      { title: 'Wavelength behind the source', text: 'The horn moves away from the sound that it sends backwards: $\\lambda = (v + u)/f$. So c is true and d is false.' },
      { title: 'The driver behind', text: 'This car runs into the crests at the relative speed v + u. So $f\' = (v + u)/\\lambda = f$: a is true.' },
      { title: 'The person at rest', text: '$f\' = v/\\lambda = fv/(v + u)$, which is smaller than f: b is true.' },
    ],
    explanation: 'If the distance of source and listener does not change, the frequency does not change either, although the wavelength in the air does.',
    errors: [{ value: 'd', mistake: 'Worked back from the frequency that is heard', why: 'The driver behind moves too, and this motion makes up for the longer wave. The wavelength in the air is set by the source.', misconceptionId: 'listener-changes-wavelength', key: true }],
  }),
  mcq(
    33,
    'pipe-harmonics',
    'entrance',
    {
      prompt: 'A pipe open at both ends has the fundamental f. It is put upright into water, until two thirds of its length are under water. What is the fundamental of the air that is left in the pipe?',
      conventions: ['The water stands inside the pipe as high as outside. No end correction.'],
      options: [
        { id: 'a', text: '3f/2' },
        { id: 'b', text: '3f' },
        { id: 'c', text: '3f/4' },
        { id: 'd', text: 'f/2' },
      ],
      answer: 'a',
      hints: ['What kind of end is the water surface?', 'How long is the air column now?'],
      working: [
        { title: 'Before', text: 'Open at both ends: $f = \\dfrac{v}{2L}$' },
        { title: 'After', text: 'An air column of the length L/3, closed below by the water: $f\' = \\dfrac{v}{4L/3} = \\dfrac{3v}{4L} = \\dfrac{3}{2}f$' },
      ],
      explanation: 'Two changes work against each other: the shorter column makes the note higher, the closed end makes it lower.',
      errors: [
        { value: 'b', mistake: 'Left the lower end open', why: 'The water closes the pipe. Only a quarter of a wavelength fits into the air column.', misconceptionId: 'open-closed-swapped', key: true },
        { value: 'c', mistake: 'Took the part under water for the air column', why: 'With 2L/3 the note would be 3v/8L. The air fills only the third above the water.', misconceptionId: 'fraction-inverted' },
        { value: 'd', mistake: 'Closed the lower end and forgot the shorter column', why: 'f/2 would be right for a closed pipe of the full length L.', misconceptionId: 'open-closed-swapped' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    34,
    'doppler',
    'entrance',
    {
      prompt: 'A car drives at 6 m/s away from a person at rest and straight towards a high wall. Its horn sounds at 550 Hz. How many beats does the person hear in a second between the sound that comes directly and the echo from the wall?',
      conventions: ['Speed of sound: 330 m/s. The air is at rest. The person, the car and the wall are on one straight line.'],
      options: [
        { id: 'a', text: 'About 20: the direct sound is lower and the echo is higher than 550 Hz.' },
        { id: 'b', text: 'About 10: only the echo is shifted, the direct sound has 550 Hz.' },
        { id: 'c', text: 'None: the wall sends the sound back just as the person hears it directly.' },
        { id: 'd', text: 'About 30: the echo is shifted twice, the direct sound once.' },
      ],
      answer: 'a',
      hints: ['The car goes away from the person but comes closer to the wall.', 'The wall and the person are both at rest. How often is the echo shifted?'],
      working: [
        { title: 'Direct sound', text: '$550\\times\\dfrac{330}{336} = 540.2$ Hz' },
        { title: 'Echo', text: 'The wall receives $550\\times\\dfrac{330}{324} = 560.2$ Hz and sends it back to a person at rest, so this is what is heard.' },
        { title: 'Beats', text: '$560.2 - 540.2 = 20.0$ in a second' },
      ],
      explanation: 'Twenty changes in a second are heard as a rough, trembling sound.',
      errors: [
        { value: 'b', mistake: 'Shifted the echo only', why: 'The car moves away from the person, so the direct sound is lower than 550 Hz as well.', misconceptionId: 'one-shift-only', key: true },
        { value: 'c', mistake: 'Gave both sounds the same shift', why: 'For the wall the car comes closer, for the person it goes away. The two shifts have opposite signs.', misconceptionId: 'wrong-direction' },
        { value: 'd', mistake: 'Took the person for a moving listener', why: 'The echo would be shifted twice only for the driver, who runs into it. The person stands still.', misconceptionId: 'source-listener-swapped' },
      ],
    },
    ['jee-adv'],
  ),
  mcq(35, 'pipe-harmonics', 'practice', {
    prompt: 'In a resonance tube the speed of sound is found from two resonance lengths and not from the first one alone. What is the reason?',
    options: [
      { id: 'a', text: 'The antinode lies a little above the open end; this unknown piece drops out of the difference.' },
      { id: 'b', text: 'The frequency of the fork changes from one length to the next.' },
      { id: 'c', text: 'The first resonance is too weak to be heard well.' },
      { id: 'd', text: 'Only the second resonance is a quarter of a wavelength long.' },
    ],
    answer: 'a',
    hints: ['Where exactly is the antinode at the open end?'],
    working: [{ title: 'The small piece e', text: '$l_1 + e = \\dfrac{\\lambda}{4}$ and $l_2 + e = \\dfrac{3\\lambda}{4}$. Subtract: $l_2 - l_1 = \\dfrac{\\lambda}{2}$, without e.' }],
    explanation: 'A measured difference is often better than a single value: an error that is the same in both cancels.',
    errors: [
      { value: 'b', mistake: 'Let the tube change the fork', why: 'The fork is the source and sets the frequency. The tube only answers when its length fits.', misconceptionId: 'tube-changes-note', key: true },
      { value: 'c', mistake: 'Took the first resonance for a weak one', why: 'The first resonance is the loudest. Its length is just not exactly λ/4.', misconceptionId: 'one-length-enough' },
      { value: 'd', mistake: 'Changed over the two lengths', why: 'The first length is about λ/4, the second one about 3λ/4.', misconceptionId: 'resonance-spacing' },
    ],
  }),
  mcq(
    36,
    'pipe-harmonics',
    'board',
    {
      case: TUBE,
      prompt: 'What does the air do at the surface of the water when the column is loud?',
      options: [
        { id: 'a', text: 'It does not move up and down there: the surface is a node of the displacement.' },
        { id: 'b', text: 'It moves most there: the surface is an antinode of the displacement.' },
        { id: 'c', text: 'It does not move there, and its pressure does not change either.' },
        { id: 'd', text: 'It moves up and down with half of the largest amplitude.' },
      ],
      answer: 'a',
      hints: ['Can the air push the water surface down?'],
      working: [{ title: 'A closed end', text: 'The water is nearly at rest and acts like a rigid wall. So the air just above it cannot move along the tube: a displacement node.' }],
      explanation: 'The pressure changes most just there.',
      errors: [
        { value: 'b', mistake: 'Changed over the two ends', why: 'The antinode of the displacement is at the open end, where the air can move freely.', misconceptionId: 'node-antinode-swapped', key: true },
        { value: 'c', mistake: 'Gave displacement and pressure the same node', why: 'Where the air cannot give way it is squeezed, so its pressure changes most.', misconceptionId: 'node-antinode-swapped' },
        { value: 'd', mistake: 'Took the surface for a place between node and antinode', why: 'A closed end is always a node in a standing sound wave.', misconceptionId: 'node-antinode-swapped' },
      ],
    },
    BOARD,
  ),
  mcq(
    37,
    'pipe-harmonics',
    'board',
    {
      case: TUBE,
      prompt: 'What is the wavelength of the sound in the tube?',
      options: [
        { id: 'a', text: '69.2 cm' },
        { id: 'b', text: '34.6 cm' },
        { id: 'c', text: '65.6 cm' },
        { id: 'd', text: '138.4 cm' },
      ],
      answer: 'a',
      hints: ['By which part of a wavelength does the node move from one resonance to the next?'],
      working: [
        { title: 'Half a wavelength', text: '$l_2 - l_1 = 51.0 - 16.4 = 34.6$ cm $= \\dfrac{\\lambda}{2}$' },
        { title: 'Wavelength', text: '$\\lambda = 69.2$ cm' },
      ],
      explanation: 'With 490 Hz this gives a speed of sound of 339 m/s.',
      errors: [
        { value: 'c', mistake: 'Took the first length for exactly λ/4', why: '4 × 16.4 cm = 65.6 cm leaves out the small piece above the rim. The difference of the two lengths does not need it.', misconceptionId: 'one-length-enough', key: true },
        { value: 'b', mistake: 'Took the difference for a whole wavelength', why: 'The lengths are about λ/4 and 3λ/4, so they differ by half a wavelength.', misconceptionId: 'resonance-spacing' },
        { value: 'd', mistake: 'Took the difference for a quarter wavelength', why: 'One node has moved to the place of the next one, and nodes are λ/2 apart.', misconceptionId: 'resonance-spacing' },
      ],
    },
    BOARD,
  ),
  mcq(
    38,
    'pipe-harmonics',
    'board',
    {
      case: TUBE,
      prompt: 'The pupil takes a fork with a higher note and looks for the first resonance again. Where is it found?',
      conventions: ['The temperature stays the same.'],
      options: [
        { id: 'a', text: 'At a shorter air column, because the wavelength is shorter' },
        { id: 'b', text: 'At a longer air column, because a higher note needs more room' },
        { id: 'c', text: 'At 16.4 cm again, because the tube has its own note' },
        { id: 'd', text: 'At 51.0 cm, because the second resonance takes the place of the first' },
      ],
      answer: 'a',
      hints: ['What happens to λ = v/f?'],
      working: [{ title: 'Shorter wave', text: 'The speed of sound stays the same, so a higher f means a shorter λ. The first resonance lies near λ/4, so it comes at a shorter length.' }],
      explanation: 'By turning the experiment round, the known speed of sound gives the frequency of an unknown fork.',
      errors: [
        { value: 'c', mistake: 'Gave the tube a fixed note', why: 'The note that fits depends on the length of the air column, and the water changes this length.', misconceptionId: 'tube-changes-note', key: true },
        { value: 'b', mistake: 'Let the wavelength grow with the frequency', why: 'At a fixed speed a higher frequency means a shorter wave.', misconceptionId: 'fraction-inverted' },
        { value: 'd', mistake: 'Mixed up the first and the second resonance', why: '51.0 cm belongs to 3λ/4 of the first fork. For another fork both lengths change.', misconceptionId: 'resonance-spacing' },
      ],
    },
    BOARD,
  ),
];
