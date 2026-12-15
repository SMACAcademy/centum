import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { nuclearDensity, nuclearRadius } from '@centum/modern-sim';
import { CBSE_ADV, CHAPTER, R0_FM, TEX, U, U_STATED, agrees, change, given, massNumbers, mcq, n, nuc, numeric, readNumbers, show, valueAfter } from './kit';

/**
 * Size and density of a nucleus (concept `nuclear-size`, NCERT 13.3): R = R₀A^(1/3) and a density that does not
 * depend on A. Every answer is re-solved with @centum/modern-sim: nuclearRadius for radii, and nuclearDensity, which
 * integrates the nuclear volume numerically, for densities. Mass numbers are perfect cubes where a cube root is
 * taken, so the working is by hand.
 */

/**
 * Nuclei with a perfect-cube mass number, as [symbol, A, Z, cube root]. Hydrogen-1 (A = 1) serves in ratios; A = 8 is
 * left out because no nucleus of A = 8 lasts (beryllium-8 falls apart into two alpha particles at once).
 */
const HYDROGEN = ['H', 1, 1, 1] as const;
const CUBES = [
  ['Al', 27, 13, 3],
  ['Zn', 64, 30, 4],
  ['Te', 125, 52, 5],
  ['Po', 216, 84, 6],
] as const;
const RATIO_NUCLEI = [HYDROGEN, ...CUBES] as const;

export const radiusFromA: Template<NumericQuestion> = {
  id: `${CHAPTER}.radius-from-a`,
  chapterId: CHAPTER,
  conceptId: 'nuclear-size',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const [symbol, A, Z, root] = rng.pick(CUBES);
    const R = R0_FM * root;
    return numeric({
      prompt: `Estimate the radius of the ${nuc(symbol, A, Z)} nucleus, in fm, using R = R₀A^(1/3). ${given('R0')}`,
      hints: ['Take the cube root of the mass number.', `${A} is a perfect cube.`],
      working: [
        { title: 'Formula', text: '$R = R_0A^{1/3}$' },
        { title: 'Substitute', text: `$R = ${TEX.R0}\\,\\text{fm}\\times(${A})^{1/3} = ${TEX.R0}\\times${root}\\,\\text{fm}$` },
        { title: 'Answer', text: `$R = ${show(R, 2).tex}\\,\\text{fm} = ${show(R, 2).tex}\\times10^{-15}\\,\\text{m}$` },
      ],
      explanation: 'The radius grows only as the cube root of A: eight times the nucleons make a nucleus twice as wide.',
      exact: R,
      sig: 2,
      unit: 'fm',
      unitChoices: ['fm', 'm'],
      errors: [
        { value: R0_FM * A, mistake: 'Multiplied R₀ by A', why: 'R grows as A^(1/3), not as A.', misconceptionId: 'radius-proportional-a' },
        { value: R0_FM * Math.sqrt(A), mistake: 'Took the square root of A', why: 'The power is 1/3: the volume, not the area, grows in step with A.', misconceptionId: 'radius-root-a' },
        { value: R0_FM, mistake: 'Gave R₀ as the radius', why: 'R₀ is the radius per cube root of a nucleon; multiply by A^(1/3).', misconceptionId: 'r0-not-r' },
      ],
    });
  },
  verify: (q) => {
    const [A] = massNumbers(q.prompt);
    return agrees(q, nuclearRadius({ A: A!, R0: valueAfter(q.prompt, 'R₀ = ') * 1e-15 }) * 1e15);
  },
};

export const radiusRatio: Template<NumericQuestion> = {
  id: `${CHAPTER}.radius-ratio`,
  chapterId: CHAPTER,
  conceptId: 'nuclear-size',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const i = rng.int(0, RATIO_NUCLEI.length - 2);
    const j = rng.int(i + 1, RATIO_NUCLEI.length - 1);
    const small = RATIO_NUCLEI[i]!;
    const large = RATIO_NUCLEI[j]!;
    const ratio = small[3] / large[3];
    return numeric({
      prompt: `What is the ratio R₁/R₂ of the radius of the ${nuc(small[0], small[1], small[2])} nucleus to that of the ${nuc(large[0], large[1], large[2])} nucleus? Use R = R₀A^(1/3); ${given('R0').replace(/^Take /, 'take ')}`,
      hints: ['R₀ cancels in the ratio.', 'R₁/R₂ = (A₁/A₂)^(1/3).'],
      working: [
        { title: 'Ratio', text: '$\\dfrac{R_1}{R_2} = \\left(\\dfrac{A_1}{A_2}\\right)^{1/3}$' },
        { title: 'Substitute', text: `$\\dfrac{R_1}{R_2} = \\left(\\dfrac{${small[1]}}{${large[1]}}\\right)^{1/3} = \\dfrac{${small[3]}}{${large[3]}}$` },
        { title: 'Answer', text: `$\\dfrac{R_1}{R_2} = ${show(ratio, 3).tex}$` },
      ],
      explanation: 'The volumes are in the ratio of the mass numbers; the radii only in its cube root.',
      exact: ratio,
      sig: 3,
      unit: '1',
      errors: [
        { value: small[1] / large[1], mistake: 'Took the ratio of the mass numbers', why: 'R ∝ A^(1/3): take the cube root of the ratio.', misconceptionId: 'ratio-not-cube-rooted' },
        { value: large[3] / small[3], mistake: 'Turned the ratio upside down', why: 'R₁ belongs to the lighter nucleus, so the ratio is less than 1.', misconceptionId: 'ratio-inverted-size' },
        { value: Math.sqrt(small[1] / large[1]), mistake: 'Took the square root', why: 'The power is 1/3, not 1/2.', misconceptionId: 'radius-root-a' },
      ],
    });
  },
  verify: (q) => {
    const [A1, A2] = massNumbers(q.prompt);
    return agrees(q, nuclearRadius({ A: A1! }) / nuclearRadius({ A: A2! }));
  },
};

export const massNumberFromRadius: Template<NumericQuestion> = {
  id: `${CHAPTER}.mass-number-from-radius`,
  chapterId: CHAPTER,
  conceptId: 'nuclear-size',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const k = rng.pick([2, 3, 4, 5, 6] as const);
    const A = k ** 3;
    return numeric({
      prompt: `The radius of a certain nucleus is ${k} times the radius of the hydrogen nucleus ${nuc('H', 1, 1)}. What is its mass number? Use R = R₀A^(1/3); ${given('R0').replace(/^Take /, 'take ')}`,
      conventions: ['Give the mass number as a whole number.'],
      hints: ['For ¹H, A = 1, so R = R₀.', 'R/R₀ = A^(1/3): cube the ratio.'],
      working: [
        { title: 'Ratio', text: `$\\dfrac{R}{R_{\\text{H}}} = \\left(\\dfrac{A}{1}\\right)^{1/3} = ${k}$` },
        { title: 'Cube it', text: `$A = ${k}^3$` },
        { title: 'Answer', text: `$A = ${A}$` },
      ],
      explanation: 'Doubling the radius takes eight times the nucleons, because the volume goes as R³.',
      exact: A,
      sig: String(A).length,
      unit: '1',
      errors: [
        { value: k, mistake: 'Took A equal to the ratio of the radii', why: 'R ∝ A^(1/3), so A ∝ R³: cube the ratio.', misconceptionId: 'a-from-radius-not-cubed' },
        { value: k * k, mistake: 'Squared the ratio', why: 'The radius goes as the cube root of A, so cube the ratio.', misconceptionId: 'radius-root-a' },
        { value: 3 * k, mistake: 'Multiplied the ratio by 3', why: 'Cubing means k × k × k, not 3k.', misconceptionId: 'a-from-radius-not-cubed' },
      ],
    });
  },
  verify: (q) => {
    const k = readNumbers(q.prompt)[0]!;
    return near1(nuclearRadius({ A: q.answer }) / nuclearRadius({ A: 1 }), k) && q.answer === q.exact;
  },
};

const near1 = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

/** Nuclei for the density item, with their atomic masses (u); the nucleus's mass is taken as that of the atom. */
const DENSE = [
  ['Al', 27, 13, 26.98],
  ['Ca', 40, 20, 39.96],
  ['Co', 59, 27, 58.93],
  ['Zr', 90, 40, 89.9],
  ['Sn', 120, 50, 119.9],
  ['U', 238, 92, 238.05],
] as const;

export const nuclearDensityTemplate: Template<NumericQuestion> = {
  id: `${CHAPTER}.nuclear-density`,
  chapterId: CHAPTER,
  conceptId: 'nuclear-size',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const [symbol, A, Z, M] = rng.pick(DENSE);
    const R = R0_FM * 1e-15 * Math.cbrt(A);
    const mass = M * U_STATED;
    const volume = (4 / 3) * Math.PI * R ** 3;
    const rho = mass / volume;
    return numeric({
      prompt: `The ${nuc(symbol, A, Z)} nucleus has a mass of ${n(M, 2)} u. Treating it as a sphere of radius R = R₀A^(1/3), find its density, in kg/m³. ${given('R0', 'u')}`,
      hints: ['Mass in kg: multiply by 1.66 × 10⁻²⁷.', 'V = (4/3)πR³ = (4/3)πR₀³A, with R₀ in metres.'],
      working: [
        { title: 'Mass', text: `$m = ${n(M, 2)}\\times${TEX.u}\\,\\text{kg} = ${show(mass, 4).tex}\\,\\text{kg}$` },
        { title: 'Volume', text: `$V = \\tfrac{4}{3}\\pi R_0^3A = \\tfrac{4}{3}\\pi(${TEX.R0}\\times10^{-15})^3\\times${A}\\,\\text{m}^3 = ${show(volume, 4).tex}\\,\\text{m}^3$` },
        { title: 'Answer', text: `$\\rho = \\dfrac{m}{V} = ${show(rho, 3).tex}\\,\\text{kg m}^{-3}$` },
      ],
      explanation: 'A cancels between the mass and the volume, so every nucleus has about the same density, some 10¹⁴ times that of water.',
      exact: rho,
      sig: 3,
      unit: 'kg/m³',
      errors: [
        { value: rho * A, mistake: 'Used R₀ as the radius', why: 'The radius is R₀A^(1/3), so the volume holds a factor A.', misconceptionId: 'r0-not-r' },
        { value: (rho * 4) / 3, mistake: 'Took the volume as πR³', why: 'A sphere’s volume is (4/3)πR³.', misconceptionId: 'volume-no-four-thirds' },
        { value: M / volume, mistake: 'Left the mass in u', why: 'Turn u into kg first: 1 u = 1.66 × 10⁻²⁷ kg.', misconceptionId: 'mass-u-not-kg' },
        { value: rho * 1e-45, mistake: 'Left R₀ in femtometres', why: '1 fm = 10⁻¹⁵ m, so R³ carries 10⁻⁴⁵.', misconceptionId: 'fm-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [A] = massNumbers(q.prompt);
    const M = valueAfter(q.prompt, 'a mass of ');
    // The checker converts the mass with its own 1 u; pass the mass that makes M × (stated 1 u) kg.
    return agrees(q, nuclearDensity({ A: A!, mass: (M * valueAfter(q.prompt, '1 u = ')) / U, R0: valueAfter(q.prompt, 'R₀ = ') * 1e-15 }), 1e-7);
  },
};

const sizeQuantity = ['radius', 'volume', 'density'] as const;

/** What happens to a nucleus's radius, volume or density when A grows k³ times. Verify takes the factor from the checker. */
export const sizeChange: Template<McqQuestion> = {
  id: `${CHAPTER}.size-change`,
  chapterId: CHAPTER,
  conceptId: 'nuclear-size',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const [small, large] = rng.pick([
      [HYDROGEN, CUBES[0]],
      [HYDROGEN, CUBES[1]],
      [HYDROGEN, CUBES[2]],
      [HYDROGEN, CUBES[3]],
      [CUBES[0], CUBES[3]],
    ] as const);
    const k = large[3] / small[3];
    const what = rng.pick(sizeQuantity);
    const factor = what === 'radius' ? k : what === 'volume' ? k ** 3 : 1;
    const errors =
      what === 'density'
        ? [
            { value: change(k ** 3), mistake: 'Thought heavier nuclei are denser', why: 'The mass and the volume both grow as A, so their ratio stays the same.', misconceptionId: 'density-grows-a', key: true as const },
            { value: change(1 / k ** 3), mistake: 'Thought a bigger nucleus is less dense', why: 'The volume grows exactly as fast as the mass.', misconceptionId: 'density-falls-a' },
            { value: change(k), mistake: 'Followed the radius', why: 'Density is mass over volume; A cancels.', misconceptionId: 'density-grows-a' },
          ]
        : what === 'radius'
          ? [
              { value: change(k ** 3), mistake: 'Took the radius as proportional to A', why: 'R = R₀A^(1/3): the radius grows as the cube root.', misconceptionId: 'radius-proportional-a', key: true as const },
              { value: change(1), mistake: 'Thought every nucleus has the same size', why: 'More nucleons need more room: R grows as A^(1/3).', misconceptionId: 'r0-not-r' },
              { value: change(k ** 1.5), mistake: 'Took the radius as proportional to √A', why: 'The power is 1/3, not 1/2.', misconceptionId: 'radius-root-a' },
            ]
          : [
              { value: change(k), mistake: 'Followed the radius', why: 'Volume goes as R³, so it grows as A.', misconceptionId: 'ratio-not-cube-rooted', key: true as const },
              { value: change(k ** 2), mistake: 'Let the volume grow like R²', why: 'Volume goes as R³, which is proportional to A.', misconceptionId: 'radius-root-a' },
              { value: change(1), mistake: 'Thought the volume is fixed', why: 'Each nucleon takes up about the same room, so V ∝ A.', misconceptionId: 'density-grows-a' },
            ];
    const law = what === 'radius' ? 'R = R₀A^(1/3)' : what === 'volume' ? 'V = (4/3)πR₀³A' : 'ρ = Au/[(4/3)πR₀³A]';
    return mcq(rng, {
      prompt: `Compare the ${nuc(large[0], large[1], large[2])} nucleus with the lighter ${nuc(small[0], small[1], small[2])} nucleus. Going from the lighter nucleus to the heavier one, what happens to the ${what} of the nucleus? Take R = R₀A^(1/3) and the mass of each nucleus as A u; ${given('R0').replace(/^Take /, 'take ')}`,
      hints: [`Use ${law}.`],
      working: [{ title: 'Ratio', text: `With ${law}, A grows by the factor ${large[1]}/${small[1]}, so the ${what} changes by the factor ${what === 'radius' ? `(${large[1]}/${small[1]})^(1/3) = ${large[3]}/${small[3]}` : what === 'volume' ? `${large[1]}/${small[1]}` : '1'}.` }],
      explanation: 'Volume grows in step with A, so the radius grows only as A^(1/3) and the density does not change.',
      correct: change(factor),
      errors,
    });
  },
  verify: (q) => {
    const [Alarge, Asmall] = massNumbers(q.prompt);
    const answer = q.options.find((o) => o.id === q.answer)!.text;
    const radiusFactor = nuclearRadius({ A: Alarge! }) / nuclearRadius({ A: Asmall! });
    const factor = /radius of/.test(q.prompt) ? radiusFactor : /volume of/.test(q.prompt) ? radiusFactor ** 3 : nuclearDensity({ A: Alarge! }) / nuclearDensity({ A: Asmall! });
    return answer === change(factor);
  },
};

export const sizeTemplates: Template[] = [radiusFromA, radiusRatio, massNumberFromRadius, nuclearDensityTemplate, sizeChange] as Template[];
