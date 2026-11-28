import type { NumericQuestion } from '@centum/content-schema';
import { OPTICAL_MEDIA } from '@centum/facts';
import type { Template } from '@centum/generators';
import { traceSystem } from '@centum/optics-sim';
import { CARTESIAN, CBSE, CBSE_ADV, CHAPTER, ENTRANCE, NAMES, agrees, agreesTraced, n, near, numeric, readNumbers, show, signedConventions, tidy, traceSurfaces, tx } from './kit';

/**
 * The lens maker's formula (concept `lens-maker`) and power and lenses in contact (concept `power-combination`).
 * Focal lengths from radii are checked by tracing a ray through both faces with Snell's law; pairs in contact by
 * tracing element by element (@centum/optics-sim).
 */

const GLASS = OPTICAL_MEDIA.glass.n;

type Shape = 'biconvex' | 'biconcave' | 'plano-convex' | 'plano-concave';
/** The signed radii (R₁ for the face the light meets first) of each shape, from the sizes of its faces. */
function radii(shape: Shape, a: number, b: number): [number, number] {
  if (shape === 'biconvex') return [a, -b];
  if (shape === 'biconcave') return [-a, b];
  if (shape === 'plano-convex') return [a, Infinity];
  return [-a, Infinity];
}
const lensMakerFormula = (index: number, R1: number, R2: number) => 1 / ((index - 1) * (1 / R1 - 1 / R2));
/** The focal point of a thin lens of the given faces, by Snell's law at each face (both vertices at x = 0). */
const tracedFocal = (index: number, R1: number, R2: number, outside = 1) =>
  traceSurfaces(-Infinity, [
    { x0: 0, R: R1, n1: outside, n2: index },
    { x0: 0, R: R2, n1: index, n2: outside },
  ], Math.min(Math.abs(R1), Math.abs(R2)));

const SIZES = [10, 12, 15, 20, 24, 30, 40, 60];
/** The reprint's worked example (faces of 10 cm and 15 cm, f = 12 cm, so n = 1.5), which no seed may reproduce. */
const isBookExample = (index: number, a: number, b: number) => index === 1.5 && a * b === 150 && a + b === 25;
/** Biconvex lenses (index, face sizes in cm) whose focal length is tidy. */
const INDEX_CASES = [1.4, 1.5, 1.6, 1.75].flatMap((index) =>
  SIZES.flatMap((a) => SIZES.flatMap((b) => (tidy(1 / ((index - 1) * (1 / a + 1 / b))) && !isBookExample(index, a, b) ? [{ index, a, b }] : []))),
);
const describe = (shape: Shape, a: number, b: number) =>
  shape === 'biconvex' || shape === 'biconcave'
    ? a === b
      ? `an equi${shape.slice(2)} lens whose faces each have a radius of curvature of ${a} cm`
      : `a ${shape} lens whose faces have radii of curvature of ${a} cm (the face the light meets first) and ${b} cm`
    : `a ${shape} lens whose curved face, of radius of curvature ${a} cm, faces the incoming light`;

/** Reads the shape and signed radii back from a prompt. */
function shapeFrom(prompt: string): { shape: Shape; R1: number; R2: number } {
  const shape: Shape = prompt.includes('plano-convex') ? 'plano-convex' : prompt.includes('plano-concave') ? 'plano-concave' : prompt.includes('concave') ? 'biconcave' : 'biconvex';
  const nums = readNumbers(prompt.slice(prompt.indexOf(' lens whose')));
  const a = nums[0]!;
  const b = prompt.includes('each have') || shape.startsWith('plano') ? a : nums[1]!;
  const [R1, R2] = radii(shape, a, b);
  return { shape, R1, R2 };
}

export const lensMakerF: Template<NumericQuestion> = {
  id: `${CHAPTER}.lens-maker-f`,
  chapterId: CHAPTER,
  conceptId: 'lens-maker',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const shape = rng.pick(['biconvex', 'biconvex', 'biconcave', 'plano-convex', 'plano-concave'] as const);
    const a = rng.pick(SIZES);
    const b = shape.startsWith('plano') ? a : rng.bool(0.4) ? a : rng.pick(SIZES);
    const [R1, R2] = radii(shape, a, b);
    const f = lensMakerFormula(GLASS, R1, R2);
    if (!tidy(f)) return null;
    const K = 1 / R1 - 1 / R2;
    return numeric({
      prompt: `An optician grinds ${describe(shape, a, b)}, from glass of refractive index ${GLASS}. Find the focal length f of the lens in air.`,
      conventions: signedConventions(3, 'Give f with its sign'),
      hints: ['R₁ is the face the light meets first. A face is positive when its centre of curvature lies along the incident light.', 'Use 1/f = (n − 1)(1/R₁ − 1/R₂); a plane face has 1/R = 0.'],
      working: [
        { title: 'Signs', text: `$R_1 = ${Number.isFinite(R1) ? n(R1) : '\\infty'}\\,\\text{cm}$, $R_2 = ${Number.isFinite(R2) ? n(R2) : '\\infty'}\\,\\text{cm}$` },
        { title: 'Formula', text: '$\\dfrac{1}{f} = (n - 1)\\left(\\dfrac{1}{R_1} - \\dfrac{1}{R_2}\\right)$' },
        { title: 'Substitute', text: `$\\dfrac{1}{f} = ${n(GLASS - 1)}\\left(\\dfrac{1}{${tx(R1)}} - ${Number.isFinite(R2) ? `\\dfrac{1}{${tx(R2)}}` : '0'}\\right)$` },
        { title: 'Answer', text: `$f = ${show(f, 3).tex}\\,\\text{cm}$ (${f > 0 ? 'converging' : 'diverging'})` },
      ],
      explanation: 'A lens thicker in the middle converges light (f > 0); one thinner in the middle diverges it (f < 0). Tighter curves or denser glass make a stronger lens.',
      exact: f,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        {
          value: 1 / ((GLASS - 1) * (1 / R1 + (Number.isFinite(R2) ? 1 / R2 : 0))),
          mistake: 'Gave R₂ the wrong sign',
          why:
            shape === 'biconcave'
              ? 'The second face of a biconcave lens has its centre of curvature along the light, beyond the lens: R₂ > 0.'
              : 'The second face of a biconvex lens has its centre of curvature against the light, on the side the light comes from: R₂ < 0.',
          misconceptionId: 'lm-r2-sign',
        },
        { value: 1 / (GLASS * K), mistake: 'Used n instead of n − 1', why: 'The bending depends on how much the glass differs from air: (n − 1).', misconceptionId: 'lm-no-minus-one' },
        { value: (GLASS - 1) * K, mistake: 'Gave 1/f as f', why: 'The formula gives 1/f; take the reciprocal.', misconceptionId: 'lm-reciprocal' },
      ],
    });
  },
  verify: (q) => {
    const [index] = readNumbers(q.prompt.slice(q.prompt.indexOf('refractive index')));
    const { R1, R2 } = shapeFrom(q.prompt);
    return agreesTraced(q, tracedFocal(index!, R1, R2));
  },
};

export const lensMakerN: Template<NumericQuestion> = {
  id: `${CHAPTER}.lens-maker-n`,
  chapterId: CHAPTER,
  conceptId: 'lens-maker',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const { index, a, b } = rng.pick(rng.bool(0.5) ? INDEX_CASES.filter((c) => c.a === c.b) : INDEX_CASES.filter((c) => c.a !== c.b));
    const [R1, R2] = radii('biconvex', a, b);
    const f = lensMakerFormula(index, R1, R2);
    const K = 1 / R1 - 1 / R2;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} has ${describe('biconvex', a, b)}, made of a transparent material, and measures its focal length in air as ${n(f)} cm. Find the refractive index of the material.`,
      conventions: signedConventions(3, 'Give n'),
      hints: ['Sign the radii first: R₁ > 0 and R₂ < 0 for a biconvex lens.', 'Rearrange 1/f = (n − 1)(1/R₁ − 1/R₂) for n − 1, then add 1.'],
      working: [
        { title: 'Signs', text: `$f = +${n(f)}\\,\\text{cm}$, $R_1 = +${a}\\,\\text{cm}$, $R_2 = -${b}\\,\\text{cm}$` },
        { title: 'Formula', text: '$n - 1 = \\dfrac{1}{f\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right)}$' },
        { title: 'Substitute', text: `$n - 1 = \\dfrac{1}{${n(f)}\\left(\\frac{1}{${a}} + \\frac{1}{${b}}\\right)} = ${n(index - 1, 3)}$` },
        { title: 'Answer', text: `$n = ${show(index, 3).tex}$` },
      ],
      explanation: 'The lens maker’s formula links the focal length to the material and the curves, so a measured f and measured radii give the index.',
      exact: index,
      sig: 3,
      unit: '1',
      errors: [
        { value: index - 1, mistake: 'Forgot to add 1', why: 'The formula gives n − 1; n itself is one more.', misconceptionId: 'lm-n-inverted' },
        { value: 1 + 1 / (f * (1 / R1 + 1 / R2)), mistake: 'Gave R₂ the wrong sign', why: 'For a biconvex lens R₂ < 0, so 1/R₁ − 1/R₂ adds the two curvatures.', misconceptionId: 'lm-r2-sign' },
        { value: 1 + f * K, mistake: 'Turned the fraction upside down', why: 'n − 1 = 1/[f(1/R₁ − 1/R₂)], not f(1/R₁ − 1/R₂).', misconceptionId: 'lm-n-inverted' },
      ],
    });
  },
  verify: (q) => {
    const { R1, R2 } = shapeFrom(q.prompt);
    const nums = readNumbers(q.prompt);
    const f = nums.at(-1)!;
    return agreesTraced(q, q.exact!) && near(tracedFocal(q.exact!, R1, R2), f, 1e-6);
  },
};

const GLASSES = [OPTICAL_MEDIA.glass, OPTICAL_MEDIA.crownGlass, OPTICAL_MEDIA.denseFlint];

export const lensInLiquid: Template<NumericQuestion> = {
  id: `${CHAPTER}.lens-in-liquid`,
  chapterId: CHAPTER,
  conceptId: 'lens-maker',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 2,
  marks: 4,
  generate(rng) {
    const g = rng.pick(GLASSES);
    const w = OPTICAL_MEDIA.water;
    // A 20 cm lens of n = 1.5 put in water is the reprint's worked example; no seed gives it.
    const fa = rng.pick(g === OPTICAL_MEDIA.glass ? [10, 12, 15, 18, 25, 30] : [10, 12, 15, 18, 20, 25, 30]);
    const fl = (fa * (g.n - 1)) / (g.n / w.n - 1);
    return numeric({
      prompt: `A thin convex lens of ${g.name.toLowerCase()} (refractive index ${g.n}) has a focal length of ${fa} cm in air. Find its focal length when it is immersed in water of refractive index ${w.n}.`,
      conventions: [CARTESIAN, 'A calculator may be used. Give f with its sign, to 3 significant figures.'],
      hints: ['In water the bending depends on the glass’s index relative to water, n_g/n_w.', 'The radii do not change, so (1/R₁ − 1/R₂) is the same in both media: divide the two lens maker equations.'],
      working: [
        { title: 'In air', text: `$\\dfrac{1}{f_a} = (${g.n} - 1)\\left(\\dfrac{1}{R_1} - \\dfrac{1}{R_2}\\right)$` },
        { title: 'In water', text: `$\\dfrac{1}{f_w} = \\left(\\dfrac{${g.n}}{${w.n}} - 1\\right)\\left(\\dfrac{1}{R_1} - \\dfrac{1}{R_2}\\right)$` },
        { title: 'Divide', text: `$f_w = f_a\\dfrac{${g.n} - 1}{${g.n}/${w.n} - 1} = ${fa}\\times\\dfrac{${n(g.n - 1)}}{${n(g.n / w.n - 1, 4)}}$` },
        { title: 'Answer', text: `$f_w = ${show(fl, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'Water is closer in index to glass than air is, so the lens bends light less and its focal length grows several times.',
      exact: fl,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: fa, mistake: 'Kept the focal length in air', why: 'f depends on the surrounding medium through n_g/n_w.', misconceptionId: 'lens-always-converging' },
        { value: (fa * (g.n - 1)) / (g.n - w.n), mistake: 'Used n_g − n_w without the factor n_w', why: 'With the relative index, 1/f_w = (n_g/n_w − 1)(1/R₁ − 1/R₂) = (n_g − n_w)/n_w × (…).', misconceptionId: 'lm-relative-index' },
        { value: fa * w.n, mistake: 'Multiplied f by the index of water', why: 'The change comes from (n_g − 1)/(n_g/n_w − 1), not from n_w alone.', misconceptionId: 'lm-relative-index' },
      ],
    });
  },
  verify: (q) => {
    const [index, fa, nw] = readNumbers(q.prompt);
    // An equiconvex lens with that focal length in air, traced in water.
    const R = 2 * (index! - 1) * fa!;
    return near(tracedFocal(index!, R, -R), fa!, 1e-6) && agreesTraced(q, tracedFocal(index!, R, -R, nw!));
  },
};

export const lensPower: Template<NumericQuestion> = {
  id: `${CHAPTER}.lens-power`,
  chapterId: CHAPTER,
  conceptId: 'power-combination',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const convex = rng.bool();
    const lens = convex ? 'convex' : 'concave';
    if (rng.bool()) {
      // Not 50 cm: f = 0.5 m is the reprint's worked example.
      const F = rng.pick([10, 12.5, 20, 25, 40, 80, 125, 200]);
      const f = convex ? F : -F;
      const P = 100 / f;
      return numeric({
        prompt: `A thin ${lens} lens has a focal length of ${n(F)} cm. What is its power?`,
        conventions: signedConventions(3, 'Give P with its sign'),
        hints: ['P = 1/f with f in metres; the unit is the dioptre, D = m⁻¹.', `A ${lens} lens ${convex ? 'converges' : 'diverges'} light: what sign does its power have?`],
        working: [
          { title: 'Focal length in metres', text: `$f = ${n(f / 100, 4)}\\,\\text{m}$` },
          { title: 'Formula', text: '$P = \\dfrac{1}{f}$' },
          { title: 'Answer', text: `$P = \\dfrac{1}{${tx(f / 100, 4)}} = ${show(P, 3).tex}\\,\\text{D}$` },
        ],
        explanation: 'A shorter focal length bends light more, so it has a larger power. Converging lenses have positive power; diverging lenses negative.',
        exact: P,
        sig: 3,
        unit: 'D',
        errors: [
          { value: 1 / f, mistake: 'Used f in centimetres', why: 'A dioptre is per metre: convert f to metres first.', misconceptionId: 'power-cm' },
          { value: -P, mistake: 'Gave the wrong sign', why: `A ${lens} lens has ${convex ? 'positive' : 'negative'} power.`, misconceptionId: 'power-sign' },
        ],
      });
    }
    const Pm = rng.pick([1.5, 2, 2.5, 4, 5, 8]);
    const P = convex ? Pm : -Pm;
    const f = 100 / P;
    return numeric({
      prompt: `${rng.pick(NAMES)}’s prescription asks for a ${lens} lens of power ${convex ? '+' : '−'}${n(Pm)} D. What is its focal length in centimetres?`,
      conventions: signedConventions(3, 'Give f with its sign'),
      hints: ['f = 1/P gives f in metres.'],
      working: [
        { title: 'Formula', text: '$f = \\dfrac{1}{P}$' },
        { title: 'Substitute', text: `$f = \\dfrac{1}{${tx(P)}}\\,\\text{m} = ${n(f / 100, 4)}\\,\\text{m}$` },
        { title: 'Answer', text: `$f = ${show(f, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'The power in dioptres is the reciprocal of the focal length in metres, and they share a sign.',
      exact: f,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: 1 / P, mistake: 'Gave the answer in metres', why: 'f = 1/P is in metres; multiply by 100 for centimetres.', misconceptionId: 'power-cm' },
        { value: -f, mistake: 'Gave the wrong sign', why: `A ${lens} lens has a ${convex ? 'positive' : 'negative'} focal length.`, misconceptionId: 'power-sign' },
      ],
    });
  },
  verify: (q) => {
    const [x] = readNumbers(q.prompt);
    const sign = q.prompt.includes('concave') ? -1 : 1;
    return agrees(q, 100 / (sign * Math.abs(x!)));
  },
};

/** The focal point of a row of thin lenses at the given positions, traced element by element. */
const tracedPairFocal = (fs: number[], gap = 0) =>
  traceSystem(
    fs.map((f, i) => ({ kind: f > 0 ? ('convex-lens' as const) : ('concave-lens' as const), f, x: i * gap })),
    -Infinity,
    { angle: 1e-3 },
  ).v;

const CONTACT = [10, 12, 15, 20, 24, 25, 30, 40, 50, 60];
/** Pairs whose asked-for answer (P in dioptres or f in cm) is tidy; never the reprint's exercise (30 cm with a 20 cm concave lens). */
const PAIR_CASES = CONTACT.flatMap((F1) =>
  CONTACT.filter((x) => x !== F1).flatMap((F2) =>
    (['concave', 'convex'] as const).flatMap((second) =>
      [true, false].flatMap((askPower) => {
        if (F1 === 30 && F2 === 20 && second === 'concave') return [];
        const f2 = second === 'concave' ? -F2 : F2;
        const P = 100 / F1 + 100 / f2;
        const f = 1 / (1 / F1 + 1 / f2);
        return Math.abs(P) > 1e-9 && tidy(askPower ? P : f) && Math.abs(f) <= 400 ? [{ F1, F2, second, askPower }] : [];
      }),
    ),
  ),
);
/** Lenses in contact and objects that give a tidy final image (never an object at the first lens's focus). */
const IMAGE_CASES = [10, 12, 15, 20].flatMap((F1) =>
  [20, 24, 30, 40, 60]
    .filter((x) => x > F1)
    .flatMap((F2) =>
      [15, 20, 24, 30, 36, 40, 45, 50, 60, 75, 90].flatMap((a) => {
        const f = 1 / (1 / F1 - 1 / F2);
        const v = 1 / (1 / f - 1 / a);
        return a !== F1 && Math.abs(a - f) >= 1 && tidy(v) && Math.abs(v) <= 400 ? [{ F1, F2, a }] : [];
      }),
    ),
);

export const contactPair: Template<NumericQuestion> = {
  id: `${CHAPTER}.contact-pair`,
  chapterId: CHAPTER,
  conceptId: 'power-combination',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const second = rng.bool(0.7) ? 'concave' : 'convex';
    const askPower = rng.bool();
    const { F1, F2 } = rng.pick(PAIR_CASES.filter((c) => c.second === second && c.askPower === askPower));
    const f1 = F1;
    const f2 = second === 'concave' ? -F2 : F2;
    const P = 100 / f1 + 100 / f2;
    const f = 1 / (1 / f1 + 1 / f2);
    const want = askPower ? P : f;
    return numeric({
      prompt: `A thin convex lens of focal length ${F1} cm is held in contact with a thin ${second} lens of focal length ${F2} cm. Find the ${askPower ? 'power P' : 'focal length f'} of the combination.`,
      conventions: signedConventions(3, askPower ? 'Give P with its sign' : 'Give f with its sign'),
      hints: ['Thin lenses in contact add their powers: P = P₁ + P₂, or 1/f = 1/f₁ + 1/f₂.', 'Keep each sign: a concave lens has a negative focal length and power.'],
      working: [
        { title: 'Signs', text: `$f_1 = +${F1}\\,\\text{cm}$, $f_2 = ${n(f2)}\\,\\text{cm}$` },
        { title: 'Formula', text: '$\\dfrac{1}{f} = \\dfrac{1}{f_1} + \\dfrac{1}{f_2}$, $P = P_1 + P_2$' },
        { title: 'Substitute', text: `$P = \\dfrac{100}{${F1}} + \\dfrac{100}{${tx(f2)}} = ${n(P, 3)}\\,\\text{D}$` },
        { title: 'Answer', text: askPower ? `$P = ${show(P, 3).tex}\\,\\text{D}$` : `$f = \\dfrac{100}{${n(P, 3)}}\\,\\text{cm} = ${show(f, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: `The pair acts as one ${P > 0 ? 'converging' : 'diverging'} lens. Its power is the algebraic sum of the two powers.`,
      exact: want,
      sig: 3,
      unit: askPower ? 'D' : 'cm',
      ...(askPower ? {} : { unitChoices: ['cm', 'm'] }),
      errors: askPower
        ? [
            { value: 100 / F1 + 100 / F2, mistake: 'Added the powers without their signs', why: 'A concave lens has negative power; the sum is algebraic.', misconceptionId: 'contact-signs-dropped' },
            { value: 1 / f1 + 1 / f2, mistake: 'Used f in centimetres', why: 'Powers in dioptres need f in metres.', misconceptionId: 'power-cm' },
          ]
        : [
            { value: f1 + f2, mistake: 'Added the focal lengths', why: 'Powers add, so the reciprocals of the focal lengths add.', misconceptionId: 'contact-f-add' },
            { value: 1 / f1 + 1 / f2, mistake: 'Gave 1/f as f', why: 'The sum is 1/f; take the reciprocal.', misconceptionId: 'contact-reciprocal' },
            { value: 1 / (1 / F1 + 1 / F2), mistake: 'Ignored the signs', why: 'A concave lens has a negative focal length.', misconceptionId: 'contact-signs-dropped' },
          ],
    });
  },
  verify: (q) => {
    const [F1, F2] = readNumbers(q.prompt);
    const f2 = q.prompt.includes('thin concave') ? -F2! : F2!;
    const f = tracedPairFocal([F1!, f2]);
    return agreesTraced(q, q.prompt.includes('power P') ? 100 / f : f);
  },
};

export const contactImage: Template<NumericQuestion> = {
  id: `${CHAPTER}.contact-image`,
  chapterId: CHAPTER,
  conceptId: 'power-combination',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const { F1, F2, a } = rng.pick(IMAGE_CASES);
    const f = 1 / (1 / F1 - 1 / F2);
    const v = 1 / (1 / f - 1 / a);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} tapes a thin convex lens of focal length ${F1} cm against a thin concave lens of focal length ${F2} cm, and places an object ${a} cm in front of the pair. Find the image distance v from the pair.`,
      conventions: signedConventions(3, 'Give v with its sign'),
      hints: ['Replace the pair by one lens: 1/f = 1/f₁ + 1/f₂, with the concave lens negative.', 'Then use 1/v − 1/u = 1/f with u negative.'],
      working: [
        { title: 'The pair', text: `$\\dfrac{1}{f} = \\dfrac{1}{${F1}} + \\dfrac{1}{-${F2}}$, so $f = ${show(f, 3).tex}\\,\\text{cm}$` },
        { title: 'Lens formula', text: `$\\dfrac{1}{v} = \\dfrac{1}{f} + \\dfrac{1}{u} = \\dfrac{1}{${n(f, 3)}} + \\dfrac{1}{-${a}}$` },
        { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{cm}$ (${v > 0 ? 'real, beyond the pair' : 'virtual, on the object’s side'})` },
      ],
      explanation: 'Thin lenses in contact act as one lens of the combined power; the image of the first lens is the object of the second, which gives the same answer.',
      exact: v,
      sig: 3,
      unit: 'cm',
      unitChoices: ['cm', 'm'],
      errors: [
        { value: 1 / (1 / (F1 - F2) - 1 / a), mistake: 'Added the focal lengths', why: 'Powers add, not focal lengths: 1/f = 1/f₁ + 1/f₂.', misconceptionId: 'contact-f-add' },
        { value: 1 / (1 / (1 / (1 / F1 + 1 / F2)) - 1 / a), mistake: 'Ignored the sign of the concave lens', why: 'A concave lens has a negative focal length, so it weakens the pair.', misconceptionId: 'contact-signs-dropped' },
        { value: -v, mistake: 'Gave v the wrong sign', why: v > 0 ? 'A real image forms beyond the pair, along the light: v > 0.' : 'A virtual image is on the object’s side: v < 0.', misconceptionId: 'contact-signs-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [F1, F2, a] = readNumbers(q.prompt);
    const r = traceSystem(
      [
        { kind: 'convex-lens', f: F1!, x: 0 },
        { kind: 'concave-lens', f: -F2!, x: 0 },
      ],
      -a!,
    );
    return agreesTraced(q, r.v);
  },
};

export const lensMakerTemplates = [lensMakerF, lensMakerN, lensInLiquid] as Template[];
export const powerTemplates = [lensPower, contactPair, contactImage] as Template[];
