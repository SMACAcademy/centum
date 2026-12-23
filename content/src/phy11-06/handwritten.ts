import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-6 Systems of Particles and Rotational Motion: qualitative MCQs and assertion–reason
 * items on the centre of mass, angular velocity, torque, angular momentum, equilibrium and moment of inertia; the
 * derivations the board asks (the motion of the centre of mass, dL/dt = τ, ½Iω², τ = Iα) and three definitions with
 * reasons as long answers with marks per point; θ = θ₀ + ω₀t + ½αt² in order; a case study on a potter's kick wheel
 * (three 1-mark MCQs); the Phase B entrance kinds (integer, Statement I/II, match, one-or-more-correct); and two
 * entrance MCQs on rolling and the axes theorems. Every item names its axis or point. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
/** Rolling is named only by JEE Advanced (content-plan §3.1 row 6). */
const JEE_ADV: ExamTag[] = ['jee-adv'];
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

const SPIN_UP: GraphFigure = {
  type: 'graph',
  xLabel: 't',
  yLabel: 'ω',
  xUnit: 's',
  yUnit: 'rad/s',
  x: [0, 8],
  y: [0, 25],
  gridStep: [1, 5],
  series: [{ label: 'Angular speed', points: [[0, 0], [4, 20], [7, 20]], style: 'solid' }],
  ariaSummary: 'Angular speed against time: the angular speed rises in a straight line from 0 at t = 0 to 20 rad/s at t = 4 s, then stays at 20 rad/s until t = 7 s.',
};

const POTTER: CaseStudy = {
  id: 'cs-potters-wheel',
  title: 'The potter’s kick wheel',
  text: 'A potter works at a kick wheel: a heavy, uniform circular disc of mass 40 kg and radius 0.3 m that turns on a smooth vertical axle through its centre. The wheel is at rest. The potter’s foot then pushes on the rim with a steady force of 30 N along the tangent. About the axle the moment of inertia of a uniform disc is ½MR².',
};

export const handwritten: Question[] = [
  mcq(1, 'centre-of-mass', 'foundation', {
    prompt: 'Which statement about the centre of mass of a rigid body is true?',
    options: [
      { id: 'a', text: 'It can lie at a point where the body has no material, as in a bangle.' },
      { id: 'b', text: 'It must always lie inside the material of the body.' },
      { id: 'c', text: 'It is always half-way between the two ends of the body.' },
      { id: 'd', text: 'It moves to a new place in the body when the body is thrown.' },
    ],
    answer: 'a',
    hints: ['Where is the average position of the mass of a ring?'],
    working: [{ title: 'A ring', text: 'Every piece of a bangle has an equal piece opposite it, so the average position of its mass is the centre, which is empty.' }],
    explanation: 'The centre of mass is an average position, not a piece of the body.',
    errors: [
      { value: 'b', mistake: 'Thought the centre of mass is a piece of the body', why: 'It is only an average position; for a ring, a cup or a horseshoe it lies in empty space.', misconceptionId: 'cm-in-material', key: true },
      { value: 'c', mistake: 'Took the middle of the body', why: 'Half-way is right for a uniform rod, but a cricket bat has its centre of mass nearer its heavy end.', misconceptionId: 'cm-midpoint' },
      { value: 'd', mistake: 'Thought the motion moves it within the body', why: 'A rigid body keeps its shape, so its centre of mass keeps its place in the body however it moves.', misconceptionId: 'cm-shifts' },
    ],
  }),
  ar(2, 'centre-of-mass', {
    assertion: 'The centre of mass of a hammer with a wooden handle and an iron head is nearer the head than the free end of the handle.',
    reason: 'Each particle of a body counts in the position of the centre of mass in proportion to its mass.',
    answer: 'A',
    hints: ['Which part of the hammer has more mass?'],
    working: [{ title: 'Judge each', text: 'R is the meaning of X = Σmx/Σm: true. Most of the mass is in the iron head, so the average is pulled towards the head: A is true, because of R.' }],
    explanation: 'The heavier part counts for more, so the centre of mass is near it.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'It is because the heavy head counts for more that the centre of mass is near it: R is the reason for A.', misconceptionId: 'cm-midpoint', key: true },
      { value: 'D', mistake: 'Took the centre of mass as the middle of the hammer', why: 'The middle is right only for a uniform body; the iron head counts for more.', misconceptionId: 'cm-midpoint' },
    ],
  }),
  long(3, 'centre-of-mass', 'easy', {
    prompt: 'Define the centre of mass of a system of two particles of masses m₁ and m₂. Show that it divides the line joining them in the inverse ratio of the masses, and say where it lies when the masses are equal. (3 marks)',
    hints: ['Put the particles on the x-axis and take the origin at the centre of mass.'],
    working: [{ title: 'Points', text: 'The definition; the origin at the centre of mass gives m₁r₁ = m₂r₂; the special case of equal masses.' }],
    explanation: 'The heavier particle is nearer the centre of mass.',
    model: [
      { text: 'The centre of mass is the mass-weighted average position: for particles at x₁ and x₂ on a line, X = (m₁x₁ + m₂x₂)/(m₁ + m₂).', marks: 1 },
      { text: 'Take the origin at the centre of mass, so X = 0 and m₁x₁ + m₂x₂ = 0. If the particles are at distances r₁ and r₂ on opposite sides of it, m₁r₁ = m₂r₂, so r₁/r₂ = m₂/m₁, the inverse ratio of the masses.', marks: 1 },
      { text: 'When m₁ = m₂, r₁ = r₂: the centre of mass is half-way between the particles.', marks: 1 },
    ],
  }),
  mcq(4, 'cm-motion', 'foundation', {
    prompt: 'A rocket for a fireworks show has used up its fuel and is moving along a parabola when it bursts into many glowing pieces. Ignore air resistance. How does the centre of mass of all the pieces move, until the first piece hits the ground?',
    options: [
      { id: 'a', text: 'It goes on along the same parabola.' },
      { id: 'b', text: 'It turns off in the direction of the heaviest piece.' },
      { id: 'c', text: 'It stops, and then falls straight down.' },
      { id: 'd', text: 'It has no path, because the body no longer exists.' },
    ],
    answer: 'a',
    hints: ['Are the forces of the burst external or internal?'],
    working: [{ title: 'External force', text: 'The burst’s forces are internal and cancel in pairs. The only external force is the weight, as before, so the centre of mass has the same acceleration and the same path.' }],
    explanation: 'Only external forces change the motion of the centre of mass: MA = F_ext.',
    errors: [
      { value: 'b', mistake: 'Let the burst push the centre of mass', why: 'The heaviest piece is pushed one way and the others the opposite way; these internal forces add to zero.', misconceptionId: 'internal-moves-cm', key: true },
      { value: 'c', mistake: 'Cancelled the momentum the rocket already had', why: 'The burst adds no total momentum, but it takes none away either: the pieces together keep the rocket’s momentum.', misconceptionId: 'burst-stops-cm' },
      { value: 'd', mistake: 'Thought only one solid body can have a centre of mass', why: 'Any system of particles has a centre of mass, joined together or not.', misconceptionId: 'cm-needs-body' },
    ],
  }),
  mcq(5, 'cm-motion', 'practice', {
    prompt: 'Two astronauts, of masses 60 kg and 90 kg with their suits, float at rest in space 10 m apart, holding the two ends of a light rope. They pull on the rope until they meet. How far does the 60 kg astronaut move?',
    conventions: ['Treat the astronauts as particles.'],
    options: [
      { id: 'a', text: '6 m' },
      { id: 'b', text: '5 m' },
      { id: 'c', text: '4 m' },
      { id: 'd', text: '10 m' },
    ],
    answer: 'a',
    hints: ['No external force acts, so the centre of mass stays where it is. They meet there.'],
    working: [{ title: 'Meet at the centre of mass', text: 'From the 60 kg astronaut: $X = \\dfrac{90\\times10}{60 + 90} = 6$ m.' }],
    explanation: 'The lighter astronaut moves farther: 60 × 6 = 90 × 4.',
    errors: [
      { value: 'b', mistake: 'Made them meet half-way', why: 'Equal and opposite pulls give the lighter astronaut the larger acceleration, so the two do not move equally far.', misconceptionId: 'equal-shifts', key: true },
      { value: 'c', mistake: 'Gave the distance the heavier astronaut moves', why: '4 m is how far the 90 kg astronaut moves; the lighter one moves the other 6 m.', misconceptionId: 'other-body' },
      { value: 'd', mistake: 'Kept the heavier astronaut at rest', why: 'The rope pulls both of them with the same force, so both move.', misconceptionId: 'one-body-moves' },
    ],
  }),
  ar(6, 'cm-motion', {
    assertion: 'The forces that the particles of a system exert on one another cannot change the total momentum of the system.',
    reason: 'These forces occur in equal and opposite pairs, so their vector sum is zero.',
    answer: 'A',
    hints: ['Use the third law for each pair of particles.'],
    working: [{ title: 'Judge each', text: 'R is Newton’s third law applied to every pair: true. The rate of change of the total momentum is the sum of all the forces; the internal ones add to zero by R, so only external forces remain. A is true because of R.' }],
    explanation: 'dP/dt = F_ext: internal forces drop out.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'The pairs cancel, and this is exactly why the total momentum does not change: R explains A.', misconceptionId: 'internal-moves-cm', key: true },
      { value: 'D', mistake: 'Thought internal forces change the total momentum', why: 'They change the momentum of single particles, but one gains what another loses.', misconceptionId: 'internal-moves-cm' },
    ],
  }),
  long(7, 'cm-motion', 'medium', {
    prompt: 'Show that the centre of mass of a system of particles moves as if the whole mass were concentrated there and all the external forces acted on it. (3 marks)',
    hints: ['Start from MR = Σmr and differentiate twice with respect to time.', 'What does the third law say about the internal forces?'],
    working: [{ title: 'Points', text: 'Differentiate MR = Σmr twice; use the second law for each particle; cancel the internal forces by the third law.' }],
    explanation: 'The result MA = F_ext holds for any system: solid, liquid or a cloud of pieces.',
    model: [
      { text: 'By definition MR = m₁r₁ + m₂r₂ + … (R and r are vectors). The masses are constant, so differentiating twice with respect to time gives MA = m₁a₁ + m₂a₂ + …', marks: 1 },
      { text: 'By the second law each term mᵢaᵢ is the total force on that particle, so MA is the vector sum of all the forces on all the particles, external and internal.', marks: 1 },
      { text: 'By the third law the internal forces occur in equal and opposite pairs and add to zero, so MA = F_ext: the centre of mass moves like a particle of mass M under the total external force.', marks: 1 },
    ],
  }),
  mcq(8, 'angular-velocity', 'foundation', {
    prompt: 'Two children sit on a merry-go-round that turns steadily: Farhan at the rim, and Diya half-way between the centre and the rim. How do their speeds compare?',
    options: [
      { id: 'a', text: 'Both have the same angular speed; Farhan’s linear speed is twice Diya’s.' },
      { id: 'b', text: 'Both have the same angular speed and the same linear speed.' },
      { id: 'c', text: 'Farhan’s angular speed is twice Diya’s; their linear speeds are the same.' },
      { id: 'd', text: 'Both have the same angular speed; Diya’s linear speed is twice Farhan’s.' },
    ],
    answer: 'a',
    hints: ['Both go once round in the same time. Who covers the longer circle?'],
    working: [{ title: 'Compare', text: 'ω is the same for the whole platform. v = ωr, and Farhan’s r is twice Diya’s, so Farhan’s v is twice as large.' }],
    explanation: 'A rigid body has one angular velocity; the linear speed grows with the distance from the axis.',
    errors: [
      { value: 'b', mistake: 'Gave all points the same linear speed', why: 'In one turn Farhan covers a circle twice as long as Diya’s, in the same time.', misconceptionId: 'same-linear-speed', key: true },
      { value: 'c', mistake: 'Gave different points different angular speeds', why: 'All parts of a rigid body turn through the same angle in the same time.', misconceptionId: 'omega-with-r' },
      { value: 'd', mistake: 'Made the inner point faster', why: 'v = ωr: a smaller r gives a smaller linear speed.', misconceptionId: 'inverse-with-r' },
    ],
  }),
  ar(9, 'angular-velocity', {
    assertion: 'All the particles of a wheel turning about its fixed axle have the same angular velocity.',
    reason: 'All the particles of a wheel turning about its fixed axle have the same linear speed.',
    answer: 'C',
    hints: ['Use v = ωr for a point near the axle and for a point on the rim.'],
    working: [{ title: 'Judge each', text: 'A is true: the wheel is rigid, so every line in it turns through the same angle in the same time. R is false: v = ωr, zero at the axle and greatest at the rim.' }],
    explanation: 'One angular velocity, many linear speeds.',
    errors: [
      { value: 'A', mistake: 'Thought the linear speeds are equal too', why: 'A point on the rim goes round a longer circle in the same time than a point near the axle: R is false.', misconceptionId: 'same-linear-speed', key: true },
      { value: 'B', mistake: 'Thought the linear speeds are equal, though not the reason', why: 'v = ωr differs from point to point, so R is not true at all.', misconceptionId: 'same-linear-speed' },
      { value: 'D', mistake: 'Gave different points different angular velocities', why: 'In a rigid body all points turn through the same angle in the same time: A is true.', misconceptionId: 'omega-with-r' },
    ],
  }),
  mcq(10, 'torque', 'foundation', {
    prompt: 'A strong push on a door does not turn it about its hinges at all, although the hinges are smooth and nothing blocks the door. Which of these explains it?',
    options: [
      { id: 'a', text: 'The line of the push passes through the axis of the hinges.' },
      { id: 'b', text: 'The push is not strong enough to overcome the weight of the door.' },
      { id: 'c', text: 'The push is at right angles to the door.' },
      { id: 'd', text: 'The push acts too far from the hinges.' },
    ],
    answer: 'a',
    hints: ['τ = force × perpendicular distance of its line of action from the axis.'],
    working: [{ title: 'Zero arm', text: 'If the line of the force passes through the axis, its perpendicular distance from the axis is zero, so its torque is zero however large the force.' }],
    explanation: 'Turning needs a torque, and a torque needs an arm.',
    errors: [
      { value: 'b', mistake: 'Judged the turning by the size of the force', why: 'The weight is vertical, along the hinges’ own direction, and does not resist the turning; even a small push with an arm turns a door on smooth hinges.', misconceptionId: 'force-is-enough', key: true },
      { value: 'c', mistake: 'Mixed up sine and cosine', why: 'At right angles sin θ = 1, which gives the greatest torque, not none.', misconceptionId: 'cos-for-sin' },
      { value: 'd', mistake: 'Thought distance weakens the turning effect', why: 'A longer arm gives a larger torque: that is why handles are far from the hinges.', misconceptionId: 'far-turns-less' },
    ],
  }),
  long(11, 'angular-momentum', 'medium', {
    prompt: 'Starting from l = r × p for a particle, show that the rate of change of the total angular momentum of a system of particles about a fixed point equals the total external torque on it about that point. (3 marks)',
    hints: ['Differentiate the vector product, keeping the order of the factors.', 'Which term vanishes, and why? What do the internal forces add up to?'],
    working: [{ title: 'Points', text: 'The product rule; v × p = 0 and r × F = τ; the internal torques cancel in the sum.' }],
    explanation: 'dL/dt = τ_ext is the rotational partner of dP/dt = F_ext.',
    model: [
      { text: 'For one particle, dl/dt = d(r × p)/dt = (dr/dt) × p + r × (dp/dt).', marks: 1 },
      { text: 'dr/dt = v, and v × mv = 0 because the two vectors are parallel; dp/dt = F by the second law. So dl/dt = r × F = τ.', marks: 1 },
      { text: 'Add over all the particles. The internal forces of each pair are equal and opposite and act along the line joining the two particles, so their torques cancel, leaving dL/dt = τ_ext.', marks: 1 },
    ],
  }),
  mcq(12, 'angular-momentum', 'foundation', {
    prompt: 'A bird flies in a straight line at a constant velocity, at the level of the top of a pole but passing to one side of it. How does the bird’s angular momentum about the top of the pole behave as the bird flies past?',
    options: [
      { id: 'a', text: 'It stays constant, and is not zero.' },
      { id: 'b', text: 'It is zero, because the bird does not move in a circle.' },
      { id: 'c', text: 'It is greatest when the bird is nearest the pole.' },
      { id: 'd', text: 'It is least when the bird is nearest the pole.' },
    ],
    answer: 'a',
    conventions: ['Treat the bird as a particle.'],
    hints: ['l = mv × (perpendicular distance of the line of flight from the point).'],
    working: [{ title: 'Constant arm', text: 'm and v are constant, and so is the perpendicular distance of the straight path from the top of the pole. So l = mvr sin θ is constant.' }],
    explanation: 'The total force on the bird is zero, so there is no torque about any point to change l.',
    errors: [
      { value: 'b', mistake: 'Thought only circular motion has angular momentum', why: 'l = r × p is not zero for any particle whose line of motion misses the point.', misconceptionId: 'l-needs-circle', key: true },
      { value: 'c', mistake: 'Looked only at sin θ', why: 'sin θ is greatest when the bird is nearest, but r is least then; the product r sin θ does not change.', misconceptionId: 'l-changes-with-r' },
      { value: 'd', mistake: 'Looked only at the distance r', why: 'r is least when the bird is nearest, but sin θ is greatest then; the product r sin θ does not change.', misconceptionId: 'l-changes-with-r' },
    ],
  }),
  ar(13, 'angular-momentum', {
    assertion: 'A particle moving along a straight line can have angular momentum about a point that is not on the line.',
    reason: 'The SI unit of angular momentum is kg m²/s.',
    answer: 'B',
    hints: ['Judge each statement alone. Then ask whether a unit can be a reason for A.'],
    working: [{ title: 'Judge each', text: 'A is true: l = mv × (perpendicular distance of the line), which is not zero for a point off the line. R is true: metres times kg m/s. But the unit does not say why l is not zero; the perpendicular distance does.' }],
    explanation: 'Both are true, but R is a fact about units, not the reason for A.',
    errors: [
      { value: 'A', mistake: 'Took a true statement about units as the reason', why: 'A follows from l = r × p with a perpendicular distance that is not zero, not from the unit.', misconceptionId: 'units-explain', key: true },
      { value: 'D', mistake: 'Thought only circular motion has angular momentum', why: 'A is true: r × p is not zero when the line of motion misses the point. The unit in R is right as well.', misconceptionId: 'l-needs-circle' },
    ],
  }),
  mcq(14, 'rigid-equilibrium', 'practice', {
    prompt: 'A uniform metre rule balances on a knife edge at its 40 cm mark when a 50 g mass hangs from its 15 cm mark. What is the mass of the rule?',
    options: [
      { id: 'a', text: '125 g' },
      { id: 'b', text: '20 g' },
      { id: 'c', text: '175 g' },
      { id: 'd', text: '50 g' },
    ],
    answer: 'a',
    hints: ['The weight of a uniform rule acts at its 50 cm mark. Measure both arms from the knife edge.'],
    working: [{ title: 'Moments about the knife edge', text: 'Arms: $40 - 15 = 25$ cm and $50 - 40 = 10$ cm. $50\\times25 = M\\times10$, so $M = 125$ g; g cancels.' }],
    explanation: 'The rule’s own weight balances the hanging mass, with less than half the arm and more than twice the mass.',
    errors: [
      { value: 'b', mistake: 'Paired each mass with the wrong arm', why: '50 × 10/25 = 20 g puts the 50 g mass on the 10 cm arm.', misconceptionId: 'arms-inverted', key: true },
      { value: 'c', mistake: 'Measured the arm of the 50 g mass from the middle of the rule', why: '50 × 35/10 = 175 g uses 50 − 15 = 35 cm; the arm must be measured from the knife edge, at 40 cm.', misconceptionId: 'wrong-pivot' },
      { value: 'd', mistake: 'Made the two masses equal', why: 'Equal masses balance only at equal arms; here the arms are 25 cm and 10 cm.', misconceptionId: 'equal-arms' },
    ],
  }),
  ar(15, 'rigid-equilibrium', {
    assertion: 'A rigid body is always in rotational equilibrium when the vector sum of the forces on it is zero.',
    reason: 'The two forces of a couple have no total torque.',
    answer: 'D',
    hints: ['Think of two equal and opposite forces on the two sides of a steering wheel.'],
    working: [{ title: 'Judge each', text: 'A is false: two equal and opposite forces along different lines add to zero, yet they turn the body. R is false too: the torques of such a pair are in the same sense and add to F × d.' }],
    explanation: 'Translational and rotational equilibrium are separate conditions; a couple meets the first and not the second.',
    errors: [
      { value: 'A', mistake: 'Took zero net force as enough, and thought the torques of a couple cancel', why: 'The sum of the torques must be zero as well. The two torques of a couple are in the same sense and add, so a couple turns a body although its forces cancel.', misconceptionId: 'zero-force-enough', key: true },
      { value: 'C', mistake: 'Saw that a couple has a torque, but still trusted the forces alone', why: 'If a couple has a torque, then a body with zero net force can start to turn, so A is false.', misconceptionId: 'zero-force-enough' },
    ],
  }),
  long(16, 'rigid-equilibrium', 'medium', {
    prompt: 'State the two conditions for the mechanical equilibrium of a rigid body. Give one example in which only the first holds, and state the principle of moments for a lever. (3 marks)',
    hints: ['One condition is about forces, the other about torques.', 'Which pair of forces adds to zero but still turns a body?'],
    working: [{ title: 'Points', text: 'The two conditions; a couple as the example; load × load arm = effort × effort arm.' }],
    explanation: 'A body at rest needs no net force and no net torque.',
    model: [
      { text: 'Translational equilibrium: the vector sum of all the external forces is zero, so the linear momentum does not change. Rotational equilibrium: the vector sum of all the external torques is zero, so the angular momentum does not change.', marks: 1 },
      { text: 'A couple, two equal and opposite forces along different lines, as on a tap or a steering wheel: the forces add to zero but the torques do not, so the body is not in rotational equilibrium.', marks: 1 },
      { text: 'Principle of moments: a lever is balanced when load × load arm = effort × effort arm, the arms being the perpendicular distances of the forces from the fulcrum.', marks: 1 },
    ],
  }),
  mcq(17, 'moment-of-inertia', 'foundation', {
    prompt: 'A thin ring and a uniform disc have the same mass and the same radius. Each turns about the axis through its centre at right angles to its plane. Which has the larger moment of inertia about this axis, and why?',
    options: [
      { id: 'a', text: 'The ring, because all of its mass is at the full radius from the axis.' },
      { id: 'b', text: 'Neither, because they have the same mass and the same radius.' },
      { id: 'c', text: 'The disc, because it has mass near the axis as well as at the rim.' },
      { id: 'd', text: 'Whichever turns faster, because the moment of inertia grows with the angular speed.' },
    ],
    answer: 'a',
    hints: ['I = Σmr². Where is the mass of each body?'],
    working: [{ title: 'Compare', text: 'Ring: every particle has r = R, so I = MR². Disc: most particles have r less than R, so the sum is smaller, ½MR².' }],
    explanation: 'The farther the mass from the axis, the larger the moment of inertia.',
    errors: [
      { value: 'b', mistake: 'Ignored how the mass is spread', why: 'The distances of the particles from the axis differ, and I depends on their squares.', misconceptionId: 'shape-ignored', key: true },
      { value: 'c', mistake: 'Thought mass near the axis adds more', why: 'Mass near the axis has a small r and adds very little to Σmr².', misconceptionId: 'mass-near-axis-counts-more' },
      { value: 'd', mistake: 'Made I depend on the motion', why: 'I = Σmr² has no ω in it: it is the same at rest and when turning.', misconceptionId: 'depends-on-speed' },
    ],
  }),
  ar(18, 'moment-of-inertia', {
    assertion: 'The moment of inertia of a uniform rod about an axis through one end is greater than about the parallel axis through its middle, both at right angles to the rod.',
    reason: 'The moment of inertia of a body depends on its mass.',
    answer: 'B',
    hints: ['Is the mass of the rod different for the two axes?'],
    working: [{ title: 'Judge each', text: 'A is true: from one end, much of the rod is farther away than L/2, so Σmr² is larger. R is true, since I = Σmr². But the mass is the same for both axes, so R cannot explain the difference: the distances do.' }],
    explanation: 'The moment of inertia changes with the axis because the distances from it change.',
    errors: [
      { value: 'A', mistake: 'Took a true statement as the reason', why: 'The mass is the same in both cases; only the distances from the axis change, and those make the difference.', misconceptionId: 'axis-ignored', key: true },
      { value: 'D', mistake: 'Took the moment of inertia as one fixed number for the rod', why: 'It depends on the axis, so A is true; and Σmr² depends on the mass, so R is true.', misconceptionId: 'mi-one-number' },
    ],
  }),
  long(19, 'moment-of-inertia', 'medium', {
    prompt: 'A rigid body turns about a fixed axis with angular speed ω. Derive the expression for its kinetic energy, and use it to define the moment of inertia of the body about that axis. (3 marks)',
    hints: ['Write the speed of one particle in terms of ω and its distance from the axis.', 'ω is the same for all the particles.'],
    working: [{ title: 'Points', text: 'The kinetic energy of one particle; the sum with ω taken out; the definition of I and the result.' }],
    explanation: 'K = ½Iω² has the form of ½mv², with I in the place of m.',
    model: [
      { text: 'A particle of mass mᵢ at a perpendicular distance rᵢ from the axis moves in a circle with speed vᵢ = ωrᵢ, so its kinetic energy is ½mᵢvᵢ² = ½mᵢrᵢ²ω².', marks: 1 },
      { text: 'Add over all the particles; ω is the same for each and comes out of the sum: K = ½(Σmᵢrᵢ²)ω².', marks: 1 },
      { text: 'The moment of inertia about the axis is defined as I = Σmᵢrᵢ², so K = ½Iω².', marks: 1 },
    ],
  }),
  mcq(20, 'moment-of-inertia', 'practice', {
    prompt: 'A uniform disc of radius R has a moment of inertia of ½MR² about the axis through its centre at right angles to its plane. What is its radius of gyration about this axis?',
    options: [
      { id: 'a', text: 'R/√2' },
      { id: 'b', text: 'R/2' },
      { id: 'c', text: '√2 R' },
      { id: 'd', text: 'R' },
    ],
    answer: 'a',
    hints: ['Put Mk² equal to ½MR².'],
    working: [{ title: 'Definition', text: '$Mk^2 = \\tfrac{1}{2}MR^2$, so $k^2 = \\dfrac{R^2}{2}$ and $k = \\dfrac{R}{\\sqrt{2}} \\approx 0.71R$.' }],
    explanation: 'k is less than R because much of the disc’s mass is nearer the axis than the rim.',
    errors: [
      { value: 'b', mistake: 'Took the root of R² but not of the ½', why: 'k² = R²/2, so the root covers the 2 as well: k = R/√2.', misconceptionId: 'root-forgotten', key: true },
      { value: 'c', mistake: 'Turned the ratio upside down', why: 'k² = I/M = R²/2, not 2R²; k cannot be larger than the radius of the disc.', misconceptionId: 'ratio-inverted' },
      { value: 'd', mistake: 'Used the value for a ring', why: 'k = R only when all the mass is at the rim.', misconceptionId: 'shape-ignored' },
    ],
  }),
  mcq(21, 'rotational-kinematics', 'practice', {
    prompt: 'The graph shows the angular speed of a wheel that starts from rest. Through what angle does the wheel turn in the 7 s shown?',
    figure: SPIN_UP,
    options: [
      { id: 'a', text: '100 rad' },
      { id: 'b', text: '140 rad' },
      { id: 'c', text: '60 rad' },
      { id: 'd', text: '70 rad' },
    ],
    answer: 'a',
    hints: ['The angle turned is the area under the line: a triangle and a rectangle.'],
    working: [{ title: 'Area', text: '$\\tfrac{1}{2}\\times4\\times20 + 3\\times20 = 40 + 60 = 100$ rad.' }],
    explanation: 'In the first 4 s the average angular speed is only 10 rad/s, half the final value.',
    errors: [
      { value: 'b', mistake: 'Used the final angular speed for the whole time', why: '20 × 7 = 140 rad would need the wheel to turn at 20 rad/s from the start.', misconceptionId: 'final-speed-used', key: true },
      { value: 'c', mistake: 'Counted only the steady part', why: '20 × 3 = 60 rad leaves out the 40 rad turned while speeding up.', misconceptionId: 'graph-part-missed' },
      { value: 'd', mistake: 'Took the whole area as one triangle', why: '½ × 7 × 20 = 70 rad would need the speed to rise evenly all the way to 7 s.', misconceptionId: 'whole-as-triangle' },
    ],
  }),
  order(22, 'rotational-kinematics', 3, {
    prompt: 'Put the steps that derive θ = θ₀ + ω₀t + ½αt² for a body turning about a fixed axis with a uniform angular acceleration in order.',
    items: [
      { id: 'def', text: 'The angular acceleration dω/dt = α is constant.' },
      { id: 'omega', text: 'Integrating dω = α dt from t = 0, where ω = ω₀, gives ω = ω₀ + αt.' },
      { id: 'dtheta', text: 'Writing dθ/dt for ω in this result: dθ/dt = ω₀ + αt.' },
      { id: 'integrate', text: 'Integrating this with respect to time: θ = ω₀t + ½αt² + C.' },
      { id: 'constant', text: 'At t = 0 the angle is θ₀, so C = θ₀ and θ = θ₀ + ω₀t + ½αt².' },
    ],
    answer: ['def', 'omega', 'dtheta', 'integrate', 'constant'],
    hints: ['Two integrations are needed: from α to ω, then from ω to θ.'],
    working: [{ title: 'Order', text: 'α constant; first integration for ω; ω as dθ/dt; second integration for θ; the constant from the start.' }],
    explanation: 'Each step uses the one before it, so only one order works.',
    errors: [
      { value: 'dtheta', mistake: 'Wrote dθ/dt = ω₀ + αt before finding ω', why: 'ω₀ + αt comes from the first integration, which must be done first.', misconceptionId: 'derivation-order' },
      { value: 'constant', mistake: 'Fixed the constant before the second integration', why: 'C appears only when dθ/dt has been integrated.', misconceptionId: 'derivation-order' },
    ],
  }),
  mcq(23, 'rotational-dynamics', 'foundation', {
    prompt: 'Two wheels, of moments of inertia I and 2I about their smooth fixed axles, are at rest. Equal torques act on them, each until its wheel has turned through the same angle. How do their kinetic energies then compare?',
    options: [
      { id: 'a', text: 'They are equal.' },
      { id: 'b', text: 'The wheel with the smaller moment of inertia has more.' },
      { id: 'c', text: 'The wheel with the larger moment of inertia has more.' },
      { id: 'd', text: 'They cannot be compared, because the times taken are not known.' },
    ],
    answer: 'a',
    hints: ['How much work does each torque do?'],
    working: [{ title: 'Work', text: 'The work done, W = τθ, is the same for both, and it all becomes kinetic energy ½Iω².' }],
    explanation: 'The wheel with the smaller moment of inertia turns faster, but both have the energy τθ.',
    errors: [
      { value: 'b', mistake: 'Judged the energy by the angular speed alone', why: 'The lighter-to-turn wheel is faster, but ½Iω² also has the smaller I: the energies come out equal.', misconceptionId: 'speed-for-energy', key: true },
      { value: 'c', mistake: 'Judged the energy by the moment of inertia alone', why: 'The wheel with the larger I turns more slowly; the work τθ fixes the energy.', misconceptionId: 'inertia-for-energy' },
      { value: 'd', mistake: 'Thought the time is needed', why: 'Work is torque × angle; the time would matter for the power, not for the energy.', misconceptionId: 'time-needed' },
    ],
  }),
  long(24, 'rotational-dynamics', 'medium', {
    prompt: 'Starting from the work done by a torque, derive the relation τ = Iα for a rigid body turning about a fixed axis. (3 marks)',
    hints: ['Find the power of the torque, and the rate at which ½Iω² grows.', 'Why may the two be put equal?'],
    working: [{ title: 'Points', text: 'dW = τ dθ gives P = τω; d(½Iω²)/dt = Iωα; put the two equal.' }],
    explanation: 'τ = Iα is the rotational form of F = ma.',
    model: [
      { text: 'When the body turns through dθ, the external torque τ about the axis does work dW = τ dθ, so its power is P = dW/dt = τω.', marks: 1 },
      { text: 'The kinetic energy is ½Iω² with I constant, so it grows at the rate d(½Iω²)/dt = Iω dω/dt = Iωα.', marks: 1 },
      { text: 'In a rigid body the particles do not move relative to one another, so all the work goes into kinetic energy: τω = Iωα, and so τ = Iα.', marks: 1 },
    ],
  }),
  mcq(25, 'angular-momentum-conservation', 'foundation', {
    prompt: 'A dancer spinning on the tip of one shoe, with negligible friction, pulls both arms in close to the body. What happens to the dancer’s angular momentum about the vertical axis and to the angular speed?',
    options: [
      { id: 'a', text: 'The angular momentum stays the same and the angular speed increases.' },
      { id: 'b', text: 'Both increase.' },
      { id: 'c', text: 'Both stay the same.' },
      { id: 'd', text: 'The angular momentum stays the same and the angular speed decreases.' },
    ],
    answer: 'a',
    hints: ['Is there an external torque about the axis? What happens to Σmr²?'],
    working: [{ title: 'Conserve L', text: 'No external torque acts about the vertical axis, so L = Iω is constant. The arms come nearer the axis, so I decreases and ω increases.' }],
    explanation: 'Iω is fixed: a smaller I goes with a larger ω.',
    errors: [
      { value: 'b', mistake: 'Thought spinning faster means more angular momentum', why: 'L = Iω: ω grows exactly as I falls. Only an external torque could change L.', misconceptionId: 'l-changes', key: true },
      { value: 'c', mistake: 'Kept the angular speed the same', why: 'I changes when the arms come in, so ω must change to keep Iω the same.', misconceptionId: 'omega-unchanged' },
      { value: 'd', mistake: 'Let I and ω fall together', why: 'With Iω fixed, a smaller I needs a larger ω.', misconceptionId: 'inertia-inverted' },
    ],
  }),
  ar(26, 'angular-momentum-conservation', {
    assertion: 'When a spinning skater pulls both arms in and no external torque acts, the skater’s kinetic energy of rotation increases.',
    reason: 'The skater’s muscles do work in pulling the arms towards the axis.',
    answer: 'A',
    hints: ['Write the kinetic energy as L²/(2I). Where does the extra energy come from?'],
    working: [{ title: 'Judge each', text: 'K = L²/(2I) with L constant and I smaller, so K increases: A is true. The arms have to be pulled inwards while they go round, so the muscles do work: R is true. This work is the extra kinetic energy, so R explains A.' }],
    explanation: 'Angular momentum is conserved; the kinetic energy grows by the work the muscles do.',
    errors: [
      { value: 'B', mistake: 'Missed where the energy comes from', why: 'No outside agent does work on the skater, so the extra kinetic energy can only be the work of the muscles.', misconceptionId: 'ke-conserved', key: true },
      { value: 'D', mistake: 'Thought the kinetic energy is conserved with the angular momentum', why: 'With L fixed, ½Iω² = L²/(2I) grows as I falls, and the arms do work: both statements are true.', misconceptionId: 'ke-conserved' },
    ],
  }),
  long(27, 'angular-momentum-conservation', 'medium', {
    prompt: 'State the law of conservation of angular momentum and show how it follows from dL/dt = τ_ext. Give two examples of it from daily life or sport. (3 marks)',
    hints: ['What is dL/dt when the external torque is zero?', 'In each example, say how I and ω change.'],
    working: [{ title: 'Points', text: 'The statement; dL/dt = 0, so L is constant and I₁ω₁ = I₂ω₂; two examples.' }],
    explanation: 'In each example the external torque about the axis is zero or very small.',
    model: [
      { text: 'If the total external torque on a system is zero, its total angular momentum stays constant.', marks: 1 },
      { text: 'dL/dt = τ_ext. When τ_ext = 0, dL/dt = 0, so L is constant; for a body turning about a fixed axis, Iω = constant, or I₁ω₁ = I₂ω₂.', marks: 1 },
      { text: 'Examples: a skater pulls the arms in, I decreases and the spin is faster; a diver tucks the body in to somersault quickly, then stretches out so that I increases and the turning slows before entering the water.', marks: 1 },
    ],
  }),
  mcq(28, 'rotational-dynamics', 'board', {
    case: POTTER,
    prompt: 'What is the moment of inertia of the wheel about its axle?',
    options: [
      { id: 'a', text: '1.8 kg m²' },
      { id: 'b', text: '3.6 kg m²' },
      { id: 'c', text: '6 kg m²' },
      { id: 'd', text: '0.9 kg m²' },
    ],
    answer: 'a',
    hints: ['I = ½MR² for a uniform disc about this axle.'],
    working: [{ title: 'Moment of inertia', text: '$I = \\tfrac{1}{2}\\times40\\times0.3^2 = \\tfrac{1}{2}\\times40\\times0.09 = 1.8$ kg m².' }],
    explanation: 'A ring of the same mass and radius would have twice as much.',
    errors: [
      { value: 'b', mistake: 'Left out the ½', why: '40 × 0.09 = 3.6 kg m² is for a ring; the wheel is a uniform disc.', misconceptionId: 'factor-dropped', key: true },
      { value: 'c', mistake: 'Did not square the radius', why: '½ × 40 × 0.3 = 6; the moment of inertia needs R².', misconceptionId: 'radius-not-squared' },
      { value: 'd', mistake: 'Used the value about a diameter', why: '¼MR² = 0.9 kg m² is for an axis in the plane of the disc; the axle is at right angles to it.', misconceptionId: 'wrong-axis-value' },
    ],
  }, BOARD),
  mcq(29, 'rotational-dynamics', 'board', {
    case: POTTER,
    prompt: 'What is the angular acceleration of the wheel while the foot pushes?',
    options: [
      { id: 'a', text: '5 rad/s²' },
      { id: 'b', text: '2.5 rad/s²' },
      { id: 'c', text: '16.7 rad/s²' },
      { id: 'd', text: '9 rad/s²' },
    ],
    answer: 'a',
    hints: ['Find the torque of the push about the axle, then use τ = Iα.'],
    working: [{ title: 'τ = Iα', text: '$\\tau = 30\\times0.3 = 9$ N m, so $\\alpha = \\dfrac{9}{1.8} = 5$ rad/s².' }],
    explanation: 'The push is along the tangent, so its arm is the full radius.',
    errors: [
      { value: 'b', mistake: 'Used MR² for the disc', why: '9/3.6 = 2.5 rad/s² is the angular acceleration of a ring; the wheel is a uniform disc.', misconceptionId: 'factor-dropped' },
      { value: 'c', mistake: 'Used the force as the torque', why: '30/1.8 = 16.7; the torque is the force times the radius, 9 N m.', misconceptionId: 'force-for-torque', key: true },
      { value: 'd', mistake: 'Gave the torque', why: '9 is the torque in N m; divide it by I for the angular acceleration.', misconceptionId: 'torque-for-alpha' },
    ],
  }, BOARD),
  mcq(30, 'rotational-dynamics', 'board', {
    case: POTTER,
    prompt: 'What is the kinetic energy of the wheel when the foot has pushed for 4 s?',
    options: [
      { id: 'a', text: '360 J' },
      { id: 'b', text: '720 J' },
      { id: 'c', text: '36 J' },
      { id: 'd', text: '18 J' },
    ],
    answer: 'a',
    hints: ['Find ω after 4 s from ω = αt, then use ½Iω².'],
    working: [{ title: 'Energy', text: '$\\omega = 5\\times4 = 20$ rad/s, so $K = \\tfrac{1}{2}\\times1.8\\times20^2 = 360$ J.' }],
    explanation: 'Check: the wheel turns through ½ × 5 × 4² = 40 rad, and the torque does 9 × 40 = 360 J of work.',
    errors: [
      { value: 'b', mistake: 'Left out the ½', why: 'Iω² = 720; the kinetic energy is half of it.', misconceptionId: 'half-dropped', key: true },
      { value: 'c', mistake: 'Gave the angular momentum', why: 'Iω = 1.8 × 20 = 36 kg m²/s is L, not the energy.', misconceptionId: 'l-for-energy' },
      { value: 'd', mistake: 'Did not square the angular speed', why: '½ × 1.8 × 20 = 18; the kinetic energy depends on ω².', misconceptionId: 'omega-not-squared' },
    ],
  }, BOARD),
  integer(31, 'axes-theorems', 'complex', {
    prompt: 'Four thin uniform rods, each of mass 3 kg and length 2 m, are joined to form a square frame. What is the moment of inertia of the frame about the axis through its centre at right angles to its plane, in kg m²?',
    answer: 16,
    unit: 'kg m²',
    conventions: ['A thin rod of mass M and length L has I = ML²/12 about the axis through its middle at right angles to it.', 'Give a whole number of kg m².'],
    hints: ['The middle of each rod is half a side from the centre of the square.', 'Use the parallel axes theorem for one rod, then add four equal values.'],
    working: [
      { title: 'One rod', text: '$I_{\\text{cm}} = \\dfrac{3\\times2^2}{12} = 1$, and $Md^2 = 3\\times1^2 = 3$, so one rod has $1 + 3 = 4$ kg m² about the centre of the square.' },
      { title: 'Four rods', text: '$4\\times4 = 16$ kg m².' },
    ],
    explanation: 'Moments of inertia about the same axis add.',
    errors: [
      { value: 12, mistake: 'Treated each rod as a point at its middle', why: '4 × Md² = 12 leaves out each rod’s own ML²/12.', misconceptionId: 'cm-term-dropped' },
      { value: 4, mistake: 'Left out the Md² terms', why: '4 × ML²/12 = 4 is right only if every rod had its middle on the axis.', misconceptionId: 'md2-dropped' },
      { value: 52, mistake: 'Used a whole side as the distance of each rod from the centre', why: 'd is half a side, 1 m; with d = 2 m each rod would give 1 + 12 = 13.', misconceptionId: 'wrong-axis-distance' },
    ],
  }),
  statements(32, 'angular-momentum-conservation', 'medium', {
    statements: [
      'While a diver tucks in during a dive, the diver’s angular momentum about the centre of mass stays constant.',
      'While a diver tucks in during a dive, the diver’s kinetic energy of rotation about the centre of mass stays constant.',
    ],
    answer: 'C',
    conventions: ['Ignore air resistance.'],
    hints: ['What is the torque of the weight about the centre of mass?', 'Write the kinetic energy of rotation as L²/(2I).'],
    working: [
      { title: 'Statement I', text: 'True: the weight acts at the centre of mass and has no torque about it, so L is constant.' },
      { title: 'Statement II', text: 'False: K = L²/(2I), and I falls as the diver tucks in, so K rises; the muscles do the work.' },
    ],
    explanation: 'No external torque keeps L constant, not the kinetic energy.',
    errors: [
      { value: 'A', mistake: 'Thought the kinetic energy of rotation is conserved as well', why: 'The diver’s muscles do work in tucking in, so ½Iω² rises: Statement II is false.', misconceptionId: 'ke-conserved' },
      { value: 'B', mistake: 'Thought tucking in changes the angular momentum', why: 'Tucking in uses internal forces only; about the centre of mass the weight has no torque, so Statement I is true.', misconceptionId: 'l-changes' },
    ],
  }),
  match(33, 'moment-of-inertia', 'medium', {
    prompt: 'Each body in List I has mass M and radius R and is uniform. Match it, turning about the axis named, with its moment of inertia in List II.',
    listI: [
      { id: 'A', text: 'A thin ring, about a diameter' },
      { id: 'B', text: 'A solid sphere, about a diameter' },
      { id: 'C', text: 'A disc, about a diameter' },
      { id: 'D', text: 'A thin-walled hollow cylinder, about its own axis' },
    ],
    listII: [
      { id: '1', text: '¼MR²' },
      { id: '2', text: 'MR²' },
      { id: '3', text: '½MR²' },
      { id: '4', text: '(2/5)MR²' },
    ],
    options: [
      { id: 'a', pairs: { A: '2', B: '4', C: '1', D: '3' } },
      { id: 'b', pairs: { A: '1', B: '4', C: '3', D: '2' } },
      { id: 'c', pairs: { A: '3', B: '4', C: '1', D: '2' } },
      { id: 'd', pairs: { A: '3', B: '2', C: '1', D: '4' } },
    ],
    answer: 'c',
    conventions: [],
    hints: ['All the mass of the hollow cylinder is at the same distance R from its axis.', 'About a diameter, a ring or a disc has half its value about the central axis.'],
    working: [
      { title: 'About the central axis', text: 'Hollow cylinder: MR², D–2. A ring has MR² and a disc ½MR² about their central axes, so about a diameter the ring has ½MR², A–3, and the disc ¼MR², C–1.' },
      { title: 'Sphere', text: 'Solid sphere about a diameter: (2/5)MR², B–4.' },
    ],
    explanation: 'A–3, B–4, C–1, D–2.',
    errors: [
      { value: 'a', mistake: 'Used the ring’s value about its central axis', why: 'MR² for a ring is about the axis at right angles to its plane; about a diameter it is ½MR².', misconceptionId: 'axis-ignored' },
      { value: 'b', mistake: 'Swapped the ring and the disc', why: 'The ring has all its mass at the rim, so it has the larger value of the two about a diameter.', misconceptionId: 'bodies-mixed-up' },
      { value: 'd', mistake: 'Swapped the sphere and the hollow cylinder', why: 'Every particle of the hollow cylinder is at R from its axis, so it has the full MR²; much of the sphere is nearer its axis.', misconceptionId: 'bodies-mixed-up' },
    ],
  }),
  multi(34, 'rolling', 'complex', {
    prompt: 'A thin ring, a uniform disc and a uniform solid sphere have the same mass and the same radius. They are released from rest together at the top of a rough slope and roll down it without slipping. Which of these are correct?',
    options: [
      { id: 'a', text: 'The solid sphere reaches the bottom first.' },
      { id: 'b', text: 'All three have the same total kinetic energy at the bottom.' },
      { id: 'c', text: 'The ring has the greatest translational kinetic energy at the bottom.' },
      { id: 'd', text: 'The ring has the greatest kinetic energy of rotation at the bottom.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['Take the bottom of the slope as the zero of gravitational potential energy.'],
    hints: ['Friction does no work here, so each body turns the same mgh into kinetic energy.', 'The acceleration is g sin θ/(1 + β), with β = I/mR².'],
    working: [
      { title: 'a and b', text: 'a = g sin θ/(1 + β) is greatest for the smallest β, the sphere’s 2/5 (a true). Each body turns the same mgh into kinetic energy (b true).' },
      { title: 'c and d', text: 'The share in rotation is β/(1 + β): ½ for the ring, 1/3 for the disc, 2/7 for the sphere. The ring has the most rotational energy (d true) and so the least translational energy (c false).' },
    ],
    explanation: 'The total is the same; the shape decides how it is shared.',
    errors: [{ value: 'c', mistake: 'Gave the ring the most energy of both kinds', why: 'The total is the same for all three, so the body with the most rotational energy has the least translational energy.', misconceptionId: 'same-translation' }],
  }),
  mcq(
    35,
    'rolling',
    'entrance',
    {
      prompt: 'A wheel rolls without slipping along a level road, its centre moving at speed v. A point on the rim is in front of the centre and above it, and the radius to it makes 60° with the upward vertical. What is the speed of this point relative to the road?',
      options: [
        { id: 'a', text: '√3 v' },
        { id: 'b', text: 'v' },
        { id: 'c', text: '2v' },
        { id: 'd', text: '√2 v' },
      ],
      answer: 'a',
      hints: ['Add two velocities: that of the centre, and that of the point as it turns about the centre.', 'Each has size v. The turning velocity is at right angles to the radius: what angle does it make with the forward direction?'],
      working: [
        { title: 'Two velocities', text: 'Forward: v. Turning: ωR = v, along the tangent. At the top the tangent points forward; at a point 60° from the top it points 60° below the forward direction.' },
        { title: 'Add as vectors', text: '$\\sqrt{v^2 + v^2 + 2v^2\\cos60^\\circ} = \\sqrt{3v^2} = \\sqrt{3}\\,v$.' },
      ],
      explanation: 'The same rule gives 2v at the top, where the angle is 0°, and 0 at the contact point, where it is 180°.',
      errors: [
        { value: 'b', mistake: 'Gave the speed of the centre', why: 'Every point of the rim also turns about the centre at ωR = v; this must be added as a vector.', misconceptionId: 'all-points-same', key: true },
        { value: 'c', mistake: 'Added the two speeds as numbers', why: 'v + v = 2v is right only at the top, where both velocities point forward; here they are 60° apart.', misconceptionId: 'speeds-added' },
        { value: 'd', mistake: 'Took the two velocities as being at right angles', why: '√(v² + v²) = √2 v holds only for a point level with the centre; here the angle between them is 60°.', misconceptionId: 'right-angles-assumed' },
      ],
    },
    JEE_ADV,
  ),
  mcq(
    36,
    'axes-theorems',
    'entrance',
    {
      prompt: 'Which of these uses of the axes theorems is correct?',
      options: [
        { id: 'a', text: 'For a flat square plate, adding its moments of inertia about two axes at right angles in its plane, to get that about the axis at right angles to the plane through the point where they cross.' },
        { id: 'b', text: 'For a solid cube, adding its moments of inertia about two axes at right angles through its centre, to get that about the third axis at right angles to both.' },
        { id: 'c', text: 'For a rod, adding Md² to its moment of inertia about an axis through one end, to get that about any other parallel axis a distance d away.' },
        { id: 'd', text: 'Refusing to use the parallel axes theorem for a solid sphere, because that theorem holds only for flat bodies.' },
      ],
      answer: 'a',
      hints: ['One theorem needs a flat body; the other needs an axis through the centre of mass.'],
      working: [{ title: 'Conditions', text: 'Perpendicular axes: only for flat bodies, where r² = x² + y². Parallel axes: any body, but the first axis must pass through the centre of mass.' }],
      explanation: 'Check the condition of a theorem before using it.',
      errors: [
        { value: 'b', mistake: 'Used the perpendicular axes theorem for a solid body', why: 'The points of a cube also have a height z, so r² is not x² + y² for every axis: the sum of the two is too large.', misconceptionId: 'perpendicular-any-body', key: true },
        { value: 'c', mistake: 'Started the parallel axes theorem from an axis not through the centre of mass', why: 'I = I_cm + Md² starts from the axis through the centre of mass; from one end, go through the middle first.', misconceptionId: 'not-cm-axis' },
        { value: 'd', mistake: 'Swapped the conditions of the two theorems', why: 'It is the perpendicular axes theorem that needs a flat body; the parallel axes theorem holds for any body.', misconceptionId: 'theorems-mixed-up' },
      ],
    },
    ENTRANCE,
  ),
];
