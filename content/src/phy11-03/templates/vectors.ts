import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, chosen, cosD, farFrom, lead, mcq, meta, n, numeric, printed, readNumbers, readVectors, sig3, sinD, t3, texVector, trigNote } from './kit';

/**
 * Vectors (concepts `resolution`, `analytical-addition`, `scalar-product`, `vector-product`; reprint 3.5, 3.6, and
 * the products CBSE places here). `verify` re-solves from the printed numbers by components: a vector given by size
 * and angle is turned into (A cos θ, A sin θ), vectors are added component by component, and products are formed
 * from components. The generator's closed forms (the cosine rule, AB cos θ, AB sin θ) are never reused.
 */

const polar = (size: number, deg: number) => ({ x: size * cosD(deg), y: size * sinD(deg) });
const hyp = (...xs: number[]) => Math.sqrt(xs.reduce((s, x) => s + x * x, 0));

const SIZES = [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 16, 20, 24, 25] as const;

/** Perpendicular pairs with a whole-number resultant, so the root comes out by hand (Ruling 3). */
const TRIPLES = [[3, 4], [6, 8], [5, 12], [8, 15], [7, 24], [9, 12], [12, 16], [15, 20], [10, 24], [20, 21], [12, 35], [9, 40]] as const;
/**
 * Two sizes and the angle between them (60° or 120°, cos θ = ±½) whose resultant is a whole number:
 * A² + B² ± AB is a perfect square. The root then comes out by hand (Ruling 3).
 */
const WHOLE_RESULTANT = [
  [3, 5, 60], [7, 8, 60], [5, 16, 60], [11, 24, 60], [6, 10, 60], [14, 16, 60],
  [3, 8, 120], [5, 8, 120], [7, 15, 120], [8, 15, 120], [5, 21, 120], [16, 21, 120], [6, 16, 120], [10, 16, 120],
] as const;

export const perpendicularResultant: Template<NumericQuestion> = {
  ...meta('perpendicular-resultant', 'analytical-addition', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const pair = rng.pick(TRIPLES);
    const [A, B] = rng.bool() ? [pair[0], pair[1]] : [pair[1], pair[0]];
    const walk = rng.bool();
    const R = Math.sqrt(A * A + B * B);
    return numeric({
      prompt: walk
        ? `A delivery rider goes ${A} km due east and then ${B} km due north. How far is the rider from the start, in km?`
        : `Two forces of ${A} N and ${B} N act at a point at right angles to each other. What is the magnitude of their resultant, in N?`,
      hints: ['The two vectors are at right angles: draw them head to tail and look at the triangle.', 'R = √(A² + B²).'],
      working: [
        { title: 'Formula', text: 'At right angles, $R = \\sqrt{A^2 + B^2}$' },
        { title: 'Substitute', text: `$R = \\sqrt{${A}^2 + ${B}^2} = \\sqrt{${A * A + B * B}}$` },
        { title: 'Answer', text: `$R = ${t3(R)}\\ \\text{${walk ? 'km' : 'N'}}$` },
      ],
      explanation: walk ? 'The displacement is the straight line from start to finish, the hypotenuse, not the distance ridden.' : 'Perpendicular vectors add by Pythagoras, not by adding their sizes.',
      exact: R,
      unit: walk ? 'km' : 'N',
      errors: [
        { value: A + B, mistake: 'Added the two magnitudes', why: 'Sizes add as numbers only when the vectors point the same way; at right angles use Pythagoras.', key: true, misconceptionId: 'added-magnitudes' },
        { value: Math.abs(A - B), mistake: 'Took the difference of the magnitudes', why: 'That is the resultant only for opposite vectors.', misconceptionId: 'subtracted-magnitudes' },
        { value: A * A + B * B, mistake: 'Left out the square root', why: 'A² + B² is R², not R.', misconceptionId: 'forgot-root' },
      ],
    });
  },
  verify: (q) => {
    const [A, B] = readNumbers(q.prompt);
    const a = polar(A!, 0);
    const b = polar(B!, 90);
    return agrees(q, hyp(a.x + b.x, a.y + b.y));
  },
};

export const resultantAngle: Template<NumericQuestion> = {
  ...meta('resultant-angle', 'analytical-addition', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const [p, q, th] = rng.pick(WHOLE_RESULTANT);
    const [A, B] = rng.bool() ? [p, q] : [q, p];
    const R = Math.sqrt(A * A + B * B + 2 * A * B * cosD(th));
    const wrongSign = Math.sqrt(A * A + B * B - 2 * A * B * cosD(th));
    const square = A * A + B * B + (th < 90 ? A * B : -A * B);
    return numeric({
      prompt: `Two forces of ${A} N and ${B} N act at a point with an angle of ${th}° between their directions. What is the magnitude of their resultant, in N?`,
      hints: ['Use the parallelogram law: R² = A² + B² + 2AB cos θ, with θ the angle between the two forces.', th > 90 ? 'cos 120° = −½: the forces partly pull against each other.' : 'cos 60° = ½: the resultant is larger than at right angles.'],
      working: [
        { title: 'Formula', text: '$R = \\sqrt{A^2 + B^2 + 2AB\\cos\\theta}$' },
        { title: 'Substitute', text: `$R = \\sqrt{${A}^2 + ${B}^2 + 2(${A})(${B})\\cos ${th}^\\circ} = \\sqrt{${square}}$` },
        { title: 'Answer', text: `$R = ${t3(R)}\\ \\text{N}$` },
      ],
      explanation: 'The term 2AB cos θ adds when the forces lean together (θ below 90°) and takes away when they lean apart.',
      exact: R,
      unit: 'N',
      errors: [
        { value: wrongSign, mistake: 'Wrote −2AB cos θ', why: 'With θ the angle between the vectors (tail to tail), the term is +2AB cos θ. The minus sign belongs to the triangle’s inside angle, 180° − θ.', key: true, misconceptionId: 'cosine-sign' },
        { value: A + B, mistake: 'Added the two magnitudes', why: 'They add as numbers only when they point the same way.', misconceptionId: 'added-magnitudes' },
        { value: Math.sqrt(A * A + B * B), mistake: 'Used the right-angle formula', why: `The forces are at ${th}°, not 90°, so the 2AB cos θ term is not zero.`, misconceptionId: 'ignored-angle' },
      ],
    });
  },
  verify: (q) => {
    const [A, B, th] = readNumbers(q.prompt);
    const a = polar(A!, 0);
    const b = polar(B!, th!);
    return agrees(q, hyp(a.x + b.x, a.y + b.y));
  },
};

export const resultantDirection: Template<NumericQuestion> = {
  ...meta('resultant-direction', 'analytical-addition', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    // Ruling 3: the board asks for the direction as tan α, which needs only √3 = 1.732; α itself needs tables.
    const [p, q, th] = rng.pick(WHOLE_RESULTANT);
    const [A, B] = rng.bool() ? [p, q] : [q, p];
    const across = A + B * cosD(th);
    if (across <= 0) return null;
    const tanAlpha = (B * sinD(th)) / across;
    const hand = (B * (1.732 / 2)) / (th < 90 ? A + B / 2 : A - B / 2);
    const alpha = Math.atan(tanAlpha) / (Math.PI / 180);
    return numeric({
      prompt: `Two ropes pull a cart with forces of ${A} N and ${B} N, with ${th}° between the two ropes. The resultant force makes an angle α with the ${A} N rope. What is tan α?`,
      conventions: ['Take √3 = 1.732.', sig3],
      hints: ['tan α = B sin θ/(A + B cos θ), with α measured from the first force A.', `sin ${th}° = √3/2 and cos ${th}° = ${th < 90 ? '' : '−'}½.`],
      working: [
        { title: 'Formula', text: '$\\tan\\alpha = \\dfrac{B\\sin\\theta}{A + B\\cos\\theta}$' },
        { title: 'Substitute', text: `$\\tan\\alpha = \\dfrac{${B}\\sin ${th}^\\circ}{${A} + ${B}\\cos ${th}^\\circ} = \\dfrac{${B}\\times0.866}{${A} ${th < 90 ? '+' : '-'} ${n(B / 2)}}$` },
        { title: 'Answer', text: `$\\tan\\alpha = ${t3(tanAlpha)}$, so $\\alpha \\approx ${t3(alpha)}^\\circ$ from the ${A} N rope` },
      ],
      explanation: 'The resultant lies between the two ropes and leans towards the larger force.',
      exact: tanAlpha,
      hand,
      unit: '1',
      errors: [
        { value: B / A, mistake: 'Used tan α = B/A', why: `That holds only when the two forces are at right angles; here they are at ${th}°.`, key: true, misconceptionId: 'direction-ignores-angle' },
        { value: (A * sinD(th)) / (B + A * cosD(th)), mistake: 'Worked out the angle from the other rope', why: `α is measured from the ${A} N rope, so B = ${B} N goes on top: B sin θ/(A + B cos θ).`, misconceptionId: 'angle-from-other' },
      ],
    });
  },
  verify: (q) => {
    const [A, B, th] = readNumbers(q.prompt);
    const a = polar(A!, 0);
    const b = polar(B!, th!);
    // The direction of the component sum, measured from A (along x).
    return agrees(q, (a.y + b.y) / (a.x + b.x));
  },
};

export const component: Template<NumericQuestion> = {
  ...meta('component', 'resolution', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const F = rng.pick([20, 25, 30, 40, 50, 60, 80, 120] as const);
    const th = rng.pick([20, 25, 30, 35, 40, 50, 55, 60, 65, 70] as const);
    const horizontal = rng.bool();
    const value = horizontal ? F * cosD(th) : F * sinD(th);
    const other = horizontal ? F * sinD(th) : F * cosD(th);
    return numeric({
      prompt: `A rope pulls a crate with a force of ${F} N at ${th}° above the horizontal. What is the ${horizontal ? 'horizontal' : 'vertical'} component of the pull, in N?`,
      conventions: [trigNote([['sin', th], ['cos', th]]), sig3],
      hand: F * printed(horizontal ? 'cos' : 'sin', th),
      hints: ['The component along the side the angle is measured from uses cos θ; the other uses sin θ.'],
      working: [
        { title: 'Formula', text: horizontal ? '$F_x = F\\cos\\theta$' : '$F_y = F\\sin\\theta$' },
        { title: 'Substitute', text: `$F_${horizontal ? 'x' : 'y'} = ${F}\\ \\text{N} \\times \\${horizontal ? 'cos' : 'sin'} ${th}^\\circ$` },
        { title: 'Answer', text: `$F_${horizontal ? 'x' : 'y'} = ${t3(value)}\\ \\text{N}$` },
      ],
      explanation: 'The angle is measured from the horizontal, so the horizontal component takes cos θ and the vertical one sin θ.',
      exact: value,
      unit: 'N',
      errors: [
        { value: other, mistake: 'Swapped sin and cos', why: `The angle is measured from the horizontal, so the ${horizontal ? 'horizontal component is F cos θ' : 'vertical component is F sin θ'}.`, key: true, misconceptionId: 'sin-cos-swap' },
        { value: F, mistake: 'Gave the whole force', why: 'A component of a slanting force is always less than the force itself.', misconceptionId: 'component-is-magnitude' },
      ],
    });
  },
  verify: (q) => {
    const [F, th] = readNumbers(q.prompt);
    const v = polar(F!, th!);
    return agrees(q, q.prompt.includes('horizontal component') ? v.x : v.y);
  },
};

const COMPONENTS = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8] as const;
/** Three components with a whole-number magnitude (1² + 2² + 2² = 3², ...), so the root comes out by hand (Ruling 3). */
const BOXES = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [6, 6, 7], [3, 4, 12], [2, 10, 11], [4, 8, 8], [3, 6, 6]] as const;
/** Plane pairs with a whole-number magnitude, for a sum or a difference. */
const PLANE_PAIRS = [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [0, 5], [5, 0], [0, 3], [4, 0]] as const;
const signed = (rng: { bool(): boolean }, x: number) => (rng.bool() ? -x : x);
/**
 * Pairs A, B (components −6 to 8 and −9 to 9) whose sum or difference has a whole-number size (Ruling 3): the result
 * is chosen first, then A, and B = A − r for a difference or r − A for a sum. Sets where a named mistake lands
 * within 1.5% of the answer are left out (Ruling 6).
 */
const SUM_DIFFERENCE = (() => {
  type P = { i: number; j: number };
  const out: { a: P; b: P; minus: boolean }[] = [];
  const results = PLANE_PAIRS.flatMap(([x, y]) => [[x, y], [-x, y], [x, -y], [-x, -y]]).map(([i, j]) => ({ i: i!, j: j! }));
  for (const r of results)
    for (const ai of COMPONENTS)
      for (const aj of COMPONENTS)
        for (const minus of [true, false]) {
          const a = { i: ai, j: aj };
          const b = minus ? { i: a.i - r.i, j: a.j - r.j } : { i: r.i - a.i, j: r.j - a.j };
          if ((b.i === 0 && b.j === 0) || Math.abs(b.i) > 9 || Math.abs(b.j) > 9) continue;
          const want = Math.hypot(r.i, r.j);
          const wrongOp = minus ? Math.hypot(a.i + b.i, a.j + b.j) : Math.hypot(a.i - b.i, a.j - b.j);
          const sizes = minus ? Math.abs(Math.hypot(a.i, a.j) - Math.hypot(b.i, b.j)) : Math.hypot(a.i, a.j) + Math.hypot(b.i, b.j);
          if (farFrom(want, [wrongOp, sizes])) out.push({ a, b, minus });
        }
  return out;
})();

export const magnitudeFromComponents: Template<NumericQuestion> = {
  ...meta('magnitude-components', 'resolution', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const [x, y, z] = rng.shuffle(rng.pick(BOXES));
    const v = { i: signed(rng, x!), j: signed(rng, y!), k: signed(rng, z!) };
    const size = hyp(v.i, v.j, v.k);
    return numeric({
      prompt: `A displacement is $\\vec{d} = ${texVector(v)}$, in metres. What is its magnitude, in m?`,
      hints: ['Square each component (a negative one squares to a positive number), add, then take the square root.'],
      working: [
        { title: 'Formula', text: '$d = \\sqrt{d_x^2 + d_y^2 + d_z^2}$' },
        { title: 'Substitute', text: `$d = \\sqrt{(${v.i})^2 + (${v.j})^2 + (${v.k})^2} = \\sqrt{${v.i ** 2 + v.j ** 2 + v.k ** 2}}$` },
        { title: 'Answer', text: `$d = ${t3(size)}\\ \\text{m}$` },
      ],
      explanation: 'The three components are at right angles to one another, so the magnitude follows from Pythagoras twice.',
      exact: size,
      unit: 'm',
      errors: [
        { value: v.i ** 2 + v.j ** 2 + v.k ** 2, mistake: 'Left out the square root', why: 'The sum of the squares is d², not d.', key: true, misconceptionId: 'forgot-root' },
        { value: Math.abs(v.i + v.j + v.k), mistake: 'Added the components', why: 'Perpendicular components do not add as numbers.', misconceptionId: 'components-add' },
        { value: hyp(v.i, v.j), mistake: 'Left out the k̂ component', why: 'The vector has three components; all three count.', misconceptionId: 'dropped-component' },
      ],
    });
  },
  verify: (q) => {
    const [v] = readVectors(q.prompt);
    // Magnitude as the square root of d·d, built from the components.
    return agrees(q, Math.sqrt(v!.i * v!.i + v!.j * v!.j + v!.k * v!.k));
  },
};

export const sumDifference: Template<NumericQuestion> = {
  ...meta('sum-difference', 'analytical-addition', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { a, b, minus } = rng.pick(SUM_DIFFERENCE);
    const s = minus ? 1 : -1;
    const want = hyp(a.i - s * b.i, a.j - s * b.j);
    const wrongOp = hyp(a.i + s * b.i, a.j + s * b.j);
    const sizes = minus ? Math.abs(hyp(a.i, a.j) - hyp(b.i, b.j)) : hyp(a.i, a.j) + hyp(b.i, b.j);
    return numeric({
      prompt: `Two vectors are $\\vec{A} = ${texVector(a)}$ and $\\vec{B} = ${texVector(b)}$. What is the magnitude of $\\vec{A} ${minus ? '-' : '+'} \\vec{B}$?`,
      hints: [`${minus ? 'Subtract' : 'Add'} the î components, then the ĵ components.`, 'Then find the magnitude from the two components.'],
      working: [
        { title: 'Components', text: `$\\vec{A} ${minus ? '-' : '+'} \\vec{B} = (${a.i} ${minus ? '-' : '+'} (${b.i}))\\hat{i} + (${a.j} ${minus ? '-' : '+'} (${b.j}))\\hat{j} = ${texVector({ i: a.i - s * b.i, j: a.j - s * b.j }) || '0'}$` },
        { title: 'Magnitude', text: `$|\\vec{A} ${minus ? '-' : '+'} \\vec{B}| = \\sqrt{(${a.i - s * b.i})^2 + (${a.j - s * b.j})^2}$` },
        { title: 'Answer', text: `$${t3(want)}$` },
      ],
      explanation: 'Vectors add and subtract component by component; only then is the magnitude found.',
      exact: want,
      unit: '1',
      errors: [
        { value: wrongOp, mistake: minus ? 'Added the components instead of subtracting' : 'Subtracted the components instead of adding', why: minus ? 'A − B = A + (−B): each component of B changes sign.' : 'For A + B each pair of components adds.', key: true, misconceptionId: 'sign-slip' },
        { value: sizes, mistake: minus ? 'Subtracted the magnitudes' : 'Added the magnitudes', why: 'Magnitudes combine as numbers only for vectors along one line.', misconceptionId: 'magnitudes-combined' },
      ],
    });
  },
  verify: (q) => {
    const [a, b] = readVectors(q.prompt);
    const s = q.prompt.includes('\\vec{A} -') ? -1 : 1;
    return agrees(q, Math.hypot(a!.i + s * b!.i, a!.j + s * b!.j));
  },
};

export const dotAngle: Template<NumericQuestion> = {
  ...meta('dot-angle', 'scalar-product', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const F = rng.pick([5, 8, 10, 12, 15, 20, 25, 40] as const);
    const d = rng.pick([2, 3, 4, 5, 6, 8, 10, 12] as const);
    const th = rng.pick([30, 60, 120, 150] as const);
    const W = F * d * cosD(th);
    return numeric({
      prompt: `A force of ${F} N acts on a trolley while it moves through a displacement of ${d} m. The angle between the force and the displacement is ${th}°. What is the scalar product $\\vec{F}\\cdot\\vec{d}$ (the work done), in J?`,
      conventions: [trigNote([['sin', th], ['cos', th]]), sig3],
      hand: F * d * printed('cos', th),
      hints: ['$\\vec{A}\\cdot\\vec{B} = AB\\cos\\theta$.'],
      working: [
        { title: 'Formula', text: '$\\vec{F}\\cdot\\vec{d} = Fd\\cos\\theta$' },
        { title: 'Substitute', text: `$\\vec{F}\\cdot\\vec{d} = ${F}\\ \\text{N}\\times${d}\\ \\text{m}\\times\\cos ${th}^\\circ$` },
        { title: 'Answer', text: `$\\vec{F}\\cdot\\vec{d} = ${t3(W)}\\ \\text{J}$` },
      ],
      explanation: 'Only the component of the force along the displacement, F cos θ, counts in the scalar product.',
      exact: W,
      unit: 'J',
      errors: [
        { value: F * d * sinD(th), mistake: 'Used sin θ', why: 'The scalar product uses cos θ; sin θ belongs to the vector product.', key: true, misconceptionId: 'dot-uses-sin' },
        { value: F * d, mistake: 'Left out the angle', why: 'F and d are not along one line, so only F cos θ acts along d.', misconceptionId: 'dot-ignores-angle' },
      ],
    });
  },
  verify: (q) => {
    const [F, d, th] = readNumbers(q.prompt);
    const f = polar(F!, th!);
    const s = polar(d!, 0);
    return agrees(q, f.x * s.x + f.y * s.y);
  },
};

const SMALL = [-4, -3, -2, -1, 1, 2, 3, 4, 5] as const;

type V3 = { i: number; j: number; k: number };
const sq = (v: V3) => v.i * v.i + v.j * v.j + v.k * v.k;
const dot3 = (a: V3, b: V3) => a.i * b.i + a.j * b.j + a.k * b.k;
/**
 * Pairs of small integer vectors (components −2 to 3, at least two of them non-zero) at a standard angle: cos θ is
 * ±½, ±1/√2 or ±√3/2, which a board student reads off without tables (Ruling 4). The test is exact in integers:
 * cos² θ = (A·B)²/(A²B²) is ¼, ½ or ¾.
 */
const STANDARD_PAIRS: [V3, V3][] = (() => {
  const range = [-2, -1, 0, 1, 2, 3];
  const vectors: V3[] = [];
  for (const i of range) for (const j of range) for (const k of range) if ([i, j, k].filter((x) => x !== 0).length >= 2) vectors.push({ i, j, k });
  const out: [V3, V3][] = [];
  for (const a of vectors)
    for (const b of vectors) {
      const d = dot3(a, b);
      const pq = sq(a) * sq(b);
      if (d !== 0 && (4 * d * d === pq || 2 * d * d === pq || 4 * d * d === 3 * pq)) out.push([a, b]);
    }
  return out;
})();

export const angleBetween: Template<NumericQuestion> = {
  ...meta('angle-between', 'scalar-product', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const [a, b] = rng.pick(STANDARD_PAIRS);
    const products = [a.i * b.i, a.j * b.j, a.k * b.k];
    const dot = dot3(a, b);
    const A = Math.sqrt(sq(a));
    const B = Math.sqrt(sq(b));
    const c = dot / (A * B);
    const th = Math.acos(c) / (Math.PI / 180);
    // The named slip: the first negative product taken as positive.
    const negative = products.find((x) => x < 0);
    const slipped = negative === undefined ? undefined : Math.acos((dot - 2 * negative) / (A * B)) / (Math.PI / 180);
    return numeric({
      prompt: `Find the angle between $\\vec{A} = ${texVector(a)}$ and $\\vec{B} = ${texVector(b)}$, in degrees.`,
      hints: ['cos θ = A·B/(AB), with A·B = A_xB_x + A_yB_y + A_zB_z.', 'Keep the signs of negative components. The ratio comes out as a standard value: ±0.5, ±0.707 or ±0.866.'],
      working: [
        { title: 'Scalar product', text: `$\\vec{A}\\cdot\\vec{B} = (${a.i})(${b.i}) + (${a.j})(${b.j}) + (${a.k})(${b.k}) = ${dot}$` },
        { title: 'Magnitudes', text: `$A = \\sqrt{${sq(a)}},\\ B = \\sqrt{${sq(b)}}$` },
        { title: 'Angle', text: `$\\cos\\theta = \\dfrac{${dot}}{\\sqrt{${sq(a)}}\\times\\sqrt{${sq(b)}}} = \\dfrac{${dot}}{\\sqrt{${sq(a) * sq(b)}}} = ${t3(c)}$, so $\\theta = ${t3(th)}^\\circ$` },
      ],
      explanation: 'A negative scalar product means an angle above 90°.',
      exact: th,
      unit: '°',
      errors: [
        { value: Math.asin(c) / (Math.PI / 180), mistake: 'Took the inverse sine', why: 'A·B = AB cos θ, so the ratio is cos θ.', key: true, misconceptionId: 'dot-uses-sin' },
        ...(slipped === undefined
          ? []
          : [{ value: slipped, mistake: 'Dropped the minus sign of a negative product in A·B', why: `That product is −${-negative!}, not ${-negative!}, so A·B = ${String(dot).replace('-', '−')}. The sign of each product changes the angle.`, misconceptionId: 'dot-sign-slip' }]),
      ],
    });
  },
  verify: (q) => {
    const [a, b] = readVectors(q.prompt);
    // The angle from the two directions in the plane they span: atan2 of |A × B| and A·B.
    const cx = a!.j * b!.k - a!.k * b!.j;
    const cy = a!.k * b!.i - a!.i * b!.k;
    const cz = a!.i * b!.j - a!.j * b!.i;
    return agrees(q, Math.atan2(Math.hypot(cx, cy, cz), a!.i * b!.i + a!.j * b!.j + a!.k * b!.k) / (Math.PI / 180), 1e-6);
  },
};

export const crossMagnitude: Template<NumericQuestion> = {
  ...meta('cross-magnitude', 'vector-product', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const A = rng.pick(SIZES);
    const B = rng.pick(SIZES);
    const th = rng.pick([30, 60, 120, 150] as const);
    const area = A * B * sinD(th);
    return numeric({
      prompt: `Two sides of a parallelogram are the vectors $\\vec{A}$ and $\\vec{B}$, of lengths ${A} cm and ${B} cm with ${th}° between them. Using the vector product, find the area of the parallelogram, in cm².`,
      conventions: [trigNote([['sin', th], ['cos', th]]), sig3],
      hand: A * B * printed('sin', th),
      hints: ['The magnitude of $\\vec{A}\\times\\vec{B}$ is AB sin θ, and it equals the area of the parallelogram on A and B.'],
      working: [
        { title: 'Formula', text: '$|\\vec{A}\\times\\vec{B}| = AB\\sin\\theta$' },
        { title: 'Substitute', text: `$|\\vec{A}\\times\\vec{B}| = ${A}\\times${B}\\times\\sin ${th}^\\circ$` },
        { title: 'Answer', text: `$\\text{area} = ${t3(area)}\\ \\text{cm}^2$` },
      ],
      explanation: 'The height of the parallelogram on base A is B sin θ, which is why the vector product uses sin θ.',
      exact: area,
      unit: 'cm²',
      errors: [
        { value: Math.abs(A * B * cosD(th)), mistake: 'Used cos θ', why: 'cos θ belongs to the scalar product; the vector product’s magnitude is AB sin θ.', key: true, misconceptionId: 'cross-uses-cos' },
        { value: A * B, mistake: 'Left out the angle', why: 'AB is the area only for a rectangle, when θ = 90°.', misconceptionId: 'cross-ignores-angle' },
      ],
    });
  },
  verify: (q) => {
    const [A, B, th] = readNumbers(q.prompt);
    const a = polar(A!, 0);
    const b = polar(B!, th!);
    return agrees(q, Math.abs(a.x * b.y - a.y * b.x));
  },
};

export const crossComponents: Template<McqQuestion> = {
  ...meta('cross-components', 'vector-product', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    // Draw pairs until the answer and the three named mistakes are four clearly different numbers.
    const apart = (xs: number[]) => xs.every((x, i) => xs.every((y, j) => i === j || Math.abs(x - y) > 0.04 * Math.max(Math.abs(x), Math.abs(y))));
    let a = { i: 1, j: 1 };
    let b = { i: 1, j: 1 };
    for (let tries = 0; tries < 40; tries++) {
      a = { i: rng.pick(SMALL), j: rng.pick(SMALL) };
      b = { i: rng.pick(SMALL), j: rng.pick(SMALL) };
      const zz = a.i * b.j - a.j * b.i;
      if (Math.abs(zz) >= 3 && apart([zz, -zz, a.i * b.j + a.j * b.i, a.i * b.i + a.j * b.j])) break;
    }
    const z = a.i * b.j - a.j * b.i;
    const plus = a.i * b.j + a.j * b.i;
    const dot = a.i * b.i + a.j * b.j;
    if (Math.abs(z) < 3) return null;
    const k = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v)} k̂`;
    const lone = (v: number) => (v < 0 ? `−${Math.abs(v)}` : String(v));
    return mcq(
      rng,
      {
        prompt: `Two vectors in the xy-plane are $\\vec{A} = ${texVector(a)}$ and $\\vec{B} = ${texVector(b)}$. What is $\\vec{A}\\times\\vec{B}$?`,
        hints: ['Use î × ĵ = k̂, ĵ × î = −k̂ and î × î = ĵ × ĵ = 0.', 'For vectors in the xy-plane, A × B = (A_xB_y − A_yB_x) k̂.'],
        working: [
          { title: 'Formula', text: '$\\vec{A}\\times\\vec{B} = (A_xB_y - A_yB_x)\\hat{k}$' },
          { title: 'Substitute', text: `$\\vec{A}\\times\\vec{B} = [(${a.i})(${b.j}) - (${a.j})(${b.i})]\\hat{k}$` },
          { title: 'Answer', text: `$\\vec{A}\\times\\vec{B} = ${z}\\hat{k}$` },
        ],
        explanation: 'The order matters: B × A would give the opposite vector.',
        correct: k(z),
        errors: [
          { value: k(-z), mistake: 'Worked out B × A', why: 'B × A = −(A × B): taking the products in the wrong order flips the sign.', key: true, misconceptionId: 'cross-commutes' },
          { value: k(plus), mistake: 'Added the two products', why: 'ĵ × î = −k̂, so the second product is subtracted.', misconceptionId: 'cross-sign' },
          { value: lone(dot), mistake: 'Worked out the scalar product', why: 'A_xB_x + A_yB_y is A·B, a scalar; the vector product is along k̂.', misconceptionId: 'dot-for-cross' },
        ],
      },
      { correct: z, of: lead },
    );
  },
  verify: (q) => {
    const [a, b] = readVectors(q.prompt);
    const text = chosen(q);
    return text.endsWith('k̂') && lead(text) === a!.i * b!.j - a!.j * b!.i;
  },
};

export const vectorTemplates: Template[] = [perpendicularResultant, resultantAngle, resultantDirection, component, magnitudeFromComponents, sumDifference, dotAngle, angleBetween, crossMagnitude, crossComponents] as Template[];
