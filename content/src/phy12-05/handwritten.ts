import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-5 (plan 2B Task 5): qualitative MCQs and assertion–reason items, an explanation in
 * order, and long answers in the CBSE layout with marks per point, plus entrance-form items. No CBSE item is numeric on
 * the qualitative-only lines, and none uses H, χ or μᵣ. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'neet'];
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

type Body<Q> = Omit<Q, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>;

const ar = (k: number, conceptId: string, q: Omit<Body<ArQuestion>, 'prompt'>, exams: ExamTag[] = BOARD_NEET): ArQuestion => ({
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Body<McqQuestion>, exams: ExamTag[] = CBSE): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, 1, exams),
    kind: 'mcq',
    conventions: [],
    ...q,
    options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
    answer: relabel.get(q.answer)!,
    errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
  };
};

const order = (k: number, conceptId: string, marks: number, q: Body<OrderQuestion>, exams: ExamTag[] = BOARD): OrderQuestion => ({
  ...common(k, conceptId, 'medium', exams.includes('cbse12') ? 'board' : 'entrance', marks, exams),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Body<LongQuestion>): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.'],
  ...q,
});

/** Phase B (plan W5): each new form carries only the tags of the exams that set it (content.test.ts). */
const JEE_MAIN: ExamTag[] = ['jee-main'];
const NEET_JEE: ExamTag[] = ['neet', 'jee-main'];
/** The multi-correct form is JEE Advanced's. Its item is a current loop's magnetic moment, torque and energy in a
 * uniform field, which JEE Advanced sets; the chapter's bar-magnet concepts carry no jee-adv tag. */
const JEE_ADV: ExamTag[] = ['jee-adv'];

/** The board case study of hw 31–33: one passage, the same on each question. */
const SCRAP_CRANE = {
  id: 'cs-scrap-crane',
  title: 'A crane that lifts scrap iron',
  text: 'A recycling yard in Pune lifts scrap iron with an electromagnet hung from a crane: a thick coil wound round a soft-iron core of volume 2000 cm³. With the current on, the core’s net magnetic moment is 3.0 × 10³ A m² and the scrap clings to its lower face; when the current is switched off, the scrap drops.',
};

export const handwritten: Question[] = [
  mcq(1, 'field-lines', 'foundation', {
    prompt: 'Inside a bar magnet, its magnetic field lines',
    options: [
      { id: 'a', text: 'run from the S pole to the N pole' },
      { id: 'b', text: 'run from the N pole to the S pole' },
      { id: 'c', text: 'do not exist: the lines stop at the poles' },
      { id: 'd', text: 'cross one another at the centre of the magnet' },
    ],
    answer: 'a',
    hints: ['Field lines are closed loops. Which way must they go inside to close the loop?'],
    working: [{ title: 'Closed loops', text: 'Outside, the lines run from N to S; they carry on through the magnet from S back to N.' }],
    explanation: 'No magnetic field line begins or ends.',
    errors: [
      { value: 'b', mistake: 'Carried the outside direction inside', why: 'The loop closes from S to N inside the magnet.', misconceptionId: 'inside-n-to-s', key: true },
      { value: 'c', mistake: 'Stopped the lines at the poles', why: 'Magnetic field lines are continuous closed loops.', misconceptionId: 'lines-start-at-n' },
      { value: 'd', mistake: 'Let field lines cross', why: 'B has one direction at each point, so lines never cross.', misconceptionId: 'lines-cross' },
    ],
  }),
  mcq(2, 'gauss-magnetism', 'foundation', {
    prompt: 'Gauss’s law for magnetism says that the net magnetic flux through every closed surface is zero. Which fact does it express?',
    options: [
      { id: 'a', text: 'Isolated magnetic poles (monopoles) do not exist' },
      { id: 'b', text: 'The magnetic field inside any closed surface is zero' },
      { id: 'c', text: 'The flux through each part of a closed surface is zero' },
      { id: 'd', text: 'The flux out of a closed surface equals the pole strength inside it' },
    ],
    answer: 'a',
    hints: ['Compare it with Gauss’s law of electrostatics, where the right-hand side is q/ε₀.'],
    working: [{ title: 'No sources', text: 'Charges are sources and sinks of E; there are no magnetic charges, so B lines close on themselves and the net flux through any closed surface is zero.' }],
    explanation: 'Every magnetic source, down to an electron circling in an atom, acts as a dipole (a current loop), never as a lone pole.',
    errors: [
      { value: 'b', mistake: 'Thought the field inside is zero', why: 'The field can be strong inside; only the net flux through the surface is zero.', misconceptionId: 'field-zero-inside', key: true },
      { value: 'c', mistake: 'Applied the law to each part', why: 'Flux leaves through some parts and enters through others; only the total is zero.', misconceptionId: 'open-surface-zero' },
      { value: 'd', mistake: 'Copied the electric form', why: 'There is no magnetic charge to put on the right-hand side.', misconceptionId: 'gauss-like-electric' },
    ],
  }),
  mcq(3, 'materials', 'foundation', {
    prompt: 'Which set contains only diamagnetic substances?',
    options: [
      { id: 'a', text: 'Bismuth, copper and water' },
      { id: 'b', text: 'Aluminium, sodium and oxygen' },
      { id: 'c', text: 'Copper, aluminium and lead' },
      { id: 'd', text: 'Iron, nickel and cobalt' },
    ],
    answer: 'a',
    hints: ['Diamagnetic substances are pushed weakly towards a weaker field.'],
    working: [{ title: 'Classes', text: 'Bismuth, copper and water are diamagnetic; aluminium, sodium and oxygen are paramagnetic; iron, nickel and cobalt are ferromagnetic.' }],
    explanation: 'Copper is diamagnetic though aluminium, another metal, is paramagnetic.',
    errors: [
      { value: 'b', mistake: 'Chose the paramagnets', why: 'Aluminium, sodium and oxygen are pulled weakly into stronger fields: paramagnetic.', misconceptionId: 'example-mixup', key: true },
      { value: 'c', mistake: 'Mixed in a paramagnet', why: 'Aluminium is paramagnetic.', misconceptionId: 'example-mixup' },
      { value: 'd', mistake: 'Chose the ferromagnets', why: 'Iron, nickel and cobalt are strongly attracted: ferromagnetic.', misconceptionId: 'example-mixup' },
    ],
  }),
  mcq(4, 'dipole-in-field', 'foundation', {
    prompt: 'A magnetised needle is placed in a uniform magnetic field, at an angle to the field. It feels',
    options: [
      { id: 'a', text: 'a torque but no net force' },
      { id: 'b', text: 'a net force but no torque' },
      { id: 'c', text: 'both a net force and a torque' },
      { id: 'd', text: 'neither a net force nor a torque' },
    ],
    answer: 'a',
    hints: ['Compare the forces on the two ends in a uniform field.'],
    working: [{ title: 'Forces and torque', text: 'The forces on the two ends are equal and opposite, so they cancel, but they act along different lines, so they form a couple: τ = m × B.' }],
    explanation: 'A net force needs a non-uniform field.',
    errors: [
      { value: 'b', mistake: 'Expected a net force', why: 'In a uniform field the two end forces cancel.', misconceptionId: 'uniform-field-force', key: true },
      { value: 'c', mistake: 'Expected a net force', why: 'In a uniform field the two end forces cancel.', misconceptionId: 'uniform-field-force' },
      { value: 'd', mistake: 'Thought the field has no effect', why: 'At an angle to B the needle feels a torque mB sin θ, so its energy depends on its direction.', misconceptionId: 'no-energy-change' },
    ],
  }),
  mcq(5, 'ferromagnetism', 'foundation', {
    prompt: 'The core of an electromagnet must lose its magnetism as soon as the current is switched off. Which material suits it best?',
    options: [
      { id: 'a', text: 'Soft iron' },
      { id: 'b', text: 'Alnico' },
      { id: 'c', text: 'Lodestone' },
      { id: 'd', text: 'Copper' },
    ],
    answer: 'a',
    hints: ['Which ferromagnet gives up its magnetisation when the field is removed?'],
    working: [{ title: 'Soft ferromagnet', text: 'Soft iron is strongly magnetised while the current flows and loses it when the current stops.' }],
    explanation: 'Hard ferromagnets such as alnico and lodestone keep their magnetism: they make permanent magnets.',
    errors: [
      { value: 'b', mistake: 'Chose a hard ferromagnet', why: 'Alnico keeps its magnetism: good for permanent magnets, not electromagnets.', misconceptionId: 'soft-hard-mixup', key: true },
      { value: 'c', mistake: 'Chose a hard ferromagnet', why: 'Lodestone is a natural permanent magnet.', misconceptionId: 'soft-hard-mixup' },
      { value: 'd', mistake: 'Chose a non-ferromagnetic metal', why: 'Copper is diamagnetic: it would add almost nothing to the field.', misconceptionId: 'copper-core' },
    ],
  }),
  mcq(6, 'temperature', 'foundation', {
    prompt: 'A bar of nickel is heated steadily to a very high temperature. What happens to its domains?',
    options: [
      { id: 'a', text: 'They break up gradually, and the nickel becomes paramagnetic' },
      { id: 'b', text: 'They grow larger, and the nickel becomes more strongly magnetic' },
      { id: 'c', text: 'They reverse, and the nickel becomes diamagnetic' },
      { id: 'd', text: 'Nothing: temperature does not affect domains' },
    ],
    answer: 'a',
    hints: ['Heat jostles the atomic moments out of line.'],
    working: [{ title: 'Heating', text: 'The domain structure breaks up with temperature, gradually; at a high enough temperature the ferromagnet is a paramagnet.' }],
    explanation: 'That temperature is the Curie temperature; on cooling below it the nickel is ferromagnetic again.',
    errors: [
      { value: 'b', mistake: 'Thought heat strengthens the magnetism', why: 'Heat scrambles the moments and breaks up the domains.', misconceptionId: 'heat-increases-m', key: true },
      { value: 'c', mistake: 'Thought it turns diamagnetic', why: 'The atoms keep their moments: the material becomes paramagnetic.', misconceptionId: 'curie-para-to-dia' },
      { value: 'd', mistake: 'Ignored the temperature', why: 'Ferromagnetism depends strongly on temperature.', misconceptionId: 'temperature-no-effect' },
    ],
  }),
  mcq(7, 'equivalent-solenoid', 'foundation', {
    prompt: 'Ampère’s hypothesis explains the magnetism of a bar magnet by',
    options: [
      { id: 'a', text: 'circulating currents in its atoms, which act like the turns of a solenoid' },
      { id: 'b', text: 'free magnetic charges collected at its two ends' },
      { id: 'c', text: 'a steady current flowing along the bar from one end to the other' },
      { id: 'd', text: 'electric charges at rest inside the bar' },
    ],
    answer: 'a',
    hints: ['A current loop is a magnetic dipole.'],
    working: [{ title: 'Ampère', text: 'All magnetism comes from circulating currents: the electrons in atoms form tiny current loops which, lined up, act like a solenoid.' }],
    explanation: 'That is why a bar magnet and a solenoid have the same field pattern.',
    errors: [
      { value: 'b', mistake: 'Pictured free poles', why: 'There are no magnetic charges.', misconceptionId: 'magnet-free-poles', key: true },
      { value: 'c', mistake: 'Pictured the currents along the bar', why: 'The currents circulate round the axis, like the turns of a solenoid.', misconceptionId: 'magnet-no-currents' },
      { value: 'd', mistake: 'Used charges at rest', why: 'Charges at rest make no magnetic field: it takes moving charge.', misconceptionId: 'magnet-no-currents' },
    ],
  }),
  ar(8, 'field-lines', {
    assertion: 'Magnetic field lines form continuous closed loops.',
    reason: 'Isolated magnetic poles do not exist.',
    answer: 'A',
    hints: ['Where could a field line begin or end, if not on a pole?'],
    working: [{ title: 'Judge each', text: 'Both are true. With no monopoles there is nowhere for a line to begin or end, so every line closes on itself: R explains A.' }],
    explanation: 'Electric lines, by contrast, begin and end on charges.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The absence of monopoles is exactly why the lines must close.', misconceptionId: 'lines-start-at-n' }],
  }),
  ar(9, 'materials', {
    assertion: 'A diamagnetic rod placed in a non-uniform magnetic field moves towards the weaker part of the field.',
    reason: 'The atoms of a diamagnetic substance carry permanent magnetic moments, which line up against the field.',
    answer: 'C',
    hints: ['Do diamagnetic atoms have moments of their own?'],
    working: [{ title: 'Judge each', text: 'A is true. R is false: a diamagnetic atom has no net moment of its own; the field induces a small moment opposite to it.' }],
    explanation: 'Permanent atomic moments belong to para- and ferromagnets.',
    errors: [{ value: 'A', mistake: 'Accepted R', why: 'The moment in a diamagnet is induced by the field, not permanent.', misconceptionId: 'dia-permanent-moment' }],
  }),
  ar(10, 'dipole-in-field', {
    assertion: 'An iron nail held near one pole of a bar magnet is pulled towards the magnet.',
    reason: 'A bar magnet placed in a uniform magnetic field feels no net force.',
    answer: 'B',
    hints: ['Is the field round a bar magnet uniform?'],
    working: [{ title: 'Judge each', text: 'Both are true, but R is about a uniform field. The nail sits in the magnet’s non-uniform field, which magnetises it and pulls its nearer, opposite pole harder: R does not explain A.' }],
    explanation: 'A net force on a magnet needs a non-uniform field.',
    errors: [{ value: 'A', mistake: 'Took R as the reason', why: 'R says there is no force in a uniform field, so it cannot explain a pull.', misconceptionId: 'uniform-field-force' }],
  }),
  ar(11, 'temperature', {
    assertion: 'Cooling a paramagnetic salt in a steady magnetic field increases its magnetisation.',
    reason: 'At a lower temperature thermal motion is weaker, so the field lines up more of the atomic moments.',
    answer: 'A',
    hints: ['What scrambles the atomic moments of a paramagnet?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R is the reason for A.' }],
    explanation: 'It goes on growing until every moment is aligned: saturation.',
    errors: [{ value: 'D', mistake: 'Got the effect of temperature backwards', why: 'Cooling lets the field win over thermal motion.', misconceptionId: 'heat-increases-m' }],
  }),
  ar(12, 'ferromagnetism', {
    assertion: 'Soft iron is the best material for a permanent magnet.',
    reason: 'Soft iron keeps its magnetisation after the magnetising field is removed.',
    answer: 'D',
    hints: ['What does “soft” mean for a ferromagnet?'],
    working: [{ title: 'Judge each', text: 'Both are false: soft iron loses its magnetisation when the field is removed, so it suits electromagnets; permanent magnets need a hard ferromagnet such as alnico.' }],
    explanation: 'Hard keeps, soft loses.',
    errors: [{ value: 'A', mistake: 'Swapped soft and hard', why: 'A soft ferromagnet loses its magnetisation.', misconceptionId: 'soft-hard-mixup' }],
  }),
  ar(13, 'gauss-magnetism', {
    assertion: 'The net magnetic flux through any closed surface is zero.',
    reason: 'Magnetic field lines never cross one another.',
    answer: 'B',
    hints: ['Would lines that never cross still give zero net flux if they could start or stop?'],
    working: [{ title: 'Judge each', text: 'Both are true, but R is not the reason. The net flux is zero because there are no monopoles: the lines close on themselves. Electric field lines never cross either, yet their flux through a closed surface can be non-zero.' }],
    explanation: 'Closed loops, not non-crossing, give Gauss’s law for magnetism.',
    errors: [{ value: 'A', mistake: 'Took R as the reason', why: 'Electric lines never cross either, but their net flux is q/ε₀.', misconceptionId: 'gauss-like-electric' }],
  }),
  order(14, 'materials', 2, {
    prompt: 'Put the steps of the explanation of diamagnetism in order.',
    items: [
      { id: 'loops', text: 'Electrons orbiting in each atom are current loops, each with an orbital magnetic moment.' },
      { id: 'cancel', text: 'In a diamagnetic atom these orbital moments cancel: the atom has no net moment of its own.' },
      { id: 'induce', text: 'A field, as it is switched on, changes the electrons’ speeds by induction (Lenz’s law): electrons whose moments point along it slow down, those pointing against it speed up.' },
      { id: 'net', text: 'So a small net moment appears, opposite to the applied field.' },
      { id: 'push', text: 'The sample is therefore pushed from the stronger field towards the weaker field.' },
    ],
    answer: ['loops', 'cancel', 'induce', 'net', 'push'],
    hints: ['Start with what each electron is, and end with what the sample does.'],
    working: [{ title: 'Order', text: 'Orbital current loops; their moments cancel; the field changes the electrons’ speeds; a net moment against the field; the push towards the weaker field.' }],
    explanation: 'The induced moment opposes the field, as Lenz’s law says it must.',
    errors: [{ value: 'induce', mistake: 'Put the induction before the cancelling', why: 'The atom must first have no net moment; the field then induces one against itself.', misconceptionId: 'dia-permanent-moment' }],
  }),
  long(15, 'gauss-magnetism', 'easy', {
    prompt: 'State Gauss’s law for magnetism. How does it differ from Gauss’s law in electrostatics, and why? (2 marks)',
    hints: ['Statement, formula, the electrostatic form, the reason.'],
    working: [{ title: 'Points', text: 'Statement; ∑ B·ΔS = 0; electrostatics gives q/ε₀; no monopoles.' }],
    explanation: 'This is the form the 2026-27 sample paper asks.',
    model: [
      { text: 'The net magnetic flux through any closed surface is zero.', marks: 0.5 },
      { text: '$\\sum_{\\text{all}} \\vec B\\cdot\\Delta\\vec S = 0$', marks: 0.5 },
      { text: 'In electrostatics the net flux of E through a closed surface is $q/\\varepsilon_0$, which is not zero when charge is enclosed.', marks: 0.5 },
      { text: 'The difference: isolated magnetic poles do not exist, so magnetic field lines are closed loops with no sources or sinks.', marks: 0.5 },
    ],
  }),
  long(16, 'materials', 'medium', {
    prompt: 'Distinguish between diamagnetic, paramagnetic and ferromagnetic substances by their behaviour in a non-uniform magnetic field and their effect on field lines. Give two examples of each. (3 marks)',
    hints: ['For each class: what it does near a strong pole, what happens to the lines, two examples.'],
    working: [{ title: 'Points', text: 'Six half-mark points: behaviour and lines, then examples, for each class.' }],
    explanation: 'A sketch of field lines expelled (dia) and drawn in (para) supports the answer.',
    model: [
      { text: 'Diamagnetic: pushed weakly from the stronger to the weaker field; field lines pushed out a little, so the field inside is slightly weaker.', marks: 0.5 },
      { text: 'Examples of diamagnetic substances: bismuth, copper (or water, lead).', marks: 0.5 },
      { text: 'Paramagnetic: pulled weakly from the weaker to the stronger field; field lines crowd in a little, so the field inside is slightly stronger.', marks: 0.5 },
      { text: 'Examples of paramagnetic substances: aluminium, sodium (or oxygen, calcium).', marks: 0.5 },
      { text: 'Ferromagnetic: pulled strongly towards the stronger field; field lines crowd strongly into it.', marks: 0.5 },
      { text: 'Examples of ferromagnetic substances: iron, nickel (or cobalt, alnico).', marks: 0.5 },
    ],
  }),
  long(17, 'temperature', 'medium', {
    prompt: 'Describe how temperature affects (a) a paramagnetic substance and (b) a ferromagnetic substance, explaining each in terms of atomic magnetic moments. (3 marks)',
    hints: ['The field lines the moments up; thermal motion scrambles them.'],
    working: [{ title: 'Points', text: 'Three points for the paramagnet, three for the ferromagnet.' }],
    explanation: 'Curie’s law puts part (a) in a formula (an entrance extra).',
    model: [
      { text: '(a) The magnetisation of a paramagnet falls as its temperature rises (and rises as it is cooled).', marks: 0.5 },
      { text: 'Reason: thermal motion turns the atomic moments out of line with the field, more strongly at higher temperature.', marks: 0.5 },
      { text: 'At low temperature in a strong field the magnetisation can reach saturation, with all the moments aligned.', marks: 0.5 },
      { text: '(b) Heating a ferromagnet breaks up its domain structure, gradually.', marks: 0.5 },
      { text: 'At a high enough temperature (the Curie temperature) it becomes paramagnetic.', marks: 0.5 },
      { text: 'Reason: thermal motion overcomes the interaction that keeps the moments of a domain lined up; the moments themselves remain.', marks: 0.5 },
    ],
  }),
  long(18, 'equivalent-solenoid', 'complex', {
    prompt: '(a) Draw the magnetic field lines of a bar magnet and of a current-carrying finite solenoid, and state how they are alike. (b) Write three properties of magnetic field lines. (c) Explain why cutting a bar magnet in two gives two magnets, not two separate poles. (5 marks)',
    hints: ['(a) Two diagrams and one likeness. (b) Three properties. (c) Ampère’s hypothesis and no monopoles.'],
    working: [{ title: 'Points', text: 'Diagrams 1 + ½, likeness ½; three properties at ½ each; the explanation 1½.' }],
    explanation: 'Qualitative only for CBSE: no field values are needed.',
    model: [
      { text: '(a) Bar magnet: closed field lines with arrows, from N to S outside and S to N inside, crowded near the poles.', marks: 1 },
      { text: 'Solenoid: the same pattern, the lines leaving one end and entering the other, nearly uniform inside.', marks: 0.5 },
      { text: 'Alike: the two patterns match, so a bar magnet behaves like an equivalent solenoid.', marks: 0.5 },
      { text: '(b) Field lines are continuous closed loops.', marks: 0.5 },
      { text: 'The tangent to a line at a point gives the direction of B there; where lines crowd, B is stronger.', marks: 0.5 },
      { text: 'Field lines never cross.', marks: 0.5 },
      { text: '(c) By Ampère’s hypothesis a magnet’s magnetism comes from circulating atomic currents all through it, like the turns of a solenoid; each piece keeps its lined-up loops, so each is a complete magnet with both poles.', marks: 1 },
      { text: 'Isolated magnetic poles (monopoles) do not exist.', marks: 0.5 },
    ],
  }),
  long(19, 'magnetisation', 'easy', {
    prompt: 'Define the magnetisation of a sample and give its SI unit. How does a magnetised core change the field inside a long solenoid? (2 marks)',
    hints: ['Moment per unit volume; then the extra field of the core.'],
    working: [{ title: 'Points', text: 'Definition, unit, B = B₀ + μ₀M.' }],
    explanation: 'Magnetisation is a vector, along the net moment.',
    model: [
      { text: 'Magnetisation M is the net magnetic moment per unit volume: $M = m_{\\text{net}}/V$.', marks: 0.5 },
      { text: 'Its SI unit is A m⁻¹.', marks: 0.5 },
      { text: 'Without the core the field is $B_0 = \\mu_0 nI$; the core adds $B_m = \\mu_0 M$, so $B = B_0 + \\mu_0 M$.', marks: 1 },
    ],
  }),
  long(20, 'ferromagnetism', 'medium', {
    prompt: 'Explain ferromagnetism in terms of domains. Distinguish between hard and soft ferromagnetic materials, with one example and one use of each. (3 marks)',
    hints: ['Domains; what a field does to them; hard keeps, soft loses.'],
    working: [{ title: 'Points', text: 'Domains 1, the effect of a field ½, hard and soft 1, uses ½.' }],
    explanation: 'A sketch of random and aligned domains earns credit.',
    model: [
      { text: 'In a ferromagnet the atomic moments line up spontaneously over small regions called domains; in an unmagnetised sample the domains point at random.', marks: 1 },
      { text: 'An applied field turns the domains towards it and grows those along it, giving a strong magnetisation.', marks: 0.5 },
      { text: 'A hard ferromagnet (alnico, lodestone) keeps its magnetisation when the field is removed; a soft one (soft iron) loses it.', marks: 1 },
      { text: 'Uses: hard for permanent magnets or compass needles; soft for electromagnet cores.', marks: 0.5 },
    ],
  }),
  long(21, 'dipole-in-field', 'easy', {
    prompt: 'A bar magnet is free to turn in a uniform magnetic field. State what the field does to it, and give its positions of stable and unstable equilibrium, saying where its potential energy is least and greatest. (2 marks)',
    hints: ['Force, torque, and the energy −m·B.'],
    working: [{ title: 'Points', text: 'No net force; torque turns m to B; stable along B with least energy; unstable against B with greatest energy.' }],
    explanation: 'Qualitative only for CBSE.',
    model: [
      { text: 'There is no net force in a uniform field, only a torque m × B.', marks: 0.5 },
      { text: 'The torque turns the magnet so that m points along B.', marks: 0.5 },
      { text: 'Stable equilibrium with m along B (θ = 0): the potential energy −mB is least.', marks: 0.5 },
      { text: 'Unstable equilibrium with m opposite to B (θ = 180°): the potential energy +mB is greatest.', marks: 0.5 },
    ],
  }),
  mcq(22, 'bar-magnet', 'foundation', {
    prompt: 'A student says: “If I keep breaking a magnet into smaller pieces, I will end up with a piece that is only a N pole.” Which reply is correct?',
    options: [
      { id: 'a', text: 'No: every piece, however small, has both a N pole and a S pole' },
      { id: 'b', text: 'Yes, once the piece is a single atom' },
      { id: 'c', text: 'Yes, if it is broken along its length instead of across it' },
      { id: 'd', text: 'No, because small pieces stop being magnets' },
    ],
    answer: 'a',
    hints: ['Has a magnetic monopole ever been found?'],
    working: [{ title: 'No monopoles', text: 'Even a single atom is a tiny current loop, a dipole with both poles.' }],
    explanation: 'Each piece is a smaller magnet with both poles.',
    errors: [
      { value: 'b', mistake: 'Expected a monopole at the atomic scale', why: 'An atom’s magnetism comes from current loops: it is a dipole.', misconceptionId: 'monopole-exists', key: true },
      { value: 'c', mistake: 'Thought the direction of the cut separates the poles', why: 'Cut either way, each piece has both poles.', misconceptionId: 'cut-isolates-pole' },
      { value: 'd', mistake: 'Thought small pieces lose their magnetism', why: 'Each piece stays magnetised.', misconceptionId: 'cut-demagnetises' },
    ],
  }),
  mcq(
    23,
    'dipole-field',
    'entrance',
    {
      prompt: 'At the same distance from the centre of a short bar magnet, how does the field on its axis compare with the field on its equator?',
      options: [
        { id: 'a', text: 'Twice as strong, and in the opposite direction' },
        { id: 'b', text: 'Half as strong, and in the same direction' },
        { id: 'c', text: 'Equally strong, and in the same direction' },
        { id: 'd', text: 'Twice as strong, and in the same direction' },
      ],
      answer: 'a',
      hints: ['B_axial = (μ₀/4π)·2m/r³ along m; B_equatorial = (μ₀/4π)·m/r³ against m.'],
      working: [{ title: 'Compare', text: 'The factor 2 is on the axis; the axial field points along m and the equatorial field against it.' }],
      explanation: 'The same as for an electric dipole, with m in place of p.',
      errors: [
        { value: 'b', mistake: 'Put the factor 2 on the equator', why: 'The axial field is the larger.', misconceptionId: 'equator-double', key: true },
        { value: 'c', mistake: 'Took them as equal', why: 'There is a factor 2 between them.', misconceptionId: 'axis-equator-equal' },
        { value: 'd', mistake: 'Took the equatorial field along m', why: 'On the equator the field points against m.', misconceptionId: 'equator-along-m' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    24,
    'intensity-susceptibility',
    'entrance',
    {
      prompt: 'A material has a magnetic susceptibility of −1. What is it?',
      options: [
        { id: 'a', text: 'A superconductor: a perfect diamagnet that expels the field completely' },
        { id: 'b', text: 'A strongly paramagnetic substance' },
        { id: 'c', text: 'A ferromagnet' },
        { id: 'd', text: 'Nothing real: a susceptibility cannot be negative' },
      ],
      answer: 'a',
      hints: ['μᵣ = 1 + χ. What is μᵣ here, and what does B = μ₀μᵣH become?'],
      working: [{ title: 'χ = −1', text: 'μᵣ = 1 + χ = 0, so B = μ₀μᵣH = 0 inside: the field is expelled completely. That is a superconductor.' }],
      explanation: 'Ordinary diamagnets have a small negative χ; a superconductor has the extreme value −1.',
      errors: [
        { value: 'b', mistake: 'Took a negative χ as paramagnetic', why: 'Paramagnets have a small positive χ.', misconceptionId: 'chi-sign-dia', key: true },
        { value: 'c', mistake: 'Took it as ferromagnetic', why: 'Ferromagnets have χ ≫ 1.', misconceptionId: 'chi-sign-dia' },
        { value: 'd', mistake: 'Thought χ is never negative', why: 'Every diamagnet has a negative χ.', misconceptionId: 'chi-sign-dia' },
      ],
    },
    ENTRANCE,
  ),
  order(
    25,
    'intensity-susceptibility',
    1,
    {
      prompt: 'Arrange these in order of increasing relative permeability μᵣ.',
      items: [
        { id: 'superconductor', text: 'A superconductor' },
        { id: 'bismuth', text: 'Bismuth' },
        { id: 'vacuum', text: 'Vacuum' },
        { id: 'aluminium', text: 'Aluminium' },
        { id: 'iron', text: 'Soft iron' },
      ],
      answer: ['superconductor', 'bismuth', 'vacuum', 'aluminium', 'iron'],
      hints: ['μᵣ = 1 + χ: χ = −1 for a superconductor, small negative for a diamagnet, small positive for a paramagnet, huge for a ferromagnet.'],
      working: [{ title: 'Order', text: 'μᵣ = 0 (superconductor) < just under 1 (bismuth) < 1 (vacuum) < just over 1 (aluminium) < more than 1000 (soft iron).' }],
      explanation: 'Diamagnets lie just below vacuum, paramagnets just above it.',
      errors: [{ value: 'bismuth', mistake: 'Put the diamagnet above vacuum', why: 'A diamagnet has χ < 0, so μᵣ < 1.', misconceptionId: 'chi-sign-dia' }],
    },
    ENTRANCE,
  ),
  ar(
    26,
    'intensity-susceptibility',
    {
      assertion: 'The relative permeability of a paramagnetic substance is slightly greater than 1.',
      reason: 'Its susceptibility is small and positive, and μᵣ = 1 + χ.',
      answer: 'A',
      hints: ['Put a small positive χ into μᵣ = 1 + χ.'],
      working: [{ title: 'Judge each', text: 'Both are true, and R gives A directly.' }],
      explanation: 'For a diamagnet the same relation gives μᵣ slightly less than 1.',
      errors: [{ value: 'B', mistake: 'Missed the link', why: 'μᵣ = 1 + χ with χ small and positive is exactly why μᵣ is just over 1.', misconceptionId: 'mur-is-chi' }],
    },
    ENTRANCE,
  ),
  // Phase B (plan W5): the entrance forms, drawn only by Entrance form, then a board case study drawn by Mixed practice.
  {
    ...common(27, 'intensity-susceptibility', 'medium', 'entrance', 4, JEE_MAIN),
    kind: 'integer',
    prompt: 'A long solenoid has 500 turns per metre and carries a current of 4.0 A. The iron core that fills it has a magnetisation of 1.6 × 10⁶ A/m. What is the relative permeability of the iron?',
    answer: 801,
    unit: '1',
    conventions: ['Treat the iron as a linear material, M = χH.', 'Give the answer as a whole number.'],
    hints: ['H in a solenoid is set by the free current alone: H = nI.', 'χ = M/H, and μᵣ = 1 + χ.'],
    working: [
      { title: 'Magnetic intensity', text: '$H = nI = 500\\,\\text{m}^{-1}\\times4.0\\,\\text{A} = 2000\\,\\text{A/m}$' },
      { title: 'Susceptibility', text: '$\\chi = \\dfrac{M}{H} = \\dfrac{1.6\\times10^{6}\\,\\text{A/m}}{2000\\,\\text{A/m}} = 800$' },
      { title: 'Relative permeability', text: '$\\mu_r = 1 + \\chi = 801$' },
    ],
    explanation: 'χ = M/H = 800, so μᵣ = 1 + χ = 801: the iron multiplies the solenoid’s field about 800 times.',
    errors: [{ value: 800, mistake: 'Gave the susceptibility as the relative permeability', why: 'μᵣ = 1 + χ: the 1 is the field the free current makes on its own.', misconceptionId: 'mur-is-chi' }],
  },
  {
    ...common(28, 'materials', 'medium', 'entrance', 4, NEET_JEE),
    kind: 'statements',
    prompt: 'Read the two statements about magnetic materials, then choose.',
    statements: [
      'A diamagnetic sample in a non-uniform magnetic field moves from the stronger part of the field towards the weaker part.',
      'Diamagnetism is present in every substance; in a paramagnet it is outweighed by the lining up of the atoms’ permanent magnetic moments.',
    ],
    answer: 'A',
    conventions: [],
    hints: ['Which way is a diamagnet magnetised compared with the field?', 'Does an applied field act on the orbiting electrons of every atom?'],
    working: [
      { title: 'Statement I', text: 'A diamagnet is magnetised weakly against the field, so it is pushed out of the strong region towards the weak one. True.' },
      { title: 'Statement II', text: 'The applied field changes the orbital motion of the electrons in every atom, giving every substance a weak moment against the field. In a paramagnet the permanent atomic moments line up with the field and give a larger effect, which wins. True.' },
    ],
    explanation: 'Both statements are true: diamagnetism is universal but weak, and it shows on its own only in substances with no permanent atomic moments.',
    errors: [
      { value: 'C', mistake: 'Thought some substances have no diamagnetism', why: 'Every atom’s electrons respond to the field; in paramagnets and ferromagnets the effect is simply hidden by a larger one.', misconceptionId: 'dia-rare' },
      { value: 'D', mistake: 'Thought a diamagnet is weakly attracted', why: 'A diamagnet is magnetised against the field, so it moves towards the weaker field: Statement I is true.', misconceptionId: 'dia-attracted' },
      { value: 'B', mistake: 'Thought a diamagnet is attracted, and that diamagnetism is rare', why: 'A diamagnet moves towards the weaker field (I true), and every substance has some diamagnetism (II true).', misconceptionId: 'dia-attracted' },
    ],
  },
  {
    ...common(29, 'materials', 'medium', 'entrance', 4, NEET_JEE),
    kind: 'match',
    prompt: 'Match each sample in List I with how it behaves in a magnetic field, in List II.',
    listI: [
      { id: 'A', text: 'Bismuth' },
      { id: 'B', text: 'Aluminium' },
      { id: 'C', text: 'Nickel' },
      { id: 'D', text: 'A superconductor, cooled below its critical temperature' },
    ],
    listII: [
      { id: '1', text: 'Strongly attracted: ferromagnetic' },
      { id: '2', text: 'Pushes the field out of itself completely: a perfect diamagnet' },
      { id: '3', text: 'Weakly attracted: paramagnetic' },
      { id: '4', text: 'Weakly repelled: diamagnetic' },
    ],
    options: [
      { id: 'a', pairs: { A: '3', B: '4', C: '1', D: '2' } },
      { id: 'b', pairs: { A: '4', B: '1', C: '3', D: '2' } },
      { id: 'c', pairs: { A: '4', B: '3', C: '1', D: '2' } },
      { id: 'd', pairs: { A: '2', B: '3', C: '1', D: '4' } },
    ],
    answer: 'c',
    conventions: [],
    hints: ['Iron, cobalt and nickel are the ferromagnets.', 'A superconductor lets no field lines in at all.'],
    working: [
      { title: 'Classes', text: 'Bismuth is diamagnetic (A–4); aluminium is paramagnetic (B–3); nickel is ferromagnetic (C–1).' },
      { title: 'Superconductor', text: 'Below its critical temperature a superconductor expels the field completely, the extreme case of diamagnetism (D–2).' },
    ],
    explanation: 'A–4, B–3, C–1, D–2.',
    errors: [
      { value: 'a', mistake: 'Swapped bismuth and aluminium', why: 'Bismuth is the classic diamagnet; aluminium is paramagnetic.', misconceptionId: 'example-mixup' },
      { value: 'b', mistake: 'Took aluminium for a ferromagnet', why: 'Being a metal does not make a substance ferromagnetic: aluminium is only weakly attracted. Nickel is the ferromagnet.', misconceptionId: 'metal-is-ferro' },
      { value: 'd', mistake: 'Let the superconductor take some field in, like bismuth', why: 'A superconductor expels the field entirely; bismuth only weakly opposes it.', misconceptionId: 'superconductor-lets-in' },
    ],
  },
  {
    ...common(30, 'dipole-in-field', 'complex', 'entrance', 4, JEE_ADV),
    kind: 'multi',
    prompt: 'A flat square coil of 100 turns, each 10 cm by 10 cm, carries a current of 2.0 A and is free to turn in a uniform magnetic field of 0.30 T. Which statements are correct?',
    options: [
      { id: 'a', text: 'Its magnetic moment is 2.0 A m², and the largest torque on it is 0.60 N m, with m at right angles to B.' },
      { id: 'b', text: 'Turning it slowly from m along B to m opposite to B takes 1.2 J of work.' },
      { id: 'c', text: 'Its potential energy is least with m at right angles to B, that is, with the plane of the coil along B.' },
      { id: 'd', text: 'The field pulls the coil along B with a net force.' },
    ],
    answer: ['a', 'b'],
    conventions: ['m = NIA points along the normal to the coil by the right-hand rule.', 'θ is the angle between m and B, and U = −mB cos θ.'],
    hints: ['m = NIA, then τ = mB sin θ.', 'The work done turning it slowly is U_final − U_initial.'],
    working: [
      { title: 'Moment', text: '$m = NIA = 100\\times2.0\\,\\text{A}\\times(0.10\\,\\text{m})^2 = 2.0\\,\\text{A m}^2$' },
      { title: 'Torque', text: '$\\tau_{\\max} = mB = 2.0\\,\\text{A m}^2\\times0.30\\,\\text{T} = 0.60\\,\\text{N m}$, at θ = 90°: (a) is correct.' },
      { title: 'Work', text: '$W = U(180^\\circ) - U(0^\\circ) = mB - (-mB) = 2mB = 1.2\\,\\text{J}$: (b) is correct.' },
      { title: 'Energy and force', text: 'U = −mB cos θ is least, −0.60 J, at θ = 0°, with the plane of the coil across B; at 90° it is zero: (c) is wrong. In a uniform field the forces on opposite sides of the coil cancel, leaving a couple but no net force: (d) is wrong.' },
    ],
    explanation: '(a) and (b): the coil is a magnetic dipole of moment NIA = 2.0 A m²; the torque peaks at mB across the field, and turning it end over end raises its energy by 2mB.',
    errors: [
      { value: 'c', mistake: 'Put the least energy at 90°', why: 'U = −mB cos θ is zero at 90° but −mB at 0°, which is lower.', misconceptionId: 'energy-at-ninety' },
      { value: 'd', mistake: 'Gave the coil a net force in a uniform field', why: 'The forces on opposite sides of the coil are equal and opposite: a couple, no net force.', misconceptionId: 'uniform-field-force' },
      { value: 'b', mistake: 'Took the final energy, 0.60 J, as the work', why: 'The work is the change in energy, mB − (−mB) = 1.2 J.', misconceptionId: 'work-is-energy' },
      { value: 'a', mistake: 'Put the largest torque with m along B', why: 'τ = mB sin θ is zero along B and largest, mB, at right angles.', misconceptionId: 'torque-max-aligned' },
    ],
  },
  mcq(31, 'ferromagnetism', 'board', {
    case: SCRAP_CRANE,
    prompt: 'Why is the core of this electromagnet made of soft iron rather than hard steel?',
    options: [
      { id: 'a', text: 'Soft iron loses almost all its magnetism when the current stops, so the scrap is let go' },
      { id: 'b', text: 'Soft iron keeps its magnetism after the current stops, so the load cannot fall by accident' },
      { id: 'c', text: 'A copper core would be better still, but it costs more' },
      { id: 'd', text: 'Soft iron has no domains, so it can never become a permanent magnet' },
    ],
    answer: 'a',
    hints: ['What must happen to the scrap when the current is switched off?'],
    working: [{ title: 'Soft and hard', text: 'Soft iron is strongly magnetised while the current flows and loses nearly all of it when the current stops, so the crane can drop its load. Hard steel would stay magnetised and keep holding the scrap.' }],
    explanation: 'An electromagnet must switch off: soft iron does, hard steel keeps its magnetism and suits permanent magnets.',
    errors: [
      { value: 'b', mistake: 'Swapped soft and hard ferromagnets', why: 'It is hard steel that stays magnetised; soft iron lets go when the current stops.', misconceptionId: 'soft-hard-mixup', key: true },
      { value: 'c', mistake: 'Thought copper would make a good core', why: 'Copper is not ferromagnetic, so it would add almost nothing to the coil’s field.', misconceptionId: 'copper-core' },
      { value: 'd', mistake: 'Thought soft iron has no domains', why: 'Soft iron has domains; the field turns them into line, and they fall out of line easily when it is removed.', misconceptionId: 'no-domains' },
    ],
  }, BOARD),
  mcq(32, 'magnetisation', 'board', {
    case: SCRAP_CRANE,
    prompt: 'What is the magnetisation of the core while the current is on?',
    options: [
      { id: 'a', text: '1.5 × 10⁶ A m⁻¹' },
      { id: 'b', text: '1.5 A m⁻¹' },
      { id: 'c', text: '6.0 A m⁻¹' },
      { id: 'd', text: '3.0 × 10³ A m²' },
    ],
    answer: 'a',
    hints: ['M is the net magnetic moment per unit volume.', '1 cm³ = 10⁻⁶ m³.'],
    working: [{ title: 'Moment per volume', text: '$M = \\dfrac{m_{\\text{net}}}{V} = \\dfrac{3.0\\times10^{3}\\,\\text{A m}^2}{2.0\\times10^{-3}\\,\\text{m}^3} = 1.5\\times10^{6}\\,\\text{A m}^{-1}$' }],
    explanation: 'Dividing the moment by the volume in m³ gives 1.5 × 10⁶ A m⁻¹.',
    errors: [
      { value: 'b', mistake: 'Used the volume in cm³ as if it were in m³', why: '2000 cm³ is 2.0 × 10⁻³ m³.', misconceptionId: 'volume-cm3', key: true },
      { value: 'c', mistake: 'Multiplied by the volume', why: 'Magnetisation is moment divided by volume.', misconceptionId: 'm-times-v' },
      { value: 'd', mistake: 'Gave the total moment as the magnetisation', why: 'The total moment, in A m², must be divided by the volume to give M in A m⁻¹.', misconceptionId: 'm-not-per-volume' },
    ],
  }, BOARD),
  mcq(33, 'gauss-magnetism', 'board', {
    case: SCRAP_CRANE,
    prompt: 'With the current on, a closed surface is imagined round the lower end of the core, the end that is its N pole. What is the net magnetic flux out of this surface?',
    options: [
      { id: 'a', text: 'Zero, since every field line that leaves the surface also enters it' },
      { id: 'b', text: 'Outward, since field lines leave the N pole' },
      { id: 'c', text: 'Equal to the strength of the N pole the surface encloses, as for charge in Gauss’s law of electrostatics' },
      { id: 'd', text: 'Zero, because the magnetic field inside the surface is zero' },
    ],
    answer: 'a',
    hints: ['Magnetic field lines form closed loops.'],
    working: [{ title: 'Closed loops', text: 'Inside the core the lines run down from the S end above to the N face at the bottom, entering the surface through the core and then leaving through the N face; each one that leaves the surface comes back in through it, so the net flux is zero.' }],
    explanation: 'Gauss’s law for magnetism: the net flux through any closed surface is zero, because there are no isolated poles.',
    errors: [
      { value: 'b', mistake: 'Counted only the lines leaving the N pole', why: 'Inside the core the same lines come down into the surface from the S end above, so they enter as well as leave.', misconceptionId: 'flux-out-of-n', key: true },
      { value: 'c', mistake: 'Treated the N pole like an electric charge', why: 'There are no magnetic charges: the net magnetic flux through a closed surface is always zero.', misconceptionId: 'gauss-like-electric' },
      { value: 'd', mistake: 'Gave the right flux for a wrong reason', why: 'The field inside the core is large; the flux is zero because the lines that leave come back in.', misconceptionId: 'field-zero-inside' },
    ],
  }, BOARD),
];
