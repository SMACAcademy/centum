import type { NumericQuestion } from '@centum/content-schema';
import { OPTICAL_MEDIA } from '@centum/facts';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, agrees, minDeviationByScan, n, numeric, prismDeviation, readNumbers, show, snellDeg } from './kit';

/**
 * Refraction through a prism (concept `prism`). Deviations are checked by Snell's law at both faces; the index from
 * the minimum deviation by scanning the angle of incidence for the least deviation, never by the formula.
 */

const GLASS = OPTICAL_MEDIA.glass.n;

export const prismDeviationT: Template<NumericQuestion> = {
  id: `${CHAPTER}.prism-deviation`,
  chapterId: CHAPTER,
  conceptId: 'prism',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const A = rng.pick([45, 50, 60]);
    const i = rng.pick([40, 45, 50, 55, 60, 65, 70]);
    const r1 = snellDeg(1, GLASS, i)!;
    const d = prismDeviation(A, GLASS, i);
    if (d === null) return null;
    if (rng.bool()) {
      const e = Math.round(d + A - i);
      const delta = i + e - A;
      return numeric({
        prompt: `A ray meets one face of a glass prism of angle ${A}° at an angle of incidence of ${i}°, and leaves the other face at an angle of emergence of ${e}°. Find the angle of deviation.`,
        conventions: ['Give the answer in degrees, to 3 significant figures.'],
        hints: ['The deviation is the sum of the turns at the two faces: (i − r₁) + (e − r₂).', 'With r₁ + r₂ = A this becomes δ = i + e − A.'],
        working: [
          { title: 'Formula', text: '$\\delta = i + e - A$' },
          { title: 'Substitute', text: `$\\delta = ${i}^\\circ + ${e}^\\circ - ${A}^\\circ$` },
          { title: 'Answer', text: `$\\delta = ${delta}^\\circ$` },
        ],
        explanation: 'The ray bends towards the base at each face; the two turns add up to i + e − A.',
        exact: delta,
        sig: 3,
        unit: '°',
        errors: [
          { value: i + e + A, mistake: 'Added the prism angle', why: 'r₁ + r₂ = A is taken away: δ = (i − r₁) + (e − r₂) = i + e − A.', misconceptionId: 'deviation-formula' },
          { value: i + e, mistake: 'Left out the prism angle', why: 'The refractions inside account for A: δ = i + e − A.', misconceptionId: 'deviation-formula' },
        ],
      });
    }
    const r1Shown = Number(r1.toFixed(1));
    const r2 = A - r1Shown;
    return numeric({
      prompt: `A ray enters a glass prism of angle ${A}° and is refracted at the first face at an angle of ${n(r1Shown, 1)}° to the normal. At what angle does it meet the second face (measured from the normal there)?`,
      conventions: ['Give the answer in degrees, to 3 significant figures.'],
      hints: ['Inside the prism the normals to the two faces meet at an angle of 180° − A.', 'That makes r₁ + r₂ = A.'],
      working: [
        { title: 'Geometry', text: '$r_1 + r_2 = A$' },
        { title: 'Substitute', text: `$r_2 = ${A}^\\circ - ${n(r1Shown, 1)}^\\circ$` },
        { title: 'Answer', text: `$r_2 = ${show(r2, 3).tex}^\\circ$` },
      ],
      explanation: 'In the quadrilateral formed by the two faces and the two normals, two angles are right angles, so the angle between the normals is 180° − A and the triangle inside gives r₁ + r₂ = A.',
      exact: r2,
      sig: 3,
      unit: '°',
      errors: [
        { value: 180 - A - r1Shown, mistake: 'Used r₁ + r₂ = 180° − A', why: '180° − A is the angle between the normals; the angles in the triangle give r₁ + r₂ = A.', misconceptionId: 'prism-r-sum' },
        { value: r1Shown, mistake: 'Took r₂ = r₁', why: 'r₁ = r₂ only at minimum deviation; in general r₂ = A − r₁.', misconceptionId: 'prism-r-sum' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (q.prompt.includes('angle of deviation')) {
      const [A, i, e] = nums;
      // The data must be a ray this glass really gives (to the whole degree the emergence is printed to).
      return agrees(q, i! + e! - A!) && Math.abs(prismDeviation(A!, GLASS, i!)! - q.exact!) <= 0.5 + 1e-9;
    }
    const [A, r1] = nums;
    return agrees(q, A! - r1!);
  },
};

export const thinPrism: Template<NumericQuestion> = {
  id: `${CHAPTER}.thin-prism`,
  chapterId: CHAPTER,
  conceptId: 'prism',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const m = rng.pick([OPTICAL_MEDIA.glass, OPTICAL_MEDIA.crownGlass, OPTICAL_MEDIA.denseFlint]);
    const A = rng.pick([2, 3, 4, 5, 6, 8]);
    const delta = (m.n - 1) * A;
    return numeric({
      prompt: `${rng.pick(NAMES)} uses a thin prism of angle ${A}°, made of ${m.name.toLowerCase()} of refractive index ${m.n}, to shift a beam slightly. By how much does the prism deviate a ray near minimum deviation?`,
      conventions: ['Give the answer in degrees, to 3 significant figures.'],
      hints: ['For a thin prism the sines can be replaced by the angles.', 'Then D = (n − 1)A.'],
      working: [
        { title: 'Formula', text: '$D = (n - 1)A$' },
        { title: 'Substitute', text: `$D = (${m.n} - 1)\\times${A}^\\circ$` },
        { title: 'Answer', text: `$D = ${show(delta, 3).tex}^\\circ$` },
      ],
      explanation: 'A thin prism deviates light only a little, by about (n − 1) times its angle.',
      exact: delta,
      sig: 3,
      unit: '°',
      errors: [
        { value: m.n * A, mistake: 'Used nA', why: 'Glass with n = 1 (like air) would not deviate at all: the factor is n − 1.', misconceptionId: 'thin-prism-n' },
        { value: A / (m.n - 1), mistake: 'Divided by n − 1', why: 'D grows with both n − 1 and A: D = (n − 1)A.', misconceptionId: 'thin-prism-n' },
      ],
    });
  },
  // The thin-prism result is the small-angle limit, so it agrees with the scanned least deviation to about 0.2%.
  verify: (q) => {
    const [A, index] = readNumbers(q.prompt);
    return agrees(q, (index! - 1) * A!) && Math.abs(minDeviationByScan(A!, index!) - q.exact!) <= 0.005 * q.exact!;
  },
};

/** Prism angles and minimum deviations, with the sines printed to 3 decimals. */
const MIN_DEV = [
  [60, 30],
  [60, 34],
  [60, 36],
  [60, 38],
  [60, 42],
  [60, 44],
  [60, 46],
  [60, 48],
  [50, 30],
  [50, 34],
  [50, 36],
  [50, 40],
] as const;
const sin3 = (deg: number) => Number(Math.sin((deg * Math.PI) / 180).toFixed(3));

export const prismIndex: Template<NumericQuestion> = {
  id: `${CHAPTER}.prism-index`,
  chapterId: CHAPTER,
  conceptId: 'prism',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [A, D] = rng.pick(MIN_DEV);
    const top = (A + D) / 2;
    const half = A / 2;
    const sTop = sin3(top);
    const sHalf = sin3(half);
    const index = sTop / sHalf;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `In a school laboratory, ${who} finds that a prism of angle ${A}° gives a minimum deviation of ${D}°. Take sin ${top}° = ${sTop.toFixed(3)} and sin ${half}° = ${sHalf.toFixed(3)}. Find the refractive index of the prism.`,
      hints: ['At minimum deviation the ray passes symmetrically: i = e and r₁ = r₂ = A/2.', 'Then i = (A + D_m)/2 and n = sin i / sin r.'],
      working: [
        { title: 'Formula', text: '$n = \\dfrac{\\sin\\frac{A + D_m}{2}}{\\sin\\frac{A}{2}}$' },
        { title: 'Substitute', text: `$n = \\dfrac{\\sin ${top}^\\circ}{\\sin ${half}^\\circ} = \\dfrac{${sTop.toFixed(3)}}{${sHalf.toFixed(3)}}$` },
        { title: 'Answer', text: `$n = ${show(index, 3).tex}$` },
      ],
      explanation: 'Measuring A and D_m is how the refractive index of a prism is found in the laboratory.',
      exact: index,
      sig: 3,
      unit: '1',
      errors: [
        { value: sin3(A + D) / sin3(A), mistake: 'Left out the halves', why: 'At minimum deviation i = (A + D_m)/2 and r = A/2: both angles are halved.', misconceptionId: 'min-dev-no-half' },
        { value: sHalf / sTop, mistake: 'Turned the ratio upside down', why: 'n = sin i / sin r, and i is the larger angle, so n > 1.', misconceptionId: 'min-dev-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [A, D, top, sTop, half, sHalf] = readNumbers(q.prompt);
    // The printed sines are the sines of the printed angles, and a prism of this index really has this least deviation.
    const sinesRight = Math.abs(sin3(top!) - sTop!) < 1e-12 && Math.abs(sin3(half!) - sHalf!) < 1e-12 && top === (A! + D!) / 2 && half === A! / 2;
    return sinesRight && agrees(q, sTop! / sHalf!) && Math.abs(minDeviationByScan(A!, q.exact!) - D!) < 0.2;
  },
};

export const prismTemplates = [prismDeviationT, thinPrism, prismIndex] as Template[];
