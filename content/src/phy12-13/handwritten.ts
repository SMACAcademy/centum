import type { ArQuestion, CaseStudy, ExamTag, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';
import { PAIR_POTENTIAL } from './lessons';
import { GIVEN, TEX, given } from './templates/kit';

/**
 * Hand-written questions for XII-13 (plan 2D Task 4): qualitative MCQs and assertion–reason items; three CBSE
 * reasoning chains in order (the density derivation, the binding-energy working, and mass defect → binding energy per
 * nucleon → why fission and fusion release energy); the nucleon-pair potential-energy graph; long answers in the CBSE
 * layout with marks per point. Radioactivity and controlled fusion are entrance form and carry no cbse12. Every prompt
 * that calculates from masses states 931.5 MeV/c² and the nucleon masses (GIVEN, built from @centum/facts). Original
 * wording (ADR 0005). Helium is `\text{He}` in TeX like any symbol (examiner ruling R2-01).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
const id = (k: number) => `hw:${CH}:${String(k).padStart(2, '0')}`;
const common = (k: number, conceptId: string, difficulty: Question['difficulty'], learningStage: Question['learningStage'], marks: number, exams: ExamTag[] = CBSE) => ({
  id: id(k),
  templateId: null,
  chapterId: CH,
  conceptId,
  difficulty,
  learningStage,
  exams,
  marks,
});

type Fixed = 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions';

const ar = (k: number, conceptId: string, q: Omit<ArQuestion, Fixed | 'prompt'>, exams: ExamTag[] = BOARD_NEET): ArQuestion => ({
  ...common(k, conceptId, 'medium', exams.includes('cbse12') ? 'board' : 'entrance', 1, exams),
  kind: 'ar',
  prompt: 'Read the assertion (A) and the reason (R), then choose the correct option.',
  conventions: [],
  ...q,
});

const IDS = ['a', 'b', 'c', 'd'] as const;

/**
 * An MCQ written with the right answer first; it is moved to position `at` (0–3, from the question number), so
 * answers are spread over a, b, c and d. Option ids, the answer and the errors are relabelled to match, and the first
 * error is marked as the key mistake.
 */
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, Fixed>, exams: ExamTag[] = CBSE): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, stage === 'entrance' ? 4 : 1, exams),
    kind: 'mcq',
    conventions: [],
    ...q,
    options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
    answer: relabel.get(q.answer)!,
    // The first listed mistake is the key one (the most common), unless an item marks its own.
    errors: q.errors.map((e, i) => ({ ...e, value: relabel.get(e.value)!, ...(i === 0 && !q.errors.some((x) => x.key) ? { key: true as const } : {}) })),
  };
};

const order = (k: number, conceptId: string, marks: number, q: Omit<OrderQuestion, Fixed>, exams: ExamTag[] = BOARD): OrderQuestion => ({
  ...common(k, conceptId, 'medium', exams.includes('cbse12') ? 'board' : 'entrance', marks, exams),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, Fixed>): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.'],
  ...q,
});

const He4 = '$^{4}_{2}\\text{He}$';

/**
 * Phase B (plan W5–W7): the new kinds. Each is an entrance form worth 4 marks, tagged as the form is set
 * (content.test.ts): an integer answer by JEE Main, Statement I/II and match by NEET and JEE Main, one-or-more-correct
 * by JEE Advanced. They carry no cbse12 and sit in no ladder level: chapter tests and the sectionals draw them. The
 * case study (items 35–37) is a board form: three 1-mark MCQs on one passage about fission in a power station.
 */
type Own = Exclude<Fixed, 'conventions'>;
const JEE_MAIN: ExamTag[] = ['jee-main'];
const NEET_JEE_MAIN: ExamTag[] = ['neet', 'jee-main'];
const JEE_ADV: ExamTag[] = ['jee-adv'];

const integer = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<IntegerQuestion, Own>): IntegerQuestion => ({
  ...common(k, conceptId, difficulty, 'entrance', 4, JEE_MAIN),
  kind: 'integer',
  ...q,
});

const statements = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<StatementsQuestion, Own | 'prompt'>): StatementsQuestion => ({
  ...common(k, conceptId, difficulty, 'entrance', 4, NEET_JEE_MAIN),
  kind: 'statements',
  prompt: 'Read the two statements, then choose the correct option.',
  ...q,
});

const match = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<MatchQuestion, Own>): MatchQuestion => ({
  ...common(k, conceptId, difficulty, 'entrance', 4, NEET_JEE_MAIN),
  kind: 'match',
  ...q,
});

const multi = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<MultiQuestion, Own>): MultiQuestion => ({
  ...common(k, conceptId, difficulty, 'entrance', 4, JEE_ADV),
  kind: 'multi',
  ...q,
});

const REACTOR: CaseStudy = {
  id: 'cs-power-reactor',
  title: 'A uranium power station',
  text: `A nuclear power station produces heat at a steady 320 MW from the fission of uranium-235 nuclei, each split by a slow neutron. Uranium-235 is bound at about 7.6 MeV per nucleon, and the two middle-mass nuclei it splits into at about 8.4 MeV per nucleon. ${given('MeV')}`,
};

export const handwritten: Question[] = [
  mcq(1, 'composition', 'foundation', {
    prompt: 'Carbon-14 ($Z = 6$) and nitrogen-14 ($Z = 7$) are',
    options: [
      { id: 'a', text: 'isobars: the same mass number' },
      { id: 'b', text: 'isotopes: the same atomic number' },
      { id: 'c', text: 'isotones: the same number of neutrons' },
      { id: 'd', text: 'the same element with different charges' },
    ],
    answer: 'a',
    hints: ['Compare A, Z and N = A − Z.'],
    working: [{ title: 'Numbers', text: 'Both have A = 14; Z = 6 and 7; N = 8 and 7. Only A is the same.' }],
    explanation: 'Isobars share A; they are different elements.',
    errors: [
      { value: 'b', mistake: 'Called them isotopes', why: 'Isotopes share Z; these have Z = 6 and Z = 7.', misconceptionId: 'isotope-same-a' },
      { value: 'c', mistake: 'Called them isotones', why: 'Their neutron numbers are 8 and 7.', misconceptionId: 'isotone-same-a' },
      { value: 'd', mistake: 'Thought Z can change without changing the element', why: 'Z fixes the element.', misconceptionId: 'z-not-element' },
    ],
  }),
  ar(2, 'composition', {
    assertion: 'The neutron was discovered long after the proton and the electron.',
    reason: 'A neutron has no charge, so it leaves no track and is not deflected by electric or magnetic fields.',
    answer: 'A',
    hints: ['How were charged particles detected?'],
    working: [{ title: 'Judge each', text: 'Both are true. Particles were found by their charge; a neutral one escaped notice until its collisions with protons were studied: R explains A.' }],
    explanation: 'It was found from the protons it knocked out of paraffin.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Having no charge is exactly why it was hard to detect.', misconceptionId: 'neutral-was-photon' }],
  }),
  mcq(3, 'composition', 'foundation', {
    prompt: 'The atomic mass unit is defined as',
    options: [
      { id: 'a', text: 'one twelfth of the mass of a carbon-12 atom' },
      { id: 'b', text: 'the mass of a hydrogen atom' },
      { id: 'c', text: 'the mass of a proton' },
      { id: 'd', text: 'one sixteenth of the mass of an oxygen atom' },
    ],
    answer: 'a',
    hints: ['It is set by one particular isotope of carbon.'],
    working: [{ title: 'Definition', text: '1 u = (mass of one carbon-12 atom)/12 = 1.660539 × 10⁻²⁷ kg.' }],
    explanation: 'The proton (1.00727 u) and the hydrogen atom (1.007825 u) are both a little more than 1 u.',
    errors: [
      { value: 'b', mistake: 'Took 1 u as a hydrogen atom', why: 'A hydrogen atom is 1.007825 u.', misconceptionId: 'u-is-hydrogen' },
      { value: 'c', mistake: 'Took 1 u as a proton', why: 'A proton is 1.00727 u.', misconceptionId: 'u-is-hydrogen' },
      { value: 'd', mistake: 'Used an old oxygen-based scale', why: 'The unit is now fixed by carbon-12.', misconceptionId: 'u-is-hydrogen' },
    ],
  }),
  ar(4, 'nuclear-size', {
    assertion: 'All nuclei have about the same density.',
    reason: 'The volume of a nucleus is proportional to its mass number, as its mass is.',
    answer: 'A',
    hints: ['R = R₀A^(1/3); what is R³?'],
    working: [{ title: 'Judge each', text: 'Both are true. V = (4/3)πR₀³A ∝ A and m ∝ A, so m/V has no A in it: R explains A.' }],
    explanation: 'The density is about 2.3 × 10¹⁷ kg/m³ for every nucleus.',
    errors: [{ value: 'C', mistake: 'Doubted the reason', why: 'R³ ∝ A, so V ∝ A.', misconceptionId: 'radius-proportional-a' }],
  }),
  mcq(5, 'nuclear-size', 'practice', {
    prompt: 'About how many times denser than water is nuclear matter?',
    options: [
      { id: 'a', text: 'About 10¹⁴ times' },
      { id: 'b', text: 'About 10⁴ times' },
      { id: 'c', text: 'About 10¹⁷ times' },
      { id: 'd', text: 'About the same: atoms are mostly nuclei' },
    ],
    answer: 'a',
    hints: ['Nuclear density ≈ 2.3 × 10¹⁷ kg/m³; water 10³ kg/m³.'],
    working: [{ title: 'Ratio', text: '2.3 × 10¹⁷ / 10³ ≈ 2 × 10¹⁴.' }],
    explanation: 'Ordinary matter is mostly empty space around tiny nuclei.',
    errors: [
      { value: 'b', mistake: 'Used the ratio of sizes of atom and nucleus', why: 'Density goes as the cube of the size ratio: (10⁴)³ for the volume, not 10⁴.', misconceptionId: 'volume-not-cubed' },
      { value: 'c', mistake: 'Gave the density itself as the ratio', why: 'Divide by the density of water, 10³ kg/m³.', misconceptionId: 'density-not-ratio' },
      { value: 'd', mistake: 'Thought atoms are packed with nuclear matter', why: 'The nucleus is about 10⁴ times smaller than the atom.', misconceptionId: 'atom-mostly-nucleus' },
    ],
  }),
  order(6, 'nuclear-size', 2, {
    prompt: 'Put the steps of the proof that nuclear density does not depend on the mass number in order.',
    items: [
      { id: 'mass', text: 'A nucleus of mass number A has mass m ≈ A mᵤ, where mᵤ is the mass of one nucleon.' },
      { id: 'radius', text: 'Its radius is R = R₀A^(1/3).' },
      { id: 'volume', text: 'So its volume is V = (4/3)πR³ = (4/3)πR₀³A.' },
      { id: 'density', text: 'Density ρ = m/V = 3mᵤ/(4πR₀³): A cancels.' },
      { id: 'value', text: 'With mᵤ ≈ 1.66 × 10⁻²⁷ kg and R₀ = 1.2 fm, ρ ≈ 2.3 × 10¹⁷ kg/m³ for every nucleus.' },
    ],
    answer: ['mass', 'radius', 'volume', 'density', 'value'],
    hints: ['Mass and volume first, then divide.'],
    working: [{ title: 'Order', text: 'Mass, radius, volume, density, value.' }],
    explanation: 'A appears to the first power in both mass and volume.',
    errors: [{ value: 'volume', mistake: 'Wrote the volume before the radius', why: 'The volume comes from cubing R = R₀A^(1/3).', misconceptionId: 'volume-no-four-thirds' }],
  }),
  ar(7, 'mass-energy', {
    assertion: 'A hydrogen molecule has slightly less mass than two separate hydrogen atoms.',
    reason: 'Energy is given out when the two atoms bond, and every energy E has a mass E/c².',
    answer: 'A',
    hints: ['Is E = mc² limited to nuclei?'],
    working: [{ title: 'Judge each', text: 'Both are true. The bond energy (about 4.5 eV) leaves, taking mass 4.5 eV/c² with it: R explains A. The change is far too small to weigh.' }],
    explanation: 'Mass–energy equivalence holds for chemical changes too; there the mass change is tiny.',
    errors: [{ value: 'D', mistake: 'Thought chemical changes leave mass unchanged', why: 'They change it, by about a billionth of the mass.', misconceptionId: 'chemical-no-mass-change' }],
  }),
  mcq(8, 'mass-energy', 'foundation', {
    prompt: 'Why is a stable nucleus lighter than the protons and neutrons it is made of, taken separately?',
    options: [
      { id: 'a', text: 'Energy was given out when the nucleons came together, and that energy carried mass away' },
      { id: 'b', text: 'Some nucleons are destroyed when the nucleus forms' },
      { id: 'c', text: 'The electrons are left out of the nucleus' },
      { id: 'd', text: 'Nucleons inside a nucleus are smaller' },
    ],
    answer: 'a',
    hints: ['E = mc².'],
    working: [{ title: 'Energy', text: 'Binding releases E_b, so the nucleus is lighter by E_b/c².' }],
    explanation: 'The missing mass is the mass defect.',
    errors: [
      { value: 'b', mistake: 'Thought nucleons are destroyed', why: 'The number of nucleons is the same.', misconceptionId: 'mass-conserved-separately' },
      { value: 'c', mistake: 'Blamed the electrons', why: 'The comparison is between the nucleus and its own nucleons.', misconceptionId: 'missing-mass-elsewhere' },
      { value: 'd', mistake: 'Imagined the nucleons shrink', why: 'The mass lost is the binding energy divided by c².', misconceptionId: 'missing-mass-elsewhere' },
    ],
  }),
  order(9, 'mass-defect', 3, {
    prompt: 'Put the steps for finding the binding energy per nucleon of a nucleus from its atomic mass in order.',
    items: [
      { id: 'count', text: 'Find Z and N = A − Z from the symbol.' },
      { id: 'parts', text: 'Add the masses of the parts: Z m(¹H) + N mₙ.' },
      { id: 'defect', text: 'Subtract the atomic mass to get the mass defect ΔM.' },
      { id: 'energy', text: 'Multiply ΔM (in u) by 931.5 MeV to get the binding energy.' },
      { id: 'per', text: 'Divide by A to get the binding energy per nucleon.' },
    ],
    answer: ['count', 'parts', 'defect', 'energy', 'per'],
    hints: ['Mass defect before energy; total before per nucleon.'],
    working: [{ title: 'Order', text: 'Count, parts, defect, energy, per nucleon.' }],
    explanation: 'Each of the last three steps is worth a mark in the board numerical.',
    errors: [{ value: 'per', mistake: 'Divided by A before converting', why: 'Either order gives the same number, but the board scheme marks the total binding energy first.', misconceptionId: 'per-nucleon-total' }],
  }),
  long(10, 'mass-defect', 'easy', {
    prompt: 'Define mass defect and binding energy of a nucleus, and write the relation between them. (2 marks)',
    hints: ['Parts against whole; energy to pull apart.'],
    working: [{ title: 'Points', text: 'Two definitions and the relation.' }],
    explanation: 'Write the formula with each symbol named.',
    model: [
      { text: 'Mass defect: the difference between the total mass of the free nucleons and the mass of the nucleus, ΔM = [Zmₚ + (A − Z)mₙ] − M.', marks: 1 },
      { text: 'Binding energy: the energy needed to separate the nucleus into its free nucleons; E_b = ΔM c² (= ΔM in u × 931.5 MeV).', marks: 1 },
    ],
  }),
  long(11, 'mass-defect', 'medium', {
    prompt: `The mass of the nucleus $^{40}_{20}\\text{Ca}$ is 39.95163 u. Calculate (a) its mass defect, (b) its binding energy and (c) its binding energy per nucleon. Take ${GIVEN.mp}, ${GIVEN.mn} and ${GIVEN.uMeV}. (3 marks)`,
    hints: ['20 protons and 20 neutrons.', 'Use mₚ: the mass given is the nucleus’s own.'],
    working: [{ title: 'Working', text: 'Parts: 20 × 1.00727 + 20 × 1.008665 = 40.3187 u. Then subtract, multiply by 931.5, divide by 40.' }],
    explanation: 'About 8.5 MeV per nucleon, on the flat part of the curve.',
    model: [
      { text: 'Mass of the nucleons: 20 × 1.00727 + 20 × 1.008665 = 40.3187 u; mass defect ΔM = 40.3187 − 39.95163 = 0.36707 u.', marks: 1 },
      { text: 'Binding energy: E_b = 0.36707 × 931.5 MeV ≈ 341.9 MeV.', marks: 1 },
      { text: 'Per nucleon: 341.9/40 ≈ 8.55 MeV.', marks: 1 },
    ],
  }),
  ar(12, 'binding-curve', {
    assertion: 'For mass numbers between about 30 and 170, the binding energy per nucleon is nearly the same.',
    reason: 'The nuclear force has a short range, so each nucleon is bound only by its nearest neighbours.',
    answer: 'A',
    hints: ['What would a long-range force do to E_bn as A grows?'],
    working: [{ title: 'Judge each', text: 'Both are true. With a short-range force each nucleon has about the same number of neighbours however big the nucleus: saturation. R explains A.' }],
    explanation: 'A long-range force would bind each nucleon to all the others, and E_bn would grow with A.',
    errors: [{ value: 'C', mistake: 'Took the flat curve as a sign of a long-range force', why: 'It is a sign of a short-range force.', misconceptionId: 'flat-means-long-range' }],
  }),
  mcq(13, 'binding-curve', 'foundation', {
    prompt: 'Which nucleus has about the largest binding energy per nucleon?',
    options: [
      { id: 'a', text: '$^{56}_{26}\\text{Fe}$' },
      { id: 'b', text: '$^{238}_{92}\\text{U}$' },
      { id: 'c', text: He4 },
      { id: 'd', text: '$^{2}_{1}\\text{H}$' },
    ],
    answer: 'a',
    hints: ['Where is the peak of the curve?'],
    working: [{ title: 'Curve', text: 'The peak, about 8.75 MeV per nucleon, is near A = 56.' }],
    explanation: 'Iron-56 sits at the top of the curve.',
    errors: [
      { value: 'b', mistake: 'Chose the heaviest nucleus', why: 'Uranium is about 7.6 MeV per nucleon, below the peak.', misconceptionId: 'peak-at-uranium' },
      { value: 'c', mistake: 'Chose helium-4 because it stands above its neighbours', why: 'Helium-4 is high for a light nucleus (7.07 MeV) but below the peak.', misconceptionId: 'curve-rises-forever' },
      { value: 'd', mistake: 'Chose the lightest nucleus', why: 'The deuteron is the least tightly bound, about 1.1 MeV per nucleon.', misconceptionId: 'peak-at-uranium' },
    ],
  }),
  order(14, 'binding-curve', 3, {
    prompt: 'Put the steps of the argument that explains why both fission and fusion release energy in order.',
    items: [
      { id: 'defect', text: 'A nucleus is lighter than its free nucleons by the mass defect ΔM.' },
      { id: 'binding', text: 'So ΔMc² is the binding energy: the energy that would be needed to free every nucleon.' },
      { id: 'per', text: 'Dividing by A gives the binding energy per nucleon, which measures how tightly each nucleon is held.' },
      { id: 'peak', text: 'Plotted against A, it peaks near A = 56 and is lower for both very light and very heavy nuclei.' },
      { id: 'move', text: 'Splitting a heavy nucleus, or joining two light ones, moves the nucleons towards the peak.' },
      { id: 'release', text: 'The products are more tightly bound and so lighter; the mass lost appears as the energy released.' },
    ],
    answer: ['defect', 'binding', 'per', 'peak', 'move', 'release'],
    hints: ['Start from the mass defect; end with the energy released.'],
    working: [{ title: 'Order', text: 'Mass defect, binding energy, per nucleon, the curve, moving towards the peak, energy released.' }],
    explanation: 'One argument explains both: nucleons move up the curve towards A ≈ 56.',
    errors: [{ value: 'move', mistake: 'Moved towards the peak before describing the curve', why: 'The peak must be known before you can say the products are nearer it.', misconceptionId: 'light-split-releases' }],
  }),
  long(15, 'binding-curve', 'complex', {
    prompt: 'Draw the curve of binding energy per nucleon against mass number and mark its main features. What does the flat middle part tell you about the nuclear force? Use the curve to explain why fission of heavy nuclei and fusion of light nuclei both release energy. Estimate the energy released when a nucleus of mass number 232, bound at 7.6 MeV per nucleon, splits into two equal fragments bound at 8.5 MeV per nucleon (neglect the free neutrons). (5 marks)',
    hints: ['Peak near A = 56; flat region; values at the ends.', 'Energy released = gain in binding energy.'],
    working: [{ title: 'Estimate', text: 'Gain per nucleon 8.5 − 7.6 = 0.9 MeV; 232 × 0.9 ≈ 209 MeV.' }],
    explanation: 'Close to the measured 200 MeV a fission, which the rough figures cannot pin down exactly.',
    model: [
      { text: 'Curve: E_bn (MeV) against A, rising steeply for light nuclei, nearly flat at about 8 MeV for 30 < A < 170, a peak of about 8.75 MeV near A = 56, falling to about 7.6 MeV at A = 238.', marks: 1 },
      { text: 'Flat middle: each nucleon is bound only by its near neighbours, so the nuclear force is short-ranged and saturates.', marks: 1 },
      { text: 'Fission: a heavy nucleus splits into middle-mass fragments with larger E_bn; the gain in binding energy is released.', marks: 1 },
      { text: 'Fusion: light nuclei join into a nucleus with larger E_bn, on the steep rising part; energy is released.', marks: 1 },
      { text: 'Estimate: 232 × (8.5 − 7.6) ≈ 209 MeV per fission.', marks: 1 },
    ],
  }),
  mcq(16, 'nuclear-force', 'practice', {
    prompt: 'The graph shows the potential energy U of a pair of nucleons against their separation r. At which separation is the force between them zero?',
    figure: PAIR_POTENTIAL,
    options: [
      { id: 'a', text: 'At r₀, where U is least (about 0.8 fm)' },
      { id: 'b', text: 'Where U is zero, close to r = 0' },
      { id: 'c', text: 'Only at very large separations' },
      { id: 'd', text: 'Nowhere: the nuclear force always attracts' },
    ],
    answer: 'a',
    hints: ['Force = −(slope of U against r).'],
    working: [{ title: 'Slope', text: 'The slope is zero at the minimum, r = r₀ ≈ 0.8 fm: there the force is zero.' }],
    explanation: 'Closer than r₀ the force repels; farther it attracts, dying away within a few fm.',
    errors: [
      { value: 'b', mistake: 'Looked for U = 0 instead of zero slope', why: 'The force is the slope, not the value, of U.', misconceptionId: 'pe-min-is-zero-force' },
      { value: 'c', mistake: 'Forgot the minimum', why: 'The force is zero far away too, but also at the minimum.', misconceptionId: 'nuclear-force-long-range' },
      { value: 'd', mistake: 'Took the force as always attractive', why: 'Inside r₀ it is repulsive.', misconceptionId: 'nuclear-force-always-attractive' },
    ],
  }),
  ar(17, 'nuclear-force', {
    assertion: 'The force between two neutrons in a nucleus is about the same as that between two protons at the same separation, apart from the protons’ Coulomb repulsion.',
    reason: 'The nuclear force acts only between protons.',
    answer: 'C',
    hints: ['Does the nuclear force depend on charge?'],
    working: [{ title: 'Judge each', text: 'A is true: the nuclear force is charge independent. R is false: it acts between any two nucleons.' }],
    explanation: 'n–n, n–p and p–p nuclear forces are about equal.',
    errors: [{ value: 'A', mistake: 'Accepted the reason', why: 'Neutrons are bound by the nuclear force too, or no nucleus would hold its neutrons.', misconceptionId: 'nuclear-force-charge' }],
  }),
  long(18, 'nuclear-force', 'medium', {
    prompt: 'Draw a graph of the potential energy of a pair of nucleons against the distance between them. Mark the separation at which the energy is least, and use the graph to state where the force is attractive and where repulsive. Give one more property of the nuclear force. (3 marks)',
    hints: ['A steep wall, a minimum near 0.8 fm, then a rise towards zero.'],
    working: [{ title: 'Points', text: 'The graph, the two regions, one property.' }],
    explanation: 'Label both axes (U in MeV, r in fm) and the minimum r₀.',
    model: [
      { text: 'Graph: U very large and positive at small r, falling to a minimum at r₀ ≈ 0.8 fm, then rising towards zero within a few fm.', marks: 1 },
      { text: 'For r > r₀ the force is attractive; for r < r₀ it is strongly repulsive; at r₀ it is zero.', marks: 1 },
      { text: 'One property: short range (zero beyond a few fm), or charge independence, or much stronger than the Coulomb force.', marks: 1 },
    ],
  }),
  mcq(19, 'nuclear-force', 'practice', {
    prompt: 'Which statement about the nuclear force is right?',
    options: [
      { id: 'a', text: 'It is much stronger than the Coulomb force at a separation of about 1 fm' },
      { id: 'b', text: 'It falls off as the inverse square of the separation, like gravity' },
      { id: 'c', text: 'It is felt by a nucleon from every other nucleon in a large nucleus' },
      { id: 'd', text: 'It is much weaker than the Coulomb force between two protons' },
    ],
    answer: 'a',
    hints: ['What holds the protons together?'],
    working: [{ title: 'Properties', text: 'Very strong at about 1 fm; zero beyond a few fm; no simple formula.' }],
    explanation: 'It wins at short range and vanishes beyond it.',
    errors: [
      { value: 'b', mistake: 'Gave it an inverse-square law', why: 'It falls to zero far faster, within a few fm.', misconceptionId: 'nuclear-force-inverse-square' },
      { value: 'c', mistake: 'Gave it a long range', why: 'Each nucleon feels only its near neighbours.', misconceptionId: 'nuclear-force-long-range' },
      { value: 'd', mistake: 'Called it weaker', why: 'If it were, nuclei would fly apart.', misconceptionId: 'nuclear-force-weaker' },
    ],
  }),
  long(20, 'q-value', 'medium', {
    prompt: `Calculate the Q-value of the reaction $^{2}_{1}\\text{H} +\\ ^{3}_{2}\\text{He} \\to\\ ${He4.slice(1, -1)} +\\ ^{1}_{1}\\text{H}$ and say whether energy is released or absorbed. Atomic masses: deuterium 2.014102 u, helium-3 3.016029 u, helium-4 4.002603 u, hydrogen-1 1.007825 u. Take ${GIVEN.uMeV}. (3 marks)`,
    hints: ['Add the masses on each side.', 'Q = (before − after) × 931.5 MeV.'],
    working: [{ title: 'Working', text: 'Before 5.030131 u, after 5.010428 u, difference 0.019703 u.' }],
    explanation: 'The products are lighter, so energy is released as their kinetic energy.',
    model: [
      { text: 'Mass before: 2.014102 + 3.016029 = 5.030131 u; mass after: 4.002603 + 1.007825 = 5.010428 u.', marks: 1 },
      { text: 'Δm = 5.030131 − 5.010428 = 0.019703 u; Q = 0.019703 × 931.5 ≈ 18.35 MeV.', marks: 1 },
      { text: 'Q is positive: energy is released (exothermic), as kinetic energy of the products.', marks: 1 },
    ],
  }),
  ar(21, 'q-value', {
    assertion: 'The particles that come out of a nuclear reaction may have less rest mass, all together, than the particles that went in.',
    reason: 'The total number of nucleons is the same before and after a nuclear reaction.',
    answer: 'B',
    hints: ['Both may be true; is one the cause of the other?'],
    working: [{ title: 'Judge each', text: 'Both are true. The mass changes because the binding energies change, not because the nucleon number is conserved: R does not explain A.' }],
    explanation: 'Same nucleons, different binding, different mass.',
    errors: [{ value: 'A', mistake: 'Took the reason as the explanation', why: 'Conserving nucleons would, if anything, suggest equal masses.', misconceptionId: 'reaction-atoms-conserved' }],
  }),
  mcq(22, 'fission', 'practice', {
    prompt: 'Which statement about the fission of uranium-235 by a slow neutron is right?',
    options: [
      { id: 'a', text: 'The two fragments are usually of unequal mass and are themselves radioactive' },
      { id: 'b', text: 'The nucleus always splits into two equal halves' },
      { id: 'c', text: 'The fragments are stable and give out no further energy' },
      { id: 'd', text: 'A slow proton works better than a slow neutron' },
    ],
    answer: 'a',
    hints: ['Think of barium and krypton.'],
    working: [{ title: 'Fragments', text: 'Many fragment pairs occur, of unequal mass, with too many neutrons to be stable.' }],
    explanation: 'The radioactive fragments are part of the waste problem of reactors.',
    errors: [
      { value: 'b', mistake: 'Assumed equal fragments', why: 'Unequal pairs are the rule.', misconceptionId: 'fission-equal-always' },
      { value: 'c', mistake: 'Thought the fragments are stable', why: 'They have too many neutrons and are radioactive.', misconceptionId: 'fission-fragments-stable' },
      { value: 'd', mistake: 'Chose a proton', why: 'A proton is repelled by the nucleus; the neutron is not.', misconceptionId: 'fission-by-proton' },
    ],
  }),
  ar(23, 'fission', {
    assertion: 'The fission of a heavy nucleus releases energy.',
    reason: 'The fragments have a larger binding energy per nucleon than the heavy nucleus.',
    answer: 'A',
    hints: ['Where are the fragments on the curve?'],
    working: [{ title: 'Judge each', text: 'Both are true. The fragments sit higher on the curve, so the nucleons are more tightly bound and the difference is released: R explains A.' }],
    explanation: 'About 0.8 MeV more per nucleon, times some 230 nucleons.',
    errors: [{ value: 'C', mistake: 'Doubted the reason', why: 'Middle-mass nuclei are bound at about 8.5 MeV per nucleon, uranium at 7.6.', misconceptionId: 'fission-mass-gained' }],
  }),
  long(24, 'fission', 'easy', {
    prompt: 'What is nuclear fission? Write a balanced equation for the fission of uranium-235 by a slow neutron. (2 marks)',
    hints: ['Splitting a heavy nucleus; count the neutrons.'],
    working: [{ title: 'Points', text: 'A definition and a balanced equation.' }],
    explanation: 'Check that the top and bottom numbers balance.',
    model: [
      { text: 'Fission: a heavy nucleus absorbs a neutron and splits into two middle-mass nuclei and a few neutrons, releasing about 200 MeV.', marks: 1 },
      { text: 'For example ¹n + ²³⁵U → ¹⁴¹Ba + ⁹²Kr + 3 ¹n (A: 236 = 141 + 92 + 3; Z: 92 = 56 + 36).', marks: 1 },
    ],
  }),
  ar(25, 'fusion', {
    assertion: 'Protons fuse in the Sun’s core even though their average thermal energy there is far below the Coulomb barrier between two protons.',
    reason: 'A small fraction of the protons, in the high-energy tail of the spread of energies, can get close enough to fuse.',
    answer: 'A',
    hints: ['Not every proton has the average energy.'],
    working: [{ title: 'Judge each', text: 'Both are true. The core has so many protons that the small fraction in the fast tail is enough to power the Sun: R explains A.' }],
    explanation: 'The slow rate is also why the Sun lasts for billions of years.',
    errors: [{ value: 'D', mistake: 'Thought the barrier stops all fusion', why: 'The fastest protons fuse.', misconceptionId: 'fusion-average-energy' }],
  }),
  long(26, 'fusion', 'medium', {
    prompt: 'What is nuclear fusion? Why does it need a very high temperature? How does the Sun produce its energy? (3 marks)',
    hints: ['Coulomb repulsion; hydrogen to helium.'],
    working: [{ title: 'Points', text: 'A definition, the barrier, the Sun.' }],
    explanation: 'Mention the curve: the product is more tightly bound.',
    model: [
      { text: 'Fusion: two light nuclei join to form a heavier nucleus with a larger binding energy per nucleon, releasing energy.', marks: 1 },
      { text: 'The nuclei are positive and repel; only at very high temperatures (millions of K) are enough of them fast enough to come within range of the nuclear force.', marks: 1 },
      { text: 'In the Sun’s core (about 1.5 × 10⁷ K) four protons are turned, through a chain of steps, into one helium-4 nucleus; counting the positrons that annihilate, about 26.7 MeV is released for every four hydrogen atoms.', marks: 1 },
    ],
  }),
  mcq(27, 'fusion', 'practice', {
    prompt: 'Why can a star not gain energy by fusing nuclei into products heavier than iron?',
    options: [
      { id: 'a', text: 'Beyond the peak of the binding-energy curve, heavier products are less tightly bound per nucleon' },
      { id: 'b', text: 'Stars are never hot enough to fuse anything but hydrogen' },
      { id: 'c', text: 'Heavy nuclei have no binding energy' },
      { id: 'd', text: 'Fusion always gives less energy per nucleon than fission' },
    ],
    answer: 'a',
    hints: ['Where is the peak?'],
    working: [{ title: 'Curve', text: 'Past A ≈ 56 the curve falls, so joining would lower E_bn: energy would be absorbed.' }],
    explanation: 'Iron is the end point of energy-releasing fusion in stars.',
    errors: [
      { value: 'b', mistake: 'Thought only hydrogen fuses', why: 'Old stars fuse helium to carbon near 10⁸ K.', misconceptionId: 'fusion-heavier-elements-forever' },
      { value: 'c', mistake: 'Gave heavy nuclei no binding', why: 'They are bound at about 7.6 to 8.7 MeV per nucleon.', misconceptionId: 'fusion-heavier-elements-forever' },
      { value: 'd', mistake: 'Compared fusion with fission per nucleon', why: 'Fusion of light nuclei gives more per nucleon than fission.', misconceptionId: 'fusion-less-per-nucleon' },
    ],
  }),
  mcq(
    28,
    'radioactivity',
    'entrance',
    {
      prompt: 'A nucleus $^{238}_{92}\\text{U}$ gives out one α particle and then two β⁻ particles. What is the final nucleus?',
      options: [
        { id: 'a', text: '$^{234}_{92}\\text{U}$' },
        { id: 'b', text: '$^{234}_{90}\\text{Th}$' },
        { id: 'c', text: '$^{230}_{90}\\text{Th}$' },
        { id: 'd', text: '$^{234}_{88}\\text{Ra}$' },
      ],
      answer: 'a',
      hints: ['α: A − 4, Z − 2. Each β⁻: Z + 1.'],
      working: [{ title: 'Balance', text: 'A: 238 − 4 = 234. Z: 92 − 2 + 2 = 92. Back to uranium, as an isotope.' }],
      explanation: 'One α and two β⁻ give an isotope of the parent.',
      errors: [
        { value: 'b', mistake: 'Stopped after the α decay', why: 'Two β⁻ decays then raise Z by 2.', misconceptionId: 'beta-no-change' },
        { value: 'c', mistake: 'Lowered A in β decay too', why: 'β decay leaves A unchanged.', misconceptionId: 'beta-changes-a' },
        { value: 'd', mistake: 'Lowered Z in β⁻ decay', why: 'β⁻ decay raises Z by 1.', misconceptionId: 'beta-lowers-z' },
      ],
    },
    ENTRANCE,
  ),
  ar(
    29,
    'radioactivity',
    {
      assertion: 'In β⁻ decay the mass number of the nucleus does not change.',
      reason: 'In β⁻ decay a neutron in the nucleus turns into a proton, giving out an electron.',
      answer: 'A',
      hints: ['What leaves the nucleus, and what changes inside it?'],
      working: [{ title: 'Judge each', text: 'Both are true. A neutron becomes a proton, so the number of nucleons is the same: R explains A.' }],
      explanation: 'Z rises by 1; A stays.',
      errors: [{ value: 'C', mistake: 'Thought the electron comes from the shells', why: 'It is created in the nucleus.', misconceptionId: 'beta-from-shell' }],
    },
    ENTRANCE,
  ),
  mcq(
    30,
    'controlled-fusion',
    'entrance',
    {
      prompt: 'What is the main difficulty in building a fusion power reactor?',
      options: [
        { id: 'a', text: 'Heating the fuel to about 10⁸ K and confining the hot plasma long enough for fusion' },
        { id: 'b', text: 'Finding enough fuel, which is very rare' },
        { id: 'c', text: 'Stopping a runaway chain reaction of neutrons' },
        { id: 'd', text: 'Nothing: fusion reactors already supply most of the world’s power' },
      ],
      answer: 'a',
      hints: ['What temperature does fusion need on Earth?'],
      working: [{ title: 'Problem', text: 'The fuel must be a plasma near 10⁸ K, held by fields, for long enough.' }],
      explanation: 'Fusion fuels such as deuterium are plentiful; confinement is the problem.',
      errors: [
        { value: 'b', mistake: 'Thought the fuel is rare', why: 'Deuterium is plentiful in sea water.', misconceptionId: 'fusion-fuel-rare' },
        { value: 'c', mistake: 'Confused fusion with fission', why: 'Fusion is not a neutron chain reaction.', misconceptionId: 'fusion-chain-reaction' },
        { value: 'd', mistake: 'Thought fusion power is already in use', why: 'Reactors are still being developed.', misconceptionId: 'fusion-reactors-working' },
      ],
    },
    ENTRANCE,
  ),
  integer(31, 'nuclear-size', 'medium', {
    prompt: `A nucleus has a radius of 6.0 fm. What is its mass number? Take ${GIVEN.R0}.`,
    answer: 125,
    unit: '1',
    conventions: ['The mass number is a whole number.'],
    hints: ['R = R₀A^(1/3).', 'Find R/R₀ first, then cube it.'],
    working: [
      { title: 'Relation', text: 'R = R₀A^(1/3), so A = (R/R₀)³.' },
      { title: 'Substitute', text: 'R/R₀ = 6.0 fm/1.2 fm = 5.0, so A = 5.0³ = 125.' },
    ],
    explanation: 'Five times R₀ in radius means 5³ = 125 times the volume, and so 125 nucleons.',
    errors: [
      { value: 5, mistake: 'Took A as R/R₀ without cubing', why: 'R grows only as A^(1/3), so A = (R/R₀)³ = 125.', misconceptionId: 'a-from-radius-not-cubed' },
      { value: 25, mistake: 'Took R as proportional to √A', why: 'Squaring 5.0 assumes R ∝ A^(1/2); the radius goes as A^(1/3), so cube it.', misconceptionId: 'radius-root-a' },
    ],
  }),
  statements(32, 'mass-defect', 'medium', {
    statements: [
      'The mass defect of a nucleus is the total mass of its separate nucleons minus the mass of the nucleus.',
      'Of two nuclei, the one with the larger total binding energy is always the more tightly bound, nucleon for nucleon.',
    ],
    answer: 'C',
    conventions: [],
    hints: ['Which weighs more: the nucleus or its nucleons taken apart?', 'Compare a heavy nucleus with one near A = 56, per nucleon.'],
    working: [
      { title: 'Statement I', text: 'ΔM = [Zmₚ + (A − Z)mₙ] − M: the parts minus the whole, a positive amount. True.' },
      { title: 'Statement II', text: 'Uranium-238 has a total binding energy of about 238 × 7.6 ≈ 1810 MeV and iron-56 only about 56 × 8.8 ≈ 490 MeV, yet iron holds each nucleon more tightly (8.8 against 7.6 MeV). False.' },
    ],
    explanation: 'Tightness of binding is judged by the binding energy per nucleon, not by the total.',
    errors: [
      { value: 'A', mistake: 'Judged binding by the total', why: 'A large nucleus has a large total just because it has many nucleons; per nucleon it may be held less tightly.', misconceptionId: 'most-total-most-stable' },
      { value: 'B', mistake: 'Turned the mass defect round', why: 'The free nucleons weigh more than the nucleus, so ΔM = parts − nucleus is positive and statement I is true.', misconceptionId: 'defect-sign' },
      { value: 'D', mistake: 'Turned the mass defect round and judged binding by the total', why: 'Statement I is the definition, so it is true; statement II fails because tightness goes by the binding energy per nucleon.', misconceptionId: 'most-total-most-stable' },
    ],
  }),
  match(33, 'composition', 'medium', {
    prompt: 'Match each pair of nuclides in List I with the word in List II that describes it.',
    listI: [
      { id: 'A', text: '$^{40}_{18}\\text{Ar}$ and $^{40}_{20}\\text{Ca}$' },
      { id: 'B', text: '$^{16}_{8}\\text{O}$ and $^{18}_{8}\\text{O}$' },
      { id: 'C', text: '$^{7}_{3}\\text{Li}$ and $^{9}_{4}\\text{Be}$' },
      { id: 'D', text: '$^{38}_{18}\\text{Ar}$ and $^{39}_{19}\\text{K}$' },
    ],
    listII: [
      { id: '1', text: 'Isotopes' },
      { id: '2', text: 'Isobars' },
      { id: '3', text: 'Isotones' },
      { id: '4', text: 'None of these three' },
    ],
    options: [
      { id: 'a', pairs: { A: '1', B: '2', C: '4', D: '3' } },
      { id: 'b', pairs: { A: '3', B: '1', C: '4', D: '2' } },
      { id: 'c', pairs: { A: '2', B: '3', C: '4', D: '1' } },
      { id: 'd', pairs: { A: '2', B: '1', C: '4', D: '3' } },
    ],
    answer: 'd',
    conventions: [],
    hints: ['For each nuclide write Z, A and N = A − Z.', 'Isotopes share Z, isobars share A, isotones share N.'],
    working: [
      { title: 'A and B', text: 'A: both have A = 40 (Z = 18 and 20): isobars. B: both have Z = 8 (A = 16 and 18): isotopes.' },
      { title: 'C and D', text: 'C: Z = 3 and 4, A = 7 and 9, N = 4 and 5: none of the three. D: N = 38 − 18 = 20 and 39 − 19 = 20: isotones.' },
    ],
    explanation: 'A–2, B–1, C–4, D–3.',
    errors: [
      { value: 'a', mistake: 'Swapped isotopes and isobars', why: 'Isotopes share the atomic number Z (oxygen-16 and oxygen-18); isobars share the mass number A (argon-40 and calcium-40).', misconceptionId: 'isotope-same-a' },
      { value: 'b', mistake: 'Swapped isobars and isotones', why: 'Isobars share A, as argon-40 and calcium-40 do; isotones share N, as argon-38 and potassium-39 (N = 20) do.', misconceptionId: 'isotone-same-a' },
      { value: 'c', mistake: 'Swapped isotopes and isotones', why: 'Isotopes share Z (the two oxygens); isotones share N (argon-38 and potassium-39).', misconceptionId: 'isotone-same-z' },
    ],
  }),
  multi(34, 'q-value', 'complex', {
    prompt: `Consider the reaction $^{2}_{1}\\text{H} +\\ ^{2}_{1}\\text{H} \\to\\ ^{3}_{2}\\text{He} +\\ ^{1}_{0}\\text{n}$. Atomic masses: deuterium 2.014102 u, helium-3 3.016029 u. Take ${GIVEN.mn} and ${GIVEN.uMeV}. Which statements are correct?`,
    options: [
      { id: 'a', text: 'The Q-value of the reaction is about 3.27 MeV.' },
      { id: 'b', text: 'Energy must be supplied for the reaction to go: it is endothermic.' },
      { id: 'c', text: 'The products have about 0.0035 u less rest mass than the two deuterium atoms.' },
      { id: 'd', text: 'The total number of protons, and the total number of neutrons, are each the same before and after.' },
    ],
    answer: ['a', 'c', 'd'],
    conventions: ['Atomic masses include the electrons; here two electrons on each side cancel.'],
    hints: ['Add the masses on each side, then Q = (before − after) × 931.5 MeV.', 'Count protons and neutrons in each nucleus.'],
    working: [
      { title: 'Masses', text: `Before: 2 × 2.014102 = 4.028204 u. After: 3.016029 + ${TEX.mn} = 4.024694 u. The products are lighter by 0.003510 u: (c) is correct.` },
      { title: 'Q-value', text: `Q = 0.003510 × ${TEX.uMeV} MeV ≈ 3.27 MeV, positive, so energy is released: (a) is correct and (b) is wrong.` },
      { title: 'Counts', text: 'Before: 2 protons and 2 neutrons. After: helium-3 has 2 protons and 1 neutron, plus the free neutron: 2 and 2. (d) is correct.' },
    ],
    explanation: 'Protons and neutrons are each conserved, yet the rest mass falls: the products are more tightly bound, and the lost mass appears as kinetic energy.',
    errors: [
      { value: 'b', mistake: 'Took Q as the final mass minus the initial mass', why: 'Q = (mass before − mass after)c² = +3.27 MeV: positive, so energy is given out.', misconceptionId: 'q-sign-flipped' },
      { value: 'a', mistake: 'Left the mass difference in u', why: '0.003510 u must be multiplied by 931.5 MeV/u to give Q ≈ 3.27 MeV.', misconceptionId: 'q-no-conversion' },
      { value: 'c', mistake: 'Thought rest mass cannot change in a reaction', why: 'The products weigh 0.003510 u less; that mass is the energy released.', misconceptionId: 'rest-mass-conserved' },
      { value: 'd', mistake: 'Thought the change of elements changes the nucleon counts', why: 'The elements change, but the protons (2) and neutrons (2) are each the same on both sides.', misconceptionId: 'reaction-atoms-conserved' },
    ],
  }),
  mcq(35, 'fission', 'board', {
    case: REACTOR,
    prompt: 'Using the binding energies per nucleon, estimate the energy given out in one fission. Treat all 235 nucleons as ending up in the two fragments.',
    options: [
      { id: 'a', text: 'About 190 MeV' },
      { id: 'b', text: 'About 0.8 MeV' },
      { id: 'c', text: 'About 1970 MeV' },
      { id: 'd', text: 'About 1790 MeV' },
    ],
    answer: 'a',
    hints: ['How much more tightly is each nucleon held after the split?', 'Multiply that gain by the number of nucleons.'],
    working: [{ title: 'Gain in binding', text: 'Each nucleon gains 8.4 − 7.6 = 0.8 MeV of binding; 235 × 0.8 = 188 MeV, about 190 MeV.' }],
    explanation: 'This is close to the 200 MeV usually quoted for each fission; the binding figures given are rounded.',
    errors: [
      { value: 'b', mistake: 'Gave the gain per nucleon only', why: 'Every one of the 235 nucleons gains about 0.8 MeV: 235 × 0.8 ≈ 188 MeV.', misconceptionId: 'fission-per-nucleon-only', key: true },
      { value: 'c', mistake: 'Gave the fragments’ total binding energy', why: '235 × 8.4 ≈ 1970 MeV is what holds the fragments together; the energy given out is the gain, 235 × (8.4 − 7.6).', misconceptionId: 'fission-total-not-difference' },
      { value: 'd', mistake: 'Gave the uranium nucleus’s total binding energy', why: '235 × 7.6 ≈ 1790 MeV would pull uranium-235 completely apart; fission gives out only the extra binding of the fragments.', misconceptionId: 'fission-total-not-difference' },
    ],
  }, BOARD),
  mcq(36, 'fission', 'board', {
    case: REACTOR,
    prompt: 'The engineers take 200 MeV for each fission. How many uranium-235 nuclei must split each second to give the station’s 320 MW?',
    options: [
      { id: 'a', text: '1.0 × 10¹⁹' },
      { id: 'b', text: '1.0 × 10²⁵' },
      { id: 'c', text: '1.0 × 10¹³' },
      { id: 'd', text: '2.0 × 10²¹' },
    ],
    answer: 'a',
    hints: ['Turn 200 MeV into joules first.', 'Fissions a second = power ÷ energy of one fission.'],
    working: [
      { title: 'One fission', text: `$E = 200 \\times ${TEX.MeV}\\ \\text{J} = 3.2\\times10^{-11}\\ \\text{J}$` },
      { title: 'Rate', text: '$N = \\dfrac{3.2\\times10^{8}\\ \\text{W}}{3.2\\times10^{-11}\\ \\text{J}} = 1.0\\times10^{19}$ fissions a second.' },
    ],
    explanation: 'About 10¹⁹ fissions a second, which is roughly 4 mg of uranium-235 used each second.',
    errors: [
      { value: 'b', mistake: 'Turned MeV into joules with 1.6 × 10⁻¹⁹', why: 'That is the joule value of 1 eV; 1 MeV = 1.6 × 10⁻¹³ J.', misconceptionId: 'fission-mev-joule', key: true },
      { value: 'c', mistake: 'Used 320 MW as 320 W', why: '1 MW = 10⁶ W, so the power is 3.2 × 10⁸ W.', misconceptionId: 'fission-power-slip' },
      { value: 'd', mistake: 'Left out the 200 MeV of each fission', why: 'Dividing the power by the joules in 1 MeV counts MeV a second, not fissions; divide by 200 MeV in joules.', misconceptionId: 'fission-power-slip' },
    ],
  }, BOARD),
  mcq(37, 'q-value', 'board', {
    case: REACTOR,
    prompt: 'How does the total rest mass of the products of one fission (the two fragments and the freed neutrons) compare with that of the uranium-235 nucleus and the neutron that split it?',
    options: [
      { id: 'a', text: 'It is smaller; the missing mass appears as the energy given out' },
      { id: 'b', text: 'It is the same, because the number of nucleons does not change' },
      { id: 'c', text: 'It is larger, because energy is given out' },
      { id: 'd', text: 'It is the same, because rest mass is always conserved in a reaction' },
    ],
    answer: 'a',
    hints: ['Energy is given out, so Q is positive. What does that say about the masses?'],
    working: [{ title: 'Mass and energy', text: 'Q = (mass before − mass after)c² is positive, so the products are lighter, by Q/c² for each fission.' }],
    explanation: 'The nucleon count is the same, but the nucleons are more tightly bound afterwards, and tighter binding means less mass.',
    errors: [
      { value: 'b', mistake: 'Took the same nucleons to mean the same mass', why: 'The nucleons are the same, but they are bound more tightly in the fragments, so they weigh less.', misconceptionId: 'nucleons-fix-mass', key: true },
      { value: 'c', mistake: 'Had the mass rise as energy leaves', why: 'Energy given out carries mass away: Q = (before − after)c² > 0 means the products are lighter.', misconceptionId: 'q-sign-flipped' },
      { value: 'd', mistake: 'Thought rest mass is always conserved', why: 'Only the total of energy, counting mass as mc², is conserved; rest mass falls when energy is given out.', misconceptionId: 'rest-mass-conserved' },
    ],
  }, BOARD),
];
