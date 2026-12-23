import type { ArQuestion, CaseStudy, ExamTag, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-7 Gravitation: qualitative MCQs and assertion–reason items on Kepler's laws, the law of
 * gravitation, shells, G, g and its changes, potential energy, potential, escape speed and satellites; the derivations
 * the board asks (the law of areas, weighing the Earth, g at a height, U = −GMm/r, the escape speed, v and T of a
 * satellite) as long answers with marks per point; g at a depth in order; a case study on a survey satellite (three
 * 1-mark MCQs); the Phase B entrance kinds (integer, Statement I/II, match, one-or-more-correct); and two entrance MCQs,
 * on the geostationary orbit and on a fall from a great height. Every item says whether a distance is from the centre or
 * from the surface, and where the zero of energy is. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
/** Geostationary orbits are named only by JEE Advanced (content-plan §3.1 row 7). */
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

const SURVEY: CaseStudy = {
  id: 'cs-survey-satellite',
  title: 'A satellite that watches the crops',
  text: 'A survey satellite of mass 200 kg photographs farm land from a circular orbit 1792 km above the surface of the Earth. Take the radius of the Earth as 6400 km and g = 9.8 m/s² at its surface. The distance of the satellite from the centre of the Earth is then 1.28 times the radius of the Earth.',
};

export const handwritten: Question[] = [
  mcq(1, 'kepler', 'foundation', {
    prompt: 'A comet goes round the Sun in a long, narrow ellipse. Where does it move fastest?',
    options: [
      { id: 'a', text: 'At its nearest point to the Sun' },
      { id: 'b', text: 'At its farthest point from the Sun' },
      { id: 'c', text: 'At the two points half-way between these' },
      { id: 'd', text: 'Nowhere: its speed is the same all the way round' },
    ],
    answer: 'a',
    hints: ['The line from the Sun sweeps out equal areas in equal times. Where is this line shortest?'],
    working: [{ title: 'Law of areas', text: 'Near the Sun the line is short, so the comet must cover a longer piece of its path to sweep out the same area in the same time.' }],
    explanation: 'At the nearest point r is least, and mvr is constant at the two ends, so v is greatest.',
    errors: [
      { value: 'b', mistake: 'Turned the law of areas round', why: 'Far from the Sun the line is long, so a short piece of path already sweeps out the same area: the comet is slowest there.', misconceptionId: 'speed-ratio-inverted' },
      { value: 'c', mistake: 'Put the Sun at the centre of the ellipse', why: 'The Sun is at a focus, near one end of the long axis; these two points are not the nearest to it.', misconceptionId: 'sun-at-centre' },
      { value: 'd', mistake: 'Used a steady speed, as in a circle', why: 'Equal areas in equal times do not mean equal lengths of path; only in a circle is the speed steady.', misconceptionId: 'constant-orbit-speed', key: true },
    ],
  }),
  ar(2, 'kepler', {
    assertion: 'The angular momentum of a planet about the Sun is constant.',
    reason: 'The gravitational force of the Sun on the planet points along the line joining them, so it has no torque about the Sun.',
    answer: 'A',
    hints: ['What changes the angular momentum of a body about a point?'],
    working: [{ title: 'Judge each', text: 'R is true: r and F lie along the same line, so r × F = 0. The rate of change of L is the torque, and this is zero, so L is constant: A is true because of R.' }],
    explanation: 'A central force cannot change the angular momentum about its centre.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'dL/dt = τ: it is exactly because the torque is zero that L is constant.', misconceptionId: 'no-force-equal-areas' },
      { value: 'D', mistake: 'Thought that the pull must change the angular momentum', why: 'A force acts, but without a torque about the Sun. It changes the momentum of the planet, not its angular momentum.', misconceptionId: 'no-force-equal-areas', key: true },
    ],
  }),
  long(3, 'kepler', 'medium', {
    prompt: 'State Kepler’s law of areas, and show that it follows from the conservation of angular momentum. (3 marks)',
    hints: ['Write the area swept in a short time as half of a vector product.', 'What is the torque of the Sun’s pull about the Sun?'],
    working: [{ title: 'Points', text: 'The law with the area as a vector product; the link with L; why L is constant.' }],
    explanation: 'The proof holds for any force that points towards a fixed centre, not only for 1/r².',
    model: [
      { text: 'Law: the line from the Sun to a planet sweeps out equal areas in equal times. In a short time Δt the planet moves vΔt, so the area swept is ΔA = ½(r × vΔt).', marks: 1 },
      { text: 'With v = p/m and L = r × p, ΔA/Δt = L/(2m), where m is the mass of the planet.', marks: 1 },
      { text: 'The Sun’s pull acts along the line joining the planet to the Sun, so its torque about the Sun is zero and L is constant. Hence ΔA/Δt is constant, which is the law.', marks: 1 },
    ],
  }),
  mcq(4, 'universal-law', 'foundation', {
    prompt: 'The mass of the Earth is about 80 times that of the Moon. How does the gravitational force of the Earth on the Moon compare with that of the Moon on the Earth?',
    options: [
      { id: 'a', text: 'The two forces have the same size.' },
      { id: 'b', text: 'The Earth’s pull on the Moon is about 80 times as large.' },
      { id: 'c', text: 'The Moon’s pull on the Earth is about 80 times as large.' },
      { id: 'd', text: 'Only the Earth pulls; the Moon is too light to pull it.' },
    ],
    answer: 'a',
    hints: ['Which masses are in F = Gm₁m₂/r²? Think of the third law too.'],
    working: [{ title: 'One product', text: 'Both forces are Gm₁m₂/r² with the same two masses and the same distance. They are an action–reaction pair.' }],
    explanation: 'The forces are equal; the accelerations are not, because the masses differ.',
    errors: [
      { value: 'b', mistake: 'Gave the heavier body the larger pull', why: 'Both masses are in both forces. The Moon is affected more only because its own mass is smaller.', misconceptionId: 'heavier-pulls-harder', key: true },
      { value: 'c', mistake: 'Gave the lighter body the larger force', why: 'By the third law the two forces are equal; it is the acceleration of the Moon that is about 80 times as large, and this is not a force.', misconceptionId: 'heavier-pulls-harder' },
      { value: 'd', mistake: 'Thought a light body does not pull a heavy one', why: 'Every body attracts every other. The Moon’s pull raises the tides in the Earth’s seas.', misconceptionId: 'light-body-no-pull' },
    ],
  }),
  ar(5, 'universal-law', {
    assertion: 'The gravitational force between two particles does not change when a third particle is placed between them.',
    reason: 'The gravitational force between two particles acts along the line joining them.',
    answer: 'B',
    hints: ['Judge each statement alone. Then ask whether the direction of a force tells you anything about a third body.'],
    working: [{ title: 'Judge each', text: 'A is true: each pair of particles attracts as if no others were there (superposition). R is true: it is part of the law. But a direction along the line does not explain why a third body has no effect.' }],
    explanation: 'The third particle adds its own pulls; it does not change the pull between the first two.',
    errors: [
      { value: 'A', mistake: 'Took a true statement about the direction as the reason', why: 'A follows from the principle of superposition, not from the direction of the force.', misconceptionId: 'true-not-reason', key: true },
      { value: 'D', mistake: 'Thought a body in between blocks the pull', why: 'Gravity acts through all bodies. A is true, and R is a part of the law.', misconceptionId: 'body-between-blocks' },
    ],
  }),
  mcq(6, 'universal-law', 'practice', {
    prompt: 'Four small spheres, each of mass M, are at the corners of a square of side a. A particle of mass m is at the centre of the square. One of the spheres is now taken away. What is the total gravitational force of the other three on the particle?',
    options: [
      { id: 'a', text: '2GMm/a², directed away from the empty corner' },
      { id: 'b', text: '2GMm/a², directed towards the empty corner' },
      { id: 'c', text: 'Zero' },
      { id: 'd', text: '6GMm/a², directed away from the empty corner' },
    ],
    answer: 'a',
    hints: ['Two of the three spheres are still opposite each other.', 'How far is a corner of the square from the centre?'],
    working: [
      { title: 'Cancel a pair', text: 'Two of the spheres are at opposite corners, so their pulls cancel. Only the sphere opposite the empty corner is left.' },
      { title: 'Its pull', text: 'It is half a diagonal away: $r = \\dfrac{a}{\\sqrt{2}}$ and $r^2 = \\dfrac{a^2}{2}$, so $F = \\dfrac{GMm}{a^2/2} = \\dfrac{2GMm}{a^2}$, towards that sphere.' },
    ],
    explanation: 'Before, all four pulls cancelled in pairs. Taking one away leaves its partner’s pull without a balance.',
    errors: [
      { value: 'b', mistake: 'Gave the force the wrong direction', why: 'What is left is the pull of the sphere opposite the empty corner, and it points towards that sphere.', misconceptionId: 'missing-mass-direction', key: true },
      { value: 'c', mistake: 'Thought the pulls still cancel', why: 'Two of them cancel, but the third has no partner any more.', misconceptionId: 'still-balanced' },
      { value: 'd', mistake: 'Added the three pulls as numbers', why: 'Each pull is 2GMm/a², but two of them point in opposite directions and cancel.', misconceptionId: 'forces-added-as-numbers' },
    ],
  }),
  mcq(7, 'shell-results', 'board', {
    prompt: 'A small body is moved from the centre of a thin uniform hollow sphere, through a tiny hole, to a place far outside. How does the gravitational force of the hollow sphere on it change?',
    conventions: ['Ignore the small effect of the hole.'],
    options: [
      { id: 'a', text: 'It is zero until the body is outside; there it is greatest just outside the sphere, and then falls as 1/r².' },
      { id: 'b', text: 'It grows steadily from zero to its greatest value at the sphere, and then falls as 1/r².' },
      { id: 'c', text: 'It is zero at the centre only; it pulls the body harder and harder towards the nearest part of the sphere.' },
      { id: 'd', text: 'It is zero everywhere, because the sphere is hollow.' },
    ],
    answer: 'a',
    hints: ['Use the two results for a uniform shell: one for inside, one for outside.'],
    working: [{ title: 'Two results', text: 'Inside, r less than R: no force at any point. Outside, r greater than R: F = GMm/r², as if all the mass were at the centre; this is largest for the smallest r, just outside.' }],
    explanation: 'The force jumps from zero to GMm/R² as the body passes through the shell.',
    errors: [
      { value: 'b', mistake: 'Used the result for a solid sphere', why: 'In a solid sphere there is mass nearer the centre than the body. Inside a hollow one there is none, so there is no force.', misconceptionId: 'force-like-solid', key: true },
      { value: 'c', mistake: 'Let the nearest part of the shell win', why: 'The far part is weaker for each kilogram but has more mass; the pulls cancel exactly at every point inside.', misconceptionId: 'nearest-part-pulls' },
      { value: 'd', mistake: 'Thought a hollow body does not pull at all', why: 'It has mass, and outside it pulls exactly like a particle of this mass at its centre.', misconceptionId: 'hollow-pulls-nothing' },
    ],
  }),
  ar(8, 'shell-results', {
    assertion: 'A body inside a uniform hollow shell is still pulled by bodies outside the shell.',
    reason: 'A uniform hollow shell exerts no gravitational force on a body inside it.',
    answer: 'B',
    hints: ['Which forces does each statement speak about: those of the shell, or those of other bodies?'],
    working: [{ title: 'Judge each', text: 'A is true: gravity passes through the shell, and nothing cancels the pull of an outside body. R is true: it is the result for a shell. But R speaks of the shell’s own pull, and does not say why other bodies still pull.' }],
    explanation: 'A shell adds no force of its own inside, and it takes no other force away.',
    errors: [
      { value: 'A', mistake: 'Took a true result about the shell as the reason', why: 'That the shell itself does not pull does not explain why others do; that follows from superposition.', misconceptionId: 'true-not-reason', key: true },
      { value: 'D', mistake: 'Thought a shell shields its inside from gravity', why: 'Nothing shields a body from gravity: A is true, and so is R.', misconceptionId: 'shell-shields' },
    ],
  }),
  mcq(9, 'gravitational-constant', 'foundation', {
    prompt: 'Two lead balls are used to measure G in a laboratory on the Earth. The same two balls are taken to the Moon and placed twice as far apart as before. What value of G is found there?',
    options: [
      { id: 'a', text: 'The same value as on the Earth' },
      { id: 'b', text: 'One quarter of the value, because the distance is doubled' },
      { id: 'c', text: 'One sixth of the value, because gravity is weaker on the Moon' },
      { id: 'd', text: 'Four times the value, because the distance is doubled' },
    ],
    answer: 'a',
    hints: ['Which quantities in F = Gm₁m₂/r² change, and which one is a constant?'],
    working: [{ title: 'A constant', text: 'With twice the distance the force between the balls is one quarter, but G = Fr²/(m₁m₂) comes out the same.' }],
    explanation: 'G is one number for all bodies, all distances and all places.',
    errors: [
      { value: 'b', mistake: 'Mixed up the force and the constant', why: 'It is the force that becomes one quarter; G does not depend on the distance.', misconceptionId: 'big-g-varies' },
      { value: 'c', mistake: 'Confused G with g', why: 'g, the acceleration of a falling body, is about one sixth on the Moon; G is the same everywhere.', misconceptionId: 'g-for-big-g', key: true },
      { value: 'd', mistake: 'Let r² in G = Fr²/(m₁m₂) change G', why: 'r² is 4 times as large, but F is one quarter, so G stays the same.', misconceptionId: 'big-g-varies' },
    ],
  }),
  long(10, 'gravitational-constant', 'medium', {
    prompt: 'The acceleration due to gravity at the surface of a planet of radius R is g. Obtain expressions for the mass and the mean density of the planet. Why could the mass of the Earth not be found from g and R alone? (3 marks)',
    hints: ['The weight of a body at the surface is the pull of the planet on it.', 'Mean density = mass/volume. Which constant is left in your result?'],
    working: [{ title: 'Points', text: 'M from mg = GMm/R²; the density from the volume of a sphere; G had to be measured first.' }],
    explanation: 'g and R were known long before G, so measuring G “weighed the Earth”.',
    model: [
      { text: 'For a body of mass m at the surface, ignoring the rotation of the planet, mg = GMm/R². So M = gR²/G.', marks: 1 },
      { text: 'The volume of the planet is (4/3)πR³, so its mean density is ρ = M/[(4/3)πR³] = 3g/(4πGR).', marks: 1 },
      { text: 'Both results contain G. From g and R alone only the product GM is known; the mass could be found only when G had been measured in the laboratory.', marks: 1 },
    ],
  }),
  ar(11, 'g-surface', {
    assertion: 'In a vacuum, a heavy stone and a light stone dropped at the same place fall with the same acceleration.',
    reason: 'The Earth’s pull on a body is proportional to the mass of the body.',
    answer: 'A',
    hints: ['Divide the pull by the mass that has to be accelerated.'],
    working: [{ title: 'Judge each', text: 'R is true: F = GMm/R². The acceleration is F/m = GM/R²; because F is proportional to m, the mass cancels. So A is true, and R is the reason.' }],
    explanation: 'Twice the mass has twice the pull, and needs twice the pull for the same acceleration.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'It is because the pull is proportional to m that m cancels in F/m: R explains A.', misconceptionId: 'heavy-falls-faster' },
      { value: 'D', mistake: 'Thought the heavier stone falls faster', why: 'It is pulled harder, but it is also harder to accelerate in the same ratio.', misconceptionId: 'heavy-falls-faster', key: true },
    ],
  }),
  mcq(12, 'g-surface', 'practice', {
    prompt: 'Suppose the Earth became smaller, so that its radius was 1% less, with no change in its mass. By about how much would the acceleration due to gravity at its surface change?',
    options: [
      { id: 'a', text: 'It would increase by about 2%.' },
      { id: 'b', text: 'It would increase by about 1%.' },
      { id: 'c', text: 'It would decrease by about 2%.' },
      { id: 'd', text: 'It would not change, because the mass is the same.' },
    ],
    answer: 'a',
    conventions: ['Treat the Earth as a uniform sphere and ignore its rotation.'],
    hints: ['g = GM/R². For small changes, which number multiplies the percentage change of R?'],
    working: [{ title: 'Small changes', text: 'With M constant, $\\dfrac{\\Delta g}{g} = -2\\,\\dfrac{\\Delta R}{R} = -2\\times(-1\\%) = +2\\%$.' }],
    explanation: 'The surface would be nearer the centre, so g would be larger; the square doubles the percentage.',
    errors: [
      { value: 'b', mistake: 'Forgot the square', why: 'g goes as 1/R², so its percentage change is twice that of the radius.', misconceptionId: 'percent-not-doubled', key: true },
      { value: 'c', mistake: 'Gave the change the wrong sign', why: 'R is in the denominator: a smaller radius makes g larger.', misconceptionId: 'percent-sign' },
      { value: 'd', mistake: 'Looked only at the mass', why: 'g = GM/R² depends on the radius as well.', misconceptionId: 'only-mass' },
    ],
  }),
  mcq(13, 'g-height', 'practice', {
    prompt: 'At what height above the surface of the Earth is the acceleration due to gravity half of its value at the surface? R is the radius of the Earth.',
    options: [
      { id: 'a', text: '0.41R' },
      { id: 'b', text: '1.41R' },
      { id: 'c', text: 'R' },
      { id: 'd', text: '0.25R' },
    ],
    answer: 'a',
    conventions: ['Treat the Earth as a uniform sphere and ignore its rotation.', 'Take √2 = 1.41.'],
    hints: ['Put R²/(R + h)² equal to ½, and take the square root.'],
    working: [{ title: 'Solve', text: '$\\dfrac{R + h}{R} = \\sqrt{2} = 1.41$, so $h = 0.41R$.' }],
    explanation: 'This is about 2600 km: much higher than any mountain, but still near the Earth compared with the Moon.',
    errors: [
      { value: 'b', mistake: 'Gave the distance from the centre', why: '1.41R is R + h; subtract R for the height above the surface.', misconceptionId: 'centre-for-surface', key: true },
      { value: 'c', mistake: 'Forgot the square root', why: 'If (R + h)/R were 2, g would be one quarter; it is the square of this ratio that equals 2.', misconceptionId: 'root-forgotten' },
      { value: 'd', mistake: 'Used g(1 − 2h/R)', why: '2h/R = ½ gives 0.25R, but the short rule holds only for heights very small compared with R.', misconceptionId: 'small-h-formula' },
    ],
  }),
  ar(14, 'g-depth', {
    assertion: 'For the same small distance h, g is less at a height h above the surface of the Earth than at a depth h below it.',
    reason: 'For small h, g is less than at the surface by 2gh/R at a height h, but only by gh/R at a depth h.',
    answer: 'A',
    hints: ['Compare the two amounts by which g falls.'],
    working: [{ title: 'Judge each', text: 'g(1 − 2h/R) above and g(1 − h/R) below: R is true. The larger loss leaves the smaller value, so g is less above: A is true, because of R.' }],
    explanation: 'Going down, you lose the pull of the outer shell, but you also come nearer the rest of the Earth.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'The two losses in R are exactly what makes g smaller above than below.', misconceptionId: 'same-distance-same-g' },
      { value: 'D', mistake: 'Took g as the same at equal distances above and below', why: 'Above the surface the loss is twice as large, so the two values are not equal.', misconceptionId: 'same-distance-same-g', key: true },
    ],
  }),
  long(15, 'g-height', 'medium', {
    prompt: 'Derive an expression for the acceleration due to gravity at a height h above the surface of the Earth. Show that for small heights it becomes g(1 − 2h/R), and say when this may be used. (3 marks)',
    hints: ['How far from the centre is a body at the height h?', 'Use (1 + x)⁻² ≈ 1 − 2x for small x.'],
    working: [{ title: 'Points', text: 'The pull at R + h; the ratio with g at the surface; the approximation with its condition.' }],
    explanation: 'The 2 comes from the square in the law of gravitation.',
    model: [
      { text: 'A body of mass m at the height h is at R + h from the centre, so mg(h) = GMm/(R + h)², and g(h) = GM/(R + h)².', marks: 1 },
      { text: 'At the surface g = GM/R². Dividing, g(h) = gR²/(R + h)² = g(1 + h/R)⁻².', marks: 1 },
      { text: 'When h is much smaller than R, (1 + h/R)⁻² ≈ 1 − 2h/R, so g(h) ≈ g(1 − 2h/R). This may be used only when h/R is very small, not for heights comparable with R.', marks: 1 },
    ],
  }),
  order(16, 'g-depth', 3, {
    prompt: 'Put the steps that derive g at a depth d inside a uniform Earth of mass M and radius R in order.',
    items: [
      { id: 'shell', text: 'The shell of thickness d outside the body exerts no force on it, so only the inner sphere of radius R − d pulls.' },
      { id: 'mass', text: 'By the ratio of the volumes, the mass of this inner sphere is M(R − d)³/R³.' },
      { id: 'pull', text: 'This mass acts from the centre: g(d) = G × [M(R − d)³/R³] ÷ (R − d)².' },
      { id: 'cancel', text: 'Cancelling (R − d)² gives g(d) = GM(R − d)/R³.' },
      { id: 'compare', text: 'Since GM/R² = g, this last result is g(d) = g(1 − d/R).' },
    ],
    answer: ['shell', 'mass', 'pull', 'cancel', 'compare'],
    hints: ['First decide what pulls. Then find its mass, then its pull.'],
    working: [{ title: 'Order', text: 'What pulls; its mass; its pull at R − d; simplify; compare with g at the surface.' }],
    explanation: 'Each step uses the one before it, so only one order works.',
    errors: [
      { value: 'pull', mistake: 'Wrote the pull before finding the inner mass', why: 'The pull contains M(R − d)³/R³, which comes from the ratio of the volumes.', misconceptionId: 'derivation-order' },
      { value: 'compare', mistake: 'Compared with g before simplifying', why: 'GM/R² can be taken out only when g(d) has been written as GM(R − d)/R³.', misconceptionId: 'derivation-order' },
    ],
  }),
  mcq(17, 'gravitational-pe', 'foundation', {
    prompt: 'The gravitational potential energy of a satellite and the Earth is negative when it is taken as zero at infinity. What does the minus sign tell us?',
    options: [
      { id: 'a', text: 'Work must be done on the satellite to take it from its place to infinity.' },
      { id: 'b', text: 'The Earth repels the satellite.' },
      { id: 'c', text: 'The pull of the Earth acts downwards.' },
      { id: 'd', text: 'The potential energy gets smaller as the satellite moves away.' },
    ],
    answer: 'a',
    hints: ['The energy at infinity is zero. Is the energy here above or below it?'],
    working: [{ title: 'Below zero', text: 'The potential energy here is less than zero, its value at infinity. The difference, GMm/r, must be supplied as work.' }],
    explanation: 'The zero is far away, and an attracting body lies “below” it, as in a deep well.',
    errors: [
      { value: 'b', mistake: 'Read the minus sign as a repulsion', why: 'The force is an attraction; that is just why the energy is lower when the bodies are near each other.', misconceptionId: 'negative-means-repel', key: true },
      { value: 'c', mistake: 'Read the minus sign as a direction', why: 'Energy is a scalar and has no direction. Its sign only compares it with the chosen zero.', misconceptionId: 'negative-as-direction' },
      { value: 'd', mistake: 'Looked at the size without the sign', why: '−GMm/r gets nearer to zero as r grows, so the potential energy increases.', misconceptionId: 'pe-falls-with-distance' },
    ],
  }),
  long(18, 'gravitational-pe', 'medium', {
    prompt: 'Obtain an expression for the gravitational potential energy of a body of mass m at a distance r from the centre of the Earth, for r not less than the radius of the Earth, taking the potential energy as zero at infinity. (3 marks)',
    hints: ['The pull changes with distance, so the work must be found by integration.', 'Let the second point go to infinity.'],
    working: [{ title: 'Points', text: 'The work against the pull as an integral; its value as the change in potential energy; the zero at infinity.' }],
    explanation: 'With another zero the formula would have a constant added; changes in energy stay the same.',
    model: [
      { text: 'At a distance x from the centre the pull is GMm/x². The work done against it in moving the body slowly from r to r₂ is W = ∫(GMm/x²)dx, from r to r₂.', marks: 1 },
      { text: 'So W = GMm(1/r − 1/r₂). This is the gain in potential energy: U(r₂) − U(r) = GMm(1/r − 1/r₂).', marks: 1 },
      { text: 'Let r₂ go to infinity, where U = 0: 0 − U(r) = GMm/r, so U(r) = −GMm/r.', marks: 1 },
    ],
  }),
  ar(19, 'gravitational-pe', {
    assertion: 'mgh gives the gain in potential energy very closely when a load is lifted to the top of a tall building.',
    reason: 'Over a height that is very small compared with the radius of the Earth, g is almost constant.',
    answer: 'A',
    hints: ['mgh is a constant force times a distance. When is the weight constant?'],
    working: [{ title: 'Judge each', text: 'A building is a few hundred metres high, and R is 6400 km, so g changes by about one part in ten thousand: R is true. With a constant weight mg the work is mg × h, so A is true because of R.' }],
    explanation: 'The exact gain is mgh/(1 + h/R), and here h/R is almost zero.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'Force × distance needs a constant force; it is the almost constant g that allows mgh.', misconceptionId: 'mgh-exact', key: true },
      { value: 'D', mistake: 'Thought g changes noticeably over the height of a building', why: 'The change is about 2h/R, far too small to matter here.', misconceptionId: 'mgh-exact' },
    ],
  }),
  mcq(20, 'potential-field', 'practice', {
    prompt: 'The gravitational potential is −8 MJ/kg at a point P and −3 MJ/kg at a point Q. How much work must be done against gravity to move a 5 kg body slowly from P to Q?',
    conventions: ['Take the potential as zero at infinity.', '1 MJ = 10⁶ J.'],
    options: [
      { id: 'a', text: '25 MJ' },
      { id: 'b', text: '−25 MJ' },
      { id: 'c', text: '−55 MJ' },
      { id: 'd', text: '5 MJ' },
    ],
    answer: 'a',
    hints: ['W = m(V₂ − V₁): the final value minus the first one.'],
    working: [{ title: 'Difference of potential', text: '$V_Q - V_P = -3 - (-8) = 5$ MJ/kg, so $W = 5\\times5 = 25$ MJ.' }],
    explanation: 'Q has the higher potential, so it is farther from the masses, and work has to be done to get there.',
    errors: [
      { value: 'b', mistake: 'Took the first value minus the last', why: 'The work done against gravity is m(V_Q − V_P). The work done by gravity is −25 MJ.', misconceptionId: 'work-sign', key: true },
      { value: 'c', mistake: 'Added the two potentials', why: '5 × (−8 − 3) = −55; the work depends on the difference of the two.', misconceptionId: 'potentials-added' },
      { value: 'd', mistake: 'Gave the work for one kilogram', why: '5 MJ/kg is the difference of potential; multiply it by the mass.', misconceptionId: 'potential-for-energy' },
    ],
  }),
  ar(21, 'potential-field', {
    assertion: 'At the point half-way between two equal masses the gravitational field is zero.',
    reason: 'At the point half-way between two equal masses the gravitational potential is zero.',
    answer: 'C',
    hints: ['Fields are vectors. Potentials are numbers: what sign do these two have?'],
    working: [{ title: 'Judge each', text: 'The two fields are equal and opposite there, so A is true. The two potentials are both −GM/r: they add to −2GM/r, which is not zero. R is false.' }],
    explanation: 'Zero is taken at infinity, so the potential near any mass is negative, wherever the field is zero.',
    errors: [
      { value: 'A', mistake: 'Thought no field means no potential', why: 'Two negative numbers cannot cancel; only the vectors can.', misconceptionId: 'zero-field-zero-potential', key: true },
      { value: 'B', mistake: 'Accepted a zero potential, though not as the reason', why: 'The potential half-way is −2GM/r, with r the distance to each mass, so R is not true at all.', misconceptionId: 'zero-field-zero-potential' },
      { value: 'D', mistake: 'Added the sizes of the two fields', why: 'The fields are equal and point in opposite directions, so they cancel: A is true.', misconceptionId: 'field-adds' },
    ],
  }),
  mcq(22, 'escape-speed', 'foundation', {
    prompt: 'A 1 kg body is thrown straight up from the surface of a planet, and a 10 kg body is thrown at 45° to the vertical. Each is given the smallest speed with which it can escape. How do the two speeds compare?',
    conventions: ['Ignore air resistance and the rotation of the planet.'],
    options: [
      { id: 'a', text: 'They are equal.' },
      { id: 'b', text: 'The 10 kg body needs the larger speed, because it is heavier.' },
      { id: 'c', text: 'The 10 kg body needs the larger speed, because it is not thrown straight up.' },
      { id: 'd', text: 'The 1 kg body needs the larger speed, because it has less energy at the same speed.' },
    ],
    answer: 'a',
    hints: ['Write ½mv² = GMm/R. What cancels? Is there an angle in it?'],
    working: [{ title: 'Energy', text: '½mv² = GMm/R: m cancels, and energy has no direction. So v = √(2GM/R) for both.' }],
    explanation: 'The heavier body needs 10 times the energy, but the same speed.',
    errors: [
      { value: 'b', mistake: 'Gave the heavier body a larger escape speed', why: 'It needs more energy, but at the same speed it also has more energy, in the same ratio.', misconceptionId: 'escape-depends-on-body', key: true },
      { value: 'c', mistake: 'Let the escape speed depend on the angle', why: 'Only the kinetic energy at the start counts, and it has no direction.', misconceptionId: 'escape-depends-on-angle' },
      { value: 'd', mistake: 'Forgot that the lighter body also needs less energy', why: 'Both the kinetic energy and the energy needed, GMm/R, are proportional to m.', misconceptionId: 'escape-depends-on-body' },
    ],
  }),
  long(23, 'escape-speed', 'medium', {
    prompt: 'What is meant by the escape speed from the surface of a planet? Derive an expression for it in terms of g at the surface and the radius R of the planet. (3 marks)',
    hints: ['Write the total energy at the surface with the zero of potential energy at infinity.', 'How much energy is left when the body just reaches infinity?'],
    working: [{ title: 'Points', text: 'The meaning, with the total energy at the start; the condition of zero total energy; the result with GM = gR².' }],
    explanation: 'The mass and the direction of the body do not come into the result.',
    model: [
      { text: 'It is the smallest speed with which a body thrown from the surface goes right away from the planet and does not fall back. At the surface its total energy is E = ½mv² − GMm/R, with the potential energy zero at infinity.', marks: 1 },
      { text: 'If it just escapes, it reaches infinity with no speed left; there both its energies are zero, so E = 0. Energy is conserved, so ½mv² = GMm/R.', marks: 1 },
      { text: 'Hence v = √(2GM/R). With GM = gR² this is v = √(2gR).', marks: 1 },
    ],
  }),
  ar(24, 'escape-speed', {
    assertion: 'The Moon has almost no atmosphere.',
    reason: 'The escape speed from the Moon is larger than that from the Earth.',
    answer: 'C',
    hints: ['v = √(2gR): compare both g and R with those of the Earth.'],
    working: [{ title: 'Judge each', text: 'A is true. R is false: both g and R are smaller for the Moon, so √(2gR) is smaller, about one fifth of the Earth’s.' }],
    explanation: 'It is the small escape speed that lets the fast molecules of a gas get away.',
    errors: [
      { value: 'A', mistake: 'Thought a large escape speed lets a gas get away', why: 'A larger escape speed would hold the gas better. The Moon’s is smaller than the Earth’s.', misconceptionId: 'moon-escape-larger', key: true },
      { value: 'B', mistake: 'Accepted the larger escape speed, though not as the reason', why: 'The Moon has a smaller g and a smaller radius, so R is not true at all.', misconceptionId: 'moon-escape-larger' },
    ],
  }),
  mcq(25, 'satellites', 'foundation', {
    prompt: 'A bolt comes loose from the outside of a satellite in a circular orbit, without being pushed. What happens to the bolt just after this?',
    conventions: ['Ignore the very thin air at that height.'],
    options: [
      { id: 'a', text: 'It goes on in the same orbit beside the satellite.' },
      { id: 'b', text: 'It falls straight down to the Earth.' },
      { id: 'c', text: 'It flies off along a straight line, because no gravity acts on it there.' },
      { id: 'd', text: 'It stays behind, because it has no engine to drive it.' },
    ],
    answer: 'a',
    hints: ['With what speed does the bolt leave? Does the speed for an orbit depend on the mass?'],
    working: [{ title: 'Same speed, same orbit', text: 'The bolt has the speed of the satellite and is at the same r. v = √(GM/r) has no mass in it, so the bolt has just the right speed for this orbit.' }],
    explanation: 'The satellite and the bolt fall round the Earth together.',
    errors: [
      { value: 'b', mistake: 'Forgot the speed the bolt already has', why: 'It moves sideways at several km/s, as the satellite does, so it goes on round the Earth.', misconceptionId: 'drops-from-orbit', key: true },
      { value: 'c', mistake: 'Took gravity away in orbit', why: 'It is the Earth’s pull that bends the path into a circle, for the satellite and for the bolt.', misconceptionId: 'no-gravity-in-orbit' },
      { value: 'd', mistake: 'Thought an engine keeps things in orbit', why: 'Without air no push is needed to keep the speed; the satellite itself moves with its engine off.', misconceptionId: 'needs-engine' },
    ],
  }),
  long(26, 'satellites', 'medium', {
    prompt: 'A satellite moves in a circular orbit at a height h above the surface of the Earth. Derive expressions for its speed and its period, and show that the result agrees with Kepler’s law of periods. (3 marks)',
    hints: ['Which force is the centripetal force? Write r for R + h.', 'Period = length of the orbit/speed. Then square it.'],
    working: [{ title: 'Points', text: 'The force equation; the speed; the period and T² ∝ r³.' }],
    explanation: 'The mass of the satellite cancels, so satellites of all masses share one speed in one orbit.',
    model: [
      { text: 'Let r = R + h be the radius of the orbit from the centre of the Earth. The Earth’s pull is the centripetal force: GMm/r² = mv²/r.', marks: 1 },
      { text: 'So v² = GM/r, and v = √[GM/(R + h)].', marks: 1 },
      { text: 'T = 2πr/v = 2π√(r³/GM), so T² = (4π²/GM)r³. 4π²/GM is the same for all satellites of the Earth, so T² ∝ r³, which is Kepler’s law of periods.', marks: 1 },
    ],
  }),
  ar(27, 'satellites', {
    assertion: 'The crew of a space station float because the Earth’s gravity does not reach them.',
    reason: 'A few hundred kilometres above the surface of the Earth, the value of g is almost zero.',
    answer: 'D',
    hints: ['What keeps the station in its orbit?', 'Compare a few hundred kilometres with the radius of the Earth.'],
    working: [{ title: 'Judge each', text: 'R is false: R + h is only a little more than R, so g is still about nine tenths of its value at the surface. A is false too: gravity does act on the crew; they float because they and the station have the same acceleration.' }],
    explanation: 'Weightless means that nothing presses on you, not that nothing pulls you.',
    errors: [
      { value: 'A', mistake: 'Thought there is no gravity in orbit', why: 'Without gravity the station would fly off along a straight line. The crew and the station fall together.', misconceptionId: 'no-gravity-in-orbit', key: true },
      { value: 'C', mistake: 'Saw that g is not zero, but still took gravity away from the crew', why: 'If g is not zero there, the Earth pulls the crew too, so A cannot be true.', misconceptionId: 'no-gravity-in-orbit' },
    ],
  }),
  mcq(28, 'satellites', 'board', {
    case: SURVEY,
    prompt: 'What is the speed of the satellite in its orbit?',
    options: [
      { id: 'a', text: '7.0 km/s' },
      { id: 'b', text: '7.9 km/s' },
      { id: 'c', text: '9.9 km/s' },
      { id: 'd', text: '15.0 km/s' },
    ],
    answer: 'a',
    hints: ['v = √(GM/r) with GM = gR² and r = 1.28R.'],
    working: [{ title: 'Orbital speed', text: '$v^2 = \\dfrac{gR^2}{1.28R} = \\dfrac{9.8\\times6.4\\times10^6}{1.28} = 4.9\\times10^7$, so $v = 7.0\\times10^3$ m/s.' }],
    explanation: 'The mass of the satellite is not needed.',
    errors: [
      { value: 'b', mistake: 'Used √(gR)', why: '7.9 km/s is the speed close to the surface; this orbit is 1.28 times as large.', misconceptionId: 'surface-orbit-speed', key: true },
      { value: 'c', mistake: 'Used the escape speed at this height', why: '√(2GM/r) = 9.9 km/s would take the satellite away from the Earth.', misconceptionId: 'escape-for-orbit' },
      { value: 'd', mistake: 'Used the height as the radius of the orbit', why: '√(gR²/h) = 15.0 km/s measures r from the surface; r is measured from the centre.', misconceptionId: 'height-for-distance' },
    ],
  }, BOARD),
  mcq(29, 'g-height', 'board', {
    case: SURVEY,
    prompt: 'What is the acceleration due to gravity at the height of the satellite?',
    options: [
      { id: 'a', text: '5.98 m/s²' },
      { id: 'b', text: '7.66 m/s²' },
      { id: 'c', text: '4.31 m/s²' },
      { id: 'd', text: '0 m/s²' },
    ],
    answer: 'a',
    hints: ['g falls as the square of the distance from the centre.'],
    working: [{ title: 'g at the orbit', text: '$g(h) = \\dfrac{9.8}{1.28^2} = \\dfrac{9.8}{1.638} = 5.98\\ \\text{m/s}^2$.' }],
    explanation: 'This is also the centripetal acceleration of the satellite.',
    errors: [
      { value: 'b', mistake: 'Did not square the ratio of the distances', why: '9.8/1.28 = 7.66; the pull falls as 1/r², not as 1/r.', misconceptionId: 'height-not-squared' },
      { value: 'c', mistake: 'Used g(1 − 2h/R)', why: '9.8 × (1 − 0.56) = 4.31; h/R is 0.28 here, which is not small.', misconceptionId: 'small-h-formula', key: true },
      { value: 'd', mistake: 'Thought there is no gravity in orbit', why: 'The Earth’s pull is what keeps the satellite in its orbit.', misconceptionId: 'g-zero-above' },
    ],
  }, BOARD),
  mcq(30, 'satellite-energy', 'board', {
    case: SURVEY,
    prompt: 'What is the total mechanical energy of the satellite, with the potential energy taken as zero at infinity?',
    options: [
      { id: 'a', text: '−4.9 × 10⁹ J' },
      { id: 'b', text: '+4.9 × 10⁹ J' },
      { id: 'c', text: '−9.8 × 10⁹ J' },
      { id: 'd', text: '−6.3 × 10⁹ J' },
    ],
    answer: 'a',
    hints: ['In a circular orbit E = −GMm/(2r), with GM = gR² and r = 1.28R.'],
    working: [{ title: 'Total energy', text: '$E = -\\dfrac{mgR}{2\\times1.28} = -\\dfrac{200\\times9.8\\times6.4\\times10^6}{2.56} = -4.9\\times10^9$ J.' }],
    explanation: 'It is the kinetic energy with a minus sign: the satellite is bound to the Earth.',
    errors: [
      { value: 'b', mistake: 'Left out the minus sign', why: 'The potential energy is negative and twice as large as the kinetic energy, so the total is negative.', misconceptionId: 'total-positive', key: true },
      { value: 'c', mistake: 'Gave the potential energy', why: '−GMm/r = −9.8 × 10⁹ J is the potential energy; the kinetic energy must be added.', misconceptionId: 'potential-for-total' },
      { value: 'd', mistake: 'Used an orbit close to the surface', why: '−mgR/2 = −6.3 × 10⁹ J is for r = R; here r = 1.28R.', misconceptionId: 'surface-orbit-energy' },
    ],
  }, BOARD),
  integer(31, 'kepler', 'medium', {
    prompt: 'Two small moons go round a giant planet in circular orbits. The radius of the outer orbit is 25 times that of the inner one. The inner moon goes round once in 2 days. How many days does the outer moon take?',
    answer: 250,
    unit: 'days',
    conventions: ['Ignore the pulls of the moons on each other.', 'Give a whole number of days.'],
    hints: ['T² ∝ r³. Take the square root of 25 first.'],
    working: [
      { title: 'Ratio of the periods', text: '$\\dfrac{T_2}{T_1} = 25^{3/2} = 5^3 = 125$.' },
      { title: 'Answer', text: '$T_2 = 125\\times2 = 250$ days.' },
    ],
    explanation: 'The outer path is 25 times as long, and the outer moon is 5 times as slow.',
    errors: [
      { value: 50, mistake: 'Took the period as proportional to the radius', why: '25 × 2 = 50 leaves out that the outer moon is also slower.', misconceptionId: 'period-proportional' },
      { value: 1250, mistake: 'Took the period as proportional to the square of the radius', why: '25² × 2 = 1250; the power of r in T is 3/2.', misconceptionId: 'period-squared' },
      { value: 31250, mistake: 'Left out the square root', why: '25³ × 2 = 31 250; r³ is proportional to T², not to T.', misconceptionId: 'cube-without-root' },
    ],
  }),
  statements(32, 'satellite-energy', 'medium', {
    statements: [
      'When a satellite is moved to a higher circular orbit, its kinetic energy becomes smaller.',
      'When a satellite is moved to a higher circular orbit, its total mechanical energy becomes smaller.',
    ],
    answer: 'C',
    conventions: ['Take the potential energy as zero at infinity.'],
    hints: ['K = GMm/(2r) and E = −GMm/(2r). What happens to each as r grows?', 'Mind the minus sign: which is larger, −2 J or −5 J?'],
    working: [
      { title: 'Statement I', text: 'True: K = GMm/(2r) falls as r grows.' },
      { title: 'Statement II', text: 'False: E = −GMm/(2r) gets nearer to zero, so it increases. The engine supplies this energy.' },
    ],
    explanation: 'The potential energy rises by twice as much as the kinetic energy falls.',
    errors: [
      { value: 'A', mistake: 'Let the total energy fall with the kinetic energy', why: 'The potential energy rises by twice as much as the kinetic energy falls, so the total rises: Statement II is false.', misconceptionId: 'higher-means-less-energy' },
      { value: 'D', mistake: 'Thought a higher satellite moves faster', why: 'v = √(GM/r) is smaller in a higher orbit, so Statement I is true; and E is larger there, so Statement II is false.', misconceptionId: 'speed-unchanged-lower' },
    ],
  }),
  match(33, 'satellites', 'medium', {
    prompt: 'r is the distance from the centre of a uniform Earth of radius R. Match each quantity in List I with the way its size depends on r in List II.',
    listI: [
      { id: 'A', text: 'The acceleration due to gravity, for r > R' },
      { id: 'B', text: 'The acceleration due to gravity, for r < R' },
      { id: 'C', text: 'The gravitational potential, for r > R' },
      { id: 'D', text: 'The speed of a satellite in a circular orbit of radius r' },
    ],
    listII: [
      { id: '1', text: 'proportional to 1/√r' },
      { id: '2', text: 'proportional to 1/r' },
      { id: '3', text: 'proportional to 1/r²' },
      { id: '4', text: 'proportional to r' },
    ],
    options: [
      { id: 'a', pairs: { A: '2', B: '4', C: '3', D: '1' } },
      { id: 'b', pairs: { A: '3', B: '4', C: '2', D: '1' } },
      { id: 'c', pairs: { A: '4', B: '3', C: '2', D: '1' } },
      { id: 'd', pairs: { A: '3', B: '4', C: '1', D: '2' } },
    ],
    answer: 'b',
    conventions: ['Take the potential as zero at infinity.'],
    hints: ['Outside, the pull is GMm/r². Put it equal to mv²/r for a satellite.', 'Inside, only the mass nearer the centre pulls.'],
    working: [
      { title: 'Gravity', text: 'Outside, g = GM/r²: A–3. Inside, the inner mass goes as r³ and is divided by r²: B–4.' },
      { title: 'Potential and speed', text: 'V = −GM/r: C–2. v = √(GM/r): D–1.' },
    ],
    explanation: 'A–3, B–4, C–2, D–1.',
    errors: [
      { value: 'a', mistake: 'Swapped the field and the potential', why: 'The field goes as 1/r²; the potential, which is its integral, goes as 1/r.', misconceptionId: 'powers-mixed-up' },
      { value: 'c', mistake: 'Swapped inside and outside', why: 'Inside, g grows with r; outside, it falls as 1/r².', misconceptionId: 'powers-mixed-up' },
      { value: 'd', mistake: 'Swapped the potential and the orbital speed', why: 'It is v² that goes as 1/r, so v goes as 1/√r; the potential goes as 1/r.', misconceptionId: 'powers-mixed-up' },
    ],
  }),
  multi(34, 'kepler', 'complex', {
    prompt: 'A planet moves round the Sun in an elliptical orbit. Which of these stay constant while it goes round?',
    options: [
      { id: 'a', text: 'Its angular momentum about the Sun' },
      { id: 'b', text: 'Its linear momentum' },
      { id: 'c', text: 'The total mechanical energy of the planet and the Sun' },
      { id: 'd', text: 'Its kinetic energy' },
    ],
    answer: ['a', 'c'],
    conventions: ['Count only the pull of the Sun, and take the Sun as at rest.'],
    hints: ['Which quantity needs a torque to change it? Is there one about the Sun?', 'Gravity is a conservative force. Does the distance from the Sun change?'],
    working: [
      { title: 'a and c', text: 'The pull points to the Sun, so it has no torque about the Sun: L is constant (a). It is a conservative force, so K + U is constant (c).' },
      { title: 'b and d', text: 'The velocity changes in direction and in size, so p is not constant (b false). The planet is faster near the Sun, so K is not constant (d false).' },
    ],
    explanation: 'Energy passes between kinetic and potential, but their sum does not change.',
    errors: [
      { value: 'b', mistake: 'Kept the linear momentum constant', why: 'The pull of the Sun is a net force, so the momentum changes all the time.', misconceptionId: 'momentum-constant' },
      { value: 'd', mistake: 'Used a steady speed', why: 'In an ellipse the planet is fastest where it is nearest the Sun.', misconceptionId: 'constant-orbit-speed' },
    ],
  }),
  mcq(
    35,
    'satellites',
    'entrance',
    {
      prompt: 'A television satellite has to stay above the same place on the ground, day and night, with its engine off. Which orbit makes this possible?',
      options: [
        { id: 'a', text: 'A circle above the equator, from west to east, at one fixed height of about 36 000 km' },
        { id: 'b', text: 'A circle above any chosen city, at one fixed height of about 36 000 km' },
        { id: 'c', text: 'A circle above the equator, from west to east, at any height, if the speed is chosen well' },
        { id: 'd', text: 'No orbit: the satellite must be at rest about 36 000 km above the place' },
      ],
      answer: 'a',
      hints: ['Where must the centre of the orbit be? Which period is needed?'],
      working: [
        { title: 'The plane', text: 'The pull points to the centre of the Earth, so this is the centre of the orbit. To stay above one place the satellite must turn about the Earth’s axis, so the orbit is above the equator, from west to east.' },
        { title: 'The height', text: 'T must be 24 hours. T² = 4π²r³/(GM) then gives one value of r, about 42 000 km from the centre, 36 000 km above the surface.' },
      ],
      explanation: 'One period, one radius: this is why all such satellites share a single ring above the equator.',
      errors: [
        { value: 'b', mistake: 'Put the satellite above any place on the Earth', why: 'A circle that stays above a city away from the equator would not have its centre at the centre of the Earth, so the pull could not keep the satellite on it.', misconceptionId: 'geo-anywhere', key: true },
        { value: 'c', mistake: 'Chose the height freely', why: 'In a circular orbit the height fixes both the speed and the period; only one height gives 24 hours.', misconceptionId: 'geo-anywhere' },
        { value: 'd', mistake: 'Thought the satellite is at rest', why: 'A body at rest there would fall. The satellite moves at about 3 km/s and turns together with the Earth.', misconceptionId: 'geo-at-rest' },
      ],
    },
    JEE_ADV,
  ),
  mcq(
    36,
    'escape-speed',
    'entrance',
    {
      prompt: 'A body is let go from rest at a height of 3R above the surface of the Earth, where R is the radius of the Earth. With what speed does it reach the surface? g is the acceleration due to gravity at the surface.',
      conventions: ['Ignore air resistance and the rotation of the Earth.'],
      options: [
        { id: 'a', text: '√(3gR/2)' },
        { id: 'b', text: '√(6gR)' },
        { id: 'c', text: '√(4gR/3)' },
        { id: 'd', text: '√(2gR)' },
      ],
      answer: 'a',
      hints: ['The height is not small, so use the conservation of energy with U = −GMm/r.', 'The body starts at 4R from the centre.'],
      working: [
        { title: 'Conserve energy', text: '$0 - \\dfrac{GMm}{4R} = \\tfrac{1}{2}mv^2 - \\dfrac{GMm}{R}$, so $v^2 = 2GM\\left(\\dfrac{1}{R} - \\dfrac{1}{4R}\\right) = \\dfrac{3GM}{2R}$.' },
        { title: 'Use GM = gR²', text: '$v = \\sqrt{\\dfrac{3gR}{2}}$.' },
      ],
      explanation: 'It is less than the escape speed √(2gR), which a body falling from infinity would reach.',
      errors: [
        { value: 'b', mistake: 'Used v² = 2gh', why: '2g × 3R = 6gR takes g as constant, but high up the pull is much weaker.', misconceptionId: 'constant-g-fall', key: true },
        { value: 'c', mistake: 'Used the height as the distance from the centre', why: '2GM(1/R − 1/(3R)) = 4gR/3 starts the fall at 3R from the centre; it starts at 4R.', misconceptionId: 'height-for-distance' },
        { value: 'd', mistake: 'Left out the potential energy at the start', why: '√(2gR) is right for a fall from infinity, where U = 0; at 4R the body already has less energy than that.', misconceptionId: 'start-energy-left-out' },
      ],
    },
    ENTRANCE,
  ),
];
