import type { ArQuestion, CaseStudy, ExamTag, GraphFigure, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XI-8 Mechanical Properties of Solids: qualitative MCQs and assertion–reason items on every
 * concept; long answers with marks per point on the volume strain, the stress–strain curve, Young's modulus, the bulk
 * modulus and the shape of a beam; the energy of a stretched wire in order; a case study on a goods hoist (three 1-mark
 * MCQs); the Phase B entrance kinds (integer, Statement I/II, match, one-or-more-correct); and two entrance MCQs, on a
 * wire that sags and on two sheared cubes. Poisson's ratio, the energy of a wire and the applications are named by CBSE
 * alone, so their items carry cbse11 only. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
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

const HOIST: CaseStudy = {
  id: 'cs-goods-hoist',
  title: 'A goods hoist in a warehouse',
  text: 'A warehouse lifts sacks of rice to its upper floor in a cage. The cage and its load have a mass of 500 kg together. They hang at rest from one steel rope that is 20 m long; the metal in its section has an area of 0.7 cm². Take Young’s modulus of the rope as 2.0 × 10¹¹ Pa and g = 9.8 m/s². Ignore the weight of the rope itself. The stress stays within the proportional limit.',
};

/** Made-up curves of two metals in the same units, not to scale: P is steep and breaks early, Q is less steep and stretches a lot. */
const TWO_METALS: GraphFigure = {
  type: 'graph',
  xLabel: 'strain',
  yLabel: 'stress',
  xUnit: 'not to scale',
  yUnit: 'not to scale',
  x: [0, 10],
  y: [0, 6],
  gridStep: [1, 1],
  series: [
    { label: 'P (breaks at the end of the line)', points: [[0, 0], [1, 4], [1.2, 4.6], [1.4, 5]], style: 'solid' },
    { label: 'Q (breaks at the end of the line)', points: [[0, 0], [1, 2], [1.3, 2.4], [2, 2.8], [3.5, 3.2], [5.5, 3.5], [7, 3.6], [8, 3.4], [8.5, 3.2]], style: 'dashed' },
  ],
  ariaSummary: 'Stress against strain for two metals P and Q, not to scale. P rises steeply in a straight line, bends a little and breaks at a small strain and a high stress. Q rises less steeply in a straight line, bends, and then stretches to a strain about six times that of P before it breaks at a lower stress.',
};

export const handwritten: Question[] = [
  mcq(1, 'elasticity', 'foundation', {
    prompt: 'A thin steel ruler is bent a little and let go: it springs back straight. It is then bent very sharply and let go: this time a bend stays. What do the two trials show?',
    options: [
      { id: 'a', text: 'The same body can be elastic under a small force and keep a change after a large one.' },
      { id: 'b', text: 'In the first trial the ruler was not deformed at all.' },
      { id: 'c', text: 'Steel is a plastic material, because in the end the ruler keeps a bend.' },
      { id: 'd', text: 'In the second trial no restoring forces acted in the ruler while it was held bent.' },
    ],
    answer: 'a',
    hints: ['What is the name of the limit that lies between the two trials?'],
    working: [{ title: 'Elastic limit', text: 'The small bend stayed below the elastic limit, so the shape came back. The sharp bend went beyond it, so part of the change stayed.' }],
    explanation: 'Elastic and plastic describe how a body behaves under a given load, not what it always is.',
    errors: [
      { value: 'b', mistake: 'Took “springs back” to mean “was never changed”', why: 'The ruler was bent, and restoring forces brought it back. A body that is not deformed has nothing to come back from.', misconceptionId: 'returns-means-undeformed' },
      { value: 'c', mistake: 'Gave the material one behaviour for every load', why: 'The first trial shows elastic behaviour. It is the size of the load that decides.', misconceptionId: 'elastic-or-plastic-for-ever', key: true },
      { value: 'd', mistake: 'Thought that a permanent change means no restoring forces', why: 'A ruler held bent pushes back on the hands; it even springs back part of the way when it is let go.', misconceptionId: 'no-restoring-force' },
    ],
  }),
  ar(2, 'elasticity', {
    assertion: 'Rubber is more elastic than steel.',
    reason: 'Of two wires of the same size under equal loads, the one that stretches more is made of the more elastic material.',
    answer: 'D',
    hints: ['Which of the two sets up the larger restoring force for the same change of length?'],
    working: [{ title: 'Judge each', text: 'R is false: the wire that stretches more resists the change less, so its material is the less elastic one. A rubber cord stretches far more than a steel wire. For equal extensions steel needs, and sets up, a much larger restoring force, so steel is the more elastic material: A is false as well.' }],
    explanation: 'In physics “more elastic” means “harder to deform”, not “easier to stretch”.',
    errors: [
      { value: 'A', mistake: 'Took a large stretch as a sign of a more elastic material', why: 'The larger the stretch under a given load, the smaller the modulus of elasticity.', misconceptionId: 'more-stretch-more-elastic', key: true },
      { value: 'C', mistake: 'Rejected R but kept the everyday idea that rubber is very elastic', why: 'If R is false, the large stretch of rubber does not make it more elastic. For the same change, steel sets up by far the larger restoring force.', misconceptionId: 'more-stretch-more-elastic' },
    ],
  }),
  mcq(3, 'stress', 'practice', {
    prompt: 'In a tug-of-war, each team pulls its end of a rope with 500 N, and nobody moves. The rope has a section of 5 cm². What is the tensile stress in the rope?',
    conventions: ['Ignore the weight of the rope. 1 cm² = 10⁻⁴ m².'],
    options: [
      { id: 'a', text: '1.0 × 10⁶ Pa' },
      { id: 'b', text: '2.0 × 10⁶ Pa' },
      { id: 'c', text: '0 Pa' },
      { id: 'd', text: '1.0 × 10⁴ Pa' },
    ],
    answer: 'a',
    hints: ['Cut the rope in thought at its middle. What force keeps one half at rest?'],
    working: [
      { title: 'Tension', text: 'One half of the rope is at rest: the team pulls it with 500 N, so the other half pulls it back with 500 N. The tension is 500 N.' },
      { title: 'Stress', text: '$\\dfrac{500}{5\\times10^{-4}} = 1.0\\times10^6$ Pa' },
    ],
    explanation: 'It would be the same if one end were tied to a wall and only one team pulled.',
    errors: [
      { value: 'b', mistake: 'Added the pulls of the two teams', why: 'Two pulls of 500 N at the ends make a tension of 500 N, not of 1000 N.', misconceptionId: 'tension-doubled', key: true },
      { value: 'c', mistake: 'Let the two pulls cancel', why: 'They cancel for the motion of the rope, but inside the rope each part still pulls on the next with 500 N.', misconceptionId: 'tension-cancels' },
      { value: 'd', mistake: 'Used 1 cm² = 10⁻² m²', why: '1 cm = 10⁻² m, so 1 cm² = 10⁻⁴ m².', misconceptionId: 'area-conversion' },
    ],
  }),
  ar(4, 'stress', {
    assertion: 'Stress is not a vector quantity.',
    reason: 'The SI unit of stress is the pascal.',
    answer: 'B',
    hints: ['Judge each statement alone. Can a unit tell you whether a quantity has a direction?'],
    working: [{ title: 'Judge each', text: 'A is true: the stress in a body cannot be given one single direction, because the two sides of a section pull in opposite directions. R is true: N/m² is called the pascal. But a unit says nothing about direction, so R does not explain A.' }],
    explanation: 'Only the force on one chosen side of a section has a direction.',
    errors: [
      { value: 'A', mistake: 'Took a true statement about the unit as the reason', why: 'Vectors and scalars can have the same unit: work and torque both have N m.', misconceptionId: 'true-not-reason', key: true },
      { value: 'D', mistake: 'Took stress as a vector because it comes from a force', why: 'The stress belongs to both sides of the section, where the forces are opposite; no single direction is right.', misconceptionId: 'stress-is-vector' },
    ],
  }),
  match(5, 'stress', 'medium', {
    prompt: 'Match each body in List I with the kind of stress in it in List II.',
    listI: [
      { id: 'A', text: 'The rope that holds a bucket of water in a well' },
      { id: 'B', text: 'A stone pillar under a roof' },
      { id: 'C', text: 'A thick notebook on a table, whose cover is pushed sideways' },
      { id: 'D', text: 'A steel ball that lies on the floor of the deep sea' },
    ],
    listII: [
      { id: '1', text: 'shearing stress' },
      { id: '2', text: 'hydraulic stress' },
      { id: '3', text: 'tensile stress' },
      { id: '4', text: 'compressive stress along one direction' },
    ],
    options: [
      { id: 'a', pairs: { A: '4', B: '3', C: '1', D: '2' } },
      { id: 'b', pairs: { A: '3', B: '2', C: '1', D: '4' } },
      { id: 'c', pairs: { A: '3', B: '4', C: '1', D: '2' } },
      { id: 'd', pairs: { A: '3', B: '1', C: '4', D: '2' } },
    ],
    answer: 'c',
    conventions: [],
    hints: ['Does the force act at right angles to the surface or along it?', 'Does it act from two sides or from all sides?'],
    working: [
      { title: 'Along one line', text: 'The rope is pulled longer: A–3. The pillar is pressed shorter: B–4.' },
      { title: 'Along a face, and from all sides', text: 'The cover is pushed along its own plane: C–1. The water presses on the ball from every side: D–2.' },
    ],
    explanation: 'A–3, B–4, C–1, D–2.',
    errors: [
      { value: 'a', mistake: 'Swapped pull and push', why: 'A rope can only pull: the stress in it is tensile. The roof presses the pillar.', misconceptionId: 'stress-kinds-mixed', key: true },
      { value: 'b', mistake: 'Swapped a push along one line with a pressure from all sides', why: 'The pillar is pressed only from its ends; the ball in water is pressed everywhere.', misconceptionId: 'stress-kinds-mixed' },
      { value: 'd', mistake: 'Swapped a push at right angles with a push along the face', why: 'The roof presses at right angles to the section of the pillar; the hand pushes along the cover.', misconceptionId: 'stress-kinds-mixed' },
    ],
  }),
  mcq(6, 'strain', 'foundation', {
    prompt: 'Two wires, 2 m and 5 m long, are both made 1 mm longer. How do their longitudinal strains compare?',
    options: [
      { id: 'a', text: 'The strain of the 2 m wire is larger.' },
      { id: 'b', text: 'The strains are equal.' },
      { id: 'c', text: 'The strain of the 5 m wire is larger.' },
      { id: 'd', text: 'This cannot be known without the loads.' },
    ],
    answer: 'a',
    hints: ['By what is the change of length divided?'],
    working: [{ title: 'Divide', text: '$\\dfrac{1}{2000} = 5\\times10^{-4}$ and $\\dfrac{1}{5000} = 2\\times10^{-4}$: the shorter wire has the larger strain.' }],
    explanation: 'Each metre of the short wire had to stretch by more.',
    errors: [
      { value: 'b', mistake: 'Compared the extensions instead of the strains', why: 'The extensions are equal, but strain is the extension divided by the original length.', misconceptionId: 'same-extension-same-strain', key: true },
      { value: 'c', mistake: 'Gave the longer wire the larger strain', why: 'The length is in the denominator: for the same extension a longer wire has a smaller strain.', misconceptionId: 'longer-more-strain' },
      { value: 'd', mistake: 'Looked for a force in the strain', why: 'Strain compares only lengths. The load is needed for the stress.', misconceptionId: 'strain-needs-force' },
    ],
  }),
  long(7, 'strain', 'medium', {
    prompt: 'Define longitudinal strain and volume strain. Each edge of a cube becomes shorter by the same small fraction e. Show that the volume strain is 3e. (3 marks)',
    hints: ['Both strains are changes divided by original values.', 'Write the new volume as a cube, and drop the terms that are far smaller than e.'],
    working: [{ title: 'Points', text: 'The two definitions; the new volume; the small terms dropped.' }],
    explanation: 'For e = 0.001 the exact volume strain is 0.002997, so the short form is very good.',
    model: [
      { text: 'Longitudinal strain is the change in length divided by the original length, ΔL/L. Volume strain is the change in volume divided by the original volume, ΔV/V. Both are ratios without a unit.', marks: 1 },
      { text: 'Let the edge be a. The new edge is a(1 − e), so the new volume is a³(1 − e)³ = a³(1 − 3e + 3e² − e³).', marks: 1 },
      { text: 'Since e is very small, 3e² and e³ can be left out. The volume becomes smaller by 3ea³, so the volume strain is 3ea³/a³ = 3e.', marks: 1 },
    ],
  }),
  mcq(8, 'hookes-law', 'foundation', {
    prompt: 'A loaded wire is within its proportional limit. Two thirds of the load are taken off, so that one third of it stays. What happens to the stress, the strain and the modulus of elasticity?',
    options: [
      { id: 'a', text: 'Stress and strain fall to one third; the modulus stays the same.' },
      { id: 'b', text: 'Stress and strain fall to one third; the modulus falls to one third too.' },
      { id: 'c', text: 'The stress falls to one third; the strain stays the same; the modulus falls to one third.' },
      { id: 'd', text: 'The stress falls to one third; the strain becomes 3 times as large; the modulus falls to one ninth.' },
    ],
    answer: 'a',
    hints: ['Which of the three belongs to the material and not to the load?'],
    working: [{ title: 'Hooke’s law', text: 'One third of the force on the same area is one third of the stress. The strain is proportional to it, so it falls to one third as well. The ratio, the modulus, does not change.' }],
    explanation: 'The modulus is the slope of a straight line through the origin: it is the same at all its points.',
    errors: [
      { value: 'b', mistake: 'Let the modulus change with the load', why: 'The modulus is stress/strain; when both fall to one third, their ratio stays.', misconceptionId: 'modulus-changes-with-load', key: true },
      { value: 'c', mistake: 'Took the strain as a fixed property of the wire', why: 'A smaller load stretches the wire less. It is the modulus that is fixed.', misconceptionId: 'strain-fixed' },
      { value: 'd', mistake: 'Used an inverse proportion between stress and strain', why: 'Hooke’s law is a direct proportion: less stress, less strain.', misconceptionId: 'inverse-proportion' },
    ],
  }),
  ar(9, 'hookes-law', {
    assertion: 'Rubber does not follow Hooke’s law over most of the range in which it can be stretched.',
    reason: 'A rubber band does not go back to its first length after it has been stretched.',
    answer: 'C',
    hints: ['Following Hooke’s law and returning to the first length are two different things.'],
    working: [{ title: 'Judge each', text: 'A is true: the graph of stress against strain for rubber is curved. R is false: a rubber band returns even from several times its length. It is elastic without following Hooke’s law.' }],
    explanation: 'Elastic means that the body returns; Hooke’s law means that the graph is straight.',
    errors: [
      { value: 'A', mistake: 'Took “does not follow Hooke’s law” to mean “does not return”', why: 'A stretched rubber band does return; only its graph is not a straight line.', misconceptionId: 'rubber-does-not-return', key: true },
      { value: 'D', mistake: 'Thought every elastic body follows Hooke’s law', why: 'The law is an experimental rule for small deformations of most solids; rubber is an exception.', misconceptionId: 'hooke-always' },
    ],
  }),
  order(10, 'elastic-energy', 3, {
    prompt: 'A wire of length L, area of cross-section A and Young’s modulus Y is stretched slowly by a length e. Put the steps that derive the energy stored in it in order.',
    items: [
      { id: 'pull', text: 'When the extension is l, Y = FL/(Al); so the pull at this moment is F = YAl/L.' },
      { id: 'small', text: 'With this pull, the work for a further small extension dl is dW = (YAl/L) dl.' },
      { id: 'sum', text: 'Adding these small amounts of work from l = 0 to l = e gives W = YAe²/(2L).' },
      { id: 'group', text: 'This total is regrouped as W = ½ × (Ye/L) × (e/L) × (AL).' },
      { id: 'read', text: 'The three brackets are the stress, the strain and the volume, so the energy per unit volume is ½ × stress × strain.' },
    ],
    answer: ['pull', 'small', 'sum', 'group', 'read'],
    hints: ['Start with the pull at a general moment. The work comes from the pull, and the total from the small amounts.'],
    working: [{ title: 'Order', text: 'The pull; the work for a small step; the sum; the regrouping; the meaning of the brackets.' }],
    explanation: 'Each step uses the one before it, so only one order works.',
    errors: [
      { value: 'small', mistake: 'Wrote the small amount of work before the pull was known', why: 'dW = F dl needs F as a function of l, which comes from Young’s modulus.', misconceptionId: 'derivation-order' },
      { value: 'read', mistake: 'Named the brackets before they were formed', why: 'Stress, strain and volume appear only after the total has been regrouped.', misconceptionId: 'derivation-order' },
    ],
  }),
  long(11, 'stress-strain-curve', 'medium', {
    prompt: 'Draw a labelled graph of stress against strain for a ductile metal wire that is stretched until it breaks, and explain its main parts. (3 marks)',
    hints: ['Begin with a straight line through the origin.', 'Mark the point up to which the wire returns, the greatest stress and the point where the wire breaks.'],
    working: [{ title: 'Points', text: 'The straight part; the yield point; the plastic part up to fracture.' }],
    explanation: 'For a brittle material the last two points of the graph lie close together.',
    model: [
      { text: 'Graph with labelled axes: a straight line OA through the origin. Here stress is proportional to strain (Hooke’s law); A is the proportional limit, and the slope of OA is Young’s modulus.', marks: 1 },
      { text: 'From A to B the graph bends, but the wire still returns to its first length when the load is removed. B is the yield point (elastic limit); the stress there is the yield strength.', marks: 1 },
      { text: 'Beyond B the strain grows quickly and the change is plastic: after unloading a permanent set stays. D, the highest point, gives the ultimate tensile strength; after it the wire breaks at E.', marks: 1 },
    ],
  }),
  mcq(12, 'stress-strain-curve', 'practice', {
    prompt: 'The graph shows stress against strain for wires of two metals P and Q, each stretched until it breaks. Which statement is right?',
    figure: TWO_METALS,
    options: [
      { id: 'a', text: 'P is stiffer, and Q is more ductile.' },
      { id: 'b', text: 'P is stiffer, and P is more ductile.' },
      { id: 'c', text: 'Q is stiffer, and Q is more ductile.' },
      { id: 'd', text: 'P is stiffer, and Q is more brittle.' },
    ],
    answer: 'a',
    hints: ['Stiffness is the slope of the straight part.', 'Ductile: a long way between the yield point and breaking.'],
    working: [
      { title: 'Slope', text: 'The straight part of P is steeper, so P needs more stress for the same strain: P is stiffer.' },
      { title: 'Length of the plastic part', text: 'Q stretches a lot after it has yielded; P breaks soon. So Q is ductile and P is brittle.' },
    ],
    explanation: 'P is also the stronger one: its curve goes higher. Strength, stiffness and ductility are three different things.',
    errors: [
      { value: 'b', mistake: 'Took the stiffer metal as the more ductile one', why: 'Ductility is not in the slope. It is in how far the metal stretches before it breaks, and P breaks early.', misconceptionId: 'stiff-means-ductile', key: true },
      { value: 'c', mistake: 'Took the flatter line as the stiffer metal', why: 'A flat line means a large strain for a small stress: that is the less stiff metal.', misconceptionId: 'slope-inverted' },
      { value: 'd', mistake: 'Swapped brittle and ductile', why: 'A brittle material breaks after a very small strain; Q stretches far before it breaks.', misconceptionId: 'brittle-ductile-swapped' },
    ],
  }),
  mcq(13, 'stress-strain-curve', 'practice', {
    prompt: 'A copper wire is loaded slowly until it has gone well beyond its yield point, but has not broken. The load is then taken off. How long is the wire now?',
    options: [
      { id: 'a', text: 'Shorter than under the load, but longer than at the start' },
      { id: 'b', text: 'As long as at the start' },
      { id: 'c', text: 'As long as under the load' },
      { id: 'd', text: 'It has no length to compare: a wire that yields is broken' },
    ],
    answer: 'a',
    hints: ['Is the whole strain plastic, or only a part of it?'],
    working: [{ title: 'Two parts of the strain', text: 'When the load is removed, the elastic part of the strain goes back along a line parallel to the first straight part. The plastic part stays: this is the permanent set.' }],
    explanation: 'This is how wires and sheets get their shape: part of a large change stays.',
    errors: [
      { value: 'b', mistake: 'Let the wire return completely', why: 'Beyond the yield point some of the change is plastic, and it stays.', misconceptionId: 'set-ignored', key: true },
      { value: 'c', mistake: 'Let the whole stretch stay', why: 'The atoms are still pulled back when the load goes, so the elastic part of the strain disappears.', misconceptionId: 'no-recovery' },
      { value: 'd', mistake: 'Took yielding as breaking', why: 'A ductile wire such as copper can stretch a long way between yielding and breaking.', misconceptionId: 'yield-is-break' },
    ],
  }),
  ar(14, 'stress-strain-curve', {
    assertion: 'A steel wire that has been loaded beyond its yield point keeps a permanent set when the load is removed.',
    reason: 'For small strains, the stress in a steel wire is proportional to the strain.',
    answer: 'B',
    hints: ['Both statements describe parts of the same curve. Does the second one say why the first is true?'],
    working: [{ title: 'Judge each', text: 'A is true: beyond the yield point a part of the change is plastic. R is true: it is Hooke’s law for the first part of the curve. But the law for small strains does not say what happens beyond the yield point, so R does not explain A.' }],
    explanation: 'The set stays because layers of atoms have slipped to new places.',
    errors: [
      { value: 'A', mistake: 'Took a true statement about small strains as the reason', why: 'R describes the start of the curve; A is about its plastic part.', misconceptionId: 'true-not-reason', key: true },
      { value: 'D', mistake: 'Thought the wire returns after any load that does not break it', why: 'It returns only from stresses up to the yield point, so A is true.', misconceptionId: 'set-ignored' },
    ],
  }),
  long(15, 'youngs-modulus', 'medium', {
    prompt: 'Define Young’s modulus and give its SI unit. Obtain a formula for the extension of a loaded wire, and use it to explain why steel is preferred to copper for the parts of a bridge. (3 marks)',
    hints: ['Divide the longitudinal stress by the longitudinal strain.', 'Compare the two metals for the same load and the same size.'],
    working: [{ title: 'Points', text: 'Definition and unit; the formula for ΔL; the comparison.' }],
    explanation: 'Steel is also stronger: it yields at a larger stress than copper.',
    model: [
      { text: 'Young’s modulus is the ratio of the longitudinal stress to the longitudinal strain within the proportional limit, Y = (F/A)/(ΔL/L). Its SI unit is N/m² or Pa.', marks: 1 },
      { text: 'Solving for the extension: ΔL = FL/(AY), where F is the load, L the original length and A the area of cross-section.', marks: 1 },
      { text: 'For the same F, L and A, ΔL goes as 1/Y. Young’s modulus of steel is larger than that of copper, so a steel part changes its size less under the same load, and the bridge keeps its shape.', marks: 1 },
    ],
  }),
  mcq(16, 'youngs-modulus', 'foundation', {
    prompt: 'A uniform wire is cut into three equal pieces. The load that hung from the whole wire is now hung from one of the pieces. How do Young’s modulus and the extension of this piece compare with those of the whole wire?',
    conventions: ['Ignore the weight of the wire. The stress stays within the proportional limit.'],
    options: [
      { id: 'a', text: 'The modulus is the same, and the extension is one third as large.' },
      { id: 'b', text: 'The modulus is one third as large, and the extension is the same.' },
      { id: 'c', text: 'The modulus is the same, and the extension is the same.' },
      { id: 'd', text: 'The modulus is 3 times as large, and the extension is one ninth as large.' },
    ],
    answer: 'a',
    hints: ['Does the material change? Then use ΔL = FL/(AY).'],
    working: [{ title: 'Material and length', text: 'The metal is the same, so Y is the same. F and A are the same and L is one third as large, so ΔL = FL/(AY) is one third as large.' }],
    explanation: 'The strain is the same in the piece and in the whole wire.',
    errors: [
      { value: 'b', mistake: 'Made the modulus smaller with the length', why: 'Young’s modulus belongs to the metal, not to the piece. (With one third of Y and one third of L the extension would indeed not change.)', misconceptionId: 'modulus-depends-on-size', key: true },
      { value: 'c', mistake: 'Left the length out of the extension', why: 'The strain is the same, but the piece has only one third as many metres to stretch.', misconceptionId: 'length-left-out' },
      { value: 'd', mistake: 'Made the modulus larger for a shorter wire', why: 'A short wire is harder to stretch by 1 mm, but its material is not stiffer: Y is the same.', misconceptionId: 'modulus-depends-on-size' },
    ],
  }),
  ar(17, 'youngs-modulus', {
    assertion: 'A steel wire and a copper wire have the same size and hold equal loads. The steel wire stretches less.',
    reason: 'Young’s modulus of steel is larger than that of copper.',
    answer: 'A',
    hints: ['In ΔL = FL/(AY), which quantities are equal for the two wires?'],
    working: [{ title: 'Judge each', text: 'R is true. F, L and A are equal, so ΔL goes as 1/Y: the larger modulus of steel gives the smaller extension. A is true because of R.' }],
    explanation: 'A stiff metal is one with a large Young’s modulus.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'With equal loads and equal sizes only Y is left to decide the extension.', misconceptionId: 'steel-by-strength-only', key: true },
      { value: 'D', mistake: 'Thought equal stresses give equal extensions', why: 'The stresses are equal, but the strain is stress/Y, and Y differs.', misconceptionId: 'same-stress-same-strain' },
    ],
  }),
  mcq(18, 'shear-modulus', 'foundation', {
    prompt: 'A long helical spring is made of steel wire. A small load stretches the spring by several centimetres. Which property of the steel mainly decides this extension?',
    options: [
      { id: 'a', text: 'Its shear modulus' },
      { id: 'b', text: 'Its Young’s modulus' },
      { id: 'c', text: 'Its bulk modulus' },
      { id: 'd', text: 'Its Poisson’s ratio' },
    ],
    answer: 'a',
    hints: ['Does the wire itself become several centimetres longer? What happens to a piece of it?'],
    working: [{ title: 'What the wire does', text: 'The coils move apart, while the length of the wire hardly changes. Each piece of the wire is twisted, and twisting is a shearing strain.' }],
    explanation: 'A straight piece of the same wire would stretch by far less than a millimetre under this load.',
    errors: [
      { value: 'b', mistake: 'Thought the wire is mainly made longer', why: 'The spring gets longer because its wire is twisted, not because the wire is stretched.', misconceptionId: 'spring-by-young', key: true },
      { value: 'c', mistake: 'Used the modulus for a change of volume', why: 'The volume of the wire hardly changes; its shape does.', misconceptionId: 'bulk-for-shape' },
      { value: 'd', mistake: 'Took Poisson’s ratio as a measure of stiffness', why: 'Poisson’s ratio only compares the thinning of a stretched wire with its lengthening.', misconceptionId: 'poisson-for-stiffness' },
    ],
  }),
  ar(19, 'shear-modulus', {
    assertion: 'Water at rest has no shear modulus.',
    reason: 'A liquid has no shape of its own, so no restoring force appears when only its shape is changed.',
    answer: 'A',
    hints: ['What does the shear modulus measure? Can water at rest do this?'],
    working: [{ title: 'Judge each', text: 'R is true: water takes the shape of any vessel and does not go back. The shear modulus measures the resistance to a change of shape. Water at rest has no such resistance, so A is true because of R.' }],
    explanation: 'Water does have a bulk modulus, because it resists a change of volume.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'Without a restoring force there is no shearing stress at rest, and so no modulus: R is just the reason for A.', misconceptionId: 'shear-not-linked' },
      { value: 'D', mistake: 'Thought water at rest resists a change of shape', why: 'It is hard to change the volume of water, not its shape.', misconceptionId: 'shear-for-liquids', key: true },
    ],
  }),
  mcq(20, 'bulk-modulus', 'foundation', {
    prompt: 'Air, water and copper are put under the same small extra pressure, starting from ordinary room conditions. Which list goes from the most compressible to the least compressible?',
    options: [
      { id: 'a', text: 'air, water, copper' },
      { id: 'b', text: 'copper, water, air' },
      { id: 'c', text: 'water, air, copper' },
      { id: 'd', text: 'none: under the same pressure all three are equally compressible' },
    ],
    answer: 'a',
    hints: ['In which of them are the atoms or molecules farthest apart?'],
    working: [{ title: 'Space between the molecules', text: 'The molecules of a gas are far apart, so it is easily squeezed. In a liquid they are close, and in a solid each atom is also held firmly by its neighbours.' }],
    explanation: 'The bulk moduli are in the opposite order: copper has the largest.',
    errors: [
      { value: 'b', mistake: 'Gave the order of the bulk moduli', why: 'Compressibility is 1/B: the largest bulk modulus goes with the smallest compressibility.', misconceptionId: 'compressibility-is-bulk', key: true },
      { value: 'c', mistake: 'Took a liquid as easier to squeeze than a gas', why: 'A liquid flows easily, but its molecules are already close together. A gas is tens of thousands of times as compressible.', misconceptionId: 'liquid-most-compressible' },
      { value: 'd', mistake: 'Let the pressure alone decide', why: 'The same pressure gives different volume strains, p/B, because B depends on the material.', misconceptionId: 'compressibility-same' },
    ],
  }),
  ar(21, 'bulk-modulus', {
    assertion: 'The formula B = −p/(ΔV/V) for the bulk modulus has a minus sign.',
    reason: 'The bulk modulus of most materials is a negative number.',
    answer: 'C',
    hints: ['What is the sign of ΔV when the pressure is increased?'],
    working: [{ title: 'Judge each', text: 'A is true. When p is an increase, the volume becomes smaller and ΔV is negative; the minus sign then makes B positive. So R is false.' }],
    explanation: 'The minus sign is there just to keep the bulk modulus positive.',
    errors: [
      { value: 'A', mistake: 'Read the minus sign as a negative modulus', why: 'Two minus signs, one in the formula and one in ΔV, make B positive.', misconceptionId: 'sign-misread', key: true },
      { value: 'D', mistake: 'Thought the volume grows with the pressure', why: 'A larger pressure makes the volume smaller, so ΔV/V is negative and the formula needs the minus sign.', misconceptionId: 'pressure-expands' },
    ],
  }),
  long(22, 'bulk-modulus', 'medium', {
    prompt: 'Define the bulk modulus and explain the minus sign in its formula. What is compressibility? Arrange solids, liquids and gases by their compressibility, with a reason. (3 marks)',
    hints: ['Which stress and which strain belong to a pressure from all sides?', 'Think of how close the molecules are and how firmly they are held.'],
    working: [{ title: 'Points', text: 'Definition with the sign; compressibility; the order with its reason.' }],
    explanation: 'Typical bulk moduli: metals about 10¹¹ Pa, liquids about 10⁹ Pa, air about 10⁵ Pa.',
    model: [
      { text: 'The bulk modulus is the ratio of the hydraulic stress (the increase in pressure p) to the volume strain: B = −p/(ΔV/V). An increase in pressure makes the volume smaller, so ΔV is negative; the minus sign makes B positive.', marks: 1 },
      { text: 'Compressibility is the reciprocal of the bulk modulus, k = 1/B: the fractional decrease in volume for each unit increase in pressure.', marks: 1 },
      { text: 'Solids are the least compressible and gases the most. In a solid the neighbouring atoms are held firmly together; in a liquid the molecules are close but held less firmly; in a gas they are far apart.', marks: 1 },
    ],
  }),
  mcq(
    23,
    'poissons-ratio',
    'foundation',
    {
      prompt: 'Two rods are cut from the same block of brass. One is thick and short, the other thin and long. Both are stretched within the elastic limit. For which rod is Poisson’s ratio larger?',
      options: [
        { id: 'a', text: 'For neither: it is the same for both rods.' },
        { id: 'b', text: 'For the thick rod, because its diameter shrinks more.' },
        { id: 'c', text: 'For the thin rod, because its length grows more.' },
        { id: 'd', text: 'For the rod that holds the larger load.' },
      ],
      answer: 'a',
      hints: ['Is Poisson’s ratio a ratio of changes or of strains?'],
      working: [{ title: 'A constant of the material', text: 'Within the elastic limit the lateral strain is proportional to the longitudinal strain. The constant depends only on the material, brass here.' }],
      explanation: 'The changes of size do differ between the rods; the ratio of the strains does not.',
      errors: [
        { value: 'b', mistake: 'Compared the changes of the diameters', why: 'A thick rod may shrink by more micrometres, but the change must be divided by the diameter to give a strain.', misconceptionId: 'change-ratio', key: true },
        { value: 'c', mistake: 'Let the ratio depend on the size of the rod', why: 'A long rod grows by more, but its strain is the growth of each metre, and the lateral strain follows it.', misconceptionId: 'poisson-depends-on-size' },
        { value: 'd', mistake: 'Let the ratio depend on the load', why: 'A larger load makes both strains larger in the same proportion, so their ratio stays.', misconceptionId: 'poisson-depends-on-size' },
      ],
    },
    BOARD,
  ),
  mcq(
    24,
    'elastic-energy',
    'practice',
    {
      prompt: 'A steel wire and a copper wire have the same length and the same thickness. Equal loads are hung from them slowly, and both stay within the proportional limit. Which wire stores more elastic energy?',
      conventions: ['Ignore the weights of the wires.'],
      options: [
        { id: 'a', text: 'The copper wire, because it stretches more' },
        { id: 'b', text: 'The steel wire, because it is stiffer' },
        { id: 'c', text: 'Both the same, because the loads are equal' },
        { id: 'd', text: 'Both the same, because the volumes of the wires are equal' },
      ],
      answer: 'a',
      hints: ['U = ½FΔL. Which factor differs between the two wires?'],
      working: [{ title: 'Compare', text: 'The loads are equal. Young’s modulus of copper is smaller, so copper stretches more, and ½FΔL is larger for it.' }],
      explanation: 'For equal extensions, instead of equal loads, the steel wire would store more.',
      errors: [
        { value: 'b', mistake: 'Gave the stiffer wire more energy', why: 'A stiff wire stretches less under the same load, so less work is done on it.', misconceptionId: 'stiffer-stores-more', key: true },
        { value: 'c', mistake: 'Compared only the loads', why: 'The work is ½ × force × extension, and the extensions differ.', misconceptionId: 'same-load-same-energy' },
        { value: 'd', mistake: 'Took the energy as fixed by the size of the wire', why: 'The energy of each unit of volume is ½ × stress × strain, and the strains differ.', misconceptionId: 'energy-fixed' },
      ],
    },
    BOARD,
  ),
  mcq(
    25,
    'applications',
    'practice',
    {
      prompt: 'Steel girders are often rolled with a section like the letter I. What is the best reason for this shape?',
      options: [
        { id: 'a', text: 'It is deep, so it sags little; its wide top and bottom keep it from bending out sideways; and it saves metal.' },
        { id: 'b', text: 'It is heavier than a solid bar of the same height, so it stays in its place.' },
        { id: 'c', text: 'The shape gives the steel a larger Young’s modulus.' },
        { id: 'd', text: 'It holds no better than a thin, tall plate, but is easier to paint.' },
      ],
      answer: 'a',
      hints: ['Which dimension of a beam reduces the sag most? What can go wrong with a tall, thin plate?'],
      working: [{ title: 'Depth without buckling', text: 'The sag goes as 1/(depth)³, so a girder should be deep. A thin, deep plate would buckle, so the top and the bottom are made wide. The middle part can be thin, which saves metal.' }],
      explanation: 'The shape is changed, not the steel.',
      errors: [
        { value: 'b', mistake: 'Took the weight as the purpose', why: 'The I-section is lighter than a solid bar of the same height; that is one of its advantages.', misconceptionId: 'i-section-for-weight' },
        { value: 'c', mistake: 'Let the shape change the material', why: 'Young’s modulus is a property of steel, whatever the shape.', misconceptionId: 'i-section-raises-y', key: true },
        { value: 'd', mistake: 'Forgot buckling', why: 'A thin, tall plate bends out sideways when the load is not exactly in line.', misconceptionId: 'thin-beam-best' },
      ],
    },
    BOARD,
  ),
  long(26, 'applications', 'medium', {
    prompt: 'A beam rests on supports at its ends and holds a load at its middle. Explain why it should be deep rather than broad, what goes wrong if it is made very thin, and how the shape of a girder solves the problem. (3 marks)',
    hints: ['Use δ = Wl³/(4bd³Y) for the sag.', 'Think of a plastic ruler that stands on its edge and is pressed from above.'],
    working: [{ title: 'Points', text: 'Depth against breadth; buckling; the I-section.' }],
    explanation: 'Railway lines have a section of the same kind.',
    model: [
      { text: 'The sag is δ = Wl³/(4bd³Y). It goes as 1/d³ but only as 1/b, so the same extra metal reduces the sag much more when it adds to the depth than when it adds to the breadth.', marks: 1 },
      { text: 'A beam that is deep but very thin can bend out sideways when the load is not exactly in line, as moving loads never are. This is buckling.', marks: 1 },
      { text: 'A girder therefore has a section like an I: deep, with a wide top and bottom that bear the load and prevent buckling, and a thin upright part between them that saves weight and cost without loss of strength.', marks: 1 },
    ],
  }),
  mcq(
    27,
    'applications',
    'practice',
    {
      prompt: 'On another planet the rock is like that of the Earth, but the acceleration due to gravity is smaller. How does the greatest possible height of a mountain there compare with that on the Earth?',
      options: [
        { id: 'a', text: 'It is larger.' },
        { id: 'b', text: 'It is the same.' },
        { id: 'c', text: 'It is smaller.' },
        { id: 'd', text: 'There is no limit on either planet.' },
      ],
      answer: 'a',
      hints: ['What makes the base of a mountain give way? How does this depend on g?'],
      working: [{ title: 'Stress at the base', text: 'The stress at the base is about ρgh. The rock gives way at the same stress on both planets, so with a smaller g the height h can be larger.' }],
      explanation: 'The highest mountain on Mars is about 2½ times as high as the highest one on the Earth.',
      errors: [
        { value: 'b', mistake: 'Let the rock alone decide', why: 'The strength of the rock is the same, but the weight that presses on the base depends on g as well.', misconceptionId: 'mountain-by-material-only', key: true },
        { value: 'c', mistake: 'Took weak gravity to mean low mountains', why: 'Weak gravity presses less on the base, so more rock can be piled up.', misconceptionId: 'mountain-g-inverted' },
        { value: 'd', mistake: 'Thought mountains can be of any height', why: 'At some height the shearing stress passes the elastic limit of the rock, and the base begins to flow.', misconceptionId: 'mountain-no-limit' },
      ],
    },
    BOARD,
  ),
  mcq(
    28,
    'stress',
    'board',
    {
      case: HOIST,
      prompt: 'What is the tensile stress in the rope?',
      options: [
        { id: 'a', text: '7.0 × 10⁷ Pa' },
        { id: 'b', text: '7.1 × 10⁶ Pa' },
        { id: 'c', text: '1.4 × 10⁸ Pa' },
        { id: 'd', text: '7.0 × 10⁵ Pa' },
      ],
      answer: 'a',
      hints: ['Stress = weight/area, with the area in m².'],
      working: [{ title: 'Stress', text: '$\\dfrac{mg}{A} = \\dfrac{500\\times9.8}{0.7\\times10^{-4}} = \\dfrac{4900}{0.7\\times10^{-4}} = 7.0\\times10^7$ Pa' }],
      explanation: 'This is well below the stress at which steel yields, about 25 × 10⁷ Pa for ordinary steel.',
      errors: [
        { value: 'b', mistake: 'Used the mass as the force', why: '500/(0.7 × 10⁻⁴) = 7.1 × 10⁶ leaves out g. The rope holds a weight of 4900 N.', misconceptionId: 'mass-for-weight', key: true },
        { value: 'c', mistake: 'Took the tension as twice the weight', why: 'The cage pulls down and the support pulls up with 4900 N each; the tension is 4900 N.', misconceptionId: 'tension-doubled' },
        { value: 'd', mistake: 'Used 1 cm² = 10⁻² m²', why: '1 cm = 10⁻² m, so 1 cm² = 10⁻⁴ m².', misconceptionId: 'area-conversion' },
      ],
    },
    BOARD,
  ),
  mcq(
    29,
    'youngs-modulus',
    'board',
    {
      case: HOIST,
      prompt: 'By how much is the rope stretched while the cage hangs at rest?',
      options: [
        { id: 'a', text: '7.0 mm' },
        { id: 'b', text: '0.35 mm' },
        { id: 'c', text: '14 mm' },
        { id: 'd', text: '0.71 mm' },
      ],
      answer: 'a',
      hints: ['ΔL = FL/(AY), with F the weight of the cage and its load.'],
      working: [{ title: 'Extension', text: '$\\Delta L = \\dfrac{4900\\times20}{0.7\\times10^{-4}\\times2.0\\times10^{11}} = 7.0\\times10^{-3}$ m, or 7.0 mm' }],
      explanation: 'The strain is only 0.035%.',
      errors: [
        { value: 'b', mistake: 'Left out the length of the rope', why: 'The strain 3.5 × 10⁻⁴ is the extension of each metre, 0.35 mm. The rope has 20 of them.', misconceptionId: 'length-left-out', key: true },
        { value: 'c', mistake: 'Took the tension as twice the weight', why: 'The tension at each section is the weight that hangs below it, 4900 N.', misconceptionId: 'tension-doubled' },
        { value: 'd', mistake: 'Used the mass as the force', why: 'Multiply 500 kg by g: the force is 4900 N.', misconceptionId: 'mass-for-weight' },
      ],
    },
    BOARD,
  ),
  mcq(
    30,
    'elastic-energy',
    'board',
    {
      case: HOIST,
      prompt: 'How much elastic energy is stored in the rope?',
      options: [
        { id: 'a', text: '17 J' },
        { id: 'b', text: '34 J' },
        { id: 'c', text: '0.12 J' },
        { id: 'd', text: '1.7 × 10⁴ J' },
      ],
      answer: 'a',
      hints: ['Find the extension of the rope in metres first, from ΔL = FL/(AY).', 'U = ½FΔL.'],
      working: [
        { title: 'Extension', text: '$\\Delta L = \\dfrac{4900\\times20}{0.7\\times10^{-4}\\times2.0\\times10^{11}} = 7.0\\times10^{-3}$ m' },
        { title: 'Energy', text: '$U = \\tfrac{1}{2}\\times4900\\times7.0\\times10^{-3} = 17$ J' },
      ],
      explanation: 'The same energy would lift the loaded cage by only 3.5 mm.',
      errors: [
        { value: 'b', mistake: 'Left out the ½', why: 'The pull in the rope grew from zero to 4900 N, so its average is half of this.', misconceptionId: 'half-forgotten', key: true },
        { value: 'c', mistake: 'Used ½ × force × (extension)²', why: '½kx² needs the spring constant. With the force it is ½Fx.', misconceptionId: 'spring-formula-with-force' },
        { value: 'd', mistake: 'Left the extension in millimetres', why: 'Change 7.0 mm to 7.0 × 10⁻³ m to get joules.', misconceptionId: 'units-not-matched' },
      ],
    },
    BOARD,
  ),
  integer(31, 'youngs-modulus', 'medium', {
    prompt: 'Two wires P and Q are made of the same metal and have the same volume. The area of cross-section of P is A, and that of Q is 5A. A force of 4 N makes P longer by a small length x. What force, in newtons, makes Q longer by the same length x?',
    answer: 100,
    unit: 'N',
    conventions: ['Both wires stay within the proportional limit. Ignore their weights.', 'Give a whole number of newtons.'],
    hints: ['Equal volumes: how long is Q, compared with P?', 'Use F = YAx/L for each wire.'],
    working: [
      { title: 'Lengths', text: 'The volume AL is the same, so Q is one fifth as long as P.' },
      { title: 'Forces', text: '$F = \\dfrac{YAx}{L}$: the area is 5 times as large and the length 5 times as small, so F is $5\\times5 = 25$ times as large.' },
      { title: 'Answer', text: '$25\\times4 = 100$ N' },
    ],
    explanation: 'For a fixed volume and extension the force goes as the square of the area.',
    errors: [
      { value: 20, mistake: 'Counted the area but not the length', why: '5 × 4 = 20 N would be right for wires of equal length. Q is also 5 times as short.', misconceptionId: 'length-left-out', key: true },
      { value: 4, mistake: 'Took equal volumes to need equal forces', why: 'A short, thick wire is much harder to stretch by the same length than a long, thin one.', misconceptionId: 'same-force' },
    ],
  }),
  statements(32, 'bulk-modulus', 'medium', {
    statements: ['A gas in a closed cylinder has a bulk modulus.', 'A liquid in a tall tube has a Young’s modulus, because the liquid column has a length.'],
    answer: 'C',
    conventions: [],
    hints: ['Which modulus belongs to a change of volume, and which to a stretch in one direction?', 'Can you pull a liquid column longer against a restoring force?'],
    working: [
      { title: 'Statement I', text: 'True: a gas resists a decrease of its volume, so stress/volume strain has a meaning.' },
      { title: 'Statement II', text: 'False: the length of a liquid column is that of its vessel. A liquid has no shape of its own and sets up no restoring force against a stretch in one direction.' },
    ],
    explanation: 'All three states have a bulk modulus; only solids have a Young’s modulus and a shear modulus.',
    errors: [
      { value: 'A', mistake: 'Gave a liquid a Young’s modulus', why: 'Young’s modulus needs a body with a length of its own. Statement II is false.', misconceptionId: 'young-for-fluids', key: true },
      { value: 'B', mistake: 'Thought only solids have a bulk modulus', why: 'Liquids and gases also resist a change of volume, so Statement I is true.', misconceptionId: 'bulk-for-solids-only' },
    ],
  }),
  multi(33, 'youngs-modulus', 'medium', {
    prompt: 'A steel wire and a copper wire of the same length and the same thickness are joined end to end. The joined wire hangs from a hook and holds a heavy load. Which statements are right?',
    options: [
      { id: 'a', text: 'The stress is the same in both wires.' },
      { id: 'b', text: 'The strain is the same in both wires.' },
      { id: 'c', text: 'The copper wire becomes longer by more than the steel wire.' },
      { id: 'd', text: 'The tension in the steel wire is larger than that in the copper wire.' },
    ],
    answer: ['a', 'c'],
    conventions: ['Ignore the weights of the wires. Both stay within the proportional limit. Young’s modulus of steel is larger than that of copper.'],
    hints: ['Cut each wire in thought. What hangs below the cut?', 'Then use strain = stress/Y.'],
    working: [
      { title: 'Tension and stress', text: 'The whole load hangs below every section, so the tension is the same in both wires (d is false). The areas are equal, so the stress is the same (a is true).' },
      { title: 'Strain and extension', text: 'Strain = stress/Y is larger for copper, which has the smaller Y (b is false). The lengths are equal, so copper stretches more (c is true).' },
    ],
    explanation: 'Side by side under a level bar it would be the other way round: equal strains, different stresses.',
    errors: [
      { value: 'b', mistake: 'Took equal stresses to mean equal strains', why: 'The strain also depends on the material: stress/Y.', misconceptionId: 'same-stress-same-strain', key: true },
      { value: 'd', mistake: 'Gave the stiffer wire more of the load', why: 'This happens only when two wires hold a load side by side. End to end, each carries all of it.', misconceptionId: 'stiffer-carries-more' },
    ],
  }),
  mcq(
    34,
    'strain',
    'entrance',
    {
      prompt: 'A thin wire 2 m long is fixed between two walls. It is straight and just tight. A small lamp hung at its middle pulls the middle down by 2 cm. What is the longitudinal strain of the wire?',
      conventions: ['The sag is very small compared with the length of the wire.'],
      options: [
        { id: 'a', text: '2.0 × 10⁻⁴' },
        { id: 'b', text: '2.0 × 10⁻²' },
        { id: 'c', text: '4.0 × 10⁻⁴' },
        { id: 'd', text: '5.0 × 10⁻⁵' },
      ],
      answer: 'a',
      hints: ['Each half of the wire is the long side of a right-angled triangle.', '√(1 + z) ≈ 1 + z/2 for a small z.'],
      working: [
        { title: 'Half of the wire', text: 'Its length changes from 1 m to $\\sqrt{1^2 + 0.02^2} \\approx 1 + \\tfrac{1}{2}\\times0.02^2$ m.' },
        { title: 'Strain', text: '$\\tfrac{1}{2}\\times4.0\\times10^{-4} = 2.0\\times10^{-4}$, the same for both halves.' },
      ],
      explanation: 'A sag that you can easily see makes the wire only 0.4 mm longer.',
      errors: [
        { value: 'b', mistake: 'Divided the sag by half of the length', why: '0.02/1 is the slope of the wire, not its strain. The strain needs the change in the length of the wire.', misconceptionId: 'sag-as-strain', key: true },
        { value: 'c', mistake: 'Left out the ½ of the square root', why: '√(1 + z) is about 1 + z/2, not 1 + z.', misconceptionId: 'half-forgotten' },
        { value: 'd', mistake: 'Used the whole length where half belongs', why: 'The middle is 1 m from each wall, so the triangle has a side of 1 m, not 2 m.', misconceptionId: 'sag-wrong-length' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    35,
    'shear-modulus',
    'entrance',
    {
      prompt: 'Two solid cubes of the same rubber have edges a and 3a. The lower face of each is glued to a table. Equal small forces act along their upper faces, parallel to an edge. How does the sideways shift of the upper face of the larger cube compare with that of the smaller one?',
      options: [
        { id: 'a', text: 'It is 1/3 of it.' },
        { id: 'b', text: 'It is 1/9 of it.' },
        { id: 'c', text: 'It is the same.' },
        { id: 'd', text: 'It is 3 times as large.' },
      ],
      answer: 'a',
      hints: ['Shift = strain × height, and strain = F/(AG).', 'How do the area of the face and the height change from one cube to the other?'],
      working: [
        { title: 'Strain', text: 'The face has 9 times the area, so the shearing stress and the strain are 1/9 as large.' },
        { title: 'Shift', text: 'The height is 3 times as large, so the shift is $\\tfrac{1}{9}\\times3 = \\tfrac{1}{3}$ of that of the small cube.' },
      ],
      explanation: 'For a cube of edge a the shift is F/(aG).',
      errors: [
        { value: 'b', mistake: 'Compared the strains instead of the shifts', why: 'The strain is 1/9 as large, but the shift is strain × height, and the height is 3 times as large.', misconceptionId: 'strain-for-shift', key: true },
        { value: 'c', mistake: 'Thought equal forces give equal shifts', why: 'The force is spread over a larger face, and the cube is higher; both change the shift.', misconceptionId: 'size-ignored' },
        { value: 'd', mistake: 'Counted the height but not the area', why: 'The larger face makes the stress 9 times smaller.', misconceptionId: 'area-ignored' },
      ],
    },
    ENTRANCE,
  ),
];
