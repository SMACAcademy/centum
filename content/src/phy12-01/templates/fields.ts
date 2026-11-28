import type { NumericQuestion } from '@centum/content-schema';
import { fieldOfCharges, forceOnCharge, norm, type PointCharge, type Vec3 } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { roundSig } from '@centum/units';
import { CBSE, CHAPTER, K, K_NOTE, NAMES, ROOT2_NOTE, VACUUM, agrees, charges, n, numeric, precision, readNumbers, sci, show, signed } from './kit';

/**
 * The electric field of point charges (concept `field`): one charge, a charge in a given field, two charges at
 * their midpoint, the point where two fields cancel, and four charges at the corners of a square. `verify` sums the
 * fields through em-sim's fieldOfCharges (constant 'k', as each prompt states), or takes F = qE from em-sim's
 * forceOnCharge.
 */

const UC = 1e-6;
const NC = 1e-9;
const CM = 0.01;
const field = (cs: PointCharge[], p: Vec3) => fieldOfCharges(cs, p, { constant: 'k' });

export const pointField: Template<NumericQuestion> = {
  id: `${CHAPTER}.point-field`,
  chapterId: CHAPTER,
  conceptId: 'field',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const q = rng.pick([1, 2, 4, 5, 8, 10]);
    const s = rng.pick([1, -1]);
    const r = rng.pick([10, 20, 30, 50]);
    const q0 = rng.pick([2, 3, 5]);
    const exact = (K * q * NC) / (r * CM) ** 2;
    return numeric({
      prompt: `A small sphere carries a charge of ${signed(s, `${q} nC`)}. A test charge of +${q0} nC is placed ${r} cm from it in air. What is the size of the electric field of the sphere at that point?`,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: ['E = k|q|/r², with q the charge that makes the field.', 'The test charge does not change the field it measures.'],
      working: [
        { title: 'Formula', text: '$E = \\dfrac{k|q|}{r^2}$' },
        { title: 'Substitute', text: `$E = \\dfrac{9\\times10^{9}\\times${q}\\times10^{-9}}{(${n(r * CM)})^2}\\,\\text{N/C}$` },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{N/C}$, pointing ${s > 0 ? 'away from' : 'towards'} the sphere` },
      ],
      explanation: 'The field is the force per unit positive charge; the test charge only measures it. A negative charge’s field points towards it.',
      exact,
      sig: 3,
      unit: 'N/C',
      unitChoices: ['N/C', 'N', 'C'],
      errors: [
        { value: (K * q * NC * q0 * NC) / (r * CM) ** 2, mistake: 'Multiplied by the test charge', why: 'That gives the force on the test charge; the field does not depend on it.', misconceptionId: 'field-depends-on-test-charge' },
        { value: (K * q * NC) / (r * CM), mistake: 'Divided by r instead of r²', why: 'A point charge’s field falls as 1/r².', misconceptionId: 'field-inverse-r' },
        { value: (K * q * NC) / r ** 2, mistake: 'Left r in centimetres', why: 'k is in N m² C⁻², so r must be in metres.', misconceptionId: 'field-r-in-cm' },
      ],
    });
  },
  verify: (q) => {
    const [charge, , r] = readNumbers(q.prompt);
    return agrees(q, norm(field([{ q: charge! * NC, at: [0, 0, 0] }], [r! * CM, 0, 0])));
  },
};

export const fieldForce: Template<NumericQuestion> = {
  id: `${CHAPTER}.field-force`,
  chapterId: CHAPTER,
  conceptId: 'field',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const q = rng.pick([1, 2, 3, 4, 5, 8]);
    const s = rng.pick([1, -1]);
    const [m, p] = rng.pick([
      [2, 3],
      [5, 3],
      [1, 4],
      [2, 4],
      [3, 4],
      [5, 4],
    ] as const);
    const E = m * 10 ** p;
    const F = q * UC * E;
    const along = s > 0 ? 'along' : 'opposite to';
    if (rng.bool()) {
      return numeric({
        prompt: `A uniform electric field of $${sci(m, p)}$ N/C points to the right. A small drop carrying ${signed(s, `${q} µC`)} sits in it. What is the size of the electric force on the drop?`,
        conventions: [precision(3)],
        hints: ['F = qE.'],
        working: [
          { title: 'Formula', text: '$F = |q|E$' },
          { title: 'Substitute', text: `$F = ${q}\\times10^{-6}\\times${sci(m, p)}\\,\\text{N}$` },
          { title: 'Answer', text: `$F = ${show(F, 3).tex}\\,\\text{N}$, ${along} the field (${s > 0 ? 'to the right' : 'to the left'})` },
        ],
        explanation: 'The force on a positive charge is along E; on a negative charge it is opposite to E.',
        exact: F,
        sig: 3,
        unit: 'N',
        unitChoices: ['N', 'N/C'],
        errors: [
          { value: E / (q * UC), mistake: 'Divided the field by the charge', why: 'E = F/q, so F = qE.', misconceptionId: 'force-divided' },
          { value: q * E, mistake: 'Left the charge in µC', why: '1 µC = 10⁻⁶ C.', misconceptionId: 'field-micro-as-coulomb' },
        ],
      });
    }
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} finds that a charge of ${signed(s, `${q} µC`)}, held at a point P, feels an electric force of $${show(F, 3).tex}$ N. What is the size of the electric field at P?`,
      conventions: [precision(3)],
      hints: ['E = F/q, the force per unit charge.'],
      working: [
        { title: 'Formula', text: '$E = \\dfrac{F}{|q|}$' },
        { title: 'Substitute', text: `$E = \\dfrac{${show(F, 3).tex}}{${q}\\times10^{-6}}\\,\\text{N/C}$` },
        { title: 'Answer', text: `$E = ${show(E, 3).tex}\\,\\text{N/C}$` },
      ],
      explanation: 'The field is the force per unit positive charge, so it is the same whatever charge is used to measure it.',
      exact: E,
      sig: 3,
      unit: 'N/C',
      unitChoices: ['N/C', 'N'],
      errors: [
        { value: F * q * UC, mistake: 'Multiplied the force by the charge', why: 'E = F/q.', misconceptionId: 'field-depends-on-test-charge' },
        { value: F / q, mistake: 'Left the charge in µC', why: '1 µC = 10⁻⁶ C.', misconceptionId: 'field-micro-as-coulomb' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (q.unit === 'N') {
      const [E, charge] = nums;
      return agrees(q, norm(forceOnCharge({ q: charge! * UC, v: [0, 0, 0], E: [E!, 0, 0], B: [0, 0, 0] })));
    }
    const [charge, F] = nums;
    // The field that gives this force on this charge: F scales with E, so one em-sim call at 1 N/C fixes it.
    const perUnit = norm(forceOnCharge({ q: charge! * UC, v: [0, 0, 0], E: [1, 0, 0], B: [0, 0, 0] }));
    return agrees(q, F! / perUnit, 2e-3) && q.answer === roundSig(q.exact!, 3);
  },
};

export const midpointField: Template<NumericQuestion> = {
  id: `${CHAPTER}.midpoint-field`,
  chapterId: CHAPTER,
  conceptId: 'field',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const a = rng.pick([1, 2, 3, 4, 5]);
    const b = rng.pick([1, 2, 3, 4, 5]);
    const sa = rng.pick([1, -1]);
    const sb = rng.pick([1, -1]);
    const d = rng.pick([10, 20, 30, 60]);
    const q1 = sa * a;
    const q2 = sb * b;
    if (q1 === q2) return null;
    const half = (d / 2) * CM;
    const E1 = (K * a * NC) / half ** 2;
    const E2 = (K * b * NC) / half ** 2;
    // Along +x (from q₁ towards q₂): q₁'s field is +E₁ if q₁ > 0; q₂'s is −E₂ if q₂ > 0.
    const Ex = sa * E1 - sb * E2;
    const exact = Math.abs(Ex);
    const outward = Math.abs(E1 - E2);
    return numeric({
      prompt: `Point charges q₁ = ${signed(sa, `${a} nC`)} and q₂ = ${signed(sb, `${b} nC`)} are ${d} cm apart in air, as in the figure. What is the size of the electric field at P, the midpoint of the line joining them?`,
      figure: charges('line', { n: 2, d12: d, p: d / 2, s1: sa, s2: sb }, { q1: `${a} nC`, q2: `${b} nC`, d12: `${d} cm`, P: 'P' }, `Two point charges, q1 of ${a} nanocoulomb on the left and q2 of ${b} nanocoulomb on the right, ${d} cm apart, with the point P midway between them. Signs are marked on the charges.`),
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: [`Each charge is ${d / 2} cm from P.`, 'A field points away from a positive charge and towards a negative one; add the two along the line.'],
      working: [
        { title: 'Each field', text: `$E_1 = \\dfrac{9\\times10^{9}\\times${a}\\times10^{-9}}{(${n(half)})^2} = ${show(E1, 3).tex}$ N/C, $E_2 = ${show(E2, 3).tex}$ N/C` },
        { title: 'Directions', text: `$E_1$ points ${sa > 0 ? 'towards q₂' : 'towards q₁'} and $E_2$ points ${sb > 0 ? 'towards q₁' : 'towards q₂'}: they ${sa * sb > 0 ? 'oppose' : 'add'}.` },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{N/C}$` },
      ],
      explanation: 'At the midpoint the two fields lie along the same line: like charges’ fields oppose there, unlike charges’ fields add.',
      exact,
      sig: 3,
      unit: 'N/C',
      errors: [
        { value: E1 + E2, mistake: 'Added the two fields as numbers', why: 'For like charges they point in opposite directions at the midpoint.', misconceptionId: 'fields-added-as-numbers' },
        { value: outward, mistake: 'Took every field as pointing away from its charge', why: 'A negative charge’s field points towards it.', misconceptionId: 'negative-field-outward' },
        { value: exact / 4, mistake: 'Used the whole separation as the distance', why: 'P is half-way, so each charge is d/2 from it.', misconceptionId: 'distance-not-halved' },
      ],
    });
  },
  verify: (q) => {
    const [q1, q2, d] = readNumbers(q.prompt);
    return agrees(q, norm(field([{ q: q1! * NC, at: [0, 0, 0] }, { q: q2! * NC, at: [d! * CM, 0, 0] }], [(d! / 2) * CM, 0, 0])));
  },
};

export const nullPoint: Template<NumericQuestion> = {
  id: `${CHAPTER}.null-point`,
  chapterId: CHAPTER,
  conceptId: 'field',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const [ratio, root] = rng.pick([
      [4, 2],
      [9, 3],
      [16, 4],
    ] as const);
    const small = rng.pick([1, 2, 3]);
    const big = small * ratio;
    const like = rng.bool();
    const sSmall = rng.pick([1, -1]);
    const sBig = like ? sSmall : -sSmall;
    const d = rng.pick([20, 30, 40, 60]);
    const smallFirst = rng.bool();
    const [q1, q2] = smallFirst ? [sSmall * small, sBig * big] : [sBig * big, sSmall * small];
    // Distance from the smaller charge: between them for like charges, beyond the smaller one for unlike.
    const exact = like ? d / (1 + root) : d / (root - 1);
    const where = like ? 'on the line between them' : 'on the line through them, outside the gap';
    return numeric({
      prompt: `Point charges q₁ = ${signed(Math.sign(q1), `${Math.abs(q1)} µC`)} and q₂ = ${signed(Math.sign(q2), `${Math.abs(q2)} µC`)} are fixed ${d} cm apart in air. There is one point, ${where}, where their electric field is zero. How far is it from the smaller charge, in centimetres?`,
      conventions: [VACUUM, precision(3)],
      hints: [like ? 'Like charges: the fields oppose between them, so the zero is there, nearer the smaller charge.' : 'Unlike charges: the fields add between them; the zero is outside, beyond the smaller charge.', 'Equate the two fields and take the square root of both sides.'],
      working: like
        ? [
            { title: 'Condition', text: `$\\dfrac{k q_s}{x^2} = \\dfrac{k q_L}{(${d} - x)^2} \\Rightarrow \\dfrac{${d} - x}{x} = \\sqrt{${ratio}} = ${root}$` },
            { title: 'Solve', text: `$x = \\dfrac{${d}}{1 + ${root}}\\,\\text{cm}$` },
            { title: 'Answer', text: `$x = ${show(exact, 3).tex}\\,\\text{cm}$ from the smaller charge, between the two` },
          ]
        : [
            { title: 'Condition', text: `$\\dfrac{k q_s}{y^2} = \\dfrac{k q_L}{(y + ${d})^2} \\Rightarrow \\dfrac{y + ${d}}{y} = \\sqrt{${ratio}} = ${root}$` },
            { title: 'Solve', text: `$y = \\dfrac{${d}}{${root} - 1}\\,\\text{cm}$` },
            { title: 'Answer', text: `$y = ${show(exact, 3).tex}\\,\\text{cm}$ from the smaller charge, on the side away from the larger` },
          ],
      explanation: 'The zero is always nearer the smaller charge: between like charges, and outside unlike ones.',
      exact,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: like
        ? [
            { value: d / (1 + ratio), mistake: 'Split the distance in the ratio of the charges', why: 'The fields go as 1/r², so take square roots.', misconceptionId: 'null-no-root' },
            { value: d - exact, mistake: 'Measured from the larger charge', why: 'The zero is nearer the smaller charge.', misconceptionId: 'null-near-larger' },
          ]
        : [
            { value: d / (1 + root), mistake: 'Looked for the zero between the charges', why: 'Between unlike charges both fields point the same way and cannot cancel.', misconceptionId: 'null-between-unlike' },
            { value: d / (ratio - 1), mistake: 'Used the ratio of the charges without the square root', why: 'The fields go as 1/r².', misconceptionId: 'null-no-root' },
            { value: exact + d, mistake: 'Measured from the larger charge', why: 'The question asks for the distance from the smaller charge, which is nearer.', misconceptionId: 'null-near-larger' },
          ],
    });
  },
  verify: (q) => {
    const [q1, q2, d] = readNumbers(q.prompt);
    const smallFirst = Math.abs(q1!) < Math.abs(q2!);
    const like = q1! * q2! > 0;
    const xSmall = smallFirst ? 0 : d! * CM;
    const towardBig = smallFirst ? 1 : -1;
    const x = xSmall + (like ? towardBig : -towardBig) * q.exact! * CM;
    const cs: PointCharge[] = [
      { q: q1! * UC, at: [0, 0, 0] },
      { q: q2! * UC, at: [d! * CM, 0, 0] },
    ];
    const scale = (K * Math.min(Math.abs(q1!), Math.abs(q2!)) * UC) / (q.exact! * CM) ** 2;
    return agrees(q, q.exact!) && norm(field(cs, [x, 0, 0])) < 1e-6 * scale;
  },
};

/** The corners of a square of side a (m) about its centre: top left, top right, bottom right, bottom left. */
const corners = (a: number): Vec3[] => [
  [-a / 2, a / 2, 0],
  [a / 2, a / 2, 0],
  [a / 2, -a / 2, 0],
  [-a / 2, -a / 2, 0],
];

export const squareField: Template<NumericQuestion> = {
  id: `${CHAPTER}.square-field`,
  chapterId: CHAPTER,
  conceptId: 'field',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const q = rng.pick([1, 2, 3, 4, 5]);
    const a = rng.pick([10, 20, 30]);
    const s = [rng.pick([1, -1]), rng.pick([1, -1]), rng.pick([1, -1]), rng.pick([1, -1])];
    // Like charges across both diagonals give no field at all: make one diagonal unlike.
    if (s[0] === s[2] && s[1] === s[3]) s[2] = -s[2]!;
    const diag1 = s[0]! - s[2]!;
    const diag2 = s[1]! - s[3]!;

    const both = diag1 !== 0 && diag2 !== 0;
    const E = (2 * K * q * NC) / (a * CM) ** 2;
    const exact = both ? 2 * Math.SQRT2 * E : 2 * E;
    if (both && roundSig(exact, 3) !== roundSig(2 * 1.414 * E, 3)) return null;
    const names = ['top left', 'top right', 'bottom right', 'bottom left'];
    const text = s.map((v, i) => `q${['₁', '₂', '₃', '₄'][i]} = ${signed(v, `${q} nC`)} (${names[i]})`).join(', ');
    return numeric({
      prompt: `Four point charges sit at the corners of a square of side ${a} cm in air, as in the figure: ${text}. Find the size of the electric field at P, the centre of the square.`,
      figure: charges('square', { s1: s[0]!, s2: s[1]!, s3: s[2]!, s4: s[3]! }, { q1: `${q} nC`, q2: `${q} nC`, q3: `${q} nC`, q4: `${q} nC`, a: `${a} cm`, P: 'P' }, `A square of side ${a} cm with a charge of ${q} nanocoulomb at each corner, q1 top left, q2 top right, q3 bottom right and q4 bottom left, and the centre P marked. Signs are marked on the charges.`),
      conventions: [K_NOTE, VACUUM, ...(both ? [ROOT2_NOTE] : []), precision(3)],
      hints: ['Each corner is a/√2 from the centre, so each charge gives E = kq/(a²/2) = 2kq/a² there.', 'Pair the charges across each diagonal: like charges cancel, unlike charges add along the diagonal.'],
      working: [
        { title: 'One charge', text: `$E = \\dfrac{kq}{(a/\\sqrt{2})^2} = \\dfrac{2\\times9\\times10^{9}\\times${q}\\times10^{-9}}{(${n(a * CM)})^2} = ${show(E, 3).tex}$ N/C` },
        { title: 'Diagonals', text: `q₁ and q₃: ${diag1 === 0 ? 'like, so they cancel' : 'unlike, so they add to 2E along that diagonal'}. q₂ and q₄: ${diag2 === 0 ? 'like, so they cancel' : 'unlike, so they add to 2E along that diagonal'}.` },
        { title: 'Answer', text: both ? `The two diagonals are at right angles: $E_P = \\sqrt{(2E)^2 + (2E)^2} = 2\\sqrt{2}E = ${show(exact, 3).tex}\\,\\text{N/C}$` : `$E_P = 2E = ${show(exact, 3).tex}\\,\\text{N/C}$` },
      ],
      explanation: 'Superposition by symmetry: pairs across a diagonal either cancel or double, and the diagonals of a square are perpendicular.',
      exact,
      sig: 3,
      unit: 'N/C',
      errors: [
        { value: 4 * E, mistake: 'Added the four fields as numbers', why: 'The fields point along different diagonals and some cancel.', misconceptionId: 'fields-added-as-numbers' },
        { value: exact / 2, mistake: 'Took each charge to be a distance a from the centre', why: 'Each corner is half a diagonal, a/√2, from the centre.', misconceptionId: 'distance-not-halved' },
        { value: 0, mistake: 'Took every field as pointing away from its charge', why: 'A negative charge’s field points towards it, so unlike charges across a diagonal add.', misconceptionId: 'negative-field-outward' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const a = nums[0]!;
    const pts = corners(a * CM);
    return agrees(q, norm(field([0, 1, 2, 3].map((i) => ({ q: nums[1 + i]! * NC, at: pts[i]! })), [0, 0, 0])));
  },
};

export const fieldTemplates = [pointField, fieldForce, midpointField, nullPoint, squareField];
