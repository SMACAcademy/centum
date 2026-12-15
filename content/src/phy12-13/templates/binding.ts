import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { bindingEnergy, MASS_ENERGY_ROUNDED, massToEnergy, reactionQ } from '@centum/modern-sim';
import { C, CBSE_ADV, CHAPTER, ENTRANCE, ME_U, M_H, M_N, M_P, N, NEUTRON_PARTICLE, NUCLIDES, TEX, U_MEV, U_STATED, agrees, given, massNumbers, mcq, n, nuc, numeric, show, valueAfter, type Nuclide } from './kit';

/**
 * Mass defect and binding energy (concept `mass-defect`, NCERT 13.4.2). The generators use ΔM = Z m(¹H) + N mₙ − M
 * with atomic masses (or Z mₚ + N mₙ − M with a nucleus's own mass) and 931.5 MeV/u. Verify re-solves every answer
 * with @centum/modern-sim's bindingEnergy, which turns the defect into kilograms and uses E = mc² with the exact SI
 * c and e, from the masses printed in the prompt and m(¹H), mₙ and mₚ from @centum/facts.
 */

/** Nuclides for the binding-energy items: light to heavy, none of them a worked nuclide of the reprint. */
const LIGHT = ['He-4', 'Li-7', 'Be-9', 'B-11', 'C-12', 'F-19', 'Na-23', 'Al-27'].map(N);
const MIDDLE = ['Si-28', 'S-32', 'Ca-40', 'Co-59', 'Ni-62', 'Zr-90'].map(N);
const ANY = [...LIGHT, ...MIDDLE, N('Sn-120'), N('U-238')];

const parts = (x: Nuclide) => x.Z * M_H + (x.A - x.Z) * M_N;
const defectOf = (x: Nuclide) => parts(x) - x.mass;
/** The nuclide in a prompt, from its printed A and the table (verify reads the mass back from the prompt itself). */
const fromPrompt = (prompt: string) => {
  const [A] = massNumbers(prompt);
  const Z = Number(/\^\{\d+\}_\{(\d+)\}/.exec(prompt)![1]);
  return { Z, A: A! };
};

const atomicLine = (x: Nuclide) => `The atomic mass of ${nuc(x.symbol, x.A, x.Z)} is ${n(x.mass)} u.`;
const defectWorking = (x: Nuclide) => [
  { title: 'Parts', text: `$Zm_{\\text{H}} + Nm_n = ${x.Z}\\times${TEX.mH} + ${x.A - x.Z}\\times${TEX.mn} = ${n(parts(x))}\\,\\text{u}$` },
  { title: 'Mass defect', text: `$\\Delta M = ${n(parts(x))} - ${n(x.mass)} = ${n(defectOf(x))}\\,\\text{u}$` },
];

export const massDefectTemplate: Template<NumericQuestion> = {
  id: `${CHAPTER}.mass-defect`,
  chapterId: CHAPTER,
  conceptId: 'mass-defect',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const x = rng.pick(LIGHT);
    const dm = defectOf(x);
    return numeric({
      prompt: `${atomicLine(x)} Find the mass defect of this nucleus, in u, using atomic masses. ${given('mH', 'mn')}`,
      hints: [`It has ${x.Z} protons and ${x.A - x.Z} neutrons.`, 'Using m(¹H) with the atomic mass makes the electrons cancel.'],
      working: [{ title: 'Formula', text: '$\\Delta M = Zm_{\\text{H}} + (A - Z)m_n - M$' }, ...defectWorking(x), { title: 'Answer', text: `$\\Delta M = ${show(dm, 4).tex}\\,\\text{u}$` }],
      explanation: 'The atom is lighter than its parts apart: that missing mass is the mass defect.',
      exact: dm,
      sig: 4,
      unit: 'u',
      errors: [
        { value: -dm, mistake: 'Took the atom’s mass minus its parts', why: 'The parts apart are heavier; ΔM is positive.', misconceptionId: 'defect-sign' },
        { value: x.A * M_H - x.mass, mistake: 'Counted every nucleon as a hydrogen atom', why: `Only ${x.Z} are protons; the other ${x.A - x.Z} are neutrons, of mass mₙ.`, misconceptionId: 'defect-all-protons' },
        { value: (x.A - x.Z) * M_H + x.Z * M_N - x.mass, mistake: 'Swapped the numbers of protons and neutrons', why: `Z = ${x.Z} protons, N = A − Z = ${x.A - x.Z} neutrons.`, misconceptionId: 'defect-z-n-swapped' },
      ],
    });
  },
  verify: (q) => {
    const { Z, A } = fromPrompt(q.prompt);
    return agrees(q, bindingEnergy({ Z, A, mass: valueAfter(q.prompt, ' is ') }).massDefect, 1e-8);
  },
};

export const bindingEnergyTemplate: Template<NumericQuestion> = {
  id: `${CHAPTER}.binding-energy`,
  chapterId: CHAPTER,
  conceptId: 'mass-defect',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const x = rng.pick([...LIGHT, ...MIDDLE]);
    const dm = defectOf(x);
    const Eb = dm * U_MEV;
    return numeric({
      prompt: `${atomicLine(x)} Find the binding energy of the nucleus, in MeV. ${given('mH', 'mn', 'uMeV')}`,
      hints: ['First find the mass defect from the masses of the parts.', 'Each u of mass defect is 931.5 MeV.'],
      working: [...defectWorking(x), { title: 'Binding energy', text: `$E_b = \\Delta M\\times${TEX.uMeV}\\ \\text{MeV/u} = ${n(dm)}\\times${TEX.uMeV}$` }, { title: 'Answer', text: `$E_b = ${show(Eb, 4).tex}\\,\\text{MeV}$` }],
      explanation: 'This is the energy needed to pull the nucleus apart into free protons and neutrons.',
      exact: Eb,
      sig: 4,
      unit: 'MeV',
      errors: [
        { value: dm, mistake: 'Stopped at the mass defect in u', why: 'Multiply by 931.5 MeV/u to get the energy.', misconceptionId: 'binding-no-conversion' },
        { value: dm / U_MEV, mistake: 'Divided by 931.5', why: 'Each u is 931.5 MeV: multiply.', misconceptionId: 'binding-divided' },
        { value: Eb / x.A, mistake: 'Divided by the mass number', why: 'That is the energy per nucleon; the question asks for the whole binding energy.', misconceptionId: 'gave-per-nucleon' },
      ],
    });
  },
  verify: (q) => {
    const { Z, A } = fromPrompt(q.prompt);
    return agrees(q, bindingEnergy({ Z, A, mass: valueAfter(q.prompt, ' is ') }).energyMeV, 1e-4);
  },
};

export const bindingPerNucleon: Template<NumericQuestion> = {
  id: `${CHAPTER}.binding-per-nucleon`,
  chapterId: CHAPTER,
  conceptId: 'mass-defect',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const x = rng.pick(ANY);
    const dm = defectOf(x);
    const Eb = dm * U_MEV;
    const per = Eb / x.A;
    return numeric({
      prompt: `${atomicLine(x)} Find the binding energy per nucleon of this nucleus, in MeV. ${given('mH', 'mn', 'uMeV')}`,
      hints: ['Mass defect, then binding energy, then divide by the number of nucleons.', `A = ${x.A}.`],
      working: [
        ...defectWorking(x),
        { title: 'Binding energy', text: `$E_b = ${n(dm)}\\times${TEX.uMeV}\\,\\text{MeV} = ${show(Eb, 5).tex}\\,\\text{MeV}$` },
        { title: 'Per nucleon', text: `$\\dfrac{E_b}{A} = \\dfrac{${show(Eb, 5).tex}}{${x.A}}\\,\\text{MeV}$` },
        { title: 'Answer', text: `$\\dfrac{E_b}{A} = ${show(per, 3).tex}\\,\\text{MeV}$` },
      ],
      explanation: 'A CBSE answer earns a mark each for the mass defect, the binding energy and the energy per nucleon.',
      exact: per,
      sig: 3,
      unit: 'MeV',
      errors: [
        { value: Eb, mistake: 'Gave the total binding energy', why: 'Per nucleon means dividing by A.', misconceptionId: 'per-nucleon-total' },
        { value: Eb / x.Z, mistake: 'Divided by the number of protons', why: 'Every nucleon, proton or neutron, shares the binding: divide by A.', misconceptionId: 'per-nucleon-wrong-divisor' },
        { value: dm / x.A, mistake: 'Left out the 931.5', why: 'The mass defect is in u; turn it into MeV first.', misconceptionId: 'binding-no-conversion' },
      ],
    });
  },
  verify: (q) => {
    const { Z, A } = fromPrompt(q.prompt);
    return agrees(q, bindingEnergy({ Z, A, mass: valueAfter(q.prompt, ' is ') }).perNucleonMeV, 1e-4);
  },
};

/** Nuclei for the sample-paper form: the nucleus's own mass, from the atomic mass less Z electrons (mₑ from the facts). */
const NUCLEAR = ['He-4', 'Li-7', 'Be-9', 'C-12', 'Na-23', 'Al-27', 'Ca-40'].map(N).map((x) => ({ ...x, nuclear: Number((x.mass - x.Z * ME_U).toFixed(5)) }));

export const bindingNuclearMass: Template<NumericQuestion> = {
  id: `${CHAPTER}.binding-nuclear-mass`,
  chapterId: CHAPTER,
  conceptId: 'mass-defect',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const x = rng.pick(NUCLEAR);
    const sum = x.Z * M_P + (x.A - x.Z) * M_N;
    const dm = sum - x.nuclear;
    const Eb = dm * U_MEV;
    return numeric({
      prompt: `The mass of the nucleus ${nuc(x.symbol, x.A, x.Z)} is ${n(x.nuclear, 5)} u. Calculate its binding energy, in MeV. ${given('mp', 'mn', 'uMeV')}`,
      hints: [`${x.Z} protons and ${x.A - x.Z} neutrons.`, 'Mass defect × 931.5 MeV/u.'],
      working: [
        { title: 'Parts', text: `$Zm_p + Nm_n = ${x.Z}\\times${TEX.mp} + ${x.A - x.Z}\\times${TEX.mn} = ${n(sum)}\\,\\text{u}$` },
        { title: 'Mass defect', text: `$\\Delta M = ${n(sum)} - ${n(x.nuclear, 5)} = ${n(dm)}\\,\\text{u}$` },
        { title: 'Binding energy', text: `$E_b = ${n(dm)}\\times${TEX.uMeV}\\,\\text{MeV}$` },
        { title: 'Answer', text: `$E_b = ${show(Eb, 4).tex}\\,\\text{MeV}$` },
      ],
      explanation: 'With the nucleus’s own mass, use the proton’s mass: there are no electrons on either side.',
      exact: Eb,
      sig: 4,
      unit: 'MeV',
      errors: [
        { value: dm, mistake: 'Stopped at the mass defect in u', why: 'Multiply by 931.5 MeV/u.', misconceptionId: 'binding-no-conversion' },
        { value: -Eb, mistake: 'Took the nucleus’s mass minus its parts', why: 'The parts apart are heavier, so the binding energy is positive.', misconceptionId: 'defect-sign' },
        { value: Eb / x.A, mistake: 'Divided by the mass number', why: 'That is the energy per nucleon; the question asks for the whole binding energy.', misconceptionId: 'gave-per-nucleon' },
        { value: (x.A * M_P - x.nuclear) * U_MEV, mistake: 'Counted every nucleon as a proton', why: `${x.A - x.Z} of the nucleons are neutrons, of mass mₙ.`, misconceptionId: 'defect-all-protons' },
      ],
    });
  },
  verify: (q) => {
    const { Z, A } = fromPrompt(q.prompt);
    return agrees(q, bindingEnergy({ Z, A, mass: valueAfter(q.prompt, ' is '), masses: 'nuclear' }).energyMeV, 1e-4) && valueAfter(q.prompt, 'mₚ = ') === M_P;
  },
};

export const bindingJoules: Template<NumericQuestion> = {
  id: `${CHAPTER}.binding-joules`,
  chapterId: CHAPTER,
  conceptId: 'mass-defect',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const x = rng.pick(LIGHT);
    const dm = Number(defectOf(x).toFixed(5));
    const kg = dm * U_STATED;
    const E = kg * C * C;
    return numeric({
      prompt: `The mass defect of the ${nuc(x.symbol, x.A, x.Z)} nucleus is ${n(dm, 5)} u. Find its binding energy, in J, using E = Δm c². ${given('u', 'c')}`,
      hints: ['Turn the mass defect into kilograms first.', 'Then E = Δm c².'],
      working: [
        { title: 'Mass in kg', text: `$\\Delta m = ${n(dm, 5)}\\times${TEX.u}\\,\\text{kg} = ${show(kg, 4).tex}\\,\\text{kg}$` },
        { title: 'Formula', text: '$E_b = \\Delta m\\,c^2$' },
        { title: 'Answer', text: `$E_b = ${show(kg, 4).tex}\\times(${TEX.c})^2\\,\\text{J} = ${show(E, 3).tex}\\,\\text{J}$` },
      ],
      explanation: 'About 10⁻¹¹ J for one nucleus; in MeV the same energy is a tidier number.',
      exact: E,
      sig: 3,
      unit: 'J',
      errors: [
        { value: dm * C * C, mistake: 'Left the mass defect in u', why: 'E = mc² needs the mass in kilograms: multiply by 1.66 × 10⁻²⁷.', misconceptionId: 'kg-u-slip' },
        { value: kg * C, mistake: 'Used E = Δm c', why: 'c is squared.', misconceptionId: 'binding-mc' },
        { value: dm * U_MEV, mistake: 'Gave the energy in MeV', why: 'The question asks for joules; E = Δm c² with Δm in kg gives joules.', misconceptionId: 'binding-in-mev' },
      ],
    });
  },
  verify: (q) => agrees(q, massToEnergy(valueAfter(q.prompt, 'nucleus is ') * valueAfter(q.prompt, '1 u = '), MASS_ENERGY_ROUNDED).joules, 1e-8) && valueAfter(q.prompt, 'c = ') === C,
};

/** Option sets for the most-stable item: [most tightly bound, the one with the largest total, the one with the most binding per proton, the lightest]. */
const STABLE_SETS = ['Ni-62', 'Co-59', 'Zr-90'].flatMap((best) => ['He-4', 'Li-7', 'Be-9', 'B-11', 'C-12'].map((light) => [N(best), N('U-238'), N('Sn-120'), N(light)] as const));
const totalMeV = (x: Nuclide) => defectOf(x) * U_MEV;
const label = (x: Nuclide) => nuc(x.symbol, x.A, x.Z);

export const mostStable: Template<McqQuestion> = {
  id: `${CHAPTER}.most-stable`,
  chapterId: CHAPTER,
  conceptId: 'mass-defect',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const [best, biggest, perProton, light] = rng.pick(STABLE_SETS);
    const listed = rng.shuffle([best, biggest, perProton, light]);
    return mcq(rng, {
      prompt: `The binding energies of four nuclei are ${listed.map((x) => `${label(x)}: ${n(totalMeV(x), 1)} MeV`).join('; ')}. Which nucleus is the most tightly bound (the most stable)?`,
      hints: ['Compare the binding energy per nucleon, E_b/A, not the total.'],
      working: [{ title: 'Per nucleon', text: listed.map((x) => `${label(x)}: $${n(totalMeV(x), 1)}/${x.A} = ${show(totalMeV(x) / x.A, 3).tex}$ MeV`).join('; ') }],
      explanation: 'Stability goes with the energy each nucleon needs to be freed: E_b/A, which peaks for middle-mass nuclei.',
      correct: label(best),
      errors: [
        { value: label(biggest), mistake: 'Picked the largest total binding energy', why: 'A heavy nucleus has a large total only because it has many nucleons; per nucleon it is held less tightly.', misconceptionId: 'most-total-most-stable', key: true },
        { value: label(perProton), mistake: 'Divided by the number of protons', why: `Share the binding over all ${perProton.A} nucleons, not the ${perProton.Z} protons.`, misconceptionId: 'per-nucleon-wrong-divisor' },
        { value: label(light), mistake: 'Took the smallest binding energy as the hardest to break', why: 'A small binding energy means the nucleus comes apart easily.', misconceptionId: 'least-energy-most-stable' },
      ],
    });
  },
  verify: (q) => {
    // Every nucleus printed, with its stated total checked against the checker's, and the answer the largest E_b/A.
    const found = [...q.prompt.matchAll(/\^\{(\d+)\}_\{(\d+)\}(?:\\text\{\w+\})+\$: ([\d.]+) MeV/g)].map((m) => ({ A: Number(m[1]), Z: Number(m[2]), stated: Number(m[3]) }));
    const results = found.map((f) => {
      const table = NUCLIDES.find((x) => x.A === f.A && x.Z === f.Z)!;
      return { table, stated: f.stated, check: bindingEnergy({ Z: f.Z, A: f.A, mass: table.mass }) };
    });
    if (results.length !== 4 || results.some((r) => Math.abs(r.check.energyMeV - r.stated) > 0.1)) return false;
    const best = results.reduce((a, b) => (b.check.perNucleonMeV > a.check.perNucleonMeV ? b : a));
    return q.options.find((o) => o.id === q.answer)!.text === label(best.table);
  },
};

/** Entrance extra: the energy to pull one neutron out of a nucleus, from atomic masses. */
const SEPARATION = [
  ['C-13', 'C-12'],
  ['Li-7', 'Li-6'],
  ['H-2', 'H-1'],
  ['O-17', 'O-16'],
] as const;

export const neutronSeparation: Template<NumericQuestion> = {
  id: `${CHAPTER}.neutron-separation`,
  chapterId: CHAPTER,
  conceptId: 'mass-defect',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 2,
  marks: 4,
  generate(rng) {
    const [heavyName, lightName] = rng.pick(SEPARATION);
    const heavy = N(heavyName);
    const light = N(lightName);
    const dm = light.mass + M_N - heavy.mass;
    const S = dm * U_MEV;
    return numeric({
      prompt: `How much energy is needed to remove one neutron from the ${label(heavy)} nucleus, leaving ${label(light)}, in MeV? The atomic masses are ${label(heavy)}: ${n(heavy.mass)} u and ${label(light)}: ${n(light.mass)} u. ${given('mn', 'uMeV')}`,
      hints: ['Compare the mass before (the heavier atom) with the mass after (the lighter atom and a free neutron).', 'The mass gained, times 931.5 MeV/u, is the energy to be supplied.'],
      working: [
        { title: 'After', text: `$M(${light.A}) + m_n = ${n(light.mass)} + ${TEX.mn} = ${n(light.mass + M_N)}\\,\\text{u}$` },
        { title: 'Mass gained', text: `$\\Delta m = ${n(light.mass + M_N)} - ${n(heavy.mass)} = ${n(dm)}\\,\\text{u}$` },
        { title: 'Answer', text: `$S_n = ${n(dm)}\\times${TEX.uMeV}\\,\\text{MeV} = ${show(S, 3).tex}\\,\\text{MeV}$` },
      ],
      explanation: 'The pieces weigh more than the whole, so energy must be supplied: Q for the break-up is negative.',
      exact: S,
      sig: 3,
      unit: 'MeV',
      errors: [
        { value: -S, mistake: 'Took the mass before minus the mass after', why: 'The pieces are heavier than the whole, so energy has to be put in: the energy needed is positive.', misconceptionId: 'defect-sign' },
        { value: dm, mistake: 'Stopped at the mass in u', why: 'Multiply by 931.5 MeV/u.', misconceptionId: 'binding-no-conversion' },
      ],
    });
  },
  verify: (q) => {
    const masses = [...q.prompt.matchAll(/\}\$: ([\d.]+) u/g)].map((m) => Number(m[1]));
    const [Aheavy, Alight] = massNumbers(q.prompt);
    const heavy = NUCLIDES.find((x) => x.A === Aheavy && Math.abs(x.mass - masses[0]!) < 1e-9)!;
    const light = NUCLIDES.find((x) => x.A === Alight && Math.abs(x.mass - masses[1]!) < 1e-9)!;
    const q2 = reactionQ({ reactants: [heavy], products: [light, NEUTRON_PARTICLE] });
    return agrees(q, -q2.QMeV, 1e-4);
  },
};

export const bindingTemplates: Template[] = [massDefectTemplate, bindingEnergyTemplate, bindingPerNucleon, bindingNuclearMass, bindingJoules, mostStable] as Template[];
export const bindingEntrance: Template[] = [neutronSeparation] as Template[];
