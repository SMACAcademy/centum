import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-1 (plan 2C Task 4): qualitative MCQs and assertion–reason items, derivation steps
 * in order, and long answers in the CBSE layout with marks per point (5-mark dipole and Gauss answers in the style of
 * the 2026-27 sample paper), plus entrance-form items on quantisation, the ring and a charge crossing a field.
 * Original wording (ADR 0005). Gauss items stay with the statement and the wire, sheet and shell.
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, exams: ExamTag[] = CBSE, conventions: string[] = []): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, stage === 'entrance' ? 4 : 1, exams),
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

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, conventions: string[] = []): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.', ...conventions],
  ...q,
});

const K_NOTE = 'Take 1/(4πε₀) = 9 × 10⁹ N m² C⁻².';

export const handwritten: Question[] = [
  ar(1, 'charge', {
    assertion: 'A metal rod held in the bare hand shows no charge after it is rubbed with wool.',
    reason: 'The metal and the human body are both conductors, so the charge leaks through the body to the earth.',
    answer: 'A',
    hints: ['What happens to charge on a conductor that touches another conductor?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: held by an insulating handle, the same rod does charge.' }],
    explanation: 'The rod does become charged for an instant; the charge simply does not stay on it.',
    errors: [{ value: 'C', mistake: 'Thought metals cannot be charged at all', why: 'Metals charge on rubbing; the charge leaks away only when there is a conducting path to the earth, so R is true and explains A.', misconceptionId: 'metal-cannot-charge' }],
  }),
  mcq(2, 'charge', 'foundation', {
    prompt: 'Which statement expresses the conservation of charge?',
    options: [
      { id: 'a', text: 'The total charge of an isolated system stays the same' },
      { id: 'b', text: 'The charge on every body stays the same for ever' },
      { id: 'c', text: 'Charged particles can never be created or destroyed' },
      { id: 'd', text: 'Rubbing creates equal amounts of new positive and negative charge' },
    ],
    answer: 'a',
    hints: ['Charge can move from one body to another.'],
    working: [{ title: 'Conservation', text: 'Charge moves between bodies, and particles may be created in equal and opposite pairs, but the total of an isolated system is fixed.' }],
    explanation: 'It is the total of the whole isolated system that is conserved, not the charge of each body.',
    errors: [
      { value: 'b', mistake: 'Applied conservation to each body', why: 'Rubbing changes the charge of each body; only the total stays the same.', misconceptionId: 'conserved-per-body', key: true },
      { value: 'c', mistake: 'Forbade creating charged particles', why: 'Charged particles can be created or destroyed, always in amounts that keep the total.', misconceptionId: 'conservation-forbids-creation' },
      { value: 'd', mistake: 'Thought rubbing makes charge', why: 'Rubbing only moves electrons from one body to the other.', misconceptionId: 'rubbing-creates-charge' },
    ],
  }),
  ar(3, 'superposition', {
    assertion: 'The force between two point charges does not change when a third charge is brought near them.',
    reason: 'By the principle of superposition, each pair of charges interacts as if the other charges were absent.',
    answer: 'A',
    hints: ['Does a third charge change Coulomb’s law for the first pair?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A. The net force on each charge changes, because the third charge adds its own force, but the force between the first two does not.' }],
    explanation: 'The third charge changes the net force on each charge, not the pair force between the other two.',
    errors: [{ value: 'D', mistake: 'Thought the third charge changes the pair force', why: 'Superposition says it adds its own force; the pair force stays as it was, so A is true.', misconceptionId: 'other-charges-change-pair' }],
  }),
  mcq(4, 'coulomb', 'foundation', {
    prompt: 'A 1 µC charge and a 5 µC charge are 10 cm apart in air. How does the force on the 5 µC charge compare with the force on the 1 µC charge?',
    options: [
      { id: 'a', text: 'They are equal in size and opposite in direction' },
      { id: 'b', text: 'The force on the 5 µC charge is 5 times larger' },
      { id: 'c', text: 'The force on the 5 µC charge is 5 times smaller' },
      { id: 'd', text: 'They are equal in size and in the same direction' },
    ],
    answer: 'a',
    hints: ['Coulomb’s law has the product q₁q₂, the same for both.'],
    working: [{ title: 'Third law', text: 'Each feels $F = kq_1q_2/r^2$, along the line joining them and in opposite directions: $\\mathbf F_{12} = -\\mathbf F_{21}$.' }],
    explanation: 'The forces form an action–reaction pair.',
    errors: [
      { value: 'b', mistake: 'Thought the larger charge feels more force', why: 'The product q₁q₂ is the same for both charges.', misconceptionId: 'bigger-charge-bigger-force', key: true },
      { value: 'c', mistake: 'Thought the larger charge feels less force', why: 'Both feel the same size of force.', misconceptionId: 'bigger-charge-bigger-force' },
      { value: 'd', mistake: 'Put both forces the same way', why: 'They act on different charges in opposite directions, like every action–reaction pair.', misconceptionId: 'bigger-charge-bigger-force' },
    ],
  }),
  mcq(5, 'field', 'foundation', {
    prompt: 'An electron is released from rest in a uniform electric field that points to the right. Which way does it start to move?',
    options: [
      { id: 'a', text: 'To the left' },
      { id: 'b', text: 'To the right' },
      { id: 'c', text: 'At right angles to the field' },
      { id: 'd', text: 'It stays at rest, its charge being too small to feel the field' },
    ],
    answer: 'a',
    hints: ['F = qE, and the electron’s q is negative.'],
    working: [{ title: 'Force', text: 'With q = −e, $\\mathbf F = -e\\mathbf E$ points opposite to E: to the left.' }],
    explanation: 'A positive charge moves along E; a negative one against it.',
    errors: [
      { value: 'b', mistake: 'Took the force on the electron along E', why: 'The electron’s charge is negative, so F = qE points against E.', misconceptionId: 'electron-moves-along-e', key: true },
      { value: 'c', mistake: 'Moved it across the field', why: 'In an electric field the force is along the field line, here to the left.', misconceptionId: 'lines-are-paths' },
      { value: 'd', mistake: 'Thought an electron is too small to be pushed', why: 'Every charge in a field feels F = qE; for an electron that gives a huge acceleration.', misconceptionId: 'tiny-charge-no-force' },
    ],
  }),
  ar(6, 'field', {
    assertion: 'Two electric field lines can never cross each other.',
    reason: 'The electric field at a point has only one direction.',
    answer: 'A',
    hints: ['What does the tangent to a field line show?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: at a crossing the two tangents would give two directions of E.' }],
    explanation: 'The tangent to a field line is along E, so lines through one point would need two fields there.',
    errors: [{ value: 'D', mistake: 'Thought lines can cross where the field is strong', why: 'A strong field shows as crowded lines; they still never cross, so A is true.', misconceptionId: 'lines-cross' }],
  }),
  mcq(7, 'superposition', 'practice', {
    prompt: 'Four equal charges +Q sit at the corners of a square, and a charge +q is placed at its centre. What is the net force on +q?',
    options: [
      { id: 'a', text: 'Zero' },
      { id: 'b', text: '4 times the force of one corner charge' },
      { id: 'c', text: '2 times the force of one corner charge, towards a side' },
      { id: 'd', text: '√2 times the force of one corner charge' },
    ],
    answer: 'a',
    hints: ['Pair each corner with the corner opposite it.'],
    working: [{ title: 'Pairs', text: 'Opposite corners are the same distance from the centre and push +q in opposite directions along the diagonal: each pair cancels.' }],
    explanation: 'By symmetry the four pushes cancel in pairs.',
    errors: [
      { value: 'b', mistake: 'Added the four forces as numbers', why: 'They point along the two diagonals, in opposite directions in pairs.', misconceptionId: 'scalar-sum', key: true },
      { value: 'c', mistake: 'Added two neighbouring forces only', why: 'Every corner pushes on +q; the opposite corners cancel the neighbours’ pushes.', misconceptionId: 'one-force-only' },
      { value: 'd', mistake: 'Combined two forces at 90° and stopped', why: 'The other two corners give an equal and opposite pair.', misconceptionId: 'parallelogram-wrong-angle' },
    ],
  }),
  ar(8, 'field', {
    assertion: 'The electric field of a charge at a point depends on the size of the test charge placed there to measure it.',
    reason: 'The electric field is defined as the force per unit charge, E = F/q₀.',
    answer: 'D',
    hints: ['If q₀ doubles, what happens to F, and to F/q₀?'],
    working: [{ title: 'Judge each', text: 'R is true. A is false: doubling q₀ doubles F, so F/q₀ does not change. The field belongs to the source charge and the point.' }],
    explanation: 'A small test charge is used only so that it does not disturb the charges that make the field.',
    errors: [{ value: 'A', mistake: 'Thought the field changes with the test charge', why: 'F is proportional to q₀, so F/q₀ is the same for every test charge: A is false.', misconceptionId: 'field-depends-on-test-charge' }],
  }),
  mcq(9, 'flux', 'foundation', {
    prompt: 'A flat surface is held in a uniform electric field. When is the flux through it zero?',
    options: [
      { id: 'a', text: 'When the field runs along the surface, at 90° to its normal' },
      { id: 'b', text: 'When the field is along the normal to the surface' },
      { id: 'c', text: 'When the field makes 45° with the surface' },
      { id: 'd', text: 'Never: the flux through a surface in a field cannot be zero' },
    ],
    answer: 'a',
    hints: ['Φ = EA cos θ, θ between E and the normal.'],
    working: [{ title: 'cos 90°', text: 'With θ = 90°, $\\Phi = EA\\cos90^\\circ = 0$: no field line crosses the surface.' }],
    explanation: 'Flux counts field lines crossing the surface; a grazing field crosses none.',
    errors: [
      { value: 'b', mistake: 'Measured θ from the surface', why: 'Along the normal the flux is greatest, EA.', misconceptionId: 'angle-with-surface', key: true },
      { value: 'c', mistake: 'Chose a middle angle', why: 'At 45° the flux is EA cos 45°, not zero.', misconceptionId: 'grazing-maximum' },
      { value: 'd', mistake: 'Thought a field always gives flux', why: 'A field along the surface gives none.', misconceptionId: 'flux-is-flow' },
    ],
  }),
  ar(10, 'flux', {
    assertion: 'The electric flux through a surface can be negative.',
    reason: 'Φ = EA cos θ, and cos θ is negative when the field makes more than 90° with the chosen normal.',
    answer: 'A',
    hints: ['Which way does the normal point, and where does the field go in?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: a field entering through the face the normal leaves gives θ > 90° and negative flux.' }],
    explanation: 'For a closed surface the normal is outward, so flux in is negative and flux out positive.',
    errors: [{ value: 'D', mistake: 'Thought flux can never be negative', why: 'With θ > 90°, cos θ < 0, so A is true.', misconceptionId: 'flux-always-positive' }],
  }),
  mcq(11, 'dipole', 'practice', {
    prompt: 'At a large distance r on the axis of a short dipole the field is E. What is it at a distance 2r on the same axis?',
    options: [
      { id: 'a', text: 'E/8' },
      { id: 'b', text: 'E/4' },
      { id: 'c', text: 'E/2' },
      { id: 'd', text: 'Zero, since the two charges cancel far away' },
    ],
    answer: 'a',
    hints: ['Far away, a dipole’s field goes as 1/r³.'],
    working: [{ title: 'Ratio', text: '$E \\propto 1/r^3$, so doubling r divides E by $2^3 = 8$.' }],
    explanation: 'The two charges’ fields nearly cancel far away, so the dipole’s field falls faster than a single charge’s.',
    errors: [
      { value: 'b', mistake: 'Used 1/r², as for a point charge', why: 'The dipole’s field falls as 1/r³.', misconceptionId: 'dipole-inverse-square', key: true },
      { value: 'c', mistake: 'Used 1/r', why: 'The dipole’s field falls as 1/r³.', misconceptionId: 'dipole-inverse-square' },
      { value: 'd', mistake: 'Took zero total charge to mean zero field', why: 'The charges are at different places; far away their fields nearly, but not exactly, cancel.', misconceptionId: 'zero-net-charge-zero-field' },
    ],
  }),
  ar(12, 'dipole', {
    assertion: 'The total charge of an electric dipole is zero.',
    reason: 'Far from a dipole, its field falls off as 1/r³.',
    answer: 'B',
    hints: ['Both may be true; does R explain A?'],
    working: [{ title: 'Judge each', text: 'A is true: +q + (−q) = 0. R is true too, but it is a result about the field, not the reason the total charge is zero.' }],
    explanation: 'The zero total charge is the definition of a dipole; the 1/r³ field follows from the charges being apart.',
    errors: [{ value: 'A', mistake: 'Took R as the explanation of A', why: 'The 1/r³ fall-off does not explain why the charges add to zero; it comes from their being at different places.', misconceptionId: 'zero-net-charge-zero-field' }],
  }),
  mcq(13, 'dipole-torque', 'practice', {
    prompt: 'In which position is a dipole in a uniform electric field in stable equilibrium?',
    options: [
      { id: 'a', text: 'With p along E (θ = 0°)' },
      { id: 'b', text: 'With p opposite to E (θ = 180°)' },
      { id: 'c', text: 'With p at right angles to E (θ = 90°)' },
      { id: 'd', text: 'In every position, since the net force is zero' },
    ],
    answer: 'a',
    hints: ['Where is the torque zero, and which way does a small turn push it back?'],
    working: [{ title: 'Stability', text: 'τ = pE sin θ is zero at 0° and 180°. Turned a little from 0°, the torque turns p back towards E: stable. From 180° it turns p further away: unstable.' }],
    explanation: 'A free dipole lines up with the field.',
    errors: [
      { value: 'b', mistake: 'Chose the unstable position', why: 'At 180° the torque is zero, but any small turn grows.', misconceptionId: 'torque-turns-away', key: true },
      { value: 'c', mistake: 'Chose the position of largest torque', why: 'At 90° the torque is pE, the most: far from equilibrium.', misconceptionId: 'equilibrium-at-max-torque' },
      { value: 'd', mistake: 'Thought no net force means equilibrium', why: 'There is still a torque except at 0° and 180°.', misconceptionId: 'forces-cancel-no-torque' },
    ],
  }),
  ar(14, 'dipole-torque', {
    assertion: 'A dipole placed in a uniform electric field feels a torque but no net force.',
    reason: 'The forces qE and −qE on its two charges are equal and opposite and act at different points.',
    answer: 'A',
    hints: ['What do two equal, opposite forces not on one line make?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: the forces cancel as a sum but form a couple.' }],
    explanation: 'In a non-uniform field the two forces differ, so there is a net force as well.',
    errors: [{ value: 'C', mistake: 'Thought equal and opposite forces cannot turn the dipole', why: 'Acting at different points, they form a couple; R is true and explains A.', misconceptionId: 'forces-cancel-no-torque' }],
  }),
  mcq(15, 'gauss-law', 'foundation', {
    prompt: 'A point charge sits at the centre of a Gaussian sphere. The sphere’s radius is doubled. What happens to the electric flux through it?',
    options: [
      { id: 'a', text: 'It stays the same' },
      { id: 'b', text: 'It doubles' },
      { id: 'c', text: 'It becomes four times as large' },
      { id: 'd', text: 'It falls to a quarter' },
    ],
    answer: 'a',
    hints: ['Gauss’s theorem: Φ = q/ε₀.'],
    working: [{ title: 'Flux', text: 'The field falls to a quarter, the area grows four times: $\\Phi = q/\\varepsilon_0$ is unchanged.' }],
    explanation: 'The flux depends only on the charge enclosed.',
    errors: [
      { value: 'b', mistake: 'Made the flux grow with the radius', why: 'Φ = q/ε₀, whatever the size.', misconceptionId: 'flux-depends-on-size', key: true },
      { value: 'c', mistake: 'Counted the larger area but not the weaker field', why: 'E falls as 1/r² while the area grows as r².', misconceptionId: 'flux-depends-on-size' },
      { value: 'd', mistake: 'Counted the weaker field but not the larger area', why: 'The area grows four times as the field falls four times.', misconceptionId: 'flux-depends-on-size' },
    ],
  }),
  ar(16, 'gauss-law', {
    assertion: 'The net electric flux out of a closed surface is q/ε₀, whatever the shape of the surface, q being the charge inside.',
    reason: 'The electric field at points of a Gaussian surface is due only to the charges inside it.',
    answer: 'C',
    hints: ['Does a charge outside the surface have a field on it?'],
    working: [{ title: 'Judge each', text: 'A is true: that is Gauss’s theorem. R is false: charges outside also have a field on the surface; they just add nothing to the net flux.' }],
    explanation: 'All charges make the field; only the charges inside decide the net flux.',
    errors: [{ value: 'A', mistake: 'Thought outside charges have no field on the surface', why: 'Their field is there; their lines enter and leave, so their net flux is zero. R is false.', misconceptionId: 'outside-field-ignored' }],
  }),
  mcq(17, 'gauss-applications', 'foundation', {
    prompt: 'How does the electric field of a large, uniformly charged plane sheet depend on the distance from it, away from its edges?',
    options: [
      { id: 'a', text: 'It does not depend on the distance' },
      { id: 'b', text: 'It falls as 1/r' },
      { id: 'c', text: 'It falls as 1/r²' },
      { id: 'd', text: 'It grows with the distance' },
    ],
    answer: 'a',
    hints: ['Gauss’s theorem with a cylinder through the sheet: 2EA = σA/ε₀.'],
    working: [{ title: 'Sheet', text: '$E = \\sigma/2\\varepsilon_0$: no distance appears.' }],
    explanation: 'Moving away, you see more of the sheet at a slant: the two effects balance exactly for an infinite sheet.',
    errors: [
      { value: 'b', mistake: 'Gave the sheet a line charge’s field', why: '1/r belongs to a long wire; a sheet’s field is σ/2ε₀.', misconceptionId: 'sheet-depends-on-distance', key: true },
      { value: 'c', mistake: 'Gave the sheet a point charge’s field', why: 'An infinite sheet’s field does not fall off at all.', misconceptionId: 'sheet-depends-on-distance' },
      { value: 'd', mistake: 'Made the field grow with distance', why: 'It is the same at every distance.', misconceptionId: 'sheet-depends-on-distance' },
    ],
  }),
  ar(18, 'gauss-applications', {
    assertion: 'The electric field everywhere inside a uniformly charged thin spherical shell is zero.',
    reason: 'A concentric Gaussian sphere drawn inside the shell encloses no charge, and by symmetry the field on it would have the same size everywhere.',
    answer: 'A',
    hints: ['What does Gauss’s theorem give for the flux through that sphere?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R explains A: E × 4πr² = 0, so E = 0 for every r < R.' }],
    explanation: 'This is why a charged metal sphere has no field inside it.',
    errors: [{ value: 'D', mistake: 'Thought the field inside is not zero', why: 'With no charge enclosed and E the same all over the Gaussian sphere, E must be zero: A is true.', misconceptionId: 'shell-inside-nonzero' }],
  }),
  mcq(19, 'continuous', 'foundation', {
    prompt: 'What is the SI unit of surface charge density σ?',
    options: [
      { id: 'a', text: 'C/m²' },
      { id: 'b', text: 'C/m' },
      { id: 'c', text: 'C/m³' },
      { id: 'd', text: 'C m²' },
    ],
    answer: 'a',
    hints: ['σ = ΔQ/ΔS.'],
    working: [{ title: 'Unit', text: 'Charge per unit area: coulomb per square metre.' }],
    explanation: 'λ is in C/m, σ in C/m² and ρ in C/m³.',
    errors: [
      { value: 'b', mistake: 'Gave the unit of λ', why: 'C/m is charge per unit length.', misconceptionId: 'density-units', key: true },
      { value: 'c', mistake: 'Gave the unit of ρ', why: 'C/m³ is charge per unit volume.', misconceptionId: 'density-units' },
      { value: 'd', mistake: 'Multiplied by the area', why: 'σ is charge divided by area.', misconceptionId: 'density-multiplied' },
    ],
  }),
  order(20, 'dipole', 3, {
    prompt: 'Put the steps of the derivation of the electric field on the axis of a dipole in order.',
    items: [
      { id: 'diagram', text: 'Place −q and +q a distance 2a apart, with P on the axis at distance r from the centre, on the side of +q.' },
      { id: 'fields', text: 'Write the field of +q at P, kq/(r − a)², along p, and of −q, kq/(r + a)², against p.' },
      { id: 'subtract', text: 'They lie on one line, so subtract: E = kq[1/(r − a)² − 1/(r + a)²] = 4kqar/(r² − a²)².' },
      { id: 'moment', text: 'Put p = q × 2a: E = 2kpr/(r² − a²)², along p.' },
      { id: 'far', text: 'For r ≫ a, (r² − a²)² ≈ r⁴, so E = 2kp/r³.' },
    ],
    answer: ['diagram', 'fields', 'subtract', 'moment', 'far'],
    hints: ['Start from the picture, end with the far-away form.'],
    working: [{ title: 'Order', text: 'Diagram, the two fields, their difference, the moment p, the limit r ≫ a.' }],
    explanation: 'The approximation comes last: the exact result is needed first.',
    errors: [{ value: 'far', mistake: 'Took the limit r ≫ a before combining the fields', why: 'With r ≫ a too early, the two fields look equal and the difference is lost.', misconceptionId: 'far-formula-near' }],
  }),
  order(21, 'gauss-applications', 3, {
    prompt: 'Put the steps of finding the field of a long straight line charge by Gauss’s theorem in order.',
    items: [
      { id: 'symmetry', text: 'By symmetry the field is radial and depends only on the distance r from the wire.' },
      { id: 'surface', text: 'Take a cylinder of radius r and length l, coaxial with the wire, as the Gaussian surface.' },
      { id: 'flux', text: 'The flux through the flat ends is zero; through the curved side it is E × 2πrl.' },
      { id: 'charge', text: 'The charge enclosed is λl.' },
      { id: 'result', text: 'Gauss’s theorem: E × 2πrl = λl/ε₀, so E = λ/(2πε₀r).' },
    ],
    answer: ['symmetry', 'surface', 'flux', 'charge', 'result'],
    hints: ['The Gaussian surface is chosen to match the symmetry.'],
    working: [{ title: 'Order', text: 'Symmetry, surface, flux, charge enclosed, result.' }],
    explanation: 'Without the symmetry, E could not be taken outside the flux integral.',
    errors: [{ value: 'surface', mistake: 'Chose the surface before the symmetry', why: 'The surface is picked so that E is normal and constant on it, which needs the symmetry first.', misconceptionId: 'gauss-surface-without-symmetry' }],
  }),
  order(22, 'dipole-torque', 2, {
    prompt: 'Put the steps of the derivation of the torque on a dipole in a uniform field in order.',
    items: [
      { id: 'forces', text: 'The forces on +q and −q are qE along E and qE against E.' },
      { id: 'net', text: 'Their sum is zero, so there is no net force in a uniform field.' },
      { id: 'arm', text: 'They form a couple whose arm is the perpendicular distance between them, 2a sin θ.' },
      { id: 'torque', text: 'τ = qE × 2a sin θ = pE sin θ, or τ = p × E.' },
    ],
    answer: ['forces', 'net', 'arm', 'torque'],
    hints: ['Forces first, then their sum, then their moment.'],
    working: [{ title: 'Order', text: 'Forces, net force zero, arm of the couple, torque.' }],
    explanation: 'The torque of a couple is one force times the arm, the same about any point.',
    errors: [{ value: 'arm', mistake: 'Used the full length 2a as the arm', why: 'The arm is the perpendicular distance between the forces, 2a sin θ.', misconceptionId: 'arm-full-length' }],
  }),
  long(23, 'charge', 'medium', {
    prompt: 'Distinguish between conductors and insulators, giving one example of each, and explain why a nylon comb gets charged on combing dry hair but a steel spoon held in the hand does not when rubbed. (2 marks)',
    hints: ['Think of which charges can move in each material.'],
    working: [{ title: 'Points', text: 'Conductor; insulator; the comb; the spoon.' }],
    explanation: 'The spoon does charge for an instant, but the charge leaks away.',
    model: [
      { text: 'A conductor lets charge move through it freely, so charge spreads over its surface; example: copper (or the human body).', marks: 0.5 },
      { text: 'An insulator does not let charge move, so charge stays where it is put; example: nylon (or glass).', marks: 0.5 },
      { text: 'The comb is an insulator: the charge from rubbing stays on it.', marks: 0.5 },
      { text: 'The spoon and the body are conductors: its charge leaks through the hand to the earth.', marks: 0.5 },
    ],
  }),
  long(24, 'field', 'medium', {
    prompt: 'State four properties of electric field lines. (2 marks)',
    hints: ['Where they start and end; crossing; loops; density.'],
    working: [{ title: 'Points', text: 'Any four properties, half a mark each.' }],
    explanation: 'Each property comes with a reason in a longer answer.',
    model: [
      { text: 'They start on positive charges and end on negative charges (or at infinity).', marks: 0.5 },
      { text: 'Two field lines never cross, since E has one direction at a point.', marks: 0.5 },
      { text: 'Electrostatic field lines never form closed loops.', marks: 0.5 },
      { text: 'They are crowded where the field is strong and spread out where it is weak; the tangent at a point gives the direction of E.', marks: 0.5 },
    ],
  }),
  long(25, 'gauss-applications', 'complex', {
    prompt: 'Using Gauss’s theorem, obtain the electric field at a distance r from an infinitely long straight wire with a uniform linear charge density λ. Sketch how the field varies with r. (3 marks)',
    hints: ['Take a coaxial cylinder as the Gaussian surface.'],
    working: [{ title: 'Points', text: 'Symmetry; Gaussian surface; flux; charge; result; graph.' }],
    explanation: 'The result holds near the middle of a long wire, away from its ends.',
    model: [
      { text: 'By symmetry, E is radial and has the same size at every point at distance r.', marks: 0.5 },
      { text: 'Gaussian surface: a coaxial cylinder of radius r and length l (diagram).', marks: 0.5 },
      { text: 'Flux through the ends is zero; through the curved side E × 2πrl.', marks: 0.5 },
      { text: 'Charge enclosed λl; Gauss: E × 2πrl = λl/ε₀.', marks: 0.5 },
      { text: 'E = λ/(2πε₀r), radially outward for λ > 0.', marks: 0.5 },
      { text: 'Graph: E against r is a falling curve, E ∝ 1/r.', marks: 0.5 },
    ],
  }),
  long(26, 'dipole', 'complex', {
    prompt: 'Derive an expression for the electric field at a point on the equatorial line of an electric dipole, and state its direction. What does it become far from the dipole? (3 marks)',
    hints: ['Both charges are √(r² + a²) from the point.'],
    working: [{ title: 'Points', text: 'Diagram; equal fields; components; resultant; direction; far form.' }],
    explanation: 'The equatorial field is half the axial field at the same large distance.',
    model: [
      { text: 'Diagram: −q and +q, 2a apart, with P on the perpendicular bisector at distance r from the centre.', marks: 0.5 },
      { text: 'Each charge gives a field of size kq/(r² + a²) at P.', marks: 0.5 },
      { text: 'Components along OP cancel; components parallel to the axis add, each with cos θ = a/√(r² + a²).', marks: 0.5 },
      { text: 'E = 2kqa/(r² + a²)^{3/2} = kp/(r² + a²)^{3/2}.', marks: 0.5 },
      { text: 'Its direction is opposite to p (from the +q end towards the −q end).', marks: 0.5 },
      { text: 'For r ≫ a, E = kp/r³.', marks: 0.5 },
    ],
  }),
  long(
    27,
    'superposition',
    'complex',
    {
      prompt: 'Charges of +2 µC each are placed at two corners B and C of an equilateral triangle ABC of side 30 cm in air. Find the net force on a charge of +1 µC placed at the third corner A, with its direction. (3 marks)',
      hints: ['Each force is kq₁q₂/a²; the two pushes are 60° apart.'],
      working: [{ title: 'Points', text: 'Each force; angle; resultant; direction.' }],
      explanation: 'Equal forces at 60° add to √3 times one of them.',
      model: [
        { text: 'Force from each: F = 9 × 10⁹ × 2 × 10⁻⁶ × 1 × 10⁻⁶ / (0.3)² = 0.2 N.', marks: 1 },
        { text: 'Both are repulsions along BA and CA, which make 60° with each other.', marks: 0.5 },
        { text: 'F_net = √(F² + F² + 2F² cos 60°) = √3 F = 1.732 × 0.2 ≈ 0.35 N.', marks: 1 },
        { text: 'Direction: along the line from the midpoint of BC through A, away from BC.', marks: 0.5 },
      ],
    },
    [K_NOTE, 'Take √3 = 1.732.'],
  ),
  long(
    28,
    'dipole',
    'complex',
    {
      prompt: '(a) Define electric dipole moment and give its SI unit. (b) Derive an expression for the electric field on the axis of a dipole at a distance r from its centre, and simplify it for r ≫ a. (c) A dipole of moment p is placed in a uniform field E with p at angle θ to E. Obtain the torque on it, and state when it is greatest and when it is zero. (5 marks)',
      hints: ['p = q × 2a from −q to +q.', 'τ = qE × 2a sin θ.'],
      working: [{ title: 'Points', text: 'Definition; axial derivation; far form; torque; extremes.' }],
      explanation: 'CBSE often pairs the dipole’s field with the torque in one long answer.',
      model: [
        { text: '(a) p = q × 2a, directed from −q to +q; SI unit C m.', marks: 0.5 },
        { text: '(b) Diagram; fields at P: kq/(r − a)² along p from +q and kq/(r + a)² against p from −q.', marks: 1 },
        { text: '(b) E = kq[1/(r − a)² − 1/(r + a)²] = 2kpr/(r² − a²)², along p.', marks: 1 },
        { text: '(b) For r ≫ a: E = 2kp/r³.', marks: 0.5 },
        { text: '(c) Forces qE and −qE: net force zero; they form a couple of arm 2a sin θ.', marks: 0.5 },
        { text: '(c) τ = qE × 2a sin θ = pE sin θ (τ = p × E).', marks: 1 },
        { text: '(c) Greatest, pE, at θ = 90°; zero at θ = 0° and 180°.', marks: 0.5 },
      ],
    },
  ),
  long(
    29,
    'gauss-applications',
    'complex',
    {
      prompt: '(a) State Gauss’s theorem in electrostatics. (b) Using it, find the electric field of a uniformly charged infinite plane sheet of surface charge density σ. (c) Find the field of a uniformly charged thin spherical shell of radius R and charge q at a point (i) outside and (ii) inside it, and sketch E against r. (5 marks)',
      hints: ['(b) A cylinder through the sheet. (c) Concentric Gaussian spheres.'],
      working: [{ title: 'Points', text: 'Statement; sheet; shell outside; shell inside; graph.' }],
      explanation: 'These are the applications CBSE asks; each begins with the symmetry and the Gaussian surface.',
      model: [
        { text: '(a) The electric flux through any closed surface is 1/ε₀ times the net charge enclosed: ∮E·dS = q/ε₀.', marks: 1 },
        { text: '(b) By symmetry E is normal to the sheet; a cylinder through it with end faces of area A gives flux 2EA.', marks: 0.5 },
        { text: '(b) Charge enclosed σA: 2EA = σA/ε₀, so E = σ/2ε₀, independent of the distance.', marks: 1 },
        { text: '(c)(i) A concentric sphere of radius r > R: E × 4πr² = q/ε₀, so E = q/(4πε₀r²).', marks: 1 },
        { text: '(c)(ii) A sphere of radius r < R encloses no charge: E × 4πr² = 0, so E = 0.', marks: 1 },
        { text: '(c) Graph: E = 0 up to r = R, then falling as 1/r².', marks: 0.5 },
      ],
    },
  ),
  long(
    30,
    'field',
    'complex',
    {
      prompt: 'Point charges of +4 µC and +1 µC are fixed 30 cm apart in air. (i) Find the point on the line joining them where the electric field is zero. (ii) Find the size of the field at the midpoint of the line. (3 marks)',
      hints: ['(i) Like charges: between them, nearer the smaller one.', '(ii) At the midpoint the two fields oppose.'],
      working: [{ title: 'Points', text: 'Condition; position; the two fields at the midpoint; their difference.' }],
      explanation: 'Between like charges the fields point opposite ways, so they can cancel.',
      model: [
        { text: '(i) At distance x from the +1 µC charge: k(1 µC)/x² = k(4 µC)/(30 − x)², so (30 − x)/x = 2.', marks: 1 },
        { text: '(i) x = 10 cm from the +1 µC charge, 20 cm from the +4 µC charge.', marks: 0.5 },
        { text: '(ii) At 15 cm: E from +4 µC = 9 × 10⁹ × 4 × 10⁻⁶/(0.15)² = 1.6 × 10⁶ N/C; from +1 µC, 4 × 10⁵ N/C.', marks: 1 },
        { text: '(ii) They oppose: E = 1.6 × 10⁶ − 0.4 × 10⁶ = 1.2 × 10⁶ N/C, pointing towards the +1 µC charge.', marks: 0.5 },
      ],
    },
    [K_NOTE],
  ),
  mcq(
    31,
    'quantisation',
    'entrance',
    {
      prompt: 'A neutral metal sphere is given a charge of −8 × 10⁻¹⁵ C. How many electrons has it gained?',
      options: [
        { id: 'a', text: '5 × 10⁴' },
        { id: 'b', text: '2 × 10⁻⁵' },
        { id: 'c', text: '5 × 10⁻²' },
        { id: 'd', text: '1.28 × 10⁻³³' },
      ],
      answer: 'a',
      hints: ['n = |q|/e.'],
      working: [{ title: 'Count', text: '$n = \\dfrac{8\\times10^{-15}}{1.6\\times10^{-19}} = 5\\times10^{4}$' }],
      explanation: 'A negative charge means electrons were added.',
      errors: [
        { value: 'b', mistake: 'Divided e by q', why: 'n = q/e.', misconceptionId: 'n-inverted', key: true },
        { value: 'c', mistake: 'Took the charge as if it were in µC', why: 'The charge is given in coulombs.', misconceptionId: 'microcoulomb-as-coulomb' },
        { value: 'd', mistake: 'Multiplied q by e', why: 'Charge = ne, so divide q by e.', misconceptionId: 'n-inverted' },
      ],
    },
    ENTRANCE,
    ['Take e = 1.6 × 10⁻¹⁹ C.'],
  ),
  mcq(
    32,
    'beyond',
    'entrance',
    {
      prompt: 'At what distance from its centre, along its axis, is the electric field of a uniformly charged ring of radius R the greatest?',
      options: [
        { id: 'a', text: 'R/√2' },
        { id: 'b', text: 'At the centre' },
        { id: 'c', text: 'R' },
        { id: 'd', text: '√2 R' },
      ],
      answer: 'a',
      hints: ['Set dE/dx = 0 for E = kQx/(R² + x²)^{3/2}.'],
      working: [{ title: 'Maximum', text: '$\\dfrac{d}{dx}\\left[\\dfrac{x}{(R^2 + x^2)^{3/2}}\\right] = 0 \\Rightarrow R^2 + x^2 = 3x^2 \\Rightarrow x = R/\\sqrt2$' }],
      explanation: 'The field is zero at the centre, rises to its maximum at R/√2 and then falls off.',
      errors: [
        { value: 'b', mistake: 'Put the maximum at the centre', why: 'At the centre opposite elements cancel: E = 0.', misconceptionId: 'ring-centre-greatest', key: true },
        { value: 'c', mistake: 'Guessed x = R', why: 'The derivative vanishes where 2x² = R².', misconceptionId: 'ring-power-wrong' },
        { value: 'd', mistake: 'Inverted the root', why: 'R² + x² = 3x² gives x² = R²/2.', misconceptionId: 'ring-power-wrong' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    33,
    'beyond',
    'entrance',
    {
      prompt: 'An electron crosses a region of uniform electric field at right angles to the field and is deflected sideways by y. If its entry speed is doubled, what is the sideways deflection over the same length of field?',
      options: [
        { id: 'a', text: 'y/4' },
        { id: 'b', text: 'y/2' },
        { id: 'c', text: '2y' },
        { id: 'd', text: 'y' },
      ],
      answer: 'a',
      hints: ['y = eEL²/(2mv²).'],
      working: [{ title: 'Ratio', text: '$y \\propto 1/v^2$: doubling v quarters y, since the electron spends half the time in the field.' }],
      explanation: 'Half the time across the field, and the shift goes as the square of the time.',
      errors: [
        { value: 'b', mistake: 'Took y ∝ 1/v', why: 'The shift is ½at², and t = L/v is squared.', misconceptionId: 'deflection-uses-v', key: true },
        { value: 'c', mistake: 'Made a faster electron bend more', why: 'A faster electron spends less time in the field.', misconceptionId: 'deflection-uses-v' },
        { value: 'd', mistake: 'Thought the speed along the field does not matter', why: 'It sets the time spent between the plates.', misconceptionId: 'deflection-uses-v' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    34,
    'gauss-law',
    'entrance',
    {
      prompt: 'A point charge q sits exactly at one corner of a cube. What is the electric flux through the whole surface of the cube?',
      options: [
        { id: 'a', text: 'q/8ε₀' },
        { id: 'b', text: 'q/ε₀' },
        { id: 'c', text: 'q/6ε₀' },
        { id: 'd', text: 'q/24ε₀' },
      ],
      answer: 'a',
      hints: ['Eight such cubes, meeting at the corner, would enclose the charge completely.'],
      working: [{ title: 'Symmetry', text: 'Eight cubes round the corner together enclose q and pass q/ε₀; each passes a share of $q/8\\varepsilon_0$.' }],
      explanation: 'Only an eighth of the charge’s field lines pass through this cube.',
      errors: [
        { value: 'b', mistake: 'Counted the whole flux of the charge', why: 'The charge is not enclosed by this one cube; it sits on its corner.', misconceptionId: 'face-gets-total', key: true },
        { value: 'c', mistake: 'Used the share of one face of a cube centred on the charge', why: 'q/6ε₀ is for a charge at the centre, through one face.', misconceptionId: 'face-gets-total' },
        { value: 'd', mistake: 'Gave the flux through one far face', why: 'Each of the three far faces passes q/24ε₀; the question asks for the whole cube.', misconceptionId: 'face-gets-total' },
      ],
    },
    ENTRANCE,
  ),
];
