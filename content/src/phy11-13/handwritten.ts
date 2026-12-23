import type { ArQuestion, CaseStudy, ExamTag, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-13 Oscillations: qualitative MCQs and assertion–reason items; long answers with marks per point
 * on the circle behind SHM, the hanging spring, the energy in SHM and the simple pendulum (5 marks); the derivation of its
 * period in order; a case study on the weighing chair of a space station (three 1-mark MCQs); the Phase B entrance kinds (integer, Statement I/II, match,
 * one-or-more-correct); and five entrance MCQs. Springs in series carry no cbse11; damped and driven swings and bodies that turn
 * to and fro carry jee-adv only. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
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

const SPRING = 'The spring follows Hooke’s law and has no mass. There is no friction.';

const CHAIR: CaseStudy = {
  id: 'cs-weighing-chair',
  title: 'The weighing chair',
  text: 'In a space station that circles the Earth, people and things float. A balance shows nothing there. So the crew weighs itself with a chair that slides on rails and is held by springs. The springs act together like one spring of 450 N/m. The empty chair has a mass of 12.5 kg. For a measurement a crew member is strapped to the chair, which is pulled out a little and let go. A clock then measures the period of the oscillation. For Kavya it shows 2.512 s. The rails have no friction, and the mass of the springs can be left out.',
};

export const handwritten: Question[] = [
  mcq(
    1,
    'periodic-motion',
    'foundation',
    {
      prompt: 'A steel ball jumps up and down on a hard floor and always comes back to the same height. How is its motion described best?',
      conventions: ['No energy is lost, and there is no air drag.'],
      options: [
        { id: 'a', text: 'It is periodic, but not simple harmonic.' },
        { id: 'b', text: 'It is simple harmonic, because it repeats after a fixed time.' },
        { id: 'c', text: 'It is simple harmonic, because the ball goes up and down.' },
        { id: 'd', text: 'It is not periodic, because the ball turns round suddenly at the floor.' },
      ],
      answer: 'a',
      hints: ['What is the acceleration of the ball while it is in the air? Does it change with the height?'],
      working: [{ title: 'Two tests', text: 'It repeats after a fixed time, so it is periodic. In the air the acceleration is always g and not proportional to a displacement, so it is not SHM.' }],
      explanation: 'The height against time is a row of parabolas, not a sine curve.',
      errors: [
        { value: 'b', mistake: 'Took every periodic motion for SHM', why: 'SHM also needs an acceleration that is proportional to the displacement from a middle.', misconceptionId: 'periodic-is-shm', key: true },
        { value: 'c', mistake: 'Took every up-and-down motion for SHM', why: 'Here the acceleration is constant in the air. In SHM it changes with the place.', misconceptionId: 'periodic-is-shm' },
        { value: 'd', mistake: 'Took a sudden turn for the end of the period', why: 'Periodic only means that the motion repeats after a fixed time. This one does.', misconceptionId: 'periodic-is-shm' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(2, 'periodic-motion', {
    assertion: 'The function sin 2t + sin 5t is periodic.',
    reason: 'The sum of two periodic functions is always periodic.',
    answer: 'C',
    hints: ['Look for a time that holds a whole number of periods of both parts.', 'What if the two periods have no common multiple?'],
    working: [{ title: 'Judge each', text: 'A is true: the periods are π and 2π/5, and after 2π both parts have done whole numbers of oscillations, 2 and 5. R is false: sin t + sin √2 t never repeats, because no time holds a whole number of both periods.' }],
    explanation: 'The sum is periodic only if the ratio of the two periods is a ratio of whole numbers.',
    errors: [
      { value: 'A', mistake: 'Took a rule that often works for one that always works', why: 'With periods in a ratio like √2 the sum never repeats.', misconceptionId: 'sum-period', key: true },
      { value: 'D', mistake: 'Took different periods for no common period', why: 'After 2π both parts are back at their start together.', misconceptionId: 'sum-period' },
    ],
  }),
  mcq(3, 'shm-equation', 'foundation', {
    prompt: 'A block on a spring is pulled 7 cm to the left and let go at t = 0. The direction to the right is positive. Which equation describes its motion, with x in cm?',
    conventions: [SPRING],
    options: [
      { id: 'a', text: 'x = −7 cos ωt' },
      { id: 'b', text: 'x = 7 cos ωt' },
      { id: 'c', text: 'x = −7 sin ωt' },
      { id: 'd', text: 'x = 7 sin ωt' },
    ],
    answer: 'a',
    hints: ['Put t = 0 into each equation. Where must the block be?'],
    working: [{ title: 'Test the start', text: 'At t = 0 the block is at x = −7 cm and at rest. −7 cos 0 = −7, and a cosine has the slope zero there. Both sines start at x = 0.' }],
    explanation: 'The same motion is x = 7 cos(ωt + π). The amplitude itself is always positive.',
    errors: [
      { value: 'b', mistake: 'Did not look at the side of the start', why: 'This block would start 7 cm to the right.', misconceptionId: 'phase-left-out', key: true },
      { value: 'c', mistake: 'Took a sine for a start at the end', why: 'A sine starts in the middle, at full speed.', misconceptionId: 'sine-for-cosine' },
      { value: 'd', mistake: 'Took a sine and left out the side', why: 'This block would start in the middle and run to the right.', misconceptionId: 'sine-for-cosine' },
    ],
  }),
  mcq(4, 'shm-equation', 'practice', {
    prompt: 'The height of a buoy above the sea bed is h = 9 + 2 sin ωt, in metres. What does the buoy do?',
    options: [
      { id: 'a', text: 'SHM about the height 9 m, with an amplitude of 2 m' },
      { id: 'b', text: 'SHM with an amplitude of 11 m' },
      { id: 'c', text: 'SHM about the height 9 m, with an amplitude of 4 m' },
      { id: 'd', text: 'An oscillation that is not simple harmonic, because of the 9' },
    ],
    answer: 'a',
    hints: ['Between which two heights does the buoy move?', 'Count the displacement from the middle: h − 9.'],
    working: [{ title: 'New zero', text: 'With x = h − 9 the equation is x = 2 sin ωt. This is SHM. The heights run from 7 m to 11 m, 2 m to each side of the middle.' }],
    explanation: 'A constant term only shifts the middle of the motion.',
    errors: [
      { value: 'b', mistake: 'Added the constant to the amplitude', why: '11 m is the greatest height. The amplitude is counted from the middle, 9 m.', misconceptionId: 'amplitude-misread', key: true },
      { value: 'c', mistake: 'Gave the whole width of the swing', why: 'From 7 m to 11 m are two amplitudes.', misconceptionId: 'amplitude-misread' },
      { value: 'd', mistake: 'Let a constant spoil the SHM', why: 'Counted from its middle, the motion is a pure sine.', misconceptionId: 'amplitude-misread' },
    ],
  }),
  mcq(5, 'phase', 'practice', {
    prompt: 'Two bodies swing along the same line about the same middle, with equal amplitudes A and equal periods. They pass each other at x = 0.707 A, moving in opposite directions. What is the phase difference between them?',
    conventions: ['cos(π/4) = 0.707.'],
    options: [
      { id: 'a', text: 'π/2' },
      { id: 'b', text: 'π/4' },
      { id: 'c', text: 'π' },
      { id: 'd', text: '3π/4' },
    ],
    answer: 'a',
    hints: ['Which two points of the circle lie above and below this place?'],
    working: [{ title: 'Two points on the circle', text: 'cos θ = 0.707 holds for θ = +π/4 (moving left) and θ = −π/4 (moving right). The two angles differ by π/4 + π/4 = π/2.' }],
    explanation: 'Bodies in opposite phase would always meet in the middle.',
    errors: [
      { value: 'b', mistake: 'Gave the phase of one body', why: 'This is the angle of one body from the right end. The other one is as far on the other side.', misconceptionId: 'direction-ignored', key: true },
      { value: 'c', mistake: 'Took opposite directions for opposite phase', why: 'In opposite phase the bodies would also be on opposite sides of the middle.', misconceptionId: 'direction-ignored' },
      { value: 'd', mistake: 'Put one of the bodies on the other side', why: 'cos(3π/4) is negative. This angle belongs to a place left of the middle.', misconceptionId: 'side-mixed' },
    ],
  }),
  mcq(6, 'shm-circle', 'foundation', {
    prompt: 'A point goes round a circle once in 5 s. Then the radius of the circle is made twice as large, and one turn still takes 5 s. What happens to the SHM of its shadow on a diameter?',
    options: [
      { id: 'a', text: 'The amplitude and the greatest speed are doubled; the period stays.' },
      { id: 'b', text: 'The amplitude is doubled; the greatest speed and the period stay.' },
      { id: 'c', text: 'The amplitude and the period are doubled.' },
      { id: 'd', text: 'Only the greatest speed is doubled.' },
    ],
    answer: 'a',
    hints: ['Which quantity of the circle is the amplitude of the shadow?', 'How fast is the point now?'],
    working: [{ title: 'Read off the circle', text: 'The amplitude is the radius. The period is the time of one turn. The greatest speed is that of the point, 2π × radius ÷ period, so it is doubled too.' }],
    explanation: 'In general ω is fixed by the time of a turn, and the greatest speed is ωA.',
    errors: [
      { value: 'b', mistake: 'Kept the speed of the point', why: 'The point runs round twice the circle in the same time.', misconceptionId: 'equal-times', key: true },
      { value: 'c', mistake: 'Let the larger circle take more time', why: 'One turn still takes 5 s, as the question says.', misconceptionId: 'equal-times' },
      { value: 'd', mistake: 'Forgot that the radius is the amplitude', why: 'The shadow reaches as far as the circle does.', misconceptionId: 'point-is-shm' },
    ],
  }),
  ar(7, 'shm-circle', {
    assertion: 'The projection of uniform circular motion on a diameter is simple harmonic motion.',
    reason: 'In uniform circular motion the acceleration has always the same size.',
    answer: 'B',
    hints: ['Is the reason true? Then ask whether it shows why the projection is SHM.'],
    working: [{ title: 'Judge each', text: 'A is true: x = A cos(ωt + φ). R is true as well: the size is ω²A. But R does not explain A. The projection is SHM because the part of the acceleration along the diameter is −ω²x, and this changes all the time.' }],
    explanation: 'What stays the same for the point does not stay the same for its shadow.',
    errors: [
      { value: 'A', mistake: 'Took two true statements for cause and effect', why: 'An acceleration of constant size would not give SHM. It is its part along the diameter that is proportional to x.', misconceptionId: 'point-is-shm', key: true },
      { value: 'C', mistake: 'Thought that the acceleration of the point changes in size', why: 'Only its direction changes. The size is ω²A throughout.', misconceptionId: 'point-is-shm' },
    ],
  }),
  long(8, 'shm-circle', 'medium', {
    prompt: 'A point moves anticlockwise round a circle of radius A at the steady angular speed ω. Show that its projection on a diameter does simple harmonic motion, and find the velocity and the acceleration of the projection. (3 marks)',
    hints: ['Mark the angle ωt + φ in your drawing.', 'The velocity of the point is ωA, along the tangent. Its acceleration is ω²A, to the centre.'],
    working: [{ title: 'Points', text: 'Drawing and displacement; velocity; acceleration and conclusion.' }],
    explanation: 'You may also find v and a as slopes of x and v.',
    model: [
      { text: 'Drawing: circle of radius A, the point P at the angle ωt + φ from the x-axis, and its foot on the x-axis. The displacement of the foot is x = A cos(ωt + φ).', marks: 1 },
      { text: 'The velocity of P is ωA along the tangent. Its part along the x-axis is v = −ωA sin(ωt + φ).', marks: 1 },
      { text: 'The acceleration of P is ω²A towards the centre. Its part along the x-axis is a = −ω²A cos(ωt + φ) = −ω²x. It is proportional to the displacement and opposite to it, so the projection does SHM.', marks: 1 },
    ],
  }),
  mcq(9, 'shm-velocity-acceleration', 'foundation', {
    prompt: 'The acceleration of a body in SHM is plotted against its displacement. What does the graph look like?',
    options: [
      { id: 'a', text: 'A straight line through zero that falls from left to right' },
      { id: 'b', text: 'A straight line through zero that rises from left to right' },
      { id: 'c', text: 'A cosine curve' },
      { id: 'd', text: 'A horizontal straight line' },
    ],
    answer: 'a',
    hints: ['How is a linked with x? Time does not appear in this graph.'],
    working: [{ title: 'Law', text: 'a = −ω²x is a straight line with the slope −ω². It ends at x = −A and x = +A.' }],
    explanation: 'The slope gives ω, and with it the period.',
    errors: [
      { value: 'b', mistake: 'Lost the minus sign', why: 'To the right of the middle the acceleration points to the left.', misconceptionId: 'shape-mixed', key: true },
      { value: 'c', mistake: 'Drew the graph against time', why: 'Against time a is a cosine. Here the displacement stands on the axis.', misconceptionId: 'shape-mixed' },
      { value: 'd', mistake: 'Took the acceleration for constant', why: 'It is zero in the middle and greatest at the ends.', misconceptionId: 'constant-acceleration' },
    ],
  }),
  mcq(10, 'shm-velocity-acceleration', 'practice', {
    prompt: 'A body does SHM with the amplitude A. How far from the middle is it when its speed is half of its greatest speed?',
    conventions: ['Take √3 = 1.73.'],
    options: [
      { id: 'a', text: '0.866 A' },
      { id: 'b', text: '0.5 A' },
      { id: 'c', text: '0.707 A' },
      { id: 'd', text: '0.75 A' },
    ],
    answer: 'a',
    hints: ['v = ω√(A² − x²), and the greatest speed is ωA.'],
    working: [
      { title: 'Set up', text: '$\\omega\\sqrt{A^2 - x^2} = \\tfrac{1}{2}\\omega A$, so $A^2 - x^2 = \\tfrac{1}{4}A^2$' },
      { title: 'Solve', text: '$x = \\dfrac{\\sqrt3}{2}\\,A = 0.866\\,A$' },
    ],
    explanation: 'The body is quite fast over most of its way. It becomes slow only close to the ends.',
    errors: [
      { value: 'b', mistake: 'Let the speed fall evenly with the distance', why: 'v and x are linked by their squares. Halfway out the speed is still 0.866 of its greatest value.', misconceptionId: 'squares-forgotten', key: true },
      { value: 'c', mistake: 'Found the place where kinetic and potential energy are equal', why: 'There v² is half of its greatest value, not v.', misconceptionId: 'squares-forgotten' },
      { value: 'd', mistake: 'Forgot the root at the end', why: 'x² is 0.75 A², so x is the root of it.', misconceptionId: 'squares-forgotten' },
    ],
  }),
  ar(11, 'shm-velocity-acceleration', {
    assertion: 'At the end of its swing a body in SHM is at rest for a moment, but it is not in equilibrium.',
    reason: 'At the end of the swing the restoring force has its greatest size.',
    answer: 'A',
    hints: ['When is a body in equilibrium: when its velocity is zero or when the net force on it is zero?'],
    working: [{ title: 'Judge each', text: 'A is true: v = 0, but the net force is not zero. R is true: F = −kx, and x is greatest there. A net force that is not zero is just the reason why there is no equilibrium.' }],
    explanation: 'Equilibrium is in the middle, where the body runs fastest.',
    errors: [
      { value: 'D', mistake: 'Took “at rest” for “in equilibrium”', why: 'For equilibrium the net force must be zero. Here it is greatest, and the body turns back at once.', misconceptionId: 'stops-so-no-acceleration', key: true },
      { value: 'B', mistake: 'Did not connect force and equilibrium', why: 'Equilibrium means no net force. So the force named in R is the very reason for A.', misconceptionId: 'stops-so-no-acceleration' },
    ],
  }),
  mcq(12, 'shm-force-law', 'practice', {
    prompt: 'A wooden cylinder floats upright in a lake. It is pushed down a little and let go, and it bobs up and down in SHM. What is the constant k in its force law F = −ky?',
    conventions: ['A is the cross-section of the cylinder, L its length, and ρ the density of the water. y is counted from the floating position. The drag of the water is left out.'],
    options: [
      { id: 'a', text: 'ρAg' },
      { id: 'b', text: 'ρALg' },
      { id: 'c', text: 'ρAgy' },
      { id: 'd', text: 'ρg/A' },
    ],
    answer: 'a',
    hints: ['How much more water is pushed aside when the cylinder is y deeper?', 'k is a force for each metre.'],
    working: [{ title: 'Extra push', text: 'While floating, weight and buoyancy balance. When the cylinder is y deeper, it pushes aside the extra volume Ay of water. The net force is the weight of this water, ρAyg, upwards. So F = −(ρAg)y.' }],
    explanation: 'The water plays the part of a spring. The period is 2π√(m/(ρAg)), with m for the mass of the cylinder.',
    errors: [
      { value: 'b', mistake: 'Took the whole cylinder for the extra depth', why: 'Only the additional depth y makes the net force. The rest of the buoyancy balances the weight.', misconceptionId: 'any-restoring-force', key: true },
      { value: 'c', mistake: 'Gave the force for k', why: 'ρAgy is the force itself. k is what stands in front of y.', misconceptionId: 'any-restoring-force' },
      { value: 'd', mistake: 'Put the cross-section below the line', why: 'A wider cylinder pushes more water aside, so the force is larger.', misconceptionId: 'ratio-inverted' },
    ],
  }),
  ar(13, 'shm-force-law', {
    assertion: 'Every body that is always pulled towards one fixed place does simple harmonic motion.',
    reason: 'In simple harmonic motion the size of the force on the body stays the same.',
    answer: 'D',
    hints: ['F = −kx says two things. Which are they?'],
    working: [{ title: 'Judge each', text: 'A is false: the force must also be proportional to the displacement. A ball that rolls to and fro in a V-shaped groove is always pulled to the middle and does no SHM. R is false: the size of the force is k|x|, zero in the middle and greatest at the ends.' }],
    explanation: 'Direction and proportion belong together.',
    errors: [
      { value: 'C', mistake: 'Looked at the direction of the force only', why: 'SHM needs a force that grows in proportion to the displacement.', misconceptionId: 'any-restoring-force', key: true },
      { value: 'A', mistake: 'Took the force for constant', why: 'With F = −kx the force changes at every place.', misconceptionId: 'any-restoring-force' },
    ],
  }),
  mcq(14, 'spring-oscillator', 'practice', {
    prompt: 'Two equal slabs, one on top of the other, swing together on a spring along a smooth table. At the moment when they are at one end of the swing, the upper slab is lifted off. What happens to the swing of the lower one?',
    conventions: [SPRING, 'Take √2 = 1.41.'],
    options: [
      { id: 'a', text: 'The amplitude stays, and the period becomes 0.707 times as long.' },
      { id: 'b', text: 'The amplitude and the period stay.' },
      { id: 'c', text: 'The amplitude stays, and the period becomes 0.5 times as long.' },
      { id: 'd', text: 'The amplitude becomes 1.41 times as large, and the period stays.' },
    ],
    answer: 'a',
    hints: ['At the end the slabs are at rest. Does the lifting change the stretch of the spring?', 'What stands under the root in the formula of the period?'],
    working: [
      { title: 'Amplitude', text: 'At this moment the speed is zero and the spring is stretched by A. Both are the same just after the lifting, so A stays.' },
      { title: 'Period', text: 'The mass is halved, so T becomes √½ = 0.707 times as long.' },
    ],
    explanation: 'The energy ½kA² stays too, so the lighter slab runs faster through the middle.',
    errors: [
      { value: 'b', mistake: 'Left out the change of the mass', why: 'Half of the mass is gone, and the same spring moves the rest more quickly.', misconceptionId: 'ratio-inverted', key: true },
      { value: 'c', mistake: 'Forgot the square root', why: 'T goes with the root of the mass.', misconceptionId: 'root-forgotten' },
      { value: 'd', mistake: 'Let the lighter slab swing farther', why: 'The lower slab starts from rest at the distance A, so it never goes farther than A.', misconceptionId: 'amplitude-changes-period' },
    ],
  }),
  long(15, 'spring-oscillator', 'medium', {
    prompt: 'A body of mass m hangs at rest on a light spring of force constant k. It is pulled down a little and let go. Show that it does simple harmonic motion about its rest position, and find the period. (3 marks)',
    hints: ['Write the condition for rest first.', 'Then write the net force when the body is y below the rest position.'],
    working: [{ title: 'Points', text: 'The rest position; the net force at the displacement y; the period.' }],
    explanation: 'The weight only shifts the middle of the swing.',
    model: [
      { text: 'At rest the spring is stretched by s, and its pull balances the weight: ks = mg.', marks: 1 },
      { text: 'At the distance y below the rest position the net force downwards is F = mg − k(s + y) = −ky. It is proportional to y and directed back to the rest position, so the motion is SHM about this position.', marks: 1 },
      { text: 'ma = −ky gives a = −(k/m)y, so ω² = k/m and T = 2π√(m/k). It does not depend on g.', marks: 1 },
    ],
  }),
  integer(16, 'shm-velocity-acceleration', 'medium', {
    prompt: 'A coin lies on a flat plate that moves up and down in SHM with an amplitude of 2.5 cm. The angular frequency is slowly raised. At which value, in rad/s, does the coin begin to lose contact with the plate?',
    answer: 20,
    unit: 'rad/s',
    conventions: ['Take g = 10 m/s².', 'Give a whole number.'],
    hints: ['What is the greatest downward acceleration that a coin can have if it is only lying there?', 'Where does the plate have its greatest downward acceleration?'],
    working: [
      { title: 'Condition', text: 'Only gravity pulls the coin down, so it cannot follow a plate with a downward acceleration of more than g. The plate has its greatest one, $\\omega^2A$, at the highest place.' },
      { title: 'Solve', text: '$\\omega = \\sqrt{\\dfrac{g}{A}} = \\sqrt{\\dfrac{10}{0.025}} = \\sqrt{400} = 20$ rad/s' },
    ],
    explanation: 'The mass of the coin does not matter. At the lowest place the coin is pressed on the plate most strongly.',
    errors: [
      { value: 400, mistake: 'Gave ω² for ω', why: 'g/A is the square of the angular frequency. Take the root.', misconceptionId: 'omega-power', key: true },
      { value: 2, mistake: 'Left the amplitude in centimetres', why: 'g is in m/s², so the amplitude must be 0.025 m.', misconceptionId: 'units-not-matched' },
    ],
  }),
  mcq(
    17,
    'spring-combinations',
    'entrance',
    {
      prompt: 'A block is hung on two equal springs, first with one spring on the end of the other, then with both springs side by side on the block. What is the ratio of the first period to the second?',
      conventions: ['The springs follow Hooke’s law and have no mass.'],
      options: [
        { id: 'a', text: '2 : 1' },
        { id: 'b', text: '4 : 1' },
        { id: 'c', text: '1 : 2' },
        { id: 'd', text: '1.41 : 1' },
      ],
      answer: 'a',
      hints: ['Find the force constant of the pair in both cases.', 'T goes with 1/√k.'],
      working: [
        { title: 'Force constants', text: 'In series: ½k. Side by side: 2k. The ratio is 1 : 4.' },
        { title: 'Periods', text: 'T goes with 1/√k, so the periods are in the ratio √4 : 1 = 2 : 1.' },
      ],
      explanation: 'The same two springs can make a soft or a stiff pair.',
      errors: [
        { value: 'b', mistake: 'Forgot the square root', why: 'The force constants are in the ratio 1 : 4, the periods in the ratio of the roots.', misconceptionId: 'root-forgotten', key: true },
        { value: 'c', mistake: 'Took the pair in series for the stiffer one', why: 'In series the stretches add, so this pair is softer and slower.', misconceptionId: 'series-parallel-swapped' },
        { value: 'd', mistake: 'Compared one pair with a single spring', why: 'Each pair differs from a single spring by the factor 1.41. Between the two pairs the factor counts twice.', misconceptionId: 'one-spring-only' },
      ],
    },
    ENTRANCE,
  ),
  mcq(18, 'spring-combinations', 'foundation', {
    prompt: 'A block on a smooth table is held by two equal springs, both fixed to the block itself. One of the springs is taken away. What happens to the period?',
    conventions: ['The springs follow Hooke’s law and have no mass. Take √2 = 1.41.'],
    options: [
      { id: 'a', text: 'It becomes 1.41 times as long.' },
      { id: 'b', text: 'It becomes 2 times as long.' },
      { id: 'c', text: 'It stays the same.' },
      { id: 'd', text: 'It becomes 0.707 times as long.' },
    ],
    answer: 'a',
    hints: ['What is the force constant of the two springs together?'],
    working: [{ title: 'Compare', text: 'Before: 2k. After: k. T goes with 1/√k, so it grows by the factor √2 = 1.41.' }],
    explanation: 'With one spring less the block is held more softly.',
    errors: [
      { value: 'b', mistake: 'Forgot the square root', why: 'The force constant is halved, and the period goes with the root of 1/k.', misconceptionId: 'root-forgotten', key: true },
      { value: 'c', mistake: 'Took the average for the force constant of the pair', why: 'Two springs on the block have 2k together, not k.', misconceptionId: 'mean-of-springs' },
      { value: 'd', mistake: 'Let the single spring be the stiffer one', why: 'With one spring there is only half of the force, so the block swings more slowly.', misconceptionId: 'series-parallel-swapped' },
    ],
  }),
  mcq(19, 'shm-energy', 'foundation', {
    prompt: 'The amplitude of a block on a spring is made three times as large. How does its total energy change?',
    conventions: [SPRING],
    options: [
      { id: 'a', text: 'It becomes 9 times as large.' },
      { id: 'b', text: 'It becomes 3 times as large.' },
      { id: 'c', text: 'It stays the same, because the energy is conserved.' },
      { id: 'd', text: 'It becomes 1.73 times as large.' },
    ],
    answer: 'a',
    hints: ['At the end of the swing all the energy is in the spring.'],
    working: [{ title: 'Square', text: 'E = ½kA², and k is the same. 3² = 9.' }],
    explanation: 'The greatest speed is only 3 times as large. It is its square that counts in the energy.',
    errors: [
      { value: 'b', mistake: 'Did not square the amplitude', why: 'The energy of a spring goes with the square of the stretch.', misconceptionId: 'energy-linear', key: true },
      { value: 'c', mistake: 'Took “conserved” for “independent of the amplitude”', why: 'In each swing the energy stays constant in time. But somebody has to supply more energy for a wider swing.', misconceptionId: 'energy-linear' },
      { value: 'd', mistake: 'Took the root and not the square', why: 'E goes with A², not with √A.', misconceptionId: 'energy-linear' },
    ],
  }),
  ar(20, 'shm-energy', {
    assertion: 'Two blocks of different mass swing on equal springs with equal amplitudes. Both have the same total energy.',
    reason: 'Two blocks that swing on equal springs with equal amplitudes have the same greatest speed.',
    answer: 'C',
    hints: ['How much energy is in the spring at the end of the swing?', 'Which mass gets the greater speed from the same energy?'],
    working: [{ title: 'Judge each', text: 'A is true: E = ½kA², and k and A are equal. R is false: in the middle ½mv² = ½kA², so the heavier block is slower.' }],
    explanation: 'Equal energy, but not equal speed and not equal period.',
    errors: [
      { value: 'A', mistake: 'Took equal energies for equal speeds', why: 'With the same kinetic energy the heavier block has the smaller speed.', misconceptionId: 'mass-changes-energy', key: true },
      { value: 'D', mistake: 'Gave the heavier block more energy', why: 'At the end of the swing all the energy is in the spring, and there the mass plays no part.', misconceptionId: 'mass-changes-energy' },
    ],
  }),
  order(21, 'simple-pendulum', 3, {
    prompt: 'Put the steps in order that lead to the period of a simple pendulum.',
    items: [
      { id: 'force', text: 'The part of the weight along the way pulls the bob back: F = −mg sin θ.' },
      { id: 'small', text: 'For small angles sin θ is replaced by θ, in radians.' },
      { id: 'place', text: 'The angle is written as x/L, so F = −(mg/L)x.' },
      { id: 'compare', text: 'Comparing this with F = −kx gives k = mg/L.' },
      { id: 'result', text: 'This k is put into T = 2π√(m/k), the mass cancels, and T = 2π√(L/g) is left.' },
    ],
    answer: ['force', 'small', 'place', 'compare', 'result'],
    hints: ['Start with the force that pulls the bob back.', 'k can be read off only when the force is proportional to x.'],
    working: [{ title: 'Order', text: 'The restoring force; the small angle; the angle as x/L; the constant k; the period.' }],
    explanation: 'The second step is the reason why the formula holds for small swings only.',
    errors: [
      { value: 'compare', mistake: 'Read off k before the force was proportional to x', why: 'F = −mg sin θ does not have the form −kx yet.', misconceptionId: 'derivation-order' },
      { value: 'place', mistake: 'Put x/L in before the sine was replaced', why: 'It is θ, not sin θ, that equals x/L along the way.', misconceptionId: 'derivation-order' },
    ],
  }),
  integer(22, 'shm-energy', 'medium', {
    prompt: 'A block swings on a spring along a smooth table. When it is 2 cm from the middle, its kinetic energy is 24 times the energy of the spring. How large is the amplitude, in cm?',
    answer: 10,
    unit: 'cm',
    conventions: [SPRING, 'Give a whole number.'],
    hints: ['Which part of the total energy is in the spring at this place?', 'Compare ½kx² with ½kA².'],
    working: [
      { title: 'Share of the spring', text: 'The total is $24 + 1 = 25$ times the energy of the spring, so $\\dfrac{x^2}{A^2} = \\dfrac{1}{25}$' },
      { title: 'Amplitude', text: '$A = 5x = 10$ cm' },
    ],
    explanation: 'One fifth of the way out, only 4% of the energy is in the spring.',
    errors: [
      { value: 50, mistake: 'Forgot the square root', why: 'The energies are in the ratio 25 : 1, the distances in the ratio of the roots.', misconceptionId: 'root-forgotten', key: true },
      { value: 48, mistake: 'Took the ratio of the energies for the ratio of the distances', why: 'The energy of the spring goes with x², and the total holds the energy of the spring as well.', misconceptionId: 'energy-linear' },
    ],
  }),
  mcq(
    23,
    'shm-energy',
    'entrance',
    {
      prompt: 'A block on a spring swings along a smooth table with the amplitude A. Just as it runs through the middle, a lump of clay of the same mass falls on it from above and sticks to it. What is the amplitude now?',
      conventions: [SPRING, 'The clay falls straight down. Take √2 = 1.41.'],
      options: [
        { id: 'a', text: '0.707 A' },
        { id: 'b', text: 'A' },
        { id: 'c', text: '0.5 A' },
        { id: 'd', text: '1.41 A' },
      ],
      answer: 'a',
      hints: ['What is conserved along the table while the clay sticks: the momentum or the kinetic energy?', 'Then all the kinetic energy goes into the spring.'],
      working: [
        { title: 'Momentum', text: '$mv = 2mv\'$, so $v\' = \\tfrac{1}{2}v$' },
        { title: 'Energy', text: '$\\tfrac{1}{2}(2m)\\dfrac{v^2}{4}$ is half of the energy before: $\\tfrac{1}{2}kA\'^2 = \\tfrac{1}{2}\\times\\tfrac{1}{2}kA^2$, so $A\' = 0.707\\,A$' },
      ],
      explanation: 'If the clay fell on the block at the end of the swing, where the block is at rest, the amplitude would stay A.',
      errors: [
        { value: 'b', mistake: 'Let the energy be conserved in the collision', why: 'The clay sticks. This collision is inelastic, and half of the kinetic energy is lost.', misconceptionId: 'mass-changes-energy', key: true },
        { value: 'c', mistake: 'Took the amplitude as proportional to the speed only', why: 'The speed is halved, but ω is smaller too, by the factor 0.707. A = v/ω.', misconceptionId: 'energy-linear' },
        { value: 'd', mistake: 'Let the heavier body swing farther', why: 'Energy is lost here, and the spring is the same. So the swing becomes narrower.', misconceptionId: 'mass-changes-energy' },
      ],
    },
    ENTRANCE,
  ),
  mcq(24, 'simple-pendulum', 'foundation', {
    prompt: 'A pendulum clock goes slow: it loses a few minutes in a week. What can be done?',
    conventions: ['Take the pendulum for a simple pendulum with small swings.'],
    options: [
      { id: 'a', text: 'Move the bob up a little' },
      { id: 'b', text: 'Move the bob down a little' },
      { id: 'c', text: 'Put a lighter bob on the rod' },
      { id: 'd', text: 'Let the pendulum swing a little farther' },
    ],
    answer: 'a',
    hints: ['Is the period of a slow clock too long or too short?'],
    working: [{ title: 'Shorter period', text: 'The clock loses time, so each oscillation takes too long. T = 2π√(L/g) becomes smaller when L becomes smaller: the bob must go up.' }],
    explanation: 'Many clocks have a small nut under the bob for this.',
    errors: [
      { value: 'b', mistake: 'Turned the effect round', why: 'A longer pendulum swings still more slowly.', misconceptionId: 'ratio-inverted', key: true },
      { value: 'c', mistake: 'Let the mass change the period', why: 'The mass cancels in T = 2π√(L/g).', misconceptionId: 'mass-changes-period' },
      { value: 'd', mistake: 'Let a wider swing go faster', why: 'For small swings the amplitude hardly matters, and a wide swing takes longer, not less.', misconceptionId: 'amplitude-exact' },
    ],
  }),
  mcq(
    25,
    'simple-pendulum',
    'entrance',
    {
      prompt: 'A simple pendulum hangs from the roof of a racing car that speeds up on a level road at 7.5 m/s². Its period at rest was T. What is the period of small swings now?',
      conventions: ['Take g = 10 m/s², and √0.8 = 0.894.'],
      options: [
        { id: 'a', text: '0.894 T' },
        { id: 'b', text: 'T' },
        { id: 'c', text: '0.756 T' },
        { id: 'd', text: '1.12 T' },
      ],
      answer: 'a',
      hints: ['In the car the bob also feels a push backwards, 7.5 N for each kilogram.', 'The two are at right angles to each other.'],
      working: [
        { title: 'Effective g', text: '$\\sqrt{10^2 + 7.5^2} = \\sqrt{156.25} = 12.5\\ \\text{m/s}^2$' },
        { title: 'Period', text: '$T\' = T\\sqrt{\\dfrac{10}{12.5}} = \\sqrt{0.8}\\,T = 0.894\\,T$' },
      ],
      explanation: 'The pendulum swings about a slanting line, not about the vertical one. It is the same whether the car speeds up or brakes.',
      errors: [
        { value: 'b', mistake: 'Let only a vertical acceleration count', why: 'In the accelerated car the bob is pulled more strongly, along a slanting line.', misconceptionId: 'lift-sign', key: true },
        { value: 'c', mistake: 'Added the two accelerations as numbers', why: '10 + 7.5 = 17.5 holds only if both have the same direction. Here they are at right angles.', misconceptionId: 'lift-sign' },
        { value: 'd', mistake: 'Turned the ratio upside down', why: 'A stronger pull makes the swing faster, so the period becomes shorter.', misconceptionId: 'ratio-inverted' },
      ],
    },
    ENTRANCE,
  ),
  statements(26, 'simple-pendulum', 'medium', {
    statements: ['The period of a simple pendulum with small swings does not depend on the mass of its bob.', 'The period of a block on a spring does not depend on the mass of the block.'],
    answer: 'C',
    conventions: ['Spring and string have no mass.'],
    hints: ['In which of the two does the restoring force itself grow with the mass?'],
    working: [
      { title: 'Statement I', text: 'True: T = 2π√(L/g). The restoring force is proportional to m, and so is the inertia, so m cancels.' },
      { title: 'Statement II', text: 'False: T = 2π√(m/k). The force of the spring does not know the mass, so a heavier block is slower.' },
    ],
    explanation: 'For the acceleration of free fall it is just the other way round: the pendulum needs it, the block on the spring does not.',
    errors: [
      { value: 'A', mistake: 'Carried the rule of the pendulum over to the spring', why: 'In T = 2π√(m/k) the mass stands under the root.', misconceptionId: 'mass-changes-period', key: true },
      { value: 'D', mistake: 'Swapped the two rules', why: 'The mass cancels for the pendulum. For the spring it stays.', misconceptionId: 'mass-changes-period' },
    ],
  }),
  ar(27, 'simple-pendulum', {
    assertion: 'In a lift that falls freely a pendulum does not oscillate.',
    reason: 'In a lift that falls freely the bob does not seem to have any weight, so nothing pulls it back to the lowest place.',
    answer: 'A',
    hints: ['Which value stands for g inside this lift?'],
    working: [{ title: 'Judge each', text: 'Inside the lift g − a = g − g = 0. So the restoring force mg sin θ is gone: R is true. Without it there is no oscillation: A is true, and R explains it.' }],
    explanation: 'If the bob is pushed, it goes round its support at a steady speed. A block on a spring would swing in this lift as usual.',
    errors: [
      { value: 'C', mistake: 'Let the bob keep its weight in the falling lift', why: 'Bob and lift fall with the same acceleration g, so the string is slack and nothing pulls the bob back.', misconceptionId: 'lift-sign', key: true },
      { value: 'D', mistake: 'Took a fall for a motion that does not matter', why: 'Only a steady speed leaves the pendulum as it is. A fall is accelerated.', misconceptionId: 'lift-sign' },
    ],
  }),
  long(28, 'simple-pendulum', 'complex', {
    prompt: '(a) Derive the period of a simple pendulum for small swings. (b) How does the period change when the pendulum is taken to the Moon? (c) Why does the formula fail for wide swings? (5 marks)',
    hints: ['Split the weight along the string and along the way.', 'Where in the derivation is “small” used?'],
    working: [{ title: 'Points', text: 'The restoring force; small angles and k; the period; the Moon; wide swings.' }],
    explanation: 'Part (a) alone is a 3-mark question, with one mark for each of its lines.',
    model: [
      { text: '(a) Drawing with the weight mg and the tension. The part mg cos θ and the tension act along the string. Along the way acts the restoring force F = −mg sin θ.', marks: 1 },
      { text: 'For small θ in radians sin θ ≈ θ = x/L, so F = −(mg/L)x. This is F = −kx with k = mg/L, so the motion is SHM.', marks: 1 },
      { text: 'T = 2π√(m/k) = 2π√(L/g). The mass cancels.', marks: 1 },
      { text: '(b) On the Moon g is smaller. T goes with 1/√g, so the period is longer.', marks: 1 },
      { text: '(c) For wide swings sin θ is clearly smaller than θ. The restoring force is weaker than −(mg/L)x, so it is not SHM any more and the period is longer than the formula says.', marks: 1 },
    ],
  }),
  match(29, 'shm-velocity-acceleration', 'medium', {
    prompt: 'Match each graph in List I with its shape in List II.',
    listI: [
      { id: 'A', text: 'Acceleration of a body in SHM against its displacement' },
      { id: 'B', text: 'Velocity of a body in SHM against its displacement' },
      { id: 'C', text: 'Potential energy of a body in SHM against its displacement' },
      { id: 'D', text: 'Square of the period of a simple pendulum against its length' },
    ],
    listII: [
      { id: '1', text: 'Ellipse' },
      { id: '2', text: 'Straight line through zero that rises' },
      { id: '3', text: 'Straight line through zero that falls' },
      { id: '4', text: 'Parabola' },
    ],
    options: [
      { id: 'a', pairs: { A: '3', B: '1', C: '4', D: '2' } },
      { id: 'b', pairs: { A: '2', B: '1', C: '4', D: '3' } },
      { id: 'c', pairs: { A: '3', B: '4', C: '1', D: '2' } },
      { id: 'd', pairs: { A: '4', B: '1', C: '3', D: '2' } },
    ],
    answer: 'a',
    conventions: ['The swings of the pendulum are small.'],
    hints: ['Write down the equation that links the two quantities on the axes.'],
    working: [
      { title: 'Straight lines', text: 'a = −ω²x falls: A–3. T² = (4π²/g)L rises: D–2.' },
      { title: 'Curves', text: 'v²/(ωA)² + x²/A² = 1 is an ellipse: B–1. U = ½kx² is a parabola: C–4.' },
    ],
    explanation: 'A–3, B–1, C–4, D–2.',
    errors: [
      { value: 'b', mistake: 'Lost the minus sign of the acceleration', why: 'a = −ω²x falls from left to right. A longer pendulum has the longer period, so that line rises.', misconceptionId: 'shape-mixed', key: true },
      { value: 'c', mistake: 'Swapped velocity and potential energy', why: 'At each place there are two velocities, one in each direction, so that curve is closed.', misconceptionId: 'shape-mixed' },
      { value: 'd', mistake: 'Squared x in the acceleration', why: 'The acceleration is proportional to x. The potential energy is proportional to x².', misconceptionId: 'shape-mixed' },
    ],
  }),
  multi(30, 'spring-oscillator', 'complex', {
    prompt: 'A body of mass m is fixed to the lower end of a hanging spring of force constant k. It is held so that the spring is not stretched, and then let go. Which statements are right?',
    options: [
      { id: 'a', text: 'The amplitude of the oscillation is mg/k.' },
      { id: 'b', text: 'At the lowest place the acceleration of the body is g, directed upwards.' },
      { id: 'c', text: 'At the lowest place the spring pulls with the force mg.' },
      { id: 'd', text: 'The time from the highest to the lowest place is π√(m/k).' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: [SPRING],
    hints: ['Where is the middle of the oscillation, and where does the body start?', 'Use the symmetry of the two ends.'],
    working: [
      { title: 'Amplitude', text: 'The rest position is mg/k below the start, and the body starts from rest at the upper end: a is true.' },
      { title: 'Ends', text: 'At the start the acceleration is g downwards. At the other end it has the same size and points upwards: b is true. There the spring pulls with 2mg, so c is false.' },
      { title: 'Time', text: 'From end to end takes half a period, ½ × 2π√(m/k): d is true.' },
    ],
    explanation: 'The two ends of a swing always mirror each other.',
    errors: [{ value: 'c', mistake: 'Took the lowest place for the rest position', why: 'The spring pulls with mg at the rest position, in the middle. At the lowest place it is stretched twice as far.', misconceptionId: 'end-for-middle', key: true }],
  }),
  multi(31, 'damped-forced', 'complex', {
    prompt: 'A block on a spring feels a weak drag −bv and is driven by a force F₀ cos ωt. Only ω is varied, very slowly, so that the block always swings steadily. Which statements are right?',
    options: [
      { id: 'a', text: 'The block swings with the frequency of the force at every ω.' },
      { id: 'b', text: 'With a stronger drag the peak of the amplitude is lower.' },
      { id: 'c', text: 'The amplitude is greatest exactly at the natural angular frequency √(k/m).' },
      { id: 'd', text: 'When ω is very small, the amplitude is close to F₀/k.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['The amplitude is that of the displacement.'],
    hints: ['A = F₀/√(m²(ω₀² − ω²)² + b²ω²). Where is the expression under the root smallest?'],
    working: [
      { title: 'Frequency and height', text: 'In the steady state only the driven motion is left: a is true. Near the peak the drag limits the swing: b is true.' },
      { title: 'Place of the peak', text: 'The part b²ω² still falls when ω is made a little smaller than ω₀. So the root is smallest slightly below ω₀: c is false.' },
      { title: 'Slow force', text: 'For ω near 0 the root is mω₀² = k: d is true.' },
    ],
    explanation: 'The peak lies at ω² = ω₀² − b²/(2m²). For a weak drag it is hard to see the difference.',
    errors: [{ value: 'c', mistake: 'Put the peak exactly at the natural frequency', why: 'This holds only without drag, or for the speed of the block and not for its displacement.', misconceptionId: 'resonance-exact', key: true }],
  }),
  mcq(
    32,
    'damped-forced',
    'entrance',
    {
      prompt: 'The energy of a weakly damped oscillator falls to half of its value in 9 s. In what time does its amplitude fall to half of its value?',
      conventions: ['The drag is proportional to the speed.'],
      options: [
        { id: 'a', text: '18 s' },
        { id: 'b', text: '9 s' },
        { id: 'c', text: '4.5 s' },
        { id: 'd', text: '36 s' },
      ],
      answer: 'a',
      hints: ['Which part of the energy is left when the amplitude is halved?'],
      working: [{ title: 'Energy and amplitude', text: 'E goes with A². With half the amplitude a quarter of the energy is left. This is half of the half, so it takes 2 × 9 = 18 s.' }],
      explanation: 'In formulas: E falls as e^(−bt/m), A as e^(−bt/2m).',
      errors: [
        { value: 'b', mistake: 'Gave amplitude and energy the same time', why: 'After 9 s half of the energy is left, but still 0.707 of the amplitude.', misconceptionId: 'energy-as-amplitude', key: true },
        { value: 'c', mistake: 'Let the amplitude fall faster than the energy', why: 'The energy goes with the square, so it is the energy that falls faster.', misconceptionId: 'energy-as-amplitude' },
        { value: 'd', mistake: 'Squared the factor in the time', why: 'A quarter of the energy is reached after two halvings, not after four.', misconceptionId: 'linear-decay' },
      ],
    },
    ADVANCED,
  ),
  mcq(
    33,
    'angular-shm',
    'entrance',
    {
      prompt: 'A disc hangs level from a wire and turns to and fro with the period T. The wire is replaced by one of the same kind that is twice as long. What is the period now?',
      conventions: ['The torque of a wire for a given angle is proportional to 1/length. Take √2 = 1.41.'],
      options: [
        { id: 'a', text: '1.41 T' },
        { id: 'b', text: '2 T' },
        { id: 'c', text: '0.707 T' },
        { id: 'd', text: 'T' },
      ],
      answer: 'a',
      hints: ['What happens to κ?', 'T = 2π√(I/κ).'],
      working: [{ title: 'Softer wire', text: 'κ is halved, and I is the same. So T grows by the factor √2 = 1.41.' }],
      explanation: 'The length of the wire works here through κ. It is no pendulum length, and g plays no part.',
      errors: [
        { value: 'b', mistake: 'Forgot the square root', why: 'T goes with 1/√κ, not with 1/κ.', misconceptionId: 'root-forgotten', key: true },
        { value: 'c', mistake: 'Took the longer wire for the stiffer one', why: 'A longer wire is twisted less in each part, so it turns back more weakly.', misconceptionId: 'root-forgotten' },
        { value: 'd', mistake: 'Left the wire out', why: 'The disc is the same, but the torque that turns it back comes from the wire.', misconceptionId: 'twist-changes-period' },
      ],
    },
    ADVANCED,
  ),
  mcq(
    34,
    'spring-oscillator',
    'board',
    {
      case: CHAIR,
      prompt: 'With what period does the empty chair swing?',
      conventions: ['Take π = 3.14.'],
      options: [
        { id: 'a', text: '1.05 s' },
        { id: 'b', text: '37.7 s' },
        { id: 'c', text: '0.167 s' },
        { id: 'd', text: '0.174 s' },
      ],
      answer: 'a',
      hints: ['Only the mass of the chair counts here.'],
      working: [{ title: 'Period', text: '$T = 2\\pi\\sqrt{\\dfrac{m}{k}} = 6.28\\times\\sqrt{\\dfrac{12.5}{450}} = \\dfrac{6.28}{6} = 1.05$ s' }],
      explanation: 'The spring works in the space station just as on the Earth.',
      errors: [
        { value: 'b', mistake: 'Turned m/k upside down', why: 'A heavier chair is slower, so the mass stands on top.', misconceptionId: 'ratio-inverted', key: true },
        { value: 'c', mistake: 'Left out 2π', why: '√(m/k) = 0.167 s is the time in which the phase grows by one radian.', misconceptionId: 'two-pi-lost' },
        { value: 'd', mistake: 'Forgot the square root', why: '2π × m/k is not a time. m/k has to be put under the root.', misconceptionId: 'root-forgotten' },
      ],
    },
    BOARD,
  ),
  mcq(
    35,
    'spring-oscillator',
    'board',
    {
      case: CHAIR,
      prompt: 'What is Kavya’s mass?',
      conventions: ['Take π = 3.14.'],
      options: [
        { id: 'a', text: '59.5 kg' },
        { id: 'b', text: '72 kg' },
        { id: 'c', text: '167.5 kg' },
        { id: 'd', text: '17.5 kg' },
      ],
      answer: 'a',
      hints: ['Find ω from the period, then the mass that swings.', 'What swings together with Kavya?'],
      working: [
        { title: 'Angular frequency', text: '$\\omega = \\dfrac{2\\pi}{T} = \\dfrac{6.28}{2.512} = 2.5$ rad/s' },
        { title: 'Mass that swings', text: '$m = \\dfrac{k}{\\omega^2} = \\dfrac{450}{6.25} = 72$ kg' },
        { title: 'Kavya', text: '$72 - 12.5 = 59.5$ kg' },
      ],
      explanation: 'The clock measures the mass, not the weight. This is why it works in the station.',
      errors: [
        { value: 'b', mistake: 'Forgot the chair', why: '72 kg is the mass of Kavya and the chair together.', misconceptionId: 'total-for-part', key: true },
        { value: 'c', mistake: 'Did not square ω', why: 'k = mω². With 450 ÷ 2.5 = 180 kg the mass of the chair and Kavya comes out much too large.', misconceptionId: 'root-forgotten' },
        { value: 'd', mistake: 'Took the period as proportional to the mass', why: 'T is 2.4 times that of the empty chair, but the mass is 2.4² times as large.', misconceptionId: 'root-forgotten' },
      ],
    },
    BOARD,
  ),
  mcq(
    36,
    'spring-oscillator',
    'board',
    {
      case: CHAIR,
      prompt: 'A pendulum clock and a balance with two pans do not work in the station, but the chair does. Why?',
      options: [
        { id: 'a', text: 'The springs pull the chair back, while pendulum and balance need the weight of a body.' },
        { id: 'b', text: 'The springs are stronger in space, because nothing hangs on them.' },
        { id: 'c', text: 'The chair is heavy enough to feel the small rest of gravity.' },
        { id: 'd', text: 'The chair swings along rails, and gravity acts only up and down.' },
      ],
      answer: 'a',
      hints: ['Which force brings each of the three back to its middle position?'],
      working: [{ title: 'Restoring force', text: 'For the chair it is the force of the springs, −kx. For the pendulum and the balance it comes from gravity. In the station everything falls round the Earth together, so nothing presses down or hangs.' }],
      explanation: 'The mass itself is the same as on the Earth: it still has to be accelerated.',
      errors: [
        { value: 'b', mistake: 'Let the force constant depend on gravity', why: 'k belongs to the spring and is the same everywhere.', misconceptionId: 'gravity-changes-period', key: true },
        { value: 'c', mistake: 'Looked for a rest of weight', why: 'The formula 2π√(m/k) holds no g at all. No weight is needed.', misconceptionId: 'gravity-changes-period' },
        { value: 'd', mistake: 'Let the direction of the rails decide', why: 'In the station there is no up and down for the things in it. The chair would work along any line.', misconceptionId: 'gravity-changes-period' },
      ],
    },
    BOARD,
  ),
  long(37, 'shm-energy', 'medium', {
    prompt: 'A block of mass m on a light spring of force constant k does simple harmonic motion on a smooth table, with x = A cos(ωt + φ). Find its potential and its kinetic energy, and show that their sum does not change with time. (3 marks)',
    hints: ['The potential energy is the work done against the force −kx, from 0 to x.', 'Find v from x, and use mω² = k.'],
    working: [{ title: 'Points', text: 'The potential energy; the kinetic energy; the sum.' }],
    explanation: 'The energy goes to and fro between the spring and the motion; only its share changes.',
    model: [
      { text: 'The work against the force −kx from 0 to x is the area under F = kx, so U = ½kx² = ½kA² cos²(ωt + φ).', marks: 1 },
      { text: 'v = −ωA sin(ωt + φ), so K = ½mv² = ½mω²A² sin²(ωt + φ). With mω² = k this is K = ½kA² sin²(ωt + φ) = ½k(A² − x²).', marks: 1 },
      { text: 'E = U + K = ½kA²(cos² + sin²) = ½kA². There is no time in it, so the total energy is constant.', marks: 1 },
    ],
  }),
];
