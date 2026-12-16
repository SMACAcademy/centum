import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-2 (plan 2C Task 4): qualitative MCQs and assertion–reason items, derivations in
 * order, and long answers in the CBSE layout with marks per point (a 5-mark capacitor answer in the style of the
 * 2026-27 sample paper's Q31, and a 5-mark answer on E = −dV/dl), plus Entrance items. The energy stored in a
 * capacitor is formula only for CBSE: its derivation appears only as an Entrance item. Original wording (ADR 0005).
 * k = 1/(4πε₀) = 9 × 10⁹ N m² C⁻² and ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻² wherever a number needs them.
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

const ar = (k: number, conceptId: string, q: Omit<ArQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'prompt' | 'conventions'>): ArQuestion => ({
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, conventions: string[] = []): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  const entrance = stage === 'entrance';
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, entrance ? 4 : 1, entrance ? ENTRANCE : CBSE),
    kind: 'mcq',
    conventions,
    ...q,
    options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
    answer: relabel.get(q.answer)!,
    errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
  };
};

const order = (k: number, conceptId: string, marks: number, q: Omit<OrderQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, entrance = false): OrderQuestion => ({
  ...common(k, conceptId, 'medium', entrance ? 'entrance' : 'board', marks, entrance ? ENTRANCE : BOARD),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, conventions: string[] = []): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.', ...conventions],
  ...q,
});

/** Phase B (plan W5): each new form carries only the tags of the exams that set it (content.test.ts). */
const JEE_MAIN: ExamTag[] = ['jee-main'];
const NEET_JEE: ExamTag[] = ['neet', 'jee-main'];
const JEE_ADV: ExamTag[] = ['jee-adv'];
const EPS0_NOTE = 'Take ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻².';

/** The board case study of hw 42–44: one passage, the same on each question. */
const KEYBOARD = {
  id: 'cs-keyboard-key',
  title: 'A key that is a capacitor',
  text: 'Each key of a keyboard assembled in Bengaluru sits over a small parallel-plate capacitor with air between its plates. The plates have an area of 60 mm² and, with the key up, are 0.60 mm apart. Pressing the key pushes the top plate down until the gap is 0.15 mm. A circuit holds 4.0 V across the capacitor all the time and senses the change in its capacitance. Take ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻².',
};

export const handwritten: Question[] = [
  ar(1, 'potential', {
    assertion: 'The electrostatic potential at a point near a negative point charge is negative.',
    reason: 'An outside agent bringing a unit positive charge in from infinity towards a negative charge does negative work, since the field itself pulls the charge in.',
    answer: 'A',
    hints: ['Who does the work when a positive charge is pulled towards a negative one?'],
    working: [{ title: 'Judge each', text: 'Both are true. V = kQ/r < 0 for Q < 0, and that is because the agent’s work per unit charge from infinity is negative: R explains A.' }],
    explanation: 'The sign of V follows the sign of the charge that makes it.',
    errors: [{ value: 'C', mistake: 'Thought the agent always does positive work', why: 'Near a negative charge the field does the work, and the agent’s work is negative.', misconceptionId: 'work-sign-agent-field' }],
  }),
  mcq(2, 'potential', 'foundation', {
    prompt: 'Which of these is the same as one volt?',
    options: [
      { id: 'a', text: 'One joule per coulomb' },
      { id: 'b', text: 'One newton per coulomb' },
      { id: 'c', text: 'One joule per coulomb per metre' },
      { id: 'd', text: 'One coulomb per joule' },
    ],
    answer: 'a',
    hints: ['V = W/q.'],
    working: [{ title: 'Definition', text: 'Potential difference is work per unit charge: 1 V = 1 J/C.' }],
    explanation: 'The newton per coulomb (= volt per metre) is the unit of the field, not of potential.',
    errors: [
      { value: 'b', mistake: 'Gave the unit of the field', why: 'N/C is the unit of E; V = W/q is J/C.', misconceptionId: 'volt-unit', key: true },
      { value: 'c', mistake: 'Divided by a length as well', why: 'J C⁻¹ m⁻¹ is again the unit of the field (V/m).', misconceptionId: 'volt-unit' },
      { value: 'd', mistake: 'Turned the ratio over', why: 'V = W/q: joules on top.', misconceptionId: 'volt-unit' },
    ],
  }),
  mcq(3, 'point-potential', 'foundation', {
    prompt: 'How do the potential V and the field E of a point charge change with the distance r from it?',
    options: [
      { id: 'a', text: 'V ∝ 1/r and E ∝ 1/r²' },
      { id: 'b', text: 'V ∝ 1/r² and E ∝ 1/r' },
      { id: 'c', text: 'Both ∝ 1/r²' },
      { id: 'd', text: 'Both ∝ 1/r' },
    ],
    answer: 'a',
    hints: ['V = kq/r and E = kq/r².'],
    working: [{ title: 'Formulas', text: '$V = \\dfrac{kq}{r}$, $\\;E = \\dfrac{kq}{r^2}$' }],
    explanation: 'The potential falls more gently than the field: doubling r halves V and quarters E.',
    errors: [
      { value: 'b', mistake: 'Swapped the two laws', why: 'It is the field that goes as 1/r².', misconceptionId: 'potential-inverse-square', key: true },
      { value: 'c', mistake: 'Gave V the field’s law', why: 'V = kq/r.', misconceptionId: 'potential-inverse-square' },
      { value: 'd', mistake: 'Gave E the potential’s law', why: 'E = kq/r².', misconceptionId: 'potential-falls-like-field' },
    ],
  }),
  ar(4, 'dipole-potential', {
    assertion: 'The electrostatic potential is zero at every point of the equatorial plane of an electric dipole.',
    reason: 'The electric field is zero at every point of the equatorial plane of an electric dipole.',
    answer: 'C',
    hints: ['Compare the distances of an equatorial point from +q and −q.', 'Do the two fields there cancel?'],
    working: [{ title: 'Judge each', text: 'A is true: the point is equally far from +q and −q, so kq/r − kq/r = 0. R is false: the two fields add to kp/r³, pointing opposite to p.' }],
    explanation: 'Zero potential and zero field are different things.',
    errors: [
      { value: 'A', mistake: 'Took V = 0 to mean E = 0', why: 'On the equatorial plane V = 0 but E = kp/r³.', misconceptionId: 'equatorial-field-zero' },
      { value: 'B', mistake: 'Accepted R', why: 'The two fields at an equatorial point do not cancel: their parts along the axis add.', misconceptionId: 'equatorial-field-zero' },
    ],
  }),
  mcq(5, 'dipole-potential', 'foundation', {
    prompt: 'At a point on the axis of a short electric dipole, a distance r from its centre, the potential is V₀. What is the potential at a distance 2r along the same axis?',
    options: [
      { id: 'a', text: 'V₀/4' },
      { id: 'b', text: 'V₀/2' },
      { id: 'c', text: 'V₀/8' },
      { id: 'd', text: '0' },
    ],
    answer: 'a',
    hints: ['On the axis V = kp/r².'],
    working: [{ title: 'Ratio', text: 'V ∝ 1/r²: twice as far, a quarter of the potential.' }],
    explanation: 'A dipole’s potential falls one power of r faster than a single charge’s.',
    errors: [
      { value: 'b', mistake: 'Used 1/r', why: 'That is a single charge; the dipole’s potential goes as 1/r².', misconceptionId: 'dipole-potential-inverse-r', key: true },
      { value: 'c', mistake: 'Used 1/r³', why: 'That is the dipole’s field; its potential goes as 1/r².', misconceptionId: 'dipole-potential-inverse-cube' },
      { value: 'd', mistake: 'Thought the axial potential is zero', why: 'V = 0 on the equatorial plane, not on the axis.', misconceptionId: 'equatorial-field-zero' },
    ],
  }),
  mcq(6, 'system-potential', 'practice', {
    prompt: 'Two charges +q sit at the two top corners of a square and two charges −q at the two bottom corners. What are the potential V and the field E at the centre of the square?',
    options: [
      { id: 'a', text: 'V = 0 but E is not zero' },
      { id: 'b', text: 'V = 0 and E = 0' },
      { id: 'c', text: 'E = 0 but V is not zero' },
      { id: 'd', text: 'Neither is zero' },
    ],
    answer: 'a',
    hints: ['Every corner is the same distance from the centre.', 'Each +q has a −q at the opposite corner.'],
    working: [
      { title: 'Potential', text: 'All four corners are the same distance r from the centre: V = k(q + q − q − q)/r = 0.' },
      { title: 'Field', text: 'Across each diagonal a +q faces a −q. At the centre both push and pull the same way along that diagonal, so each diagonal gives 2kq/r². The two diagonals’ fields add to 2√2 kq/r², pointing straight down, from the + side to the − side.' },
    ],
    explanation: 'The potential is a signed sum and cancels; the fields are vectors and add. A point of zero potential need not be a point of zero field.',
    errors: [
      { value: 'b', mistake: 'Took V = 0 to mean E = 0', why: 'Opposite corners carry unlike charges, so their fields at the centre point the same way and add.', misconceptionId: 'zero-v-means-zero-e', key: true },
      { value: 'c', mistake: 'Ignored the signs in the potential and cancelled the fields by symmetry', why: 'V is a signed sum, q + q − q − q = 0; and unlike charges at opposite corners do not cancel.', misconceptionId: 'potential-signs-ignored' },
      { value: 'd', mistake: 'Added the sizes of the four potentials', why: 'Potentials carry the signs of their charges: here they cancel.', misconceptionId: 'potential-signs-ignored' },
    ],
  }),
  ar(7, 'equipotentials', {
    assertion: 'Two equipotential surfaces can never intersect.',
    reason: 'At a point where they met, the electric field would have to be normal to both surfaces, so it would have two directions at one point.',
    answer: 'A',
    hints: ['Which way does E point relative to an equipotential?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R is exactly why A holds: the field at a point has one direction.' }],
    explanation: 'A second reason: one point cannot have two different potentials.',
    errors: [{ value: 'D', mistake: 'Thought equipotentials can cross', why: 'E is normal to every equipotential, and it has only one direction at a point.', misconceptionId: 'equipotentials-cross' }],
  }),
  mcq(8, 'equipotentials', 'foundation', {
    prompt: 'What are the equipotential surfaces of a uniform electric field that points along the x-axis?',
    options: [
      { id: 'a', text: 'Planes at right angles to the x-axis' },
      { id: 'b', text: 'Planes containing the x-axis' },
      { id: 'c', text: 'Spheres centred on the origin' },
      { id: 'd', text: 'Cylinders round the x-axis' },
    ],
    answer: 'a',
    hints: ['The field crosses every equipotential at right angles.'],
    working: [{ title: 'Normal to E', text: 'E is along x, so the surfaces of constant V are the planes x = constant: parallel to the y–z plane.' }],
    explanation: 'Moving along y or z takes no work; moving along x does.',
    errors: [
      { value: 'b', mistake: 'Put the field along the equipotentials', why: 'Then moving along the field would take no work, which is false.', misconceptionId: 'field-along-equipotential', key: true },
      { value: 'c', mistake: 'Gave the equipotentials of a point charge', why: 'Spheres belong to a point charge, whose field is radial.', misconceptionId: 'equipotential-shape' },
      { value: 'd', mistake: 'Gave the shape for a line charge', why: 'A uniform field’s equipotentials are flat.', misconceptionId: 'equipotential-shape' },
    ],
  }),
  mcq(9, 'equipotentials', 'practice', {
    prompt: 'Equipotential surfaces 10 V apart are 2 cm apart in region P and 5 cm apart in region Q, each region having a uniform field. How do the fields compare?',
    options: [
      { id: 'a', text: 'The field in P is 2.5 times the field in Q' },
      { id: 'b', text: 'The field in Q is 2.5 times the field in P' },
      { id: 'c', text: 'The fields are equal, as the surfaces are 10 V apart in both' },
      { id: 'd', text: 'The field in P is 6.25 times the field in Q' },
    ],
    answer: 'a',
    hints: ['E = ΔV/d.'],
    working: [{ title: 'Fields', text: '$E_P = 10/0.02 = 500$ V/m, $E_Q = 10/0.05 = 200$ V/m: ratio 2.5.' }],
    explanation: 'Crowded equipotentials mean a strong field.',
    errors: [
      { value: 'b', mistake: 'Took the field to grow with the spacing', why: 'E = ΔV/d: a wider spacing means a weaker field.', misconceptionId: 'field-is-v-times-d', key: true },
      { value: 'c', mistake: 'Looked only at the potential difference', why: 'The field depends on how quickly V changes with distance.', misconceptionId: 'field-is-v-times-d' },
      { value: 'd', mistake: 'Squared the ratio of the spacings', why: 'E = ΔV/d, not ΔV/d².', misconceptionId: 'field-from-potential-r2' },
    ],
  }),
  ar(10, 'pe-system', {
    assertion: 'The electrostatic potential energy of a proton and an electron held a small distance apart is negative.',
    reason: 'Unlike charges attract, so positive work must be done by an outside agent to pull them infinitely far apart, where the energy is zero.',
    answer: 'A',
    hints: ['U = kq₁q₂/r with q₁q₂ < 0.'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: if separating them needs positive work to reach U = 0, U must start below zero.' }],
    explanation: 'This is why a bound electron has negative energy.',
    errors: [{ value: 'C', mistake: 'Thought no work is needed to separate them', why: 'The attraction must be overcome: positive work is needed.', misconceptionId: 'separation-work-sign' }],
  }),
  mcq(11, 'pe-external', 'foundation', {
    prompt: 'What does the electron volt measure?',
    options: [
      { id: 'a', text: 'Energy: 1 eV = 1.6 × 10⁻¹⁹ J' },
      { id: 'b', text: 'Potential: 1 eV = 1.6 × 10⁻¹⁹ V' },
      { id: 'c', text: 'Charge: 1 eV = 1.6 × 10⁻¹⁹ C' },
      { id: 'd', text: 'Potential difference per electron' },
    ],
    answer: 'a',
    hints: ['It is the energy gained by a charge e across 1 V.'],
    working: [{ title: 'Definition', text: '1 eV = e × 1 V = 1.6 × 10⁻¹⁹ C × 1 V = 1.6 × 10⁻¹⁹ J.' }],
    explanation: 'Despite the “volt” in its name, it is a unit of energy, used in atomic and nuclear physics.',
    errors: [
      { value: 'b', mistake: 'Took it as a unit of potential', why: 'Charge × potential difference is energy.', misconceptionId: 'ev-is-volt', key: true },
      { value: 'c', mistake: 'Confused it with the charge of an electron', why: 'e is the charge; e × 1 V is the energy.', misconceptionId: 'ev-is-volt' },
      { value: 'd', mistake: 'Took it as a potential difference', why: 'It measures energy, not voltage.', misconceptionId: 'ev-is-volt' },
    ],
  }),
  mcq(12, 'pe-external', 'practice', {
    prompt: 'A dipole of moment p lies along a uniform field E. How much work must an outside agent do to turn it slowly until it points against the field?',
    options: [
      { id: 'a', text: '2pE' },
      { id: 'b', text: 'pE' },
      { id: 'c', text: 'Zero, since the torque is zero at both ends' },
      { id: 'd', text: '−2pE' },
    ],
    answer: 'a',
    hints: ['W = U(180°) − U(0°), with U = −pE cos θ.'],
    working: [{ title: 'Energies', text: 'U(0°) = −pE, U(180°) = +pE, so W = pE − (−pE) = 2pE.' }],
    explanation: 'The torque is zero at both ends but not on the way round; the work is the change in energy.',
    errors: [
      { value: 'b', mistake: 'Took the energy as zero with p along E', why: 'U = −pE cos θ is −pE at 0°, so the change to +pE is 2pE.', misconceptionId: 'dipole-zero-at-aligned', key: true },
      { value: 'c', mistake: 'Judged the work from the torque at the ends', why: 'Work needs the torque all the way round: ∫pE sin θ dθ = 2pE.', misconceptionId: 'dipole-energy-sin' },
      { value: 'd', mistake: 'Took U(0°) − U(180°)', why: 'The agent’s work is the rise in energy, final minus initial.', misconceptionId: 'dipole-work-reversed' },
    ],
  }),
  ar(13, 'conductors', {
    assertion: 'In the static state, any excess charge given to a conductor resides on its outer surface.',
    reason: 'The electric field is zero everywhere inside a conductor in the static state, so by Gauss’s law no net charge can sit inside it.',
    answer: 'A',
    hints: ['Apply Gauss’s law to a small closed surface inside the metal.'],
    working: [{ title: 'Judge each', text: 'Both are true. With E = 0 inside, the flux through any closed surface inside the metal is zero, so it encloses no charge: R explains A.' }],
    explanation: 'The excess charge spreads over the surface, where the field just outside is σ/ε₀.',
    errors: [{ value: 'B', mistake: 'Did not link the two', why: 'Gauss’s law turns zero field inside into zero charge inside.', misconceptionId: 'conductor-charge-volume' }],
  }),
  mcq(14, 'conductors', 'foundation', {
    prompt: 'Why is a delicate measuring instrument often kept inside a closed metal case?',
    options: [
      { id: 'a', text: 'The field in a charge-free cavity of a conductor is zero, whatever the fields outside' },
      { id: 'b', text: 'A metal case keeps all fields out and all fields in, both ways' },
      { id: 'c', text: 'The metal case is a good insulator and stops charges reaching the instrument' },
      { id: 'd', text: 'The ions of the metal move to cancel any field that reaches it' },
    ],
    answer: 'a',
    hints: ['This is electrostatic shielding.'],
    working: [{ title: 'Shielding', text: 'Charges on the case rearrange so that the field in the charge-free cavity is zero.' }],
    explanation: 'Shielding works one way: a charge placed inside the cavity does produce a field outside.',
    errors: [
      { value: 'b', mistake: 'Thought shielding works both ways', why: 'Charges inside the cavity still make a field outside the conductor.', misconceptionId: 'shielding-both-ways', key: true },
      { value: 'c', mistake: 'Called a metal an insulator', why: 'Metals conduct; it is their free electrons that do the shielding.', misconceptionId: 'bound-charges-move' },
      { value: 'd', mistake: 'Gave the work to the ions', why: 'The ions of a metal are fixed; the free electrons move.', misconceptionId: 'ions-move-in-metal' },
    ],
  }),
  mcq(15, 'conductors', 'foundation', {
    prompt: 'A copper wire is placed in an electric field. Which charges in it move?',
    options: [
      { id: 'a', text: 'Its free (valence) electrons, against the field' },
      { id: 'b', text: 'Its positive ions, along the field' },
      { id: 'c', text: 'Both its electrons and its ions, in opposite directions' },
      { id: 'd', text: 'None, since all its charges are bound to their atoms' },
    ],
    answer: 'a',
    hints: ['In a metal, which charges are free?'],
    working: [{ title: 'Free charges', text: 'The valence electrons are free to move through the metal; the ions stay fixed in the lattice.' }],
    explanation: 'In an electrolyte both kinds of ion move; in a metal only the electrons do.',
    errors: [
      { value: 'b', mistake: 'Moved the ions', why: 'The positive ions of a metal are held in place.', misconceptionId: 'ions-move-in-metal', key: true },
      { value: 'c', mistake: 'Moved both', why: 'That happens in an electrolyte, not in a metal.', misconceptionId: 'ions-move-in-metal' },
      { value: 'd', mistake: 'Treated the metal as an insulator', why: 'A metal’s valence electrons are free.', misconceptionId: 'bound-charges-move' },
    ],
  }),
  ar(16, 'dielectrics', {
    assertion: 'A dielectric made of polar molecules has no net dipole moment when no electric field is applied.',
    reason: 'Polar molecules have no permanent dipole moment.',
    answer: 'C',
    hints: ['What is a polar molecule?', 'Why do the moments not add up with no field?'],
    working: [{ title: 'Judge each', text: 'A is true: the permanent dipoles point every which way (thermal agitation), so they cancel. R is false: polar molecules do have permanent dipole moments.' }],
    explanation: 'A field lines them up partly, and then the dielectric is polarised.',
    errors: [
      { value: 'A', mistake: 'Accepted R', why: 'It is non-polar molecules that have no permanent moment.', misconceptionId: 'polar-nonpolar-swapped' },
      { value: 'D', mistake: 'Thought polar dielectrics are always polarised', why: 'With no field the random orientations cancel.', misconceptionId: 'polar-no-field-net-moment' },
    ],
  }),
  mcq(17, 'dielectrics', 'foundation', {
    prompt: 'Which of these molecules is non-polar?',
    options: [
      { id: 'a', text: 'O₂' },
      { id: 'b', text: 'H₂O' },
      { id: 'c', text: 'HCl' },
      { id: 'd', text: 'NH₃' },
    ],
    answer: 'a',
    hints: ['A non-polar molecule has its positive and negative charge centred on the same point.'],
    working: [{ title: 'Symmetry', text: 'O₂ is symmetric, so its charge centres coincide. H₂O, HCl and NH₃ have permanent dipole moments.' }],
    explanation: 'A non-polar molecule gains a dipole only when a field stretches it.',
    errors: [
      { value: 'b', mistake: 'Called water non-polar', why: 'The bent shape of H₂O leaves its charge centres apart.', misconceptionId: 'polar-nonpolar-swapped', key: true },
      { value: 'c', mistake: 'Called HCl non-polar', why: 'HCl is an ionic, polar molecule.', misconceptionId: 'polar-nonpolar-swapped' },
      { value: 'd', mistake: 'Called NH₃ non-polar', why: 'Its charge centres do not coincide.', misconceptionId: 'polar-nonpolar-swapped' },
    ],
  }),
  mcq(18, 'capacitance', 'foundation', {
    prompt: 'On which of these does the capacitance of a parallel-plate capacitor depend?',
    options: [
      { id: 'a', text: 'The plate area, the separation and the medium between the plates' },
      { id: 'b', text: 'The charge on the plates and the potential difference across them' },
      { id: 'c', text: 'The plate area only' },
      { id: 'd', text: 'The thickness of the plates and the metal they are made of' },
    ],
    answer: 'a',
    hints: ['C = ε₀KA/d.'],
    working: [{ title: 'Formula', text: '$C = \\dfrac{\\varepsilon_0KA}{d}$: A, d and K only.' }],
    explanation: 'Q and V change together, so their ratio C stays the same.',
    errors: [
      { value: 'b', mistake: 'Thought C depends on Q or V', why: 'Doubling V doubles Q; C = Q/V does not change.', misconceptionId: 'c-depends-on-q', key: true },
      { value: 'c', mistake: 'Left out the separation and medium', why: 'C also falls with d and rises with K.', misconceptionId: 'c-times-d' },
      { value: 'd', mistake: 'Thought the plates’ thickness or metal matters', why: 'Only the facing surfaces, their spacing and the medium enter.', misconceptionId: 'c-depends-on-q' },
    ],
  }),
  ar(19, 'combinations', {
    assertion: 'The equivalent capacitance of capacitors joined in series is smaller than the smallest of them.',
    reason: 'In series every capacitor carries the same charge, and their potential differences add up to the applied voltage.',
    answer: 'A',
    hints: ['Write V = Q/C₁ + Q/C₂ and compare with V = Q/C.'],
    working: [{ title: 'Judge each', text: 'Both are true. From R, 1/C = 1/C₁ + 1/C₂ > 1/C₁, so C < C₁ (and C < C₂): R explains A.' }],
    explanation: 'Series capacitors are like one capacitor with a wider gap.',
    errors: [{ value: 'D', mistake: 'Thought series capacitances add', why: 'Their reciprocals add, so the total is smaller.', misconceptionId: 'series-adds' }],
  }),
  mcq(20, 'capacitor-energy', 'practice', {
    prompt: 'A capacitor stays connected to a battery while a slab of dielectric constant K is slid in to fill the gap. What happens to the energy stored in it?',
    options: [
      { id: 'a', text: 'It rises K times' },
      { id: 'b', text: 'It falls to 1/K of its value' },
      { id: 'c', text: 'It does not change' },
      { id: 'd', text: 'It rises K² times' },
    ],
    answer: 'a',
    hints: ['With the battery connected, V is fixed: use U = ½CV².'],
    working: [{ title: 'Fixed V', text: 'C becomes KC, so $U = \\tfrac12KCV^2$: K times as much.' }],
    explanation: 'The battery supplies more charge, and more energy, to hold V while C rises.',
    errors: [
      { value: 'b', mistake: 'Treated the charge as fixed', why: 'Q stays fixed only if the battery is disconnected first.', misconceptionId: 'energy-dielectric-connected-falls', key: true },
      { value: 'c', mistake: 'Thought the energy cannot change', why: 'C changes, so ½CV² changes at fixed V.', misconceptionId: 'energy-dielectric-unchanged' },
      { value: 'd', mistake: 'Squared K', why: 'U = ½CV² is in proportion to C.', misconceptionId: 'energy-cv-not-squared' },
    ],
  }),
  order(21, 'point-potential', 3, {
    prompt: 'Put the steps of the derivation of the potential at a distance r from a point charge Q in order.',
    items: [
      { id: 'force', text: 'At a distance r′ the force on a unit positive charge is Q/(4πε₀r′²), away from Q.' },
      { id: 'step', text: 'An outside agent moving it in by dr′, with no acceleration, does work dW = −Q dr′/(4πε₀r′²).' },
      { id: 'integral', text: 'Add the work from r′ = ∞ to r′ = r: W = −∫ Q dr′/(4πε₀r′²) = Q/(4πε₀r).' },
      { id: 'define', text: 'This work per unit charge from infinity is the potential: V = Q/(4πε₀r), for either sign of Q.' },
    ],
    answer: ['force', 'step', 'integral', 'define'],
    hints: ['The force comes first; the definition of V comes last.'],
    working: [{ title: 'Order', text: 'Force on a unit charge, work in a small step, integral from ∞ to r, identify V.' }],
    explanation: 'Each line earns about ¾ mark; the sign in the small step is where marks are most often lost.',
    errors: [{ value: 'integral', mistake: 'Integrated before writing the small step', why: 'The integrand is the work dW of one small step.', misconceptionId: 'potential-inverse-square' }],
  }),
  order(22, 'capacitance', 3, {
    prompt: 'Put the steps of finding the capacitance of a parallel-plate capacitor with a dielectric slab of thickness t (less than the gap d) in order.',
    items: [
      { id: 'charge', text: 'The plates, of area A, carry ±Q, so σ = Q/A.' },
      { id: 'air', text: 'In the air gaps the field is E₀ = σ/ε₀.' },
      { id: 'slab', text: 'In the slab the polarisation reduces the field to E₀/K.' },
      { id: 'voltage', text: 'V = E₀(d − t) + (E₀/K)t = (Q/ε₀A)(d − t + t/K).' },
      { id: 'result', text: 'C = Q/V = ε₀A/(d − t + t/K).' },
    ],
    answer: ['charge', 'air', 'slab', 'voltage', 'result'],
    hints: ['Find the field in each region before the potential difference.'],
    working: [{ title: 'Order', text: 'Charge density, field in air, field in the slab, add the two parts of V, then C = Q/V.' }],
    explanation: 'With t = d the result is KC₀; with t = 0 it is C₀.',
    errors: [{ value: 'voltage', mistake: 'Wrote V before the fields', why: 'V is the sum of field × width over the regions.', misconceptionId: 'slab-t-over-k-wrong' }],
  }),
  order(23, 'combinations', 2, {
    prompt: 'Put the steps of the derivation of the equivalent capacitance of two capacitors in parallel in order.',
    items: [
      { id: 'same-v', text: 'Both capacitors are joined across the same two points, so each has the same potential difference V.' },
      { id: 'charges', text: 'Their charges are Q₁ = C₁V and Q₂ = C₂V.' },
      { id: 'total', text: 'The total charge drawn is Q = Q₁ + Q₂.' },
      { id: 'result', text: 'Writing Q = CV for the equivalent capacitor gives C = C₁ + C₂.' },
    ],
    answer: ['same-v', 'charges', 'total', 'result'],
    hints: ['What is common in parallel?'],
    working: [{ title: 'Order', text: 'Same V, each charge, total charge, equivalent C.' }],
    explanation: 'Each step is worth ½ mark.',
    errors: [{ value: 'charges', mistake: 'Wrote the charges before saying V is common', why: 'Q = CV for each needs the common V first.', misconceptionId: 'parallel-same-charge' }],
  }),
  long(24, 'equipotentials', 'medium', {
    prompt: 'What is an equipotential surface? Explain why the electric field crosses every equipotential surface at right angles. (2 marks)',
    hints: ['What work is done moving a charge along such a surface?'],
    working: [{ title: 'Points', text: 'Definition; work along the surface is zero; so no component of E along it.' }],
    explanation: 'The same reasoning makes the field at a conductor’s surface normal to it.',
    model: [
      { text: 'An equipotential surface is a surface on which the potential has the same value at every point.', marks: 1 },
      { text: 'Moving a charge along it needs no work (no potential difference), so the field can have no component along the surface: E is normal to it.', marks: 1 },
    ],
  }),
  long(25, 'combinations', 'medium', {
    prompt: 'Capacitors of 4 µF and 12 µF are joined in series across a 20 V battery. Find the charge on each capacitor and the potential difference across the 4 µF capacitor. (2 marks)',
    hints: ['Find the equivalent capacitance first.'],
    working: [{ title: 'Points', text: 'C_eq; Q; V across 4 µF.' }],
    explanation: 'The 12 µF capacitor takes the other 5 V.',
    model: [
      { text: '$\\dfrac{1}{C} = \\dfrac14 + \\dfrac1{12} = \\dfrac13$, so C = 3 µF.', marks: 0.5 },
      { text: 'Q = CV = 3 µF × 20 V = 60 µC, the same on each capacitor in series.', marks: 0.5 },
      { text: 'V₁ = Q/C₁ = 60 µC/4 µF', marks: 0.5 },
      { text: '= 15 V.', marks: 0.5 },
    ],
  }),
  long(26, 'dipole-potential', 'complex', {
    prompt: 'An electric dipole has charges +q and −q a distance 2a apart. Obtain an expression for the potential at a point on its axis, a distance r from its centre, for r ≫ a, and show that the potential at any point of its equatorial plane is zero. (3 marks)',
    hints: ['Add the potentials of the two charges.'],
    working: [{ title: 'Points', text: 'Diagram; the two distances on the axis; the sum; the approximation; the equatorial case.' }],
    explanation: 'In vector form V = p·r̂/(4πε₀r²).',
    model: [
      { text: 'Labelled diagram: −q and +q, 2a apart, centre O, P on the axis beyond +q at distance r.', marks: 0.5 },
      { text: 'Distances of P: r − a from +q and r + a from −q, so V = (q/4πε₀)[1/(r − a) − 1/(r + a)].', marks: 0.5 },
      { text: 'V = (q/4πε₀) × 2a/(r² − a²) = p/[4πε₀(r² − a²)], with p = 2aq.', marks: 0.5 },
      { text: 'For r ≫ a: V = p/(4πε₀r²).', marks: 0.5 },
      { text: 'A point of the equatorial plane is equally far, say s, from +q and −q.', marks: 0.5 },
      { text: 'So V = kq/s − kq/s = 0.', marks: 0.5 },
    ],
  }),
  long(27, 'conductors', 'medium', {
    prompt: 'State three electrostatic properties of a conductor, giving a reason for each. (3 marks)',
    hints: ['What do the free electrons do until the static state is reached?'],
    working: [{ title: 'Points', text: 'Any three properties, each with its reason.' }],
    explanation: 'Also acceptable: E = σ/ε₀ just outside; a charge-free cavity has no field (shielding).',
    model: [
      { text: 'E = 0 inside the conductor: otherwise its free charges would keep moving.', marks: 1 },
      { text: 'Any excess charge resides on the surface: by Gauss’s law, with E = 0 inside, a closed surface inside encloses no charge.', marks: 1 },
      { text: 'The potential is the same throughout the conductor and on its surface: E = 0 inside and has no part along the surface, so no work is done moving a charge within it.', marks: 1 },
    ],
  }),
  long(28, 'dielectrics', 'medium', {
    prompt: 'Distinguish between polar and non-polar molecules, with one example of each. Explain how a dielectric placed between the plates of a capacitor increases its capacitance. (3 marks)',
    hints: ['Think of the bound surface charges of the polarised slab.'],
    working: [{ title: 'Points', text: 'Polar and non-polar with examples; polarisation; reduced field and V; C = Q/V rises.' }],
    explanation: 'The factor by which C rises is the dielectric constant K = C/C₀.',
    model: [
      { text: 'Polar molecule: the centres of positive and negative charge are apart, a permanent dipole (H₂O or HCl). Non-polar: the centres coincide (O₂ or H₂).', marks: 1 },
      { text: 'In the capacitor’s field the dielectric is polarised (induced dipoles, or permanent ones lined up), leaving bound charges ±σₚ on its faces.', marks: 1 },
      { text: 'Their field opposes the plates’ field, so E and V = Ed fall for the same charge Q; C = Q/V therefore rises, to KC₀.', marks: 1 },
    ],
  }),
  long(29, 'pe-external', 'complex', {
    prompt: 'Show that the potential energy of an electric dipole of moment p in a uniform electric field E is −pE cos θ, θ being the angle between p and E. In which position is the dipole in stable equilibrium? (3 marks)',
    hints: ['Find the work done by an outside torque turning the dipole slowly.'],
    working: [{ title: 'Points', text: 'Torque; work by the outside torque; the zero of energy; result; stable position.' }],
    explanation: 'In vector form U = −p·E.',
    model: [
      { text: 'Torque on the dipole: τ = pE sin θ, tending to turn p towards E.', marks: 0.5 },
      { text: 'Work by an equal and opposite outside torque turning it from θ₀ to θ: W = ∫ pE sin θ dθ = pE(cos θ₀ − cos θ).', marks: 1 },
      { text: 'Taking U = 0 at θ₀ = 90°, the stored energy is U = −pE cos θ.', marks: 1 },
      { text: 'Stable equilibrium at θ = 0 (p along E), where U = −pE is least.', marks: 0.5 },
    ],
  }),
  long(30, 'capacitance', 'complex', {
    prompt: '(a) A parallel-plate capacitor has plates of area A a distance d apart. A slab of dielectric constant K and thickness t (t < d), with the same area as the plates, is placed between them. With the help of a labelled diagram, obtain an expression for its capacitance. [3 marks] (b) Capacitors C₁ = 6 µF, C₂ = 4 µF and C₃ = 8 µF are connected so that C₂ and C₃ are in parallel and the pair is in series with C₁, across a 24 V battery. Find the charge on C₁ and the energy stored in the network. [2 marks] (5 marks)',
    hints: ['(a) Field in each region, then V = Σ E × width.', '(b) C₂ ∥ C₃ = 12 µF; then in series with 6 µF.'],
    working: [{ title: 'Points', text: '(a) diagram, σ, fields, V, C. (b) C₂₃, C_eq, Q, U.' }],
    explanation: '(b) checks: V₁ = 16 V and the pair has 8 V, adding to 24 V.',
    model: [
      { text: '(a) Labelled diagram: plates of area A with +Q and −Q, gap d, the slab of thickness t and constant K, the field E₀ in the air and E₀/K in the slab.', marks: 0.5 },
      { text: 'With ±Q on the plates, σ = Q/A; in the air E₀ = σ/ε₀ = Q/(ε₀A).', marks: 0.5 },
      { text: 'Inside the slab the polarisation reduces the field to E₀/K.', marks: 0.5 },
      { text: 'V = E₀(d − t) + (E₀/K)t = (Q/ε₀A)(d − t + t/K).', marks: 1 },
      { text: 'C = Q/V = ε₀A/(d − t + t/K).', marks: 0.5 },
      { text: '(b) C₂₃ = 4 + 8 = 12 µF.', marks: 0.5 },
      { text: 'C = (6 × 12)/(6 + 12) = 4 µF.', marks: 0.5 },
      { text: 'Charge on C₁ = charge drawn = CV = 4 µF × 24 V = 96 µC.', marks: 0.5 },
      { text: 'Energy stored U = ½CV² = ½ × 4 × 10⁻⁶ × 24² = 1.152 × 10⁻³ J ≈ 1.15 mJ.', marks: 0.5 },
    ],
  }),
  long(31, 'equipotentials', 'complex', {
    prompt: '(a) Two equipotential surfaces close together are at potentials V and V + dV, a perpendicular distance δl apart, dV being the change in potential going along the field (so dV is negative). Show that the size of the electric field between them is −dV/dl, and state the two conclusions this gives about the field. [2 marks] (b) In a region the potential changes only along x, falling steadily from 120 V at x = 0 to 40 V at x = 20 cm. Find the size and direction of the electric field there. [2 marks] (c) Sketch the equipotential surfaces of a single positive point charge, with its field lines. [1 mark] (5 marks)',
    hints: ['(a) Move a unit positive charge from the lower-potential surface to the higher one, against the field.', '(b) E = −ΔV/Δx.'],
    working: [{ title: 'Points', text: '(a) work |E|δl; equals −dV; result; two conclusions. (b) E and direction. (c) sketch.' }],
    explanation: 'The field points from the 120 V side towards the 40 V side.',
    model: [
      { text: '(a) Moving a unit positive charge along the normal from the surface at V + dV (the lower one, as dV < 0) to the one at V, against E, takes work |E|δl.', marks: 0.5 },
      { text: 'That work is the potential difference V − (V + dV) = −dV, so |E| = −dV/dl = |dV|/δl.', marks: 0.5 },
      { text: 'Conclusion 1: E points in the direction in which V decreases fastest.', marks: 0.5 },
      { text: 'Conclusion 2: its size is the change of V per unit distance along the normal to the equipotential.', marks: 0.5 },
      { text: '(b) E = −ΔV/Δx = −(40 − 120)/0.20', marks: 0.5 },
      { text: '= 400 V/m (N/C)', marks: 1 },
      { text: 'along +x, the direction in which V falls.', marks: 0.5 },
      { text: '(c) Concentric spheres (circles in the sketch) centred on the charge, closer together nearer the charge.', marks: 0.5 },
      { text: 'Radial field lines pointing outwards, crossing every equipotential at right angles.', marks: 0.5 },
    ],
  }),
  long(32, 'capacitor-energy', 'complex', {
    prompt: 'A 3 µF capacitor is charged to 150 V and then disconnected from the battery. It is joined, positive plate to positive plate, across an uncharged 2 µF capacitor. Find (i) the common potential difference and (ii) the electrostatic energy lost. (3 marks)',
    hints: ['Charge is conserved; energy is not.', 'U = ½CV² before and after.'],
    working: [{ title: 'Points', text: 'Charge; common V; energies; loss.' }],
    explanation: 'The energy lost goes as heat in the connecting wires and as electromagnetic radiation.',
    model: [
      { text: 'Charge Q = C₁V₁ = 3 µF × 150 V = 450 µC, which is conserved.', marks: 0.5 },
      { text: '(i) V = Q/(C₁ + C₂) = 450 µC/5 µF = 90 V.', marks: 0.5 },
      { text: 'Energy before: ½ × 3 × 10⁻⁶ × 150² = 0.03375 J.', marks: 0.5 },
      { text: 'Energy after: ½ × 5 × 10⁻⁶ × 90² = 0.02025 J.', marks: 0.5 },
      { text: '(ii) Energy lost = 0.03375 − 0.02025 = 0.0135 J (13.5 mJ).', marks: 0.5 },
      { text: 'It is dissipated as heat (and radiation) while the charge flows between the capacitors.', marks: 0.5 },
    ],
  }),
  long(
    33,
    'system-potential',
    'complex',
    {
      prompt: 'Charges of +8 nC and −2 nC are held 15 cm apart in air. Find the two points on the line through them at which the electric potential is zero, giving each one’s distance from the −2 nC charge. (3 marks)',
      hints: ['Between the charges, and beyond the smaller one.', 'k cancels: q₁/r₁ = |q₂|/r₂.'],
      working: [{ title: 'Points', text: 'Condition; the point between; the point beyond.' }],
      explanation: 'No point beyond the +8 nC charge works: there the larger charge is always nearer.',
      model: [
        { text: 'V = 0 where 8/r₁ = 2/r₂, r₁ and r₂ the distances from +8 nC and −2 nC.', marks: 1 },
        { text: 'Between them: r₁ = 15 − r₂, so 8r₂ = 2(15 − r₂), giving r₂ = 3 cm from the −2 nC charge.', marks: 1 },
        { text: 'Beyond the −2 nC charge: r₁ = 15 + r₂, so 8r₂ = 2(15 + r₂), giving r₂ = 5 cm from it.', marks: 1 },
      ],
    },
    ['Take the potential to be zero at infinity.'],
  ),
  mcq(34, 'capacitance', 'entrance', {
    prompt: 'A metal plate of thickness t, with the same area A as the plates, is slipped between the plates of a parallel-plate capacitor whose gap is d (t < d), parallel to them and touching neither. What is the new capacitance? (Entrance)',
    options: [
      { id: 'a', text: 'ε₀A/(d − t)' },
      { id: 'b', text: 'ε₀A/d, unchanged' },
      { id: 'c', text: 'ε₀A/(d + t)' },
      { id: 'd', text: 'It becomes infinite' },
    ],
    answer: 'a',
    hints: ['What is the field inside the metal?'],
    working: [{ title: 'Field-free metal', text: 'E = 0 in the metal, so V = E₀(d − t) and C = ε₀A/(d − t), wherever the plate sits.' }],
    explanation: 'This is the slab formula with K → ∞: d − t + t/K → d − t.',
    errors: [
      { value: 'b', mistake: 'Thought a conductor in the gap changes nothing', why: 'There is no field in the metal, so the gap is in effect shortened.', misconceptionId: 'metal-slab-as-dielectric', key: true },
      { value: 'c', mistake: 'Added the thickness to the gap', why: 'The metal removes t from the field region.', misconceptionId: 'slab-t-over-k-wrong' },
      { value: 'd', mistake: 'Thought the metal shorts the plates', why: 'It touches neither plate, so it does not join them.', misconceptionId: 'metal-slab-as-dielectric' },
    ],
  }),
  order(
    35,
    'capacitor-energy',
    4,
    {
      prompt: 'Entrance (JEE, NEET): put the steps of the derivation of the energy stored in a capacitor of capacitance C carrying charge Q in order.',
      items: [
        { id: 'state', text: 'At some stage the plates hold ±Q′, with a potential difference Q′/C.' },
        { id: 'step', text: 'Moving a further dQ′ from the negative plate to the positive one takes work dW = (Q′/C) dQ′.' },
        { id: 'integral', text: 'Add the work from Q′ = 0 to Q′ = Q: W = Q²/2C.' },
        { id: 'store', text: 'The force is conservative, so this work is stored: U = Q²/2C = ½CV² = ½QV.' },
      ],
      answer: ['state', 'step', 'integral', 'store'],
      hints: ['The potential difference grows as the charge builds up.'],
      working: [{ title: 'Order', text: 'Intermediate state, small step, integral, stored energy.' }],
      explanation: 'CBSE asks only the formula; Entrance papers may ask this derivation or the energy density ½ε₀E² that follows from it.',
      errors: [{ value: 'integral', mistake: 'Integrated with the final voltage V throughout', why: 'V grows from 0 to Q/C; using the final V gives QV, twice too much.', misconceptionId: 'energy-no-half' }],
    },
    true,
  ),
  mcq(36, 'capacitor-energy', 'entrance', {
    prompt: 'An uncharged capacitor is charged fully by a battery of emf V through a resistor, taking charge Q. Which statement is correct? (Entrance)',
    options: [
      { id: 'a', text: 'The battery does work QV, of which half is stored and half becomes heat' },
      { id: 'b', text: 'The battery does work ½QV, all of it stored' },
      { id: 'c', text: 'The battery does work QV, all of it stored' },
      { id: 'd', text: 'The heat produced depends on the resistance, so the stored energy does too' },
    ],
    answer: 'a',
    hints: ['The battery moves Q through its full emf V.'],
    working: [{ title: 'Energy account', text: 'Battery: QV. Stored: ½QV. Heat: QV − ½QV = ½QV, for any resistance.' }],
    explanation: 'A larger resistance only makes the charging slower; the heat is still ½QV.',
    errors: [
      { value: 'b', mistake: 'Took the battery’s work as the stored energy', why: 'The battery pushes every bit of charge through the full V: QV.', misconceptionId: 'battery-work-equals-stored', key: true },
      { value: 'c', mistake: 'Thought no energy is lost', why: 'The capacitor stores only ½QV.', misconceptionId: 'battery-work-equals-stored' },
      { value: 'd', mistake: 'Thought the heat depends on R', why: 'The heat is ½QV whatever R is; R sets only the time taken.', misconceptionId: 'battery-work-equals-stored' },
    ],
  }),
  mcq(37, 'capacitance', 'entrance', {
    prompt: 'The plates of an isolated parallel-plate capacitor, of area A, carry charges +Q and −Q. What is the force with which one plate attracts the other? (Entrance)',
    options: [
      { id: 'a', text: 'Q²/(2ε₀A)' },
      { id: 'b', text: 'Q²/(ε₀A)' },
      { id: 'c', text: 'Q²/(4πε₀A)' },
      { id: 'd', text: 'Zero, since the field outside the capacitor is zero' },
    ],
    answer: 'a',
    hints: ['A plate feels only the other plate’s field, σ/2ε₀.'],
    working: [{ title: 'Field of the other plate', text: '$F = Q\\times\\dfrac{\\sigma}{2\\varepsilon_0} = \\dfrac{Q^2}{2\\varepsilon_0A}$' }],
    explanation: 'The field between the plates, σ/ε₀, is the sum of both plates’ fields; a plate does not push on itself.',
    errors: [
      { value: 'b', mistake: 'Used the whole field between the plates', why: 'Half of σ/ε₀ is the plate’s own field, which exerts no force on it.', misconceptionId: 'plate-force-full-field', key: true },
      { value: 'c', mistake: 'Treated the plates as point charges', why: 'Each plate is a large sheet, with field σ/2ε₀.', misconceptionId: 'plate-force-full-field' },
      { value: 'd', mistake: 'Looked at the field outside', why: 'Each plate sits in the other plate’s field, which is not zero.', misconceptionId: 'plate-force-full-field' },
    ],
  }),
  // Phase B (plan W5): the entrance forms, drawn only by Entrance form, then a board case study drawn by Mixed practice.
  {
    ...common(38, 'combinations', 'medium', 'entrance', 4, JEE_MAIN),
    kind: 'integer',
    prompt: 'A 3 µF and a 6 µF capacitor are joined in series, and the pair is joined in parallel with a 4 µF capacitor. The network is connected across a 30 V battery. What charge, in µC, does the 3 µF capacitor hold?',
    answer: 60,
    unit: 'µC',
    conventions: ['The capacitors start uncharged.', 'Give the answer as a whole number.'],
    hints: ['The 3 µF and 6 µF capacitors in series form one branch across the full 30 V.', 'Capacitors in series carry the same charge.'],
    working: [
      { title: 'Series branch', text: '$\\dfrac{1}{C_s} = \\dfrac{1}{3\\,\\mu\\text{F}} + \\dfrac{1}{6\\,\\mu\\text{F}} = \\dfrac{1}{2\\,\\mu\\text{F}}$, so $C_s = 2\\,\\mu\\text{F}$.' },
      { title: 'Charge on the branch', text: 'The branch has the full 30 V across it: $Q = C_sV = 2\\,\\mu\\text{F}\\times30\\,\\text{V} = 60\\,\\mu\\text{C}$.' },
      { title: 'The 3 µF capacitor', text: 'In series, the 3 µF and 6 µF capacitors carry the same charge: 60 µC (with 20 V across the 3 µF and 10 V across the 6 µF).' },
    ],
    explanation: 'The series branch is 2 µF across 30 V, so each capacitor in it holds 60 µC; the 4 µF capacitor does not change that.',
    errors: [
      { value: 270, mistake: 'Added the series capacitances', why: 'In series the reciprocals add: 3 µF and 6 µF make 2 µF, not 9 µF.', misconceptionId: 'series-adds' },
      { value: 180, mistake: 'Gave the 3 µF capacitor the charge of the whole network', why: 'The battery’s 180 µC splits: 120 µC goes to the 4 µF branch and only 60 µC to the series branch.', misconceptionId: 'mixed-charge-not-split' },
      { value: 90, mistake: 'Put the full 30 V across the 3 µF capacitor', why: 'The 3 µF and 6 µF capacitors share the 30 V; the 3 µF has 20 V across it.', misconceptionId: 'series-same-voltage' },
    ],
  },
  {
    ...common(39, 'capacitance', 'medium', 'entrance', 4, NEET_JEE),
    kind: 'statements',
    prompt: 'A parallel-plate capacitor with air between its plates is charged by a battery. A dielectric slab that fills the gap is then slid in. Read the two statements, then choose.',
    statements: [
      'If the battery was disconnected before the slab went in, the potential difference across the plates falls.',
      'If the battery stays connected while the slab goes in, the charge on the plates stays the same.',
    ],
    answer: 'C',
    conventions: [],
    hints: ['A dielectric that fills the gap multiplies C by K.', 'Which of Q and V is held fixed in each case?'],
    working: [
      { title: 'Statement I', text: 'Disconnected, the charge Q has nowhere to go, so it is fixed. C becomes KC, so $V = Q/KC$ falls by the factor K: true.' },
      { title: 'Statement II', text: 'Connected, the battery holds V fixed. C becomes KC, so $Q = KCV$ rises by the factor K: false.' },
    ],
    explanation: 'Statement I is true and Statement II is false: with the battery connected, the charge grows K times.',
    errors: [
      { value: 'A', mistake: 'Held the charge fixed with the battery connected', why: 'The battery keeps V fixed and supplies more charge as C grows: Q = KCV.', misconceptionId: 'battery-q-fixed' },
      { value: 'B', mistake: 'Held the voltage fixed with the battery disconnected', why: 'With no battery, Q is fixed, so V = Q/C falls when C grows: Statement I is true.', misconceptionId: 'disconnected-v-fixed' },
      { value: 'D', mistake: 'Swapped what stays fixed in the two cases', why: 'Disconnected, Q is fixed and V falls; connected, V is fixed and Q rises.', misconceptionId: 'disconnected-v-fixed' },
    ],
  },
  {
    ...common(40, 'pe-external', 'medium', 'entrance', 4, NEET_JEE),
    kind: 'match',
    prompt: 'A dipole of moment p sits in a uniform electric field E. Match each quantity in List I with its value in List II.',
    listI: [
      { id: 'A', text: 'Potential energy of the dipole with p along E' },
      { id: 'B', text: 'Potential energy of the dipole with p at right angles to E' },
      { id: 'C', text: 'Size of the torque on the dipole with p at right angles to E' },
      { id: 'D', text: 'Work an outside agent does to turn the dipole slowly from along E to opposite to E' },
    ],
    listII: [
      { id: '1', text: '$2pE$' },
      { id: '2', text: '$pE$' },
      { id: '3', text: '$-pE$' },
      { id: '4', text: 'Zero' },
    ],
    options: [
      { id: 'a', pairs: { A: '4', B: '3', C: '2', D: '1' } },
      { id: 'b', pairs: { A: '2', B: '4', C: '3', D: '1' } },
      { id: 'c', pairs: { A: '3', B: '4', C: '2', D: '1' } },
      { id: 'd', pairs: { A: '3', B: '4', C: '1', D: '2' } },
    ],
    answer: 'c',
    conventions: ['The potential energy is taken as zero with p at right angles to E.'],
    hints: ['U = −pE cos θ, and τ = pE sin θ.', 'The agent’s work is U_final − U_initial.'],
    working: [
      { title: 'Energies', text: '$U = -pE\\cos\\theta$: at 0° it is $-pE$ (A–3); at 90° it is zero (B–4).' },
      { title: 'Torque', text: '$\\tau = pE\\sin90^\\circ = pE$ (C–2).' },
      { title: 'Work', text: '$W = U(180^\\circ) - U(0^\\circ) = pE - (-pE) = 2pE$ (D–1).' },
    ],
    explanation: 'A–3, B–4, C–2, D–1: the energy uses cos θ, the torque sin θ, and the work is the rise in energy.',
    errors: [
      { value: 'a', mistake: 'Used sin θ for the energy', why: 'U = −pE cos θ: zero at 90°, −pE at 0°. The sin θ belongs to the torque.', misconceptionId: 'dipole-energy-sin' },
      { value: 'b', mistake: 'Wrote U = +pE cos θ', why: 'With p along E the dipole is stable, so its energy is least: −pE.', misconceptionId: 'dipole-energy-sign' },
      { value: 'd', mistake: 'Swapped the torque and the work', why: 'The torque at 90° is pE sin 90° = pE; the work from 0° to 180° is the energy rise, 2pE.', misconceptionId: 'dipole-energy-sin' },
    ],
  },
  {
    ...common(41, 'conductors', 'complex', 'entrance', 4, JEE_ADV),
    kind: 'multi',
    prompt: 'A metal sphere of radius 10 cm, standing alone in air, carries a charge of +2.0 nC. Which statements are correct?',
    options: [
      { id: 'a', text: 'The potential at its centre is 180 V.' },
      { id: 'b', text: 'The electric field at its centre is zero.' },
      { id: 'c', text: 'The potential at a point 10 cm outside its surface is 45 V.' },
      { id: 'd', text: 'All of its charge sits on its outer surface.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['Take 1/(4πε₀) = 9 × 10⁹ N m² C⁻².', 'The potential is zero far away.'],
    hints: ['Inside a conductor E = 0, so V is the same everywhere in it as at its surface.', 'Outside, the sphere acts like a point charge at its centre: V = kQ/r with r from the centre.'],
    working: [
      { title: 'Surface and centre', text: '$V = \\dfrac{kQ}{R} = \\dfrac{9\\times10^{9}\\times2.0\\times10^{-9}\\,\\text{C}}{0.10\\,\\text{m}} = 180\\,\\text{V}$ at the surface, and the same at the centre since E = 0 inside: (a) and (b) are correct.' },
      { title: 'Outside', text: '10 cm outside the surface is 20 cm from the centre: $V = \\dfrac{9\\times10^{9}\\times2.0\\times10^{-9}}{0.20} = 90\\,\\text{V}$, not 45 V: (c) is wrong.' },
      { title: 'Charge', text: 'In the static state the excess charge of a conductor sits on its surface: (d) is correct.' },
    ],
    explanation: '(a), (b) and (d): the whole sphere is at 180 V with no field inside, and outside V falls as 1/r, giving 90 V at 20 cm.',
    errors: [
      { value: 'c', mistake: 'Used 1/r² for the potential outside', why: 'Potential falls as 1/r: at twice the distance from the centre it is 90 V. 45 V is what 1/r² would give.', misconceptionId: 'sphere-potential-inverse-square' },
      { value: 'a', mistake: 'Took the potential inside as zero because the field is zero', why: 'Zero field means V does not change inside, so V at the centre equals V at the surface, 180 V.', misconceptionId: 'conductor-potential-zero-inside' },
      { value: 'b', mistake: 'Thought a charged conductor has a field inside', why: 'Free electrons move until the field inside the metal is zero.', misconceptionId: 'conductor-field-inside' },
      { value: 'd', mistake: 'Spread the charge through the volume', why: 'With E = 0 inside, Gauss’s theorem leaves no charge inside; it sits on the surface.', misconceptionId: 'conductor-charge-volume' },
    ],
  },
  {
    ...mcq(
      42,
      'capacitance',
      'board',
      {
        case: KEYBOARD,
        prompt: 'What is the capacitance of a key that is not pressed?',
        options: [
          { id: 'a', text: '8.9 × 10⁻¹³ F' },
          { id: 'b', text: '3.2 × 10⁻¹⁹ F' },
          { id: 'c', text: '8.9 × 10⁻⁷ F' },
          { id: 'd', text: '8.9 × 10⁻¹⁶ F' },
        ],
        answer: 'a',
        hints: ['C = ε₀A/d.', '1 mm² = 10⁻⁶ m² and 1 mm = 10⁻³ m.'],
        working: [{ title: 'Parallel plates', text: '$C = \\dfrac{\\varepsilon_0A}{d} = \\dfrac{8.854\\times10^{-12}\\,\\text{F/m}\\times6.0\\times10^{-5}\\,\\text{m}^2}{6.0\\times10^{-4}\\,\\text{m}} = 8.854\\times10^{-13}\\,\\text{F} \\approx 8.9\\times10^{-13}\\,\\text{F}$' }],
        explanation: 'About 0.89 pF: key capacitors are tiny, which is why the circuit senses changes in them rather than their size.',
        errors: [
          { value: 'b', mistake: 'Multiplied by the gap', why: 'C = ε₀A/d: a wider gap gives a smaller capacitance.', misconceptionId: 'c-times-d', key: true },
          { value: 'c', mistake: 'Used the area in mm² as if it were in m²', why: '60 mm² is 6.0 × 10⁻⁵ m².', misconceptionId: 'area-cm2-as-m2' },
          { value: 'd', mistake: 'Used the gap in mm as if it were in m', why: '0.60 mm is 6.0 × 10⁻⁴ m.', misconceptionId: 'area-cm2-as-m2' },
        ],
      },
      [EPS0_NOTE, 'Give the answer to 2 significant figures.'],
    ),
    exams: BOARD,
  },
  {
    ...mcq(43, 'capacitance', 'board', {
      case: KEYBOARD,
      prompt: 'The key is pressed all the way down. What happens to the capacitance and to the charge on the plates?',
      options: [
        { id: 'a', text: 'Both become 4 times as large' },
        { id: 'b', text: 'The capacitance becomes 4 times as large; the charge stays the same' },
        { id: 'c', text: 'Both fall to a quarter' },
        { id: 'd', text: 'The capacitance becomes 4 times as large; the charge falls to a quarter' },
      ],
      answer: 'a',
      hints: ['C = ε₀A/d: what happens to d?', 'The circuit holds V fixed, and Q = CV.'],
      working: [
        { title: 'Capacitance', text: 'The gap falls from 0.60 mm to 0.15 mm, a quarter, so $C = \\varepsilon_0A/d$ becomes 4 times as large.' },
        { title: 'Charge', text: 'V stays 4.0 V, so $Q = CV$ also becomes 4 times as large: the circuit supplies the extra charge.' },
      ],
      explanation: 'With V held fixed, Q follows C: both grow 4 times.',
      errors: [
        { value: 'b', mistake: 'Kept the charge fixed while the voltage is held', why: 'The circuit holds V at 4.0 V, so Q = CV grows with C.', misconceptionId: 'battery-q-fixed', key: true },
        { value: 'c', mistake: 'Made C grow with the gap', why: 'C = ε₀A/d: a smaller gap gives a larger capacitance.', misconceptionId: 'c-times-d' },
        { value: 'd', mistake: 'Took the charge as V/C', why: 'Q = CV, so a larger C at the same V holds more charge.', misconceptionId: 'q-is-c-over-v' },
      ],
    }),
    exams: BOARD,
  },
  {
    ...mcq(
      44,
      'capacitor-energy',
      'board',
      {
        case: KEYBOARD,
        prompt: 'With the key pressed, its capacitance is 3.54 × 10⁻¹² F. How much energy is stored in it at 4.0 V?',
        options: [
          { id: 'a', text: '2.8 × 10⁻¹¹ J' },
          { id: 'b', text: '5.7 × 10⁻¹¹ J' },
          { id: 'c', text: '7.1 × 10⁻¹² J' },
          { id: 'd', text: '3.5 × 10⁻³⁴ J' },
        ],
        answer: 'a',
        hints: ['U = ½CV².'],
        working: [{ title: 'Stored energy', text: '$U = \\tfrac12CV^2 = \\tfrac12\\times3.54\\times10^{-12}\\,\\text{F}\\times(4.0\\,\\text{V})^2 = 2.83\\times10^{-11}\\,\\text{J} \\approx 2.8\\times10^{-11}\\,\\text{J}$' }],
        explanation: 'Half of C times V squared: about 2.8 × 10⁻¹¹ J.',
        errors: [
          { value: 'b', mistake: 'Left out the ½', why: 'The stored energy is ½CV², half of CV².', misconceptionId: 'energy-no-half', key: true },
          { value: 'c', mistake: 'Did not square V', why: 'U = ½CV²: the voltage is squared.', misconceptionId: 'energy-cv-not-squared' },
          { value: 'd', mistake: 'Used Q²C/2', why: 'In terms of charge U = Q²/2C, with C below the line.', misconceptionId: 'energy-q2c-inverted' },
        ],
      },
      ['Give the answer to 2 significant figures.'],
    ),
    exams: BOARD,
  },
];
