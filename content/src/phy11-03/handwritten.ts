import type { ArQuestion, CaseStudy, ExamTag, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-3 Motion in a Plane: qualitative MCQs and assertion–reason items on vectors, the two
 * products, motion in a plane, projectiles and circular motion; the four derivations the board asks (resultant,
 * parabola, T–H–R, centripetal acceleration) as long answers with marks per point; the parabola's derivation in
 * order; a case study on a park fountain (three 1-mark MCQs); and the Phase B entrance kinds (integer, Statement I/II,
 * match, one-or-more-correct). Class XI board items carry cbse11. Relative velocity in a plane is entrance form and
 * carries no cbse11. g = 9.8 m/s² unless the item says otherwise. Original wording (ADR 0005).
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

const FOUNTAIN: CaseStudy = {
  id: 'cs-park-fountain',
  title: 'The fountain in the park',
  text: 'A new fountain in a city park has nozzles set in the ground. Each nozzle throws a jet of water at 14 m/s, 60° above the horizontal, onto the level paving around it. Treat each drop of water as a projectile, take g = 9.8 m/s² and ignore air resistance. The gardener, Nandini, later wants some jets to rise less high without changing where they land or how fast the water leaves the nozzles.',
};

const G_NOTE = 'Take g = 9.8 m/s² and ignore air resistance.';

export const handwritten: Question[] = [
  mcq(1, 'scalars-vectors', 'foundation', {
    prompt: 'Which of these is a vector quantity?',
    options: [
      { id: 'a', text: 'The velocity of a bus' },
      { id: 'b', text: 'The speed of a bus' },
      { id: 'c', text: 'The electric current in a wire' },
      { id: 'd', text: 'The temperature on a winter night in Leh' },
    ],
    answer: 'a',
    hints: ['A vector needs a direction and must add by the triangle law.'],
    working: [{ title: 'Reason', text: 'Velocity has a size and a direction and adds as a vector. Speed is its size alone; current adds as a number at a junction; a temperature below zero is still just a number.' }],
    explanation: 'A direction in everyday speech is not enough: the quantity must also add like arrows.',
    errors: [
      { value: 'b', mistake: 'Took speed for a vector', why: 'Speed is the size of the velocity, with no direction.', misconceptionId: 'speed-is-vector', key: true },
      { value: 'c', mistake: 'Took current for a vector', why: 'Currents meeting at a junction add as numbers, not by the triangle law.', misconceptionId: 'current-is-vector' },
      { value: 'd', mistake: 'Thought a negative value makes a vector', why: '−10 °C is a number below zero, with no direction.', misconceptionId: 'negative-means-scalar' },
    ],
  }),
  ar(2, 'scalars-vectors', {
    assertion: 'The size of a body’s displacement can never be more than the distance it travels.',
    reason: 'The displacement is the straight line from the starting point to the end point, and a straight line is the shortest path between two points.',
    answer: 'A',
    hints: ['Compare a winding path with the straight line between its ends.'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: any path between two points is at least as long as the straight line joining them.' }],
    explanation: 'Distance equals the size of the displacement only for motion in one straight line without turning back.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'It is exactly because the displacement is the shortest line that it cannot exceed the distance.', misconceptionId: 'displacement-is-path', key: true },
      { value: 'D', mistake: 'Thought displacement can be larger', why: 'No path between two points is shorter than the straight line.', misconceptionId: 'displacement-is-path' },
    ],
  }),
  mcq(3, 'scalars-vectors', 'foundation', {
    prompt: 'Car P drives at 60 km/h due north on one road, car Q at 60 km/h due north on a parallel road 2 km away, and car S at 60 km/h due south. Which velocities are equal?',
    options: [
      { id: 'a', text: 'Those of P and Q only' },
      { id: 'b', text: 'All three' },
      { id: 'c', text: 'None, because the cars are on different roads' },
      { id: 'd', text: 'Those of P and S only' },
    ],
    answer: 'a',
    hints: ['Equal vectors have the same size and the same direction; where they are does not matter.'],
    working: [{ title: 'Reason', text: 'P and Q have the same speed and the same direction: equal velocities. S has the same speed but the opposite direction.' }],
    explanation: 'A vector can be moved parallel to itself without changing it.',
    errors: [
      { value: 'b', mistake: 'Matched the speeds only', why: 'S points the other way, so its velocity is different.', misconceptionId: 'equal-by-magnitude', key: true },
      { value: 'c', mistake: 'Required the same starting point', why: 'Equal vectors may be drawn anywhere; only size and direction matter.', misconceptionId: 'equal-needs-same-place' },
      { value: 'd', mistake: 'Paired opposite velocities', why: 'Opposite directions make the velocities unequal, even with equal speeds.', misconceptionId: 'equal-by-magnitude' },
    ],
  }),
  mcq(4, 'vector-algebra', 'practice', {
    prompt: 'Which of these is the same vector as A − B?',
    options: [
      { id: 'a', text: 'A + (−B)' },
      { id: 'b', text: 'B − A' },
      { id: 'c', text: '−A − B' },
      { id: 'd', text: 'The number |A| − |B|' },
    ],
    answer: 'a',
    hints: ['Subtracting a vector means adding its reverse.'],
    working: [{ title: 'Reason', text: 'By definition A − B = A + (−B). B − A is the reverse of A − B, and −A − B reverses A as well.' }],
    explanation: 'Subtraction is addition of the reversed vector, so its order matters.',
    errors: [
      { value: 'b', mistake: 'Thought subtraction commutes', why: 'B − A = −(A − B): the same size, the opposite direction.', misconceptionId: 'subtraction-commutes', key: true },
      { value: 'c', mistake: 'Put the minus sign on both vectors', why: 'Only B is reversed; A stays as it is.', misconceptionId: 'negative-scalar-direction' },
      { value: 'd', mistake: 'Subtracted the sizes', why: 'The difference of two vectors is a vector, found head to tail, not a difference of numbers.', misconceptionId: 'magnitudes-add' },
    ],
  }),
  ar(5, 'vector-algebra', {
    assertion: 'Two forces of 3 N and 4 N acting at a point can have a resultant of 1 N.',
    reason: 'The resultant of two vectors is always larger than each of them.',
    answer: 'C',
    hints: ['What happens when the two forces are opposite?'],
    working: [{ title: 'Judge each', text: 'A is true: opposite forces give 4 − 3 = 1 N. R is false: the resultant can be smaller than either force, down to |A − B|.' }],
    explanation: 'The resultant lies between |A − B| and A + B.',
    errors: [
      { value: 'D', mistake: 'Thought a 1 N resultant is impossible', why: 'R is rightly false, but A is true: opposite forces give 4 − 3 = 1 N, the smallest resultant.', misconceptionId: 'resultant-bounds', key: true },
      { value: 'A', mistake: 'Accepted both', why: 'R is false: a resultant of 1 N is smaller than both forces.', misconceptionId: 'resultant-bounds' },
    ],
  }),
  mcq(6, 'resolution', 'foundation', {
    prompt: 'What is the unit vector along $\\vec{A} = 6\\hat{i} - 8\\hat{j}$?',
    options: [
      { id: 'a', text: '0.6î − 0.8ĵ' },
      { id: 'b', text: '(6î − 8ĵ)/14' },
      { id: 'c', text: '(6î − 8ĵ)/100' },
      { id: 'd', text: 'î − ĵ' },
    ],
    answer: 'a',
    hints: ['Divide the vector by its own magnitude.'],
    working: [{ title: 'Magnitude', text: '$A = \\sqrt{6^2 + 8^2} = 10$, so $\\hat{A} = \\dfrac{6\\hat{i} - 8\\hat{j}}{10} = 0.6\\hat{i} - 0.8\\hat{j}$.' }],
    explanation: 'Check: $0.6^2 + 0.8^2 = 1$.',
    errors: [
      { value: 'b', mistake: 'Divided by the sum of the components', why: 'The magnitude is √(6² + 8²) = 10, not 6 + 8.', misconceptionId: 'components-add', key: true },
      { value: 'c', mistake: 'Divided by A² instead of A', why: '6² + 8² = 100 is A²; take the square root.', misconceptionId: 'forgot-root' },
      { value: 'd', mistake: 'Gave each component the size 1', why: 'î − ĵ has magnitude √2; a unit vector has magnitude 1.', misconceptionId: 'unit-vector-size' },
    ],
  }),
  long(7, 'resolution', 'easy', {
    prompt: 'A tow rope pulls a stalled scooter with a force of 60 N at 30° above the horizontal. Find the horizontal and vertical components of the pull, and show that they make up the 60 N force. (2 marks)',
    hints: ['The angle is measured from the horizontal.'],
    working: [{ title: 'Points', text: 'Horizontal component; vertical component; recombine.' }],
    explanation: 'The two components are at right angles, so they recombine by Pythagoras.',
    model: [
      { text: 'Horizontal: F cos 30° = 60 × 0.866 = 52.0 N.', marks: 0.5 },
      { text: 'Vertical: F sin 30° = 60 × 0.5 = 30.0 N.', marks: 0.5 },
      { text: 'Check: √(52.0² + 30.0²) = √3604 ≈ 60.0 N, the whole force.', marks: 1 },
    ],
  }),
  long(8, 'analytical-addition', 'medium', {
    prompt: 'Two vectors A and B act at a point with an angle θ between them. Using the parallelogram law, derive the magnitude of their resultant and the angle it makes with A. (4 marks)',
    hints: ['Drop a perpendicular from the end of the diagonal onto A extended.'],
    working: [{ title: 'Points', text: 'Diagram; sides of the right triangle; R²; tan α.' }],
    explanation: 'The right triangle with sides A + B cos θ and B sin θ gives both results.',
    model: [
      { text: 'Diagram: A along OP, B along OQ at θ; parallelogram OPSQ with diagonal OS = R; perpendicular SN onto OP extended.', marks: 1 },
      { text: 'PN = B cos θ and SN = B sin θ, so ON = A + B cos θ.', marks: 1 },
      { text: 'R² = (A + B cos θ)² + (B sin θ)², so R = √(A² + B² + 2AB cos θ).', marks: 1 },
      { text: 'tan α = SN/ON = B sin θ/(A + B cos θ), with α the angle between R and A.', marks: 1 },
    ],
  }),
  mcq(9, 'analytical-addition', 'practice', {
    prompt: 'Forces of 3 N and 5 N act at a point and their resultant is 7 N. What is the angle between the two forces?',
    options: [
      { id: 'a', text: '60°' },
      { id: 'b', text: '120°' },
      { id: 'c', text: '90°' },
      { id: 'd', text: '0°' },
    ],
    answer: 'a',
    hints: ['R² = A² + B² + 2AB cos θ: solve for cos θ.'],
    working: [{ title: 'Solve', text: '$49 = 9 + 25 + 30\\cos\\theta$, so $\\cos\\theta = 0.5$ and $\\theta = 60^\\circ$.' }],
    explanation: 'A resultant larger than √(3² + 5²) ≈ 5.8 N means the forces lean together, at less than 90°.',
    errors: [
      { value: 'b', mistake: 'Wrote −2AB cos θ', why: 'With θ the angle between the forces, the term is +2AB cos θ, which gives cos θ = +0.5.', misconceptionId: 'cosine-sign', key: true },
      { value: 'c', mistake: 'Assumed the forces are at right angles', why: 'At 90° the resultant would be √34 ≈ 5.8 N, not 7 N.', misconceptionId: 'ignored-angle' },
      { value: 'd', mistake: 'Took the forces as parallel', why: 'Parallel forces would give 3 + 5 = 8 N.', misconceptionId: 'added-magnitudes' },
    ],
  }),
  ar(10, 'analytical-addition', {
    assertion: 'Two vectors of different magnitudes can never add up to the null vector.',
    reason: 'The magnitude of the resultant of two vectors A and B is never less than |A − B|.',
    answer: 'A',
    hints: ['What is the smallest the resultant can be?'],
    working: [{ title: 'Judge each', text: 'R is true: the smallest resultant comes when the vectors are opposite, |A − B|. For A ≠ B this is more than zero, so A is true and R explains it.' }],
    explanation: 'Only equal and opposite vectors cancel completely.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'Because R ≥ |A − B| > 0 for unequal sizes, the sum cannot be zero: R is the reason.', misconceptionId: 'subtracted-magnitudes', key: true },
      { value: 'D', mistake: 'Thought unequal vectors can cancel', why: 'Opposed, they still leave |A − B|.', misconceptionId: 'subtracted-magnitudes' },
    ],
  }),
  ar(11, 'scalar-product', {
    assertion: 'The scalar product of two vectors can be negative.',
    reason: 'A·B = AB cos θ, and cos θ is negative for θ between 90° and 180°.',
    answer: 'A',
    hints: ['Think of the sign of cos θ.'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: vectors more than 90° apart have a negative scalar product. Work done by friction on a sliding block is an example.' }],
    explanation: 'The sign of A·B tells whether the angle is below, at or above 90°.',
    errors: [
      { value: 'D', mistake: 'Thought a product of sizes cannot be negative', why: 'The sizes are positive, but cos θ can be negative.', misconceptionId: 'dot-ignores-angle', key: true },
      { value: 'B', mistake: 'Missed the link', why: 'The negative cosine is exactly why the product can be negative.', misconceptionId: 'dot-ignores-angle' },
    ],
  }),
  mcq(12, 'scalar-product', 'practice', {
    prompt: 'A force $\\vec{F} = (3\\hat{i} + 4\\hat{j})$ N moves a box through a displacement $\\vec{d} = (2\\hat{i} - \\hat{j})$ m. How much work does the force do?',
    options: [
      { id: 'a', text: '2 J' },
      { id: 'b', text: '10 J' },
      { id: 'c', text: '11 J' },
      { id: 'd', text: '(6î − 4ĵ) J' },
    ],
    answer: 'a',
    hints: ['W = F·d = F_xd_x + F_yd_y.'],
    working: [{ title: 'Work', text: '$W = (3)(2) + (4)(-1) = 6 - 4 = 2$ J.' }],
    explanation: 'Part of the force acts against the motion along y, so the work is small.',
    errors: [
      { value: 'b', mistake: 'Dropped the minus sign of d_y', why: 'The ĵ term is 4 × (−1) = −4.', misconceptionId: 'dot-sign-slip', key: true },
      { value: 'c', mistake: 'Multiplied the sizes', why: '|F||d| = 5 × √5 ≈ 11 J leaves out the angle between them.', misconceptionId: 'dot-ignores-angle' },
      { value: 'd', mistake: 'Gave a vector', why: 'The scalar product, and so work, is a number.', misconceptionId: 'dot-is-vector' },
    ],
  }),
  mcq(13, 'vector-product', 'practice', {
    prompt: 'Two non-zero vectors have A × B = 0. What can the angle between them be?',
    options: [
      { id: 'a', text: 'Either 0° or 180°' },
      { id: 'b', text: 'Only 90°' },
      { id: 'c', text: 'Only 0°' },
      { id: 'd', text: 'Only 180°' },
    ],
    answer: 'a',
    hints: ['|A × B| = AB sin θ.'],
    working: [{ title: 'Reason', text: 'With A and B non-zero, AB sin θ = 0 needs sin θ = 0: θ = 0° (parallel) or 180° (opposite).' }],
    explanation: 'Any two vectors along one line have a zero vector product.',
    errors: [
      { value: 'b', mistake: 'Used the condition for a zero scalar product', why: 'A·B = 0 at 90°; A × B is largest there.', misconceptionId: 'dot-for-cross', key: true },
      { value: 'c', mistake: 'Forgot opposite vectors', why: 'sin 180° = 0 as well.', misconceptionId: 'antiparallel-missed' },
      { value: 'd', mistake: 'Forgot parallel vectors', why: 'sin 0° = 0: parallel vectors also give zero.', misconceptionId: 'antiparallel-missed' },
    ],
  }),
  ar(14, 'vector-product', {
    assertion: 'For any two vectors, A × B = −(B × A).',
    reason: 'Swapping the order makes the fingers of the right hand curl the other way, so the thumb points the opposite way while the magnitude AB sin θ is unchanged.',
    answer: 'A',
    hints: ['Use the right-hand rule both ways round.'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: the size is the same and the direction reverses.' }],
    explanation: 'The vector product is anti-commutative.',
    errors: [
      { value: 'D', mistake: 'Thought the vector product commutes', why: 'Only the scalar product commutes; the cross product changes sign.', misconceptionId: 'cross-commutes', key: true },
      { value: 'B', mistake: 'Missed the link', why: 'The reversed curl is exactly why the direction flips.', misconceptionId: 'cross-commutes' },
    ],
  }),
  long(15, 'vector-product', 'easy', {
    prompt: 'State three differences between the scalar product and the vector product of two vectors A and B. (3 marks)',
    hints: ['Compare the kind of result, the trigonometric factor and the effect of swapping the order.'],
    working: [{ title: 'Points', text: 'Kind of result; cos θ against sin θ; order.' }],
    explanation: 'The two products are built for different jobs: one measures how much two vectors line up, the other how much they spread apart.',
    model: [
      { text: 'A·B is a scalar; A × B is a vector, at right angles to both A and B.', marks: 1 },
      { text: 'A·B = AB cos θ is largest for parallel vectors and zero for perpendicular ones; |A × B| = AB sin θ is zero for parallel vectors and largest for perpendicular ones.', marks: 1 },
      { text: 'A·B = B·A (commutative), but A × B = −B × A (anti-commutative).', marks: 1 },
    ],
  }),
  mcq(16, 'plane-kinematics', 'practice', {
    prompt: 'The position of a particle is $\\vec{r} = (2t^3)\\hat{i} + (5t)\\hat{j}$ m, with t in seconds. What is its acceleration at t = 1 s?',
    options: [
      { id: 'a', text: '12î m/s²' },
      { id: 'b', text: '6î m/s²' },
      { id: 'c', text: '(6î + 5ĵ) m/s²' },
      { id: 'd', text: '(12î + 5ĵ) m/s²' },
    ],
    answer: 'a',
    hints: ['Differentiate twice: v = dr/dt, then a = dv/dt.'],
    working: [
      { title: 'Velocity', text: '$\\vec{v} = 6t^2\\hat{i} + 5\\hat{j}$ m/s.' },
      { title: 'Acceleration', text: '$\\vec{a} = 12t\\,\\hat{i}$; at $t = 1$ s, $\\vec{a} = 12\\hat{i}$ m/s².' },
    ],
    explanation: 'The steady y-motion has no acceleration; only the x-motion speeds up.',
    errors: [
      { value: 'b', mistake: 'Differentiated 6t² as 6t', why: 'd(6t²)/dt = 12t.', misconceptionId: 'derivative-slip', key: true },
      { value: 'c', mistake: 'Gave the velocity at t = 1 s', why: '6î + 5ĵ is dr/dt; the acceleration is the next derivative.', misconceptionId: 'velocity-for-accel' },
      { value: 'd', mistake: 'Kept the y-velocity in the acceleration', why: 'The y-velocity 5 m/s is constant, so its derivative is zero.', misconceptionId: 'velocity-for-accel' },
    ],
  }),
  long(17, 'constant-acceleration', 'medium', {
    prompt: 'A particle moves in a plane with a constant acceleration a, starting from position r₀ with velocity v₀ at t = 0. Show that v = v₀ + at and r = r₀ + v₀t + ½at², and write both in component form. (3 marks)',
    hints: ['Start from a = dv/dt with a constant.', 'The average velocity over the interval is (v₀ + v)/2 when a is constant.'],
    working: [{ title: 'Points', text: 'Velocity from a constant; displacement from the average velocity; components.' }],
    explanation: 'Each component obeys the straight-line equations, joined only by t.',
    model: [
      { text: 'a is constant, so the change of velocity in time t is at: v = v₀ + at.', marks: 1 },
      { text: 'v changes uniformly, so the average velocity is (v₀ + v)/2 and r − r₀ = ½(v₀ + v)t = v₀t + ½at².', marks: 1 },
      { text: 'Components: v_x = v₀ₓ + aₓt, x = x₀ + v₀ₓt + ½aₓt², and the same for y with v₀ᵧ and aᵧ.', marks: 1 },
    ],
  }),
  ar(18, 'projectile', {
    assertion: 'With air resistance ignored, the horizontal component of a projectile’s velocity stays the same throughout its flight.',
    reason: 'The only force on the projectile, its weight, acts vertically, so there is no horizontal acceleration.',
    answer: 'A',
    hints: ['Which way does gravity act?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: with no horizontal force there is no horizontal acceleration.' }],
    explanation: 'Horizontal and vertical motions are independent; only the vertical one is accelerated.',
    errors: [
      { value: 'D', mistake: 'Thought the horizontal speed falls', why: 'Without air resistance nothing acts sideways on the projectile.', misconceptionId: 'horizontal-slows', key: true },
      { value: 'B', mistake: 'Missed the link', why: 'The vertical direction of the weight is exactly why the horizontal velocity stays fixed.', misconceptionId: 'horizontal-slows' },
    ],
  }),
  mcq(19, 'projectile', 'foundation', {
    prompt: 'From the same height above a level floor, Rohan drops one coin and, at the same instant, flicks an identical coin off the table horizontally. Ignoring air resistance, which lands first?',
    options: [
      { id: 'a', text: 'Both land at the same time' },
      { id: 'b', text: 'The dropped coin' },
      { id: 'c', text: 'The flicked coin' },
      { id: 'd', text: 'It depends on how hard the coin is flicked' },
    ],
    answer: 'a',
    hints: ['What is the vertical velocity of each coin at the start?'],
    working: [{ title: 'Reason', text: 'Both start with zero vertical velocity and fall with acceleration g, so both take √(2h/g). The flick only adds a horizontal motion.' }],
    explanation: 'The vertical motion does not depend on the horizontal one.',
    errors: [
      { value: 'b', mistake: 'Thought the horizontal motion delays the fall', why: 'Horizontal and vertical motions are independent.', misconceptionId: 'heavier-falls-faster', key: true },
      { value: 'c', mistake: 'Thought the flicked coin falls faster', why: 'It has no extra downward velocity at the start.', misconceptionId: 'heavier-falls-faster' },
      { value: 'd', mistake: 'Linked the fall time to the horizontal speed', why: 'A harder flick sends the coin farther, in the same time.', misconceptionId: 'heavier-falls-faster' },
    ],
  }),
  long(20, 'projectile', 'medium', {
    prompt: 'A projectile is launched with speed u at angle θ above the horizontal. Ignoring air resistance, show that its path is a parabola. (3 marks)',
    hints: ['Write x(t) and y(t), then eliminate t.'],
    working: [{ title: 'Points', text: 'Axes and components; x(t); y(t); eliminate t; parabola.' }],
    explanation: 'Steady horizontal motion and uniformly accelerated vertical motion together make a parabola.',
    model: [
      { text: 'Origin at the launch point, x horizontal, y up; uₓ = u cos θ, uᵧ = u sin θ, aₓ = 0, aᵧ = −g.', marks: 0.5 },
      { text: 'x = (u cos θ)t, so t = x/(u cos θ).', marks: 1 },
      { text: 'y = (u sin θ)t − ½gt².', marks: 0.5 },
      { text: 'Substituting: y = x tan θ − g x²/(2u² cos² θ), of the form y = ax − bx², a parabola.', marks: 1 },
    ],
  }),
  long(21, 'projectile-range', 'complex', {
    prompt: 'For a projectile launched from level ground with speed u at angle θ above the horizontal, derive (a) the time of flight, (b) the greatest height and (c) the horizontal range. (d) Show that the range is greatest at θ = 45°. Ignore air resistance. (5 marks)',
    hints: ['Time of flight: y = 0 again. Greatest height: v_y = 0. Range: horizontal speed × time of flight.'],
    working: [{ title: 'Points', text: 'T; H; R; maximum at 45°.' }],
    explanation: 'All three follow from treating the horizontal and vertical motions separately.',
    model: [
      { text: 'Back at y = 0: (u sin θ)T − ½gT² = 0, so T = 2u sin θ/g.', marks: 1 },
      { text: 'At the top v_y = 0: 0 = u² sin² θ − 2gH, so H = u² sin² θ/(2g).', marks: 1 },
      { text: 'R = (u cos θ)T = 2u² sin θ cos θ/g.', marks: 1 },
      { text: 'Using 2 sin θ cos θ = sin 2θ: R = u² sin 2θ/g.', marks: 1 },
      { text: 'sin 2θ is at most 1, when 2θ = 90°: so R is greatest, u²/g, at θ = 45°.', marks: 1 },
    ],
  }),
  order(22, 'projectile', 3, {
    prompt: 'Put the steps that show a projectile’s path is a parabola in order.',
    items: [
      { id: 'axes', text: 'Take the launch point as origin, x horizontal and y up; resolve u into u cos θ and u sin θ.' },
      { id: 'x', text: 'With no horizontal acceleration, x = (u cos θ)t, so t = x/(u cos θ).' },
      { id: 'y', text: 'With acceleration g downwards, y = (u sin θ)t − ½gt².' },
      { id: 'eliminate', text: 'Put t = x/(u cos θ) into the equation for y: y = x tan θ − g x²/(2u² cos² θ).' },
      { id: 'parabola', text: 'This has the form y = ax − bx² with a and b constant: a parabola.' },
    ],
    answer: ['axes', 'x', 'y', 'eliminate', 'parabola'],
    hints: ['Set up, the two motions, eliminate the time, conclude.'],
    working: [{ title: 'Order', text: 'Axes and components; horizontal motion; vertical motion; eliminate t; recognise the parabola.' }],
    explanation: 'The time is the link between the two motions, so it is eliminated last.',
    errors: [
      { value: 'eliminate', mistake: 'Eliminated t before writing both motions', why: 't can only be eliminated once x(t) and y(t) are written down.', misconceptionId: 'derivation-order' },
      { value: 'parabola', mistake: 'Stated the conclusion first', why: 'The parabola follows from the equation; it is the last step.', misconceptionId: 'derivation-order' },
    ],
  }),
  ar(23, 'projectile-range', {
    assertion: 'Two stones thrown with the same speed, at 25° and at 65° above the horizontal, land at the same distance on level ground.',
    reason: 'The range depends on sin 2θ, and sin 50° = sin 130°.',
    answer: 'A',
    hints: ['Work out 2θ for each angle.'],
    working: [{ title: 'Judge each', text: '2θ is 50° and 130°, whose sines are equal, so both ranges are u² sin 50°/g. Both statements are true and R explains A.' }],
    explanation: 'Angles that add up to 90° give the same range.',
    errors: [
      { value: 'D', mistake: 'Thought the steeper throw goes farther', why: 'The steeper throw rises higher, but the sin 2θ values are equal.', misconceptionId: 'steeper-farther', key: true },
      { value: 'B', mistake: 'Missed the link', why: 'Equal values of sin 2θ are exactly why the ranges are equal.', misconceptionId: 'single-angle' },
    ],
  }),
  mcq(24, 'projectile', 'practice', {
    prompt: 'A ball is thrown at 19.6 m/s, 30° above the horizontal, on level ground. For how long is it in the air?',
    conventions: [G_NOTE],
    options: [
      { id: 'a', text: '2.0 s' },
      { id: 'b', text: '1.0 s' },
      { id: 'c', text: '3.5 s' },
      { id: 'd', text: '4.0 s' },
    ],
    answer: 'a',
    hints: ['T = 2u sin θ/g.'],
    working: [{ title: 'Time of flight', text: '$T = \\dfrac{2\\times19.6\\times\\sin 30^\\circ}{9.8} = \\dfrac{19.6}{9.8} = 2.0$ s.' }],
    explanation: 'Only the vertical component, 9.8 m/s, matters for the time.',
    errors: [
      { value: 'b', mistake: 'Gave the time to the top', why: 'u sin θ/g = 1.0 s is only the rise; the fall takes as long again.', misconceptionId: 'time-to-top', key: true },
      { value: 'c', mistake: 'Used cos 30° for the vertical part', why: '2 × 19.6 × 0.866/9.8 = 3.5 s uses the horizontal component.', misconceptionId: 'sin-cos-swap' },
      { value: 'd', mistake: 'Used the whole speed upwards', why: '2 × 19.6/9.8 = 4.0 s is a vertical throw.', misconceptionId: 'ignored-angle' },
    ],
  }),
  mcq(25, 'circular-motion', 'foundation', {
    prompt: 'A stone whirled on a string moves in a horizontal circle at constant speed. Which way does its acceleration point at any instant?',
    options: [
      { id: 'a', text: 'Along the string, towards the centre of the circle' },
      { id: 'b', text: 'Along the tangent, in the direction of motion' },
      { id: 'c', text: 'Along the string, away from the centre' },
      { id: 'd', text: 'Nowhere: at constant speed there is no acceleration' },
    ],
    answer: 'a',
    hints: ['The velocity keeps turning towards the centre.'],
    working: [{ title: 'Reason', text: 'In uniform circular motion the change in velocity, and so the acceleration, points towards the centre: a = v²/R.' }],
    explanation: 'It is called centripetal, “centre-seeking”, acceleration.',
    errors: [
      { value: 'b', mistake: 'Put the acceleration along the velocity', why: 'The speed is not changing, so there is no acceleration along the tangent.', misconceptionId: 'accel-tangent', key: true },
      { value: 'c', mistake: 'Pointed it outwards', why: 'The stone feels pulled outwards, but its acceleration is inwards.', misconceptionId: 'accel-tangent' },
      { value: 'd', mistake: 'Said there is no acceleration', why: 'The direction of the velocity changes all the time.', misconceptionId: 'no-accel-uniform' },
    ],
  }),
  ar(26, 'circular-motion', {
    assertion: 'The magnitude of the acceleration of a body in uniform circular motion does not change.',
    reason: 'The acceleration of a body in uniform circular motion is a constant vector.',
    answer: 'C',
    hints: ['A vector is constant only if its direction is constant too.'],
    working: [{ title: 'Judge each', text: 'A is true: the size v²/R is fixed, since v and R are. R is false: the acceleration always points to the centre, so its direction turns as the body moves.' }],
    explanation: 'Constant size is not the same as a constant vector.',
    errors: [
      { value: 'A', mistake: 'Took a constant size for a constant vector', why: 'The direction of the acceleration changes all the way round, so R is false.', misconceptionId: 'accel-constant-vector', key: true },
      { value: 'B', mistake: 'Accepted the reason', why: 'R is false: the acceleration turns with the body, always towards the centre.', misconceptionId: 'accel-constant-vector' },
      { value: 'D', mistake: 'Thought the size changes because the direction does', why: 'Only the direction turns; v²/R stays fixed while v and R are fixed, so A is true.', misconceptionId: 'accel-constant-vector' },
    ],
  }),
  long(27, 'circular-motion', 'complex', {
    prompt: 'A body moves in a circle of radius R at constant speed v. Show that its acceleration is v²/R, directed towards the centre. (4 marks)',
    hints: ['Compare the triangle of position vectors with the triangle of velocity vectors at two nearby instants.'],
    working: [{ title: 'Points', text: 'Velocities at two instants; similar triangles; limit; direction.' }],
    explanation: 'The velocity turns through the same angle as the radius, which links the two triangles.',
    model: [
      { text: 'At P and P′, Δt apart, the velocities v and v′ have equal size v, each along the tangent, at right angles to its radius.', marks: 1 },
      { text: 'The angle between v and v′ equals the angle Δθ between the radii, so the velocity and position triangles are similar: |Δv|/v = |Δr|/R.', marks: 1 },
      { text: 'Dividing by Δt and letting Δt → 0, |Δr|/Δt → v, so a = |Δv|/Δt = v²/R.', marks: 1 },
      { text: 'In the limit Δv is perpendicular to v, along the radius towards the centre.', marks: 1 },
    ],
  }),
  mcq(28, 'circular-motion', 'practice', {
    prompt: 'The second hand of a wall clock is 1.5 cm long. What is the speed of its tip?',
    options: [
      { id: 'a', text: '1.57 × 10⁻³ m/s' },
      { id: 'b', text: '0.157 m/s' },
      { id: 'c', text: '2.50 × 10⁻⁴ m/s' },
      { id: 'd', text: '6.98 m/s' },
    ],
    answer: 'a',
    hints: ['The second hand turns once in 60 s: ω = 2π/60 rad/s.', 'v = ωR with R in metres.'],
    working: [
      { title: 'Angular speed', text: '$\\omega = \\dfrac{2\\pi}{60\\ \\text{s}} = 0.105$ rad/s.' },
      { title: 'Speed', text: '$v = \\omega R = 0.105\\times0.015 = 1.57\\times10^{-3}$ m/s.' },
    ],
    explanation: 'The tip goes 2π × 1.5 cm ≈ 9.4 cm in a minute.',
    errors: [
      { value: 'b', mistake: 'Left the radius in centimetres', why: '0.157 is the speed in cm/s; in m/s it is 1.57 × 10⁻³.', misconceptionId: 'cm-slip', key: true },
      { value: 'c', mistake: 'Left out 2π', why: 'R/T = 0.015/60 is not the speed; the tip goes 2πR in each turn.', misconceptionId: 'forgot-2pi' },
      { value: 'd', mistake: 'Divided ω by the radius', why: 'v = ωR, not ω/R.', misconceptionId: 'divided-radius' },
    ],
  }),
  mcq(
    29,
    'relative-velocity',
    'entrance',
    {
      prompt: 'Rain falls vertically at 8.0 m/s on a still day. Ishita walks due east at 6.0 m/s. How should the umbrella be held to keep the rain off?',
      options: [
        { id: 'a', text: 'Tilted towards the east, at 36.9° to the vertical' },
        { id: 'b', text: 'Tilted towards the east, at 53.1° to the vertical' },
        { id: 'c', text: 'Tilted towards the west, at 36.9° to the vertical' },
        { id: 'd', text: 'Upright, because the rain falls vertically' },
      ],
      answer: 'a',
      hints: ['Find the rain’s velocity relative to the walker: v_rain − v_walker.'],
      working: [
        { title: 'Relative velocity', text: 'Relative to Ishita the rain moves 6.0 m/s west and 8.0 m/s down: it comes from ahead and above.' },
        { title: 'Angle', text: '$\\tan\\theta = \\dfrac{6.0}{8.0} = 0.75$, so $\\theta = 36.9^\\circ$ from the vertical, tilted forward (east).' },
      ],
      explanation: 'The umbrella points into the rain as the walker sees it.',
      errors: [
        { value: 'b', mistake: 'Gave the angle with the horizontal', why: 'tan⁻¹(8/6) = 53.1° is measured from the horizontal.', misconceptionId: 'angle-from-horizontal', key: true },
        { value: 'c', mistake: 'Tilted it backwards', why: 'The rain seems to come from the front, the east.', misconceptionId: 'tilt-backwards' },
        { value: 'd', mistake: 'Ignored the walker’s own motion', why: 'What matters is the rain’s velocity relative to the walker.', misconceptionId: 'relative-sum' },
      ],
    },
    ENTRANCE,
  ),
  integer(30, 'projectile-range', 'medium', {
    prompt: 'A ball is struck from level ground with velocity $(15\\hat{i} + 20\\hat{j})$ m/s, where î is horizontal and ĵ vertically up. How far from the launch point does it land on the level ground, in metres?',
    answer: 60,
    unit: 'm',
    conventions: ['Take g = 10 m/s² and ignore air resistance.', 'Give a whole number of metres.'],
    hints: ['The vertical component gives the time of flight: T = 2u_y/g.', 'The horizontal component carries it: R = u_x T.'],
    working: [
      { title: 'Time of flight', text: '$T = \\dfrac{2\\times20}{10} = 4$ s.' },
      { title: 'Range', text: '$R = u_xT = 15\\times4 = 60$ m.' },
    ],
    explanation: 'Components make the projectile formulas unnecessary: time from u_y, distance from u_x.',
    errors: [
      { value: 30, mistake: 'Used the time to the top', why: 'The ball takes 2 s to rise and 2 s to fall: T = 4 s.', misconceptionId: 'range-half' },
      { value: 80, mistake: 'Multiplied the time by the vertical component', why: 'Distance along the ground comes from the horizontal component, 15 m/s.', misconceptionId: 'range-components-swapped' },
    ],
  }),
  statements(31, 'circular-motion', 'medium', {
    statements: ['A body in uniform circular motion has a constant velocity.', 'The centripetal acceleration of a body moving round a circle of radius R with angular speed ω is ω²R.'],
    answer: 'D',
    conventions: [],
    hints: ['Velocity is a vector: is its direction constant?', 'a = v²/R and v = ωR.'],
    working: [
      { title: 'Statement I', text: 'False: the speed is constant but the direction of the velocity keeps changing.' },
      { title: 'Statement II', text: 'True: $a = v^2/R = (\\omega R)^2/R = \\omega^2R$.' },
    ],
    explanation: 'Uniform circular motion has constant speed, not constant velocity.',
    errors: [
      { value: 'A', mistake: 'Took constant speed for constant velocity', why: 'The velocity turns with the body, so it is not constant.', misconceptionId: 'no-accel-uniform' },
      { value: 'C', mistake: 'Swapped the true and false statements', why: 'It is statement II that is true: ω²R follows from v²/R with v = ωR.', misconceptionId: 'accel-constant-vector' },
    ],
  }),
  match(32, 'projectile', 'medium', {
    prompt: 'For a projectile launched from level ground with speed u at angle θ above the horizontal, match each quantity in List I with its expression in List II.',
    listI: [
      { id: 'A', text: 'Time of flight' },
      { id: 'B', text: 'Greatest height' },
      { id: 'C', text: 'Horizontal range' },
      { id: 'D', text: 'Height y at horizontal distance x' },
    ],
    listII: [
      { id: '1', text: 'u² sin 2θ / g' },
      { id: '2', text: '2u sin θ / g' },
      { id: '3', text: 'x tan θ − g x² / (2u² cos² θ)' },
      { id: '4', text: 'u² sin² θ / (2g)' },
    ],
    options: [
      { id: 'a', pairs: { A: '2', B: '4', C: '1', D: '3' } },
      { id: 'b', pairs: { A: '2', B: '1', C: '4', D: '3' } },
      { id: 'c', pairs: { A: '4', B: '2', C: '1', D: '3' } },
      { id: 'd', pairs: { A: '1', B: '4', C: '2', D: '3' } },
    ],
    answer: 'a',
    conventions: [],
    hints: ['A time has u/g; a length has u²/g.', 'The height has sin² θ and 2g; the range has sin 2θ.'],
    working: [
      { title: 'Times and lengths', text: 'Only 2u sin θ/g has the unit of time: A–2. The path is the equation with x: D–3.' },
      { title: 'Height and range', text: 'H = u² sin² θ/(2g): B–4. R = u² sin 2θ/g: C–1.' },
    ],
    explanation: 'A–2, B–4, C–1, D–3.',
    errors: [
      { value: 'b', mistake: 'Swapped the greatest height and the range', why: 'The height has sin² θ and 2g; the range has sin 2θ and g.', misconceptionId: 'formula-swap' },
      { value: 'c', mistake: 'Swapped the time of flight and the greatest height', why: '2u sin θ/g has the unit of time; u² sin² θ/(2g) is a length.', misconceptionId: 'formula-swap' },
      { value: 'd', mistake: 'Swapped the time of flight and the range', why: 'u² sin 2θ/g is a length (m²/s² ÷ m/s² = m), not a time.', misconceptionId: 'formula-swap' },
    ],
  }),
  multi(33, 'projectile', 'complex', {
    prompt: 'A ball is launched with speed u at 30° above the horizontal from level ground, with air resistance ignored. Which of these are correct?',
    options: [
      { id: 'a', text: 'At the highest point its speed is u cos 30°, about 0.87u.' },
      { id: 'b', text: 'Its acceleration is g, vertically downwards, throughout the flight.' },
      { id: 'c', text: 'Launched at 60° with the same speed, it would land at the same distance.' },
      { id: 'd', text: 'Launched at 60° with the same speed, it would rise to the same greatest height.' },
    ],
    answer: ['a', 'b', 'c'],
    conventions: [],
    hints: ['Compare sin 2θ and sin² θ at 30° and 60°.'],
    working: [
      { title: 'a and b', text: 'At the top only u cos 30° is left; gravity gives g downwards all the way. Both true.' },
      { title: 'c and d', text: 'sin 60° = sin 120°, so the ranges are equal (c true). But sin² 60° = 0.75 against sin² 30° = 0.25: the 60° throw rises three times as high (d false).' },
    ],
    explanation: 'Complementary angles share the range, not the height or the time of flight.',
    errors: [{ value: 'd', mistake: 'Thought complementary angles give the same height too', why: 'H depends on sin² θ, which is three times larger at 60° than at 30°.', misconceptionId: 'complement-height' }],
  }),
  mcq(34, 'projectile', 'board', {
    case: FOUNTAIN,
    prompt: 'How high above the paving does each jet rise?',
    options: [
      { id: 'a', text: '7.5 m' },
      { id: 'b', text: '8.7 m' },
      { id: 'c', text: '15 m' },
      { id: 'd', text: '10 m' },
    ],
    answer: 'a',
    hints: ['H = u² sin² θ/(2g).'],
    working: [{ title: 'Height', text: '$H = \\dfrac{14^2\\times\\sin^2 60^\\circ}{2\\times9.8} = \\dfrac{196\\times0.75}{19.6} = 7.5$ m.' }],
    explanation: 'Only the vertical component, 14 sin 60° ≈ 12.1 m/s, lifts the water.',
    errors: [
      { value: 'b', mistake: 'Used sin θ instead of sin² θ', why: '196 × 0.866/19.6 ≈ 8.7 m; the height needs (u sin θ)².', misconceptionId: 'forgot-square-sin', key: true },
      { value: 'c', mistake: 'Left out the 2 in 2g', why: '196 × 0.75/9.8 = 15 m; H = u_y²/(2g).', misconceptionId: 'forgot-two' },
      { value: 'd', mistake: 'Used the whole speed upwards', why: '14²/19.6 = 10 m is a vertical jet.', misconceptionId: 'ignored-angle' },
    ],
  }, BOARD),
  mcq(35, 'projectile', 'board', {
    case: FOUNTAIN,
    prompt: 'For how long is each drop of water in the air?',
    options: [
      { id: 'a', text: '2.47 s' },
      { id: 'b', text: '1.24 s' },
      { id: 'c', text: '1.43 s' },
      { id: 'd', text: '2.86 s' },
    ],
    answer: 'a',
    hints: ['T = 2u sin θ/g.'],
    working: [{ title: 'Time of flight', text: '$T = \\dfrac{2\\times14\\times\\sin 60^\\circ}{9.8} = \\dfrac{24.2}{9.8} = 2.47$ s.' }],
    explanation: 'The rise and the fall take 1.24 s each.',
    errors: [
      { value: 'b', mistake: 'Gave the time to the top', why: '1.24 s is only the rise; the fall takes as long again.', misconceptionId: 'time-to-top', key: true },
      { value: 'c', mistake: 'Used cos 60° for the vertical part', why: '2 × 14 × 0.5/9.8 = 1.43 s uses the horizontal component.', misconceptionId: 'sin-cos-swap' },
      { value: 'd', mistake: 'Used the whole speed upwards', why: '2 × 14/9.8 = 2.86 s is a vertical jet.', misconceptionId: 'ignored-angle' },
    ],
  }, BOARD),
  mcq(36, 'projectile-range', 'board', {
    case: FOUNTAIN,
    prompt: 'At what angle should Nandini set some nozzles so that their jets land at the same place but rise less high?',
    options: [
      { id: 'a', text: '30°' },
      { id: 'b', text: '120°' },
      { id: 'c', text: '45°' },
      { id: 'd', text: '75°' },
    ],
    answer: 'a',
    hints: ['Which angle gives the same sin 2θ as 60°?'],
    working: [{ title: 'Same range', text: 'θ and 90° − θ give the same range: 90° − 60° = 30°. At 30°, sin² θ is a third of its value at 60°, so the jet rises only 2.5 m.' }],
    explanation: 'The flatter partner angle lands at the same place, lower and sooner.',
    errors: [
      { value: 'b', mistake: 'Used 180° − θ', why: '120° would point the jet backwards over the nozzle; the partner of 60° is 30°.', misconceptionId: 'complement-supplement', key: true },
      { value: 'c', mistake: 'Chose the angle of greatest range', why: 'At 45° the jet would land farther than at 60°, not at the same place.', misconceptionId: 'range-ignores-angle' },
      { value: 'd', mistake: 'Moved the angle further from 45° on the same side', why: '75° is further above 45° than 60° is, so it lands short and goes higher. The partner is as far below 45° as 60° is above it: 30°.', misconceptionId: 'mirror-slip' },
    ],
  }, BOARD),
];
