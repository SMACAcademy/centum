import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-4 Laws of Motion: qualitative MCQs and assertion–reason items on inertia, the three
 * laws, impulse, momentum, equilibrium, the common forces, friction and circular motion; the derivations the board
 * asks (the second law and the newton, conservation of momentum, the condition for equilibrium, the laws of friction,
 * the greatest speed on a level and on a banked road) as long answers with marks per point; the momentum derivation
 * in order; a case study on a hospital lift (three 1-mark MCQs); and the Phase B entrance kinds (integer, Statement
 * I/II, match, one-or-more-correct). Class XI board items carry cbse11. Pseudo forces are the JEE Advanced extra and
 * carry no cbse11. g = 9.8 m/s² unless the item says otherwise. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse11'];
const BOARD_NEET: ExamTag[] = ['cbse11', 'neet'];
const JEE_ADV: ExamTag[] = ['jee-adv'];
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

const HAMMER: GraphFigure = {
  type: 'graph',
  xLabel: 't',
  yLabel: 'F',
  xUnit: 'ms',
  yUnit: 'N',
  x: [0, 9],
  y: [0, 350],
  gridStep: [1, 50],
  series: [{ label: 'Force of the hammer', points: [[0, 0], [2, 300], [6, 300], [8, 0]], style: 'solid' }],
  ariaSummary: 'Force against time for one hammer blow on a nail: the force rises in a straight line from 0 at t = 0 to 300 N at t = 2 ms, stays at 300 N until t = 6 ms, then falls in a straight line to 0 at t = 8 ms.',
};

const LIFT: CaseStudy = {
  id: 'cs-hospital-lift',
  title: 'The hospital lift',
  text: 'Nandini, whose mass is 60 kg, stands on a bathroom scale that reads in newtons, on the floor of a hospital lift. The lift starts from rest and goes up. For the first 2 s it speeds up at 1.2 m/s²; it then rises at a steady 2.4 m/s; for the last 2 s it slows down to rest at 1.2 m/s². Take g = 9.8 m/s².',
};

export const handwritten: Question[] = [
  mcq(1, 'force-inertia', 'foundation', {
    prompt: 'A bus moving along a straight road brakes suddenly, and the standing passengers lurch forwards. Why?',
    options: [
      { id: 'a', text: 'Their bodies tend to keep moving forwards at the bus’s earlier speed while the bus slows down.' },
      { id: 'b', text: 'A forward force acts on every moving body, and it pushes them on.' },
      { id: 'c', text: 'Inertia is a force, and braking makes it push them forwards.' },
      { id: 'd', text: 'Their inertia depends on the bus’s speed, so it changes when the bus brakes.' },
    ],
    answer: 'a',
    hints: ['What do the passengers’ bodies do if nothing slows them down?'],
    working: [{ title: 'Reason', text: 'Friction from the floor slows the passengers’ feet with the bus, but their upper bodies keep moving forwards by inertia of motion, so they tip forwards.' }],
    explanation: 'Inertia of motion: a moving body keeps moving unless a force changes its velocity.',
    errors: [
      { value: 'b', mistake: 'Thought a moving body carries a forward force', why: 'No forward force acts; the passengers just keep the velocity they had.', misconceptionId: 'force-along-velocity', key: true },
      { value: 'c', mistake: 'Took inertia as a force', why: 'Inertia is the tendency to keep the same velocity; it is not a push.', misconceptionId: 'inertia-is-force' },
      { value: 'd', mistake: 'Linked inertia to speed', why: 'Inertia is measured by mass; it does not change with speed.', misconceptionId: 'inertia-speed' },
    ],
  }),
  ar(2, 'force-inertia', {
    assertion: 'On a perfectly smooth level floor, a ball once set rolling keeps rolling at the same speed.',
    reason: 'A force is needed to keep a body moving at a constant velocity.',
    answer: 'C',
    hints: ['What does the first law say about a body with no net force on it?'],
    working: [{ title: 'Judge each', text: 'A is true: with no friction there is no net force, so by the first law the velocity does not change. R is false: a force is needed to change a velocity, not to keep it.' }],
    explanation: 'This is Galileo’s correction of Aristotle: motion needs no force; changes of motion do.',
    errors: [
      { value: 'A', mistake: 'Accepted R', why: 'A body moves at constant velocity with no force at all; forces change velocities.', misconceptionId: 'motion-needs-force', key: true },
      { value: 'D', mistake: 'Thought the ball must stop without a push', why: 'Real balls stop because of friction; on a smooth floor nothing slows it.', misconceptionId: 'motion-needs-force' },
    ],
  }),
  mcq(3, 'second-law', 'foundation', {
    prompt: 'A goods lift is pulled upwards by its cable at a steady 2 m/s. What is the net force on the lift?',
    options: [
      { id: 'a', text: 'Zero' },
      { id: 'b', text: 'Upwards, equal to the pull of the cable' },
      { id: 'c', text: 'Downwards, equal to the lift’s weight' },
      { id: 'd', text: 'Upwards, just enough to keep it moving at 2 m/s' },
    ],
    answer: 'a',
    hints: ['Is the lift accelerating?'],
    working: [{ title: 'Reason', text: 'The velocity is constant, so a = 0 and F_net = ma = 0: the cable’s pull exactly balances the weight.' }],
    explanation: 'Constant velocity, zero acceleration, zero net force.',
    errors: [
      { value: 'b', mistake: 'Counted only the cable’s pull', why: 'The weight acts downwards too; the net force is the pull minus the weight.', misconceptionId: 'tension-only', key: true },
      { value: 'c', mistake: 'Took the weight as the net force', why: 'The cable pulls upwards as hard as the weight pulls down.', misconceptionId: 'net-force-weight' },
      { value: 'd', mistake: 'Thought a net force keeps a body moving', why: 'A net force would make the lift speed up; at a steady speed it is zero.', misconceptionId: 'motion-needs-force' },
    ],
  }),
  mcq(4, 'second-law', 'practice', {
    prompt: 'The momentum of a cart on a straight track rises steadily from 10 kg m/s to 30 kg m/s in 4 s. What net force acts on it?',
    options: [
      { id: 'a', text: '5 N' },
      { id: 'b', text: '7.5 N' },
      { id: 'c', text: '20 N' },
      { id: 'd', text: '80 N' },
    ],
    answer: 'a',
    hints: ['F = Δp/Δt.'],
    working: [{ title: 'Second law', text: '$F = \\dfrac{\\Delta p}{\\Delta t} = \\dfrac{30 - 10}{4} = 5$ N.' }],
    explanation: 'Force is the rate of change of momentum.',
    errors: [
      { value: 'b', mistake: 'Used the final momentum instead of the change', why: '30/4 treats the cart as starting from rest; its momentum rose by only 20 kg m/s.', misconceptionId: 'u-dropped', key: true },
      { value: 'c', mistake: 'Gave the change in momentum', why: '20 kg m/s is the impulse; divide by the 4 s.', misconceptionId: 'impulse-for-force' },
      { value: 'd', mistake: 'Multiplied by the time', why: 'Force is change in momentum per second: divide by 4 s.', misconceptionId: 'time-multiplied' },
    ],
  }),
  long(5, 'second-law', 'medium', {
    prompt: 'State Newton’s second law of motion in terms of momentum. Show that it gives F = ma for a body of constant mass, and use it to define one newton. (3 marks)',
    hints: ['Start from F ∝ dp/dt and p = mv.'],
    working: [{ title: 'Points', text: 'The law with F = k dp/dt; F = ma for fixed m; the newton.' }],
    explanation: 'F = ma is the second law for a body whose mass does not change.',
    model: [
      { text: 'The rate of change of momentum of a body is proportional to the net external force on it and takes place in the direction of the force: F = k dp/dt, with k = 1 in SI units.', marks: 1 },
      { text: 'With p = mv and m constant, dp/dt = m dv/dt = ma, so F = ma.', marks: 1 },
      { text: 'One newton is the net force that gives a mass of 1 kg an acceleration of 1 m s⁻²: 1 N = 1 kg m s⁻².', marks: 1 },
    ],
  }),
  mcq(6, 'impulse', 'foundation', {
    prompt: 'The graph shows the force of a hammer on a nail during one blow. What impulse does the hammer give the nail?',
    figure: HAMMER,
    options: [
      { id: 'a', text: '1.8 N s' },
      { id: 'b', text: '2.4 N s' },
      { id: 'c', text: '1800 N s' },
      { id: 'd', text: '1.2 N s' },
    ],
    answer: 'a',
    hints: ['Impulse is the area under the F–t graph: two triangles and a rectangle. Change ms to s.'],
    working: [{ title: 'Area', text: '$J = \\tfrac{1}{2}(0.002)(300) + (0.004)(300) + \\tfrac{1}{2}(0.002)(300) = 0.3 + 1.2 + 0.3 = 1.8$ N s.' }],
    explanation: 'The area under a force–time graph is the impulse, the change in momentum.',
    errors: [
      { value: 'b', mistake: 'Multiplied the peak force by the whole time', why: 'The force is below 300 N while it rises and falls; those parts are triangles, not rectangles.', misconceptionId: 'peak-times-time', key: true },
      { value: 'c', mistake: 'Left the times in milliseconds', why: '8 ms is 0.008 s, so the area is in N s only after converting.', misconceptionId: 'unit-slip' },
      { value: 'd', mistake: 'Counted only the steady part', why: 'The hammer also pushes while the force rises and falls.', misconceptionId: 'flat-part-only' },
    ],
  }),
  ar(7, 'impulse', {
    assertion: 'A fielder catching a fast cricket ball draws the hands back with the ball.',
    reason: 'Drawing back makes the ball stop over a longer time, so the same change in momentum needs a smaller average force.',
    answer: 'A',
    hints: ['The ball must lose all its momentum either way. What changes?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: F = Δp/Δt, and Δp is fixed, so a longer Δt gives a smaller force on the hands.' }],
    explanation: 'Cushioning spreads a fixed change in momentum over more time.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'R is exactly why fielders do it: a smaller force hurts less.', misconceptionId: 'impulse-reduced', key: true },
      { value: 'C', mistake: 'Thought drawing back changes the impulse', why: 'The ball still loses all its momentum; only the time, and so the force, changes.', misconceptionId: 'impulse-reduced' },
    ],
  }),
  mcq(8, 'third-law', 'foundation', {
    prompt: 'A flower vase stands on a table. By Newton’s third law, what is the reaction to the Earth’s gravitational pull on the vase?',
    options: [
      { id: 'a', text: 'The vase’s gravitational pull on the Earth' },
      { id: 'b', text: 'The table’s upward push on the vase' },
      { id: 'c', text: 'The vase’s downward push on the table' },
      { id: 'd', text: 'There is none, because the vase is at rest' },
    ],
    answer: 'a',
    hints: ['A third-law pair acts on two different bodies and is of the same kind.'],
    working: [{ title: 'Reason', text: 'The Earth pulls the vase (gravity), so the vase pulls the Earth (gravity) equally the other way. The table’s push also acts on the vase, so it cannot be the pair.' }],
    explanation: 'The table’s push balances the weight, but it is not its reaction.',
    errors: [
      { value: 'b', mistake: 'Paired two forces on the same body', why: 'The weight and the table’s push both act on the vase; a third-law pair acts on two bodies.', misconceptionId: 'pair-same-body', key: true },
      { value: 'c', mistake: 'Paired a contact force with gravity', why: 'The vase’s push on the table is the reaction to the table’s push on the vase, a contact pair.', misconceptionId: 'pair-different-kind' },
      { value: 'd', mistake: 'Thought the third law needs motion', why: 'Every force has its pair, whether the bodies move or not.', misconceptionId: 'reaction-needs-motion' },
    ],
  }),
  ar(9, 'third-law', {
    assertion: 'Action and reaction forces never cancel each other.',
    reason: 'Action and reaction forces are equal in magnitude.',
    answer: 'B',
    hints: ['Are both true? Does equal size explain why they do not cancel?'],
    working: [{ title: 'Judge each', text: 'Both are true. But equal and opposite forces would cancel if they acted on one body; they do not cancel because they act on different bodies, which R does not say.' }],
    explanation: 'Forces cancel only when they act on the same body.',
    errors: [
      { value: 'A', mistake: 'Took R as the explanation', why: 'Equal size alone would make them cancel on one body; the reason is that they act on different bodies.', misconceptionId: 'pair-same-body', key: true },
      { value: 'C', mistake: 'Thought the pair can be unequal', why: 'The third law makes the two forces equal in size, always.', misconceptionId: 'bigger-pushes-harder' },
    ],
  }),
  mcq(10, 'third-law', 'practice', {
    prompt: 'A loaded truck and a small car collide head-on. During the collision, how do the forces they exert on each other compare?',
    options: [
      { id: 'a', text: 'They are equal in size and opposite in direction.' },
      { id: 'b', text: 'The truck’s force on the car is larger, because the truck is heavier.' },
      { id: 'c', text: 'They cancel, so neither vehicle’s velocity changes much.' },
      { id: 'd', text: 'The truck exerts its force first, and the car’s force follows.' },
    ],
    answer: 'a',
    hints: ['The two forces are an action–reaction pair.'],
    working: [{ title: 'Reason', text: 'By the third law the forces are equal and opposite at every instant. The car, with far less mass, gets a far larger acceleration (a = F/m), which is why it is damaged more.' }],
    explanation: 'Equal forces, unequal masses, unequal effects.',
    errors: [
      { value: 'b', mistake: 'Gave the heavier body the larger force', why: 'The forces are equal; the heavier truck simply accelerates less.', misconceptionId: 'bigger-pushes-harder', key: true },
      { value: 'c', mistake: 'Cancelled the pair', why: 'The forces act on different vehicles, so each changes that vehicle’s velocity.', misconceptionId: 'pairs-cancel' },
      { value: 'd', mistake: 'Thought the reaction comes later', why: 'The two forces of a pair act at the same instant.', misconceptionId: 'reaction-later' },
    ],
  }),
  mcq(11, 'momentum-conservation', 'foundation', {
    prompt: 'Tenzin stands at rest on smooth ice and throws a heavy ball forwards. What happens to Tenzin?',
    options: [
      { id: 'a', text: 'Tenzin slides backwards, with momentum equal in size and opposite to the ball’s.' },
      { id: 'b', text: 'Tenzin stays at rest, because Tenzin did the pushing.' },
      { id: 'c', text: 'Tenzin slides backwards at the same speed as the ball.' },
      { id: 'd', text: 'Tenzin slides forwards, following the ball.' },
    ],
    answer: 'a',
    hints: ['Before the throw the total momentum is zero.'],
    working: [{ title: 'Reason', text: 'With no horizontal force from outside, the total momentum stays zero: Tenzin’s momentum must cancel the ball’s, so Tenzin moves backwards, more slowly than the ball.' }],
    explanation: 'The ball pushes back on the thrower as hard as the thrower pushes it.',
    errors: [
      { value: 'b', mistake: 'Thought the thrower stays still', why: 'By the third law the ball pushes Tenzin back; on smooth ice nothing stops Tenzin sliding.', misconceptionId: 'no-recoil', key: true },
      { value: 'c', mistake: 'Gave both the same speed', why: 'The momenta are equal in size; Tenzin, being heavier, moves more slowly.', misconceptionId: 'same-speed' },
      { value: 'd', mistake: 'Got the direction wrong', why: 'The momenta must add to zero, so Tenzin moves opposite to the ball.', misconceptionId: 'direction-ignored' },
    ],
  }),
  ar(12, 'momentum-conservation', {
    assertion: 'When a rifle is fired, it recoils with a much smaller speed than the bullet’s.',
    reason: 'The total momentum of the rifle and the bullet stays zero, and the rifle’s mass is much larger than the bullet’s.',
    answer: 'A',
    hints: ['Write mv = MV.'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: from mv = MV, V = (m/M)v, which is small because M is much larger than m.' }],
    explanation: 'Equal and opposite momenta: the heavier body moves more slowly.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'R gives the recoil speed directly: V = mv/M.', misconceptionId: 'recoil-ratio', key: true },
      { value: 'C', mistake: 'Doubted that momentum is conserved here', why: 'The explosion is an internal force; with no outside horizontal force, the total momentum stays zero.', misconceptionId: 'no-recoil' },
    ],
  }),
  long(13, 'momentum-conservation', 'medium', {
    prompt: 'Two bodies A and B collide, and no external force acts on them. Using Newton’s second and third laws, show that their total momentum is the same after the collision as before. (3 marks)',
    hints: ['Write the second law for each body over the same contact time, then use the third law.'],
    working: [{ title: 'Points', text: 'Second law for A and for B; third law with the same Δt; total momentum unchanged.' }],
    explanation: 'Conservation of momentum is the second and third laws together.',
    model: [
      { text: 'During the contact time Δt, the second law gives the force on A, F_AB = Δp_A/Δt, and the force on B, F_BA = Δp_B/Δt.', marks: 1 },
      { text: 'By the third law F_AB = −F_BA; both act for the same Δt, so Δp_A = −Δp_B.', marks: 1 },
      { text: 'Hence Δp_A + Δp_B = 0: p_A + p_B after the collision equals p_A + p_B before, so the total momentum is conserved.', marks: 1 },
    ],
  }),
  order(14, 'momentum-conservation', 3, {
    prompt: 'Put the steps that show momentum is conserved in a collision in order.',
    items: [
      { id: 'setup', text: 'Two balls A and B collide; during the contact each feels only the other’s push, and no external force acts.' },
      { id: 'second', text: 'So the only force on each ball is the other’s push, and the second law gives F_AB = Δp_A/Δt and F_BA = Δp_B/Δt.' },
      { id: 'third', text: 'By the third law F_AB = −F_BA, so these give Δp_A/Δt = −Δp_B/Δt.' },
      { id: 'cancel', text: 'Both forces act for the same time Δt, so Δp_A = −Δp_B.' },
      { id: 'sum', text: 'Therefore Δp_A + Δp_B = 0: the total momentum after the collision equals the total before.' },
    ],
    answer: ['setup', 'second', 'third', 'cancel', 'sum'],
    hints: ['Each step uses the one before it: the set-up, the second-law expressions, the third law applied to them, cancelling Δt, then the sum.'],
    working: [{ title: 'Order', text: 'Set-up; second law for each ball; third law on those two expressions; cancel the common Δt; add the changes.' }],
    explanation: 'Each step needs the one before it, so only one order works: the third law is applied to the two second-law expressions, so they must come first.',
    errors: [
      { value: 'third', mistake: 'Used the third law before writing the second-law expressions', why: 'The third-law step equates Δp_A/Δt and −Δp_B/Δt, which come from the second law.', misconceptionId: 'derivation-order' },
      { value: 'sum', mistake: 'Wrote the conclusion before the changes were found', why: 'Δp_A + Δp_B = 0 follows only from Δp_A = −Δp_B.', misconceptionId: 'derivation-order' },
    ],
  }),
  mcq(15, 'equilibrium', 'foundation', {
    prompt: 'Three forces act on a ring and keep it at rest. Two of them are 5 N towards the east and 12 N towards the north. What is the third force?',
    options: [
      { id: 'a', text: '13 N, opposite to the resultant of the other two' },
      { id: 'b', text: '17 N, opposite to the resultant of the other two' },
      { id: 'c', text: '7 N, opposite to the resultant of the other two' },
      { id: 'd', text: '12 N, towards the south' },
    ],
    answer: 'a',
    hints: ['The third force must cancel the resultant of the first two.', 'Perpendicular forces add by Pythagoras.'],
    working: [{ title: 'Resultant', text: '$R = \\sqrt{5^2 + 12^2} = \\sqrt{169} = 13$ N, so the third force is 13 N pointing the opposite way (west of south).' }],
    explanation: 'In equilibrium each force is equal and opposite to the resultant of the others.',
    errors: [
      { value: 'b', mistake: 'Added the sizes', why: 'The forces are at right angles: add them as vectors, √(5² + 12²).', misconceptionId: 'magnitudes-added', key: true },
      { value: 'c', mistake: 'Subtracted the sizes', why: 'Forces at right angles neither add nor subtract as plain numbers.', misconceptionId: 'magnitudes-subtracted' },
      { value: 'd', mistake: 'Balanced only the larger force', why: 'The third force must cancel both forces at once, that is their resultant; 12 N south would leave the 5 N east force unbalanced.', misconceptionId: 'one-force-balanced' },
    ],
  }),
  ar(16, 'equilibrium', {
    assertion: 'A body in equilibrium must be at rest.',
    reason: 'When the net force on a body is zero, its velocity must be zero.',
    answer: 'D',
    hints: ['What does zero net force fix: the velocity or the acceleration?'],
    working: [{ title: 'Judge each', text: 'Both are false. Zero net force means zero acceleration, so the velocity stays constant; a body moving steadily in a straight line is in equilibrium too.' }],
    explanation: 'Equilibrium means unchanging velocity, which may or may not be zero.',
    errors: [
      { value: 'A', mistake: 'Took equilibrium to mean rest', why: 'A body moving at constant velocity has no net force on it, so it is in equilibrium.', misconceptionId: 'equilibrium-means-rest', key: true },
      { value: 'C', mistake: 'Accepted A', why: 'A is false for the same reason as R: zero net force fixes the acceleration, not the velocity.', misconceptionId: 'equilibrium-means-rest' },
    ],
  }),
  long(17, 'equilibrium', 'easy', {
    prompt: 'State the condition for a particle acted on by concurrent forces F₁, F₂ and F₃ to be in equilibrium. Write it in component form, and say what it means for a drawing of the three forces. (2 marks)',
    hints: ['Zero net force; then two axes; then head to tail.'],
    working: [{ title: 'Points', text: 'Vector sum zero with components; closed triangle.' }],
    explanation: 'Equilibrium of a particle needs only the forces to add to zero.',
    model: [
      { text: 'F₁ + F₂ + F₃ = 0, that is ΣFx = 0 and ΣFy = 0 (and ΣFz = 0) separately.', marks: 1 },
      { text: 'Drawn head to tail, the three forces form a closed triangle: each is equal and opposite to the resultant of the other two.', marks: 1 },
    ],
  }),
  mcq(18, 'common-forces', 'foundation', {
    prompt: 'In which of these cases is the normal force on a block smaller than the block’s weight?',
    options: [
      { id: 'a', text: 'The block rests on a ramp tilted to the horizontal.' },
      { id: 'b', text: 'The block rests on a level table and is pressed down from above.' },
      { id: 'c', text: 'The block rests on a level floor with a second block stacked on it.' },
      { id: 'd', text: 'In none of them: the normal force always equals the weight.' },
    ],
    answer: 'a',
    hints: ['The normal force balances whatever presses the block into the surface.'],
    working: [{ title: 'Reason', text: 'On a ramp only mg cos θ presses into the surface, so N = mg cos θ < mg. A push from above or a second block makes N larger than the weight.' }],
    explanation: 'The normal force is what the surface must supply; it equals mg only on a level surface with nothing else pressing.',
    errors: [
      { value: 'd', mistake: 'Took the normal force as the weight always', why: 'On a ramp the surface pushes only against mg cos θ.', misconceptionId: 'normal-is-weight', key: true },
      { value: 'b', mistake: 'Subtracted the push from above', why: 'A downward push adds to the weight, so N is larger.', misconceptionId: 'push-subtracted' },
      { value: 'c', mistake: 'Forgot that the top block presses down too', why: 'The floor holds up both blocks, so N on the lower block is more than its own weight.', misconceptionId: 'normal-is-weight' },
    ],
  }),
  mcq(19, 'friction', 'foundation', {
    prompt: 'Aarav pushes a heavy almirah horizontally with a force of 150 N, but it does not move. What is the frictional force of the floor on the almirah?',
    options: [
      { id: 'a', text: '150 N, opposite to the push' },
      { id: 'b', text: 'More than 150 N, which is why it does not move' },
      { id: 'c', text: 'μs times its weight, whatever the push' },
      { id: 'd', text: 'Zero, because it is not sliding' },
    ],
    answer: 'a',
    hints: ['The almirah stays at rest: what does that say about the net force on it?'],
    working: [{ title: 'Reason', text: 'At rest, the net horizontal force is zero, so static friction exactly matches the 150 N push.' }],
    explanation: 'Static friction is self-adjusting, up to its limit.',
    errors: [
      { value: 'b', mistake: 'Thought friction must beat the push', why: 'If friction were larger, the almirah would accelerate backwards; it only matches the push.', misconceptionId: 'friction-exceeds-push', key: true },
      { value: 'c', mistake: 'Thought static friction always takes its limit', why: 'μs N is the most it can be; here 150 N is enough.', misconceptionId: 'static-always-max' },
      { value: 'd', mistake: 'Thought there is no friction at rest', why: 'Without friction, the 150 N push would move it.', misconceptionId: 'no-friction-at-rest' },
    ],
  }),
  ar(20, 'friction', {
    assertion: 'The static friction on a body at rest can take any value from zero up to a limit.',
    reason: 'Static friction on a body always equals μs N.',
    answer: 'C',
    hints: ['Is μs N the value of static friction, or its largest value?'],
    working: [{ title: 'Judge each', text: 'A is true: static friction matches the applied force, up to μs N. R is false: μs N is only the limiting value, reached when the body is about to slide.' }],
    explanation: 'f_s ≤ μs N, with equality only at the point of sliding.',
    errors: [
      { value: 'A', mistake: 'Accepted R', why: 'If static friction were always μs N, a gently pushed box would be pulled backwards.', misconceptionId: 'static-always-max', key: true },
      { value: 'B', mistake: 'Took R as true', why: 'R confuses static friction with its limiting value.', misconceptionId: 'static-always-max' },
    ],
  }),
  mcq(21, 'friction', 'foundation', {
    prompt: 'Ball bearings are fitted between the axle and the hub of a bicycle wheel. Why?',
    options: [
      { id: 'a', text: 'They replace sliding with rolling, and rolling friction is much smaller.' },
      { id: 'b', text: 'They reduce the area of contact, and friction is proportional to the area.' },
      { id: 'c', text: 'They only reduce wear, since rolling friction is no smaller than sliding friction.' },
      { id: 'd', text: 'They remove friction from the hub completely.' },
    ],
    answer: 'a',
    hints: ['Compare a box dragged along the floor with the same box on rollers.'],
    working: [{ title: 'Reason', text: 'The balls roll between the axle and the hub instead of the two surfaces sliding over each other, and rolling friction is far smaller than sliding friction.' }],
    explanation: 'Wheels and bearings are the main way to cut friction; lubricants cut it further.',
    errors: [
      { value: 'b', mistake: 'Linked friction to the area of contact', why: 'For the same normal force, friction is independent of the area.', misconceptionId: 'friction-area', key: true },
      { value: 'c', mistake: 'Thought rolling friction is just as large', why: 'Rolling friction is much smaller than sliding friction for the same load.', misconceptionId: 'rolling-equals-sliding' },
      { value: 'd', mistake: 'Thought friction can be removed completely', why: 'Rolling friction is small but never zero; bearings still need oiling.', misconceptionId: 'friction-vanishes' },
    ],
  }),
  long(22, 'friction', 'medium', {
    prompt: 'State the laws of limiting friction. Define the coefficients of static and kinetic friction, and say which is usually larger. (3 marks)',
    hints: ['Proportional to N, independent of area, depends on the surfaces.'],
    working: [{ title: 'Points', text: 'The laws; the two coefficients; μk < μs.' }],
    explanation: 'Friction depends on how hard the surfaces are pressed together and what they are made of.',
    model: [
      { text: 'Limiting friction is proportional to the normal force, f_max = μs N, and acts along the surface, opposite to the motion that would start; for the same N it does not depend on the area of contact.', marks: 1 },
      { text: 'Once sliding begins, kinetic friction is f_k = μk N, nearly independent of the speed; μs and μk depend only on the nature of the two surfaces.', marks: 1 },
      { text: 'μs = f_max/N and μk = f_k/N; usually μk < μs, so it is harder to start a body sliding than to keep it sliding.', marks: 1 },
    ],
  }),
  mcq(23, 'circular-dynamics', 'foundation', {
    prompt: 'A car turns on a level, unbanked road at a steady speed without skidding. Which force supplies its centripetal force?',
    options: [
      { id: 'a', text: 'Static friction of the road on the tyres, towards the centre' },
      { id: 'b', text: 'An outward centrifugal force on the car' },
      { id: 'c', text: 'Kinetic friction, because the car is moving' },
      { id: 'd', text: 'The normal force of the road on the tyres' },
    ],
    answer: 'a',
    hints: ['Which real force on the car points towards the centre?'],
    working: [{ title: 'Reason', text: 'The tyres do not slip sideways, so static friction acts; it points towards the centre and supplies mv²/r. The normal force is vertical on a level road.' }],
    explanation: 'Centripetal force is a role played by a real force, here static friction.',
    errors: [
      { value: 'b', mistake: 'Took the centrifugal force as real', why: 'In the ground’s frame nothing pushes the car outwards; the net force points inwards.', misconceptionId: 'centrifugal-real', key: true },
      { value: 'c', mistake: 'Chose kinetic friction', why: 'The tyres roll without slipping sideways, so the friction is static.', misconceptionId: 'kinetic-friction-turn' },
      { value: 'd', mistake: 'Chose the normal force', why: 'On a level road the normal force is vertical and cannot point towards the centre.', misconceptionId: 'normal-provides' },
    ],
  }),
  ar(24, 'circular-dynamics', {
    assertion: 'If the string breaks while a stone is being whirled in a horizontal circle, the stone flies off along the tangent to the circle.',
    reason: 'With no net force on it, a body keeps the velocity it had at that instant.',
    answer: 'A',
    hints: ['Which way is the stone moving at the instant the string breaks?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: at every instant the stone’s velocity is along the tangent, and once the inward pull is gone (ignoring gravity’s small effect over a short time) it keeps that velocity.' }],
    explanation: 'Without the centripetal force, the first law takes over.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'A is the first law applied at the instant the string breaks.', misconceptionId: 'tangent-flyoff', key: true },
      { value: 'D', mistake: 'Thought the stone flies straight outwards', why: 'Nothing pushes the stone outwards; it simply keeps its tangential velocity.', misconceptionId: 'tangent-flyoff' },
    ],
  }),
  long(25, 'circular-dynamics', 'medium', {
    prompt: 'A car of mass m takes a level, unbanked curve of radius r. The coefficient of static friction between its tyres and the road is μs. Show that the greatest speed at which it can take the curve without skidding is √(μs r g). (2 marks)',
    hints: ['Vertical balance, then friction as the centripetal force, then its limit.'],
    working: [{ title: 'Points', text: 'N = mg with f = mv²/r; f ≤ μs N gives the limit.' }],
    explanation: 'Friction alone turns the car, and it has a limit.',
    model: [
      { text: 'Vertically N = mg; static friction f towards the centre supplies the centripetal force: f = mv²/r.', marks: 1 },
      { text: 'f ≤ μs N = μs mg, so mv²/r ≤ μs mg and v_max = √(μs r g), independent of the mass.', marks: 1 },
    ],
  }),
  long(26, 'banked-road', 'complex', {
    prompt: 'A car takes a curve of radius R banked at an angle θ to the horizontal. The coefficient of static friction between the tyres and the road is μs. Draw the forces on the car at its greatest safe speed and derive that speed. Write down the optimum speed, at which no friction is needed. (5 marks)',
    hints: ['At the greatest speed the car tends to slide up the bank, so friction acts down the slope.', 'Write one equation vertically and one along the radius, then put f = μs N.'],
    working: [{ title: 'Points', text: 'Diagram; vertical equation; radial equation; f = μs N; the result and the optimum speed.' }],
    explanation: 'The normal force’s horizontal part and friction together supply the centripetal force.',
    model: [
      { text: 'Free-body diagram: weight mg down, normal force N at right angles to the road, friction f down the slope.', marks: 1 },
      { text: 'Vertically: N cos θ = mg + f sin θ.', marks: 1 },
      { text: 'Along the radius: N sin θ + f cos θ = mv²/R.', marks: 1 },
      { text: 'At the greatest speed f = μs N; dividing, v²/(Rg) = (sin θ + μs cos θ)/(cos θ − μs sin θ).', marks: 1 },
      { text: 'v_max = √[R g (μs + tan θ)/(1 − μs tan θ)]; with μs = 0, the optimum speed v₀ = √(R g tan θ).', marks: 1 },
    ],
  }),
  mcq(27, 'banked-road', 'practice', {
    prompt: 'A car takes a banked curve more slowly than the optimum speed for which the curve was designed. Which way does the static friction on its tyres act?',
    options: [
      { id: 'a', text: 'Up the slope of the bank' },
      { id: 'b', text: 'Down the slope of the bank, as on every banked road' },
      { id: 'c', text: 'Nowhere: a banked road never needs friction' },
      { id: 'd', text: 'Down the slope, because a slower car needs more inward force' },
    ],
    answer: 'a',
    hints: ['Below the optimum speed, N sin θ is more than the mv²/R needed. Which way would the car slide?'],
    working: [{ title: 'Reason', text: 'At a low speed the tilted normal force gives more inward force than mv²/R, so the car tends to slide down the bank; friction opposes that and acts up the slope.' }],
    explanation: 'Friction acts down the slope above the optimum speed and up the slope below it.',
    errors: [
      { value: 'b', mistake: 'Thought friction always acts down a bank', why: 'That holds only above the optimum speed, when the car tends to slide up.', misconceptionId: 'friction-direction-banked', key: true },
      { value: 'c', mistake: 'Thought banking removes the need for friction', why: 'Banking alone is exact at one speed only, the optimum speed.', misconceptionId: 'banking-removes-friction' },
      { value: 'd', mistake: 'Thought a slower car needs more inward force', why: 'mv²/R is smaller at a lower speed, so the car tends to slide down, and friction acts up.', misconceptionId: 'friction-direction-banked' },
    ],
  }),
  mcq(28, 'connected-bodies', 'foundation', {
    prompt: 'Joseph stands on a weighing scale in a lift when the cable snaps and the lift falls freely. What does the scale read while it falls?',
    options: [
      { id: 'a', text: 'Zero' },
      { id: 'b', text: 'Joseph’s usual weight' },
      { id: 'c', text: 'Less than the usual weight, but not zero' },
      { id: 'd', text: 'More than the usual weight, because the lift is moving fast' },
    ],
    answer: 'a',
    hints: ['With up positive, N − mg = ma. What is a in free fall?'],
    working: [{ title: 'Second law', text: 'In free fall a = −g, so N − mg = −mg and N = 0: the scale reads zero.' }],
    explanation: 'Joseph and the scale fall together, so the scale has nothing to push against.',
    errors: [
      { value: 'b', mistake: 'Thought the scale still reads the weight', why: 'The scale reads the normal force, which is m(g − g) = 0 in free fall.', misconceptionId: 'free-fall-reading', key: true },
      { value: 'c', mistake: 'Took a downward acceleration smaller than g', why: 'Free fall means the whole acceleration is g, so N = m(g − g) = 0.', misconceptionId: 'acceleration-ignored' },
      { value: 'd', mistake: 'Used the speed as if it were an acceleration', why: 'Only the acceleration matters, and it points down, so the reading falls.', misconceptionId: 'velocity-for-acceleration' },
    ],
  }),
  mcq(29, 'connected-bodies', 'board', {
    case: LIFT,
    prompt: 'What does the scale read during the first 2 s?',
    options: [
      { id: 'a', text: '660 N' },
      { id: 'b', text: '516 N' },
      { id: 'c', text: '588 N' },
      { id: 'd', text: '72 N' },
    ],
    answer: 'a',
    hints: ['Up positive: N − mg = ma with a = +1.2 m/s².'],
    working: [{ title: 'Second law', text: '$N = m(g + a) = 60\\times(9.8 + 1.2) = 660$ N.' }],
    explanation: 'Speeding up on the way up, the floor must push harder than the weight.',
    errors: [
      { value: 'b', mistake: 'Took the acceleration as downwards', why: 'The lift speeds up while rising, so the acceleration points up: N = m(g + a).', misconceptionId: 'lift-direction', key: true },
      { value: 'c', mistake: 'Gave the weight', why: 'The lift is accelerating, so the reading is not mg = 588 N.', misconceptionId: 'acceleration-ignored' },
      { value: 'd', mistake: 'Gave only ma', why: 'The floor must also hold up the weight: N = mg + ma.', misconceptionId: 'weight-dropped' },
    ],
  }, BOARD),
  mcq(30, 'connected-bodies', 'board', {
    case: LIFT,
    prompt: 'What does the scale read while the lift rises at the steady 2.4 m/s?',
    options: [
      { id: 'a', text: '588 N' },
      { id: 'b', text: '732 N' },
      { id: 'c', text: '660 N' },
      { id: 'd', text: '60 N' },
    ],
    answer: 'a',
    hints: ['At a steady speed, what is the acceleration?'],
    working: [{ title: 'Second law', text: '$a = 0$, so $N = mg = 60\\times9.8 = 588$ N.' }],
    explanation: 'A steady speed, up or down, feels the same as standing still.',
    errors: [
      { value: 'b', mistake: 'Used the speed as if it were an acceleration', why: '2.4 m/s is a speed; at a steady speed a = 0.', misconceptionId: 'velocity-for-acceleration', key: true },
      { value: 'c', mistake: 'Kept the extra push of the first stage', why: 'Rising steadily needs no more than mg; the extra 72 N was needed only while speeding up.', misconceptionId: 'steady-needs-extra' },
      { value: 'd', mistake: 'Gave the mass instead of the weight', why: 'The scale reads newtons: mg = 588 N.', misconceptionId: 'mass-for-weight' },
    ],
  }, BOARD),
  mcq(31, 'connected-bodies', 'board', {
    case: LIFT,
    prompt: 'What does the scale read during the last 2 s, while the lift slows down to stop at the top?',
    options: [
      { id: 'a', text: '516 N' },
      { id: 'b', text: '660 N' },
      { id: 'c', text: '588 N' },
      { id: 'd', text: '72 N' },
    ],
    answer: 'a',
    hints: ['Rising but slowing down: which way does the acceleration point?'],
    working: [{ title: 'Second law', text: 'The acceleration is 1.2 m/s² downwards: $N = m(g - a) = 60\\times(9.8 - 1.2) = 516$ N.' }],
    explanation: 'Slowing down on the way up feels lighter, even though the lift is still rising.',
    errors: [
      { value: 'b', mistake: 'Went by the direction of motion', why: 'The lift still rises, but it is slowing, so the acceleration points down: N = m(g − a).', misconceptionId: 'lift-direction', key: true },
      { value: 'c', mistake: 'Gave the weight', why: 'The lift is decelerating, so the reading is not mg.', misconceptionId: 'acceleration-ignored' },
      { value: 'd', mistake: 'Gave only ma', why: 'The floor still holds up most of the weight: N = m(g − a).', misconceptionId: 'weight-dropped' },
    ],
  }, BOARD),
  integer(32, 'connected-bodies', 'medium', {
    prompt: 'Blocks of 3 kg and 2 kg hang from the two ends of a light string that passes over a smooth, light pulley, and are released. What is the tension in the string, in newtons?',
    answer: 24,
    unit: 'N',
    conventions: ['Take g = 10 m/s².', 'Give a whole number of newtons.'],
    hints: ['a = (m₁ − m₂)g/(m₁ + m₂).', 'Then T − m₂g = m₂a for the lighter block.'],
    working: [
      { title: 'Acceleration', text: '$a = \\dfrac{(3 - 2)\\times10}{3 + 2} = 2$ m/s².' },
      { title: 'Tension', text: '$T = m_2(g + a) = 2\\times(10 + 2) = 24$ N, which is $\\dfrac{2m_1m_2g}{m_1 + m_2}$.' },
    ],
    explanation: 'The tension lies between the two weights, 20 N and 30 N.',
    errors: [
      { value: 30, mistake: 'Took the tension as the heavier weight', why: 'The 3 kg block accelerates down, so the string pulls it up with less than 30 N.', misconceptionId: 'tension-is-weight' },
      { value: 20, mistake: 'Took the tension as the lighter weight', why: 'The 2 kg block accelerates up, so the string pulls it with more than 20 N.', misconceptionId: 'tension-is-weight' },
      { value: 12, mistake: 'Left out the factor 2', why: 'T = 2m₁m₂g/(m₁ + m₂) = 2 × 3 × 2 × 10/5.', misconceptionId: 'tension-factor' },
      { value: 25, mistake: 'Averaged the two weights', why: 'The tension comes from F = ma for one block, not from a mean.', misconceptionId: 'mean-of-weights' },
    ],
  }),
  statements(33, 'friction', 'medium', {
    statements: [
      'For the same two surfaces and the same normal force, limiting friction increases when the area of contact is increased.',
      'For most pairs of surfaces, kinetic friction is smaller than limiting static friction.',
    ],
    answer: 'D',
    conventions: [],
    hints: ['Which quantities does limiting friction depend on?', 'Is it harder to start a box sliding or to keep it sliding?'],
    working: [
      { title: 'Statement I', text: 'False: limiting friction is μs N, which does not depend on the area of contact.' },
      { title: 'Statement II', text: 'True: μk is usually less than μs, so a box is easier to keep sliding than to start.' },
    ],
    explanation: 'Friction depends on the normal force and the surfaces, not on the area.',
    errors: [
      { value: 'A', mistake: 'Thought friction grows with the area', why: 'For a given normal force, friction is independent of the area of contact, so Statement I is false.', misconceptionId: 'friction-area' },
      { value: 'B', mistake: 'Thought kinetic friction is the larger', why: 'μk < μs for most surfaces, so Statement II is true.', misconceptionId: 'kinetic-greater' },
    ],
  }),
  match(34, 'circular-dynamics', 'medium', {
    prompt: 'Match each body moving in a circle in List I with the force that supplies its centripetal force in List II.',
    listI: [
      { id: 'A', text: 'A car turning on a level road' },
      { id: 'B', text: 'The Moon going round the Earth' },
      { id: 'C', text: 'A puck tied to a string, circling on a smooth, level table' },
      { id: 'D', text: 'A car on a banked curve at its optimum speed' },
    ],
    listII: [
      { id: '1', text: 'Gravitational pull of the Earth' },
      { id: '2', text: 'Tension in the string' },
      { id: '3', text: 'Horizontal part of the normal force' },
      { id: '4', text: 'Static friction' },
    ],
    options: [
      { id: 'a', pairs: { A: '4', B: '1', C: '2', D: '3' } },
      { id: 'b', pairs: { A: '3', B: '1', C: '2', D: '4' } },
      { id: 'c', pairs: { A: '4', B: '1', C: '3', D: '2' } },
      { id: 'd', pairs: { A: '2', B: '1', C: '4', D: '3' } },
    ],
    answer: 'a',
    conventions: [],
    hints: ['For each body, ask which real force points towards the centre.'],
    working: [
      { title: 'Level and banked roads', text: 'Level road: static friction, A–4. Banked curve at the optimum speed: no friction, so the horizontal part of N, D–3.' },
      { title: 'Moon and puck', text: 'The Moon: gravity, B–1. The puck on a smooth table: the string’s tension, C–2.' },
    ],
    explanation: 'A–4, B–1, C–2, D–3.',
    errors: [
      { value: 'b', mistake: 'Swapped the level and the banked road', why: 'On a level road N is vertical, so friction turns the car; at the optimum speed on a bank, no friction is needed.', misconceptionId: 'banked-level-swap' },
      { value: 'c', mistake: 'Gave the puck to the normal force', why: 'The table’s normal force is vertical; only the string pulls the puck towards the centre.', misconceptionId: 'normal-provides' },
      { value: 'd', mistake: 'Gave the puck to friction', why: 'The table is smooth, so there is no friction on the puck.', misconceptionId: 'friction-provides-all' },
    ],
  }),
  multi(35, 'pseudo-force', 'complex', {
    prompt: 'A bob of mass m hangs on a light string from the roof of a car that accelerates steadily at a along a straight, level road. In the car the bob hangs still, with the string at angle θ to the vertical. Which of these are correct?',
    options: [
      { id: 'a', text: 'In the car’s frame, a pseudo force ma acts on the bob, pointing backwards.' },
      { id: 'b', text: 'tan θ = a/g.' },
      { id: 'c', text: 'The tension in the string is mg.' },
      { id: 'd', text: 'The bob hangs tilted towards the front of the car.' },
    ],
    answer: ['a', 'b'],
    conventions: [],
    hints: ['In the car’s frame the bob is at rest under mg, T and the pseudo force.', 'Which way does the pseudo force point?'],
    working: [
      { title: 'a and b', text: 'The pseudo force is −m a: backwards, size ma (a true). Balance: T sin θ = ma and T cos θ = mg, so tan θ = a/g (b true).' },
      { title: 'c and d', text: 'T = m√(g² + a²), more than mg (c false). The pseudo force pushes the bob back, so the string tilts towards the rear (d false).' },
    ],
    explanation: 'A bob in an accelerating car leans back, as passengers do.',
    errors: [
      { value: 'c', mistake: 'Left the pseudo force out of the tension', why: 'The string must balance both mg and ma, which are at right angles: T = m√(g² + a²).', misconceptionId: 'pseudo-ignored' },
      { value: 'd', mistake: 'Tilted the bob forwards', why: 'The pseudo force points against the acceleration, so the bob swings back.', misconceptionId: 'tilt-direction' },
    ],
  }),
  mcq(
    36,
    'pseudo-force',
    'entrance',
    {
      prompt: 'A bus on a straight road brakes with a steady deceleration of 2 m/s². A 0.5 kg ball lies on its smooth, level floor. Described from inside the bus, what happens to the ball?',
      options: [
        { id: 'a', text: 'It rolls towards the front at 2 m/s², as if pushed by a pseudo force of 1 N.' },
        { id: 'b', text: 'It stays at rest, since no real horizontal force acts on it.' },
        { id: 'c', text: 'It rolls towards the back at 2 m/s².' },
        { id: 'd', text: 'It rolls towards the front, pushed by a real 1 N force from the bus.' },
      ],
      answer: 'a',
      hints: ['The bus’s acceleration points backwards; the pseudo force points the other way.'],
      working: [{ title: 'In the bus’s frame', text: 'The bus accelerates at 2 m/s² backwards, so the pseudo force is m × 2 = 1 N forwards. With no friction, the ball accelerates forwards at 2 m/s² relative to the bus.' }],
      explanation: 'In the ground’s frame the ball simply keeps its speed while the bus slows down under it.',
      errors: [
        { value: 'b', mistake: 'Left out the pseudo force', why: 'In the braking bus’s frame, the ball needs −m a₀ for the laws to hold.', misconceptionId: 'pseudo-ignored', key: true },
        { value: 'c', mistake: 'Pointed the pseudo force along the bus’s acceleration', why: 'The bus’s acceleration is backwards, so the pseudo force is forwards.', misconceptionId: 'pseudo-direction' },
        { value: 'd', mistake: 'Took the pseudo force as a real push', why: 'Nothing in the bus pushes the ball; the pseudo force has no source and no reaction.', misconceptionId: 'pseudo-real' },
      ],
    },
    JEE_ADV,
  ),
];
