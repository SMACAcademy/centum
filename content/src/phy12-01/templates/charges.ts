import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { coulombForce, norm, type PointCharge, type Vec3 } from '@centum/em-sim';
import type { Rng, Template } from '@centum/generators';
import { roundSig } from '@centum/units';
import { AXES, CBSE, CHAPTER, DIRECTIONS, K, K_NOTE, NAMES, ROOT3_NOTE, VACUUM, agrees, charges, figureClashes, mcq, n, near, numeric, precision, readNumbers, show, signed } from './kit';

/**
 * Coulomb's law and the superposition of forces (concepts `coulomb`, `superposition`). Every prompt gives each
 * charge's sign and the medium, and states k. `verify` sums the forces through em-sim's coulombForce (with
 * constant 'k', as the prompts state), never with the formula the generator used.
 */

const UC = 1e-6;
const CM = 0.01;
const force = (cs: PointCharge[], i: number) => coulombForce(cs, i, { constant: 'k' });
const sizeOf = (v: Vec3) => norm(v);

export const coulombForceT: Template<NumericQuestion> = {
  id: `${CHAPTER}.coulomb-force`,
  chapterId: CHAPTER,
  conceptId: 'coulomb',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const a = rng.pick([1, 2, 3, 4, 5, 6, 8]);
    const b = rng.pick([1, 2, 3, 4, 5, 6, 8]);
    const sa = rng.pick([1, -1]);
    const sb = rng.pick([1, -1]);
    const r = rng.pick([10, 15, 20, 30, 50, 60]);
    const exact = (K * a * UC * b * UC) / (r * CM) ** 2;
    const who = rng.pick(NAMES);
    const how = sa * sb > 0 ? 'repel' : 'attract';
    return numeric({
      prompt: `${who} charges two small metal spheres to ${signed(sa, `${a} µC`)} and ${signed(sb, `${b} µC`)} and holds them with their centres ${r} cm apart. Treating them as point charges, what is the size of the force each exerts on the other?`,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: ['Coulomb’s law: F = k|q₁q₂|/r².', 'Convert µC to C and cm to m first.'],
      working: [
        { title: 'Formula', text: '$F = \\dfrac{k|q_1q_2|}{r^2}$' },
        { title: 'Substitute', text: `$F = \\dfrac{9\\times10^{9}\\times ${a}\\times10^{-6}\\times ${b}\\times10^{-6}}{(${n(r * CM)})^2}\\,\\text{N}$` },
        { title: 'Answer', text: `$F = ${show(exact, 3).tex}\\,\\text{N}$; the spheres ${how}.` },
      ],
      explanation: `The forces on the two spheres are equal and opposite; the signs only decide that they ${how}.`,
      exact,
      sig: 3,
      unit: 'N',
      unitChoices: ['N', 'N/C', 'C'],
      errors: [
        { value: (K * a * UC * b * UC) / (r * CM), mistake: 'Divided by r instead of r²', why: 'The force falls as the square of the distance.', misconceptionId: 'inverse-r' },
        { value: (K * a * UC * b * UC) / r ** 2, mistake: 'Left the distance in centimetres', why: 'k is in N m² C⁻², so r must be in metres.', misconceptionId: 'r-in-cm' },
        { value: (K * a * 1e-3 * b * 1e-3) / (r * CM) ** 2, mistake: 'Took µC as 10⁻³ C', why: '1 µC = 10⁻⁶ C; 10⁻³ C is a millicoulomb.', misconceptionId: 'micro-as-milli' },
        { value: (K * (a + b) * UC) / (r * CM) ** 2, mistake: 'Added the charges', why: 'Coulomb’s law has the product q₁q₂.', misconceptionId: 'charges-added' },
      ],
    });
  },
  verify: (q) => {
    const [a, b, r] = readNumbers(q.prompt);
    return agrees(q, sizeOf(force([{ q: a! * UC, at: [0, 0, 0] }, { q: b! * UC, at: [r! * CM, 0, 0] }], 1)));
  },
};

export const coulombScale: Template<NumericQuestion> = {
  id: `${CHAPTER}.coulomb-scale`,
  chapterId: CHAPTER,
  conceptId: 'coulomb',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const F0 = rng.pick([2, 3, 4, 6, 8, 12, 18, 36]);
    const a = rng.pick([1, 2, 3, 4]);
    const b = rng.pick([1, 2, 3]);
    const c = rng.pick([0.5, 2, 3]);
    if (a === 1 && b === 1) return null;
    const exact = (F0 * a * b) / (c * c);
    // Examiner (rulings-2-phy12-01 R2-05): a factor of 1 reads "is left as it was", never "is made 1 times as large".
    const first = a === 1 ? 'The first charge is left as it was' : `The first charge is made ${a} times as large`;
    return numeric({
      prompt: `Two point charges in air exert a force of ${F0} N on each other. ${first}, ${b === 1 ? 'the second is left as it was' : `the second ${b} times as large`}, and the distance between them is changed to ${n(c)} times what it was. What is the new force between them?`,
      conventions: [VACUUM, precision(3)],
      hints: ['F is proportional to q₁q₂ and to 1/r².'],
      working: [
        { title: 'Ratio', text: `$\\dfrac{F'}{F} = \\dfrac{${a}\\times${b}}{(${n(c)})^2}$` },
        { title: 'Substitute', text: `$F' = ${F0}\\times\\dfrac{${a * b}}{${n(c * c)}}\\,\\text{N}$` },
        { title: 'Answer', text: `$F' = ${show(exact, 3).tex}\\,\\text{N}$` },
      ],
      explanation: 'Multiplying a charge multiplies the force by the same factor; multiplying the distance divides the force by the square of the factor.',
      exact,
      sig: 3,
      unit: 'N',
      errors: [
        { value: (F0 * a * b) / c, mistake: 'Divided by the distance factor, not its square', why: 'Coulomb’s law goes as 1/r².', misconceptionId: 'distance-scales-linearly' },
        ...(a === 1 || b === 1 ? [] : [{ value: (F0 * a) / (c * c), mistake: 'Changed the force for the first charge only', why: 'Both charges were changed, so both factors multiply the force.', misconceptionId: 'only-one-charge-scaled' }]),
        { value: F0 * a * b, mistake: 'Left out the change in distance', why: 'The new distance divides the force by the square of its factor.', misconceptionId: 'change-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [F0] = readNumbers(q.prompt);
    const a = Number(/first charge is made (\d+) times/.exec(q.prompt)?.[1] ?? 1);
    const b = Number(/the second (\d+) times/.exec(q.prompt)?.[1] ?? 1);
    const c = Number(/changed to ([\d.]+) times/.exec(q.prompt)?.[1]);
    const before = sizeOf(force([{ q: UC, at: [0, 0, 0] }, { q: UC, at: [0.1, 0, 0] }], 1));
    const after = sizeOf(force([{ q: a! * UC, at: [0, 0, 0] }, { q: b * UC, at: [0.1 * c, 0, 0] }], 1));
    return agrees(q, (F0! * after) / before);
  },
};

export const coulombDistance: Template<NumericQuestion> = {
  id: `${CHAPTER}.coulomb-distance`,
  chapterId: CHAPTER,
  conceptId: 'coulomb',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const a = rng.pick([1, 2, 3, 4, 5, 6, 8]);
    const b = rng.pick([1, 2, 3, 4, 5, 6, 8]);
    const r = rng.pick([5, 10, 15, 20, 30, 40, 60]);
    const F = (K * a * UC * b * UC) / (r * CM) ** 2;
    if (Number(F.toPrecision(4)) !== Number(F.toPrecision(12))) return null;
    const exact = r;
    const kq = K * a * UC * b * UC;
    return numeric({
      prompt: `Two point charges of +${a} µC and +${b} µC repel each other with a force of ${n(F, 6)} N in air. How far apart are they, in centimetres?`,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: ['Rearrange Coulomb’s law for r: r = √(k q₁q₂ / F).', 'Work in metres, then convert to cm.'],
      working: [
        { title: 'Formula', text: '$r = \\sqrt{\\dfrac{kq_1q_2}{F}}$' },
        { title: 'Substitute', text: `$r = \\sqrt{\\dfrac{9\\times10^{9}\\times${a}\\times10^{-6}\\times${b}\\times10^{-6}}{${n(F, 6)}}} = \\sqrt{${n(kq / F, 6)}}\\,\\text{m}$` },
        { title: 'Answer', text: `$r = ${n(r * CM)}\\,\\text{m} = ${show(exact, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'The force goes as 1/r², so the distance comes from a square root.',
      exact,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm', 'mm'],
      errors: [
        { value: (kq / F) * 100, mistake: 'Forgot the square root', why: 'kq₁q₂/F is r², not r.', misconceptionId: 'forgets-root' },
        { value: Math.sqrt((K * a * 1e-3 * b * 1e-3) / F) * 100, mistake: 'Took µC as 10⁻³ C', why: '1 µC = 10⁻⁶ C.', misconceptionId: 'micro-as-milli' },
      ],
    });
  },
  verify: (q) => {
    const [a, b, F] = readNumbers(q.prompt);
    return agrees(q, q.exact!) && near(sizeOf(force([{ q: a! * UC, at: [0, 0, 0] }, { q: b! * UC, at: [q.exact! * CM, 0, 0] }], 1)), F!);
  },
};

/** Three charges on a line, q₁ at the left: their positions (m) and charges (C). */
const lineCharges = (qs: number[], d12: number, d23: number): PointCharge[] => [
  { q: qs[0]! * UC, at: [0, 0, 0] },
  { q: qs[1]! * UC, at: [d12 * CM, 0, 0] },
  { q: qs[2]! * UC, at: [(d12 + d23) * CM, 0, 0] },
];

/** The common set-up of the line items: sizes, signs and gaps, and the charge the question is about. */
function lineSetup(rng: Rng) {
  const sizes = [rng.pick([1, 2, 3, 4]), rng.pick([1, 2, 3, 4]), rng.pick([1, 2, 3, 4])];
  const signs = [rng.pick([1, -1]), rng.pick([1, -1]), rng.pick([1, -1])];
  const d12 = rng.pick([10, 20, 30]);
  const d23 = rng.pick([10, 20, 30]);
  const on = rng.pick([0, 1, 2]);
  const qs = sizes.map((s, i) => s * signs[i]!);
  const text = qs.map((q, i) => `q${['₁', '₂', '₃'][i]} = ${signed(Math.sign(q), `${Math.abs(q)} µC`)}`).join(', ');
  const figure = charges(
    'line',
    { n: 3, d12, d23, s1: signs[0]!, s2: signs[1]!, s3: signs[2]! },
    { q1: `${sizes[0]} µC`, q2: `${sizes[1]} µC`, q3: `${sizes[2]} µC`, d12: `${d12} cm`, d23: `${d23} cm` },
    `Three point charges on a straight line: q1 of ${sizes[0]} microcoulomb on the left, q2 of ${sizes[1]} microcoulomb ${d12} cm to its right, and q3 of ${sizes[2]} microcoulomb a further ${d23} cm to the right. Signs are marked on the charges.`,
  );
  return { sizes, signs, qs, d12, d23, on, text, figure };
}

/** The force on charge `on` from charge `from` along +x (N), by the generator's own Coulomb's law. */
function pairForceX(qs: number[], d12: number, d23: number, on: number, from: number, allRepel = false) {
  const x = [0, d12, d12 + d23].map((v) => v * CM);
  const r = x[on]! - x[from]!;
  const size = (K * Math.abs(qs[on]! * qs[from]!) * UC * UC) / (r * r);
  const repel = allRepel || qs[on]! * qs[from]! > 0;
  return (repel ? Math.sign(r) : -Math.sign(r)) * size;
}

const LABEL = ['q₁', 'q₂', 'q₃'];

export const lineForce: Template<NumericQuestion> = {
  id: `${CHAPTER}.line-force`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const s = lineSetup(rng);
    const others = [0, 1, 2].filter((i) => i !== s.on);
    const parts = others.map((j) => pairForceX(s.qs, s.d12, s.d23, s.on, j));
    const exact = Math.abs(parts[0]! + parts[1]!);
    if (exact < 1e-9 || figureClashes(s.figure, roundSig(exact, 3))) return null;
    const repelAll = others.map((j) => pairForceX(s.qs, s.d12, s.d23, s.on, j, true));
    const x = [0, s.d12, s.d12 + s.d23];
    const gaps = others.map((j) => Math.abs(x[j]! - x[s.on]!));
    const nearer = gaps[0] === gaps[1] ? -1 : gaps[0]! < gaps[1]! ? 0 : 1;
    return numeric({
      prompt: `Three point charges lie on a straight line in air, as in the figure: ${s.text}. The gap from q₁ to q₂ is ${s.d12} cm and from q₂ to q₃ is ${s.d23} cm. What is the size of the net force on ${LABEL[s.on]}?`,
      figure: s.figure,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: [`Find the force on ${LABEL[s.on]} from each of the other two by Coulomb’s law, with its direction.`, 'Add them as vectors along the line: same direction add, opposite directions subtract.'],
      working: [
        { title: 'Each force', text: others.map((j, i) => `From ${LABEL[j]}: $${show(Math.abs(parts[i]!), 3).tex}$ N ${parts[i]! > 0 ? 'to the right' : 'to the left'}`).join('; ') },
        { title: 'Add along the line', text: `$F = |${show(parts[0]!, 4).tex} + (${show(parts[1]!, 4).tex})|\\,\\text{N}$, taking right as positive` },
        { title: 'Answer', text: `$F = ${show(exact, 3).tex}\\,\\text{N}$, ${parts[0]! + parts[1]! > 0 ? 'to the right' : 'to the left'}` },
      ],
      explanation: 'Each pair interacts as if the third charge were not there; the net force is the vector sum.',
      exact,
      sig: 3,
      unit: 'N',
      errors: [
        { value: Math.abs(parts[0]!) + Math.abs(parts[1]!), mistake: 'Added the sizes of the two forces', why: 'Forces in opposite directions subtract.', misconceptionId: 'scalar-sum' },
        { value: Math.abs(repelAll[0]! + repelAll[1]!), mistake: 'Took both forces as repulsions', why: 'Unlike charges attract: the sign of each charge sets each force’s direction.', misconceptionId: 'signs-ignored' },
        ...(nearer >= 0 ? [{ value: Math.abs(parts[nearer]!), mistake: 'Counted only the force from the nearer charge', why: 'Every other charge pushes or pulls on it; add both.', misconceptionId: 'one-force-only' }] : []),
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const qs = nums.slice(0, 3);
    const [d12, d23] = nums.slice(3, 5);
    const on = LABEL.findIndex((l) => q.prompt.endsWith(`force on ${l}?`));
    return on >= 0 && agrees(q, sizeOf(force(lineCharges(qs, d12!, d23!), on)));
  },
};

type Dir = 'right' | 'left' | 'up' | 'zero';
const DIR_TEXT: Record<Dir, string> = { right: DIRECTIONS.right, left: DIRECTIONS.left, up: DIRECTIONS.up, zero: 'There is no net force' };

/** Corners of an equilateral triangle of side a (m): q₁ at the top, q₂ bottom left, q₃ bottom right. */
const triangle = (a: number): Vec3[] => [
  [0, (a * Math.sqrt(3)) / 2, 0],
  [-a / 2, 0, 0],
  [a / 2, 0, 0],
];

export const forceDirection: Template<McqQuestion> = {
  id: `${CHAPTER}.force-direction`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    // q₂ and q₃ unlike: the net force on q₁ lies along the base, to the right when q₁ and q₂ have the same sign.
    const q = rng.pick([1, 2, 3, 4, 5]);
    const a = rng.pick([10, 20, 30]);
    const s1 = rng.pick([1, -1]);
    const s2 = rng.pick([1, -1]);
    const s3 = -s2;
    const correct: Dir = s1 * s2 > 0 ? 'right' : 'left';
    const opposite: Dir = correct === 'right' ? 'left' : 'right';
    const text = `q₁ = ${signed(s1, `${q} µC`)} at the top, q₂ = ${signed(s2, `${q} µC`)} at the bottom left and q₃ = ${signed(s3, `${q} µC`)} at the bottom right`;
    return mcq(rng, {
      prompt: `Three charges of equal size sit at the corners of an equilateral triangle of side ${a} cm in air, as in the figure: ${text}. The base q₂q₃ is horizontal. Which way does the net force on q₁ point?`,
      figure: charges('triangle', { s1, s2, s3 }, { q1: `${q} µC`, q2: `${q} µC`, q3: `${q} µC`, a: `${a} cm` }, `An equilateral triangle of side ${a} cm with a charge of ${q} microcoulomb at each corner: q1 at the top, q2 at the bottom left, q3 at the bottom right. Signs are marked on the charges.`),
      conventions: [AXES, VACUUM],
      hints: ['Draw the force from q₂ and from q₃ on q₁: away from a like charge, towards an unlike one.', 'Both have the same size; add them by the parallelogram law.'],
      working: [
        { title: 'The two forces', text: `From q₂ ${s1 * s2 > 0 ? 'a push away from q₂ (up and to the right)' : 'a pull towards q₂ (down and to the left)'}; from q₃ ${s1 * s3 > 0 ? 'a push away from q₃ (up and to the left)' : 'a pull towards q₃ (down and to the right)'}.` },
        { title: 'Add', text: `Equal sizes at 120° to each other: the up and down parts cancel, and the sum, of the same size as each, points ${correct === 'right' ? 'to the right' : 'to the left'}.` },
      ],
      explanation: 'The forces are equal in size but not in direction, so they do not cancel; only their components across the base do.',
      correct: DIR_TEXT[correct],
      errors: [
        { value: DIR_TEXT[opposite], mistake: 'Took like charges to attract and unlike to repel', why: 'Like charges repel and unlike charges attract.', misconceptionId: 'rule-reversed', key: true },
        { value: DIR_TEXT.up, mistake: 'Took both forces as pushes away from q₂ and q₃', why: 'One of them is a pull, since q₂ and q₃ have opposite signs.', misconceptionId: 'signs-ignored' },
        { value: DIR_TEXT.zero, mistake: 'Took two forces of equal size to cancel', why: 'They cancel only when they point in opposite directions; here they are at 120°.', misconceptionId: 'equal-charges-cancel' },
      ],
    });
  },
  verify: (q) => {
    const [a, ...qs] = readNumbers(q.prompt);
    const pts = triangle(a! * CM);
    const F = force([0, 1, 2].map((i) => ({ q: qs[i]! * UC, at: pts[i]! })), 0);
    const word = F[0] > 0 ? DIRECTIONS.right : DIRECTIONS.left;
    const ok = Math.abs(F[1]) < 1e-9 * norm(F) && Math.abs(F[0]) > 0;
    return ok && q.options.find((o) => o.id === q.answer)!.text === word;
  },
};

export const balancePoint: Template<NumericQuestion> = {
  id: `${CHAPTER}.balance-point`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [ratio, root] = rng.pick([
      [4, 2],
      [9, 3],
      [16, 4],
      [0.25, 0.5],
    ] as const);
    const q1 = ratio === 0.25 ? rng.pick([4, 8, 12]) : rng.pick([1, 2, 3]);
    const q2 = q1 * ratio;
    const d = rng.pick([30, 40, 60, 90, 120]);
    const s = rng.pick([1, -1]);
    const exact = d / (1 + root);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `Point charges q₁ = ${signed(s, `${q1} µC`)} and q₂ = ${signed(s, `${q2} µC`)} are fixed ${d} cm apart in air. ${who} places a small charge q₃ on the line between them where it feels no net force. How far from q₁ is that point, in centimetres?`,
      conventions: [VACUUM, precision(3)],
      hints: ['At the balance point the two forces on q₃ are equal in size: q₁/x² = q₂/(d − x)².', 'Take the square root of both sides before solving.'],
      working: [
        { title: 'Balance', text: `$\\dfrac{kq_1q_3}{x^2} = \\dfrac{kq_2q_3}{(${d} - x)^2} \\Rightarrow \\dfrac{${d} - x}{x} = \\sqrt{\\dfrac{q_2}{q_1}} = ${n(root)}$` },
        { title: 'Solve', text: `$x = \\dfrac{${d}}{1 + ${n(root)}}\\,\\text{cm}$` },
        { title: 'Answer', text: `$x = ${show(exact, 3).tex}\\,\\text{cm}$ from q₁` },
      ],
      explanation: 'The balance point is nearer the smaller charge, by the ratio of the square roots of the charges. Neither the size nor the sign of q₃ matters.',
      exact,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: d / (1 + ratio), mistake: 'Split the distance in the ratio of the charges', why: 'The forces go as 1/r², so the distances go as the square roots of the charges.', misconceptionId: 'balance-no-root' },
        { value: d - exact, mistake: 'Measured from the other charge', why: 'The point is nearer the smaller charge.', misconceptionId: 'balance-near-larger' },
      ],
    });
  },
  verify: (q) => {
    const [q1, q2, d] = readNumbers(q.prompt);
    const cs: PointCharge[] = [
      { q: q1! * UC, at: [0, 0, 0] },
      { q: q2! * UC, at: [d! * CM, 0, 0] },
      { q: UC, at: [q.exact! * CM, 0, 0] },
    ];
    const single = (K * Math.abs(q1!) * UC * UC) / (q.exact! * CM) ** 2;
    return agrees(q, q.exact!) && sizeOf(force(cs, 2)) < 1e-6 * single;
  },
};

export const triangleForce: Template<NumericQuestion> = {
  id: `${CHAPTER}.triangle-force`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const q = rng.pick([1, 2, 3, 4, 5]);
    const a = rng.pick([10, 20, 30]);
    const s = [rng.pick([1, -1]), rng.pick([1, -1]), rng.pick([1, -1])];
    const like = s[1] === s[2];
    const F = (K * q * q * UC * UC) / (a * CM) ** 2;
    const exact = like ? Math.sqrt(3) * F : F;
    if (like && roundSig(exact, 3) !== roundSig(1.732 * F, 3)) return null;
    const text = `q₁ = ${signed(s[0]!, `${q} µC`)} at the top, q₂ = ${signed(s[1]!, `${q} µC`)} at the bottom left and q₃ = ${signed(s[2]!, `${q} µC`)} at the bottom right`;
    return numeric({
      prompt: `Three point charges sit at the corners of an equilateral triangle of side ${a} cm in air, as in the figure: ${text}. Find the size of the net force on q₁.`,
      figure: charges('triangle', { s1: s[0]!, s2: s[1]!, s3: s[2]! }, { q1: `${q} µC`, q2: `${q} µC`, q3: `${q} µC`, a: `${a} cm` }, `An equilateral triangle of side ${a} cm with a charge of ${q} microcoulomb at each corner: q1 at the top, q2 at the bottom left, q3 at the bottom right. Signs are marked on the charges.`),
      conventions: [K_NOTE, VACUUM, ...(like ? [ROOT3_NOTE] : []), precision(3)],
      hints: ['Each of q₂ and q₃ exerts a force F = kq²/a² on q₁.', like ? 'Both forces are pushes (or both pulls): the angle between them is 60°.' : 'One is a push and one a pull: the angle between them is 120°.'],
      working: [
        { title: 'Each force', text: `$F = \\dfrac{kq^2}{a^2} = \\dfrac{9\\times10^{9}\\times(${q}\\times10^{-6})^2}{(${n(a * CM)})^2} = ${show(F, 3).tex}\\,\\text{N}$` },
        { title: 'Parallelogram law', text: like ? '$F_{\\text{net}} = \\sqrt{F^2 + F^2 + 2F^2\\cos 60^\\circ} = \\sqrt{3}\\,F$' : '$F_{\\text{net}} = \\sqrt{F^2 + F^2 + 2F^2\\cos 120^\\circ} = F$' },
        { title: 'Answer', text: `$F_{\\text{net}} = ${show(exact, 3).tex}\\,\\text{N}$, ${like ? (s[0] === s[1] ? 'straight up, away from the base' : 'straight down, towards the middle of the base') : s[0]! * s[1]! > 0 ? 'parallel to the base, from q₂’s side towards q₃’s' : 'parallel to the base, from q₃’s side towards q₂’s'}` },
      ],
      explanation: like ? 'Two equal forces at 60° add to √3 times one of them.' : 'Two equal forces at 120° add to a force the same size as each.',
      exact,
      sig: 3,
      unit: 'N',
      errors: [
        { value: 2 * F, mistake: 'Added the two forces as numbers', why: 'They are at an angle; use the parallelogram law.', misconceptionId: 'scalar-sum' },
        { value: like ? F : Math.sqrt(3) * F, mistake: like ? 'Used 120° between the forces' : 'Used 60° between the forces', why: like ? 'Two pushes (or two pulls) along the sides from q₁ make 60° with each other.' : 'A push from one and a pull towards the other make 120° with each other.', misconceptionId: 'parallelogram-wrong-angle' },
        { value: Math.SQRT2 * F, mistake: 'Used √2 F', why: '√2 comes from forces at 90°; the triangle’s angles are 60°.', misconceptionId: 'root2-for-root3' },
      ],
    });
  },
  verify: (q) => {
    const [a, ...qs] = readNumbers(q.prompt);
    const pts = triangle(a! * CM);
    return agrees(q, sizeOf(force([0, 1, 2].map((i) => ({ q: qs[i]! * UC, at: pts[i]! })), 0)));
  },
};

export const chargeTemplates = [coulombForceT, coulombScale, coulombDistance, lineForce, forceDirection, balancePoint, triangleForce];
