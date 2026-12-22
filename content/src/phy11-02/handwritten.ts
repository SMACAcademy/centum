import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-2 Motion in a Straight Line: qualitative MCQs and assertion–reason items on frames,
 * average and instantaneous velocity, acceleration, the two graphs, free fall and stopping; the derivations the board
 * asks (the three equations from the v–t graph and by calculus, the braking distance, the graph sketches) as long
 * answers with marks per point; the graphical derivation in order; a case study on a school van stopping (three
 * 1-mark MCQs); and the Phase B entrance kinds (integer, Statement I/II, match, one-or-more-correct). Class XI board
 * items carry cbse11. Relative velocity is entrance form and carries no cbse11. g = 9.8 m/s² unless the item says
 * otherwise. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse11'];
const BOARD_NEET: ExamTag[] = ['cbse11', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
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

const CYCLISTS: GraphFigure = {
  type: 'graph',
  xLabel: 't',
  yLabel: 'x',
  xUnit: 's',
  yUnit: 'm',
  x: [0, 8],
  y: [0, 18],
  gridStep: [1, 2],
  series: [
    { label: 'P', points: [[0, 2], [8, 18]], style: 'solid' },
    { label: 'Q', points: [[0, 10], [8, 10]], style: 'dashed' },
    { label: 'R', points: [[0, 16], [8, 0]], style: 'solid' },
  ],
  ariaSummary: 'Position against time for three cyclists on one straight road. P: a straight line rising from x = 2 m at t = 0 to x = 18 m at t = 8 s. Q: a horizontal line at x = 10 m. R: a straight line falling from x = 16 m at t = 0 to x = 0 at t = 8 s.',
};

const LIFT: GraphFigure = {
  type: 'graph',
  xLabel: 't',
  yLabel: 'v',
  xUnit: 's',
  yUnit: 'm/s',
  x: [0, 13],
  y: [0, 10],
  gridStep: [1, 2],
  series: [{ label: 'Goods lift', points: [[0, 0], [4, 8], [8, 8], [12, 0]], style: 'solid' }],
  ariaSummary: 'Velocity against time for a goods lift moving upwards: a straight rise from 0 to 8 m/s over the first 4 s, level at 8 m/s until t = 8 s, then a straight fall to 0 at t = 12 s.',
};

const SCHOOL_VAN: CaseStudy = {
  id: 'cs-school-van',
  title: 'The school van',
  text: 'Farhan drives a school van along a straight, level road at 72 km/h (20 m/s). On seeing children at a crossing ahead, Farhan takes 0.5 s to react, and the brakes then slow the van at a steady 5 m/s². Near schools the speed limit is 36 km/h (10 m/s).',
};

export const handwritten: Question[] = [
  mcq(1, 'frame-position', 'foundation', {
    prompt: 'Priya sits reading in a train that is moving at 80 km/h along a straight track. Which statement is correct?',
    options: [
      { id: 'a', text: 'Priya is at rest relative to the coach and moving relative to the platform.' },
      { id: 'b', text: 'Priya is at rest, because Priya’s seat does not move.' },
      { id: 'c', text: 'Priya is moving at 80 km/h relative to the coach.' },
      { id: 'd', text: 'Priya is moving in every frame, because the Earth itself moves.' },
    ],
    answer: 'a',
    hints: ['Ask: at rest or moving relative to what?'],
    working: [{ title: 'Reason', text: 'Relative to the coach Priya’s position does not change; relative to the platform it changes at 80 km/h.' }],
    explanation: 'Rest and motion have meaning only in a chosen frame of reference.',
    errors: [
      { value: 'b', mistake: 'Treated rest as absolute', why: 'The seat is at rest only relative to the coach; the coach moves relative to the ground.', misconceptionId: 'rest-absolute', key: true },
      { value: 'c', mistake: 'Used the ground’s frame for the coach', why: 'Relative to the coach Priya does not move at all.', misconceptionId: 'rest-absolute' },
      { value: 'd', mistake: 'Looked for an absolute frame', why: 'In the frame of the coach Priya is at rest; no frame is the true one.', misconceptionId: 'rest-absolute' },
    ],
  }),
  ar(2, 'frame-position', {
    assertion: 'The same body can be at rest and in motion at the same time.',
    reason: 'Rest and motion are described relative to a frame of reference, and two frames can move relative to each other.',
    answer: 'A',
    hints: ['Think of a passenger in a moving bus.'],
    working: [{ title: 'Judge each', text: 'Both are true. A passenger is at rest in the bus’s frame and moving in the road’s frame, which is exactly what R says.' }],
    explanation: 'There is no absolute rest: always name the frame.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'A is true precisely because rest and motion depend on the frame.', misconceptionId: 'rest-absolute', key: true },
      { value: 'D', mistake: 'Thought rest is absolute', why: 'A body at rest in one frame moves in any frame that moves relative to the first.', misconceptionId: 'rest-absolute' },
    ],
  }),
  mcq(3, 'frame-position', 'foundation', {
    prompt: 'Along a straight road, with east positive, a scooter moves from x = +40 m to x = −20 m. What is its displacement?',
    options: [
      { id: 'a', text: '−60 m' },
      { id: 'b', text: '+60 m' },
      { id: 'c', text: '−20 m' },
      { id: 'd', text: '+20 m' },
    ],
    answer: 'a',
    hints: ['Displacement = final position − initial position.'],
    working: [{ title: 'Displacement', text: '$\\Delta x = x_2 - x_1 = -20 - (+40) = -60$ m: 60 m towards the west.' }],
    explanation: 'The sign of a displacement gives its direction on the line.',
    errors: [
      { value: 'b', mistake: 'Dropped the sign', why: 'The scooter ends west of where it started, so Δx is negative.', misconceptionId: 'sign-ignored', key: true },
      { value: 'c', mistake: 'Gave the final position', why: 'x = −20 m says where the scooter ends, not how far it moved from x = +40 m.', misconceptionId: 'position-is-distance' },
      { value: 'd', mistake: 'Added the two positions', why: 'Displacement is a difference: x₂ − x₁.', misconceptionId: 'sign-ignored' },
    ],
  }),
  mcq(4, 'average-velocity', 'foundation', {
    prompt: 'Which of these is uniform motion?',
    options: [
      { id: 'a', text: 'A conveyor belt that carries boxes 0.5 m in every second, and 0.05 m in every tenth of a second' },
      { id: 'b', text: 'A bus that covers 40 km in each hour of a trip, with stops at traffic signals' },
      { id: 'c', text: 'A runner who finishes each 100 m of a race in 12.5 s, slowing at the start of each stretch and catching up later' },
      { id: 'd', text: 'A stone sliding to rest across ice, covering a little less in each second' },
    ],
    answer: 'a',
    hints: ['Uniform means equal displacements in every pair of equal intervals, however short.'],
    working: [{ title: 'Reason', text: 'Only the belt covers equal displacements in every equal interval, long or short. The bus and the runner are uniform only over chosen intervals; the stone slows down.' }],
    explanation: 'Equal distances in some equal intervals are not enough: the test must hold for all intervals.',
    errors: [
      { value: 'b', mistake: 'Checked only whole hours', why: 'Within each hour the bus stops and starts, so equal short intervals give unequal displacements.', misconceptionId: 'uniform-any-intervals', key: true },
      { value: 'c', mistake: 'Checked only whole 100 m stretches', why: 'Inside each stretch the runner’s speed changes.', misconceptionId: 'uniform-any-intervals' },
      { value: 'd', mistake: 'Took a steady change for uniform motion', why: 'The stone covers less in each second, so its motion is non-uniform.', misconceptionId: 'steady-change-uniform' },
    ],
  }),
  ar(5, 'average-velocity', {
    assertion: 'The average speed of a body over an interval is never less than the size of its average velocity.',
    reason: 'For every motion along a straight line, the average speed equals the size of the average velocity.',
    answer: 'C',
    hints: ['What happens if the body turns back?'],
    working: [{ title: 'Judge each', text: 'A is true: the path length is never less than the size of the displacement. R is false: when the body turns back, the path length is larger, so the two differ (a round trip has average velocity zero).' }],
    explanation: 'They are equal only for motion in one direction without turning back.',
    errors: [
      { value: 'A', mistake: 'Accepted R', why: 'A body that turns back covers more path than its displacement, so the two averages differ.', misconceptionId: 'speed-velocity-same', key: true },
      { value: 'B', mistake: 'Took R as true', why: 'R fails for any motion that reverses direction.', misconceptionId: 'speed-velocity-same' },
    ],
  }),
  mcq(6, 'average-velocity', 'practice', {
    prompt: 'Kavya walks for 10 minutes at 4 km/h and then for 10 minutes at 6 km/h. Arjun walks 1 km at 4 km/h and then 1 km at 6 km/h. Both walk along straight roads without turning back. Who has the greater average speed?',
    options: [
      { id: 'a', text: 'Kavya: 5 km/h against 4.8 km/h' },
      { id: 'b', text: 'Neither: both average 5 km/h' },
      { id: 'c', text: 'Arjun: 5 km/h against 4.8 km/h' },
      { id: 'd', text: 'Neither: both average 4.8 km/h' },
    ],
    answer: 'a',
    hints: ['Equal times: the plain mean of the speeds. Equal distances: 2v₁v₂/(v₁ + v₂).'],
    working: [
      { title: 'Kavya (equal times)', text: 'Distances 2/3 km and 1 km in 1/3 h: 5/3 km ÷ 1/3 h = 5 km/h.' },
      { title: 'Arjun (equal distances)', text: '$\\dfrac{2\\times4\\times6}{4 + 6} = 4.8$ km/h: more time is spent at 4 km/h.' },
    ],
    explanation: 'Whoever spends more time at the lower speed has the lower average.',
    errors: [
      { value: 'b', mistake: 'Averaged the speeds for both', why: 'Arjun spends longer at 4 km/h (15 min against 10 min), so Arjun’s average is below 5 km/h.', misconceptionId: 'mean-of-speeds', key: true },
      { value: 'c', mistake: 'Swapped the two cases', why: 'The plain mean is right for equal times, which is Kavya’s walk.', misconceptionId: 'formula-misapplied' },
      { value: 'd', mistake: 'Used the equal-distance formula for both', why: 'Kavya walks for equal times, so the plain mean applies.', misconceptionId: 'formula-misapplied' },
    ],
  }),
  mcq(7, 'x-t-graphs', 'foundation', {
    prompt: 'The x–t graph shows three cyclists P, Q and R on one straight road. Which statement is correct?',
    figure: CYCLISTS,
    options: [
      { id: 'a', text: 'R moves steadily in the −x direction at 2 m/s.' },
      { id: 'b', text: 'Q moves steadily, because its line is straight.' },
      { id: 'c', text: 'R slows down, because its line falls.' },
      { id: 'd', text: 'P and R ride on crossing roads, because their lines cross.' },
    ],
    answer: 'a',
    hints: ['The slope of an x–t graph is the velocity.'],
    working: [{ title: 'Slopes', text: 'P: (18 − 2)/8 = +2 m/s. Q: slope 0, at rest at x = 10 m. R: (0 − 16)/8 = −2 m/s, a steady velocity in −x.' }],
    explanation: 'A straight line means a constant velocity; its sign is the direction on the road.',
    errors: [
      { value: 'b', mistake: 'Took a horizontal line for steady motion', why: 'A horizontal x–t line means x does not change: Q is at rest.', misconceptionId: 'flat-means-moving', key: true },
      { value: 'c', mistake: 'Read a falling line as slowing down', why: 'R’s line is straight, so its velocity is constant; the fall only means motion in −x.', misconceptionId: 'slope-ignores-sign' },
      { value: 'd', mistake: 'Read the graph as a map', why: 'All three ride on one road; the crossing marks the instant P and R pass each other.', misconceptionId: 'graph-is-path' },
    ],
  }),
  ar(8, 'x-t-graphs', {
    assertion: 'The position–time graph of a body can never be a vertical straight line.',
    reason: 'A body cannot be at more than one position at the same instant.',
    answer: 'A',
    hints: ['What would a vertical x–t line say about the time?'],
    working: [{ title: 'Judge each', text: 'Both are true. A vertical line would put the body at many positions at one instant, which R rules out.' }],
    explanation: 'A vertical x–t line would mean an infinite velocity.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'R is exactly why a vertical line is impossible.', misconceptionId: 'vertical-line-possible', key: true },
      { value: 'D', mistake: 'Thought a vertical line is just very fast motion', why: 'However fast a body is, it takes some time to move.', misconceptionId: 'vertical-line-possible' },
    ],
  }),
  mcq(9, 'x-t-graphs', 'practice', {
    prompt: 'The x–t graph of a body is a smooth curve that keeps rising and gets steeper and steeper. What does this show?',
    options: [
      { id: 'a', text: 'The body moves in +x and speeds up.' },
      { id: 'b', text: 'The body moves with a constant velocity, since the curve is smooth.' },
      { id: 'c', text: 'The body moves along a curved path.' },
      { id: 'd', text: 'The body slows down, since the graph bends.' },
    ],
    answer: 'a',
    hints: ['The slope of the tangent is the velocity: what happens to it?'],
    working: [{ title: 'Reason', text: 'The x–t graph rises (motion in +x) and its slope grows, so the velocity grows: the body accelerates in +x.' }],
    explanation: 'A straight x–t line is constant velocity; a curve that steepens is increasing velocity.',
    errors: [
      { value: 'b', mistake: 'Took a curve for constant velocity', why: 'The slope changes along a curve, so the velocity changes.', misconceptionId: 'curve-constant-velocity', key: true },
      { value: 'c', mistake: 'Read the graph as the path', why: 'The body moves along a straight line; the curve is only position against time.', misconceptionId: 'graph-is-path' },
      { value: 'd', mistake: 'Read the bend as slowing down', why: 'The slope grows, so the velocity grows.', misconceptionId: 'slope-ignores-sign' },
    ],
  }),
  mcq(10, 'instantaneous-velocity', 'foundation', {
    prompt: 'The speedometer of a bus on a straight road reads 45 km/h. This reading is the bus’s',
    options: [
      { id: 'a', text: 'instantaneous speed' },
      { id: 'b', text: 'average speed for the trip so far' },
      { id: 'c', text: 'instantaneous velocity, including its direction' },
      { id: 'd', text: 'average velocity since the start' },
    ],
    answer: 'a',
    hints: ['Does a speedometer show a direction? Does it change from moment to moment?'],
    working: [{ title: 'Reason', text: 'The reading changes moment by moment, so it is instantaneous; it shows no direction, so it is a speed.' }],
    explanation: 'Instantaneous speed is the size of the instantaneous velocity.',
    errors: [
      { value: 'b', mistake: 'Took the reading as an average', why: 'The needle changes at once when the bus speeds up or slows down.', misconceptionId: 'average-for-instant', key: true },
      { value: 'c', mistake: 'Gave the reading a direction', why: 'A speedometer reads the same whichever way the bus faces.', misconceptionId: 'speed-is-velocity' },
      { value: 'd', mistake: 'Took the reading as an average velocity', why: 'It is neither an average nor a velocity.', misconceptionId: 'average-for-instant' },
    ],
  }),
  ar(11, 'instantaneous-velocity', {
    assertion: 'A speedometer shows the instantaneous speed of a vehicle.',
    reason: 'The instantaneous velocity is the slope of the tangent to the x–t graph.',
    answer: 'B',
    hints: ['Are both true? Does R say anything about speedometers?'],
    working: [{ title: 'Judge each', text: 'Both are true, but R defines velocity from a graph; it does not explain what a speedometer measures.' }],
    explanation: 'Two true statements are not linked just because they share a topic.',
    errors: [
      { value: 'A', mistake: 'Took R as the explanation', why: 'R is a definition from the x–t graph; it says nothing about how a speedometer reads.', misconceptionId: 'speed-is-velocity', key: true },
      { value: 'C', mistake: 'Thought R is false', why: 'The slope of the tangent at an instant is exactly dx/dt, the velocity.', misconceptionId: 'average-for-instant' },
    ],
  }),
  mcq(12, 'acceleration', 'foundation', {
    prompt: 'A car moving in the −x direction is slowing down. What are the signs of its velocity v and acceleration a?',
    options: [
      { id: 'a', text: 'v negative, a positive' },
      { id: 'b', text: 'v negative, a negative' },
      { id: 'c', text: 'v positive, a negative' },
      { id: 'd', text: 'v negative, a zero' },
    ],
    answer: 'a',
    hints: ['Slowing down means v and a have opposite signs.'],
    working: [{ title: 'Reason', text: 'Moving in −x makes v negative. Slowing down needs a opposite to v, so a is positive.' }],
    explanation: 'The sign of a is a direction on the axis, not “speeding up” or “slowing down”.',
    errors: [
      { value: 'b', mistake: 'Took slowing down to mean a negative acceleration', why: 'With v negative, a negative acceleration would make the car speed up.', misconceptionId: 'negative-means-slowing', key: true },
      { value: 'c', mistake: 'Ignored the direction of motion', why: 'The car moves in −x, so its velocity is negative.', misconceptionId: 'negative-means-slowing' },
      { value: 'd', mistake: 'Thought no turn means no acceleration', why: 'The speed is changing, so the velocity is changing.', misconceptionId: 'speed-change-ignored' },
    ],
  }),
  ar(13, 'acceleration', {
    assertion: 'At the highest point of a vertical throw, the velocity of the ball is zero.',
    reason: 'The acceleration of a freely moving ball is the same at every point of its flight.',
    answer: 'B',
    hints: ['Are both true? Does R explain why v = 0 at the top?'],
    working: [{ title: 'Judge each', text: 'Both are true. v = 0 at the top because the upward velocity has just been used up; R says the acceleration stays g, which does not explain that.' }],
    explanation: 'At the top v = 0 while a = g: zero velocity does not mean zero acceleration.',
    errors: [{ value: 'C', mistake: 'Thought the acceleration vanishes at the top', why: 'g acts all the way: at the top it turns the velocity from upwards to downwards.', misconceptionId: 'zero-velocity-zero-accel', key: true }],
  }),
  mcq(14, 'acceleration', 'practice', {
    prompt: 'A body moves along a straight line with $x = 5 + 12t - 2t^2$ (x in metres, t in seconds). Where is it, and what is its acceleration, at the instant it stops for a moment?',
    options: [
      { id: 'a', text: 'x = 23 m; a = −4 m/s²' },
      { id: 'b', text: 'x = 23 m; a = 0' },
      { id: 'c', text: 'x = 5 m; a = −2 m/s²' },
      { id: 'd', text: 'x = 23 m; a = +4 m/s²' },
    ],
    answer: 'a',
    hints: ['v = dx/dt = 12 − 4t; set v = 0.', 'a = dv/dt.'],
    working: [
      { title: 'Stopping instant', text: '$v = 12 - 4t = 0$ at $t = 3$ s; $x(3) = 5 + 36 - 18 = 23$ m.' },
      { title: 'Acceleration', text: '$a = dv/dt = -4$ m/s², the same at every instant.' },
    ],
    explanation: 'The body stops and turns back at x = 23 m, but its acceleration is −4 m/s² throughout.',
    errors: [
      { value: 'b', mistake: 'Took zero velocity to mean zero acceleration', why: 'a = −4 m/s² at every instant, including when v = 0.', misconceptionId: 'zero-velocity-zero-accel', key: true },
      { value: 'c', mistake: 'Did not bring the power down when differentiating', why: 'd(2t²)/dt = 4t, not 2t: v = 12 − 4t is zero at t = 3 s, not t = 6 s, and a = −4 m/s², not −2 m/s².', misconceptionId: 'power-not-brought-down' },
      { value: 'd', mistake: 'Got the sign of a wrong', why: 'The coefficient of t² is −2, so a = 2 × (−2) = −4 m/s².', misconceptionId: 'sign-dropped' },
    ],
  }),
  mcq(15, 'v-t-graphs', 'foundation', {
    prompt: 'The v–t graph shows a goods lift moving upwards. What is its acceleration between t = 8 s and t = 12 s?',
    conventions: ['Upwards is positive.'],
    figure: LIFT,
    options: [
      { id: 'a', text: '−2 m/s²' },
      { id: 'b', text: '+2 m/s²' },
      { id: 'c', text: '16 m/s²' },
      { id: 'd', text: '−0.5 m/s²' },
    ],
    answer: 'a',
    hints: ['Acceleration = slope of the v–t graph = Δv/Δt.'],
    working: [{ title: 'Slope', text: '$a = \\dfrac{0 - 8}{12 - 8} = -2$ m/s².' }],
    explanation: 'The lift still moves up (v > 0) while it slows: the acceleration is negative even though the velocity is positive.',
    errors: [
      { value: 'b', mistake: 'Took a positive velocity to mean a positive acceleration', why: 'The velocity falls from 8 to 0 m/s, so Δv is negative.', misconceptionId: 'negative-velocity-for-negative-accel', key: true },
      { value: 'c', mistake: 'Used the area for the acceleration', why: '½ × 4 × 8 = 16 m is the distance in that time; the acceleration is the slope.', misconceptionId: 'area-for-slope' },
      { value: 'd', mistake: 'Took Δt/Δv', why: 'The slope is Δv/Δt.', misconceptionId: 'slope-inverted' },
    ],
  }),
  ar(16, 'v-t-graphs', {
    assertion: 'The area between a v–t graph and the time axis gives the displacement.',
    reason: 'The slope of a v–t graph gives the displacement covered per second.',
    answer: 'C',
    hints: ['What does the slope of a v–t graph give?'],
    working: [{ title: 'Judge each', text: 'A is true: each thin strip has area v Δt. R is false: the slope Δv/Δt is the acceleration.' }],
    explanation: 'On a v–t graph, the slope is acceleration and the area is displacement.',
    errors: [
      { value: 'A', mistake: 'Accepted R', why: 'The slope of a v–t graph is Δv/Δt, the acceleration, not a displacement.', misconceptionId: 'area-for-slope', key: true },
      { value: 'B', mistake: 'Thought R is true', why: 'Displacement per second is the velocity itself, read off the graph, not its slope.', misconceptionId: 'area-for-slope' },
    ],
  }),
  long(17, 'kinematic-equations', 'complex', {
    prompt: 'Draw the velocity–time graph of a body moving in a straight line with uniform acceleration a, starting with velocity u. Use the graph to derive (a) v = u + at, (b) x = ut + ½at² and (c) v² = u² + 2ax. (5 marks)',
    hints: ['Slope for (a); area for (b); the trapezium and t = (v − u)/a for (c).'],
    working: [{ title: 'Points', text: 'Graph; slope; area as rectangle and triangle; trapezium; eliminate t.' }],
    explanation: 'The slope of the v–t graph is the acceleration and its area is the displacement.',
    model: [
      { text: 'A labelled v–t graph: a straight line from (0, u) at A to (t, v) at B, with BD dropped to the time axis and AC parallel to it, meeting BD at C.', marks: 1 },
      { text: 'Slope = a = BC/AC = (v − u)/t, so v = u + at.', marks: 1 },
      { text: 'Area under AB = rectangle OACD (ut) + triangle ABC (½t(v − u)).', marks: 1 },
      { text: 'With v − u = at: x = ut + ½at².', marks: 0.5 },
      { text: 'The same area as a trapezium: x = ½(u + v)t.', marks: 0.5 },
      { text: 'Substituting t = (v − u)/a: x = (v² − u²)/(2a), so v² = u² + 2ax.', marks: 1 },
    ],
  }),
  long(18, 'calculus-motion', 'medium', {
    prompt: 'Using calculus, derive the three equations of motion for a body moving in a straight line with constant acceleration a, given that its velocity is u at t = 0 and its position is x = 0 then. (3 marks)',
    hints: ['Integrate a = dv/dt, then v = dx/dt, then use a = v dv/dx.'],
    working: [{ title: 'Points', text: 'Integrate dv = a dt; integrate dx = (u + at) dt; integrate v dv = a dx.' }],
    explanation: 'Each equation is one integration with the starting values as limits.',
    model: [
      { text: 'dv = a dt; ∫ from u to v of dv = ∫ from 0 to t of a dt, so v = u + at.', marks: 1 },
      { text: 'dx = (u + at) dt; ∫ from 0 to x of dx = ∫ from 0 to t of (u + at) dt, so x = ut + ½at².', marks: 1 },
      { text: 'a = dv/dt = v dv/dx, so v dv = a dx; integrating, ½(v² − u²) = ax, so v² = u² + 2ax.', marks: 1 },
    ],
  }),
  order(19, 'kinematic-equations', 3, {
    prompt: 'Put the steps that derive x = ut + ½at² from the v–t graph in order.',
    items: [
      { id: 'graph', text: 'Draw the v–t graph: a straight line from u at t = 0 to v at time t.' },
      { id: 'area', text: 'The displacement x is the area between that line and the time axis, from 0 to t.' },
      { id: 'split', text: 'Split that area into a rectangle of height u and, on top of it, a triangle of height v − u, both of width t.' },
      { id: 'sum', text: 'Add the two areas: x = ut + ½t(v − u).' },
      { id: 'result', text: 'The slope of the line is a, so v − u = at; put this into the sum: x = ut + ½at².' },
    ],
    answer: ['graph', 'area', 'split', 'sum', 'result'],
    hints: ['Each step uses the one before it: the graph, its area, the two pieces of that area, their sum, then the slope.'],
    working: [{ title: 'Order', text: 'Graph; area as displacement; split it into a rectangle and a triangle; sum of the areas; use the slope v − u = at.' }],
    explanation: 'Each step needs the one before it, so only one order works; the slope is used last, to replace v − u in the sum.',
    errors: [
      { value: 'result', mistake: 'Wrote the result before the areas', why: 'The ½at² term comes from the triangle’s area, so the areas come first.', misconceptionId: 'derivation-order' },
      { value: 'area', mistake: 'Found the area before drawing the graph', why: 'The area is read from the graph, so the graph comes first.', misconceptionId: 'derivation-order' },
    ],
  }),
  mcq(20, 'kinematic-equations', 'practice', {
    prompt: 'A car starts from rest and accelerates uniformly along a straight road. It covers 20 m in the first 2 s. How far does it go in the first 4 s?',
    options: [
      { id: 'a', text: '80 m' },
      { id: 'b', text: '40 m' },
      { id: 'c', text: '60 m' },
      { id: 'd', text: '160 m' },
    ],
    answer: 'a',
    hints: ['From rest, x = ½at², so x ∝ t².'],
    working: [{ title: 'Ratio', text: 'Doubling the time multiplies x by 2² = 4: 4 × 20 = 80 m. (a = 10 m/s².)' }],
    explanation: 'From rest under constant acceleration, distance grows as the square of the time.',
    errors: [
      { value: 'b', mistake: 'Took the distance as proportional to the time', why: 'x = ½at²: twice the time gives four times the distance.', misconceptionId: 'distance-linear-in-t', key: true },
      { value: 'c', mistake: 'Gave the distance in the second 2 s only', why: '60 m is covered between 2 s and 4 s; from the start it is 80 m.', misconceptionId: 'interval-for-total' },
      { value: 'd', mistake: 'Multiplied the final speed by the time', why: 'At 4 s the speed is 40 m/s, but the car was slower before.', misconceptionId: 'final-speed-times-time' },
    ],
  }),
  ar(21, 'kinematic-equations', {
    assertion: 'The equation v² = u² + 2ax cannot be used when the acceleration changes with time.',
    reason: 'It is derived from v = u + at and x = ut + ½at², which hold only for constant acceleration.',
    answer: 'A',
    hints: ['Where does v² = u² + 2ax come from?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: the equation is built from the other two, so it shares their condition.' }],
    explanation: 'For a changing acceleration, integrate instead.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'A is true exactly because of how the equation is derived.', misconceptionId: 'constant-a-forgotten', key: true },
      { value: 'D', mistake: 'Thought the equations hold for any motion', why: 'All three assume a constant a.', misconceptionId: 'constant-a-forgotten' },
    ],
  }),
  mcq(22, 'calculus-motion', 'practice', {
    prompt: 'A cart starts from the origin and moves along a straight track with velocity $v = 2t + 3t^2$ (v in m/s, t in s). How far does it go in the first 2 s?',
    options: [
      { id: 'a', text: '12 m' },
      { id: 'b', text: '32 m' },
      { id: 'c', text: '16 m' },
      { id: 'd', text: '14 m' },
    ],
    answer: 'a',
    hints: ['x = ∫₀² v dt.'],
    working: [{ title: 'Integrate', text: '$x = \\big[t^2 + t^3\\big]_0^2 = 4 + 8 = 12$ m.' }],
    explanation: 'Integrate a changing velocity; do not multiply by the time.',
    errors: [
      { value: 'b', mistake: 'Multiplied the final velocity by the time', why: 'v(2) = 16 m/s holds only at the end; integrate instead.', misconceptionId: 'endpoint-times-time', key: true },
      { value: 'c', mistake: 'Averaged the first and last velocities', why: '(0 + 16)/2 × 2 = 16 works only for a straight-line v–t graph.', misconceptionId: 'constant-accel-assumed' },
      { value: 'd', mistake: 'Differentiated instead of integrating', why: 'dv/dt = 2 + 6t = 14 m/s² at 2 s is the acceleration.', misconceptionId: 'derivative-for-integral' },
    ],
  }),
  statements(23, 'calculus-motion', 'medium', {
    statements: ['If $x = 4t^3$ (x in metres, t in seconds), the acceleration at t = 1 s is 24 m/s².', 'If $v = 3t^2$ (v in m/s, t in seconds), the body covers 81 m between t = 0 and t = 3 s.'],
    answer: 'C',
    conventions: [],
    hints: ['Differentiate x twice.', 'Integrate v from 0 to 3 s.'],
    working: [
      { title: 'Statement I', text: 'True: $v = 12t^2$, $a = 24t$, so $a(1) = 24$ m/s².' },
      { title: 'Statement II', text: 'False: $x = \\big[t^3\\big]_0^3 = 27$ m. 81 m is v(3) × 3, which treats the final velocity as constant.' },
    ],
    explanation: 'Differentiate to go from x to a; integrate to go from v to x.',
    errors: [
      { value: 'A', mistake: 'Multiplied the final velocity by the time', why: 'v reaches 27 m/s only at t = 3 s; the integral gives 27 m.', misconceptionId: 'endpoint-times-time' },
      { value: 'B', mistake: 'Stopped after one derivative in Statement I', why: 'dx/dt = 12t² is the velocity (12 m/s at 1 s); differentiating again gives a = 24t, so Statement I is true.', misconceptionId: 'stopped-at-velocity' },
    ],
  }),
  mcq(24, 'free-fall', 'foundation', {
    prompt: 'A cricket ball and a table-tennis ball are dropped together from the same height inside a tall chamber with the air pumped out. Which reaches the floor first?',
    options: [
      { id: 'a', text: 'Both reach it together.' },
      { id: 'b', text: 'The cricket ball, because it is heavier.' },
      { id: 'c', text: 'The table-tennis ball, because it is lighter.' },
      { id: 'd', text: 'The cricket ball, but only from a great height.' },
    ],
    answer: 'a',
    hints: ['With no air, what is the acceleration of each?'],
    working: [{ title: 'Reason', text: 'Without air resistance both fall with the same acceleration g from rest, so both take √(2h/g).' }],
    explanation: 'In air, the light ball is slowed more by air resistance; in a vacuum, mass makes no difference.',
    errors: [
      { value: 'b', mistake: 'Thought heavier bodies fall faster', why: 'g is the same for every body when air resistance is absent.', misconceptionId: 'heavier-falls-faster', key: true },
      { value: 'c', mistake: 'Thought lighter bodies fall faster', why: 'g does not depend on mass.', misconceptionId: 'heavier-falls-faster' },
      { value: 'd', mistake: 'Thought the height decides who wins', why: 'From any height, both take the same √(2h/g).', misconceptionId: 'heavier-falls-faster' },
    ],
  }),
  ar(25, 'free-fall', {
    assertion: 'A body falling freely from rest covers distances in successive seconds in the ratio 1 : 3 : 5 : 7.',
    reason: 'The distance fallen from rest is proportional to the square of the time.',
    answer: 'A',
    hints: ['Subtract successive squares: 1, 4, 9, 16 …'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: the totals go 1 : 4 : 9 : 16, so the distances in each second are the differences 1 : 3 : 5 : 7.' }],
    explanation: 'The odd-number rule follows from x = ½gt².',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'The odd numbers are the differences of the squares that R describes.', misconceptionId: 'odd-ratio-squares', key: true },
      { value: 'D', mistake: 'Took 1 : 4 : 9 for the distances in each second', why: '1 : 4 : 9 are the totals from the start; the distances in each second are 1 : 3 : 5.', misconceptionId: 'odd-ratio-squares' },
    ],
  }),
  mcq(26, 'free-fall', 'practice', {
    prompt: 'A ball is thrown straight up at speed u and caught at the same height. Taking upwards as positive and ignoring air resistance, which describes its v–t graph?',
    options: [
      { id: 'a', text: 'A straight line falling from +u, through zero at the top, to −u, with slope −g' },
      { id: 'b', text: 'A V shape: falling from u to zero, then rising back to u' },
      { id: 'c', text: 'A straight line falling from +u to zero, then flat at zero' },
      { id: 'd', text: 'A straight line rising from −u to +u, with slope +g' },
    ],
    answer: 'a',
    hints: ['The acceleration is −g all the time, so the slope never changes.'],
    working: [{ title: 'Reason', text: 'With a = −g constant, v = u − gt is one straight line. It passes zero at the top (t = u/g) and reaches −u when caught (t = 2u/g).' }],
    explanation: 'The velocity changes sign at the top; the slope (acceleration) does not.',
    errors: [
      { value: 'b', mistake: 'Drew the speed, not the velocity', why: 'On the way down the velocity is negative; only the speed rises again.', misconceptionId: 'speed-for-velocity', key: true },
      { value: 'c', mistake: 'Stopped the ball at the top', why: 'The acceleration is still g at the top, so the velocity keeps changing.', misconceptionId: 'zero-accel-at-top' },
      { value: 'd', mistake: 'Got the signs reversed', why: 'With up positive, the ball starts at +u and g points down.', misconceptionId: 'g-sign' },
    ],
  }),
  integer(27, 'free-fall', 'medium', {
    prompt: 'A stone is dropped from rest from the top of a tall tower. How far does it fall during the 4th second of its fall, in metres?',
    answer: 35,
    unit: 'm',
    conventions: ['Take g = 10 m/s² and ignore air resistance.', 'Give a whole number of metres.'],
    hints: ['Distance in the nth second = distance in n seconds − distance in (n − 1) seconds.'],
    working: [
      { title: 'Totals', text: 'After 4 s: ½(10)(16) = 80 m. After 3 s: ½(10)(9) = 45 m.' },
      { title: 'Difference', text: '80 − 45 = 35 m (or ½g(2n − 1) = 5 × 7).' },
    ],
    explanation: 'Each second of a fall from rest covers g = 10 m more than the one before: 5, 15, 25, 35 m.',
    errors: [
      { value: 80, mistake: 'Gave the fall in the first 4 seconds', why: 'The question asks only for the 4th second, from t = 3 s to t = 4 s.', misconceptionId: 'nth-second-total' },
      { value: 40, mistake: 'Gave the speed at t = 4 s', why: '40 m/s is how fast it moves then, not the distance in that second.', misconceptionId: 'velocity-for-distance' },
    ],
  }),
  mcq(28, 'stopping-distance', 'board', {
    case: SCHOOL_VAN,
    prompt: 'How far does the van travel during Farhan’s reaction time?',
    options: [
      { id: 'a', text: '10 m' },
      { id: 'b', text: '0 m' },
      { id: 'c', text: '5 m' },
      { id: 'd', text: '4 m' },
    ],
    answer: 'a',
    hints: ['Until the brakes act, the van keeps its full speed.'],
    working: [{ title: 'Reaction distance', text: '$u\\,t_r = 20\\times0.5 = 10$ m.' }],
    explanation: 'The thinking distance is covered at full speed.',
    errors: [
      { value: 'b', mistake: 'Left out the reaction distance', why: 'The van moves at 20 m/s for the whole 0.5 s before braking starts.', misconceptionId: 'reaction-ignored', key: true },
      { value: 'c', mistake: 'Let the van slow during the reaction time', why: 'Nothing slows the van until Farhan presses the brake.', misconceptionId: 'reaction-braking' },
      { value: 'd', mistake: 'Gave the braking time as a distance', why: 'u/a = 4 s is how long braking takes, not a distance.', misconceptionId: 'time-for-distance' },
    ],
  }, BOARD),
  mcq(29, 'stopping-distance', 'board', {
    case: SCHOOL_VAN,
    prompt: 'What is the van’s braking distance, once the brakes act?',
    options: [
      { id: 'a', text: '40 m' },
      { id: 'b', text: '80 m' },
      { id: 'c', text: '4 m' },
      { id: 'd', text: '518.4 m' },
    ],
    answer: 'a',
    hints: ['d = u²/(2a), with u in m/s.'],
    working: [{ title: 'Braking distance', text: '$d = \\dfrac{20^2}{2\\times5} = \\dfrac{400}{10} = 40$ m.' }],
    explanation: 'From v² = u² − 2ad with v = 0.',
    errors: [
      { value: 'b', mistake: 'Left out the 2', why: 'd = u²/(2a) = 400/10, not 400/5.', misconceptionId: 'forgot-two', key: true },
      { value: 'c', mistake: 'Gave the time to stop', why: 'u/a = 4 s is a time, not a distance.', misconceptionId: 'time-for-distance' },
      { value: 'd', mistake: 'Used the speed in km/h', why: '72²/10 mixes km/h with m/s²: convert to 20 m/s first.', misconceptionId: 'unit-slip' },
    ],
  }, BOARD),
  mcq(30, 'stopping-distance', 'board', {
    case: SCHOOL_VAN,
    prompt: 'With the same reaction time and brakes, what would the total stopping distance be at the school-zone limit of 36 km/h?',
    options: [
      { id: 'a', text: '15 m' },
      { id: 'b', text: '25 m' },
      { id: 'c', text: '10 m' },
      { id: 'd', text: '12.5 m' },
    ],
    answer: 'a',
    hints: ['Find the reaction and braking distances again at 10 m/s.'],
    working: [{ title: 'At 10 m/s', text: 'Reaction: 10 × 0.5 = 5 m. Braking: 10²/(2 × 5) = 10 m. Total: 15 m, against 50 m at 72 km/h.' }],
    explanation: 'Halving the speed halves the thinking distance and quarters the braking distance.',
    errors: [
      { value: 'b', mistake: 'Halved the whole stopping distance', why: 'The braking part goes as u², so it falls to a quarter, not a half.', misconceptionId: 'stopping-linear', key: true },
      { value: 'c', mistake: 'Left out the reaction distance', why: 'Farhan still takes 0.5 s to react: add 5 m.', misconceptionId: 'reaction-ignored' },
      { value: 'd', mistake: 'Quartered the whole stopping distance', why: 'Only the braking part goes as u²; the reaction part only halves.', misconceptionId: 'reaction-scaled-as-square' },
    ],
  }, BOARD),
  long(31, 'stopping-distance', 'medium', {
    prompt: 'A vehicle moving at speed u is brought to rest by a steady deceleration a. (a) Show that its braking distance is u²/(2a). (b) By what factor does the braking distance change when the speed is doubled? (c) Why is the total stopping distance on a road larger than this? (3 marks)',
    hints: ['Use v² = u² + 2ax with v = 0 and the acceleration −a.'],
    working: [{ title: 'Points', text: 'Derive d; factor 4; reaction time.' }],
    explanation: 'The braking distance goes as the square of the speed.',
    model: [
      { text: 'v² = u² − 2ad with v = 0 gives d = u²/(2a).', marks: 1 },
      { text: 'd ∝ u² for fixed a, so doubling u makes d four times as large.', marks: 1 },
      { text: 'Before braking starts the driver reacts, and the vehicle covers u t_r at full speed; this adds to the braking distance.', marks: 1 },
    ],
  }),
  mcq(
    32,
    'relative-velocity-1d',
    'entrance',
    {
      prompt: 'Sana walks towards the rear of a train at 1.5 m/s relative to the coach, while the train moves forward at 20 m/s along a straight track. Taking forward as positive, what is Sana’s velocity relative to the ground?',
      options: [
        { id: 'a', text: '+18.5 m/s' },
        { id: 'b', text: '+21.5 m/s' },
        { id: 'c', text: '−18.5 m/s' },
        { id: 'd', text: '−1.5 m/s' },
      ],
      answer: 'a',
      hints: ['v_ground = v_train + v_Sana relative to the train, with forward positive.'],
      working: [{ title: 'Add the velocities', text: '$v = (+20) + (-1.5) = +18.5$ m/s: still forward, a little slower than the train.' }],
      explanation: 'Velocities along a line add with their signs.',
      errors: [
        { value: 'b', mistake: 'Added the speeds', why: 'Sana walks backwards relative to the coach, so the walking velocity is −1.5 m/s.', misconceptionId: 'relative-sum', key: true },
        { value: 'c', mistake: 'Reversed the sign', why: 'The train carries Sana forward at 20 m/s; walking back only reduces that.', misconceptionId: 'relative-sign' },
        { value: 'd', mistake: 'Gave the velocity relative to the coach', why: 'Relative to the ground the train’s motion must be added.', misconceptionId: 'ground-speed-used' },
      ],
    },
    ENTRANCE,
  ),
  multi(33, 'relative-velocity-1d', 'complex', {
    prompt: 'Ball P is dropped from rest from the top of a 60 m tower. At the same instant ball Q is thrown straight up at 30 m/s from the ground directly below. Take g = 10 m/s² and ignore air resistance. Which of these are correct?',
    options: [
      { id: 'a', text: 'The acceleration of P relative to Q is zero.' },
      { id: 'b', text: 'Until they meet, the velocity of P relative to Q is 30 m/s downwards.' },
      { id: 'c', text: 'They meet 2 s after the start.' },
      { id: 'd', text: 'They meet 30 m above the ground, halfway up the tower.' },
    ],
    answer: ['a', 'b', 'c'],
    conventions: [],
    hints: ['Both balls have the same acceleration g.', 'In Q’s frame, P moves steadily towards Q.'],
    working: [
      { title: 'a and b', text: 'a_P − a_Q = (−g) − (−g) = 0; v_P − v_Q = (−gt) − (30 − gt) = −30 m/s, constant. Both true.' },
      { title: 'c and d', text: 'Gap 60 m closed at 30 m/s: they meet at t = 2 s (c true). P has fallen ½(10)(4) = 20 m, so they meet 40 m above the ground (d false).' },
    ],
    explanation: 'Relative to each other, two freely falling bodies move at a constant velocity.',
    errors: [{ value: 'd', mistake: 'Assumed they meet halfway', why: 'P starts from rest and Q at 30 m/s, so Q covers 40 m and P only 20 m.', misconceptionId: 'mid-height-meet' }],
  }),
  match(34, 'v-t-graphs', 'medium', {
    prompt: 'Match each item in List I with the quantity it gives in List II.',
    listI: [
      { id: 'A', text: 'Slope of an x–t graph' },
      { id: 'B', text: 'Slope of a v–t graph' },
      { id: 'C', text: 'Area under a v–t graph' },
      { id: 'D', text: 'Area under an a–t graph' },
    ],
    listII: [
      { id: '1', text: 'Change in velocity' },
      { id: '2', text: 'Velocity' },
      { id: '3', text: 'Displacement' },
      { id: '4', text: 'Acceleration' },
    ],
    options: [
      { id: 'a', pairs: { A: '2', B: '4', C: '3', D: '1' } },
      { id: 'b', pairs: { A: '2', B: '3', C: '4', D: '1' } },
      { id: 'c', pairs: { A: '4', B: '2', C: '3', D: '1' } },
      { id: 'd', pairs: { A: '2', B: '4', C: '1', D: '3' } },
    ],
    answer: 'a',
    conventions: [],
    hints: ['A slope divides by time; an area multiplies by time.'],
    working: [
      { title: 'Slopes', text: 'dx/dt = v: A–2. dv/dt = a: B–4.' },
      { title: 'Areas', text: '∫v dt = displacement: C–3. ∫a dt = change in velocity: D–1.' },
    ],
    explanation: 'A–2, B–4, C–3, D–1.',
    errors: [
      { value: 'b', mistake: 'Swapped the slope and the area of the v–t graph', why: 'The slope Δv/Δt is the acceleration; the area v Δt is the displacement.', misconceptionId: 'area-for-slope' },
      { value: 'c', mistake: 'Swapped the two slopes', why: 'The x–t slope is the velocity; the v–t slope is the acceleration.', misconceptionId: 'graph-pairs-swapped' },
      { value: 'd', mistake: 'Swapped the two areas', why: 'Area under v–t is a displacement (m); under a–t, a change in velocity (m/s).', misconceptionId: 'graph-pairs-swapped' },
    ],
  }),
  long(35, 'v-t-graphs', 'easy', {
    prompt: 'Sketch and describe the x–t and v–t graphs of a body (a) moving with uniform velocity, (b) starting from rest with uniform acceleration. (2 marks)',
    hints: ['Uniform velocity: constant slope of x–t. Uniform acceleration: constant slope of v–t.'],
    working: [{ title: 'Points', text: 'Uniform velocity: two graphs. Uniform acceleration: two graphs.' }],
    explanation: 'Each graph is the slope of the one before it.',
    model: [
      { text: 'Uniform velocity: x–t a straight line sloping at v; v–t a horizontal line at v.', marks: 1 },
      { text: 'Uniform acceleration from rest: x–t a parabola through the origin, curving upwards (x = ½at²); v–t a straight line through the origin with slope a.', marks: 1 },
    ],
  }),
];
