import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-6 (plan 2B Task 5): qualitative MCQs and assertion–reason items, derivation steps
 * in order, and long answers in the CBSE layout with marks per point (motional emf among them), plus entrance-form
 * items for eddy currents, LR circuits and the generator. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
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

type ArBody = Omit<ArQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'prompt' | 'conventions'>;
const ar = (k: number, conceptId: string, q: ArBody, exams: ExamTag[] = BOARD_NEET): ArQuestion => ({
  ...common(k, conceptId, 'medium', exams.includes('cbse12') ? 'board' : 'entrance', 1, exams),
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, exams: ExamTag[] = CBSE, conventions: string[] = []): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, 1, exams),
    kind: 'mcq',
    conventions,
    ...q,
    options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
    answer: relabel.get(q.answer)!,
    errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
  };
};

const order = (k: number, conceptId: string, marks: number, q: Omit<OrderQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>): OrderQuestion => ({
  ...common(k, conceptId, 'medium', 'board', marks, BOARD),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.'],
  ...q,
});

/** Phase B W6: the case study shared by hw:phy12-06:34 to :36. */
const CHARGER = {
  id: 'cs-wireless-charger',
  title: 'A wireless phone charger',
  text: 'A charging pad holds a flat coil, and a phone resting on it holds a second flat coil just above it. With the phone centred, the mutual inductance of the two coils is 20 µH, and the pad coil alone has a self-inductance of 50 µH. In a bench test, the current in the pad coil is made to rise steadily from 0 to 2 A in 4 ms.',
};

export const handwritten: Question[] = [
  ar(1, 'induction-experiments', {
    assertion: 'A bar magnet resting inside a closed coil induces no current in it, however strong the magnet.',
    reason: 'An emf is induced only while the magnetic flux through the coil is changing.',
    answer: 'A',
    hints: ['Is the flux through the coil changing while the magnet rests?'],
    working: [{ title: 'Judge each', text: 'Both are true. The flux is large but steady, so its rate of change is zero, and R is exactly why: R explains A.' }],
    explanation: 'Strength gives flux; only change gives emf.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The steadiness of the flux is the whole reason no current flows.', misconceptionId: 'steady-magnet-current' }],
  }),
  mcq(2, 'magnetic-flux', 'foundation', {
    prompt: 'A flat coil lies in a uniform magnetic field with its plane parallel to the field lines. The flux through it is',
    options: [
      { id: 'a', text: 'zero' },
      { id: 'b', text: 'BA, the largest possible' },
      { id: 'c', text: 'BA/2' },
      { id: 'd', text: 'BA, but a vector along the field' },
    ],
    answer: 'a',
    hints: ['With the plane along the field, where does the normal point?'],
    working: [{ title: 'Angle', text: 'The normal is at 90° to B, so Φ = BA cos 90° = 0: no field line passes through the coil.' }],
    explanation: 'Flux counts the field lines crossing the area; edge on, none do.',
    errors: [
      { value: 'b', mistake: 'Measured θ from the plane', why: 'θ in BA cos θ is the angle with the normal, here 90°.', misconceptionId: 'angle-from-plane', key: true },
      { value: 'c', mistake: 'Used an angle of 60°', why: 'Edge on, the normal is at 90° to the field.', misconceptionId: 'angle-from-plane' },
      { value: 'd', mistake: 'Treated flux as a vector', why: 'Flux is a scalar, the dot product B·A.', misconceptionId: 'flux-vector' },
    ],
  }),
  ar(3, 'faraday-law', {
    assertion: 'Turning a coil through 180° from facing the field in a time t induces twice the average emf of turning it through 90° in the same time.',
    reason: 'The flux through a coil is largest when its plane is perpendicular to the field.',
    answer: 'B',
    hints: ['What is the flux after a half turn, and after a quarter turn?'],
    working: [{ title: 'Judge each', text: 'A is true: the half turn changes the flux from BA to −BA (2BA), the quarter turn from BA to 0 (BA). R is true, but the doubling comes from the flux reversing sign, not from where it is largest: R does not explain A.' }],
    explanation: 'Average emf = N × (total change of flux) ÷ time.',
    errors: [{ value: 'A', mistake: 'Took a true reason as the explanation', why: 'R says where the flux peaks; A depends on the flux changing sign.', misconceptionId: 'flip-no-double' }],
  }),
  mcq(4, 'faraday-law', 'practice', {
    prompt: 'The flux through a coil rises steadily for 4 s, stays constant for 2 s, then falls back to zero steadily in 1 s. When is the size of the induced emf largest?',
    options: [
      { id: 'a', text: 'While the flux falls back to zero' },
      { id: 'b', text: 'While the flux is constant, since it is largest then' },
      { id: 'c', text: 'While the flux rises' },
      { id: 'd', text: 'It is the same throughout' },
    ],
    answer: 'a',
    hints: ['The emf is set by the slope of the flux–time graph.'],
    working: [{ title: 'Slopes', text: 'The same change of flux happens in 4 s rising and in 1 s falling: the fall is four times as steep, so its emf is four times as large. While the flux is constant the emf is zero.' }],
    explanation: 'Read the emf from the slope, never from the height of a flux–time graph.',
    errors: [
      { value: 'b', mistake: 'Read the emf from the height of the graph', why: 'A steady flux, however large, induces no emf.', misconceptionId: 'slope-wrong-part', key: true },
      { value: 'c', mistake: 'Chose the longest part', why: 'A change spread over more time is slower, so its emf is smaller.', misconceptionId: 'emf-times-t' },
      { value: 'd', mistake: 'Thought the emf depends only on the change of flux', why: 'It depends on how fast the change happens.', misconceptionId: 'emf-from-flux' },
    ],
  }),
  ar(5, 'lenz-law', {
    assertion: 'Pushing a magnet into a closed coil takes more effort than pushing it into an identical coil with a small gap cut in its wire.',
    reason: 'In the closed coil the induced current opposes the motion of the magnet.',
    answer: 'A',
    hints: ['Does a current flow in the coil with the gap?'],
    working: [{ title: 'Judge each', text: 'Both are true. With the gap an emf is induced but no current flows, so there is no opposing force; in the closed coil the current repels the magnet. R explains A.' }],
    explanation: 'The extra work done on the closed coil appears as heat in its wire.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The opposing force of the induced current is exactly the extra effort.', misconceptionId: 'lenz-free-energy' }],
  }),
  mcq(6, 'lenz-law', 'foundation', {
    prompt: 'A bar magnet falls, north pole first, towards a horizontal closed copper ring. While the magnet is approaching the ring, its acceleration is',
    options: [
      { id: 'a', text: 'less than g' },
      { id: 'b', text: 'greater than g' },
      { id: 'c', text: 'equal to g, as it has not reached the ring yet' },
      { id: 'd', text: 'less than g while approaching, and greater than g after it has passed through' },
    ],
    answer: 'a',
    hints: ['The flux through the ring is rising: what does the induced current do to the approaching pole?'],
    working: [{ title: 'Lenz', text: 'The ring’s upper face becomes a north pole and repels the falling north pole, pushing up on it: the acceleration is less than g. (After it passes, the ring attracts it back: still less than g.)' }],
    explanation: 'The ring opposes the motion both while the magnet approaches and while it leaves.',
    errors: [
      { value: 'b', mistake: 'Made the induced current help the fall', why: 'Helping the change would create energy from nothing: the current opposes it.', misconceptionId: 'lenz-aids-change', key: true },
      { value: 'c', mistake: 'Expected an effect only once the magnet is inside', why: 'The flux through the ring changes as soon as the magnet moves near it.', misconceptionId: 'needs-inside' },
      { value: 'd', mistake: 'Opposed the field after it passed, not its change', why: 'As the magnet leaves, the flux falls; the ring props it up by attracting the magnet back.', misconceptionId: 'lenz-opposes-field' },
    ],
  }),
  ar(7, 'lenz-law', {
    assertion: 'Lenz’s law is a consequence of the law of conservation of energy.',
    reason: 'If the induced current helped the change of flux, a small push on a magnet would set up an ever-growing kinetic energy with no work done.',
    answer: 'A',
    hints: ['What would happen to a magnet attracted towards a coil by its own motion?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R is the argument that proves A: any other direction of current would make energy from nothing.' }],
    explanation: 'With the opposing current, work must be done on the magnet, and it shows up as Joule heat.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'R is exactly the energy argument behind Lenz’s law.', misconceptionId: 'lenz-free-energy' }],
  }),
  mcq(8, 'mutual-inductance', 'practice', {
    prompt: 'The mutual inductance of a pair of coils does NOT depend on',
    options: [
      { id: 'a', text: 'the currents flowing in them' },
      { id: 'b', text: 'the distance between them' },
      { id: 'c', text: 'the angle between their axes' },
      { id: 'd', text: 'the material of the core inside them' },
    ],
    answer: 'a',
    hints: ['M is defined as flux linkage per ampere.'],
    working: [{ title: 'Definition', text: 'N₁Φ₁ = MI₂: doubling I₂ doubles the flux linkage, so M stays the same. It is fixed by geometry, separation, orientation and the core.' }],
    explanation: 'Like capacitance, inductance depends on the arrangement, not on the charge or current.',
    errors: [
      { value: 'b', mistake: 'Thought separation does not matter', why: 'Moving the coils apart reduces the flux one sends through the other.', misconceptionId: 'mutual-steady', key: true },
      { value: 'c', mistake: 'Thought orientation does not matter', why: 'Coils at right angles share far less flux than coaxial ones.', misconceptionId: 'mutual-steady' },
      { value: 'd', mistake: 'Thought the core does not matter', why: 'An iron core multiplies M by μᵣ.', misconceptionId: 'mutual-steady' },
    ],
  }),
  ar(9, 'mutual-inductance', {
    assertion: 'For two long coaxial solenoids, the mutual inductance is the same whichever of them carries the current.',
    reason: 'The mutual inductance of a pair of coils grows with the current in them.',
    answer: 'C',
    hints: ['Is M defined per ampere?'],
    working: [{ title: 'Judge each', text: 'A is true: M₁₂ = M₂₁ = μ₀n₁n₂πr₁²l. R is false: M is flux linkage per ampere and does not depend on the current.' }],
    explanation: 'In both directions the shared flux is confined to the inner cross-section.',
    errors: [{ value: 'A', mistake: 'Accepted R', why: 'M = N₁Φ₁/I₂: the flux grows in step with the current, so M does not.', misconceptionId: 'mutual-not-equal' }],
  }),
  mcq(10, 'self-inductance', 'foundation', {
    prompt: 'The henry, the unit of inductance, is the same as',
    options: [
      { id: 'a', text: 'V s A⁻¹' },
      { id: 'b', text: 'V A⁻¹' },
      { id: 'c', text: 'Wb A' },
      { id: 'd', text: 'V A s⁻¹' },
    ],
    answer: 'a',
    hints: ['ε = L dI/dt, so L = ε ÷ (dI/dt).'],
    working: [{ title: 'Units', text: 'L = ε/(dI/dt) has units V ÷ (A s⁻¹) = V s A⁻¹; equally L = NΦ/I gives Wb A⁻¹.' }],
    explanation: '1 H is the inductance in which a current changing at 1 A/s induces 1 V.',
    errors: [
      { value: 'b', mistake: 'Divided the emf by the current', why: 'V A⁻¹ is the ohm; L divides the emf by the rate of change of current.', misconceptionId: 'l-from-current', key: true },
      { value: 'c', mistake: 'Multiplied flux by current', why: 'L is flux linkage per ampere: Wb A⁻¹.', misconceptionId: 'l-inverted' },
      { value: 'd', mistake: 'Turned the rate upside down', why: 'Dividing by A s⁻¹ multiplies by s A⁻¹.', misconceptionId: 'l-inverted' },
    ],
  }),
  ar(11, 'self-inductance', {
    assertion: 'When the switch in a circuit with a large coil is opened suddenly, a spark can jump across the switch.',
    reason: 'The current then falls very fast, and the self-induced emf, acting along the current, is very large.',
    answer: 'A',
    hints: ['ε = −L dI/dt: what is dI/dt when a circuit is broken suddenly?'],
    working: [{ title: 'Judge each', text: 'Both are true. A sudden break makes dI/dt huge, so the back emf is huge, and it acts to keep the current going across the gap. R explains A.' }],
    explanation: 'Switches for motors and relays are protected for this reason.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The large emf along the current is what drives the spark.', misconceptionId: 'back-emf-opposes-current' }],
  }),
  mcq(12, 'self-inductance', 'practice', {
    prompt: 'A coil of self-inductance 0.5 H carries a steady current of 2 A. The self-induced emf in it is',
    options: [
      { id: 'a', text: 'zero' },
      { id: 'b', text: '1 V, against the current' },
      { id: 'c', text: '1 V, along the current' },
      { id: 'd', text: '2 V, against the current' },
    ],
    answer: 'a',
    hints: ['ε = −L dI/dt. What is dI/dt for a steady current?'],
    working: [{ title: 'Rate', text: 'The current is steady, so dI/dt = 0 and ε = 0.' }],
    explanation: 'A coil resists only changes of current; a steady current flows through it as through any wire.',
    errors: [
      { value: 'b', mistake: 'Used L × I', why: 'The emf is L times the rate of change of current, not L times the current.', misconceptionId: 'emf-l-times-i', key: true },
      { value: 'c', mistake: 'Used L × I and made it help the current', why: 'There is no change of current to oppose or help.', misconceptionId: 'back-emf-helps-change' },
      { value: 'd', mistake: 'Used LI², twice the stored energy', why: 'That is an energy in joules, not an emf.', misconceptionId: 'emf-l-times-i' },
    ],
  }),
  mcq(13, 'inductor-energy', 'foundation', {
    prompt: 'A coil carries a steady current. Where is the energy stored by the coil?',
    options: [
      { id: 'a', text: 'In its magnetic field' },
      { id: 'b', text: 'As heat in its wire' },
      { id: 'c', text: 'As separated charge on its ends, as in a capacitor' },
      { id: 'd', text: 'As the kinetic energy of the electrons in its wire' },
    ],
    answer: 'a',
    hints: ['When the current is switched off, the energy comes back out: from where?'],
    working: [{ title: 'Field', text: 'The work done against the back emf while the current grew, ½LI², is stored in the magnetic field; for a solenoid, B²/2μ₀ in every cubic metre inside.' }],
    explanation: 'Heat in the wire is lost for good; the field energy is returned when the current falls.',
    errors: [
      { value: 'b', mistake: 'Confused the stored energy with Joule heating', why: 'Heat is not returned when the current falls; the stored energy is.', misconceptionId: 'energy-in-wire', key: true },
      { value: 'c', mistake: 'Treated the coil as a capacitor', why: 'A capacitor stores energy in its electric field between separated charges; a coil stores it in its magnetic field.', misconceptionId: 'energy-as-charge' },
      { value: 'd', mistake: 'Gave the energy to the electrons', why: 'The drift kinetic energy of the electrons is tiny; the energy is in the field.', misconceptionId: 'energy-as-ke' },
    ],
  }),
  order(14, 'mutual-inductance', 3, {
    prompt: 'Put the steps of the derivation of the mutual inductance of two long coaxial solenoids in order.',
    items: [
      { id: 'figure', text: 'Draw two coaxial solenoids of length l: the inner of radius r₁ with n₁ turns per metre, the outer with n₂ turns per metre.' },
      { id: 'field', text: 'A current I₂ in the outer solenoid sets up a uniform field B₂ = μ₀n₂I₂ inside it.' },
      { id: 'linkage', text: 'The inner solenoid’s n₁l turns, each of area πr₁², link N₁Φ₁ = (n₁l)(πr₁²)(μ₀n₂I₂).' },
      { id: 'compare', text: 'Compare with N₁Φ₁ = M₁₂I₂ to get M₁₂ = μ₀n₁n₂πr₁²l.' },
      { id: 'reverse', text: 'Repeat with a current in the inner solenoid, whose field is confined to πr₁², to show M₂₁ = M₁₂.' },
    ],
    answer: ['figure', 'field', 'linkage', 'compare', 'reverse'],
    hints: ['Field first, then the turns and area that link it.'],
    working: [{ title: 'Order', text: 'Figure, field of one solenoid, flux linkage of the other, compare with the definition, then the reverse case.' }],
    explanation: 'Each step earns ½ to 1 mark; the reverse case shows M₁₂ = M₂₁.',
    errors: [{ value: 'linkage', mistake: 'Wrote the flux linkage before the field', why: 'The flux linkage uses the field B₂ = μ₀n₂I₂, so the field comes first.', misconceptionId: 'mutual-n-total' }],
  }),
  order(15, 'self-inductance', 2, {
    prompt: 'Put the steps of the derivation of the self-inductance of a long solenoid in order.',
    items: [
      { id: 'setup', text: 'Take a long solenoid of length l, cross-section A and n turns per metre, carrying a current I.' },
      { id: 'field', text: 'Neglecting the ends, the field inside is B = μ₀nI.' },
      { id: 'linkage', text: 'All nl turns link BA, so NΦ = (nl)(μ₀nI)A.' },
      { id: 'ratio', text: 'L = NΦ/I = μ₀n²Al.' },
    ],
    answer: ['setup', 'field', 'linkage', 'ratio'],
    hints: ['L is defined as flux linkage per ampere.'],
    working: [{ title: 'Order', text: 'Set-up, field, flux linkage, ratio.' }],
    explanation: 'With a core of relative permeability μᵣ the same steps give L = μᵣμ₀n²Al.',
    errors: [{ value: 'ratio', mistake: 'Divided before finding the flux linkage', why: 'L = NΦ/I needs the flux linkage first.', misconceptionId: 'l-n-per-length' }],
  }),
  order(16, 'inductor-energy', 2, {
    prompt: 'Put the steps showing that a coil carrying a current I stores energy ½LI² in order.',
    items: [
      { id: 'emf', text: 'While the current i grows, the coil’s back emf is L di/dt.' },
      { id: 'rate', text: 'The source does work against it at the rate dW/dt = Li di/dt, so dW = Li di.' },
      { id: 'integral', text: 'Add the work from i = 0 to i = I: W = ∫ Li di.' },
      { id: 'result', text: 'W = ½LI², stored in the magnetic field.' },
    ],
    answer: ['emf', 'rate', 'integral', 'result'],
    hints: ['Work against the back emf, added up as the current grows.'],
    working: [{ title: 'Order', text: 'Back emf, rate of doing work, integral, result.' }],
    explanation: 'Resistive losses are ignored: only the work against the back emf is stored.',
    errors: [{ value: 'integral', mistake: 'Integrated before writing dW', why: 'The integrand Li di comes from the rate of doing work.', misconceptionId: 'energy-no-half' }],
  }),
  long(17, 'faraday-law', 'medium', {
    prompt: 'State Faraday’s laws of electromagnetic induction and write the expression for the emf induced in a coil of N turns. What does the minus sign in it show? (2 marks)',
    hints: ['One law says when an emf appears, the other how large it is.'],
    working: [{ title: 'Points', text: 'Two statements, the expression, the meaning of the sign.' }],
    explanation: 'Write the laws in words before the formula.',
    model: [
      { text: 'Whenever the magnetic flux linked with a circuit changes, an emf is induced in it (a current flows if the circuit is closed).', marks: 0.5 },
      { text: 'The size of the induced emf equals the rate of change of the flux linkage.', marks: 0.5 },
      { text: '$\\varepsilon = -N\\dfrac{d\\Phi}{dt}$.', marks: 0.5 },
      { text: 'The minus sign gives the direction: the emf opposes the change of flux (Lenz’s law).', marks: 0.5 },
    ],
  }),
  long(18, 'lenz-law', 'medium', {
    prompt: 'State Lenz’s law. A north pole is moved towards a closed coil: find the direction of the induced current as seen from the magnet, and show that the law agrees with the conservation of energy. (3 marks)',
    hints: ['The near face of the coil must repel the approaching pole.', 'What would a current the other way do to the magnet?'],
    working: [{ title: 'Points', text: 'Statement, direction with its reason, the energy argument, where the work goes.' }],
    explanation: 'The direction mark needs the reason: the flux is rising and must be opposed.',
    model: [
      { text: 'Statement: the induced emf has a polarity that tends to drive a current opposing the change of flux that produces it.', marks: 1 },
      { text: 'The flux through the coil rises, so the near face becomes a north pole to repel the magnet: the current is anticlockwise as seen from the magnet.', marks: 0.5 },
      { text: 'A current the other way would make a south face, pulling the magnet in faster and faster with no work done: energy from nothing.', marks: 0.5 },
      { text: 'That is impossible, so the current must oppose the motion, as Lenz’s law says.', marks: 0.5 },
      { text: 'The work done against the opposing force appears as Joule heat in the coil.', marks: 0.5 },
    ],
  }),
  long(19, 'mutual-inductance', 'complex', {
    prompt: '(a) Define mutual inductance and give its SI unit. (1) (b) Derive an expression for the mutual inductance of two long coaxial solenoids of the same length. (3) (c) Two coaxial solenoids are 30 cm long; the inner has 300 turns and a cross-section of 6 cm², the outer 150 turns. Find their mutual inductance, taking μ₀ = 4π × 10⁻⁷ T m A⁻¹. (1) (5 marks)',
    hints: ['(a) Flux linkage of one coil per ampere in the other.', '(b) The field of the outer solenoid, linked by the turns of the inner one.', '(c) M = μ₀N₁N₂A₁/l.'],
    working: [{ title: 'Numerical', text: '$M = \\dfrac{4\\pi\\times10^{-7}\\times300\\times150\\times6\\times10^{-4}}{0.3} = 4\\pi\\times10^{-7}\\times90 = 1.13\\times10^{-4}\\,\\text{H}$' }],
    explanation: 'Use the inner cross-section: the field of a long solenoid is confined inside it.',
    model: [
      { text: '(a) M is the flux linkage of one coil per unit current in the other: N₁Φ₁ = MI₂ (or the emf in one per unit rate of change of current in the other).', marks: 0.5 },
      { text: '(a) SI unit: the henry (H) = Wb A⁻¹ = V s A⁻¹.', marks: 0.5 },
      { text: '(b) Labelled figure: inner solenoid radius r₁, n₁ turns per metre; outer n₂ turns per metre; common length l.', marks: 0.5 },
      { text: '(b) Field inside the outer solenoid due to I₂: B₂ = μ₀n₂I₂.', marks: 0.5 },
      { text: '(b) Flux linkage of the inner solenoid: N₁Φ₁ = (n₁l)(πr₁²)(μ₀n₂I₂).', marks: 1 },
      { text: '(b) So M = μ₀n₁n₂πr₁²l (and the reverse calculation gives the same M).', marks: 1 },
      { text: '(c) M = 4π × 10⁻⁷ × 300 × 150 × 6 × 10⁻⁴ / 0.3 = 1.13 × 10⁻⁴ H.', marks: 1 },
    ],
  }),
  long(20, 'self-inductance', 'complex', {
    prompt: 'Define self-inductance. Obtain an expression for the self-inductance of a long air-cored solenoid, and state how it changes when a soft-iron core is put inside. (3 marks)',
    hints: ['Flux linkage per ampere of the coil’s own current.', 'B = μ₀nI inside, linked by all nl turns.'],
    working: [{ title: 'Points', text: 'Definition, field, flux linkage, L, effect of the core.' }],
    explanation: 'Say “end effects neglected” when taking the field as uniform.',
    model: [
      { text: 'Self-inductance is the flux linkage of a coil per unit current in it: NΦ = LI (or the back emf per unit rate of change of current).', marks: 0.5 },
      { text: 'For a solenoid of n turns per metre, length l and cross-section A, the field inside is B = μ₀nI (ends neglected).', marks: 0.5 },
      { text: 'Flux linkage: NΦ = (nl)(μ₀nI)A.', marks: 0.5 },
      { text: 'L = NΦ/I = μ₀n²Al.', marks: 1 },
      { text: 'With a soft-iron core of relative permeability μᵣ, L becomes μᵣμ₀n²Al: much larger.', marks: 0.5 },
    ],
  }),
  long(21, 'induction-experiments', 'medium', {
    prompt: 'Describe an experiment showing that a current can be induced in a coil without any relative motion of a magnet and the coil. State what is observed and explain it. (2 marks)',
    hints: ['Two coils side by side, one joined to a battery through a key.'],
    working: [{ title: 'Points', text: 'Set-up, observations on pressing, holding and releasing the key, explanation.' }],
    explanation: 'The answer needs the observation for each of the three moments.',
    model: [
      { text: 'Set-up: coil 1 joined to a galvanometer; coil 2 beside it joined to a battery through a tapping key; both held still.', marks: 0.5 },
      { text: 'On pressing the key the galvanometer kicks briefly; while it is held down there is no deflection.', marks: 0.5 },
      { text: 'On releasing the key it kicks briefly the other way; an iron rod through the coils makes the kicks larger.', marks: 0.5 },
      { text: 'Explanation: switching the current changes the flux through coil 1, which induces the emf; a steady current gives a steady flux and no emf.', marks: 0.5 },
    ],
  }),
  long(29, 'motional-emf', 'complex', {
    prompt: 'A straight conductor of length l is moved at a steady speed v along two parallel rails joined at one end, in a uniform magnetic field B perpendicular to the plane of the rails. Derive the emf induced across the conductor from the change of flux, and show that the power needed to keep it moving equals the heat produced in a resistance R joining the rails. (3 marks)',
    hints: ['Write the flux of the circuit with the conductor at a distance x from the joined end.', 'With a current I = ε/R, the field pushes back on the conductor with F = BIl.'],
    working: [{ title: 'Points', text: 'Figure, flux, Faraday’s law, the force on the current, the two powers.' }],
    explanation: 'Name Lenz’s law for the direction of the force: it opposes the motion that causes the current.',
    model: [
      { text: 'Labelled figure: rails a distance l apart, the conductor at a distance x from the joined end, B perpendicular to the plane, velocity v.', marks: 0.5 },
      { text: 'The flux of the circuit is Φ = Blx.', marks: 0.5 },
      { text: 'ε = −dΦ/dt = −Bl dx/dt, and dx/dt = v, so |ε| = Blv.', marks: 0.5 },
      { text: 'The current is I = Blv/R, and the force on it in the field is F = BIl = B²l²v/R, against the motion (Lenz’s law).', marks: 0.5 },
      { text: 'Power to keep the conductor moving: P = Fv = B²l²v²/R.', marks: 0.5 },
      { text: 'Heat produced per second: I²R = (Blv/R)²R = B²l²v²/R, the same: the mechanical work becomes heat.', marks: 0.5 },
    ],
  }),
  ar(22, 'induction-experiments', {
    assertion: 'A strong magnet held still near a closed coil keeps a small steady current flowing in it.',
    reason: 'The emf induced in a coil is proportional to the magnetic flux through it.',
    answer: 'D',
    hints: ['Does the size of the flux, or its change, set the emf?'],
    working: [{ title: 'Judge each', text: 'A is false: a steady flux induces nothing. R is false: the emf is proportional to the rate of change of flux, not to the flux.' }],
    explanation: 'Faraday’s law links emf to dΦ/dt.',
    errors: [{ value: 'A', mistake: 'Linked the emf to the flux', why: 'Only a changing flux induces an emf.', misconceptionId: 'steady-magnet-current' }],
  }),
  mcq(
    23,
    'motional-emf',
    'practice',
    {
      prompt: 'A straight metal rod moves at a steady speed in a uniform magnetic field that is perpendicular to the rod. In which case is no emf induced between its ends?',
      options: [
        { id: 'a', text: 'When the rod moves along its own length' },
        { id: 'b', text: 'When the rod moves perpendicular to both its length and the field' },
        { id: 'c', text: 'When the rod moves at 45° to its length, perpendicular to the field' },
        { id: 'd', text: 'An emf is induced in every case, since the field is never zero' },
      ],
      answer: 'a',
      hints: ['ε = (v × B)·l: when is v × B perpendicular to the rod?'],
      working: [{ title: 'Force on the charges', text: 'Moving along its length, v × B is perpendicular to the rod, so no charge is pushed along it: ε = 0. In the other cases a component of v is across the rod.' }],
      explanation: 'The rod must cut across field lines; sliding along itself it cuts none.',
      errors: [
        { value: 'b', mistake: 'Thought the rod must move along itself to push charges along it', why: 'Moving perpendicular to its length and to B, the rod has the largest emf, Blv: v × B then points along the rod.', misconceptionId: 'emf-needs-along', key: true },
        { value: 'c', mistake: 'Thought only perpendicular motion counts', why: 'The component of v across the rod still gives ε = Blv sin 45°.', misconceptionId: 'perpendicular-only' },
        { value: 'd', mistake: 'Thought any motion in a field gives an emf', why: 'The emf needs a force q v × B along the rod; sliding along itself the rod cuts no field lines.', misconceptionId: 'any-motion-emf' },
      ],
    },
  ),
  mcq(
    24,
    'eddy-currents',
    'entrance',
    {
      prompt: 'Three plates of the same size swing as pendulums between the poles of a strong magnet: a solid copper plate, a copper plate with deep slots cut in it, and a plastic plate. Which comes to rest first?',
      options: [
        { id: 'a', text: 'The solid copper plate' },
        { id: 'b', text: 'The slotted copper plate' },
        { id: 'c', text: 'The plastic plate' },
        { id: 'd', text: 'All three together' },
      ],
      answer: 'a',
      hints: ['Where can large loops of eddy current flow?'],
      working: [{ title: 'Eddy currents', text: 'The solid plate carries large eddy loops, which oppose its motion strongly. Slots break the loops up; plastic has no free charges at all.' }],
      explanation: 'This damping is used in electromagnetic brakes and in the needles of meters.',
      errors: [
        { value: 'b', mistake: 'Thought slots increase the eddy currents', why: 'Slots cut the paths, so only small, weak loops remain.', misconceptionId: 'slots-increase', key: true },
        { value: 'c', mistake: 'Expected eddy currents in plastic', why: 'An insulator has no free charges to carry them.', misconceptionId: 'eddy-insulator' },
        { value: 'd', mistake: 'Ignored eddy currents', why: 'In the copper plates the induced currents brake the motion.', misconceptionId: 'eddy-helps-motion' },
      ],
    },
    ['jee-main', 'neet'],
  ),
  ar(
    25,
    'eddy-currents',
    {
      assertion: 'The core of a transformer is made of thin insulated sheets of soft iron rather than a solid block.',
      reason: 'Thin insulated sheets cut down the eddy currents, and so the heat they waste.',
      answer: 'A',
      hints: ['What paths can induced currents follow in a laminated core?'],
      working: [{ title: 'Judge each', text: 'Both are true. The insulation between the sheets breaks the large current loops, so less energy turns to heat: R explains A.' }],
      explanation: 'Laminations keep the magnetic path but block the eddy currents.',
      errors: [{ value: 'B', mistake: 'Missed the link', why: 'Cutting down eddy-current losses is the reason the core is laminated.', misconceptionId: 'laminate-for-strength' }],
    },
    ['jee-main', 'neet'],
  ),
  mcq(
    26,
    'lr-circuits',
    'entrance',
    {
      prompt: 'A coil of inductance L and resistance R is switched across a battery of emf E at t = 0. Just after the switch is closed, the current and the emf across the inductance are',
      options: [
        { id: 'a', text: 'current 0; back emf E' },
        { id: 'b', text: 'current E/R; back emf 0' },
        { id: 'c', text: 'current E/R; back emf E' },
        { id: 'd', text: 'current 0; back emf 0' },
      ],
      answer: 'a',
      hints: ['The current in an inductance cannot change suddenly.'],
      working: [{ title: 'At t = 0', text: 'i = 0, so iR = 0 and the whole of E appears as L di/dt: the back emf equals E and the current starts to grow at E/L.' }],
      explanation: 'Later the back emf dies away and the current approaches E/R with time constant L/R.',
      errors: [
        { value: 'b', mistake: 'Let the current jump to its final value', why: 'The back emf prevents a sudden change of current.', misconceptionId: 'lr-instant', key: true },
        { value: 'c', mistake: 'Let the current jump and kept the back emf', why: 'With i = E/R there would be nothing left for the back emf.', misconceptionId: 'lr-instant' },
        { value: 'd', mistake: 'Ignored the back emf at the start', why: 'The current is changing fastest at t = 0, so the back emf is largest then.', misconceptionId: 'lr-no-back-emf' },
      ],
    },
    ['jee-adv'],
  ),
  mcq(
    27,
    'ac-generator',
    'entrance',
    {
      prompt: 'The coil of an AC generator spins steadily in a uniform field. At which position is the emf in it greatest?',
      options: [
        { id: 'a', text: 'When the plane of the coil lies along the field' },
        { id: 'b', text: 'When the plane of the coil is perpendicular to the field' },
        { id: 'c', text: 'When the plane of the coil is at 45° to the field' },
        { id: 'd', text: 'It is the same at every position' },
      ],
      answer: 'a',
      hints: ['ε = NBAω sin θ, with θ between the normal and the field.'],
      working: [{ title: 'Position', text: 'With its plane along the field the normal is at 90°, so sin θ = 1: the flux is passing through zero and changing fastest.' }],
      explanation: 'Facing the field, the flux is largest but momentarily not changing, so the emf is zero there.',
      errors: [
        { value: 'b', mistake: 'Chose the position of largest flux', why: 'There the flux is momentarily steady, so the emf is zero.', misconceptionId: 'gen-max-face-on', key: true },
        { value: 'c', mistake: 'Split the difference', why: 'sin 45° is less than 1.', misconceptionId: 'gen-cos' },
        { value: 'd', mistake: 'Thought a steady spin gives a steady emf', why: 'The emf alternates as NBAω sin ωt.', misconceptionId: 'gen-peak-always' },
      ],
    },
    ENTRANCE,
  ),
  mcq(28, 'faraday-law', 'foundation', {
    prompt: 'The flux linkage of a coil falls steadily from 0.5 Wb to 0.1 Wb in 0.2 s. The size of the emf induced in it is',
    options: [
      { id: 'a', text: '2 V' },
      { id: 'b', text: '0.5 V' },
      { id: 'c', text: '0.08 V' },
      { id: 'd', text: '2.5 V' },
    ],
    answer: 'a',
    hints: ['|ε| = change of flux linkage ÷ time.'],
    working: [{ title: 'Rate', text: '$|\\varepsilon| = \\dfrac{0.5 - 0.1}{0.2} = 2\\,\\text{V}$' }],
    explanation: 'Only the change of flux linkage, 0.4 Wb, counts.',
    errors: [
      { value: 'b', mistake: 'Used the final flux linkage', why: 'The emf comes from the change, 0.4 Wb, not from the 0.1 Wb left.', misconceptionId: 'final-flux-only', key: true },
      { value: 'c', mistake: 'Multiplied by the time', why: 'The emf is a rate: divide by the time.', misconceptionId: 'emf-times-t' },
      { value: 'd', mistake: 'Used the starting flux linkage', why: 'The emf comes from the change, not the 0.5 Wb at the start.', misconceptionId: 'final-flux-only' },
    ],
  }),
  // Phase B W6: one item of each new kind (integer, Statement I/II, match, multi-correct), then a case study of three
  // board MCQs. Only the case study is on the ladder (Mixed practice); the entrance kinds reach learners
  // through chapter tests and the JEE and NEET sectionals, which draw from every hand-written question.
  {
    ...common(30, 'faraday-law', 'medium', 'entrance', 4, ['jee-main']),
    kind: 'integer',
    prompt: 'A flat coil of 200 turns, each of area 50 cm², lies with its plane perpendicular to a uniform magnetic field of 0.4 T. The coil is part of a closed circuit of total resistance 10 Ω. It is turned through 180° about a diameter in 0.1 s. How much charge, in millicoulombs, flows round the circuit?',
    answer: 80,
    unit: 'mC',
    conventions: ['Give a whole number of millicoulombs.', 'The field is uniform and steady; the circuit’s inductance is negligible.'],
    hints: ['The charge is the change of flux linkage divided by the resistance: q = NΔΦ/R.', 'After a half turn the flux through each turn has gone from +BA to −BA.'],
    working: [
      { title: 'Change of flux', text: '$\\Delta\\Phi = 2BA = 2 \\times 0.4\\,\\text{T} \\times 50\\times10^{-4}\\,\\text{m}^2 = 4\\times10^{-3}\\,\\text{Wb}$ per turn' },
      { title: 'Charge', text: '$q = \\dfrac{N\\,\\Delta\\Phi}{R} = \\dfrac{200 \\times 4\\times10^{-3}\\,\\text{Wb}}{10\\,\\Omega} = 0.08\\,\\text{C} = 80\\,\\text{mC}$' },
      { title: 'The time', text: 'The 0.1 s cancels: a faster turn gives a larger current for a shorter time, and the same charge.' },
    ],
    explanation: 'q = NΔΦ/R depends only on the total change of flux linkage, here 2NBA, not on how fast it happens.',
    errors: [
      { value: 40, mistake: 'Took the change of flux in a half turn as BA', why: 'The flux reverses, from +BA to −BA, so it changes by 2BA.', misconceptionId: 'flip-no-double' },
      { value: 800, mistake: 'Divided by the time as well', why: 'NΔΦ/(Rt) is the average current, 0.8 A; the charge is that current times the time, 80 mC.', misconceptionId: 'charge-needs-time' },
      { value: 8000, mistake: 'Multiplied by the resistance', why: 'The current, and so the charge, is the emf divided by R.', misconceptionId: 'current-no-r' },
    ],
  },
  {
    ...common(31, 'self-inductance', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'statements',
    prompt: 'Read the two statements about coils, then choose.',
    statements: [
      'Doubling the number of turns of a long air-cored solenoid, with its length and cross-section kept the same, doubles its self-inductance.',
      'While the current in a coil is falling, the self-induced emf in the coil acts along the current.',
    ],
    answer: 'D',
    conventions: ['Current means conventional current.'],
    hints: ['Write L for a long solenoid in terms of the total number of turns N.', 'The back emf opposes the change of current: what is the change when the current falls?'],
    working: [
      { title: 'Statement I', text: '$L = \\dfrac{\\mu_0N^2A}{l}$: with $A$ and $l$ fixed, doubling $N$ multiplies $L$ by 4, not 2. Each turn carries twice the field, and there are twice as many turns to link it. False.' },
      { title: 'Statement II', text: 'A falling current is opposed by an emf that tries to keep it going, so the emf acts along the current. True.' },
    ],
    explanation: 'L grows as N² for a fixed length; the back emf opposes the change of current, not the current itself.',
    errors: [
      { value: 'A', mistake: 'Took L as proportional to N', why: 'Doubling N doubles both the field and the number of turns linking it, so L is four times as large.', misconceptionId: 'l-linear-n' },
      { value: 'C', mistake: 'Made the back emf always oppose the current, and took L ∝ N', why: 'The back emf opposes changes; for a falling current it acts along it. And L ∝ N².', misconceptionId: 'back-emf-opposes-current' },
      { value: 'B', mistake: 'Made the back emf always oppose the current', why: 'Only a rising current is opposed by an emf against it; a falling one is propped up by an emf along it.', misconceptionId: 'back-emf-opposes-current' },
    ],
  },
  {
    ...common(32, 'faraday-law', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'match',
    prompt: 'A coil of 100 turns, each of area 0.02 m², starts with its plane perpendicular to a uniform magnetic field. Each change in List I is made steadily in 0.1 s. Match each change with the size of the average emf induced in the coil in List II.',
    listI: [
      { id: 'A', text: 'The field rises from 0 to 0.2 T' },
      { id: 'B', text: 'In a steady field of 0.5 T, the coil is turned through 180°' },
      { id: 'C', text: 'In a steady field of 0.5 T, the coil is turned through 90°, so its plane ends up along the field' },
      { id: 'D', text: 'The field falls from 0.5 T to 0.2 T' },
    ],
    listII: [
      { id: '1', text: '10 V' },
      { id: '2', text: '6 V' },
      { id: '3', text: '4 V' },
      { id: '4', text: '20 V' },
    ],
    options: [
      { id: 'a', pairs: { A: '3', B: '1', C: '4', D: '2' } },
      { id: 'b', pairs: { A: '2', B: '4', C: '1', D: '3' } },
      { id: 'c', pairs: { A: '3', B: '4', C: '1', D: '2' } },
      { id: 'd', pairs: { A: '2', B: '1', C: '4', D: '3' } },
    ],
    answer: 'c',
    conventions: ['θ in Φ = BA cos θ is the angle between the field and the normal to the coil.'],
    hints: ['Find the change of flux through one turn in each case, then use |ε| = NΔΦ/Δt.', 'A half turn reverses the flux; a quarter turn takes it to zero.'],
    working: [
      { title: 'A', text: '$\\Delta\\Phi = 0.2 \\times 0.02 = 0.004\\,\\text{Wb}$, so $|\\varepsilon| = \\dfrac{100 \\times 0.004}{0.1} = 4\\,\\text{V}$' },
      { title: 'B', text: '$\\Delta\\Phi = 2 \\times 0.5 \\times 0.02 = 0.02\\,\\text{Wb}$, so $|\\varepsilon| = 20\\,\\text{V}$' },
      { title: 'C', text: '$\\Phi$ goes from $0.5 \\times 0.02 = 0.01\\,\\text{Wb}$ to 0, so $|\\varepsilon| = 10\\,\\text{V}$' },
      { title: 'D', text: '$\\Delta\\Phi = 0.3 \\times 0.02 = 0.006\\,\\text{Wb}$, so $|\\varepsilon| = 6\\,\\text{V}$' },
    ],
    explanation: 'A–3, B–4, C–1, D–2. Every emf is N times the change of flux per turn divided by 0.1 s.',
    errors: [
      { value: 'a', mistake: 'Took the half turn as changing the flux by BA', why: 'The flux goes from +BA to −BA, a change of 2BA, so the half turn gives 20 V and the quarter turn 10 V.', misconceptionId: 'flip-no-double' },
      { value: 'b', mistake: 'Used the final field for the falling field', why: 'The emf comes from the change, 0.3 T, not from the 0.2 T left at the end.', misconceptionId: 'final-flux-only' },
      { value: 'd', mistake: 'Used the final field, and took the half turn as BA', why: 'D changes by 0.3 T × A, and a half turn changes the flux by 2BA.', misconceptionId: 'final-flux-only' },
    ],
  },
  {
    ...common(33, 'motional-emf', 'complex', 'entrance', 4, ['jee-adv']),
    kind: 'multi',
    prompt: 'A metal rod 0.5 m long slides at a steady 4 m/s along two parallel rails joined at one end by a 2 Ω resistor. A uniform 0.5 T magnetic field is perpendicular to the plane of the rails. Which statements are correct?',
    options: [
      { id: 'a', text: 'The emf induced across the rod is 1 V.' },
      { id: 'b', text: 'An external force of 0.125 N is needed to keep the rod moving at 4 m/s.' },
      { id: 'c', text: 'Heat is produced in the resistor at 0.125 W.' },
      { id: 'd', text: 'At a steady 8 m/s, the force needed to keep the rod moving would be 0.25 N.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['The rod and rails have negligible resistance, and friction is negligible.', 'The rod, its velocity and the field are mutually perpendicular.'],
    hints: ['ε = Blv, then I = ε/R.', 'The field pushes back on the current with F = BIl = B²l²v/R.', 'The power is Fv, or I²R.'],
    working: [
      { title: 'Emf and current', text: '$\\varepsilon = Blv = 0.5 \\times 0.5 \\times 4 = 1\\,\\text{V}$, so $I = \\dfrac{1\\,\\text{V}}{2\\,\\Omega} = 0.5\\,\\text{A}$' },
      { title: 'Force', text: '$F = BIl = 0.5 \\times 0.5 \\times 0.5 = 0.125\\,\\text{N}$, against the motion, so the same force must push the rod along.' },
      { title: 'Power', text: '$P = I^2R = 0.5^2 \\times 2 = 0.5\\,\\text{W} = Fv$, not 0.125 W.' },
      { title: 'At 8 m/s', text: '$F = \\dfrac{B^2l^2v}{R} = \\dfrac{0.25 \\times 0.25 \\times 8}{2} = 0.25\\,\\text{N}$: the force is proportional to v.' },
    ],
    explanation: 'a, b and d are correct. The heating, B²l²v²/R = 0.5 W, equals the mechanical power Fv.',
    errors: [
      { value: 'c', mistake: 'Wrote the power as B²l²v/R', why: 'That is the force. The power is the force times the speed, B²l²v²/R = 0.5 W.', misconceptionId: 'power-one-v' },
      { value: 'b', mistake: 'Wrote the force as Blv/R, getting 0.5 N', why: 'F = BIl with I = Blv/R gives B²l²v/R = 0.125 N.', misconceptionId: 'force-no-square' },
    ],
  },
  mcq(
    34,
    'mutual-inductance',
    'board',
    {
      case: CHARGER,
      prompt: 'What is the size of the emf induced in the phone coil while the current in the pad coil rises?',
      options: [
        { id: 'a', text: '10 mV' },
        { id: 'b', text: '0.04 mV' },
        { id: 'c', text: '25 mV' },
        { id: 'd', text: 'Zero, since the current rises at a steady rate' },
      ],
      answer: 'a',
      hints: ['ε = M dI/dt, with dI/dt the rate of change of the pad current.', 'Convert µH to H and ms to s first.'],
      working: [
        { title: 'Rate', text: '$\\dfrac{dI}{dt} = \\dfrac{2\\,\\text{A}}{4\\times10^{-3}\\,\\text{s}} = 500\\,\\text{A s}^{-1}$' },
        { title: 'Emf', text: '$\\varepsilon = M\\dfrac{dI}{dt} = 20\\times10^{-6}\\,\\text{H} \\times 500\\,\\text{A s}^{-1} = 1.0\\times10^{-2}\\,\\text{V} = 10\\,\\text{mV}$' },
      ],
      explanation: 'The phone coil responds to the rate of change of the pad current, through the mutual inductance.',
      errors: [
        { value: 'b', mistake: 'Gave M ΔI, the change of flux linkage', why: 'M × 2 A = 4 × 10⁻⁵ Wb is the change of flux linkage; the emf divides it by the 4 ms it takes.', misconceptionId: 'linkage-vs-emf', key: true },
        { value: 'c', mistake: 'Used the self-inductance of the pad coil', why: 'The emf in the phone coil is set by the mutual inductance, 20 µH.', misconceptionId: 'mutual-used-self' },
        { value: 'd', mistake: 'Treated a steadily rising current as a steady current', why: 'The current is changing, at a constant 500 A/s, so the flux through the phone coil keeps changing.', misconceptionId: 'steady-rate-no-emf' },
      ],
    },
    BOARD,
  ),
  mcq(
    35,
    'self-inductance',
    'board',
    {
      case: CHARGER,
      prompt: 'While the current in the pad coil rises, the emf induced in the pad coil by its own changing current is',
      options: [
        { id: 'a', text: 'against the current, 25 mV' },
        { id: 'b', text: 'along the current, 25 mV' },
        { id: 'c', text: 'against the current, 0.1 mV' },
        { id: 'd', text: 'against the current, 25 V' },
      ],
      answer: 'a',
      hints: ['ε = L dI/dt, with L the pad coil’s own inductance.', 'The back emf opposes the change: here the change is a rise.'],
      working: [
        { title: 'Size', text: '$\\varepsilon = L\\dfrac{dI}{dt} = 50\\times10^{-6}\\,\\text{H} \\times 500\\,\\text{A s}^{-1} = 2.5\\times10^{-2}\\,\\text{V} = 25\\,\\text{mV}$' },
        { title: 'Direction', text: 'The current is rising, so the back emf opposes the rise: it acts against the current (Lenz’s law).' },
      ],
      explanation: 'A rising current meets a back emf against it; a falling one would meet an emf along it.',
      errors: [
        { value: 'b', mistake: 'Made the back emf help the rise', why: 'An emf along a rising current would feed its own growth, giving energy from nothing.', misconceptionId: 'back-emf-helps-change', key: true },
        { value: 'c', mistake: 'Multiplied L by the current', why: 'L × 2 A = 0.1 mWb is a flux linkage; the emf is L times the rate of change, 500 A/s.', misconceptionId: 'emf-l-times-i' },
        { value: 'd', mistake: 'Read µH as mH', why: '50 µH is 50 × 10⁻⁶ H, not 50 × 10⁻³ H.', misconceptionId: 'l-mh-unconverted' },
      ],
    },
    BOARD,
  ),
  mcq(
    36,
    'inductor-energy',
    'board',
    {
      case: CHARGER,
      prompt: 'How much energy is stored in the magnetic field of the pad coil once its current has reached 2 A?',
      options: [
        { id: 'a', text: '100 µJ' },
        { id: 'b', text: '200 µJ' },
        { id: 'c', text: '50 µJ' },
        { id: 'd', text: '40 µJ' },
      ],
      answer: 'a',
      hints: ['U = ½LI², with the pad coil’s own inductance.'],
      working: [{ title: 'Energy', text: '$U = \\tfrac12LI^2 = \\tfrac12 \\times 50\\times10^{-6}\\,\\text{H} \\times (2\\,\\text{A})^2 = 1.0\\times10^{-4}\\,\\text{J} = 100\\,\\mu\\text{J}$' }],
      explanation: 'The work done against the back emf while the current grew is stored in the field as ½LI².',
      errors: [
        { value: 'b', mistake: 'Left out the half', why: 'The back emf grows with the current, so the average is half: U = ½LI².', misconceptionId: 'energy-no-half', key: true },
        { value: 'c', mistake: 'Used I instead of I²', why: 'The energy goes as the square of the current: ½ × 50 µH × 4 A².', misconceptionId: 'energy-linear-i' },
        { value: 'd', mistake: 'Used the mutual inductance', why: 'The pad coil’s own field energy uses its self-inductance, 50 µH.', misconceptionId: 'energy-l-wrong' },
      ],
    },
    BOARD,
  ),
];
