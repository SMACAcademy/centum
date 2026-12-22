import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-5 Work, Energy and Power: qualitative MCQs and assertion–reason items on work, kinetic
 * and potential energy, conservative forces, the spring, energy conservation, power, collisions and the vertical
 * circle; the derivations the board asks (work as a scalar product, work as the area under F–x, the work–energy
 * theorem, conservative forces, the spring's energy, energy in free fall, the elastic collision, the vertical circle)
 * as long answers with marks per point; the work–energy theorem for a varying force in order; a case study on a
 * roller-coaster loop (three 1-mark MCQs); and the Phase B entrance kinds (integer, Statement I/II, match,
 * one-or-more-correct). Class XI board items carry cbse11. g = 9.8 m/s² unless the item says otherwise, and every item
 * that needs one names its zero of potential energy. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse11'];
const BOARD_NEET: ExamTag[] = ['cbse11', 'neet'];
const G_NOTE = 'Take g = 9.8 m/s².';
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

const RAMP_FORCE: GraphFigure = {
  type: 'graph',
  xLabel: 'x',
  yLabel: 'F',
  xUnit: 'm',
  yUnit: 'N',
  x: [0, 7],
  y: [-15, 25],
  gridStep: [1, 5],
  series: [{ label: 'Force along the motion', points: [[0, 20], [3, 20], [5, 0], [6, -10]], style: 'solid' }],
  ariaSummary: 'Force against position: the force is a steady 20 N from x = 0 to x = 3 m, then falls in a straight line to 0 at x = 5 m and on to −10 N at x = 6 m.',
};

const VALLEY: GraphFigure = {
  type: 'graph',
  xLabel: 'x',
  yLabel: 'U',
  xUnit: 'm',
  yUnit: 'J',
  x: [0, 6],
  y: [0, 12],
  gridStep: [1, 2],
  series: [{ label: 'Potential energy', points: [[0, 10], [2, 4], [4, 4], [5, 10]], style: 'solid' }],
  ariaSummary: 'Potential energy against position: U falls in a straight line from 10 J at x = 0 to 4 J at x = 2 m, stays at 4 J until x = 4 m, then rises in a straight line to 10 J at x = 5 m.',
};

const COASTER: CaseStudy = {
  id: 'cs-roller-coaster',
  title: 'The loop-the-loop ride',
  text: 'A 250 kg roller-coaster cart, with its riders, starts from rest at the top of a hill 22.5 m above the lowest point of a vertical loop of radius 6.25 m. It runs down the hill and round the inside of the loop. Treat the track as smooth, ignore air resistance and treat the cart as a particle. Take g = 9.8 m/s², and take the lowest point of the loop as the zero of gravitational potential energy.',
};

export const handwritten: Question[] = [
  mcq(1, 'work-constant', 'foundation', {
    prompt: 'A railway porter carries a heavy box on the head and walks at a steady speed along a level platform. How much work does the porter’s upward push do on the box?',
    options: [
      { id: 'a', text: 'Zero, because the upward push is at right angles to the box’s displacement.' },
      { id: 'b', text: 'A positive amount, because carrying the box is tiring.' },
      { id: 'c', text: 'The weight of the box times the distance walked.' },
      { id: 'd', text: 'A negative amount, because gravity pulls the box down.' },
    ],
    answer: 'a',
    hints: ['W = Fd cos θ. What is the angle between the push and the motion?'],
    working: [{ title: 'Angle', text: 'The push is vertical and the box moves horizontally: θ = 90°, cos θ = 0, so W = 0.' }],
    explanation: 'Feeling tired is not work in the physics sense; the porter’s muscles use energy, but none is handed to the box.',
    errors: [
      { value: 'b', mistake: 'Took effort as work', why: 'Work needs a displacement along the force; the box does not move up or down.', misconceptionId: 'effort-is-work', key: true },
      { value: 'c', mistake: 'Multiplied a force by a distance at right angles to it', why: 'The weight and the push are vertical; the walk is horizontal, so cos 90° = 0.', misconceptionId: 'perpendicular-work' },
      { value: 'd', mistake: 'Took the sign from another force', why: 'The sign of a force’s work comes from the angle between that force and the motion; gravity’s work is zero here too.', misconceptionId: 'work-sign' },
    ],
  }),
  ar(2, 'work-constant', {
    assertion: 'The pull of the string does no work on a stone whirled at a steady speed in a horizontal circle.',
    reason: 'The pull of the string is at every instant at right angles to the stone’s displacement.',
    answer: 'A',
    hints: ['Along which line does the string pull, and along which line does the stone move?'],
    working: [{ title: 'Judge each', text: 'R is true: the string pulls along the radius and the stone moves along the tangent. So cos 90° = 0 at every instant and A follows from R.' }],
    explanation: 'A force at right angles to the motion can turn a body but cannot change its speed.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'R is the very reason the work is zero: W = Fd cos 90° = 0 at each step.', misconceptionId: 'perpendicular-work', key: true },
      { value: 'C', mistake: 'Doubted that the pull stays at right angles at every instant', why: 'The string always lies along the radius and the stone always moves along the tangent, so the angle is 90° at every instant: R is true.', misconceptionId: 'perpendicular-work' },
    ],
  }),
  long(3, 'work-constant', 'easy', {
    prompt: 'Define the work done by a constant force as the scalar product of two vectors and state its SI unit. Give one example each of positive, zero and negative work. (3 marks)',
    hints: ['W = F·d = Fd cos θ; think of gravity on a falling body, a normal force on a sliding box, and friction.'],
    working: [{ title: 'Points', text: 'The definition with the unit; examples of positive and zero work; an example of negative work.' }],
    explanation: 'The sign of the work is set by cos θ.',
    model: [
      { text: 'W = F·d = Fd cos θ, where θ is the angle between the force and the displacement; work is a scalar, and its SI unit is the joule, 1 J = 1 N m.', marks: 1 },
      { text: 'Positive work (θ < 90°): gravity on a falling ball. Zero work (θ = 90°): the normal force on a box sliding along a level floor.', marks: 1 },
      { text: 'Negative work (θ > 90°): kinetic friction on a sliding box, which acts opposite to its displacement (θ = 180°).', marks: 1 },
    ],
  }),
  mcq(4, 'variable-force', 'practice', {
    prompt: 'The graph shows the force along the motion of a sledge as it moves from x = 0 to x = 6 m. How much work does this force do over the 6 m?',
    figure: RAMP_FORCE,
    options: [
      { id: 'a', text: '75 J' },
      { id: 'b', text: '85 J' },
      { id: 'c', text: '80 J' },
      { id: 'd', text: '120 J' },
    ],
    answer: 'a',
    hints: ['Rectangle from 0 to 3 m, triangle above the axis from 3 m to 5 m, triangle below the axis from 5 m to 6 m.'],
    working: [{ title: 'Areas', text: '$20\\times3 + \\tfrac{1}{2}\\times2\\times20 - \\tfrac{1}{2}\\times1\\times10 = 60 + 20 - 5 = 75$ J.' }],
    explanation: 'Area below the axis is negative work: the force there opposes the motion.',
    errors: [
      { value: 'b', mistake: 'Added the area below the axis', why: '60 + 20 + 5 = 85 J counts the backward force as helping.', misconceptionId: 'negative-area-added', key: true },
      { value: 'c', mistake: 'Left out the area below the axis', why: '60 + 20 = 80 J stops at 5 m; the last metre takes 5 J away.', misconceptionId: 'negative-area-ignored' },
      { value: 'd', mistake: 'Used the largest force over the whole distance', why: '20 × 6 = 120 J would need a steady 20 N all the way.', misconceptionId: 'peak-times-distance' },
    ],
  }),
  long(5, 'variable-force', 'medium', {
    prompt: 'Show that the work done by a force that varies with position is equal to the area under its force–displacement graph. (2 marks)',
    hints: ['Split the displacement into small steps over which the force is nearly constant.'],
    working: [{ title: 'Points', text: 'One small step as a strip; the sum becoming an integral and an area.' }],
    explanation: 'The same idea gives impulse as the area under a force–time graph.',
    model: [
      { text: 'Over a small displacement Δx the force is nearly constant at F(x), so the work is ΔW ≈ F(x)Δx, the area of a thin strip of the F–x graph.', marks: 1 },
      { text: 'Adding all the strips from x_i to x_f and letting Δx → 0 gives W = ∫F dx from x_i to x_f, which is the area under the F–x graph between the two positions.', marks: 1 },
    ],
  }),
  mcq(6, 'kinetic-energy', 'foundation', {
    prompt: 'The momentum of a body is doubled while its mass stays the same. What happens to its kinetic energy?',
    options: [
      { id: 'a', text: 'It becomes four times as large.' },
      { id: 'b', text: 'It becomes twice as large.' },
      { id: 'c', text: 'It stays the same, since the mass is unchanged.' },
      { id: 'd', text: 'It cannot be found without the mass.' },
    ],
    answer: 'a',
    hints: ['K = p²/(2m).'],
    working: [{ title: 'Ratio', text: '$K = \\dfrac{p^2}{2m}$, so doubling p with m fixed makes K four times as large.' }],
    explanation: 'Doubling the momentum of a fixed mass doubles its speed, and K grows as v².',
    errors: [
      { value: 'b', mistake: 'Took kinetic energy as proportional to momentum', why: 'K = p²/(2m) depends on the square of p.', misconceptionId: 'ke-linear', key: true },
      { value: 'c', mistake: 'Thought kinetic energy depends only on mass', why: 'K depends on the speed too, and the speed has doubled.', misconceptionId: 'ke-mass-only' },
      { value: 'd', mistake: 'Thought the mass is needed', why: 'The same mass appears before and after, so it cancels from the ratio.', misconceptionId: 'mass-needed' },
    ],
  }),
  ar(7, 'kinetic-energy', {
    assertion: 'When a light body and a heavy body have equal momenta, the light body has more kinetic energy.',
    reason: 'For a body of mass m and momentum p, the kinetic energy is p²/(2m).',
    answer: 'A',
    hints: ['With p the same, how does K depend on m?'],
    working: [{ title: 'Judge each', text: 'R is true: K = ½mv² = (mv)²/(2m). With p fixed, K is inversely proportional to m, so the lighter body has more K: A is true and follows from R.' }],
    explanation: 'Equal momenta: the light body moves faster, and speed counts twice in ½mv².',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'A follows directly from R with p held fixed.', misconceptionId: 'p-k-link', key: true },
      { value: 'D', mistake: 'Thought the heavier body has more kinetic energy', why: 'With equal momenta the lighter body moves faster; K = p²/(2m) is larger for the smaller m.', misconceptionId: 'heavier-more-ke' },
    ],
  }),
  long(8, 'work-energy-theorem', 'medium', {
    prompt: 'State the work–energy theorem and prove it for a body acted on by a constant net force. (3 marks)',
    hints: ['Start from v² − u² = 2as and the second law.'],
    working: [{ title: 'Points', text: 'The kinematic equation; multiplying by m/2 with F = ma; naming Fs as the work.' }],
    explanation: 'The theorem is the second law, integrated over a displacement.',
    model: [
      { text: 'Theorem: the net work done on a body equals the change in its kinetic energy. For a constant net force F along a displacement s, with the speed changing from u to v, the acceleration is constant, so v² − u² = 2as.', marks: 1 },
      { text: 'Multiplying by m/2 and using F = ma: ½mv² − ½mu² = mas = Fs.', marks: 1 },
      { text: 'Fs is the work done by the net force, so W_net = ½mv² − ½mu² = K_f − K_i.', marks: 1 },
    ],
  }),
  order(9, 'work-energy-theorem', 3, {
    prompt: 'Put the steps that prove the work–energy theorem for a force that varies with position in order.',
    items: [
      { id: 'ke', text: 'A body of mass m moving along the x-axis at speed v has kinetic energy K = ½mv².' },
      { id: 'rate', text: 'Differentiating with respect to time: dK/dt = mv dv/dt.' },
      { id: 'second', text: 'By the second law m dv/dt = F, so dK/dt = Fv.' },
      { id: 'dx', text: 'Since v = dx/dt, this gives dK = Fv dt = F dx.' },
      { id: 'integrate', text: 'Integrating from the start to the end: K_f − K_i = ∫F dx = W.' },
    ],
    answer: ['ke', 'rate', 'second', 'dx', 'integrate'],
    hints: ['Each step uses the one before it: the kinetic energy, its rate of change, the second law, the change of variable, then the integral.'],
    working: [{ title: 'Order', text: 'Kinetic energy; its time derivative; the second law in it; v dt = dx; integrate.' }],
    explanation: 'Each step needs the one before it, so only one order works: the second law can replace m dv/dt only once that term has appeared.',
    errors: [
      { value: 'second', mistake: 'Used the second law before differentiating', why: 'm dv/dt appears only once K = ½mv² has been differentiated.', misconceptionId: 'derivation-order' },
      { value: 'integrate', mistake: 'Integrated before changing dt to dx', why: 'The work is ∫F dx, so Fv dt must first become F dx.', misconceptionId: 'derivation-order' },
    ],
  }),
  mcq(10, 'work-energy-theorem', 'practice', {
    prompt: 'A 12 kg box is lifted 2 m straight up by a crane at a steady speed. What is the net work done on the box by all the forces acting on it?',
    conventions: [G_NOTE],
    options: [
      { id: 'a', text: '0 J' },
      { id: 'b', text: '235.2 J' },
      { id: 'c', text: '470.4 J' },
      { id: 'd', text: '−235.2 J' },
    ],
    answer: 'a',
    hints: ['Does the box’s kinetic energy change?'],
    working: [{ title: 'Work–energy', text: 'The speed is steady, so ΔK = 0 and W_net = 0: the crane does +235.2 J and gravity −235.2 J.' }],
    explanation: 'Each force does work, but the works cancel because the speed does not change.',
    errors: [
      { value: 'b', mistake: 'Gave the crane’s work as the net work', why: '12 × 9.8 × 2 = 235.2 J is the crane’s work; gravity does −235.2 J.', misconceptionId: 'net-is-applied', key: true },
      { value: 'c', mistake: 'Added the two works without their signs', why: 'Gravity acts against the motion, so its work is negative and cancels the crane’s.', misconceptionId: 'works-added-unsigned' },
      { value: 'd', mistake: 'Gave gravity’s work as the net work', why: '−235.2 J is gravity’s share alone; the crane adds +235.2 J.', misconceptionId: 'gravity-only' },
    ],
  }),
  ar(11, 'work-energy-theorem', {
    assertion: 'When a lift rises at a steady speed, the net work done on it is zero.',
    reason: 'The cable does no work on a lift that rises at a steady speed.',
    answer: 'C',
    hints: ['Does the lift’s kinetic energy change? Does the cable’s pull act along the motion?'],
    working: [{ title: 'Judge each', text: 'A is true: ΔK = 0, so W_net = 0. R is false: the cable pulls up along the motion and does positive work, which gravity’s negative work cancels.' }],
    explanation: 'Zero net work does not mean that no force does work.',
    errors: [
      { value: 'A', mistake: 'Accepted R', why: 'The cable pulls upwards while the lift moves upwards, so it does positive work.', misconceptionId: 'steady-no-work', key: true },
      { value: 'D', mistake: 'Took the cable’s work as the net work', why: 'Gravity’s work cancels the cable’s, so the net work is zero and A is true.', misconceptionId: 'net-is-applied' },
    ],
  }),
  mcq(12, 'potential-energy', 'foundation', {
    prompt: 'For which of these forces is the total work done on a body taken round a closed path, back to its starting point, NOT zero?',
    options: [
      { id: 'a', text: 'Kinetic friction from a rough floor' },
      { id: 'b', text: 'The gravitational pull of the Earth' },
      { id: 'c', text: 'The force of an ideal spring' },
      { id: 'd', text: 'None of them: every force does zero work round a closed path.' },
    ],
    answer: 'a',
    hints: ['Which of these forces always opposes the motion, whichever way the body goes?'],
    working: [{ title: 'Reason', text: 'Friction opposes the motion on every part of the path, so its work is negative everywhere and cannot cancel. Gravity and the spring are conservative: zero round any closed path.' }],
    explanation: 'Friction is non-conservative, and no potential energy can be defined for it.',
    errors: [
      { value: 'b', mistake: 'Thought gravity’s work depends on the path', why: 'Gravity’s work depends only on the change in height, which is zero round a closed path.', misconceptionId: 'path-dependent', key: true },
      { value: 'c', mistake: 'Thought the spring force is non-conservative', why: 'The spring’s work depends only on the start and end stretches, so it is zero round a closed path.', misconceptionId: 'spring-non-conservative' },
      { value: 'd', mistake: 'Thought friction’s work cancels on a round trip', why: 'Friction reverses when the motion reverses, so it does negative work on both legs.', misconceptionId: 'friction-conservative' },
    ],
  }),
  long(13, 'potential-energy', 'medium', {
    prompt: 'What is a conservative force? Show that the work done by gravity on a body moved from height h₁ to height h₂ near the Earth’s surface does not depend on the path, and give one example of a non-conservative force. (3 marks)',
    hints: ['Split any path into small steps; only the vertical part of each step matters for a vertical force.'],
    working: [{ title: 'Points', text: 'The definition; gravity’s work along any path; a non-conservative force with a reason.' }],
    explanation: 'Path independence is what lets a potential energy be defined.',
    model: [
      { text: 'A force is conservative if the work it does on a body moving between two points depends only on those points, not on the path; equivalently its work round any closed path is zero.', marks: 1 },
      { text: 'Gravity, mg, is vertical, so on each small step only the vertical part dy does work, −mg dy. Adding the steps of any path gives W = −mg(h₂ − h₁), which depends only on h₁ and h₂.', marks: 1 },
      { text: 'Kinetic friction is non-conservative: it always opposes the motion, so its work depends on the length of the path and is not zero round a closed path.', marks: 1 },
    ],
  }),
  ar(14, 'potential-energy', {
    assertion: 'When a block slides down a rough slope of height h, gravity does work mgh on it, whatever the friction.',
    reason: 'Friction turns some of the block’s mechanical energy into heat.',
    answer: 'B',
    hints: ['Does gravity’s work depend on the other forces acting? Is R true, and does it explain A?'],
    working: [{ title: 'Judge each', text: 'A is true: gravity is conservative, so its work depends only on the drop h. R is true as well, but it is about friction’s work, not gravity’s, so it does not explain A.' }],
    explanation: 'Each force’s work is found on its own; friction changes the final speed, not gravity’s work.',
    errors: [
      { value: 'A', mistake: 'Took a true statement about friction as the reason for gravity’s work', why: 'Gravity’s work is mgh because gravity is conservative; friction plays no part in it.', misconceptionId: 'path-dependent', key: true },
      { value: 'C', mistake: 'Thought friction destroys the energy', why: 'The energy friction takes is not lost; it becomes heat in the block and the slope.', misconceptionId: 'energy-destroyed' },
    ],
  }),
  mcq(15, 'potential-energy', 'practice', {
    prompt: 'The graph shows the potential energy U of a particle that moves along the x-axis. Which statement about the force on the particle is right?',
    figure: VALLEY,
    options: [
      { id: 'a', text: 'At x = 1 m it is 3 N along +x, and at x = 3 m it is zero.' },
      { id: 'b', text: 'At x = 1 m it is 3 N along −x, and at x = 3 m it is zero.' },
      { id: 'c', text: 'At x = 1 m it is 7 N along +x, and at x = 3 m it is 4 N.' },
      { id: 'd', text: 'At x = 1 m it is 3 N along +x, and at x = 3 m it is at its largest, since U is least there.' },
    ],
    answer: 'a',
    hints: ['F = −dU/dx: read the slope of the graph, then change its sign.'],
    working: [{ title: 'Slopes', text: 'From 0 to 2 m the slope is (4 − 10)/2 = −3 J/m, so F = +3 N, along +x. From 2 m to 4 m the graph is flat, so F = 0.' }],
    explanation: 'The force points downhill on a U–x graph, and is zero where the graph is flat.',
    errors: [
      { value: 'b', mistake: 'Left out the minus sign in F = −dU/dx', why: 'U falls towards +x, so the force points along +x, towards lower U.', misconceptionId: 'slope-sign', key: true },
      { value: 'c', mistake: 'Read the force from the value of U', why: 'The force is set by the slope of U, not by its value: 7 J and 4 J are energies.', misconceptionId: 'force-from-value' },
      { value: 'd', mistake: 'Thought the force is greatest where U is least', why: 'Where U is least and flat its slope is zero, so the force is zero.', misconceptionId: 'force-at-minimum' },
    ],
  }),
  mcq(16, 'spring', 'foundation', {
    prompt: 'Two light springs A and B are each stretched by the same force F. Spring B is twice as stiff as spring A. How do the energies they store compare?',
    options: [
      { id: 'a', text: 'A stores twice as much as B.' },
      { id: 'b', text: 'B stores twice as much as A.' },
      { id: 'c', text: 'They store the same energy.' },
      { id: 'd', text: 'A stores four times as much as B.' },
    ],
    answer: 'a',
    hints: ['With the same force, x = F/k. Put that into U = ½kx².'],
    working: [{ title: 'Energy', text: '$U = \\tfrac{1}{2}kx^2 = \\tfrac{1}{2}k\\left(\\dfrac{F}{k}\\right)^2 = \\dfrac{F^2}{2k}$, so the softer spring A, stretched twice as far, stores twice as much.' }],
    explanation: 'With the same stretch the stiffer spring stores more; with the same force the softer one does.',
    errors: [
      { value: 'b', mistake: 'Thought the stiffer spring always stores more', why: 'With the same force the stiffer spring stretches only half as far, and U = F²/(2k).', misconceptionId: 'stiffer-stores-more', key: true },
      { value: 'c', mistake: 'Thought the same force stores the same energy', why: 'The energy is the work done, which depends on how far each spring stretches.', misconceptionId: 'same-force-same-energy' },
      { value: 'd', mistake: 'Squared the ratio of the spring constants', why: 'U = F²/(2k): the spring constant enters only once.', misconceptionId: 'k-squared' },
    ],
  }),
  long(17, 'spring', 'medium', {
    prompt: 'Show that the potential energy stored in a spring of spring constant k, stretched by x from its natural length, is ½kx². (2 marks)',
    hints: ['Draw the graph of the applied force against the stretch.'],
    working: [{ title: 'Points', text: 'The straight-line force and the work as the area; the triangle.' }],
    explanation: 'The work done in stretching a spring slowly is stored as its potential energy.',
    model: [
      { text: 'To stretch the spring slowly the applied force must balance the spring force at each stage, F = kx, so the F–x graph is a straight line through the origin, and the work done is the area under it.', marks: 1 },
      { text: 'Up to an extension x the area is a triangle of base x and height kx: W = ½ × x × kx = ½kx², stored as the potential energy U = ½kx².', marks: 1 },
    ],
  }),
  mcq(18, 'energy-conservation', 'foundation', {
    prompt: 'Three identical stones are thrown from the top of a cliff with the same speed: one straight up, one straight down and one horizontally. Ignoring air resistance, which reaches the ground at the bottom of the cliff with the greatest speed?',
    options: [
      { id: 'a', text: 'All three land with the same speed.' },
      { id: 'b', text: 'The stone thrown straight down' },
      { id: 'c', text: 'The stone thrown straight up, since it falls from a greater height' },
      { id: 'd', text: 'The stone thrown horizontally' },
    ],
    answer: 'a',
    hints: ['Write ½mu² + mgh = ½mv². Does the direction of the throw appear?'],
    working: [{ title: 'Energy', text: 'Each stone starts with the same kinetic energy and drops the same height, so each lands with $v = \\sqrt{u^2 + 2gh}$.' }],
    explanation: 'Kinetic energy is a scalar: only the speed of the throw counts, not its direction. The stones take different times and land in different places.',
    errors: [
      { value: 'b', mistake: 'Thought the downward throw adds speed', why: 'All three start with the same kinetic energy and fall the same height overall.', misconceptionId: 'direction-matters', key: true },
      { value: 'c', mistake: 'Thought the upward throw falls farther', why: 'The extra rise is given back on the way down to the cliff top; the net drop is the same.', misconceptionId: 'direction-matters' },
      { value: 'd', mistake: 'Thought the horizontal throw keeps extra speed', why: 'Its speed at the ground is also √(u² + 2gh); the direction of the throw does not enter.', misconceptionId: 'direction-matters' },
    ],
  }),
  ar(19, 'energy-conservation', {
    assertion: 'A ball dropped onto a hard floor never bounces back to the height it was dropped from.',
    reason: 'In each impact with the floor, some of the ball’s mechanical energy is turned into heat and sound.',
    answer: 'A',
    hints: ['Where would the ball’s energy have to be for it to reach the same height?'],
    working: [{ title: 'Judge each', text: 'Both are true: real impacts are not perfectly elastic. With less kinetic energy after the bounce, the ball rises to a lower height, so R explains A.' }],
    explanation: 'Each bounce is lower than the last because energy leaves the ball at every impact.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'Less mechanical energy after the impact is exactly why the ball rises less.', misconceptionId: 'bounce-height', key: true },
      { value: 'D', mistake: 'Thought kinetic energy is kept in every bounce', why: 'Real impacts are inelastic: the floor and the ball warm slightly and there is a sound.', misconceptionId: 'ke-always-conserved' },
    ],
  }),
  long(20, 'energy-conservation', 'medium', {
    prompt: 'A body of mass m falls freely from rest from a height H. Taking the ground as the zero of gravitational potential energy and ignoring air resistance, show that its mechanical energy is the same at the top, at a height h on the way down, and just before it reaches the ground. (3 marks)',
    hints: ['Use v² = u² + 2as for the speed at each point.'],
    working: [{ title: 'Points', text: 'The energy at the top; at height h; at the ground.' }],
    explanation: 'Potential energy turns into kinetic energy; their sum does not change.',
    model: [
      { text: 'At the top: v = 0, so K = 0 and U = mgH; E = mgH.', marks: 1 },
      { text: 'At height h it has fallen H − h, so v² = 2g(H − h): K = mg(H − h), U = mgh, and E = mg(H − h) + mgh = mgH.', marks: 1 },
      { text: 'Just before the ground: v² = 2gH, so K = mgH and U = 0; E = mgH. The mechanical energy is the same at all three points.', marks: 1 },
    ],
  }),
  mcq(21, 'power', 'foundation', {
    prompt: 'An electricity meter counts energy in kilowatt hours (kWh). What is 1 kWh?',
    options: [
      { id: 'a', text: '3.6 × 10⁶ J of energy' },
      { id: 'b', text: 'A power of 1000 W' },
      { id: 'c', text: '3.6 × 10³ J of energy' },
      { id: 'd', text: '1000 J of energy' },
    ],
    answer: 'a',
    hints: ['Energy = power × time: 1000 W for 3600 s.'],
    working: [{ title: 'Convert', text: '$1\\ \\text{kWh} = 1000\\ \\text{W}\\times3600\\ \\text{s} = 3.6\\times10^6$ J.' }],
    explanation: 'The kilowatt hour is a unit of energy, despite the “watt” in its name.',
    errors: [
      { value: 'b', mistake: 'Took the kilowatt hour as a unit of power', why: 'A kilowatt is a power; a kilowatt for an hour is an energy.', misconceptionId: 'kwh-is-power', key: true },
      { value: 'c', mistake: 'Forgot the kilo', why: '1 W × 3600 s = 3600 J is a watt hour; a kilowatt hour is 1000 times that.', misconceptionId: 'kilo-dropped' },
      { value: 'd', mistake: 'Forgot the hour', why: '1000 W for 1 s is 1000 J; an hour is 3600 s.', misconceptionId: 'hour-dropped' },
    ],
  }),
  mcq(22, 'collisions-elastic', 'foundation', {
    prompt: 'A 1 kg ball moving east at 4 m/s collides head-on and elastically with an identical ball moving west at 2 m/s. What are their velocities just after the collision?',
    options: [
      { id: 'a', text: 'The first moves west at 2 m/s and the second moves east at 4 m/s.' },
      { id: 'b', text: 'Both move east at 1 m/s.' },
      { id: 'c', text: 'The first stops and the second moves east at 4 m/s.' },
      { id: 'd', text: 'The first moves west at 4 m/s and the second moves east at 2 m/s.' },
    ],
    answer: 'a',
    hints: ['In a head-on elastic collision of equal masses the velocities are exchanged, whether or not one is at rest.'],
    working: [{ title: 'Check', text: 'Momentum, east positive: before 4 − 2 = 2; after −2 + 4 = 2. Kinetic energy: before ½(16 + 4) = 10 J; after ½(4 + 16) = 10 J.' }],
    explanation: 'Equal masses in an elastic head-on collision swap velocities.',
    errors: [
      { value: 'b', mistake: 'Made the balls move off together', why: '1 m/s each keeps the momentum but loses most of the kinetic energy; an elastic collision loses none.', misconceptionId: 'stuck-together', key: true },
      { value: 'c', mistake: 'Used the result for a target at rest', why: 'v₁ = 0, v₂ = u₁ holds only when the second ball starts at rest; here it is moving.', misconceptionId: 'rest-formula' },
      { value: 'd', mistake: 'Bounced each ball back as if from a wall', why: 'That gives a momentum of −4 + 2 = −2 kg m/s, the opposite of the +2 before.', misconceptionId: 'wall-like' },
    ],
  }),
  long(23, 'collisions-elastic', 'complex', {
    prompt: 'A body of mass m₁ moving with velocity u₁ collides head-on and elastically with a body of mass m₂ at rest. Find their velocities v₁ and v₂ after the collision, and discuss the cases m₁ = m₂, m₁ ≫ m₂ and m₁ ≪ m₂. (5 marks)',
    hints: ['Write momentum and kinetic-energy conservation, then divide one by the other.'],
    working: [{ title: 'Points', text: 'Momentum; kinetic energy; u₁ + v₁ = v₂; the two results; the three cases.' }],
    explanation: 'In an elastic head-on collision the speed of separation equals the speed of approach.',
    model: [
      { text: 'Momentum: m₁u₁ = m₁v₁ + m₂v₂, so m₁(u₁ − v₁) = m₂v₂.', marks: 1 },
      { text: 'Kinetic energy: ½m₁u₁² = ½m₁v₁² + ½m₂v₂², so m₁(u₁² − v₁²) = m₂v₂².', marks: 1 },
      { text: 'Dividing the second by the first: u₁ + v₁ = v₂.', marks: 1 },
      { text: 'Solving: v₁ = (m₁ − m₂)u₁/(m₁ + m₂) and v₂ = 2m₁u₁/(m₁ + m₂).', marks: 1 },
      { text: 'm₁ = m₂: v₁ = 0, v₂ = u₁ (velocities exchanged). m₁ ≫ m₂: v₁ ≈ u₁, v₂ ≈ 2u₁. m₁ ≪ m₂: v₁ ≈ −u₁ (bounces back), v₂ ≈ 0.', marks: 1 },
    ],
  }),
  ar(24, 'collisions-inelastic', {
    assertion: 'In every collision between two bodies, with no external force acting, their total momentum is conserved.',
    reason: 'In every collision between two bodies, their total kinetic energy is conserved.',
    answer: 'C',
    hints: ['Momentum follows from the third law. Does kinetic energy always survive a collision?'],
    working: [{ title: 'Judge each', text: 'A is true: the forces of the bodies on each other are equal and opposite. R is false: in an inelastic collision some kinetic energy becomes heat, sound and deformation.' }],
    explanation: 'Momentum is always conserved in a collision; kinetic energy only in an elastic one.',
    errors: [
      { value: 'A', mistake: 'Thought kinetic energy is always conserved', why: 'Bodies that stick together lose kinetic energy; only momentum is always kept.', misconceptionId: 'ke-always-conserved', key: true },
      { value: 'D', mistake: 'Thought momentum is lost when kinetic energy is', why: 'The forces inside the system are equal and opposite, so the momentum is kept even when kinetic energy is not.', misconceptionId: 'momentum-lost' },
    ],
  }),
  mcq(25, 'collisions-2d', 'practice', {
    prompt: 'An ice puck moving at speed u strikes an identical puck at rest, off-centre. The collision is elastic, and the first puck moves off at 30° to its original direction. In which direction does the second puck move?',
    options: [
      { id: 'a', text: 'At 60° to the original direction, on the other side of it' },
      { id: 'b', text: 'At 30° to the original direction, on the other side of it' },
      { id: 'c', text: 'At 60° to the original direction, on the same side as the first puck' },
      { id: 'd', text: 'Along the original direction' },
    ],
    answer: 'a',
    hints: ['For equal masses with one at rest, momentum gives u = v₁ + v₂ as vectors and kinetic energy gives u² = v₁² + v₂².'],
    working: [{ title: 'Right angle', text: 'The two conditions together mean v₁ and v₂ are at right angles, so the second puck moves at 90° − 30° = 60° to the original direction, on the other side.' }],
    explanation: 'In an elastic glancing collision of equal masses, one at rest, the two move off at right angles.',
    errors: [
      { value: 'b', mistake: 'Gave the two pucks equal angles', why: 'Equal angles happen only when the two pucks leave with equal speeds; here the angles must add to 90°.', misconceptionId: 'equal-angles', key: true },
      { value: 'c', mistake: 'Put both pucks on the same side', why: 'The sideways momentum was zero before, so the two sideways parts must cancel: the pucks go to opposite sides.', misconceptionId: 'same-side' },
      { value: 'd', mistake: 'Thought the struck puck moves straight on', why: 'The first puck gained sideways momentum, so the second must have an equal and opposite share.', misconceptionId: 'no-deflection' },
    ],
  }),
  mcq(26, 'vertical-circle', 'foundation', {
    prompt: 'A stone tied to a string is whirled in a vertical circle. At which point is the tension in the string greatest?',
    options: [
      { id: 'a', text: 'At the lowest point' },
      { id: 'b', text: 'At the highest point' },
      { id: 'c', text: 'Level with the centre of the circle' },
      { id: 'd', text: 'It is the same all the way round.' },
    ],
    answer: 'a',
    hints: ['At the bottom T − mg = mv²/r; where is the stone fastest?'],
    working: [{ title: 'Compare', text: 'At the bottom the stone is fastest, and the tension must supply mv²/r and hold up the weight: T = mg + mv²/r, its largest value.' }],
    explanation: 'At the top the weight helps pull the stone in, and the stone is slowest, so the tension is least there.',
    errors: [
      { value: 'b', mistake: 'Took the weight as pulling outwards at the top', why: 'At the top the weight points towards the centre and helps the tension: T = mv²/r − mg, the smallest value.', misconceptionId: 'weight-direction-top', key: true },
      { value: 'c', mistake: 'Left out the weight', why: 'Level with the centre the weight is along the path, so there T = mv²/r; at the bottom the weight adds mg and the stone is faster.', misconceptionId: 'weight-dropped' },
      { value: 'd', mistake: 'Thought the speed is the same all the way round', why: 'Gravity slows the stone as it rises, so the speed and the tension change round the circle.', misconceptionId: 'constant-speed-circle' },
    ],
  }),
  ar(27, 'vertical-circle', {
    assertion: 'A stone whirled on a string in a vertical circle moves at the same speed all the way round.',
    reason: 'The tension in the string does work on the stone.',
    answer: 'D',
    hints: ['Which force has a part along the path? Which way does the tension point relative to the motion?'],
    working: [{ title: 'Judge each', text: 'A is false: gravity has a part along the path, slowing the stone as it rises. R is false: the tension is along the radius, at right angles to the motion, so it does no work.' }],
    explanation: 'Energy conservation, with the tension doing no work, gives v_bottom² = v_top² + 4gr.',
    errors: [
      { value: 'C', mistake: 'Thought the speed stays the same', why: 'Gravity does negative work as the stone rises and positive work as it falls, so the speed changes.', misconceptionId: 'constant-speed-circle', key: true },
      { value: 'A', mistake: 'Took both as true: a steady speed kept up by the work of the tension', why: 'Gravity changes the speed as the stone rises and falls, and the tension, along the radius at right angles to the motion, does no work: W = 0.', misconceptionId: 'tension-does-work' },
    ],
  }),
  long(28, 'vertical-circle', 'complex', {
    prompt: 'A bob of mass m on a light string of length r is whirled in a vertical circle. Taking the lowest point as the zero of gravitational potential energy, find the least speed at the highest point and at the lowest point for it to complete the circle, the tension at the lowest point when it has that least speed, and show that in general the tension at the lowest point exceeds that at the highest point by 6mg. (5 marks)',
    hints: ['At the top, T + mg = mv²/r with T ≥ 0. Then use energy from the bottom to the top.'],
    working: [{ title: 'Points', text: 'The top condition; the energy equation; √(5gr); T_bottom = 6mg; T_b − T_t = 6mg.' }],
    explanation: 'The string must stay taut at the top, which sets every other value.',
    model: [
      { text: 'At the top: T_t + mg = mv_t²/r. The string stays taut while T_t ≥ 0, so the least speed at the top is v_t = √(gr).', marks: 1 },
      { text: 'Energy from the bottom to the top, a rise of 2r: ½mv_b² = ½mv_t² + mg(2r).', marks: 1 },
      { text: 'So v_b² = gr + 4gr = 5gr: the least speed at the bottom is √(5gr).', marks: 1 },
      { text: 'At the bottom: T_b − mg = mv_b²/r = 5mg, so T_b = 6mg.', marks: 1 },
      { text: 'For any speed: T_b − T_t = m(v_b² − v_t²)/r + 2mg = 4mg + 2mg = 6mg.', marks: 1 },
    ],
  }),
  mcq(29, 'energy-conservation', 'board', {
    case: COASTER,
    prompt: 'With what speed does the cart pass the lowest point of the loop?',
    options: [
      { id: 'a', text: '21 m/s' },
      { id: 'b', text: '14.8 m/s' },
      { id: 'c', text: '441 m/s' },
      { id: 'd', text: '14 m/s' },
    ],
    answer: 'a',
    hints: ['mgH at the start becomes ½mv² at the lowest point.'],
    working: [{ title: 'Energy', text: '$v = \\sqrt{2gH} = \\sqrt{2\\times9.8\\times22.5} = \\sqrt{441} = 21$ m/s.' }],
    explanation: 'On a smooth track only the drop in height matters.',
    errors: [
      { value: 'b', mistake: 'Left out the ½ in the kinetic energy', why: '√(gH) = 14.8 m/s comes from mgH = mv².', misconceptionId: 'half-dropped', key: true },
      { value: 'c', mistake: 'Forgot the square root', why: '441 m²/s² is v².', misconceptionId: 'root-forgotten' },
      { value: 'd', mistake: 'Used the drop to the top of the loop', why: '14 m/s is the speed at the top of the loop, 12.5 m higher; the lowest point is the full 22.5 m down.', misconceptionId: 'wrong-height' },
    ],
  }, BOARD),
  mcq(30, 'energy-conservation', 'board', {
    case: COASTER,
    prompt: 'With what speed does the cart pass the highest point of the loop?',
    options: [
      { id: 'a', text: '14 m/s' },
      { id: 'b', text: '21 m/s' },
      { id: 'c', text: '17.8 m/s' },
      { id: 'd', text: '7.83 m/s' },
    ],
    answer: 'a',
    hints: ['The top of the loop is one diameter, 12.5 m, above the lowest point.'],
    working: [{ title: 'Energy', text: 'Drop from the start to the top of the loop: 22.5 − 12.5 = 10 m. $v = \\sqrt{2\\times9.8\\times10} = \\sqrt{196} = 14$ m/s.' }],
    explanation: 'The cart has more than the least speed √(gR) ≈ 7.83 m/s needed there, so it stays on the track.',
    errors: [
      { value: 'b', mistake: 'Used the drop to the lowest point', why: '21 m/s is the speed at the bottom; the top of the loop is 12.5 m higher.', misconceptionId: 'wrong-height', key: true },
      { value: 'c', mistake: 'Took the top of the loop as one radius above the bottom', why: 'The top is a diameter, 2R = 12.5 m, above the lowest point, not 6.25 m.', misconceptionId: 'radius-for-diameter' },
      { value: 'd', mistake: 'Gave the least speed needed at the top', why: '√(gR) is the least speed for staying on the track; energy gives the speed the cart actually has.', misconceptionId: 'least-speed-assumed' },
    ],
  }, BOARD),
  mcq(31, 'vertical-circle', 'board', {
    case: COASTER,
    prompt: 'What force does the track exert on the cart at the highest point of the loop?',
    options: [
      { id: 'a', text: '5390 N' },
      { id: 'b', text: '1.03 × 10⁴ N' },
      { id: 'c', text: '7840 N' },
      { id: 'd', text: '2450 N' },
    ],
    answer: 'a',
    hints: ['At the top both the normal force and the weight point down, towards the centre: N + mg = mv²/R.', 'The speed at the top is 14 m/s.'],
    working: [{ title: 'At the top', text: '$N = \\dfrac{mv^2}{R} - mg = 250\\times\\left(\\dfrac{196}{6.25} - 9.8\\right) = 250\\times21.56 = 5390$ N.' }],
    explanation: 'Upside down at the top, the riders are pressed into their seats by the track pushing down on the cart.',
    errors: [
      { value: 'b', mistake: 'Took the weight as pointing away from the centre', why: 'At the top the centre is below the cart, so the weight helps: N = mv²/R − mg.', misconceptionId: 'weight-direction-top', key: true },
      { value: 'c', mistake: 'Left out the weight', why: 'The weight supplies part of the centripetal force at the top.', misconceptionId: 'weight-dropped' },
      { value: 'd', mistake: 'Gave the weight as the normal force', why: 'mg = 2450 N; the track must push enough to make up mv²/R with the weight.', misconceptionId: 'weight-only' },
    ],
  }, BOARD),
  integer(32, 'collisions-elastic', 'medium', {
    prompt: 'A 3 kg ball moving at 8 m/s collides head-on and elastically with a 1 kg ball at rest. With what speed does the 1 kg ball move off, in metres per second?',
    answer: 12,
    unit: 'm/s',
    conventions: ['Give a whole number of metres per second.'],
    hints: ['v₂ = 2m₁u₁/(m₁ + m₂).'],
    working: [{ title: 'Elastic', text: '$v_2 = \\dfrac{2\\times3\\times8}{3 + 1} = 12$ m/s; the 3 kg ball goes on at $\\dfrac{(3 - 1)\\times8}{4} = 4$ m/s.' }],
    explanation: 'Speed of separation 12 − 4 = 8 m/s equals the speed of approach.',
    errors: [
      { value: 8, mistake: 'Exchanged the velocities', why: 'Velocities swap only for equal masses; here m₁ = 3m₂.', misconceptionId: 'velocities-exchange' },
      { value: 6, mistake: 'Made the balls move off together', why: '24/4 = 6 m/s is the common velocity if they stuck; an elastic collision separates them.', misconceptionId: 'stuck-together' },
      { value: 4, mistake: 'Gave the striking ball’s velocity', why: '4 m/s is the 3 kg ball’s velocity after the collision.', misconceptionId: 'v1-for-v2' },
    ],
  }),
  statements(33, 'potential-energy', 'medium', {
    statements: [
      'The total work done by kinetic friction on a block pushed round a closed path on a rough, level floor is zero.',
      'The total work done by gravity on a body taken round any closed path near the Earth’s surface is zero.',
    ],
    answer: 'D',
    conventions: [],
    hints: ['Which of the two forces is conservative?'],
    working: [
      { title: 'Statement I', text: 'False: friction opposes the motion on every part of the path, so its work is negative all the way round.' },
      { title: 'Statement II', text: 'True: gravity is conservative; its work depends only on the change in height, which is zero.' },
    ],
    explanation: 'Zero work round every closed path is the test of a conservative force.',
    errors: [
      { value: 'A', mistake: 'Thought friction’s work cancels on a closed path', why: 'Friction reverses with the motion, so it never does positive work: Statement I is false.', misconceptionId: 'friction-conservative' },
      { value: 'B', mistake: 'Thought no force does zero work round a closed path', why: 'Gravity does: going up costs −mgh and coming down gives +mgh, so Statement II is true.', misconceptionId: 'closed-path-never-zero' },
    ],
  }),
  match(34, 'collisions-inelastic', 'medium', {
    prompt: 'Match each event in List I with what happens to the momentum and the kinetic energy in List II.',
    listI: [
      { id: 'A', text: 'An elastic collision' },
      { id: 'B', text: 'A perfectly inelastic collision' },
      { id: 'C', text: 'An inelastic collision in which the bodies separate' },
      { id: 'D', text: 'A body at rest bursting into two pieces' },
    ],
    listII: [
      { id: '1', text: 'Momentum and kinetic energy are both conserved.' },
      { id: '2', text: 'Momentum is conserved; the bodies move on together, and the loss of kinetic energy is the greatest possible.' },
      { id: '3', text: 'Momentum is conserved; some kinetic energy is lost, and the bodies move apart.' },
      { id: '4', text: 'The total momentum stays zero, and the kinetic energy increases.' },
    ],
    options: [
      { id: 'a', pairs: { A: '1', B: '2', C: '3', D: '4' } },
      { id: 'b', pairs: { A: '1', B: '3', C: '2', D: '4' } },
      { id: 'c', pairs: { A: '3', B: '2', C: '1', D: '4' } },
      { id: 'd', pairs: { A: '4', B: '2', C: '3', D: '1' } },
    ],
    answer: 'a',
    conventions: [],
    hints: ['Momentum is conserved in all four. Ask what happens to the kinetic energy in each.'],
    working: [
      { title: 'Collisions', text: 'Elastic: both kept, A–1. Sticking together: the greatest loss, B–2. Separating with a loss: C–3.' },
      { title: 'Explosion', text: 'Stored energy becomes kinetic energy while the total momentum stays zero: D–4.' },
    ],
    explanation: 'A–1, B–2, C–3, D–4.',
    errors: [
      { value: 'b', mistake: 'Swapped the two kinds of inelastic collision', why: 'Bodies that stick move on together, which is the perfectly inelastic case.', misconceptionId: 'inelastic-types-swapped' },
      { value: 'c', mistake: 'Thought an elastic collision loses kinetic energy', why: 'In an elastic collision the kinetic energy is the same after as before.', misconceptionId: 'elastic-loses-ke' },
      { value: 'd', mistake: 'Thought an explosion keeps its kinetic energy', why: 'The pieces start from rest and fly apart, so the kinetic energy rises from zero.', misconceptionId: 'explosion-ke-conserved' },
    ],
  }),
  multi(35, 'vertical-circle', 'complex', {
    prompt: 'A bob of mass m on a light string of length r is whirled in a vertical circle, with just the least speed needed to complete it. Which of these are correct?',
    options: [
      { id: 'a', text: 'The tension in the string is zero at the highest point.' },
      { id: 'b', text: 'The speed at the lowest point is √(5gr).' },
      { id: 'c', text: 'The tension at the lowest point is 5mg.' },
      { id: 'd', text: 'The speed when the string is horizontal is √(3gr).' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['Take the lowest point as the zero of gravitational potential energy.'],
    hints: ['At the least speed, T = 0 at the top and v_top² = gr.', 'Use energy to find v at the bottom and at the level of the centre.'],
    working: [
      { title: 'a and b', text: 'At the least speed the string just stays taut at the top: T = 0, v_top² = gr (a true). Energy: v_bottom² = gr + 4gr = 5gr (b true).' },
      { title: 'c and d', text: 'At the bottom T − mg = m(5gr)/r, so T = 6mg (c false). Level with the centre, a rise of r: v² = 5gr − 2gr = 3gr (d true).' },
    ],
    explanation: 'Everything follows from v_top² = gr and energy conservation.',
    errors: [{ value: 'c', mistake: 'Left out the weight at the bottom', why: 'At the bottom T − mg = mv²/r, so T = mg + 5mg = 6mg.', misconceptionId: 'weight-dropped' }],
  }),
  mcq(
    36,
    'vertical-circle',
    'entrance',
    {
      prompt: 'A small ball is fixed to one end of a light rigid rod of length r, which can turn freely in a vertical plane about its other end. What is the least speed the ball must be given at its lowest point to go round a complete vertical circle?',
      conventions: ['Take the lowest point as the zero of gravitational potential energy.'],
      options: [
        { id: 'a', text: '√(4gr)' },
        { id: 'b', text: '√(5gr)' },
        { id: 'c', text: '√(gr)' },
        { id: 'd', text: '√(2gr)' },
      ],
      answer: 'a',
      hints: ['A rod can push as well as pull, so the ball may pass the top at any speed above zero.'],
      working: [{ title: 'Energy', text: 'The ball need only reach the top, 2r higher, with speed just above zero: ½mv² = mg(2r), so v = √(4gr).' }],
      explanation: 'A string can only pull, so it needs √(5gr); a rod can push, so √(4gr) is enough.',
      errors: [
        { value: 'b', mistake: 'Treated the rod as a string', why: '√(5gr) keeps a string taut at the top; a rod needs no tension there and may even push.', misconceptionId: 'rod-as-string', key: true },
        { value: 'c', mistake: 'Gave the least speed at the top for a string', why: '√(gr) is a top-of-circle speed, and the ball must also climb 2r from the bottom.', misconceptionId: 'top-for-bottom' },
        { value: 'd', mistake: 'Used a rise of r instead of 2r', why: 'The top of the circle is a diameter, 2r, above the lowest point.', misconceptionId: 'half-height' },
      ],
    },
    ENTRANCE,
  ),
];
