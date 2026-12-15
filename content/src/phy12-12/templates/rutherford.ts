import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE_ADV, CHAPTER, E, K, TEX, agrees, change, given, mcq, numeric, readNumbers, show, turningPoint } from './kit';

/**
 * The alpha particle aimed head-on at a nucleus (concept `alpha-trajectory`, reprint 12.2.1): at the distance of
 * closest approach d its kinetic energy has all become potential energy, K = 2Zke²/d. Every answer is re-solved by
 * `turningPoint` (kit), which finds d by bisection on the energy balance with @centum/em-sim's point-charge potential,
 * from the numbers printed in the prompt.
 */

/** 'a' or 'an' before a metal's name. */
const an = (name: string) => (/^[aeiou]/.test(name) ? 'an' : 'a');

const FOILS = [
  { name: 'gold', Z: 79 },
  { name: 'silver', Z: 47 },
  { name: 'copper', Z: 29 },
  { name: 'aluminium', Z: 13 },
  { name: 'platinum', Z: 78 },
  { name: 'lead', Z: 82 },
  { name: 'tin', Z: 50 },
] as const;
const ENERGIES = [4.0, 4.5, 5.0, 6.0, 7.0, 7.5, 8.0, 9.0] as const;
const FM = 1e-15;
const MEV = 1e6 * E;

const fmNote = '(1 fm = 10⁻¹⁵ m.)';

export const closestApproach: Template<NumericQuestion> = {
  id: `${CHAPTER}.closest-approach`,
  chapterId: CHAPTER,
  conceptId: 'alpha-trajectory',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const foil = rng.pick(FOILS);
    const energy = rng.pick(ENERGIES);
    const KJ = energy * MEV;
    const d = (2 * foil.Z * K * E * E) / KJ;
    const dfm = d / FM;
    return numeric({
      prompt: `An alpha particle of kinetic energy ${energy.toFixed(1)} MeV moves straight towards ${an(foil.name)} ${foil.name} nucleus (Z = ${foil.Z}), which stays at rest. How close does it come to the centre of the nucleus before it stops and turns back, in fm? ${given('k', 'e', 'MeV')} ${fmNote}`,
      hints: ['At the closest point all the kinetic energy has become electric potential energy.', 'The alpha particle carries charge 2e and the nucleus Ze: K = (1/4πε₀)(2e)(Ze)/d.'],
      working: [
        { title: 'Energy balance', text: '$K = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{(2e)(Ze)}{d}$, so $d = \\dfrac{2Ze^2}{4\\pi\\varepsilon_0 K}$' },
        { title: 'Substitute', text: `$d = \\dfrac{2\\times${foil.Z}\\times${TEX.k}\\times(${TEX.e})^2}{${energy.toFixed(1)}\\times1.6\\times10^{-13}}\\,\\text{m} = ${show(d, 3).tex}\\,\\text{m}$` },
        { title: 'Answer', text: `$d = ${show(dfm, 3).tex}\\,\\text{fm}$` },
      ],
      explanation: 'The nucleus must be smaller than this distance: the alpha particle turns back without touching it.',
      exact: dfm,
      sig: 3,
      unit: 'fm',
      unitChoices: ['fm', 'm'],
      errors: [
        { value: dfm / 2, mistake: 'Gave the alpha particle charge e', why: 'An alpha particle is a helium nucleus: its charge is 2e.', misconceptionId: 'alpha-charge-e' },
        { value: d, mistake: 'Gave the distance in metres', why: 'The answer is asked in fm: divide metres by 10⁻¹⁵.', misconceptionId: 'fm-slip' },
        { value: (2 * foil.Z * K * E * E) / (energy * 1e6) / FM, mistake: 'Used the energy in eV as joules', why: 'K must be in joules: 1 MeV = 1.6 × 10⁻¹³ J.', misconceptionId: 'mev-not-converted' },
        { value: (2 * foil.Z * K * E) / KJ / FM, mistake: 'Used e instead of e²', why: 'Each charge carries a factor e: (2e)(Ze) = 2Ze².', misconceptionId: 'e-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [energy, Z] = readNumbers(q.prompt);
    return agrees(q, turningPoint({ Z: Z!, kineticEnergy: energy! * MEV }) / FM, 1e-8);
  },
};

const SAME_RATIO_FOILS = [
  [{ name: 'aluminium', Z: 13 }, { name: 'iron', Z: 26 }],
  [{ name: 'silicon', Z: 14 }, { name: 'nickel', Z: 28 }],
  [{ name: 'manganese', Z: 25 }, { name: 'tin', Z: 50 }],
  [{ name: 'calcium', Z: 20 }, { name: 'zirconium', Z: 40 }],
  [{ name: 'iron', Z: 26 }, { name: 'platinum', Z: 78 }],
] as const;

/**
 * What a change to the alpha particle's energy or to the nucleus does to the distance of closest approach. Each
 * option is a factor; verify re-computes it from two turning points.
 */
export const closestApproachChange: Template<McqQuestion> = {
  id: `${CHAPTER}.closest-approach-change`,
  chapterId: CHAPTER,
  conceptId: 'alpha-trajectory',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const k = rng.pick([2, 3, 4] as const);
      const K1 = rng.pick([2.0, 2.5] as const);
      const foil = rng.pick(FOILS);
      const up = rng.bool();
      const [from, to] = up ? [K1, K1 * k] : [K1 * k, K1];
      const factor = from / to;
      return mcq(rng, {
        prompt: `An alpha particle of ${from.toFixed(1)} MeV is aimed straight at ${an(foil.name)} ${foil.name} nucleus (Z = ${foil.Z}). It is replaced by an alpha particle of ${to.toFixed(1)} MeV, aimed the same way. What happens to the distance of closest approach?`,
        hints: ['At closest approach K = (1/4πε₀)(2e)(Ze)/d.'],
        working: [{ title: 'Ratio', text: `$d \\propto \\dfrac{1}{K}$, so $d$ changes by the factor ${from.toFixed(1)}/${to.toFixed(1)}.` }],
        explanation: 'A more energetic alpha particle gets closer before the repulsion stops it.',
        correct: change(factor),
        errors: [
          { value: change(1 / factor), mistake: 'Took d to grow with the energy', why: 'More kinetic energy needs more potential energy to stop it, and U = 2Zke²/d is larger when d is smaller.', misconceptionId: 'closest-proportional-energy', key: true },
          { value: change(factor * factor), mistake: 'Used the inverse square of the energy', why: 'The potential energy goes as 1/d, not 1/d², so d ∝ 1/K.', misconceptionId: 'closest-inverse-square' },
          { value: change(1), mistake: 'Took d to be fixed by the nucleus', why: 'The alpha particle stops before touching the nucleus; where it stops depends on its energy.', misconceptionId: 'closest-is-radius' },
        ],
      });
    }
    const pair = rng.pick(SAME_RATIO_FOILS);
    const up = rng.bool();
    const [a, b] = up ? [pair[0], pair[1]] : [pair[1], pair[0]];
    const energy = rng.pick(ENERGIES);
    const factor = b.Z / a.Z;
    return mcq(rng, {
      prompt: `An alpha particle of ${energy.toFixed(1)} MeV is aimed straight at ${an(a.name)} ${a.name} nucleus (Z = ${a.Z}). The ${a.name} foil is replaced by ${an(b.name)} ${b.name} foil (Z = ${b.Z}), and an alpha particle of the same energy is aimed the same way. What happens to the distance of closest approach?`,
      hints: ['At closest approach K = (1/4πε₀)(2e)(Ze)/d.'],
      working: [{ title: 'Ratio', text: `$d \\propto Z$ at a fixed $K$, so $d$ changes by the factor ${b.Z}/${a.Z}.` }],
      explanation: 'A nucleus with more charge repels harder, so it turns the alpha particle back from farther away.',
      correct: change(factor),
      errors: [
        { value: change(1 / factor), mistake: 'Took a larger charge to let the alpha particle closer', why: 'More nuclear charge means more repulsion: d = 2Zke²/K grows with Z.', misconceptionId: 'closest-inverse-charge', key: true },
        { value: change(factor * factor), mistake: 'Squared the change in charge', why: 'The nuclear charge appears once in (2e)(Ze); only e is squared.', misconceptionId: 'e-not-squared' },
        { value: change(1), mistake: 'Took d to be the same for every nucleus', why: 'Where the alpha particle stops depends on how hard the nucleus repels it.', misconceptionId: 'closest-is-radius' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const answer = q.options.find((o) => o.id === q.answer)!.text;
    let factor: number;
    if (/foil is replaced/.test(q.prompt)) {
      const [energy, Z1, Z2] = nums;
      factor = turningPoint({ Z: Z2!, kineticEnergy: energy! * MEV }) / turningPoint({ Z: Z1!, kineticEnergy: energy! * MEV });
    } else {
      const [K1, Z, K2] = nums;
      factor = turningPoint({ Z: Z!, kineticEnergy: K2! * MEV }) / turningPoint({ Z: Z!, kineticEnergy: K1! * MEV });
    }
    return answer === change(factor);
  },
};

/** No 30 fm: on gold that is the reprint's own worked example run backwards (rulings-2-phy12-12 R2-11). */
const DISTANCES = [15, 20, 25, 35, 40, 45, 50, 60] as const;

/** The least energy an alpha particle needs to come within a stated distance of a nucleus. */
export const alphaEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.alpha-energy`,
  chapterId: CHAPTER,
  conceptId: 'alpha-trajectory',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const foil = rng.pick(FOILS);
    const dfm = rng.pick(DISTANCES);
    const d = dfm * FM;
    const KJ = (2 * foil.Z * K * E * E) / d;
    const KMeV = KJ / MEV;
    return numeric({
      prompt: `In a scattering experiment, an alpha particle is aimed head-on at ${an(foil.name)} ${foil.name} nucleus (Z = ${foil.Z}), which stays at rest. What is the least kinetic energy the alpha particle needs to come within ${dfm} fm of the centre of the nucleus, in MeV? ${given('k', 'e', 'MeV')} ${fmNote}`,
      hints: ['At the closest point the kinetic energy has all become potential energy.', 'K = (1/4πε₀)(2e)(Ze)/d; then divide joules by 1.6 × 10⁻¹³ to get MeV.'],
      working: [
        { title: 'Formula', text: '$K = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{2Ze^2}{d}$' },
        { title: 'Substitute', text: `$K = \\dfrac{2\\times${foil.Z}\\times${TEX.k}\\times(${TEX.e})^2}{${dfm}\\times10^{-15}}\\,\\text{J} = ${show(KJ, 3).tex}\\,\\text{J}$` },
        { title: 'Answer', text: `$K = \\dfrac{${show(KJ, 4).tex}}{1.6\\times10^{-13}}\\,\\text{MeV} = ${show(KMeV, 3).tex}\\,\\text{MeV}$` },
      ],
      explanation: 'Any less energy and the alpha particle turns back farther out.',
      exact: KMeV,
      sig: 3,
      unit: 'MeV',
      unitChoices: ['MeV', 'J'],
      errors: [
        { value: KMeV / 2, mistake: 'Gave the alpha particle charge e', why: 'An alpha particle is a helium nucleus: its charge is 2e.', misconceptionId: 'alpha-charge-e' },
        { value: KJ, mistake: 'Stopped at joules', why: 'The answer is asked in MeV: divide by 1.6 × 10⁻¹³ J per MeV.', misconceptionId: 'mev-not-converted' },
        { value: (2 * foil.Z * K * E * E) / dfm / MEV, mistake: 'Left the distance in fm', why: 'd must be in metres: 1 fm = 10⁻¹⁵ m.', misconceptionId: 'fm-slip' },
      ],
    });
  },
  verify: (q) => {
    const [Z, dfm] = readNumbers(q.prompt);
    // The stated energy must stop the alpha particle exactly at the stated distance.
    return q.exact !== undefined && Math.abs(turningPoint({ Z: Z!, kineticEnergy: q.exact * MEV }) - dfm! * FM) <= 1e-8 * dfm! * FM && agrees(q, q.exact);
  },
};

export const rutherfordTemplates: Template[] = [closestApproach, closestApproachChange, alphaEnergy] as Template[];
