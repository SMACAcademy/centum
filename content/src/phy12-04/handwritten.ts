import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-4 (plan 2B Task 5): qualitative MCQs and assertion–reason items, derivations in
 * order, and long answers in the CBSE layout with marks per point, plus entrance-form items on charge motion in B
 * and the solenoid. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
const AXES = 'The page is the x–y plane, with x to the right and y up the page; ⊙ means out of the page and ⊗ into it. Current is conventional current.';
const MU0 = 'Take μ₀ = 4π × 10⁻⁷ T m/A.';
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

type Static = 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks';

const ar = (k: number, conceptId: string, q: Omit<ArQuestion, Static | 'prompt' | 'conventions'>, exams: ExamTag[] = BOARD_NEET): ArQuestion => ({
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, Static | 'conventions'>, exams: ExamTag[] = CBSE, conventions: string[] = []): McqQuestion => {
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

const order = (k: number, conceptId: string, marks: number, q: Omit<OrderQuestion, Static | 'conventions'>): OrderQuestion => ({
  ...common(k, conceptId, 'medium', 'board', marks, BOARD),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, Static | 'conventions'>, exams: ExamTag[] = BOARD): LongQuestion => ({
  ...common(k, conceptId, difficulty, exams.includes('cbse12') ? 'board' : 'entrance', q.model.reduce((s, m) => s + m.marks, 0), exams),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.'],
  ...q,
});

export const handwritten: Question[] = [
  ar(1, 'magnetic-field', {
    assertion: 'Reversing the current in a wire reverses the deflection of a compass needle held just below it.',
    reason: 'The magnetic field of a current reverses when the current reverses.',
    answer: 'A',
    hints: ['What sets the needle’s direction?'],
    working: [{ title: 'Judge each', text: 'Both are true. The needle lines up with the field of the current; reversing the current reverses that field, so the needle swings the other way. R explains A.' }],
    explanation: 'Oersted saw exactly this: the deflection reverses with the current.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The needle follows the field, and the field follows the current.', misconceptionId: 'reverse-no-change' }],
  }),
  mcq(2, 'magnetic-field', 'foundation', {
    prompt: 'A long straight wire runs at right angles through the page. Where it crosses the page it is marked with a small ⊙, and its magnetic field lines are drawn as circles around it. What does the ⊙ stand for?',
    options: [
      { id: 'a', text: 'A current coming out of the page' },
      { id: 'b', text: 'A current going into the page' },
      { id: 'c', text: 'A charge at rest at that point' },
      { id: 'd', text: 'The point where the field lines begin' },
    ],
    answer: 'a',
    hints: ['A dot looks like the tip of an arrow coming at you.'],
    working: [{ title: 'Convention', text: '⊙ is a current or field out of the page; ⊗, into it. Circular field lines round it are those of a straight current.' }],
    explanation: 'Field lines of a current close on themselves; they do not begin anywhere.',
    errors: [
      { value: 'b', mistake: 'Swapped the dot and the cross', why: 'The cross ⊗ (the arrow’s tail) is into the page.', misconceptionId: 'dot-cross-confused', key: true },
      { value: 'c', mistake: 'Thought a resting charge makes the field', why: 'A charge at rest has no magnetic field; only moving charges make one.', misconceptionId: 'static-charge-field' },
      { value: 'd', mistake: 'Thought magnetic field lines start somewhere', why: 'Magnetic field lines are closed loops.', misconceptionId: 'field-lines-start-end' },
    ],
  }),
  ar(3, 'lorentz-force', {
    assertion: 'The kinetic energy of a charged particle moving in a uniform magnetic field (and no electric field) stays the same.',
    reason: 'The magnetic force on the particle is always at right angles to its velocity.',
    answer: 'A',
    hints: ['When does a force do work?'],
    working: [{ title: 'Judge each', text: 'Both are true. A force at right angles to v does no work (F·v = 0), so the speed, and the kinetic energy, cannot change. R explains A.' }],
    explanation: 'A magnetic field can turn a moving charge but cannot speed it up.',
    errors: [{ value: 'C', mistake: 'Thought the speed changes', why: 'qv × B is always perpendicular to v.', misconceptionId: 'magnetic-force-work' }],
  }),
  ar(4, 'lorentz-force', {
    assertion: 'An electron and a proton moving with the same velocity through the same magnetic field feel forces in opposite directions.',
    reason: 'The magnetic force on a moving charge does not depend on the sign of the charge.',
    answer: 'C',
    hints: ['Look at the q in F = qv × B.'],
    working: [{ title: 'Judge each', text: 'A is true: F = qv × B changes sign with q. R is false for the same reason.' }],
    explanation: 'Opposite charges are pushed opposite ways by the same field.',
    errors: [{ value: 'D', mistake: 'Thought the sign does not matter', why: 'q appears in F = qv × B with its sign.', misconceptionId: 'negative-sign-ignored' }],
  }),
  mcq(5, 'lorentz-force', 'practice', {
    prompt: 'A beam of electrons moving to the right passes undeflected through a region where E points down the page and B into the page. The electrons are replaced by protons moving at the same speed. What happens to the protons?',
    options: [
      { id: 'a', text: 'They also pass straight through' },
      { id: 'b', text: 'They are bent up the page, since they are positive' },
      { id: 'c', text: 'They are bent less, being heavier' },
      { id: 'd', text: 'They pass straight through only at a speed mₚ/mₑ times larger' },
    ],
    answer: 'a',
    hints: ['Write qE = qvB. Does q survive?'],
    working: [{ title: 'Balance', text: 'For any charge, qE and qv × B are opposite; they cancel when v = E/B. The charge and mass cancel, so protons at the same speed pass straight through too.' }],
    explanation: 'For a proton both forces are reversed compared with an electron, and they still balance.',
    errors: [
      { value: 'b', mistake: 'Reversed only one of the two forces', why: 'For a positive charge both qE and qv × B reverse, so they still cancel.', misconceptionId: 'selector-depends-charge', key: true },
      { value: 'c', mistake: 'Thought the mass matters', why: 'No net force acts at v = E/B, so the mass plays no part.', misconceptionId: 'selector-depends-charge' },
      { value: 'd', mistake: 'Scaled the speed with the mass', why: 'v = E/B does not contain the mass.', misconceptionId: 'selector-depends-charge' },
    ],
  }, CBSE, [AXES]),
  ar(6, 'force-on-conductor', {
    assertion: 'A straight wire carrying a current along the direction of a uniform magnetic field feels no force.',
    reason: 'F = I l × B is zero when l is parallel to B.',
    answer: 'A',
    hints: ['sin 0° = ?'],
    working: [{ title: 'Judge each', text: 'Both are true: with l along B the cross product vanishes (BIl sin 0° = 0). R explains A.' }],
    explanation: 'A wire feels the greatest force when it lies across the field.',
    errors: [{ value: 'C', mistake: 'Thought a wire along B feels a force', why: 'The force goes as sin θ, and θ = 0 here.', misconceptionId: 'parallel-wire-force' }],
  }),
  mcq(7, 'force-on-conductor', 'foundation', {
    prompt: 'A straight wire 50 cm long carries 4 A in a uniform field of 0.2 T, making 30° with the field. What is the size of the force on it?',
    options: [
      { id: 'a', text: '0.2 N' },
      { id: 'b', text: '0.35 N' },
      { id: 'c', text: '20 N' },
      { id: 'd', text: '0.4 N' },
    ],
    answer: 'a',
    hints: ['F = BIl sin θ, with l in metres.'],
    working: [{ title: 'Force', text: '$F = 0.2\\times4\\times0.5\\times\\sin 30^\\circ = 0.2$ N' }],
    explanation: 'Only the part of the wire across the field counts, hence sin θ.',
    errors: [
      { value: 'b', mistake: 'Used cos 30°', why: 'The force goes as sin θ.', misconceptionId: 'wire-force-cos', key: true },
      { value: 'c', mistake: 'Used the length in centimetres', why: 'l must be in metres: 0.5 m.', misconceptionId: 'wire-length-cm' },
      { value: 'd', mistake: 'Left out sin θ', why: 'BIl is the force only when the wire is at right angles to B.', misconceptionId: 'wire-angle-ignored' },
    ],
  }),
  ar(8, 'biot-savart', {
    assertion: 'A current element produces no magnetic field at points on the line along which it lies.',
    reason: 'The field of a current element is proportional to sin θ, where θ is the angle between dl and the line to the point.',
    answer: 'A',
    hints: ['What is θ for a point on the element’s own line?'],
    working: [{ title: 'Judge each', text: 'Both are true: on the element’s line θ = 0 or 180°, so sin θ = 0 and dB = 0. R explains A.' }],
    explanation: 'This angle dependence has no match in Coulomb’s law.',
    errors: [{ value: 'C', mistake: 'Thought the field is greatest along the element', why: 'dB ∝ sin θ is zero there.', misconceptionId: 'bs-along-element-max' }],
  }),
  mcq(9, 'biot-savart', 'practice', {
    prompt: 'A short current element at the origin carries current up the page (+y). Which way is its magnetic field at a point on the +x axis?',
    options: [
      { id: 'a', text: 'Into the page (⊗)' },
      { id: 'b', text: 'Out of the page (⊙)' },
      { id: 'c', text: 'Along +x, away from the element' },
      { id: 'd', text: 'Along +y, the way the current flows' },
    ],
    answer: 'a',
    hints: ['dB is along dl × r.', 'ŷ × x̂ = −ẑ.'],
    working: [{ title: 'Cross product', text: '$d\\vec l$ is along +y and $\\vec r$ along +x: $\\hat y\\times\\hat x = -\\hat z$, into the page.' }],
    explanation: 'The field of an element is at right angles to both dl and r.',
    errors: [
      { value: 'b', mistake: 'Took r × dl', why: 'Biot–Savart uses dl × r, in that order.', misconceptionId: 'bs-rule-reversed', key: true },
      { value: 'c', mistake: 'Put the field along r', why: 'Unlike Coulomb’s field, dB is at right angles to r.', misconceptionId: 'bs-along-r' },
      { value: 'd', mistake: 'Put the field along the element', why: 'dB is at right angles to dl as well.', misconceptionId: 'bs-along-dl' },
    ],
  }, CBSE, [AXES]),
  ar(10, 'circular-loop', {
    assertion: 'If a wire of fixed length is wound into a flat coil of two turns instead of one and carries the same current, the field at the centre becomes four times as large.',
    reason: 'The field at the centre is μ₀NI/2R; with the same wire, N doubles and R halves.',
    answer: 'A',
    hints: ['Two turns from the same length: each has half the circumference.'],
    working: [{ title: 'Judge each', text: 'Both are true: N → 2N and R → R/2 give μ₀(2N)I/(2·R/2) = 4 × μ₀NI/2R. R explains A.' }],
    explanation: 'Winding the same wire into more, smaller turns raises the centre field as N².',
    errors: [{ value: 'C', mistake: 'Doubled N only', why: 'With the same wire, the radius also halves.', misconceptionId: 'loop-no-n' }],
  }),
  mcq(11, 'circular-loop', 'foundation', {
    prompt: 'A circular loop lies in the plane of the page and carries a current flowing clockwise as you look at it. Which way is the magnetic field at its centre?',
    options: [
      { id: 'a', text: 'Into the page (⊗)' },
      { id: 'b', text: 'Out of the page (⊙)' },
      { id: 'c', text: 'Zero: opposite sides of the loop cancel' },
      { id: 'd', text: 'Along the page, parallel to the current at the top of the loop' },
    ],
    answer: 'a',
    hints: ['Curl the fingers of your right hand clockwise: where does the thumb point?'],
    working: [{ title: 'Thumb rule', text: 'Fingers clockwise as seen from the front: the thumb points away from you, into the page.' }],
    explanation: 'Every element of the loop makes a field at the centre in the same direction, so they add.',
    errors: [
      { value: 'b', mistake: 'Curled the hand the wrong way', why: 'Clockwise as seen gives a field away from the viewer.', misconceptionId: 'loop-direction-reversed', key: true },
      { value: 'c', mistake: 'Thought opposite sides cancel', why: 'Opposite sides carry opposite currents on opposite sides of the centre: their fields there point the same way.', misconceptionId: 'loop-centre-zero' },
      { value: 'd', mistake: 'Put the field in the plane of the loop', why: 'At the centre the field is along the axis, at right angles to the plane.', misconceptionId: 'loop-field-in-plane' },
    ],
  }, CBSE, [AXES]),
  mcq(12, 'ampere-law', 'foundation', {
    prompt: 'Two long straight parallel wires carry equal currents in the same direction. What is the magnetic field at the point midway between them?',
    options: [
      { id: 'a', text: 'Zero' },
      { id: 'b', text: 'Twice the field of one wire' },
      { id: 'c', text: 'Equal to the field of one wire, along the line joining them' },
      { id: 'd', text: 'Equal to the field of one wire, parallel to the wires' },
    ],
    answer: 'a',
    hints: ['Use the grip rule for each wire at the midpoint.'],
    working: [{ title: 'Superpose', text: 'Each wire gives μ₀I/2πr there, but by the grip rule the two fields point opposite ways between the wires: they cancel.' }],
    explanation: 'Between currents in the same direction the fields oppose; between opposite currents they add.',
    errors: [
      { value: 'b', mistake: 'Added the two fields', why: 'Between the wires the two fields point in opposite directions.', misconceptionId: 'fields-added-wrongly', key: true },
      { value: 'c', mistake: 'Drew the field pointing along the line to a wire', why: 'The field of a wire is never radial.', misconceptionId: 'field-radial' },
      { value: 'd', mistake: 'Put the field along the currents', why: 'The field of a wire circles round it.', misconceptionId: 'field-along-current' },
    ],
  }),
  ar(13, 'ampere-law', {
    assertion: 'The magnetic field of a long straight wire at a distance r is inversely proportional to r.',
    reason: 'Round a circle of radius r centred on the wire, Ampère’s law gives B × 2πr = μ₀I.',
    answer: 'A',
    hints: ['Solve the equation in R for B.'],
    working: [{ title: 'Judge each', text: 'Both are true: B = μ₀I/2πr ∝ 1/r follows directly from R. R explains A.' }],
    explanation: 'The symmetry of a long wire lets B come out of the line integral.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'R is exactly the step that gives B ∝ 1/r.', misconceptionId: 'wire-inverse-square' }],
  }),
  ar(14, 'solenoid', {
    assertion: 'The magnetic field inside a long, closely wound solenoid is nearly uniform.',
    reason: 'Between neighbouring turns the fields of the turns cancel, and along the axis they add.',
    answer: 'A',
    hints: ['Think of the field lines between two neighbouring turns.'],
    working: [{ title: 'Judge each', text: 'Both are true. The little circles of field round neighbouring wires cancel between the turns and add inside along the axis, giving a uniform field there. R explains A.' }],
    explanation: 'This is why a solenoid is used to make a uniform field.',
    errors: [{ value: 'C', mistake: 'Thought the field inside varies strongly', why: 'Inside a long solenoid the field is the same everywhere away from the ends.', misconceptionId: 'solenoid-nonuniform' }],
  }),
  mcq(15, 'solenoid', 'foundation', {
    prompt: 'A long solenoid carries a steady current. Which best describes its magnetic field?',
    options: [
      { id: 'a', text: 'Strong and uniform inside, along the axis; nearly zero outside' },
      { id: 'b', text: 'Equally strong inside and outside' },
      { id: 'c', text: 'Strongest near the wall inside and zero on the axis' },
      { id: 'd', text: 'Inside, stronger for a wider solenoid with the same turns per metre and current' },
    ],
    answer: 'a',
    hints: ['Where do the fields of the turns add, and where do they cancel?'],
    working: [{ title: 'Pattern', text: 'Inside, the fields of all the turns add to a uniform field along the axis; outside a long solenoid they nearly cancel.' }],
    explanation: 'The field inside a long solenoid does not depend on its radius.',
    errors: [
      { value: 'b', mistake: 'Drew a strong field outside', why: 'Outside a long solenoid the field is nearly zero.', misconceptionId: 'solenoid-outside-strong', key: true },
      { value: 'c', mistake: 'Thought the field inside is not uniform', why: 'The field is uniform across the inside, away from the ends.', misconceptionId: 'solenoid-nonuniform' },
      { value: 'd', mistake: 'Thought a wider solenoid has a stronger field', why: 'The field inside depends on the turns per metre and the current, not the radius.', misconceptionId: 'solenoid-depends-radius' },
    ],
  }),
  ar(16, 'parallel-currents', {
    assertion: 'Two long parallel wires carrying currents in the same direction attract each other.',
    reason: 'Like charges repel each other.',
    answer: 'B',
    hints: ['Both statements are true. Is R the cause of A?'],
    working: [{ title: 'Judge each', text: 'A is true: each wire sits in the other’s field, and I l × B points towards the other wire. R is true but about electric forces between charges; it does not explain A (and would suggest the opposite).' }],
    explanation: 'For currents the rule is the opposite of that for charges: like currents attract.',
    errors: [{ value: 'A', mistake: 'Took R as the reason', why: 'The attraction is a magnetic effect; the electrostatic rule even points the other way.', misconceptionId: 'like-currents-repel' }],
  }),
  mcq(17, 'parallel-currents', 'foundation', {
    prompt: 'Two very long, thin, straight parallel wires 1 m apart in vacuum each carry a steady current of 1 A in the same direction. What force acts on each metre of either wire?',
    options: [
      { id: 'a', text: '2 × 10⁻⁷ N, pulling them together' },
      { id: 'b', text: 'A force of the same size, pushing them apart' },
      { id: 'c', text: '1 N, pulling them together' },
      { id: 'd', text: '1 × 10⁻⁷ N, pulling them together' },
    ],
    answer: 'a',
    hints: ['f = μ₀I₁I₂/2πd.'],
    working: [{ title: 'Force per metre', text: '$f = \\dfrac{4\\pi\\times10^{-7}\\times1\\times1}{2\\pi\\times1} = 2\\times10^{-7}$ N/m, attractive for parallel currents.' }],
    explanation: 'This is the 1946 definition of the ampere.',
    errors: [
      { value: 'b', mistake: 'Thought like currents repel', why: 'Parallel currents attract.', misconceptionId: 'like-currents-repel' },
      { value: 'c', mistake: 'Took the ampere as 1 N per metre', why: 'The defining force is 2 × 10⁻⁷ N per metre.', misconceptionId: 'ampere-definition-wrong', key: true },
      { value: 'd', mistake: 'Used μ₀/4π in place of μ₀/2π', why: 'Each wire’s field is μ₀I/2πd.', misconceptionId: 'parallel-missing-2' },
    ],
  }, CBSE, [MU0]),
  ar(18, 'torque-loop', {
    assertion: 'A rectangular current loop in a uniform magnetic field can feel a torque although the net force on it is zero.',
    reason: 'The forces on two opposite sides are equal and opposite but need not act along the same line.',
    answer: 'A',
    hints: ['What do two equal and opposite forces not in line make?'],
    working: [{ title: 'Judge each', text: 'Both are true: the forces on the sides across B form a couple, with zero net force but a torque IAB sin θ. R explains A.' }],
    explanation: 'This couple turns the loop’s moment towards B.',
    errors: [{ value: 'C', mistake: 'Thought no force means no torque', why: 'A couple has zero resultant but a non-zero moment.', misconceptionId: 'no-force-no-torque' }],
  }),
  mcq(19, 'torque-loop', 'practice', {
    prompt: 'A current-carrying coil is free to turn in a uniform magnetic field. In which position is it in stable equilibrium?',
    options: [
      { id: 'a', text: 'With its magnetic moment along B' },
      { id: 'b', text: 'With its magnetic moment opposite to B' },
      { id: 'c', text: 'With its plane along B' },
      { id: 'd', text: 'In any position, because the net force on it is zero' },
    ],
    answer: 'a',
    hints: ['τ = m × B. Where is τ zero, and what happens after a small turn?'],
    working: [{ title: 'Equilibria', text: 'τ = 0 with m along B or against it. Turned slightly from m ∥ B, the torque brings it back (stable); from m opposite to B, it turns further away (unstable).' }],
    explanation: 'A compass needle settles along the field for the same reason.',
    errors: [
      { value: 'b', mistake: 'Called the antiparallel position stable', why: 'There a small turn grows: the equilibrium is unstable.', misconceptionId: 'antiparallel-stable', key: true },
      { value: 'c', mistake: 'Thought the torque is zero with the plane along B', why: 'With the plane along B the torque is greatest, NIAB.', misconceptionId: 'max-torque-aligned' },
      { value: 'd', mistake: 'Thought no net force means no torque', why: 'The forces form a couple; the torque is mB sin θ.', misconceptionId: 'no-force-no-torque' },
    ],
  }),
  ar(20, 'magnetic-dipole', {
    assertion: 'A plane current loop behaves like a magnetic dipole.',
    reason: 'A current loop is made of two separate magnetic charges, one on each face.',
    answer: 'C',
    hints: ['Have magnetic charges (monopoles) ever been found?'],
    working: [{ title: 'Judge each', text: 'A is true: far away its field has the dipole form and it feels a torque m × B. R is false: no magnetic monopoles are known; the loop itself is the elementary magnetic dipole.' }],
    explanation: 'An electric dipole is two charges; a magnetic dipole is a current loop.',
    errors: [{ value: 'A', mistake: 'Accepted magnetic charges', why: 'No magnetic monopoles have been observed.', misconceptionId: 'monopole-exists' }],
  }),
  mcq(21, 'magnetic-dipole', 'practice', {
    prompt: 'A small current loop has its magnetic moment along +x. At a distant point on the +x axis its field is B₀. What is its field at a point the same distance away on the +y axis, in the plane of the loop?',
    options: [
      { id: 'a', text: 'B₀/2, opposite to the moment' },
      { id: 'b', text: '2B₀, opposite to the moment' },
      { id: 'c', text: 'B₀/2, along the moment' },
      { id: 'd', text: 'Zero, since the point is in the plane of the loop' },
    ],
    answer: 'a',
    hints: ['Axis: (μ₀/4π)2m/x³; plane: (μ₀/4π)m/x³.', 'In the plane, as for an electric dipole on its bisector, the field points opposite to the moment.'],
    working: [{ title: 'Compare', text: 'The equatorial field is half the axial one at the same distance, and points opposite to m.' }],
    explanation: 'Swap p for m and the electric dipole’s results carry over.',
    errors: [
      { value: 'b', mistake: 'Swapped the axial and equatorial results', why: 'On the axis the field is twice that in the plane.', misconceptionId: 'axial-equatorial-swap', key: true },
      { value: 'c', mistake: 'Pointed the equatorial field along m', why: 'In the plane of the loop the far field is opposite to m.', misconceptionId: 'equatorial-direction' },
      { value: 'd', mistake: 'Thought there is no field in the plane', why: 'The equatorial field is (μ₀/4π)m/x³, not zero.', misconceptionId: 'equatorial-zero' },
    ],
  }, CBSE, [AXES]),
  ar(22, 'galvanometer', {
    assertion: 'Doubling the number of turns on a galvanometer coil doubles its current sensitivity but may leave its voltage sensitivity unchanged.',
    reason: 'Doubling the turns also roughly doubles the resistance of the coil.',
    answer: 'A',
    hints: ['Current sensitivity NAB/k; voltage sensitivity NAB/kG, with G the coil’s resistance.'],
    working: [{ title: 'Judge each', text: 'Both are true. N → 2N doubles NAB/k; the wire is twice as long, so G → 2G and NAB/kG is unchanged. R explains A.' }],
    explanation: 'A meter must be designed for current or for voltage: the same change does not improve both.',
    errors: [{ value: 'C', mistake: 'Thought the voltage sensitivity doubles too', why: 'The coil’s resistance doubles with its length.', misconceptionId: 'voltage-sensitivity-follows' }],
  }),
  mcq(23, 'galvanometer', 'foundation', {
    prompt: 'An ammeter and a voltmeter are made from two identical galvanometers. Which statement is right?',
    options: [
      { id: 'a', text: 'The ammeter has a small resistance in parallel with the coil; the voltmeter a large one in series' },
      { id: 'b', text: 'The ammeter has a large resistance in series with the coil' },
      { id: 'c', text: 'The ammeter has a small resistance in series with the coil' },
      { id: 'd', text: 'Both have a small resistance in parallel with the coil' },
    ],
    answer: 'a',
    hints: ['An ammeter goes in series and must not change the current; a voltmeter goes in parallel and must draw little current.'],
    working: [{ title: 'Conversions', text: 'Ammeter: a small shunt in parallel, so the meter’s resistance is tiny. Voltmeter: a large resistance in series, so the meter’s resistance is huge.' }],
    explanation: 'An ideal ammeter has zero resistance; an ideal voltmeter, infinite resistance.',
    errors: [
      { value: 'b', mistake: 'Gave the ammeter a large resistance', why: 'In series, a large resistance would reduce the current being measured.', misconceptionId: 'ammeter-high-resistance', key: true },
      { value: 'c', mistake: 'Put the shunt in series', why: 'In series the whole current still flows through the coil.', misconceptionId: 'shunt-in-series' },
      { value: 'd', mistake: 'Made the voltmeter with a parallel resistance', why: 'A voltmeter needs a large resistance in series, so it draws little current.', misconceptionId: 'voltmeter-shunt' },
    ],
  }),
  mcq(24, 'galvanometer', 'practice', {
    prompt: 'A galvanometer of resistance 100 Ω gives a full-scale deflection at 2 mA. What must be added to make a voltmeter of range 0 to 2 V?',
    options: [
      { id: 'a', text: '900 Ω in series' },
      { id: 'b', text: '1000 Ω in series' },
      { id: 'c', text: '1100 Ω in series' },
      { id: 'd', text: 'A small resistance in parallel with the coil' },
    ],
    answer: 'a',
    hints: ['At full scale V = Ig(G + R).'],
    working: [{ title: 'Series resistor', text: '$R = \\dfrac{V}{I_g} - G = \\dfrac{2}{0.002} - 100 = 900\\,\\Omega$, in series.' }],
    explanation: 'The full-scale current flows through the coil and the resistor together.',
    errors: [
      { value: 'b', mistake: 'Forgot the coil’s own resistance', why: 'V/Ig is G + R, not R.', misconceptionId: 'series-forgets-g', key: true },
      { value: 'c', mistake: 'Added G instead of taking it away', why: 'R = V/Ig − G.', misconceptionId: 'series-added-g' },
      { value: 'd', mistake: 'Gave the ammeter conversion', why: 'A voltmeter needs a large resistance in series, so it draws little current.', misconceptionId: 'voltmeter-shunt' },
    ],
  }),
  order(25, 'circular-loop', 3, {
    prompt: 'Put the steps of the derivation of the magnetic field on the axis of a circular loop in order.',
    items: [
      { id: 'figure', text: 'Draw the loop of radius R carrying I and a point P on its axis at distance x; take an element dl.' },
      { id: 'element', text: 'By Biot–Savart, dB = (μ₀/4π) I dl/(x² + R²), since dl is at right angles to r.' },
      { id: 'cancel', text: 'Resolve dB: the parts at right angles to the axis cancel in pairs from opposite elements.' },
      { id: 'axial', text: 'The parts along the axis add: dBₓ = dB cos φ, with cos φ = R/(x² + R²)^1/2.' },
      { id: 'sum', text: 'Sum dl round the loop (2πR): B = μ₀IR²/2(x² + R²)^3/2, and at the centre μ₀I/2R.' },
    ],
    answer: ['figure', 'element', 'cancel', 'axial', 'sum'],
    hints: ['Cancel the perpendicular parts before adding up the axial ones.'],
    working: [{ title: 'Order', text: 'Figure, Biot–Savart for one element, cancel the perpendicular parts, keep dB cos φ, sum round the loop.' }],
    explanation: 'Each line earns marks; the reason for the cancelling is one of them.',
    errors: [{ value: 'sum', mistake: 'Added up dB before resolving it', why: 'The perpendicular parts cancel; only dB cos φ adds.', misconceptionId: 'axis-uses-centre' }],
  }),
  order(26, 'torque-loop', 3, {
    prompt: 'Put the steps of finding the torque on a rectangular current loop in a uniform magnetic field in order.',
    items: [
      { id: 'figure', text: 'Draw the loop ABCD (sides a and b) carrying I, with its normal at θ to the uniform field B.' },
      { id: 'pair1', text: 'The forces on sides BC and DA are equal, opposite and in one line: they cancel and give no torque.' },
      { id: 'pair2', text: 'Sides AB and CD each feel IbB, in opposite directions: no net force, but not in one line.' },
      { id: 'arm', text: 'Their lines of action are a sin θ apart, so the couple is τ = IbB · a sin θ = IAB sin θ.' },
      { id: 'vector', text: 'With m = NIA for N turns, τ = m × B, of size NIAB sin θ.' },
    ],
    answer: ['figure', 'pair1', 'pair2', 'arm', 'vector'],
    hints: ['Deal with the pair of forces that cancels completely first.'],
    working: [{ title: 'Order', text: 'Figure, the pair that cancels, the pair that forms a couple, its arm, the vector form.' }],
    explanation: 'The net force is zero, but the couple is not.',
    errors: [{ value: 'arm', mistake: 'Used the full width a as the arm', why: 'The perpendicular distance between the forces is a sin θ.', misconceptionId: 'torque-cos' }],
  }),
  order(27, 'parallel-currents', 2, {
    prompt: 'Put the steps of finding the force between two long parallel currents in order.',
    items: [
      { id: 'field', text: 'Wire a makes a field Bₐ = μ₀Iₐ/2πd at every point of wire b.' },
      { id: 'force', text: 'A length L of b, carrying I_b at right angles to Bₐ, feels F = I_b L Bₐ = μ₀IₐI_bL/2πd.' },
      { id: 'direction', text: 'By I l × B the force on b points towards a: parallel currents attract.' },
      { id: 'per-length', text: 'Per unit length f = μ₀IₐI_b/2πd, equal and opposite on the two wires.' },
    ],
    answer: ['field', 'force', 'direction', 'per-length'],
    hints: ['One wire’s field acts on the other wire’s current.'],
    working: [{ title: 'Order', text: 'Field of a at b, force on a length of b, its direction, force per unit length.' }],
    explanation: 'Setting Iₐ = I_b = 1 A and d = 1 m gives the 1946 ampere.',
    errors: [{ value: 'direction', mistake: 'Decided attraction or repulsion before finding the force', why: 'The direction comes from I l × B once the field is known.', misconceptionId: 'like-currents-repel' }],
  }),
  long(28, 'biot-savart', 'easy', {
    prompt: 'State the Biot–Savart law in vector form and give the direction of the field it describes.',
    hints: ['Write dB, name each symbol, then give the direction rule.'],
    working: [{ title: 'Two points', text: 'The law with its symbols; the direction of dB.' }],
    explanation: 'A 2-mark answer: the vector form and the direction.',
    model: [
      { text: '$d\\vec B = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{I\\,d\\vec l\\times\\vec r}{r^3}$, with $\\vec r$ from the element to the point and μ₀/4π = 10⁻⁷ T m/A (magnitude $\\dfrac{\\mu_0}{4\\pi}\\dfrac{I\\,dl\\sin\\theta}{r^2}$).', marks: 1 },
      { text: 'dB is at right angles to the plane containing dl and r, given by the right-hand screw rule (turning from dl to r).', marks: 1 },
    ],
  }),
  long(29, 'ampere-law', 'medium', {
    prompt: 'State Ampère’s circuital law. Use it to find the magnetic field at a distance r from an infinitely long straight wire carrying a current I, and give its direction.',
    hints: ['Use a circle centred on the wire as the Amperian loop.'],
    working: [{ title: 'Points', text: 'Statement, Amperian circle and symmetry, the integral, the result and direction.' }],
    explanation: 'A 3-mark answer; the symmetry argument earns its own mark.',
    model: [
      { text: 'Statement: ∮B·dl round a closed loop equals μ₀ times the net current through the surface it bounds (sign by the right-hand rule).', marks: 1 },
      { text: 'Take a circle of radius r centred on the wire: by symmetry B has the same size all round and is tangent to it, so ∮B·dl = B × 2πr.', marks: 1 },
      { text: 'B × 2πr = μ₀I gives B = μ₀I/2πr, along circles round the wire, by the right-hand grip rule (thumb along I).', marks: 1 },
    ],
  }),
  long(30, 'magnetic-dipole', 'complex', {
    prompt: 'Show that a small circular current loop behaves like a magnetic dipole, and define its magnetic moment.',
    hints: ['Start from the field on the axis of a loop and take x much larger than R.'],
    working: [{ title: 'Points', text: 'Axial field, far limit, the moment, the comparison with an electric dipole.' }],
    explanation: 'A 3-mark answer.',
    model: [
      { text: 'On the axis, B = μ₀IR²/2(x² + R²)^3/2; for x ≫ R, B ≈ μ₀IR²/2x³.', marks: 1 },
      { text: 'With A = πR² and m = IA (NIA for N turns), B = (μ₀/4π)(2m/x³), along the axis; m is in A m², along the normal by the right-hand thumb rule.', marks: 1 },
      { text: 'This has the form of an electric dipole’s axial field, (1/4πε₀)(2p/x³), with p → m and 1/ε₀ → μ₀; the loop also feels a torque m × B, so it is a magnetic dipole.', marks: 1 },
    ],
  }),
  long(31, 'circular-loop', 'complex', {
    prompt: 'Use the Biot–Savart law to derive the magnetic field at a point on the axis of a circular loop of radius R carrying a current I. Deduce the field at its centre, and sketch the field lines with their direction.',
    hints: ['Take an element, find dB, resolve it, and sum round the loop.'],
    working: [{ title: 'Points', text: 'Figure, dB, cancelling, axial sum, result, centre, field lines.' }],
    explanation: 'A 5-mark answer; the figure and the cancelling argument carry marks of their own.',
    model: [
      { text: 'Labelled figure: loop of radius R carrying I, point P on the axis at x, an element dl and r from dl to P.', marks: 1 },
      { text: 'Biot–Savart: dB = (μ₀/4π) I dl/(x² + R²), since dl ⊥ r.', marks: 1 },
      { text: 'The components at right angles to the axis cancel in pairs; along the axis dBₓ = dB · R/(x² + R²)^1/2.', marks: 1 },
      { text: 'Summing dl round the loop (2πR): B = μ₀IR²/2(x² + R²)^3/2, along the axis; at the centre (x = 0), B = μ₀I/2R.', marks: 1 },
      { text: 'Sketch: closed field lines threading the loop, straight along the axis at the centre; direction by the right-hand thumb rule (curl the fingers with the current).', marks: 1 },
    ],
  }),
  long(32, 'galvanometer', 'complex', {
    prompt: 'Explain the principle and working of a moving coil galvanometer, define its current sensitivity, and describe how it is converted into (a) an ammeter and (b) a voltmeter.',
    hints: ['Torque on a coil, radial field, spring balance; then a shunt and a series resistor.'],
    working: [{ title: 'Points', text: 'Principle, radial field and balance, sensitivity, the two conversions.' }],
    explanation: 'A 5-mark answer with marks per point.',
    model: [
      { text: 'Principle: a current-carrying coil in a magnetic field feels a torque NIAB sin θ. The coil turns between curved poles round a soft-iron core.', marks: 1 },
      { text: 'The radial field keeps the plane of the coil along B, so the torque is NIAB at every deflection; a spring’s torque kφ balances it: kφ = NIAB, so φ = (NAB/k)I and the scale is linear.', marks: 1 },
      { text: 'Current sensitivity: deflection per unit current, φ/I = NAB/k; it rises with N, A and B and with a weaker spring.', marks: 1 },
      { text: '(a) Ammeter: a small shunt S = IgG/(I − Ig) in parallel, so most of the current bypasses the coil and the meter’s resistance is small.', marks: 1 },
      { text: '(b) Voltmeter: a large resistance R = V/Ig − G in series, so the meter draws very little current.', marks: 1 },
    ],
  }),
  long(33, 'lorentz-force', 'medium', {
    prompt: 'Write the expression for the force on a charge q moving with velocity v in electric and magnetic fields E and B. When does such a charge move through crossed fields undeflected?',
    hints: ['F = q(E + v × B). When does F vanish?'],
    working: [{ title: 'Points', text: 'The Lorentz force; the balance condition.' }],
    explanation: 'A 2-mark answer.',
    model: [
      { text: 'F = q(E + v × B): an electric part qE and a magnetic part qv × B, of size qvB sin θ, at right angles to v and B.', marks: 1 },
      { text: 'With E, B and v mutually at right angles and qE opposite to qv × B, the net force is zero when qE = qvB, that is when v = E/B, for any charge or mass.', marks: 1 },
    ],
  }),
  long(34, 'galvanometer', 'medium', {
    prompt: 'A galvanometer of resistance 30 Ω shows full-scale deflection for a current of 5 mA. Find the resistance needed, and how it is connected, to convert it into (a) an ammeter of range 0 to 1.5 A and (b) a voltmeter of range 0 to 15 V.',
    hints: ['(a) Same p.d. across coil and shunt. (b) The full-scale current through G and R in series.'],
    working: [{ title: 'Points', text: 'Shunt with its connection; series resistor with its connection.' }],
    explanation: 'A 3-mark numerical with marks for each step.',
    model: [
      { text: '(a) IgG = (I − Ig)S: S = (0.005 × 30)/(1.5 − 0.005) = 0.15/1.495 ≈ 0.100 Ω.', marks: 1 },
      { text: 'The shunt is joined in parallel with the galvanometer.', marks: 0.5 },
      { text: '(b) V = Ig(G + R): R = 15/0.005 − 30 = 2970 Ω.', marks: 1 },
      { text: 'This resistance is joined in series with the galvanometer.', marks: 0.5 },
    ],
  }),
  mcq(35, 'charge-motion', 'entrance', {
    prompt: '(Entrance) A proton and an alpha particle (charge 2e, mass 4mₚ) enter the same uniform magnetic field with the same speed, at right angles to it. How does the radius r_α of the alpha particle’s path compare with the proton’s, rₚ?',
    options: [
      { id: 'a', text: 'r_α = 2rₚ' },
      { id: 'b', text: 'r_α = 4rₚ' },
      { id: 'c', text: 'r_α = rₚ/2' },
      { id: 'd', text: 'r_α = rₚ' },
    ],
    answer: 'a',
    hints: ['r = mv/qB.'],
    working: [{ title: 'Ratio', text: '$\\dfrac{r_\\alpha}{r_p} = \\dfrac{m_\\alpha/q_\\alpha}{m_p/q_p} = \\dfrac{4m_p/2e}{m_p/e} = 2$' }],
    explanation: 'For the same speed the radius goes as m/q.',
    errors: [
      { value: 'b', mistake: 'Gave the alpha particle the charge e', why: 'An alpha particle carries 2e.', misconceptionId: 'alpha-charge-e', key: true },
      { value: 'c', mistake: 'Took r proportional to q/m', why: 'r = mv/qB grows with m and falls with q.', misconceptionId: 'radius-inverted' },
      { value: 'd', mistake: 'Thought the same speed gives the same circle', why: 'The radius depends on m/q as well as v.', misconceptionId: 'radius-speed-only' },
    ],
  }, ENTRANCE),
  ar(36, 'charge-motion', {
    assertion: '(Entrance) The time a charged particle takes to go once round its circle in a uniform magnetic field does not depend on its speed.',
    reason: 'The radius of its circle is proportional to its speed.',
    answer: 'A',
    hints: ['T = 2πr/v.'],
    working: [{ title: 'Judge each', text: 'Both are true: r = mv/qB ∝ v, so T = 2πr/v = 2πm/qB does not contain v. R explains A.' }],
    explanation: 'This is the principle on which the cyclotron works.',
    errors: [{ value: 'C', mistake: 'Thought a faster charge takes longer', why: 'Its circle grows in step with its speed.', misconceptionId: 'period-depends-speed' }],
  }, ENTRANCE),
  long(37, 'solenoid', 'complex', {
    prompt: '(Entrance) Use Ampère’s circuital law to find the magnetic field inside a long, closely wound solenoid with n turns per metre carrying a current I.',
    hints: ['Take a rectangle with one side inside along the axis and the opposite side outside.'],
    working: [{ title: 'Points', text: 'Field pattern, Amperian rectangle, the integral, enclosed current, result.' }],
    explanation: 'A derivation for entrance practice; CBSE treats the solenoid only qualitatively.',
    model: [
      { text: 'For a long solenoid the field inside is uniform and along the axis, and the field outside is nearly zero.', marks: 1 },
      { text: 'Take a rectangle abcd with ab = h inside, parallel to the axis, and cd outside: along cd B = 0, and along bc and da B is at right angles to the path (or zero), so ∮B·dl = Bh.', marks: 1 },
      { text: 'The rectangle encloses nh turns, so I_e = nhI and Bh = μ₀nhI: B = μ₀nI, along the axis by the right-hand rule.', marks: 1 },
    ],
  }, ENTRANCE),
];
