import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { BOHR_PRECISE, bohrOrbit, ionisationEnergy as simIonisation } from '@centum/modern-sim';
import { CBSE_ADV, CHAPTER, E, E1_STATED, EPS0, H, ME, TEX, agrees, agreesStated, given, levelEV, numeric, readNumbers, show } from './kit';

/**
 * The energy of the nth orbit (concept `bohr-energy`, reprint 12.4): Eₙ = −13.6/n² eV, K = −E and U = 2E, and
 * Eₙ = −me⁴/(8n²ε₀²h²) from the constants. A question built on −13.6/n² eV states it and is checked against
 * modern-sim's orbit with BOHR_PRECISE (−13.606 eV, within 1 part in 10³); one that states the constants is checked
 * with the rounded facts; one that gives the total energy is checked through the simulated ratios K/E and U/E.
 */

const LEVELS = [2, 3, 4, 5, 6] as const;

export const levelEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.level-energy`,
  chapterId: CHAPTER,
  conceptId: 'bohr-energy',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const level = rng.pick(LEVELS);
    const energy = -E1_STATED / (level * level);
    return numeric({
      prompt: `What is the total energy of the electron in the orbit n = ${level} of a hydrogen atom, in eV? ${given('En')}`,
      hints: ['Put n into Eₙ = −13.6/n² eV; keep the minus sign.'],
      working: [
        { title: 'Formula', text: '$E_n = -\\dfrac{13.6}{n^2}\\,\\text{eV}$' },
        { title: 'Substitute', text: `$E_{${level}} = -\\dfrac{13.6}{${level}^2}\\,\\text{eV}$` },
        { title: 'Answer', text: `$E_{${level}} = ${show(energy, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'The energy is negative because the electron is bound; it rises towards 0 as n grows.',
      exact: energy,
      sig: 3,
      unit: 'eV',
      errors: [
        { value: -E1_STATED / level, mistake: 'Divided by n instead of n²', why: 'Eₙ = −13.6/n² eV.', misconceptionId: 'energy-over-n' },
        { value: E1_STATED / (level * level), mistake: 'Dropped the minus sign', why: 'A bound electron has negative total energy.', misconceptionId: 'energy-positive' },
        { value: -E1_STATED * level * level, mistake: 'Multiplied by n²', why: 'Outer levels are less tightly bound: |Eₙ| falls as 1/n².', misconceptionId: 'energy-times-n2' },
      ],
    });
  },
  verify: (q) => {
    const [level] = readNumbers(q.prompt);
    return agreesStated(q, levelEV(level!));
  },
};

/**
 * Totals a hydrogen orbit really has, −13.6/n² eV for n = 2 to 6, to 3 figures (rulings-2-phy12-12 R2-10: −6.8, −2.5
 * and −4.2 eV are no level of hydrogen, and −13.6 eV was the reprint's own exercise).
 */
const TOTALS = [3.4, 1.51, 0.85, 0.544, 0.378] as const;

/** Kinetic or potential energy from the total energy of a Bohr orbit, through modern-sim's ratios K/E and U/E. */
export const kineticPotential: Template<NumericQuestion> = {
  id: `${CHAPTER}.kinetic-potential`,
  chapterId: CHAPTER,
  conceptId: 'bohr-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const total = -rng.pick(TOTALS);
    const want = rng.pick(['kinetic', 'potential'] as const);
    const exact = want === 'kinetic' ? -total : 2 * total;
    const totalText = total.toFixed(total > -1 ? 3 : 2).replace(/0+$/, '').replace(/\.$/, '').replace('-', '−');
    return numeric({
      prompt: `In Bohr’s model, the total energy of the electron in one orbit of a hydrogen atom is ${totalText} eV. What is its ${want} energy in this orbit, in eV?`,
      conventions: ['Take the potential energy as zero when the electron is far from the nucleus. Give the answer to 3 significant figures.'],
      hints: ['For an orbit held by an inverse-square force, K = −E and U = 2E.'],
      working: [
        { title: 'Relations', text: '$K = \\dfrac{e^2}{8\\pi\\varepsilon_0 r}$, $U = -\\dfrac{e^2}{4\\pi\\varepsilon_0 r} = -2K$, so $E = K + U = -K$' },
        { title: 'Answer', text: want === 'kinetic' ? `$K = -E = ${show(exact, 3).tex}\\,\\text{eV}$` : `$U = 2E = ${show(exact, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'The kinetic energy is always positive and the potential energy twice the total, both negative and twice as deep.',
      exact,
      sig: 3,
      unit: 'eV',
      errors:
        want === 'kinetic'
          ? [
              { value: total, mistake: 'Took the kinetic energy to equal the total energy', why: 'K = −E: the kinetic energy is positive.', misconceptionId: 'ke-equals-e' },
              { value: -total / 2, mistake: 'Halved the total energy', why: 'U = −2K, so E = −K and K = −E exactly.', misconceptionId: 'ke-half' },
              { value: -2 * total, mistake: 'Gave the size of the potential energy', why: 'That is |U| = 2|E|; the kinetic energy is half of it.', misconceptionId: 'ke-equals-pe' },
            ]
          : [
              { value: total, mistake: 'Took the potential energy to equal the total energy', why: 'U = 2E: twice as negative.', misconceptionId: 'pe-equals-e' },
              { value: -2 * total, mistake: 'Dropped the minus sign', why: 'The potential energy of the attracted electron is negative.', misconceptionId: 'pe-positive' },
              { value: total / 2, mistake: 'Halved the total energy', why: 'U = 2E, not E/2.', misconceptionId: 'pe-equals-e' },
            ],
    });
  },
  verify: (q) => {
    const [total] = readNumbers(q.prompt);
    const orbit = bohrOrbit({ n: 1 });
    const ratio = /kinetic energy in this orbit/.test(q.prompt) ? orbit.kineticEnergy / orbit.energy : orbit.potentialEnergy / orbit.energy;
    return agrees(q, ratio * total!);
  },
};

export const ionisationEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.ionisation-energy`,
  chapterId: CHAPTER,
  conceptId: 'bohr-energy',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const level = rng.pick([1, 2, 3, 4, 5] as const);
    const ie = E1_STATED / (level * level);
    const where = level === 1 ? 'in the ground state (n = 1)' : `in the level n = ${level}`;
    return numeric({
      prompt: `How much energy must be supplied to free the electron of a hydrogen atom ${where}, leaving it at rest far from the nucleus, in eV? ${given('En')}`,
      hints: ['Freed and at rest far away, the electron has energy 0.', 'The energy needed is 0 − Eₙ.'],
      working: [
        { title: 'Formula', text: '$\\Delta E = 0 - E_n = \\dfrac{13.6}{n^2}\\,\\text{eV}$' },
        { title: 'Substitute', text: `$\\Delta E = \\dfrac{13.6}{${level}^2}\\,\\text{eV}$` },
        { title: 'Answer', text: `$\\Delta E = ${show(ie, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'The higher the level, the less energy is needed to free the electron; from the ground state it is 13.6 eV, the ionisation energy.',
      exact: ie,
      sig: 3,
      unit: 'eV',
      errors: [
        { value: -ie, mistake: 'Gave the level’s energy', why: 'The energy supplied is positive: 0 − Eₙ.', misconceptionId: 'ionisation-negative' },
        ...(level > 1 ? [{ value: E1_STATED - ie, mistake: 'Found the energy to reach this level from the ground state', why: 'That is the excitation energy; to free the electron it must go from n to ∞.', misconceptionId: 'ionisation-from-ground' }] : []),
        ...(level > 1 ? [{ value: E1_STATED / level, mistake: 'Divided by n instead of n²', why: 'Eₙ = −13.6/n² eV.', misconceptionId: 'energy-over-n' }] : []),
      ],
    });
  },
  verify: (q) => {
    const level = /ground state/.test(q.prompt) ? 1 : readNumbers(q.prompt)[0]!;
    return agreesStated(q, simIonisation({ n: level, constants: BOHR_PRECISE }) / BOHR_PRECISE.e);
  },
};

export const energyFromConstants: Template<NumericQuestion> = {
  id: `${CHAPTER}.energy-from-constants`,
  chapterId: CHAPTER,
  conceptId: 'bohr-energy',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const level = rng.pick([1, 2, 3] as const);
    const energy = -(ME * E ** 4) / (8 * level * level * EPS0 * EPS0 * H * H);
    return numeric({
      prompt: `Use Bohr’s expression for the energy of the nth orbit, Eₙ = −mₑe⁴/(8n²ε₀²h²), to find the total energy of the electron in the orbit n = ${level} of the hydrogen atom, in J. ${given('h', 'me', 'e', 'eps0')}`,
      hints: ['Work out e⁴, ε₀² and h² separately first.', 'Keep the minus sign: the electron is bound.'],
      working: [
        { title: 'Formula', text: '$E_n = -\\dfrac{m_e e^4}{8n^2\\varepsilon_0^2h^2}$' },
        { title: 'Substitute', text: `$E_{${level}} = -\\dfrac{${TEX.me}\\times(${TEX.e})^4}{8\\times${level}^2\\times(${TEX.eps0})^2\\times(${TEX.h})^2}\\,\\text{J}$` },
        { title: 'Answer', text: `$E_{${level}} = ${show(energy, 3).tex}\\,\\text{J}$` },
      ],
      explanation: 'With these rounded constants E₁ is −2.16 × 10⁻¹⁸ J; the reprint’s −2.18 × 10⁻¹⁸ J (−13.6 eV) uses more precise ones.',
      exact: energy,
      sig: 3,
      unit: 'J',
      errors: [
        { value: -energy, mistake: 'Dropped the minus sign', why: 'A bound electron has negative total energy.', misconceptionId: 'energy-positive' },
        { value: energy * EPS0, mistake: 'Did not square ε₀', why: 'ε₀ appears squared in the denominator.', misconceptionId: 'energy-eps-not-squared' },
        ...(level > 1 ? [{ value: energy * level, mistake: 'Used n instead of n²', why: 'Eₙ ∝ 1/n².', misconceptionId: 'energy-over-n' }] : []),
      ],
    });
  },
  verify: (q) => {
    const level = Number(/orbit n = (\d+)/.exec(q.prompt)![1]);
    return agrees(q, bohrOrbit({ n: level }).energy);
  },
};

/** Which level a stated energy belongs to: n from −13.6/n² eV. */
export const levelFromEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.level-from-energy`,
  chapterId: CHAPTER,
  conceptId: 'bohr-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const level = rng.pick(LEVELS);
    const energy = show(-E1_STATED / (level * level), 3);
    return numeric({
      prompt: `The electron of a hydrogen atom has total energy ${energy.display.replace('-', '−')} eV. What is the principal quantum number of its level? ${given('En')}`,
      conventions: ['Give the answer as a whole number.'],
      hints: ['n² = 13.6/|Eₙ|.', 'Take the square root at the end.'],
      working: [
        { title: 'Rearrange', text: `$n^2 = \\dfrac{13.6}{|E_n|} = \\dfrac{13.6}{${energy.tex.replace('-', '')}} = ${level * level}$` },
        { title: 'Answer', text: `$n = ${level}$` },
      ],
      explanation: `This is the ${['', 'ground state', 'first excited state', 'second excited state', 'third excited state', 'fourth excited state', 'fifth excited state'][level]}.`,
      exact: level,
      sig: 1,
      unit: '1',
      errors: [
        { value: level * level, mistake: 'Stopped at n²', why: '13.6/|Eₙ| is n²: take its square root.', misconceptionId: 'energy-over-n' },
        { value: level - 1, mistake: 'Counted the excited states instead', why: 'n = 2 is the first excited state, so the count of excited states is one less than n.', misconceptionId: 'excited-state-count' },
      ],
    });
  },
  verify: (q) => {
    const [energy] = readNumbers(q.prompt);
    let best = 1;
    for (let level = 1; level <= 10; level++) if (Math.abs(levelEV(level) - energy!) < Math.abs(levelEV(best) - energy!)) best = level;
    return agrees(q, best);
  },
};

export const energyTemplates: Template[] = [levelEnergy, kineticPotential, ionisationEnergy, energyFromConstants, levelFromEnergy] as Template[];
