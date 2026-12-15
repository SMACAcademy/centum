import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { bindingPerNucleon } from '@centum/content-schema/lite';
import type { Rng, Template } from '@centum/generators';
import { massToEnergy, reactionQ, toJoules, type Particle } from '@centum/modern-sim';
import { CBSE_ADV, CHAPTER, ENTRANCE_ALL, MEV_J, N, NA, NEUTRON, NEUTRON_PARTICLE, NUCLIDES, TEX, U, U_MEV, agrees, given, massFromPerNucleon, mcq, n, near, nuc, numeric, sciTex, show, valueAfter, type Nuclide } from './kit';

/**
 * Nuclear reactions, fission and fusion (concepts `q-value`, `fission`, `fusion`, `binding-curve`, NCERT 13.7 to
 * 13.7.2; and the NCERT-only `radioactivity`, 13.6, as an entrance item). Q = (initial − final mass) × 931.5 MeV/u.
 * Verify hands the printed particles and masses to @centum/modern-sim's reactionQ, which checks that charge and
 * nucleon number balance and turns the mass difference into energy by E = mc² in SI units. Items that state binding
 * energies per nucleon are checked by building the atomic masses those energies imply (massFromPerNucleon) and
 * handing them to the same route.
 */

/** One side of a reaction: nuclide names from the kit's table (“He-4”), or “n” for a neutron. */
type Side = readonly string[];
interface Reaction {
  reactants: Side;
  products: Side;
}

const particle = (name: string): Nuclide | typeof NEUTRON_PARTICLE => (name === 'n' ? NEUTRON_PARTICLE : N(name));
const tex = (name: string) => (name === 'n' ? NEUTRON : nuc(N(name).symbol, N(name).A, N(name).Z));
const massOf = (side: Side) => side.reduce((s, x) => s + particle(x).mass, 0);

/** “2 $^{4}_{2}\text{He}$” for repeated particles. */
function sideText(side: Side): string {
  const counts = new Map<string, number>();
  for (const x of side) counts.set(x, (counts.get(x) ?? 0) + 1);
  return [...counts].map(([x, k]) => (k > 1 ? `${k} ${tex(x)}` : tex(x))).join(' + ');
}
const equation = (r: Reaction) => `${sideText(r.reactants)} → ${sideText(r.products)}`;
/** The atomic masses of every nuclide in a reaction (not the neutron, whose mass is stated with the constants). */
const massList = (r: Reaction) =>
  [...new Set([...r.reactants, ...r.products].filter((x) => x !== 'n'))].map((x) => `${tex(x)}: ${n(N(x).mass)} u`).join(', ');

/** Reads a printed reaction back as particles: each `$^{A}_{Z}\text{X}$`, with a count before it, and masses after a colon. */
function parseSide(text: string, masses: Map<string, number>): Particle[] {
  const out: Particle[] = [];
  for (const m of text.matchAll(/(?:(\d+) )?\$\^\{(\d+)\}_\{(\d+)\}(?:\\text\{\w+\})+\$/g)) {
    const count = m[1] ? Number(m[1]) : 1;
    const key = `${m[2]}-${m[3]}`;
    const mass = m[3] === '0' ? masses.get('n')! : masses.get(key)!;
    for (let i = 0; i < count; i++) out.push({ Z: Number(m[3]), A: Number(m[2]), mass });
  }
  return out;
}
function printedMasses(prompt: string): Map<string, number> {
  const masses = new Map<string, number>([['n', valueAfter(prompt, 'mₙ = ')]]);
  for (const m of prompt.matchAll(/\$\^\{(\d+)\}_\{(\d+)\}(?:\\text\{\w+\})+\$: ([\d.]+) u/g)) masses.set(`${m[1]}-${m[2]}`, Number(m[3]));
  return masses;
}
/** The reaction printed between `marker` and the next full stop or question mark, as reactionQ input. */
function printedReaction(prompt: string, masses: Map<string, number>, marker = 'reaction ') {
  const start = prompt.indexOf(marker) + marker.length;
  const end = prompt.indexOf('.', prompt.indexOf('→', start));
  const [left, right] = prompt.slice(start, end).split('→');
  return { reactants: parseSide(left!, masses), products: parseSide(right!, masses) };
}

/** Reactions with measured masses, none of them one the reprint works or sets. Q in MeV is in the comment. */
const REACTIONS: readonly Reaction[] = [
  { reactants: ['H-2', 'H-3'], products: ['He-4', 'n'] }, // +17.6
  { reactants: ['H-2', 'He-3'], products: ['He-4', 'H-1'] }, // +18.4
  { reactants: ['Li-6', 'n'], products: ['H-3', 'He-4'] }, // +4.78
  { reactants: ['Li-7', 'H-1'], products: ['He-4', 'He-4'] }, // +17.3
  { reactants: ['Be-9', 'He-4'], products: ['C-12', 'n'] }, // +5.70
  { reactants: ['Li-6', 'H-2'], products: ['He-4', 'He-4'] }, // +22.4
  { reactants: ['N-14', 'He-4'], products: ['O-17', 'H-1'] }, // −1.19
  { reactants: ['Li-7', 'H-1'], products: ['Be-7', 'n'] }, // −1.64
  { reactants: ['H-3', 'H-1'], products: ['He-3', 'n'] }, // −0.764
];
const LIGHT_PARTICLES = ['n', 'H-1'];

export const qValue: Template<NumericQuestion> = {
  id: `${CHAPTER}.q-value`,
  chapterId: CHAPTER,
  conceptId: 'q-value',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const r = rng.pick(REACTIONS);
    const before = massOf(r.reactants);
    const after = massOf(r.products);
    const dm = before - after;
    const Q = dm * U_MEV;
    const light = r.products.find((x) => LIGHT_PARTICLES.includes(x));
    return numeric({
      prompt: `Find the Q-value of the reaction ${equation(r)}. Give it in MeV, with its sign. Atomic masses: ${massList(r)}. ${given('mn', 'uMeV')}`,
      hints: ['Add up the masses on each side.', 'Q = (mass before − mass after) × 931.5 MeV/u; a negative Q means energy must be supplied.'],
      working: [
        { title: 'Before', text: `$\\Sigma m_{\\text{initial}} = ${n(before)}\\,\\text{u}$` },
        { title: 'After', text: `$\\Sigma m_{\\text{final}} = ${n(after)}\\,\\text{u}$` },
        { title: 'Answer', text: `$Q = (${n(before)} - ${n(after)})\\times${TEX.uMeV}\\,\\text{MeV} = ${show(Q, 3).tex}\\,\\text{MeV}$` },
      ],
      explanation: Q > 0 ? 'The products are lighter, so the reaction is exothermic: the missing mass leaves as kinetic energy.' : 'The products are heavier, so the reaction is endothermic: it needs at least this much energy supplied.',
      exact: Q,
      sig: 3,
      unit: 'MeV',
      errors: [
        { value: -Q, mistake: 'Took the mass after minus the mass before', why: 'Q is the initial mass less the final mass; energy is released when mass is lost.', misconceptionId: 'q-sign-flipped' },
        { value: dm, mistake: 'Stopped at the mass difference in u', why: 'Multiply by 931.5 MeV/u.', misconceptionId: 'q-no-conversion' },
        ...(light ? [{ value: (before - (after - particle(light).mass)) * U_MEV, mistake: `Left the ${light === 'n' ? 'neutron' : 'proton'} out of the products`, why: 'Every particle on each side counts in the mass sums.', misconceptionId: 'q-dropped-particle' }] : []),
      ],
    });
  },
  verify: (q) => agrees(q, reactionQ(printedReaction(q.prompt, printedMasses(q.prompt))).QMeV, 1e-4),
};

const qText = (exothermic: boolean, size: number) => (exothermic ? `Exothermic: it releases ${show(size, 3).display} MeV` : `Endothermic: it needs ${show(size, 3).display} MeV`);

export const qSign: Template<McqQuestion> = {
  id: `${CHAPTER}.q-sign`,
  chapterId: CHAPTER,
  conceptId: 'q-value',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const r = rng.pick(REACTIONS);
    const dm = massOf(r.reactants) - massOf(r.products);
    const Q = dm * U_MEV;
    const exo = Q > 0;
    return mcq(rng, {
      prompt: `Consider the reaction ${equation(r)}. Which statement about it is right? Atomic masses: ${massList(r)}. ${given('mn', 'uMeV')}`,
      hints: ['Compare the total mass before and after.', 'Lost mass is released energy: Q = Δm × 931.5 MeV/u.'],
      working: [{ title: 'Q', text: `$Q = (${n(massOf(r.reactants))} - ${n(massOf(r.products))})\\times${TEX.uMeV}\\,\\text{MeV} = ${show(Q, 3).tex}\\,\\text{MeV}$` }],
      explanation: 'Q > 0 means the products are lighter and energy is released; Q < 0 means energy must be supplied.',
      correct: qText(exo, Math.abs(Q)),
      errors: [
        { value: qText(!exo, Math.abs(Q)), mistake: exo ? 'Took the lighter products to mean energy must be supplied' : 'Took the heavier products to mean energy is released', why: 'Mass lost becomes energy released; mass gained must be supplied as energy.', misconceptionId: exo ? 'q-sign-flipped' : 'endothermic-releases', key: true },
        { value: qText(exo, Math.abs(dm)), mistake: 'Gave the mass difference in u as MeV', why: 'Multiply by 931.5 MeV/u.', misconceptionId: 'q-no-conversion' },
        { value: qText(exo, Math.abs(dm) / U_MEV), mistake: 'Divided by 931.5', why: 'Each u is 931.5 MeV: multiply.', misconceptionId: 'q-divided' },
      ],
    });
  },
  verify: (q) => {
    const r = reactionQ(printedReaction(q.prompt, printedMasses(q.prompt)));
    return q.options.find((o) => o.id === q.answer)!.text === qText(r.exothermic, Math.abs(r.QMeV));
  },
};

const FISSION: Reaction = { reactants: ['n', 'U-235'], products: ['Ba-141', 'Kr-92', 'n', 'n', 'n'] };
const FISSION_ASKS = ['MeV', 'J', 'per nucleon'] as const;

export const fissionQ: Template<NumericQuestion> = {
  id: `${CHAPTER}.fission-q`,
  chapterId: CHAPTER,
  conceptId: 'fission',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const ask = rng.pick(FISSION_ASKS);
    const before = massOf(FISSION.reactants);
    const after = massOf(FISSION.products);
    const dm = before - after;
    const Q = dm * U_MEV;
    const exact = ask === 'MeV' ? Q : ask === 'J' ? Q * MEV_J : Q / 236;
    const question =
      ask === 'MeV'
        ? 'How much energy does one such fission release, in MeV?'
        : ask === 'J'
          ? 'How much energy does one such fission release, in J?'
          : 'How much energy does it release for each of the 236 nucleons that go in, in MeV?';
    // The mass after with the three freed neutrons left out (the neutron going in is still counted).
    const noNeutrons = (before - massOf(['Ba-141', 'Kr-92'])) * U_MEV;
    return numeric({
      prompt: `A slow neutron splits a uranium nucleus in the reaction ${equation(FISSION)}. ${question} Atomic masses: ${massList(FISSION)}. ${given(...(ask === 'J' ? (['mn', 'uMeV', 'MeV'] as const) : (['mn', 'uMeV'] as const)))}`,
      hints: ['Mass before: the neutron and the ²³⁵U atom. Mass after: both fragments and three neutrons.', 'Q = Δm × 931.5 MeV/u.'],
      working: [
        { title: 'Before', text: `$${TEX.mn} + ${n(N('U-235').mass)} = ${n(before)}\\,\\text{u}$` },
        { title: 'After', text: `$${n(N('Ba-141').mass)} + ${n(N('Kr-92').mass)} + 3\\times${TEX.mn} = ${n(after)}\\,\\text{u}$` },
        { title: 'Q', text: `$Q = ${n(dm)}\\times${TEX.uMeV}\\,\\text{MeV} = ${show(Q, 4).tex}\\,\\text{MeV}$` },
        ...(ask === 'MeV' ? [] : [{ title: 'Answer', text: ask === 'J' ? `$Q = ${show(Q, 4).tex}\\times${TEX.MeV}\\,\\text{J} = ${show(exact, 3).tex}\\,\\text{J}$` : `$\\dfrac{Q}{236} = ${show(exact, 3).tex}\\,\\text{MeV}$` }]),
      ],
      explanation: 'About 0.2 u vanishes in each fission, some 170 MeV at once; the radioactive fragments give out more later, about 200 MeV in all.',
      exact,
      sig: ask === 'MeV' ? 4 : 3,
      unit: ask === 'J' ? 'J' : 'MeV',
      errors:
        ask === 'MeV'
          ? [
              { value: dm, mistake: 'Stopped at the mass difference in u', why: 'Multiply by 931.5 MeV/u.', misconceptionId: 'fission-no-conversion' },
              { value: -Q, mistake: 'Took the mass after minus the mass before', why: 'The products are lighter: energy is released, so Q is positive.', misconceptionId: 'fission-mass-gained' },
              { value: noNeutrons, mistake: 'Left out the three neutrons that come out', why: 'The freed neutrons are part of the mass after: add 3mₙ to the fragments.', misconceptionId: 'fission-dropped-neutrons' },
            ]
          : ask === 'J'
            ? [
                { value: Q * E_EV, mistake: 'Used 1.6 × 10⁻¹⁹ J for 1 MeV', why: '1 eV = 1.6 × 10⁻¹⁹ J, so 1 MeV = 1.6 × 10⁻¹³ J.', misconceptionId: 'fission-mev-joule' },
                { value: dm * MEV_J, mistake: 'Left out the 931.5: took the mass difference in u as MeV', why: 'First Q = Δm × 931.5 MeV, then into joules.', misconceptionId: 'fission-no-conversion' },
              ]
            : [
                { value: Q, mistake: 'Gave the energy per fission', why: 'Share Q over the 236 nucleons that go in.', misconceptionId: 'fission-per-fission-not-nucleon' },
                { value: dm / 236, mistake: 'Left out the 931.5', why: 'The mass difference is in u; turn it into MeV first.', misconceptionId: 'fission-no-conversion' },
              ],
    });
  },
  verify: (q) => {
    const reaction = printedReaction(q.prompt, printedMasses(q.prompt));
    const r = reactionQ(reaction);
    if (/in J\?/.test(q.prompt)) return agrees(q, r.QMeV * valueAfter(q.prompt, '1 MeV = '), 1e-4);
    if (/each of the 236/.test(q.prompt)) return agrees(q, r.QMeV / reaction.reactants.reduce((s, p) => s + p.A, 0), 1e-4);
    return agrees(q, r.QMeV, 1e-4);
  },
};

/** 1 eV in J (e), for the slip of using it as 1 MeV. */
const E_EV = MEV_J / 1e6;

/**
 * Fissions estimated from binding energies per nucleon. Every value the prompt states is the drawn binding-energy
 * curve's value at that mass number (bindingPerNucleon), rounded to the 0.1 MeV it prints, so the numbers agree with
 * the figure: the lighter fragment sits higher on the curve than the heavier one (v3, plan 2D final review).
 */
const PARENTS = [
  { A: 236, Z: 92, symbol: 'U' },
  { A: 238, Z: 92, symbol: 'U' },
  { A: 232, Z: 90, symbol: 'Th' },
] as const;
/** The curve's E_b/A at A, as printed (to 0.1 MeV). */
const curvePer = (A: number) => Number(bindingPerNucleon(A).toFixed(1));

export const fissionEstimate: Template<NumericQuestion> = {
  id: `${CHAPTER}.fission-estimate`,
  chapterId: CHAPTER,
  conceptId: 'fission',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  // v3: the stated E_b/A values come from the drawn curve (they were picked at random, the heavier fragment sometimes
  // above the lighter, and Th-232 at 7.7 off the curve's 7.6).
  version: 3,
  marks: 3,
  generate(rng) {
    const p = rng.pick(PARENTS);
    const e0 = curvePer(p.A);
    const free = rng.pick([2, 3] as const);
    const A1 = rng.pick([134, 136, 138, 140, 142, 144] as const);
    const A2 = p.A - A1 - free;
    const e1 = curvePer(A1);
    const e2 = curvePer(A2);
    const Q = A1 * e1 + A2 * e2 - p.A * e0;
    return numeric({
      prompt: `A ${nuc(p.symbol, p.A, p.Z)} nucleus, with a binding energy of ${e0.toFixed(1)} MeV per nucleon, splits into fragments of mass numbers ${A1} and ${A2} and ${free} free neutrons. The fragments have binding energies of ${e1.toFixed(1)} MeV and ${e2.toFixed(1)} MeV per nucleon. Estimate the energy released, in MeV.`,
      hints: ['Energy released = total binding energy after − total binding energy before.', 'Free neutrons have no binding energy.'],
      working: [
        { title: 'Before', text: `$E_{\\text{before}} = ${p.A}\\times${e0.toFixed(1)} = ${n(p.A * e0, 1)}\\,\\text{MeV}$` },
        { title: 'After', text: `$E_{\\text{after}} = ${A1}\\times${e1.toFixed(1)} + ${A2}\\times${e2.toFixed(1)} = ${n(A1 * e1 + A2 * e2, 1)}\\,\\text{MeV}$` },
        { title: 'Answer', text: `$Q = ${n(A1 * e1 + A2 * e2, 1)} - ${n(p.A * e0, 1)} = ${show(Q, 3).tex}\\,\\text{MeV}$` },
      ],
      explanation: 'The fragments sit higher on the binding-energy curve, so the nucleons end up more tightly bound and the difference is released.',
      exact: Q,
      sig: 3,
      unit: 'MeV',
      figure: {
        type: 'curve',
        scene: 'binding-energy',
        params: { A1, A2: p.A },
        labels: { x: 'A', y: 'Eb/A (MeV)', O: 'O', p1: 'heavier fragment', p2: 'parent', fission: 'fission' },
        ariaSummary: 'Binding energy per nucleon against mass number, rising to a peak and falling slowly; the parent nucleus is marked on the heavy end and the heavier fragment higher up the curve.',
      },
      errors: [
        { value: (e1 + e2) / 2 - e0, mistake: 'Gave the average gain per nucleon', why: 'Each of the bound nucleons gains; work out the total binding energies before and after.', misconceptionId: 'fission-per-nucleon-only' },
        { value: A1 * e1 + A2 * e2, mistake: 'Gave the fragments’ total binding energy', why: 'The energy released is the increase in binding: subtract the parent’s.', misconceptionId: 'fission-total-not-difference' },
        { value: p.A * ((e1 + e2) / 2 - e0), mistake: `Multiplied the average gain per nucleon by all ${p.A} nucleons`, why: `Only the fragments’ nucleons are bound after: the ${free} free neutrons have no binding energy.`, misconceptionId: 'fission-dropped-neutrons' },
      ],
    });
  },
  verify: (q) => {
    const [Ap] = [Number(/\^\{(\d+)\}/.exec(q.prompt)![1])];
    const Zp = Number(/_\{(\d+)\}/.exec(q.prompt)![1]);
    const e0 = valueAfter(q.prompt, 'binding energy of ');
    const A1 = valueAfter(q.prompt, 'mass numbers ');
    const A2 = valueAfter(q.prompt, `mass numbers ${A1} and `);
    const free = valueAfter(q.prompt, `${A2} and `);
    const e1 = valueAfter(q.prompt, 'binding energies of ');
    const e2 = valueAfter(q.prompt, 'MeV and ');
    const Z1 = Math.round((Zp * A1) / (A1 + A2));
    const parent = { Z: Zp, A: Ap!, mass: massFromPerNucleon(Zp, Ap!, e0) };
    const products = [
      { Z: Z1, A: A1, mass: massFromPerNucleon(Z1, A1, e1) },
      { Z: Zp - Z1, A: A2, mass: massFromPerNucleon(Zp - Z1, A2, e2) },
      ...Array.from({ length: free }, () => NEUTRON_PARTICLE),
    ];
    return agrees(q, reactionQ({ reactants: [parent], products }).QMeV, 1e-4);
  },
};

/** Fusions from binding energies per nucleon (standard values, rounded): the reaction and each nuclide's E_b/A, MeV. */
const PER_NUCLEON: Record<string, number> = { 'H-1': 0, 'H-2': 1.11, 'H-3': 2.83, 'He-3': 2.57, 'He-4': 7.07, 'Li-6': 5.33, 'C-12': 7.68, 'O-16': 7.98, 'Mg-24': 8.26 };
const MG24: Nuclide = { name: 'Mg-24', symbol: 'Mg', Z: 12, A: 24, mass: Number.NaN };
const FUSIONS: readonly Reaction[] = [
  { reactants: ['H-2', 'H-2'], products: ['He-4'] },
  { reactants: ['H-2', 'H-3'], products: ['He-4', 'n'] },
  { reactants: ['H-2', 'He-3'], products: ['He-4', 'H-1'] },
  { reactants: ['Li-6', 'H-2'], products: ['He-4', 'He-4'] },
  { reactants: ['C-12', 'He-4'], products: ['O-16'] },
  { reactants: ['He-4', 'He-4', 'He-4'], products: ['C-12'] },
  { reactants: ['C-12', 'C-12'], products: ['Mg-24'] },
];
const fusionNuclide = (x: string): Nuclide => (x === 'Mg-24' ? MG24 : N(x));
const fusionTex = (x: string) => (x === 'n' ? NEUTRON : nuc(fusionNuclide(x).symbol, fusionNuclide(x).A, fusionNuclide(x).Z));
const fusionSide = (side: Side) => {
  const counts = new Map<string, number>();
  for (const x of side) counts.set(x, (counts.get(x) ?? 0) + 1);
  return [...counts].map(([x, k]) => (k > 1 ? `${k} ${fusionTex(x)}` : fusionTex(x))).join(' + ');
};
const boundTotal = (side: Side) => side.reduce((s, x) => s + (x === 'n' ? 0 : fusionNuclide(x).A * PER_NUCLEON[x]!), 0);

export const fusionEstimate: Template<NumericQuestion> = {
  id: `${CHAPTER}.fusion-estimate`,
  chapterId: CHAPTER,
  conceptId: 'fusion',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const r = rng.pick(FUSIONS);
    const named = [...new Set([...r.reactants, ...r.products])].filter((x) => x !== 'n' && x !== 'H-1');
    const before = boundTotal(r.reactants);
    const after = boundTotal(r.products);
    const Q = after - before;
    const perGain = PER_NUCLEON[r.products.find((x) => x !== 'n' && x !== 'H-1')!]! - Math.max(...r.reactants.map((x) => PER_NUCLEON[x]!));
    const freeNote = r.products.some((x) => x === 'n' || x === 'H-1') ? ' A free nucleon has no binding energy.' : '';
    return numeric({
      prompt: `Estimate the energy released in the fusion ${fusionSide(r.reactants)} → ${fusionSide(r.products)}, in MeV, from the binding energies per nucleon: ${named.map((x) => `${fusionTex(x)}: ${PER_NUCLEON[x]!.toFixed(2)} MeV`).join(', ')}.${freeNote}`,
      hints: ['Total binding energy of a nucleus = A × (binding energy per nucleon).', 'Energy released = total binding after − total binding before.'],
      working: [
        { title: 'Before', text: `$E_{\\text{before}} = ${n(before, 2)}\\,\\text{MeV}$` },
        { title: 'After', text: `$E_{\\text{after}} = ${n(after, 2)}\\,\\text{MeV}$` },
        { title: 'Answer', text: `$Q = ${n(after, 2)} - ${n(before, 2)} = ${show(Q, 3).tex}\\,\\text{MeV}$` },
      ],
      explanation: 'The product is more tightly bound than the light nuclei that formed it, so energy is released: the rising side of the curve.',
      exact: Q,
      sig: 3,
      unit: 'MeV',
      errors: [
        { value: perGain, mistake: 'Subtracted the binding energies per nucleon only', why: 'Multiply each by its number of nucleons to get the total binding energies.', misconceptionId: 'fusion-per-nucleon-only' },
        { value: after, mistake: 'Gave the product’s total binding energy', why: 'Subtract the binding energy the reactants already had.', misconceptionId: 'fusion-total-not-difference' },
        { value: -Q, mistake: 'Subtracted the wrong way round', why: 'Energy is released because the binding after is larger: Q = after − before.', misconceptionId: 'fusion-sign' },
      ],
    });
  },
  verify: (q) => {
    // Rebuild each printed nuclide's atomic mass from its stated E_b/A and let the checker work out Q from masses.
    const per = new Map<string, number>();
    for (const m of q.prompt.matchAll(/\$\^\{(\d+)\}_\{(\d+)\}(?:\\text\{\w+\})+\$: ([\d.]+) MeV/g)) per.set(`${m[1]}-${m[2]}`, Number(m[3]));
    const reaction = q.prompt.slice(q.prompt.indexOf('fusion ') + 7, q.prompt.indexOf(', in MeV'));
    const [left, right] = reaction.split('→');
    const side = (text: string): Particle[] =>
      [...text.matchAll(/(?:(\d+) )?\$\^\{(\d+)\}_\{(\d+)\}(?:\\text\{\w+\})+\$/g)].flatMap((m) => {
        const A = Number(m[2]);
        const Z = Number(m[3]);
        const mass = A === 1 ? (Z === 0 ? NEUTRON_PARTICLE.mass : massFromPerNucleon(1, 1, 0)) : massFromPerNucleon(Z, A, per.get(`${A}-${Z}`)!);
        return Array.from({ length: m[1] ? Number(m[1]) : 1 }, () => ({ Z, A, mass }));
      });
    return agrees(q, reactionQ({ reactants: side(left!), products: side(right!) }).QMeV, 1e-4);
  },
};

/** Changes for the “which releases energy” item: exothermic and endothermic, from the table's masses. */
const RELEASES: readonly Reaction[] = [
  { reactants: ['He-4', 'He-4', 'He-4'], products: ['C-12'] },
  { reactants: ['C-12', 'He-4'], products: ['O-16'] },
  { reactants: ['Li-6', 'H-2'], products: ['He-4', 'He-4'] },
  { reactants: ['H-2', 'H-2'], products: ['He-4'] },
];
const ABSORBS: readonly (Reaction & { split: string })[] = [
  { reactants: ['He-4'], products: ['H-2', 'H-2'], split: 'He-4' },
  { reactants: ['C-12'], products: ['He-4', 'He-4', 'He-4'], split: 'C-12' },
  { reactants: ['O-16'], products: ['C-12', 'He-4'], split: 'O-16' },
  { reactants: ['He-4'], products: ['H-3', 'H-1'], split: 'He-4' },
  { reactants: ['Li-7'], products: ['He-4', 'H-3'], split: 'Li-7' },
];

export const releasesEnergy: Template<McqQuestion> = {
  id: `${CHAPTER}.releases-energy`,
  chapterId: CHAPTER,
  conceptId: 'binding-curve',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const good = rng.pick(RELEASES);
    const bad = pickDistinct(rng, ABSORBS, 3);
    return mcq(rng, {
      prompt: 'Using the curve of binding energy per nucleon against mass number, which of these changes releases energy?',
      hints: ['On the light side of the curve, which way does the binding energy per nucleon rise?', 'A change releases energy when the nucleons end up more tightly bound.'],
      working: [{ title: 'Curve', text: 'For light nuclei E_b/A rises steeply with A (helium-4, carbon-12 and oxygen-16 sit especially high), so joining light nuclei releases energy and splitting them absorbs it.' }],
      explanation: 'Below the peak, fusion releases energy; splitting a light nucleus needs energy.',
      correct: equation(good),
      errors: bad.map((b, i) => ({
        value: equation(b),
        mistake: `Thought splitting ${tex(b.split)} releases energy, as the fission of uranium does`,
        why: 'Splitting releases energy only on the heavy side of the peak; a light nucleus is more tightly bound than its pieces.',
        misconceptionId: 'light-split-releases',
        ...(i === 0 ? { key: true as const } : {}),
      })),
    });
  },
  verify: (q) => {
    const masses = new Map<string, number>(NUCLIDES.map((x) => [`${x.A}-${x.Z}`, x.mass]));
    const exo = q.options.map((o) => {
      const [left, right] = o.text.split('→');
      return reactionQ({ reactants: parseSide(left!, masses), products: parseSide(right!, masses) }).exothermic;
    });
    return exo.filter(Boolean).length === 1 && exo[q.options.findIndex((o) => o.id === q.answer)] === true;
  },
};

function pickDistinct<T extends Reaction>(rng: Rng, list: readonly T[], k: number): T[] {
  return rng.shuffle([...list]).slice(0, k);
}

const FUEL_GRAMS = [1, 2, 5, 10, 20, 50] as const;
const FUEL_Q = [180, 190, 200, 210] as const;

export const fuelEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.fuel-energy`,
  chapterId: CHAPTER,
  conceptId: 'fission',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const m = rng.pick(FUEL_GRAMS);
    const Q = rng.pick(FUEL_Q);
    const nuclei = (m / 235) * NA;
    const E = nuclei * Q * MEV_J;
    return numeric({
      prompt: `Each fission of ${nuc('U', 235, 92)} releases about ${Q} MeV. How much energy, in J, is released when ${m} g of ${nuc('U', 235, 92)} undergoes fission completely? Take the molar mass of ${nuc('U', 235, 92)} as 235 g per mole. ${given('NA', 'MeV')}`,
      hints: ['Number of nuclei = (mass ÷ molar mass) × N_A.', 'Then multiply by the energy per fission, in joules.'],
      working: [
        { title: 'Nuclei', text: `$N = \\dfrac{${m}}{235}\\times${TEX.NA} = ${show(nuclei, 3).tex}$` },
        { title: 'Per fission', text: `$Q = ${Q}\\times${TEX.MeV}\\,\\text{J} = ${sciTex(Q * MEV_J, 2)}\\,\\text{J}$` },
        { title: 'Answer', text: `$E = NQ = ${show(E, 3).tex}\\,\\text{J}$` },
      ],
      explanation: 'One gram of uranium-235 gives as much energy as several tonnes of coal:nuclear energies are MeV per atom, chemical ones a few eV.',
      exact: E,
      sig: 3,
      unit: 'J',
      errors: [
        { value: nuclei * Q * E_EV, mistake: 'Used 1.6 × 10⁻¹⁹ J for 1 MeV', why: '1 MeV = 10⁶ eV = 1.6 × 10⁻¹³ J.', misconceptionId: 'fission-mev-joule' },
        { value: m * NA * Q * MEV_J, mistake: 'Did not divide by the molar mass', why: `${m} g is ${m}/235 of a mole.`, misconceptionId: 'fission-mole-slip' },
        { value: (m / 235) * Q * MEV_J, mistake: 'Left out Avogadro’s number', why: 'Moles × N_A gives the number of nuclei.', misconceptionId: 'fission-mole-slip' },
      ],
    });
  },
  verify: (q) => {
    const Q = valueAfter(q.prompt, 'about ');
    const grams = valueAfter(q.prompt, 'released when ');
    const nuclei = (grams / valueAfter(q.prompt, ' as ')) * valueAfter(q.prompt, 'N_A = ');
    // Exactly, with the stated 1 MeV = 1.6 × 10⁻¹³ J: modern-sim's eV-to-joule route (e = 1.6 × 10⁻¹⁹ C), and the
    // prompt must state the joule value that route uses (examiner R2-07).
    const exact = nuclei * toJoules(Q * 1e6);
    if (Math.abs(valueAfter(q.prompt, '1 MeV = ') - toJoules(1e6)) > 1e-9 * toJoules(1e6)) return false;
    // And as a check of the powers of ten, the mass that disappears (Q/931.5 u a fission, in kg) by E = mc² in SI
    // units: 1 MeV is 1.602 × 10⁻¹³ J there, 0.14% above the stated value, hence 2 × 10⁻³.
    const lost = nuclei * (Q / U_MEV) * U;
    return agrees(q, exact, 1e-9) && near(q.exact!, massToEnergy(lost).joules, 2e-3);
  },
};

/** Entrance (NCERT-only 13.6): the nucleus left after α, β⁻ or β⁺ decay. Verify asks reactionQ whether each option balances. */
const DECAYS = [
  { symbol: 'U', A: 238, Z: 92, kind: 'alpha' },
  { symbol: 'Ra', A: 226, Z: 88, kind: 'alpha' },
  { symbol: 'Po', A: 210, Z: 84, kind: 'alpha' },
  { symbol: 'Th', A: 234, Z: 90, kind: 'beta-' },
  { symbol: 'C', A: 14, Z: 6, kind: 'beta-' },
  { symbol: 'Co', A: 60, Z: 27, kind: 'beta-' },
  { symbol: 'P', A: 32, Z: 15, kind: 'beta-' },
  { symbol: 'Na', A: 22, Z: 11, kind: 'beta+' },
] as const;
const EMITTED = { alpha: { Z: 2, A: 4, name: `an α particle (a ${nuc('He', 4, 2)} nucleus)` }, 'beta-': { Z: -1, A: 0, name: 'an electron (β⁻)' }, 'beta+': { Z: 1, A: 0, name: 'a positron (β⁺)' } } as const;
const za = (Z: number, A: number) => `Z = ${Z}, A = ${A}`;

export const decayProduct: Template<McqQuestion> = {
  id: `${CHAPTER}.decay-product`,
  chapterId: CHAPTER,
  conceptId: 'radioactivity',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: ENTRANCE_ALL,
  version: 2,
  marks: 4,
  generate(rng) {
    const d = rng.pick(DECAYS);
    const e = EMITTED[d.kind];
    const Z = d.Z - e.Z;
    const A = d.A - e.A;
    const errors =
      d.kind === 'alpha'
        ? [
            { value: za(d.Z - 4, d.A - 2), mistake: 'Swapped the changes in A and Z', why: 'An α particle carries 4 nucleons and 2 protons: A falls by 4, Z by 2.', misconceptionId: 'alpha-a-minus-2', key: true as const },
            { value: za(d.Z, d.A - 4), mistake: 'Lowered A but not Z', why: 'Two of the four nucleons are protons, so Z falls by 2.', misconceptionId: 'alpha-a-only' },
            { value: za(d.Z + 2, d.A - 4), mistake: 'Raised Z by 2', why: 'The α particle takes 2 protons away.', misconceptionId: 'alpha-z-up' },
          ]
        : d.kind === 'beta-'
          ? [
              { value: za(d.Z - 1, d.A), mistake: 'Lowered Z', why: 'A neutron turns into a proton and an electron leaves: Z rises by 1.', misconceptionId: 'beta-lowers-z', key: true as const },
              { value: za(d.Z + 1, d.A - 1), mistake: 'Lowered A as well', why: 'An electron carries no nucleons: A does not change.', misconceptionId: 'beta-changes-a' },
              { value: za(d.Z, d.A - 1), mistake: 'Took a neutron to be lost', why: 'The neutron stays in the nucleus as a proton; only an electron leaves.', misconceptionId: 'beta-neutron-lost' },
            ]
          : [
              { value: za(d.Z + 1, d.A), mistake: 'Raised Z, as in β⁻ decay', why: 'A proton turns into a neutron and a positron leaves: Z falls by 1.', misconceptionId: 'beta-plus-raises-z', key: true as const },
              { value: za(d.Z - 1, d.A - 1), mistake: 'Lowered A as well', why: 'A positron carries no nucleons: A does not change.', misconceptionId: 'beta-changes-a' },
              { value: za(d.Z, d.A), mistake: 'Left Z unchanged', why: 'The charge carried off by the positron comes from the nucleus.', misconceptionId: 'beta-no-change' },
            ];
    return mcq(rng, {
      prompt: `The nucleus ${nuc(d.symbol, d.A, d.Z)} decays by emitting ${e.name}. What are the atomic number Z and mass number A of the nucleus left behind?`,
      hints: ['Charge and the number of nucleons are the same before and after the decay.'],
      working: [{ title: 'Balance', text: `$Z: ${d.Z} = Z' + (${e.Z})$, so $Z' = ${Z}$; $A: ${d.A} = A' + ${e.A}$, so $A' = ${A}$.` }],
      explanation: 'α decay: A − 4, Z − 2. β⁻ decay: Z + 1. β⁺ decay: Z − 1. In β decay A does not change.',
      correct: za(Z, A),
      errors,
    });
  },
  verify: (q) => {
    const A = Number(/\^\{(\d+)\}/.exec(q.prompt)![1]);
    const Z = Number(/_\{(\d+)\}/.exec(q.prompt)![1]);
    const emitted = /α particle/.test(q.prompt) ? EMITTED.alpha : /electron/.test(q.prompt) ? EMITTED['beta-'] : EMITTED['beta+'];
    const balances = (text: string) => {
      const [z, a] = [Number(/Z = (-?\d+)/.exec(text)![1]), Number(/A = (\d+)/.exec(text)![1])];
      try {
        reactionQ({ reactants: [{ Z, A, mass: A }], products: [{ Z: z, A: a, mass: a }, { Z: emitted.Z, A: emitted.A, mass: 0 }] });
        return true;
      } catch {
        return false;
      }
    };
    const ok = q.options.map((o) => balances(o.text));
    return ok.filter(Boolean).length === 1 && ok[q.options.findIndex((o) => o.id === q.answer)] === true;
  },
};

export const reactionTemplates: Template[] = [qValue, qSign, fissionQ, fissionEstimate, fusionEstimate, releasesEnergy, fuelEnergy] as Template[];
export const reactionEntrance: Template[] = [decayProduct] as Template[];
