import type { ArQuestion, CaseStudy, ExamTag, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-9 Mechanical Properties of Fluids: qualitative MCQs and assertion–reason items; long
 * answers with marks per point on the pressure at a depth, Pascal's law, Bernoulli's equation, the terminal velocity, the
 * critical velocity, the excess pressure in a drop and the capillary rise; Torricelli's law in order; a case study on a
 * water tank (three 1-mark MCQs); the Phase B entrance kinds (integer, Statement I/II, match, one-or-more-correct); and
 * two entrance MCQs. The two items on buoyancy carry jee-adv alone, since only JEE Advanced names it; those on the
 * critical velocity do not carry jee-adv. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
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

const TANK: CaseStudy = {
  id: 'cs-water-tank',
  title: 'The water tank on the roof',
  text: 'A wide water tank, open to the air, stands on the roof of a house. The water in it is 1.6 m deep, and its base is 6.5 m above a tap in the kitchen. A wide pipe leads from the base of the tank down to the tap. The opening of the tap has an area of 1.5 cm². Take the density of water as 1000 kg/m³, g = 9.8 m/s² and the pressure of the atmosphere as 1.01 × 10⁵ Pa. The flow is steady; ignore viscosity.',
};

export const handwritten: Question[] = [
  mcq(1, 'fluid-pressure', 'foundation', {
    prompt: 'Before a storm the pressure of the atmosphere falls. The water level in an open tank stays the same. What happens to the gauge pressure and to the absolute pressure at the bottom of the tank?',
    options: [
      { id: 'a', text: 'The gauge pressure stays the same, and the absolute pressure falls.' },
      { id: 'b', text: 'Both fall by the same amount.' },
      { id: 'c', text: 'The gauge pressure falls, and the absolute pressure stays the same.' },
      { id: 'd', text: 'Both stay the same, because the water shields the bottom from the air.' },
    ],
    answer: 'a',
    hints: ['Write both pressures at the depth h. Which of them contains P₀?'],
    working: [{ title: 'Two pressures', text: 'Gauge: ρgh, with the same ρ, g and h, so it stays. Absolute: P₀ + ρgh, and P₀ has become smaller.' }],
    explanation: 'A gauge in open air reads zero in any weather: it compares with the air of the moment.',
    errors: [
      { value: 'b', mistake: 'Let the gauge pressure change with the air', why: 'The gauge pressure is P − P₀. Both P and P₀ fall by the same amount, so their difference stays.', misconceptionId: 'gauge-follows-air', key: true },
      { value: 'c', mistake: 'Swapped the two pressures', why: 'It is the absolute pressure that contains the pressure of the air.', misconceptionId: 'gauge-absolute-swapped' },
      { value: 'd', mistake: 'Thought that the pressure of the air does not reach the bottom', why: 'The air presses on the surface, and the water passes this pressure on to every depth.', misconceptionId: 'air-does-not-reach' },
    ],
  }),
  ar(2, 'fluid-pressure', {
    assertion: 'The wall of a dam is made thicker at its bottom than at its top.',
    reason: 'The pressure of the water grows with the depth below its surface.',
    answer: 'A',
    hints: ['Where does the water push hardest on the wall?'],
    working: [{ title: 'Judge each', text: 'A is true. R is true: P = P₀ + ρgh. The push of the water on each square metre of the wall is largest at the bottom, so the wall must be strongest there: R explains A.' }],
    explanation: 'The length of the lake behind the dam plays no part.',
    errors: [
      { value: 'B', mistake: 'Did not connect the two statements', why: 'The wall is thick where the water presses hardest, and that is at the greatest depth.', misconceptionId: 'depth-not-linked', key: true },
      { value: 'C', mistake: 'Took the pressure as the same at all depths', why: 'The water at the bottom carries the weight of all the water above it.', misconceptionId: 'same-at-all-depths' },
    ],
  }),
  mcq(3, 'fluid-pressure', 'practice', {
    prompt: 'A gauge that reads zero in open air is joined to the valve of a car tyre and shows 2.2 × 10⁵ Pa. What is the absolute pressure of the air in the tyre?',
    conventions: ['Atmospheric pressure = 1.01 × 10⁵ Pa.'],
    options: [
      { id: 'a', text: '3.21 × 10⁵ Pa' },
      { id: 'b', text: '2.20 × 10⁵ Pa' },
      { id: 'c', text: '1.19 × 10⁵ Pa' },
      { id: 'd', text: '4.22 × 10⁵ Pa' },
    ],
    answer: 'a',
    hints: ['What does the gauge show when the tyre is open to the air?'],
    working: [{ title: 'Absolute pressure', text: '$P = P_0 + P_{gauge} = 1.01\\times10^5 + 2.20\\times10^5 = 3.21\\times10^5$ Pa' }],
    explanation: 'A flat tyre is not empty: it still holds air at the pressure of the atmosphere.',
    errors: [
      { value: 'b', mistake: 'Took the reading as the absolute pressure', why: 'The gauge reads zero in open air, so it shows only the excess over the atmosphere.', misconceptionId: 'gauge-as-absolute', key: true },
      { value: 'c', mistake: 'Subtracted the pressure of the air', why: 'The reading already is the difference P − P₀. Add P₀ to get P.', misconceptionId: 'gauge-subtracted' },
      { value: 'd', mistake: 'Added the pressure of the air twice', why: 'The atmosphere counts once: P = P₀ + the reading.', misconceptionId: 'atmosphere-added' },
    ],
  }),
  long(4, 'fluid-pressure', 'medium', {
    prompt: 'A liquid of density ρ is at rest in an open vessel. Derive an expression for the absolute pressure at a depth h below its free surface. (3 marks)',
    hints: ['Choose an upright column of the liquid that reaches from the surface down to the depth h.', 'The column is at rest. Which vertical forces act on it?'],
    working: [{ title: 'Points', text: 'The column and its weight; the balance of the vertical forces; the result.' }],
    explanation: 'The area cancels, so the shape of the vessel does not matter.',
    model: [
      { text: 'Take an upright column of the liquid with the area of cross-section A, from the free surface down to the depth h. Its mass is ρAh, so its weight is ρAhg.', marks: 1 },
      { text: 'Vertical forces: the air pushes down on the top with P₀A, the liquid below pushes up on the base with PA. The column is at rest, so PA = P₀A + ρAhg.', marks: 1 },
      { text: 'Dividing by A: P = P₀ + ρgh, where P₀ is the atmospheric pressure. The excess P − P₀ = ρgh is the gauge pressure.', marks: 1 },
    ],
  }),
  mcq(5, 'pascals-law', 'practice', {
    prompt: 'A bottle is completely filled with water. A stopper of area 2 cm² fits in its neck like a piston and is pushed in with a force of 20 N. The bottom of the bottle has an area of 70 cm². By how much does the force of the water on the bottom grow?',
    conventions: ['The push does not break the bottle. Ignore friction at the stopper.'],
    options: [
      { id: 'a', text: '700 N' },
      { id: 'b', text: '20 N' },
      { id: 'c', text: '0.57 N' },
      { id: 'd', text: '1400 N' },
    ],
    answer: 'a',
    hints: ['What is passed on unchanged, the force or the pressure?'],
    working: [
      { title: 'Extra pressure', text: '$\\dfrac{20}{2\\times10^{-4}} = 1.0\\times10^5$ Pa everywhere in the water' },
      { title: 'Extra force on the bottom', text: '$1.0\\times10^5\\times70\\times10^{-4} = 700$ N' },
    ],
    explanation: 'This is why a sharp blow on the stopper of a full bottle can break its bottom.',
    errors: [
      { value: 'b', mistake: 'Passed on the force instead of the pressure', why: 'The pressure is the same everywhere; the force on a larger area is larger.', misconceptionId: 'same-force', key: true },
      { value: 'c', mistake: 'Gave the larger area the smaller force', why: 'Force = pressure × area, so the bottom gets 35 times the push, not 1/35 of it.', misconceptionId: 'force-inverted' },
      { value: 'd', mistake: 'Took 20 N as the force on each cm²', why: 'The 20 N act on 2 cm², so each cm² gets 10 N.', misconceptionId: 'force-as-pressure' },
    ],
  }),
  ar(6, 'pascals-law', {
    assertion: 'With a hydraulic lift a person can hold up a car with a force much smaller than its weight.',
    reason: 'In a hydraulic lift the work done on the car is much larger than the work done on the small piston.',
    answer: 'C',
    hints: ['Judge the force and the work separately.', 'How far does each piston move?'],
    working: [{ title: 'Judge each', text: 'A is true: equal pressures on unequal areas give unequal forces. R is false: the large piston moves less in the same ratio in which its force is larger, so without friction the two works are equal.' }],
    explanation: 'A machine can make a force larger, but not the energy.',
    errors: [
      { value: 'A', mistake: 'Thought that a gain in force is a gain in work', why: 'F₂x₂ = F₁x₁. The gain in force is paid for with distance, so R is false.', misconceptionId: 'work-gained', key: true },
      { value: 'D', mistake: 'Took the two forces as equal', why: 'The pressures are equal. The force on the small piston is smaller in the ratio of the areas, so A is true.', misconceptionId: 'same-force' },
    ],
  }),
  long(7, 'pascals-law', 'medium', {
    prompt: 'State Pascal’s law for a fluid. Using it, explain with a labelled sketch how a hydraulic lift holds up a heavy car with a small force. (3 marks)',
    hints: ['The law speaks of a change of pressure in an enclosed fluid.', 'Write the pressure under each piston.'],
    working: [{ title: 'Points', text: 'The law; equal extra pressures under the two pistons; the force on the car.' }],
    explanation: 'The liquid lets a small force act over a long path and a large one over a short path.',
    model: [
      { text: 'Pascal’s law: a change of pressure applied to an enclosed fluid at rest is transmitted undiminished to every part of the fluid and to the walls of the vessel.', marks: 1 },
      { text: 'Sketch: two cylinders joined by a liquid, with a small piston (area A₁, force F₁) and a large piston (area A₂) that carries the car. The extra pressure P = F₁/A₁ also acts under the large piston.', marks: 1 },
      { text: 'So the force on the large piston is F₂ = PA₂ = F₁A₂/A₁. Since A₂ is much larger than A₁, a small force F₁ holds up a large weight F₂.', marks: 1 },
    ],
  }),
  mcq(
    8,
    'buoyancy',
    'entrance',
    {
      prompt: 'A boat that carries a load of stones floats in a small pond. The stones are thrown into the pond and sink. What happens to the water level of the pond?',
      options: [
        { id: 'a', text: 'It falls.' },
        { id: 'b', text: 'It rises.' },
        { id: 'c', text: 'It stays the same.' },
        { id: 'd', text: 'It falls only if the boat is heavier than the stones.' },
      ],
      answer: 'a',
      hints: ['How much water is displaced because of the stones while the boat carries them?', 'And how much when they lie on the bottom?'],
      working: [
        { title: 'In the boat', text: 'The boat floats, so for the stones it displaces water of their weight. Stone is denser than water, so this volume is larger than that of the stones.' },
        { title: 'On the bottom', text: 'The stones displace only their own volume. The total volume displaced has become smaller, so the level falls.' },
      ],
      explanation: 'With wood in place of the stones, which floats, the level would not change.',
      errors: [
        { value: 'b', mistake: 'Counted only the stones that enter the water', why: 'The boat rises at the same time, and it gives back more volume than the stones take.', misconceptionId: 'sinking-raises-level', key: true },
        { value: 'c', mistake: 'Took the displaced volume as the same in both cases', why: 'A floating load displaces its weight of water; a sunk one displaces only its volume.', misconceptionId: 'floating-as-sunk' },
        { value: 'd', mistake: 'Let the weight of the boat decide', why: 'The part of the water displaced for the boat itself is the same before and after.', misconceptionId: 'boat-decides' },
      ],
    },
    ADVANCED,
  ),
  multi(9, 'buoyancy', 'medium', {
    prompt: 'A block of wood floats on water in a bucket on the floor of a lift. The lift, first at rest, begins to move up with a constant acceleration. After the water has settled, it is compared with the lift at rest. Which statements are right?',
    options: [
      { id: 'a', text: 'The upthrust on the block is larger.' },
      { id: 'b', text: 'The block floats deeper in the water.' },
      { id: 'c', text: 'The same fraction of the block is under water.' },
      { id: 'd', text: 'The gauge pressure at the bottom of the bucket is the same.' },
    ],
    answer: ['a', 'c'],
    conventions: ['The water does not spill, and it cannot be compressed.'],
    hints: ['Replace g by g + a in every place where it stands.'],
    working: [
      { title: 'The block', text: 'It must accelerate upward: $F_B - mg = ma$, so $F_B = m(g + a)$, larger than before (a is true). The upthrust is $\\rho V(g + a)$ with V the volume under water, so $V = m/\\rho$ as before (c is true, b is false).' },
      { title: 'The water', text: 'The gauge pressure at the bottom is $\\rho(g + a)h$, with the same h: it is larger (d is false).' },
    ],
    explanation: 'Floating depends only on the two densities.',
    errors: [
      { value: 'b', mistake: 'Made the block heavier but not the water', why: 'The upthrust grows in the same ratio as the apparent weight, so the block floats at the same depth.', misconceptionId: 'lift-sinks-deeper', key: true },
      { value: 'd', mistake: 'Left the acceleration out of the pressure', why: 'The water at the bottom must also accelerate the water above it, so it presses harder.', misconceptionId: 'lift-pressure-same' },
    ],
  }),
  mcq(10, 'continuity', 'foundation', {
    prompt: 'Water runs smoothly down from a tap in one unbroken stream. Why does the stream get thinner on its way down?',
    options: [
      { id: 'a', text: 'The water speeds up as it falls, so the same volume per second needs a smaller cross-section.' },
      { id: 'b', text: 'Less water passes a lower section in each second than a higher one.' },
      { id: 'c', text: 'The atmospheric pressure is much larger lower down and squeezes the stream.' },
      { id: 'd', text: 'The water slows down as it falls, so it needs less room.' },
    ],
    answer: 'a',
    hints: ['What happens to the speed of a falling body?', 'What stays the same along the stream?'],
    working: [{ title: 'Continuity', text: 'No water is lost on the way, so Av is the same at every height. Gravity makes v larger, so A gets smaller.' }],
    explanation: 'Lower down, the stream becomes too thin to stay whole and breaks into drops.',
    errors: [
      { value: 'b', mistake: 'Let water vanish on the way down', why: 'In a steady stream the same volume passes every section in each second.', misconceptionId: 'flow-lost', key: true },
      { value: 'c', mistake: 'Made the air responsible', why: 'Over the height of a stream the pressure of the air hardly changes.', misconceptionId: 'stream-squeezed' },
      { value: 'd', mistake: 'Gave the narrower part the smaller speed', why: 'Falling water speeds up. A slower stream would have to be wider.', misconceptionId: 'continuity-inverted' },
    ],
  }),
  ar(11, 'continuity', {
    assertion: 'In a steady flow two streamlines never cross.',
    reason: 'In a steady flow the velocity of the fluid at each point has one definite direction.',
    answer: 'A',
    hints: ['What does the tangent to a streamline show?', 'What would a point have where two streamlines cross?'],
    working: [{ title: 'Judge each', text: 'R is true: at a point of a steady flow every particle that arrives has the same velocity. If two streamlines crossed, there would be two tangents, and so two directions of the velocity, at one point. So A is true, and R explains it.' }],
    explanation: 'The same argument is used for the field lines of electricity and magnetism.',
    errors: [
      { value: 'B', mistake: 'Did not see that the direction of the velocity gives the tangent', why: 'A streamline has the velocity as its tangent. One direction at each point means one streamline through it: that is the explanation.', misconceptionId: 'streamlines-cross', key: true },
      { value: 'D', mistake: 'Thought that particles from two sides may cross their paths in a steady flow', why: 'Then the velocity at the crossing would have two directions at once, which a steady flow does not allow.', misconceptionId: 'streamlines-cross' },
    ],
  }),
  long(12, 'bernoulli', 'complex', {
    prompt: 'State Bernoulli’s principle with its conditions, and derive Bernoulli’s equation for a liquid that flows through a pipe of changing width and height. (5 marks)',
    hints: ['Follow the volume that enters at one end and leaves at the other in a short time Δt.', 'The work done by the pressures equals the change of kinetic and potential energy.'],
    working: [{ title: 'Points', text: 'Statement and conditions with the equal volumes; the work; ΔK; ΔU; the equation.' }],
    explanation: 'It is the work–energy theorem written for each cubic metre of the liquid.',
    model: [
      { text: 'For the steady flow of a fluid that has no viscosity and cannot be compressed, P + ½ρv² + ρgh is constant along a streamline. In the time Δt the volume ΔV = A₁v₁Δt enters at end 1, and the same volume ΔV = A₂v₂Δt leaves at end 2.', marks: 1 },
      { text: 'Work done on the liquid by the pressures at the two ends: P₁ΔV − P₂ΔV = (P₁ − P₂)ΔV.', marks: 1 },
      { text: 'Change of kinetic energy of the mass ρΔV: ΔK = ½ρΔV(v₂² − v₁²).', marks: 1 },
      { text: 'Change of potential energy of the same mass: ΔU = ρgΔV(h₂ − h₁).', marks: 1 },
      { text: 'Work–energy theorem: (P₁ − P₂)ΔV = ΔK + ΔU. Dividing by ΔV: P₁ + ½ρv₁² + ρgh₁ = P₂ + ½ρv₂² + ρgh₂.', marks: 1 },
    ],
  }),
  mcq(13, 'bernoulli', 'practice', {
    prompt: 'Two light table-tennis balls hang side by side on threads, a few centimetres apart. Someone blows a fast, steady stream of air through the gap between them. What do the balls do?',
    options: [
      { id: 'a', text: 'They move towards each other.' },
      { id: 'b', text: 'They move apart.' },
      { id: 'c', text: 'They stay where they are.' },
      { id: 'd', text: 'They are only carried along by the stream, and the gap between them stays as it is.' },
    ],
    answer: 'a',
    hints: ['Compare the pressure in the gap with that on the outer sides of the balls.'],
    working: [{ title: 'Pressures', text: 'In the gap the air is fast, so its pressure is lower than that of the still air on the outer sides. Each ball is pushed towards the gap.' }],
    explanation: 'For the same reason two boats that sail side by side in a narrow channel are drawn together.',
    errors: [
      { value: 'b', mistake: 'Thought that a stream of air pushes the balls out of its way', why: 'The air is blown past the balls, not at them. What counts is the pressure beside the stream, and it is lower.', misconceptionId: 'blow-pushes-apart', key: true },
      { value: 'c', mistake: 'Thought that moving air has no effect on the pressure', why: 'Where the air is faster, its pressure is lower, so the pushes on the two sides of a ball no longer balance.', misconceptionId: 'no-force-from-flow' },
      { value: 'd', mistake: 'Counted only the drag of the stream', why: 'The stream may take the balls along a little, but it also lowers the pressure in the gap, and this pushes them together.', misconceptionId: 'no-force-from-flow' },
    ],
  }),
  ar(14, 'bernoulli', {
    assertion: 'When water flows steadily through a level pipe, its pressure is lower in a narrow part than in a wide part.',
    reason: 'In a level pipe the water gains kinetic energy on its way into a narrow part, and the difference of the pressures does the work for it.',
    answer: 'A',
    hints: ['What does continuity say about the speed in the narrow part?', 'Where does the extra kinetic energy come from?'],
    working: [{ title: 'Judge each', text: 'R is true: the water is faster in the narrow part, the height does not change, so only the pressures can do the work. This work is positive only if the pressure behind, in the wide part, is larger: A is true, and R explains it.' }],
    explanation: 'This is Bernoulli’s principle for a level pipe, in words.',
    errors: [
      { value: 'D', mistake: 'Expected a higher pressure in the narrow part', why: 'A higher pressure in front would slow the water down. It speeds up, so the pressure in front is lower.', misconceptionId: 'fast-means-high-pressure', key: true },
      { value: 'B', mistake: 'Did not link the energy with the pressure', why: 'The gain in kinetic energy is exactly the work of the pressure difference, so it explains the lower pressure.', misconceptionId: 'energy-not-linked' },
    ],
  }),
  order(15, 'bernoulli-uses', 3, {
    prompt: 'A wide open tank has a small hole at the depth h below the surface of the liquid. Put the steps that derive the speed of efflux in order.',
    items: [
      { id: 'points', text: 'Point 1 is chosen on the surface of the liquid, and point 2 in the jet just outside the hole.' },
      { id: 'equation', text: 'Bernoulli’s equation is written for these two points: P₁ + ½ρv₁² + ρgh = P₂ + ½ρv₂².' },
      { id: 'values', text: 'In this equation P₁ = P₂ = P₀ (both points are open to the air) and v₁ ≈ 0 (small hole, wide tank) are put in.' },
      { id: 'reduce', text: 'What remains after P₀ has cancelled is ρgh = ½ρv₂².' },
      { id: 'result', text: 'The density cancels as well, and the root gives v₂ = √(2gh).' },
    ],
    answer: ['points', 'equation', 'values', 'reduce', 'result'],
    hints: ['First say where the two points are; the equation needs them.', 'The special values are put into an equation that is already written.'],
    working: [{ title: 'Order', text: 'The points; the general equation; the special values; what remains; the speed.' }],
    explanation: 'Each step uses the one before it, so only one order works.',
    errors: [
      { value: 'values', mistake: 'Put in the special values before the equation was written', why: 'P₁, P₂ and v₁ are terms of Bernoulli’s equation, so the equation comes first.', misconceptionId: 'derivation-order' },
      { value: 'reduce', mistake: 'Used the short equation before the terms had cancelled', why: 'ρgh = ½ρv₂² is true only after P₁ = P₂ and v₁ ≈ 0 have been put in.', misconceptionId: 'derivation-order' },
    ],
  }),
  ar(16, 'bernoulli-uses', {
    assertion: 'Two equal wide open tanks have equal small holes at the same depth. One holds water, the other mercury. If viscosity is ignored, both liquids come out with the same speed.',
    reason: 'At the same depth the gauge pressure in mercury is larger than in water.',
    answer: 'B',
    hints: ['Which quantities stand in the formula for the speed of efflux?', 'Would the reason alone make you expect equal speeds?'],
    working: [{ title: 'Judge each', text: 'A is true: v = √(2gh) does not contain the density. R is true: ρgh is larger for the denser liquid. But a larger pressure does not explain equal speeds. The explanation is that the denser liquid also has more mass to set in motion, in the same ratio.' }],
    explanation: 'It is the same with free fall: a heavy stone is pulled harder, but it does not fall faster.',
    errors: [
      { value: 'A', mistake: 'Took two true statements as cause and effect', why: 'A larger pressure alone would point to a faster jet, not to an equal one. So R is not the reason for A.', misconceptionId: 'density-in-efflux', key: true },
      { value: 'D', mistake: 'Let the denser liquid come out faster, and doubted the reason too', why: 'The density cancels from ρgh = ½ρv², so the speeds are equal. The gauge pressure ρgh is indeed larger in mercury.', misconceptionId: 'density-in-efflux' },
    ],
  }),
  mcq(17, 'bernoulli-uses', 'practice', {
    prompt: 'A ball flies to the right through still air. It spins about a level axis so that its top moves backwards, to the left, and its bottom moves forwards, to the right, as seen from its centre. In which direction does the spin push the ball?',
    options: [
      { id: 'a', text: 'Upwards' },
      { id: 'b', text: 'Downwards' },
      { id: 'c', text: 'Forwards, to the right' },
      { id: 'd', text: 'In no direction, because the air is still' },
    ],
    answer: 'a',
    conventions: ['The surface of the ball is rough, and it carries some air round with it.'],
    hints: ['As seen from the ball, the air streams past it to the left.', 'On which side does the air carried round move the same way as this stream?'],
    working: [
      { title: 'Speeds', text: 'As seen from the ball, the air streams to the left. At the top the surface also carries air to the left, so there the air is faster; at the bottom it is slower.' },
      { title: 'Pressures', text: 'The faster air at the top has the lower pressure, so the ball is pushed up.' },
    ],
    explanation: 'With such a spin a ball stays in the air longer than one without it.',
    errors: [
      { value: 'b', mistake: 'Pushed the ball away from the faster air', why: 'The faster air has the lower pressure, so the ball is pushed towards it.', misconceptionId: 'lift-from-high-speed-side', key: true },
      { value: 'c', mistake: 'Let the spin drive the ball like a wheel', why: 'A wheel is driven by the ground. In air the spin makes the speeds above and below different, so the force is up or down.', misconceptionId: 'magnus-direction' },
      { value: 'd', mistake: 'Looked at the air and not at the motion of the ball through it', why: 'The ball moves through the air, so as seen from the ball the air streams past it.', misconceptionId: 'magnus-direction' },
    ],
  }),
  statements(18, 'bernoulli-uses', 'medium', {
    statements: ['When a wing gets a lift from the air that streams past it, the air is faster along its upper side than along its lower side.', 'Bernoulli’s equation P + ½ρv² + ρgh = constant can be used for turbulent flow as well as for steady flow.'],
    answer: 'C',
    conventions: [],
    hints: ['On which side of a wing with lift is the pressure lower?', 'Which conditions were used in deriving the equation?'],
    working: [
      { title: 'Statement I', text: 'True: lift means a lower pressure above the wing than below, and the lower pressure belongs to the faster air.' },
      { title: 'Statement II', text: 'False: the derivation needs a steady flow. In turbulent flow the velocity and the pressure at a point change all the time, and energy turns into heat.' },
    ],
    explanation: 'Before you use the equation, check its conditions: steady, no viscosity, no compression.',
    errors: [
      { value: 'A', mistake: 'Used Bernoulli’s equation without its conditions', why: 'It holds along a streamline of a steady flow. A turbulent flow is not steady.', misconceptionId: 'bernoulli-everywhere', key: true },
      { value: 'D', mistake: 'Put the faster air under the wing', why: 'The wing is lifted towards the lower pressure, and that is on the side of the faster air: above.', misconceptionId: 'lift-from-high-speed-side' },
    ],
  }),
  mcq(19, 'viscosity', 'foundation', {
    prompt: 'A jar of engine oil and a jar of air are both heated from 20 °C to 60 °C. What happens to their viscosities?',
    options: [
      { id: 'a', text: 'That of the oil falls, and that of the air grows.' },
      { id: 'b', text: 'Both fall.' },
      { id: 'c', text: 'That of the oil grows, and that of the air falls.' },
      { id: 'd', text: 'Both grow.' },
    ],
    answer: 'a',
    hints: ['Think of honey that is warmed.', 'Gases behave in the opposite way.'],
    working: [{ title: 'Two causes', text: 'In a liquid the molecules hold on to each other; heat loosens this hold, so the layers slide more easily. In a gas the drag comes from molecules that cross from layer to layer; when it is hot they are faster and cross more often.' }],
    explanation: 'That is why an engine turns with more effort on a cold morning.',
    errors: [
      { value: 'b', mistake: 'Used the rule for liquids for a gas as well', why: 'In a gas faster molecules carry more momentum between the layers, so the viscosity grows.', misconceptionId: 'heating-same-for-all', key: true },
      { value: 'c', mistake: 'Swapped the liquid and the gas', why: 'Warm oil flows more easily, not less.', misconceptionId: 'heating-swapped' },
      { value: 'd', mistake: 'Used the rule for gases for a liquid as well', why: 'Oil gets thinner when it is heated.', misconceptionId: 'heating-same-for-all' },
    ],
  }),
  match(20, 'viscosity', 'medium', {
    prompt: 'Match each quantity in List I with its SI unit in List II.',
    listI: [
      { id: 'A', text: 'Coefficient of viscosity' },
      { id: 'B', text: 'Surface tension' },
      { id: 'C', text: 'Strain rate (velocity gradient)' },
      { id: 'D', text: 'Gauge pressure' },
    ],
    listII: [
      { id: '1', text: 'J/m²' },
      { id: '2', text: 'J/m³' },
      { id: '3', text: 'kg/(m s)' },
      { id: '4', text: 's⁻¹' },
    ],
    options: [
      { id: 'a', pairs: { A: '4', B: '1', C: '3', D: '2' } },
      { id: 'b', pairs: { A: '3', B: '2', C: '4', D: '1' } },
      { id: 'c', pairs: { A: '1', B: '3', C: '4', D: '2' } },
      { id: 'd', pairs: { A: '3', B: '1', C: '4', D: '2' } },
    ],
    answer: 'd',
    conventions: [],
    hints: ['Viscosity is a stress divided by a strain rate.', 'Two of the quantities are energies: one per unit area, one per unit volume.'],
    working: [
      { title: 'Viscosity and strain rate', text: 'v/l is (m/s)/m = s⁻¹: C–4. η is Pa s = (N/m²) s = kg/(m s): A–3.' },
      { title: 'Two energies', text: 'Surface tension is energy per area: B–1. Pressure is N/m² = N m/m³ = J/m³: D–2.' },
    ],
    explanation: 'A–3, B–1, C–4, D–2.',
    errors: [
      { value: 'a', mistake: 'Swapped viscosity and strain rate', why: 'The strain rate is a velocity divided by a length, so it has only the second in its unit.', misconceptionId: 'viscosity-units-mixed', key: true },
      { value: 'b', mistake: 'Swapped an energy per area with an energy per volume', why: 'Surface tension belongs to a surface (m²), pressure to a volume (m³).', misconceptionId: 'viscosity-units-mixed' },
      { value: 'c', mistake: 'Swapped viscosity and surface tension', why: 'Pa s = kg/(m s), but N/m = J/m² = kg/s².', misconceptionId: 'viscosity-units-mixed' },
    ],
  }),
  mcq(21, 'stokes-law', 'foundation', {
    prompt: 'A small steel ball is let go from rest just below the surface of thick oil in a tall jar. How does its speed change on the way down?',
    options: [
      { id: 'a', text: 'It grows less and less quickly, and then stays constant.' },
      { id: 'b', text: 'It grows at a constant rate all the way.' },
      { id: 'c', text: 'It is constant from the first moment.' },
      { id: 'd', text: 'It grows, and then falls back to zero.' },
    ],
    answer: 'a',
    hints: ['At the start the ball is at rest. How large is the drag then?', 'What happens to the drag as the speed grows?'],
    working: [{ title: 'Net force', text: 'At the start there is no drag, so the net force is largest. The drag 6πηrv grows with the speed, so the net force and the acceleration shrink to zero. After that the speed does not change.' }],
    explanation: 'A net force of zero means a constant velocity, not rest.',
    errors: [
      { value: 'b', mistake: 'Treated it as a free fall', why: 'In a free fall there is no drag. Here the drag grows with the speed and takes away more and more of the net force.', misconceptionId: 'keeps-speeding-up', key: true },
      { value: 'c', mistake: 'Gave the ball its final speed at once', why: 'It starts from rest and needs a short time to speed up.', misconceptionId: 'constant-at-once' },
      { value: 'd', mistake: 'Let the drag stop the ball', why: 'When the forces balance, the acceleration is zero. The drag never becomes larger than weight minus upthrust.', misconceptionId: 'slows-to-rest' },
    ],
  }),
  long(22, 'stokes-law', 'medium', {
    prompt: 'A small ball of radius r and density ρ falls through a liquid of density σ and viscosity η. Explain why it reaches a constant velocity, and derive an expression for it. (3 marks)',
    hints: ['Name three forces and their directions.', 'What is the acceleration when the velocity is constant?'],
    working: [{ title: 'Points', text: 'The three forces; the balance; the expression.' }],
    explanation: 'The formula shows that a ball twice as dense or twice as large does not simply fall twice as fast.',
    model: [
      { text: 'Forces on the ball: its weight (4/3)πr³ρg downwards; the upthrust (4/3)πr³σg and the viscous drag 6πηrv (Stokes’ law) upwards. The drag is zero at the start and grows with v.', marks: 1 },
      { text: 'So the net force shrinks as the ball speeds up. When it is zero, the ball no longer accelerates and moves with the terminal velocity v: (4/3)πr³(ρ − σ)g = 6πηrv.', marks: 1 },
      { text: 'Hence v = 2r²(ρ − σ)g/(9η).', marks: 1 },
    ],
  }),
  mcq(
    23,
    'stokes-law',
    'entrance',
    {
      prompt: 'Each of 27 equal small raindrops falls through still air with the terminal velocity v. They join and form one round drop. What is its terminal velocity?',
      conventions: ['Stokes’ law holds for the small drops and for the large one.'],
      options: [
        { id: 'a', text: '9v' },
        { id: 'b', text: '3v' },
        { id: 'c', text: '27v' },
        { id: 'd', text: '729v' },
      ],
      answer: 'a',
      hints: ['The volume of the water is kept. How large is the new radius?', 'How does the terminal velocity depend on the radius?'],
      working: [
        { title: 'Radius', text: '$R^3 = 27r^3$, so $R = 3r$.' },
        { title: 'Terminal velocity', text: '$v\\propto r^2$, so it becomes $3^2 = 9$ times as large.' },
      ],
      explanation: 'That is why heavy rain falls faster than drizzle.',
      errors: [
        { value: 'b', mistake: 'Took the terminal velocity as proportional to the radius', why: 'The radius is 3 times as large, and v goes as r².', misconceptionId: 'radius-not-squared', key: true },
        { value: 'c', mistake: 'Took the number of drops as the factor of the speed', why: 'The volume, not the speed, is 27 times as large.', misconceptionId: 'number-as-factor' },
        { value: 'd', mistake: 'Took the radius as 27 times as large', why: 'The volume goes as r³, so the radius is only 3 times as large.', misconceptionId: 'number-as-factor' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    24,
    'critical-velocity',
    'foundation',
    {
      prompt: 'Which change makes the flow of a liquid in a pipe more likely to become turbulent?',
      options: [
        { id: 'a', text: 'The liquid is heated, so that it becomes less viscous; its speed stays the same.' },
        { id: 'b', text: 'It is replaced by a more viscous liquid of the same density, at the same speed.' },
        { id: 'c', text: 'The pipe is replaced by a narrower one, with the same speed of the liquid.' },
        { id: 'd', text: 'None of these: a liquid that flows in layers always goes on flowing in layers.' },
      ],
      answer: 'a',
      hints: ['How does each change affect ρvd/η?'],
      working: [{ title: 'Reynolds number', text: 'A smaller η makes ρvd/η larger, so the flow comes closer to turbulence. A larger η or a smaller d makes it smaller.' }],
      explanation: 'Viscosity damps disturbances; without it they grow into eddies.',
      errors: [
        { value: 'b', mistake: 'Thought that a thick liquid is easily disturbed', why: 'Viscosity keeps the layers in order. A thicker liquid stays streamline up to a higher speed.', misconceptionId: 'viscosity-makes-turbulent', key: true },
        { value: 'c', mistake: 'Thought that a narrow pipe makes the flow turbulent at the same speed', why: 'With the same v, a smaller d gives a smaller Reynolds number. Narrowing one pipe is different, because then the speed grows too.', misconceptionId: 'narrow-makes-turbulent' },
        { value: 'd', mistake: 'Took the kind of flow as a property of the liquid', why: 'It depends on the speed, the pipe and the viscosity as well: every liquid can become turbulent.', misconceptionId: 'reynolds-fixed' },
      ],
    },
    NO_ADVANCED,
  ),
  ar(25, 'critical-velocity', {
    assertion: 'In the same pipe, glycerine can flow in streamlines at a speed at which the flow of water is turbulent.',
    reason: 'The critical velocity in a given pipe is larger for a liquid with a larger ratio of viscosity to density.',
    answer: 'A',
    hints: ['Write the critical velocity in terms of η, ρ and d.', 'Glycerine is far more viscous than water, and its density is only a little larger.'],
    working: [{ title: 'Judge each', text: 'R is true: v_c = Rₑη/(ρd), so for one pipe it grows with η/ρ. For glycerine η/ρ is many hundreds of times that of water, so its critical velocity is far higher. A is true, and R explains it.' }],
    explanation: 'What counts is η/ρ, not η alone.',
    errors: [
      { value: 'B', mistake: 'Did not link the critical velocity with the kind of flow', why: 'Below its critical velocity a liquid flows in streamlines. That of glycerine is higher, and this is just what the assertion describes.', misconceptionId: 'critical-link', key: true },
      { value: 'D', mistake: 'Took a thick liquid to be the first to become turbulent', why: 'Viscosity damps the eddies, so a thick liquid stays in streamlines longer.', misconceptionId: 'viscosity-makes-turbulent' },
    ],
  }),
  long(26, 'critical-velocity', 'medium', {
    prompt: 'What is meant by the critical velocity of a liquid in a pipe? Express it in terms of the Reynolds number Rₑ = ρvd/η, and say how it depends on the liquid and on the pipe. (3 marks)',
    hints: ['It separates two kinds of flow.', 'Solve the Reynolds number for the velocity.'],
    working: [{ title: 'Points', text: 'The definition; the formula with its symbols; the dependence.' }],
    explanation: 'In narrow pipes with thick liquids the flow stays streamline up to high speeds.',
    model: [
      { text: 'The critical velocity is the largest average velocity at which the flow of a liquid in a pipe can stay streamline. Above it the flow becomes turbulent, with eddies and an irregular velocity.', marks: 1 },
      { text: 'The Reynolds number is Rₑ = ρvd/η, a number without a unit. So v_c = Rₑη/(ρd), where Rₑ is the critical value for the pipe, η the viscosity and ρ the density of the liquid, and d the diameter of the pipe.', marks: 1 },
      { text: 'So the critical velocity is larger for a more viscous liquid, and smaller for a denser liquid and for a wider pipe.', marks: 1 },
    ],
  }),
  mcq(27, 'surface-tension', 'foundation', {
    prompt: 'In a space station a small amount of water floats freely in the air, and it takes the shape of a sphere. Why?',
    options: [
      { id: 'a', text: 'A sphere has the least surface for its volume, and so the least surface energy.' },
      { id: 'b', text: 'A sphere has the largest surface for its volume, so the most molecules can be at the surface.' },
      { id: 'c', text: 'The Earth pulls the water equally from all sides.' },
      { id: 'd', text: 'The surface of the water pushes outward equally in all directions.' },
    ],
    answer: 'a',
    hints: ['Is energy needed or set free when a liquid gets more surface?'],
    working: [{ title: 'Least energy', text: 'Each square metre of surface costs the energy S. The water moves until this energy is as small as possible, and for a given volume the sphere has the smallest surface.' }],
    explanation: 'On the Earth large drops are flattened by their weight; only small ones are nearly round.',
    errors: [
      { value: 'b', mistake: 'Took the sphere as the shape with the largest surface', why: 'It is the other way round. A molecule at the surface has a higher energy, so the liquid keeps as few there as it can.', misconceptionId: 'sphere-largest-surface', key: true },
      { value: 'c', mistake: 'Explained the shape with gravity', why: 'The pull of the Earth has one direction. The shape comes from the surface of the water.', misconceptionId: 'sphere-by-gravity' },
      { value: 'd', mistake: 'Let the surface push outward', why: 'The surface pulls together, like a stretched skin.', misconceptionId: 'film-pushes' },
    ],
  }),
  ar(28, 'surface-tension', {
    assertion: 'The force with which a soap film pulls on the sliding wire of a frame stays the same while the wire is slowly moved outward.',
    reason: 'The surface tension of a liquid grows in proportion to the area of its surface.',
    answer: 'C',
    hints: ['Which quantities stand in F = 2Sl?', 'Where do the molecules of the new surface come from?'],
    working: [{ title: 'Judge each', text: 'A is true: F = 2Sl contains the length of the wire, but not how far it has been moved. R is false: at constant temperature the surface tension of a liquid does not depend on the area. New surface is made of molecules from inside the film.' }],
    explanation: 'A rubber sheet behaves differently: its pull grows as it is stretched.',
    errors: [
      { value: 'D', mistake: 'Treated the film like a sheet of rubber', why: 'In rubber the same molecules are pulled farther apart. In a film new ones come to the surface, so the pull stays the same: A is true.', misconceptionId: 'film-like-rubber', key: true },
      { value: 'B', mistake: 'Kept the pull constant, but let the surface tension grow with the area', why: 'If S grew, the pull 2Sl would grow as well. S depends on the liquid and its temperature, not on the area.', misconceptionId: 'film-like-rubber' },
    ],
  }),
  long(29, 'drops-bubbles', 'medium', {
    prompt: 'Derive an expression for the excess pressure inside a drop of liquid of radius r and surface tension S. How does it change for a soap bubble in air? (3 marks)',
    hints: ['Let the radius grow by a small length Δr.', 'The work of the excess pressure is stored as surface energy.'],
    working: [{ title: 'Points', text: 'The extra surface energy; the work of the pressures; the result and the soap bubble.' }],
    explanation: 'The second surface of the soap bubble doubles the energy, and so the pressure.',
    model: [
      { text: 'Let the radius grow from r to r + Δr. The surface grows by 4π(r + Δr)² − 4πr² = 8πrΔr (the term with (Δr)² is dropped), so the surface energy grows by 8πrΔr S.', marks: 1 },
      { text: 'The pressure difference does the work W = (P_i − P_o) × 4πr² × Δr.', marks: 1 },
      { text: 'In equilibrium the two are equal, so P_i − P_o = 2S/r. A soap bubble has two surfaces, so the energy is twice as large and the excess pressure is 4S/r.', marks: 1 },
    ],
  }),
  mcq(30, 'drops-bubbles', 'foundation', {
    prompt: 'A small and a large soap bubble of the same solution float in air. They touch and stick together, and one common film now separates them. What shape does this film have?',
    options: [
      { id: 'a', text: 'It bulges into the large bubble.' },
      { id: 'b', text: 'It bulges into the small bubble.' },
      { id: 'c', text: 'It is flat, because both bubbles have the same surface tension.' },
      { id: 'd', text: 'It is flat, because the air in both is at the pressure of the atmosphere.' },
    ],
    answer: 'a',
    hints: ['On which side of the common film is the pressure larger?'],
    working: [{ title: 'Excess pressures', text: 'The excess pressure 4S/r is larger in the small bubble. The film is pushed from the higher to the lower pressure, so it bulges into the large bubble.' }],
    explanation: 'Only two bubbles of equal size have a flat film between them.',
    errors: [
      { value: 'b', mistake: 'Gave the larger bubble the larger excess pressure', why: 'The radius is in the denominator of 4S/r: the small bubble has the higher pressure.', misconceptionId: 'larger-more-pressure', key: true },
      { value: 'c', mistake: 'Looked at the surface tension only', why: 'S is the same, but the excess pressure also depends on the radius.', misconceptionId: 'radius-ignored' },
      { value: 'd', mistake: 'Left out the pull of the films', why: 'Each film squeezes the air in its bubble, so both are above the pressure of the atmosphere, by different amounts.', misconceptionId: 'surface-forgotten' },
    ],
  }),
  ar(31, 'drops-bubbles', {
    assertion: 'The pressure inside a large drop of water is higher than that inside a small drop in the same air.',
    reason: 'The excess pressure inside a drop is proportional to its radius.',
    answer: 'D',
    hints: ['Where does r stand in the formula for the excess pressure?'],
    working: [{ title: 'Judge each', text: 'The excess pressure is 2S/r, so it goes as 1/r: R is false. The small drop therefore has the higher pressure: A is false as well.' }],
    explanation: 'The more strongly a surface is curved, the harder it squeezes.',
    errors: [
      { value: 'A', mistake: 'Thought that a larger drop has a larger pressure', why: 'r is in the denominator of 2S/r. A small drop is squeezed harder.', misconceptionId: 'larger-more-pressure', key: true },
      { value: 'C', mistake: 'Rejected the reason but kept the assertion', why: 'If the excess pressure goes as 1/r, the large drop has the lower pressure.', misconceptionId: 'larger-more-pressure' },
    ],
  }),
  integer(32, 'drops-bubbles', 'medium', {
    prompt: 'Two soap bubbles of radii 8 mm and 15 mm, blown from the same solution, float in a vacuum. They join and form one bubble. The temperature stays the same. What is the radius of the new bubble, in millimetres?',
    answer: 17,
    unit: 'mm',
    conventions: ['No gas is lost. Outside the bubbles the pressure is zero.', 'Give a whole number of millimetres.'],
    hints: ['In a vacuum the pressure inside a bubble is its excess pressure, 4S/r.', 'At constant temperature the values of PV of the two amounts of gas add up.'],
    working: [
      { title: 'PV of one bubble', text: '$PV = \\dfrac{4S}{r}\\times\\dfrac{4}{3}\\pi r^3$, so it is proportional to $r^2$.' },
      { title: 'Add', text: '$R^2 = 8^2 + 15^2 = 64 + 225 = 289$' },
      { title: 'Answer', text: '$R = 17$ mm' },
    ],
    explanation: 'The volumes do not add up, because the pressure in the new bubble is lower than in either of the two.',
    errors: [
      { value: 23, mistake: 'Added the radii', why: 'Neither the gas nor the film gives a rule in which radii add. Here r² adds.', misconceptionId: 'radii-added', key: true },
      { value: 16, mistake: 'Added the volumes', why: '8³ + 15³ = 3887 gives about 15.7, or 16 mm. This would need equal pressures in all the bubbles, but the pressure is 4S/r.', misconceptionId: 'radii-added' },
    ],
  }),
  long(33, 'capillary-rise', 'medium', {
    prompt: 'A narrow glass tube of radius a stands upright in a liquid that wets glass. Derive an expression for the height h to which the liquid rises. (3 marks)',
    hints: ['Is the pressure just below the hollow surface larger or smaller than that of the air?', 'Compare the pressures at the level of the liquid outside the tube.'],
    working: [{ title: 'Points', text: 'The pressure below the curved surface; the balance at the outer level; the result.' }],
    explanation: 'The formula also holds for a liquid that does not wet the tube: then cos θ and h are negative.',
    model: [
      { text: 'The surface in the tube is hollow, with the radius r = a/cos θ (θ is the angle of contact). The pressure just below it is smaller than the atmospheric pressure P₀ by 2S/r = 2S cos θ/a.', marks: 1 },
      { text: 'In the tube, at the level of the liquid outside, the pressure must be P₀: P₀ − 2S cos θ/a + ρgh = P₀.', marks: 1 },
      { text: 'So h = 2S cos θ/(ρga).', marks: 1 },
    ],
  }),
  mcq(34, 'capillary-rise', 'practice', {
    prompt: 'In an upright capillary tube water stands 9 cm above the level outside. The tube is now tilted by 60° from the vertical; its lower end stays in the water. How long is the column of water in the tube now, measured along the tube from the level outside?',
    conventions: ['The tube is long enough. sin 60° = 0.866 and cos 60° = 0.5.'],
    options: [
      { id: 'a', text: '18 cm' },
      { id: 'b', text: '9 cm' },
      { id: 'c', text: '10.4 cm' },
      { id: 'd', text: '4.5 cm' },
    ],
    answer: 'a',
    hints: ['Which height must give the pressure difference of the curved surface?', 'Draw the tilted tube and mark the vertical height.'],
    working: [
      { title: 'Vertical height', text: 'The curved surface is the same, so it holds up the same pressure ρgh: the water still stands 9 cm above the level outside, measured vertically.' },
      { title: 'Along the tube', text: '$L\\cos60^\\circ = 9$ cm, so $L = \\dfrac{9}{0.5} = 18$ cm.' },
    ],
    explanation: 'The walls of the tilted tube carry the rest of the weight of the longer column.',
    errors: [
      { value: 'b', mistake: 'Kept the length of the column', why: 'The pressure of a column depends on its vertical height, so it is this height that stays 9 cm.', misconceptionId: 'length-fixed', key: true },
      { value: 'c', mistake: 'Used sin 60° for cos 60°', why: 'The angle is measured from the vertical, so the vertical height is L cos 60°.', misconceptionId: 'tilt-angle-swapped' },
      { value: 'd', mistake: 'Multiplied by cos 60° instead of dividing', why: '9 cm is the vertical side of the triangle, and the tube is its longest side: the column must be longer than 9 cm.', misconceptionId: 'tilt-shortens' },
    ],
  }),
  mcq(35, 'capillary-rise', 'practice', {
    prompt: 'A cloth is treated with a waterproofing agent. What does the agent do to the angle of contact between water and the fibres?',
    options: [
      { id: 'a', text: 'It makes the angle obtuse, so the water stays in round drops on the cloth.' },
      { id: 'b', text: 'It makes the angle acute, so the water stays in round drops on the cloth.' },
      { id: 'c', text: 'It makes the angle nearly zero, so the water slides off at once.' },
      { id: 'd', text: 'It does not change the angle; it only fills the gaps between the fibres.' },
    ],
    answer: 'a',
    hints: ['Is water that spreads out on a surface good or bad for a raincoat?', 'Which angle of contact belongs to a liquid that does not wet the solid?'],
    working: [{ title: 'Angle and wetting', text: 'The water must not wet the fibres. A liquid that does not wet a solid has an obtuse angle of contact, stands on it in drops, and is not drawn into the narrow gaps.' }],
    explanation: 'A detergent has the opposite task: it makes the angle small, so that water gets into the cloth.',
    errors: [
      { value: 'b', mistake: 'Swapped the meanings of acute and obtuse', why: 'With an acute angle the water wets the fibres and spreads.', misconceptionId: 'contact-angle-swapped', key: true },
      { value: 'c', mistake: 'Took an angle of zero as “no contact”', why: 'An angle near zero means the best wetting: the water would soak the cloth.', misconceptionId: 'contact-angle-swapped' },
      { value: 'd', mistake: 'Thought that only the gaps matter', why: 'Whether water enters a gap depends on the angle of contact: for an obtuse angle it is pushed out.', misconceptionId: 'wetting-by-gaps' },
    ],
  }),
  mcq(
    36,
    'fluid-pressure',
    'board',
    {
      case: TANK,
      prompt: 'The tap is closed. What is the gauge pressure of the water at the tap?',
      options: [
        { id: 'a', text: '79.4 kPa' },
        { id: 'b', text: '63.7 kPa' },
        { id: 'c', text: '180 kPa' },
        { id: 'd', text: '8.1 kPa' },
      ],
      answer: 'a',
      hints: ['How far is the tap below the free surface of the water?'],
      working: [
        { title: 'Depth', text: '$h = 6.5 + 1.6 = 8.1$ m below the free surface' },
        { title: 'Gauge pressure', text: '$\\rho gh = 1000\\times9.8\\times8.1 = 79380$ Pa = 79.4 kPa' },
      ],
      explanation: 'The width of the tank and of the pipe plays no part.',
      errors: [
        { value: 'b', mistake: 'Measured the depth from the base of the tank', why: 'The 1.6 m of water in the tank also press on the water in the pipe: start at the free surface.', misconceptionId: 'height-from-bottom', key: true },
        { value: 'c', mistake: 'Gave the absolute pressure', why: '79.4 + 101 = 180.4 kPa includes the atmosphere. The gauge pressure is the excess only.', misconceptionId: 'atmosphere-added' },
        { value: 'd', mistake: 'Left out g', why: 'ρh = 8100 kg/m² is a mass on each square metre. Multiply by g.', misconceptionId: 'g-left-out' },
      ],
    },
    BOARD,
  ),
  mcq(
    37,
    'bernoulli-uses',
    'board',
    {
      case: TANK,
      prompt: 'The tap is opened. With what speed does the water leave it?',
      options: [
        { id: 'a', text: '12.6 m/s' },
        { id: 'b', text: '11.3 m/s' },
        { id: 'c', text: '8.9 m/s' },
        { id: 'd', text: '159 m/s' },
      ],
      answer: 'a',
      hints: ['Both the surface in the tank and the jet are at atmospheric pressure.', 'Use v = √(2gh). From where is h measured?'],
      working: [{ title: 'Torricelli’s law', text: '$v = \\sqrt{2gh} = \\sqrt{2\\times9.8\\times8.1} = \\sqrt{158.76} = 12.6$ m/s' }],
      explanation: 'In a real pipe the viscosity of the water makes the jet much slower.',
      errors: [
        { value: 'b', mistake: 'Used the height of the base of the tank', why: '√(2 × 9.8 × 6.5) = 11.3. The depth counts from the free surface, 8.1 m above the tap.', misconceptionId: 'height-from-base', key: true },
        { value: 'c', mistake: 'Left out the 2 under the root', why: '√(9.8 × 8.1) = 8.9. From ρgh = ½ρv² comes v² = 2gh.', misconceptionId: 'two-forgotten' },
        { value: 'd', mistake: 'Did not take the root', why: '158.76 is v², in m²/s². The speed is its square root.', misconceptionId: 'root-forgotten' },
      ],
    },
    BOARD,
  ),
  mcq(
    38,
    'continuity',
    'board',
    {
      case: TANK,
      prompt: 'A second tap, in the garden, is lower down. Its opening also has an area of 1.5 cm². When only this tap is open, the water leaves it at 14 m/s and fills its whole opening. How many litres come out in each second?',
      options: [
        { id: 'a', text: '2.1 litres' },
        { id: 'b', text: '210 litres' },
        { id: 'c', text: '0.21 litres' },
        { id: 'd', text: '0.0021 litres' },
      ],
      answer: 'a',
      hints: ['Volume per second = area × speed.', '1 m³ = 1000 litres.'],
      working: [
        { title: 'Rate of flow', text: '$Av = 1.5\\times10^{-4}\\times14 = 2.1\\times10^{-3}\\ \\text{m}^3/\\text{s}$' },
        { title: 'In litres', text: '$2.1\\times10^{-3}\\times1000 = 2.1$ litres in each second' },
      ],
      explanation: 'The same 2.1 litres pass every section of the pipe in each second, but more slowly.',
      errors: [
        { value: 'b', mistake: 'Used 1 cm² = 10⁻² m²', why: '1 cm = 10⁻² m, so 1 cm² = 10⁻⁴ m².', misconceptionId: 'area-conversion', key: true },
        { value: 'c', mistake: 'Took 1 m³ as 100 litres', why: '1 litre is a cube with an edge of 10 cm; 1000 of them fill a cubic metre.', misconceptionId: 'litre-conversion' },
        { value: 'd', mistake: 'Left the volume in cubic metres', why: '2.1 × 10⁻³ is the number of cubic metres. Multiply by 1000 for litres.', misconceptionId: 'litre-conversion' },
      ],
    },
    BOARD,
  ),
];
