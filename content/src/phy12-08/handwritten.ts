import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-8 (plan 2A Task 4): qualitative MCQs and assertion–reason items, orderings (the
 * spectrum, the displacement-current argument), and board answers with marks per point. Original wording (ADR 0005).
 * The chapter has no 5-mark item: CBSE asks its content in 1- to 3-mark questions.
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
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

type Static = 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions';

const ar = (k: number, conceptId: string, q: Omit<ArQuestion, Static | 'prompt'>): ArQuestion => ({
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, Static>, exams: ExamTag[] = CBSE): McqQuestion => {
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

const order = (k: number, conceptId: string, marks: number, q: Omit<OrderQuestion, Static>): OrderQuestion => ({
  ...common(k, conceptId, 'medium', 'board', marks, BOARD),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, Static>): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.'],
  ...q,
});

/** Phase B W6: the case study shared by hw:phy12-08:29 to :31. */
const RADAR = {
  id: 'cs-weather-radar',
  title: 'An airport weather radar',
  text: 'A weather radar at an airport sends out short pulses of electromagnetic waves of frequency 10 GHz. A pulse reflected from a rain cloud comes back to the radar 200 µs after it was sent out. Take the speed of the waves in air as 3 × 10⁸ m/s.',
};

export const handwritten: Question[] = [
  ar(1, 'displacement-current', {
    assertion: 'While a capacitor is being charged, there is a magnetic field in the space between its plates.',
    reason: 'The changing electric field between the plates is a displacement current, which produces a magnetic field just as a conduction current does.',
    answer: 'A',
    hints: ['Is there a source of B between the plates, even though no charge crosses the gap?'],
    working: [{ title: 'Judge each', text: 'A is true: a field can be measured there. R is true and explains it: $i_d = \\varepsilon_0\\,d\\Phi_E/dt$ is a source of B.' }],
    explanation: 'This is the heart of Maxwell’s correction to Ampère’s law.',
    errors: [
      { value: 'C', mistake: 'Thought the reason is false', why: 'A changing electric field does act as a current for the magnetic field.', misconceptionId: 'no-b-between-plates' },
      { value: 'D', mistake: 'Thought there is no field between the plates', why: 'The field between the plates matches the field just outside them.', misconceptionId: 'no-b-between-plates' },
    ],
  }),
  mcq(2, 'em-sources', 'foundation', {
    prompt: 'Which of these charges gives out electromagnetic waves?',
    options: [
      { id: 'a', text: 'An electron going round a circle at a constant speed' },
      { id: 'b', text: 'An electron moving in a straight line at a constant speed' },
      { id: 'c', text: 'A proton held at rest' },
      { id: 'd', text: 'The electrons of a steady current in a straight wire' },
    ],
    answer: 'a',
    hints: ['Only an accelerated charge radiates.', 'Is a charge whose direction keeps changing accelerating?'],
    working: [{ title: 'Accelerated?', text: 'In uniform circular motion the velocity keeps changing direction, so the charge accelerates towards the centre and radiates.' }],
    explanation: 'Charges at rest or in uniform motion make fields that do not change with time, so they do not radiate.',
    errors: [
      { value: 'b', mistake: 'Chose uniform motion', why: 'A charge at constant velocity is not accelerating, so it does not radiate.', misconceptionId: 'uniform-motion-radiates', key: true },
      { value: 'c', mistake: 'Chose a charge at rest', why: 'A charge at rest has only a steady electric field.', misconceptionId: 'uniform-motion-radiates' },
      { value: 'd', mistake: 'Chose a steady current', why: 'A steady current makes a steady magnetic field, which does not radiate.', misconceptionId: 'uniform-motion-radiates' },
    ],
  }),
  ar(3, 'em-sources', {
    assertion: 'A charge moving with a uniform velocity does not radiate electromagnetic waves.',
    reason: 'Only an accelerated charge produces electric and magnetic fields that change with time in the way needed for a wave.',
    answer: 'A',
    hints: ['What kind of motion is needed for radiation?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R is the reason: without acceleration the fields do not vary in time to make a wave.' }],
    explanation: 'Uniform motion gives steady fields; acceleration gives radiation.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The need for acceleration is exactly why a uniformly moving charge does not radiate.', misconceptionId: 'uniform-motion-radiates' }],
  }),
  ar(4, 'em-wave-nature', {
    assertion: 'Light from the sun reaches the earth across the near-vacuum of space.',
    reason: 'Electromagnetic waves are transverse.',
    answer: 'B',
    hints: ['Both statements are true. Does being transverse explain why no medium is needed?'],
    working: [{ title: 'Judge each', text: 'Both are true, but waves on a string are transverse and still need the string. Light needs no medium because its changing fields sustain each other.' }],
    explanation: 'No-medium travel and transverse nature are two separate features of electromagnetic waves.',
    errors: [{ value: 'A', mistake: 'Took transverse nature as the reason', why: 'Transverse waves on a string or water need a medium; the reason is that the fields regenerate each other.', misconceptionId: 'needs-medium' }],
  }),
  mcq(5, 'em-wave-speed', 'foundation', {
    prompt: 'A distant star flares, sending out a burst of gamma rays and a pulse of radio waves at the same instant. Travelling through empty space, which arrives at the earth first?',
    options: [
      { id: 'a', text: 'They arrive together' },
      { id: 'b', text: 'The gamma rays, because their frequency is higher' },
      { id: 'c', text: 'The radio waves, because their wavelength is longer' },
      { id: 'd', text: 'It depends on how strong each one is' },
    ],
    answer: 'a',
    hints: ['What is the same for every electromagnetic wave in vacuum?'],
    working: [{ title: 'Speed', text: 'All electromagnetic waves travel through vacuum at the same speed c, whatever their frequency or wavelength.' }],
    explanation: 'The bands differ only in wavelength and frequency, not in speed.',
    errors: [
      { value: 'b', mistake: 'Thought higher frequency means faster', why: 'In vacuum the speed is c for every frequency; ν and λ change together so that νλ = c.', misconceptionId: 'speed-depends-on-lambda', key: true },
      { value: 'c', mistake: 'Thought longer waves are faster', why: 'The speed in vacuum is the same for every wavelength.', misconceptionId: 'speed-depends-on-lambda' },
      { value: 'd', mistake: 'Linked speed to strength', why: 'The amplitude does not change the speed in vacuum.', misconceptionId: 'speed-depends-on-lambda' },
    ],
  }),
  ar(6, 'spectrum-uses', {
    assertion: 'You cannot get a suntan by sitting in sunlight behind a closed glass window.',
    reason: 'Ordinary glass absorbs ultraviolet radiation.',
    answer: 'A',
    hints: ['Which part of sunlight causes tanning?'],
    working: [{ title: 'Judge each', text: 'Tanning is caused by ultraviolet. Glass absorbs it, so both are true and R explains A.' }],
    explanation: 'For the same reason welders protect their eyes with glass goggles.',
    errors: [{ value: 'C', mistake: 'Thought UV passes through glass', why: 'Ordinary glass absorbs most ultraviolet.', misconceptionId: 'uv-through-glass' }],
  }),
  ar(7, 'spectrum-uses', {
    assertion: 'Infrared radiation is commonly known as heat radiation.',
    reason: 'Infrared waves travel faster than visible light in vacuum.',
    answer: 'C',
    hints: ['Do any electromagnetic waves travel faster than others in vacuum?'],
    working: [{ title: 'Judge each', text: 'A is true: water and many other molecules absorb infrared and warm up. R is false: all bands travel at c in vacuum.' }],
    explanation: 'Infrared heats because molecules absorb it and vibrate more, not because of its speed.',
    errors: [{ value: 'A', mistake: 'Accepted the false reason', why: 'Every electromagnetic wave has the same speed in vacuum.', misconceptionId: 'ir-heats-by-speed' }],
  }),
  mcq(8, 'em-spectrum', 'foundation', {
    prompt: 'Which of these has a lower frequency than visible light?',
    options: [
      { id: 'a', text: 'Infrared waves' },
      { id: 'b', text: 'Ultraviolet rays' },
      { id: 'c', text: 'X-rays' },
      { id: 'd', text: 'Gamma rays' },
    ],
    answer: 'a',
    hints: ['Lower frequency means longer wavelength.'],
    working: [{ title: 'Order', text: 'Infrared lies just beyond red, at longer wavelengths, so its frequency is lower than that of visible light.' }],
    explanation: 'Ultraviolet, X-rays and gamma rays lie on the short-wavelength, high-frequency side.',
    errors: [
      { value: 'b', mistake: 'Chose ultraviolet', why: 'Ultraviolet has a shorter wavelength than visible light, so a higher frequency.', misconceptionId: 'order-by-frequency', key: true },
      { value: 'c', mistake: 'Chose X-rays', why: 'X-rays have far shorter wavelengths, so far higher frequencies.', misconceptionId: 'order-by-frequency' },
      { value: 'd', mistake: 'Chose gamma rays', why: 'Gamma rays have the highest frequencies of all.', misconceptionId: 'order-by-frequency' },
    ],
  }),
  ar(9, 'displacement-current', {
    assertion: 'There is no displacement current in a copper wire carrying a steady current.',
    reason: 'The electric field inside the wire does not change with time.',
    answer: 'A',
    hints: ['The displacement current depends on the rate of change of electric flux.'],
    working: [{ title: 'Judge each', text: 'Both are true: with a steady current the field in the wire is steady, so $d\\Phi_E/dt = 0$ and $i_d = 0$. R explains A.' }],
    explanation: 'Only a changing electric field gives a displacement current.',
    errors: [{ value: 'C', mistake: 'Thought any field gives a displacement current', why: 'A steady field has zero rate of change of flux.', misconceptionId: 'id-steady-field' }],
  }),
  mcq(10, 'spectrum-uses', 'practice', {
    prompt: 'Why does a microwave oven warm food that contains water?',
    options: [
      { id: 'a', text: 'Its frequency is chosen to match a frequency that water molecules absorb strongly' },
      { id: 'b', text: 'It sends infrared rays into the food' },
      { id: 'c', text: 'Microwaves travel faster than other waves and so carry more energy' },
      { id: 'd', text: 'Microwaves knock electrons out of the water molecules' },
    ],
    answer: 'a',
    hints: ['What happens to the water molecules?'],
    working: [{ title: 'Absorption', text: 'The microwaves’ energy goes into the motion of the water molecules, which raises the temperature of the food.' }],
    explanation: 'Food without water warms much less in a microwave oven.',
    errors: [
      { value: 'b', mistake: 'Thought the oven uses infrared', why: 'A magnetron in the oven makes microwaves.', misconceptionId: 'micro-ir-heating', key: true },
      { value: 'c', mistake: 'Linked heating to speed', why: 'All electromagnetic waves travel at c in vacuum.', misconceptionId: 'ir-heats-by-speed' },
      { value: 'd', mistake: 'Thought microwaves ionise water', why: 'Microwaves have far too little energy to free electrons; they set the molecules moving.', misconceptionId: 'band-use-mixed' },
    ],
  }),
  ar(11, 'em-spectrum', {
    assertion: 'Each band of the electromagnetic spectrum has sharp, exactly fixed boundaries.',
    reason: 'Each band travels at its own particular speed in vacuum.',
    answer: 'D',
    hints: ['Do X-rays and gamma rays ever share wavelengths? Do bands differ in speed?'],
    working: [{ title: 'Judge each', text: 'A is false: the bands overlap and are named by how the waves are made or detected. R is false: all travel at c in vacuum.' }],
    explanation: 'The boundaries are rough; the speed in vacuum is one and the same.',
    errors: [
      { value: 'C', mistake: 'Thought the boundaries are sharp', why: 'The ranges overlap, for example X-rays and gamma rays.', misconceptionId: 'sharp-boundaries' },
      { value: 'A', mistake: 'Accepted both', why: 'Neither statement is true.', misconceptionId: 'sharp-boundaries' },
    ],
  }),
  mcq(12, 'displacement-current', 'practice', {
    prompt: 'A capacitor is being charged by a current i in its connecting wires. What is the displacement current between its plates?',
    options: [
      { id: 'a', text: 'Equal to i' },
      { id: 'b', text: 'Zero, because no charge crosses the gap' },
      { id: 'c', text: 'Less than i, because the gap is an insulator' },
      { id: 'd', text: 'Greater than i, because the field is strongest between the plates' },
    ],
    answer: 'a',
    hints: ['ε₀ dΦ_E/dt = dQ/dt, and dQ/dt is the current in the wires.'],
    working: [{ title: 'Equal currents', text: '$\\Phi_E = Q/\\varepsilon_0$, so $i_d = \\varepsilon_0\\,d\\Phi_E/dt = dQ/dt = i$.' }],
    explanation: 'The total current, conduction plus displacement, is the same through every surface on a loop.',
    errors: [
      { value: 'b', mistake: 'Thought only moving charge is current', why: 'The displacement current is a changing electric field, not moving charge.', misconceptionId: 'id-is-charge-flow', key: true },
      { value: 'c', mistake: 'Thought the gap reduces it', why: 'i_d = dQ/dt exactly, the same as the current in the leads.', misconceptionId: 'id-differs-ic' },
      { value: 'd', mistake: 'Thought the gap increases it', why: 'i_d = dQ/dt exactly, no more and no less.', misconceptionId: 'id-differs-ic' },
    ],
  }),
  mcq(13, 'field-amplitudes', 'practice', {
    prompt: 'In a plane electromagnetic wave in vacuum, what is the ratio of the amplitude of the electric field to that of the magnetic field, E₀/B₀?',
    options: [
      { id: 'a', text: 'c' },
      { id: 'b', text: '1/c' },
      { id: 'c', text: 'c²' },
      { id: 'd', text: '1' },
    ],
    answer: 'a',
    hints: ['Recall E₀ = cB₀.'],
    working: [{ title: 'Relation', text: '$E_0 = cB_0$, so $E_0/B_0 = c$ (in SI units, V m⁻¹ per tesla).' }],
    explanation: 'The ratio is the speed of the wave.',
    errors: [
      { value: 'b', mistake: 'Turned the ratio over', why: 'B₀ = E₀/c, so E₀/B₀ = c, not 1/c.', misconceptionId: 'ratio-inverted', key: true },
      { value: 'c', mistake: 'Squared c', why: 'The amplitudes are linked by c itself; c² links the energy terms.', misconceptionId: 'multiplied-by-c' },
      { value: 'd', mistake: 'Took the fields as equal', why: 'In SI units E₀ is c times B₀.', misconceptionId: 'b-weaker-wave' },
    ],
  }),
  order(14, 'em-spectrum', 2, {
    prompt: 'Put these electromagnetic waves in order of increasing wavelength.',
    items: [
      { id: 'gamma', text: 'Gamma rays' },
      { id: 'xray', text: 'X-rays' },
      { id: 'uv', text: 'Ultraviolet rays' },
      { id: 'visible', text: 'Visible light' },
      { id: 'ir', text: 'Infrared waves' },
      { id: 'micro', text: 'Microwaves' },
      { id: 'radio', text: 'Radio waves' },
    ],
    answer: ['gamma', 'xray', 'uv', 'visible', 'ir', 'micro', 'radio'],
    hints: ['Start with the waves that come from nuclei; end with those from aerials.'],
    working: [{ title: 'Order', text: 'Gamma, X-rays, ultraviolet, visible, infrared, microwaves, radio: wavelengths from below 10⁻¹² m to above 0.1 m.' }],
    explanation: 'In order of increasing frequency the list runs the other way.',
    errors: [
      { value: 'radio', mistake: 'Put the list in order of frequency', why: 'Radio waves have the longest wavelength, so they come last here.', misconceptionId: 'order-by-frequency' },
      { value: 'uv', mistake: 'Swapped ultraviolet and X-rays', why: 'X-rays are shorter than ultraviolet.', misconceptionId: 'pair-swapped' },
      { value: 'micro', mistake: 'Swapped infrared and microwaves', why: 'Infrared is shorter than microwaves.', misconceptionId: 'pair-swapped' },
    ],
  }),
  order(15, 'displacement-current', 3, {
    prompt: 'Put the steps of the argument for displacement current, using a charging capacitor, in order.',
    items: [
      { id: 'flat', text: 'Round a loop about the lead, a flat surface cut by the lead gives B(2πr) = μ₀i.' },
      { id: 'pouch', text: 'A pouch-shaped surface on the same loop, passing between the plates, is crossed by no conduction current, giving B = 0: a contradiction.' },
      { id: 'flux', text: 'The electric field between the plates crosses the pouch, with flux Φ_E = Q/ε₀.' },
      { id: 'rate', text: 'As the plates charge, ε₀ dΦ_E/dt = dQ/dt = i: this is the displacement current.' },
      { id: 'law', text: 'Adding it to the conduction current gives ∮B·dl = μ₀(i_c + ε₀ dΦ_E/dt), the same for every surface.' },
    ],
    answer: ['flat', 'pouch', 'flux', 'rate', 'law'],
    hints: ['Start with the old law and the surface where it works.', 'The flux comes before its rate of change.'],
    working: [{ title: 'Order', text: 'The old law on a flat surface, the contradiction on the pouch, the flux between the plates, its rate of change, then the corrected law.' }],
    explanation: 'Each step earns ½ mark in the board scheme, with a labelled figure of the two surfaces.',
    errors: [
      { value: 'law', mistake: 'Stated the corrected law first', why: 'The law comes from finding the missing term, so it is last.', misconceptionId: 'ampere-any-surface' },
      { value: 'rate', mistake: 'Took the rate before the flux', why: 'The flux Φ_E = Q/ε₀ must be found before its rate of change.', misconceptionId: 'flux-not-rate' },
    ],
  }),
  long(16, 'displacement-current', 'medium', {
    prompt: 'What is meant by displacement current? Why did Maxwell need to introduce it? (2 marks)',
    hints: ['Give the formula and say what changes.', 'Think of a charging capacitor and two surfaces on one loop.'],
    working: [{ title: 'Points', text: 'Definition, its nature, the inconsistency, the fix.' }],
    explanation: 'Name the capacitor case; a tiny sketch of the two surfaces helps.',
    model: [
      { text: 'Displacement current: $i_d = \\varepsilon_0\\dfrac{d\\Phi_E}{dt}$, ε₀ times the rate of change of electric flux.', marks: 0.5 },
      { text: 'It arises from a changing electric field, not from a flow of charge.', marks: 0.5 },
      { text: 'For a charging capacitor, Ampère’s law gave different values of $\\oint \\mathbf{B}\\cdot d\\mathbf{l}$ for two surfaces on the same loop (one cut by the lead, one passing between the plates).', marks: 0.5 },
      { text: 'Adding $i_d$ to the conduction current makes the total the same through every surface, removing the inconsistency.', marks: 0.5 },
    ],
  }),
  long(17, 'em-wave-nature', 'medium', {
    prompt: 'Draw a sketch of a plane electromagnetic wave travelling along the z-axis, showing its electric and magnetic fields. Write how the directions of the fields and of travel are related. (2 marks)',
    hints: ['Two sine curves on perpendicular axes, in phase.'],
    working: [{ title: 'Points', text: 'Sketch with E and B, the direction of travel, perpendicularity, phase.' }],
    explanation: 'Label both axes of oscillation and the direction of travel; an unlabelled sketch earns nothing.',
    model: [
      { text: 'Sketch: E as a sine curve along x and B as a sine curve along y, both plotted against z.', marks: 0.5 },
      { text: 'The direction of travel (+z) is marked.', marks: 0.5 },
      { text: 'E, B and the direction of travel are mutually perpendicular; travel is along E × B (transverse wave).', marks: 0.5 },
      { text: 'E and B are in phase: both reach their maxima and zeros together.', marks: 0.5 },
    ],
  }),
  long(18, 'spectrum-uses', 'medium', {
    prompt: 'Name the electromagnetic waves used (a) in the lamps of water purifiers to kill germs, (b) in the remote control of a television, (c) in the radar systems of aircraft. Write one way in which each is produced. (3 marks)',
    hints: ['One band each: think sterilising, LEDs and radar.'],
    working: [{ title: 'Points', text: 'Three bands, three sources.' }],
    explanation: 'Each part earns ½ for the band and ½ for a correct source.',
    model: [
      { text: '(a) Ultraviolet rays.', marks: 0.5 },
      { text: '(a) Produced by special lamps or very hot bodies such as the sun (also accepted: inner electrons of atoms dropping to a lower energy level).', marks: 0.5 },
      { text: '(b) Infrared waves.', marks: 0.5 },
      { text: '(b) Produced by hot bodies and vibrating molecules; in a remote, by a light-emitting diode.', marks: 0.5 },
      { text: '(c) Microwaves.', marks: 0.5 },
      { text: '(c) Produced by special vacuum tubes such as the klystron or magnetron (or by Gunn diodes).', marks: 0.5 },
    ],
  }),
  long(19, 'displacement-current', 'complex', {
    prompt: 'Using the example of a capacitor being charged, explain how Maxwell modified Ampère’s circuital law. Write the modified law. (3 marks)',
    hints: ['Start with the law and two surfaces on one loop.', 'Find the electric flux between the plates and its rate of change.'],
    working: [{ title: 'Points', text: 'Figure, contradiction, flux, rate, displacement current, the Ampère–Maxwell law.' }],
    explanation: 'Draw the capacitor with the loop, a flat surface and a pouch-shaped surface through the gap.',
    model: [
      { text: 'Labelled figure: a loop round the lead, a flat surface cut by the lead, and a pouch-shaped surface through the gap.', marks: 0.5 },
      { text: 'Flat surface: $B(2\\pi r) = \\mu_0 i$; pouch: no conduction current, so the old law gives zero. Contradiction.', marks: 0.5 },
      { text: 'Between the plates $E = \\dfrac{Q}{\\varepsilon_0A}$, so the flux through the pouch is $\\Phi_E = \\dfrac{Q}{\\varepsilon_0}$.', marks: 0.5 },
      { text: '$\\varepsilon_0\\dfrac{d\\Phi_E}{dt} = \\dfrac{dQ}{dt} = i$: the displacement current $i_d$.', marks: 0.5 },
      { text: 'Ampère–Maxwell law: $\\oint \\mathbf{B}\\cdot d\\mathbf{l} = \\mu_0\\left(i_c + \\varepsilon_0\\dfrac{d\\Phi_E}{dt}\\right)$.', marks: 0.5 },
      { text: 'The total current is now the same through every surface on the loop, so B is the same whichever surface is used.', marks: 0.5 },
    ],
  }),
  long(20, 'em-sources', 'medium', {
    prompt: 'How does an oscillating charge give rise to an electromagnetic wave? What is the frequency of the wave? Why was the first laboratory test of the theory made with radio waves rather than visible light? (3 marks)',
    hints: ['Changing E makes changing B, and the other way round.', 'Compare the frequency of visible light with what circuits can reach.'],
    working: [{ title: 'Points', text: 'Acceleration, regenerating fields, energy, frequency, the comparison of frequencies, the conclusion.' }],
    explanation: 'Give the order of the frequencies: about 10¹⁴ Hz for light against about 10¹¹ Hz for circuits.',
    model: [
      { text: 'An oscillating charge is accelerated, and accelerated charges radiate.', marks: 0.5 },
      { text: 'The changing electric field it sets up creates a changing magnetic field, which in turn creates a changing electric field: the two keep regenerating each other and spread outwards as a wave.', marks: 0.5 },
      { text: 'The energy of the wave comes from the source.', marks: 0.5 },
      { text: 'The wave has the same frequency as the charge’s to-and-fro motion.', marks: 0.5 },
      { text: 'Visible light has frequencies of about $10^{14}\\,\\text{Hz}$, but electronic circuits reach only about $10^{11}\\,\\text{Hz}$.', marks: 0.5 },
      { text: 'So charges could not be made to oscillate at light frequencies, and the test used radio waves of wavelength a few metres.', marks: 0.5 },
    ],
  }),
  long(21, 'em-wave-speed', 'medium', {
    prompt: 'Write an expression for the speed of electromagnetic waves in vacuum in terms of μ₀ and ε₀, and for their speed in a medium. Is the speed in a material greater or less than in vacuum? What quantity is the same for radio waves, visible light and X-rays travelling in vacuum? (2 marks)',
    hints: ['c = 1/√(μ₀ε₀).', 'In a medium, μ and ε replace μ₀ and ε₀.'],
    working: [{ title: 'Points', text: 'Two expressions, the comparison, the common quantity.' }],
    explanation: 'Speed in vacuum is the common quantity; wavelength and frequency differ.',
    model: [
      { text: 'In vacuum: $c = \\dfrac{1}{\\sqrt{\\mu_0\\varepsilon_0}}$.', marks: 0.5 },
      { text: 'In a medium: $v = \\dfrac{1}{\\sqrt{\\mu\\varepsilon}}$.', marks: 0.5 },
      { text: 'Since με is larger than μ₀ε₀ in a material, the waves travel more slowly there than in vacuum.', marks: 0.5 },
      { text: 'All three have the same speed in vacuum, $c = 3\\times10^8\\,\\text{m s}^{-1}$.', marks: 0.5 },
    ],
  }),
  mcq(
    22,
    'em-energy',
    'entrance',
    {
      prompt: 'In a plane electromagnetic wave in vacuum, what is the ratio of the average energy density of the electric field to that of the magnetic field?',
      options: [
        { id: 'a', text: '1 : 1' },
        { id: 'b', text: 'c : 1' },
        { id: 'c', text: 'c² : 1' },
        { id: 'd', text: '1 : c' },
      ],
      answer: 'a',
      hints: ['Write ½ε₀E² and B²/(2μ₀), then put B = E/c and c² = 1/(μ₀ε₀).'],
      working: [{ title: 'Compare', text: '$\\dfrac{B^2}{2\\mu_0} = \\dfrac{E^2}{2\\mu_0c^2} = \\tfrac{1}{2}\\varepsilon_0E^2$, so the two shares are equal.' }],
      explanation: 'Although E₀ is numerically far larger than B₀, the energy is shared equally.',
      errors: [
        { value: 'b', mistake: 'Took the ratio of the fields', why: 'E₀/B₀ = c, but the energy densities are equal.', misconceptionId: 'e-dominates-energy', key: true },
        { value: 'c', mistake: 'Squared the field ratio without the constants', why: 'With ε₀ and 1/μ₀ included, c² cancels against 1/(μ₀ε₀).', misconceptionId: 'e-dominates-energy' },
        { value: 'd', mistake: 'Turned the field ratio over', why: 'The shares are equal, 1 : 1.', misconceptionId: 'one-share-only' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    23,
    'displacement-current-calc',
    'entrance',
    {
      prompt: 'A capacitor with circular plates of radius R is being charged by a steady current. Treating the field between the plates as uniform, how does the magnetic field between the plates at a distance R/2 from the axis compare with the field at the edge, at distance R?',
      options: [
        { id: 'a', text: 'Half as large' },
        { id: 'b', text: 'Twice as large' },
        { id: 'c', text: 'The same' },
        { id: 'd', text: 'A quarter as large' },
      ],
      answer: 'a',
      hints: ['B(2πr) = μ₀ i r²/R² for r < R.'],
      working: [{ title: 'Inside', text: '$B = \\dfrac{\\mu_0 i r}{2\\pi R^2}$ is proportional to r, so at R/2 it is half the value at R.' }],
      explanation: 'Inside the plates B grows linearly with r; outside it falls as 1/r.',
      errors: [
        { value: 'b', mistake: 'Used the whole current for the inner loop', why: 'With all of i through the small loop, B ∝ 1/r; but only r²/R² of it passes through.', misconceptionId: 'full-current-inside', key: true },
        { value: 'c', mistake: 'Took the enclosed fraction as r/R', why: 'The fraction is r²/R²; with r/R, B would come out the same everywhere.', misconceptionId: 'inside-ratio-not-squared' },
        { value: 'd', mistake: 'Forgot to divide by the loop length', why: 'B(2πr) = μ₀ i r²/R², so B ∝ r, not r².', misconceptionId: 'loop-length-ignored' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    24,
    'displacement-current-calc',
    'entrance',
    {
      prompt: 'A capacitor with circular plates of radius R is charged by a current i. Treating the field between the plates as uniform, what displacement current passes through a circle of radius R/2 drawn between the plates, centred on the axis and parallel to them?',
      options: [
        { id: 'a', text: 'i/4' },
        { id: 'b', text: 'i/2' },
        { id: 'c', text: 'i' },
        { id: 'd', text: 'Zero' },
      ],
      answer: 'a',
      hints: ['The displacement current is spread evenly over the plate area.'],
      working: [{ title: 'Fraction', text: 'The circle covers $\\pi(R/2)^2/(\\pi R^2) = 1/4$ of the area, so it carries $i/4$.' }],
      explanation: 'Only the part of the flux change through the circle counts.',
      errors: [
        { value: 'b', mistake: 'Took the fraction as r/R', why: 'The current is spread over the area, so the fraction is r²/R² = 1/4.', misconceptionId: 'inside-ratio-not-squared', key: true },
        { value: 'c', mistake: 'Used the whole current', why: 'Only the flux through the smaller circle counts.', misconceptionId: 'full-current-inside' },
        { value: 'd', mistake: 'Thought nothing passes between the plates', why: 'The changing field between the plates is the displacement current.', misconceptionId: 'no-id-inside' },
      ],
    },
    ENTRANCE,
  ),
  // Phase B W6: one item of each new kind (integer, Statement I/II, match, multi-correct), then a case study of three
  // board MCQs. Only the case study is on the ladder (Mixed practice); the entrance kinds reach learners
  // through chapter tests and the JEE and NEET sectionals, which draw from every hand-written question.
  {
    ...common(25, 'em-wave-speed', 'medium', 'entrance', 4, ['jee-main']),
    kind: 'integer',
    prompt: 'A plane electromagnetic wave travels through a non-magnetic dielectric of relative permittivity 4. In the dielectric, the amplitude of its magnetic field is 200 nT. What is the amplitude of its electric field there, in V/m?',
    answer: 30,
    unit: 'V/m',
    conventions: ['Give a whole number of volts per metre.', 'Take c = 3 × 10⁸ m/s; non-magnetic means μ_r = 1.'],
    hints: ['Find the speed in the dielectric first: v = c/√(ε_r μ_r).', 'In the wave, E₀ = vB₀.'],
    working: [
      { title: 'Speed in the dielectric', text: '$v = \\dfrac{c}{\\sqrt{\\varepsilon_r\\mu_r}} = \\dfrac{3\\times10^8\\,\\text{m s}^{-1}}{\\sqrt{4 \\times 1}} = 1.5\\times10^8\\,\\text{m s}^{-1}$' },
      { title: 'Electric field', text: '$E_0 = vB_0 = 1.5\\times10^8\\,\\text{m s}^{-1} \\times 200\\times10^{-9}\\,\\text{T} = 30\\,\\text{V m}^{-1}$' },
    ],
    explanation: 'The ratio of the field amplitudes is the wave speed in the medium where they are measured, here c/2.',
    errors: [
      { value: 60, mistake: 'Used c in the dielectric', why: 'In the dielectric the wave moves at c/√ε_r = c/2, and E₀/B₀ is that speed.', misconceptionId: 'vacuum-speed-in-medium' },
      { value: 15, mistake: 'Divided c by ε_r without the square root', why: 'v = c/√(ε_r μ_r) = c/2, not c/4.', misconceptionId: 'root-forgotten' },
      { value: 120, mistake: 'Multiplied c by √ε_r', why: 'A medium slows the wave: divide by √ε_r.', misconceptionId: 'medium-multiplied' },
      { value: 30000, mistake: 'Took nano as 10⁻⁶', why: 'Nano is 10⁻⁹, so 200 nT is 2 × 10⁻⁷ T.', misconceptionId: 'prefix-wrong' },
    ],
  },
  {
    ...common(26, 'em-wave-nature', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'statements',
    prompt: 'Read the two statements about a plane electromagnetic wave in vacuum, then choose.',
    statements: [
      'The electric and magnetic fields of the wave reach their peaks at the same points at the same instants.',
      'The wave travels in the direction of B × E.',
    ],
    answer: 'C',
    conventions: [],
    hints: ['Are E and B in step, or a quarter cycle apart?', 'Try E along x and B along y for a wave going along +z.'],
    working: [
      { title: 'Statement I', text: 'Both fields go as $\\sin(kz - \\omega t)$, with the same phase: they peak and pass through zero together. True.' },
      { title: 'Statement II', text: 'With $\\vec E$ along $\\hat i$ and $\\vec B$ along $\\hat j$, the wave goes along $+\\hat k = \\hat i \\times \\hat j$, the direction of $\\vec E \\times \\vec B$. $\\vec B \\times \\vec E$ points the opposite way. False.' },
    ],
    explanation: 'E and B oscillate in phase, at right angles to each other, and the wave travels along E × B.',
    errors: [
      { value: 'A', mistake: 'Took B × E as the direction of travel', why: 'The cross product taken the other way round points against the travel: the wave goes along E × B.', misconceptionId: 'cross-reversed' },
      { value: 'D', mistake: 'Put the fields out of phase and reversed the cross product', why: 'The fields are in step, and the wave travels along E × B.', misconceptionId: 'fields-out-of-phase' },
      { value: 'B', mistake: 'Put the fields a quarter cycle apart', why: 'In a travelling plane wave E and B are in phase; B is not largest where E is zero.', misconceptionId: 'fields-out-of-phase' },
    ],
  },
  {
    ...common(27, 'spectrum-uses', 'easy', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'match',
    prompt: 'Match each band of the electromagnetic spectrum in List I with a use of it in List II.',
    listI: [
      { id: 'A', text: 'X-rays' },
      { id: 'B', text: 'Ultraviolet rays' },
      { id: 'C', text: 'Infrared rays' },
      { id: 'D', text: 'Microwaves' },
    ],
    listII: [
      { id: '1', text: 'The remote control of a television' },
      { id: '2', text: 'Heating food in an oven' },
      { id: '3', text: 'Imaging a fractured bone' },
      { id: '4', text: 'Sterilising surgical instruments' },
    ],
    options: [
      { id: 'a', pairs: { A: '4', B: '3', C: '1', D: '2' } },
      { id: 'b', pairs: { A: '3', B: '4', C: '2', D: '1' } },
      { id: 'c', pairs: { A: '4', B: '3', C: '2', D: '1' } },
      { id: 'd', pairs: { A: '3', B: '4', C: '1', D: '2' } },
    ],
    answer: 'd',
    conventions: [],
    hints: ['Which band passes through flesh but is stopped by bone?', 'Which band is absorbed strongly by water molecules?'],
    working: [
      { title: 'X-rays and ultraviolet', text: 'X-rays pass through soft tissue but not bone, so they image fractures. Ultraviolet kills germs on surfaces, so it sterilises instruments.' },
      { title: 'Infrared and microwaves', text: 'A remote sends coded pulses of infrared from an LED. Microwaves set water molecules in food rotating, and that motion becomes heat.' },
    ],
    explanation: 'A–3, B–4, C–1, D–2. Neighbouring bands are often swapped: X-rays with ultraviolet, and infrared with microwaves.',
    errors: [
      { value: 'a', mistake: 'Swapped the uses of X-rays and ultraviolet', why: 'Ultraviolet is stopped by skin; only the much shorter X-rays pass through the body to show the bone.', misconceptionId: 'uv-x-confused' },
      { value: 'b', mistake: 'Gave the oven to infrared', why: 'A microwave oven uses microwaves, which water molecules absorb; the remote uses infrared.', misconceptionId: 'micro-ir-heating' },
      { value: 'c', mistake: 'Swapped both pairs of neighbours', why: 'X-rays image bone, ultraviolet sterilises, infrared drives the remote and microwaves heat the food.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    ...common(28, 'field-amplitudes', 'complex', 'entrance', 4, ['jee-adv']),
    kind: 'multi',
    prompt: 'The electric field of a plane electromagnetic wave in vacuum is $E_x = (60\\,\\text{V m}^{-1})\\sin\\left[\\left(\\tfrac{2\\pi}{3}\\,\\text{m}^{-1}\\right)z - \\left(2\\pi\\times10^{8}\\,\\text{s}^{-1}\\right)t\\right]$, with $E_y = E_z = 0$. Which statements are correct?',
    options: [
      { id: 'a', text: 'The wave travels along the +z direction.' },
      { id: 'b', text: 'Where the electric field points along +x, the magnetic field points along +y, and its amplitude is 200 nT.' },
      { id: 'c', text: 'The frequency of the wave is 2π × 10⁸ Hz.' },
      { id: 'd', text: 'The wavelength of the wave is 3 m.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['Take c = 3 × 10⁸ m/s.'],
    hints: ['A wave in sin(kz − ωt) moves towards +z.', 'k = 2π/λ and ω = 2πν.', 'B₀ = E₀/c, and the wave travels along E × B.'],
    working: [
      { title: 'Direction', text: 'The phase $kz - \\omega t$ stays fixed when $z$ grows with $t$: the wave moves along $+z$.' },
      { title: 'Magnetic field', text: '$B_0 = \\dfrac{E_0}{c} = \\dfrac{60}{3\\times10^8} = 2\\times10^{-7}\\,\\text{T} = 200\\,\\text{nT}$. For $\\vec E \\times \\vec B$ along $+\\hat k$ with $\\vec E$ along $+\\hat i$, $\\vec B$ is along $+\\hat j$.' },
      { title: 'Frequency and wavelength', text: '$\\nu = \\dfrac{\\omega}{2\\pi} = 10^8\\,\\text{Hz}$, and $\\lambda = \\dfrac{2\\pi}{k} = 3\\,\\text{m}$. Check: $\\nu\\lambda = 3\\times10^8\\,\\text{m s}^{-1} = c$.' },
    ],
    explanation: 'a, b and d are correct. 2π × 10⁸ s⁻¹ is the angular frequency ω; the frequency is 10⁸ Hz.',
    errors: [
      { value: 'c', mistake: 'Read ω as the frequency', why: 'The number beside t is ω = 2πν; divide by 2π to get ν = 10⁸ Hz.', misconceptionId: 'omega-as-f' },
      { value: 'b', mistake: 'Put B along −y', why: 'That makes E × B point along −z, against the travel. B must be along +y.', misconceptionId: 'b-direction-reversed' },
      { value: 'd', mistake: 'Took λ as k/2π', why: 'k = 2π/λ, so λ = 2π/k = 3 m, not 1/3 m.', misconceptionId: 'lambda-k-inverted' },
    ],
  },
  mcq(
    29,
    'em-wave-speed',
    'board',
    {
      case: RADAR,
      prompt: 'What is the wavelength of the radar waves?',
      options: [
        { id: 'a', text: '0.03 m' },
        { id: 'b', text: '30 m' },
        { id: 'c', text: '3 × 10⁷ m' },
        { id: 'd', text: '33.3 m' },
      ],
      answer: 'a',
      hints: ['λ = c/ν, with the frequency in hertz.', '1 GHz = 10⁹ Hz.'],
      working: [{ title: 'Wavelength', text: '$\\lambda = \\dfrac{c}{\\nu} = \\dfrac{3\\times10^8\\,\\text{m s}^{-1}}{10\\times10^9\\,\\text{Hz}} = 0.03\\,\\text{m} = 3\\,\\text{cm}$' }],
      explanation: 'A wavelength of a few centimetres is typical of radar.',
      errors: [
        { value: 'b', mistake: 'Took giga as 10⁶', why: 'Giga is 10⁹ (mega is 10⁶): 10 GHz = 10¹⁰ Hz.', misconceptionId: 'prefix-wrong', key: true },
        { value: 'c', mistake: 'Left out the giga', why: '10 GHz is 10 × 10⁹ Hz, not 10 Hz.', misconceptionId: 'prefix-dropped' },
        { value: 'd', mistake: 'Divided the frequency by c', why: 'λ = c/ν; ν/c is not a length at all.', misconceptionId: 'cf-inverted' },
      ],
    },
    BOARD,
  ),
  mcq(
    30,
    'em-wave-speed',
    'board',
    {
      case: RADAR,
      prompt: 'How far from the radar is the rain cloud?',
      options: [
        { id: 'a', text: '3 × 10⁴ m' },
        { id: 'b', text: '6 × 10⁴ m' },
        { id: 'c', text: '30 m' },
        { id: 'd', text: '3 × 10⁷ m' },
      ],
      answer: 'a',
      hints: ['In 200 µs the pulse goes to the cloud and comes back.', '1 µs = 10⁻⁶ s.'],
      working: [{ title: 'Distance', text: '$d = \\dfrac{ct}{2} = \\dfrac{3\\times10^8\\,\\text{m s}^{-1} \\times 200\\times10^{-6}\\,\\text{s}}{2} = 3\\times10^4\\,\\text{m} = 30\\,\\text{km}$' }],
      explanation: 'The echo time covers the trip there and back, so it is halved.',
      errors: [
        { value: 'b', mistake: 'Used the whole echo time for one way', why: 'The pulse travels to the cloud and back, so the one-way distance is half of ct.', misconceptionId: 'echo-not-halved', key: true },
        { value: 'c', mistake: 'Took micro as 10⁻⁹', why: 'Micro is 10⁻⁶ (nano is 10⁻⁹).', misconceptionId: 'prefix-wrong' },
        { value: 'd', mistake: 'Took micro as 10⁻³', why: 'Micro is 10⁻⁶ (milli is 10⁻³).', misconceptionId: 'prefix-wrong' },
      ],
    },
    BOARD,
  ),
  mcq(
    31,
    'em-spectrum',
    'board',
    {
      case: RADAR,
      prompt: 'To which part of the electromagnetic spectrum do the radar waves belong?',
      options: [
        { id: 'a', text: 'Microwaves' },
        { id: 'b', text: 'Radio waves' },
        { id: 'c', text: 'Infrared rays' },
        { id: 'd', text: 'Gamma rays' },
      ],
      answer: 'a',
      hints: ['Find the wavelength first: c/ν.', 'Microwaves run from about 1 mm to about 0.1 m.'],
      working: [{ title: 'Band', text: '$\\lambda = 3\\,\\text{cm}$, well inside the microwave band (about 1 mm to 0.1 m): longer than infrared, shorter than radio waves.' }],
      explanation: 'Radar uses microwaves: short enough to reflect from small targets, long enough to pass through cloud and haze.',
      errors: [
        { value: 'b', mistake: 'Put it in the neighbouring band of longer waves', why: 'Radio waves are longer than about 0.1 m; 3 cm is a microwave.', misconceptionId: 'band-neighbour', key: true },
        { value: 'c', mistake: 'Put it in the neighbouring band of shorter waves', why: 'Infrared is shorter than about 1 mm; 3 cm is a microwave.', misconceptionId: 'band-neighbour' },
        { value: 'd', mistake: 'Read “gigahertz” as the top of the spectrum', why: '10¹⁰ Hz is a low frequency on the scale of the spectrum: gamma rays are above 10¹⁹ Hz.', misconceptionId: 'order-by-frequency' },
      ],
    },
    BOARD,
  ),
];
