import type { ArQuestion, CaseStudy, ExamTag, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-14 (plan 2D Task 4): qualitative MCQs and assertion–reason items on materials,
 * bands, carriers and the junction; both rectifiers worked in order (which diode conducts in each half-cycle, and the
 * output); a case study in the layout of the sample paper (a passage, three MCQ parts and one open part, 1 mark
 * each); and long answers in the CBSE layout with marks per point. Energy bands are qualitative only. The average
 * output and the centre-tap peak inverse voltage (2V_m) are entrance form and carry no cbse12. The half-wave
 * breakdown-rating condition (the diode's reverse breakdown voltage above the secondary's peak) is CBSE, as the
 * reprint's rectifier section states it (rulings-2-phy12-14 R2-06). Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
const JEE: ExamTag[] = ['jee-main', 'jee-adv'];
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
 * answers are spread over a, b, c and d. Option ids, the answer and the errors are relabelled to match.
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
    errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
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

/**
 * Phase B (plan W5–W7): the new kinds. Each is an entrance form worth 4 marks, tagged as the form is set
 * (content.test.ts): an integer answer by JEE Main, Statement I/II and match by NEET and JEE Main, one-or-more-correct
 * by JEE Advanced. They carry no cbse12 and sit in no ladder level: chapter tests and the sectionals draw them. The
 * case study (items 37–39) is a board form: three 1-mark MCQs on one passage about a half-wave supply.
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

const BENCH_SUPPLY: CaseStudy = {
  id: 'cs-bench-supply',
  title: 'A half-wave supply on the bench',
  text: 'Aarav builds a simple power supply on the bench. The secondary of a transformer gives an alternating voltage of peak 12 V at 50 Hz. It is joined in series with one silicon diode and a 1.0 kΩ load resistor, and the output is taken across the load. The diode has a forward voltage of 0.7 V when it conducts. Later Aarav adds a capacitor to make the output steadier.',
};

export const handwritten: Question[] = [
  mcq(1, 'classification', 'foundation', {
    prompt: 'A strip of copper and a strip of pure silicon are both warmed from room temperature to 80 °C. What happens to their resistances?',
    options: [
      { id: 'a', text: 'Copper’s rises a little; silicon’s falls' },
      { id: 'b', text: 'Both rise a little' },
      { id: 'c', text: 'Both fall' },
      { id: 'd', text: 'Copper’s falls; silicon’s rises' },
    ],
    answer: 'a',
    hints: ['What happens to the number of free carriers in each when it is warmed?'],
    working: [{ title: 'Reason', text: 'In copper the number of free electrons is fixed and warming only increases collisions, so its resistance rises. In silicon warming breaks bonds and frees many more carriers, so its resistance falls.' }],
    explanation: 'A falling resistance on warming is a mark of a semiconductor.',
    errors: [
      { value: 'b', mistake: 'Treated silicon like a metal', why: 'Warming frees more carriers in a semiconductor, which outweighs the extra collisions.', misconceptionId: 'semiconductor-warms-worse', key: true },
      { value: 'c', mistake: 'Let the metal’s resistance fall', why: 'A metal’s carriers are fixed in number; more collisions raise its resistance.', misconceptionId: 'resistivity-order' },
      { value: 'd', mistake: 'Swapped the two', why: 'It is the semiconductor whose resistance falls.', misconceptionId: 'semiconductor-warms-worse' },
    ],
  }),
  ar(2, 'energy-bands', {
    assertion: 'Diamond is an insulator, although carbon has four valence electrons just as silicon does.',
    reason: 'The energy gap of diamond is far wider than 3 eV, so at room temperature almost no electron reaches its conduction band.',
    answer: 'A',
    hints: ['Compare the gaps of C and Si.'],
    working: [{ title: 'Judge each', text: 'Both are true. Diamond’s gap (about 5.4 eV) is what makes it an insulator, so R explains A.' }],
    explanation: 'The structure is alike; the gap is what differs.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'The wide gap is exactly why diamond does not conduct.', misconceptionId: 'gap-size-classification', key: true },
      { value: 'D', mistake: 'Thought diamond conducts like silicon', why: 'Same valence, but a much wider gap.', misconceptionId: 'gap-size-classification' },
    ],
  }),
  mcq(3, 'energy-bands', 'foundation', {
    prompt: 'Which band picture describes a metal?',
    options: [
      { id: 'a', text: 'The conduction band is partly filled, or overlaps the valence band' },
      { id: 'b', text: 'A full valence band and an empty conduction band, with a gap above 3 eV' },
      { id: 'c', text: 'A full valence band and an empty conduction band, with a gap of about 1 eV' },
      { id: 'd', text: 'No bands at all, only the separate levels of single atoms' },
    ],
    answer: 'a',
    hints: ['A metal has electrons free to move at any temperature.'],
    working: [{ title: 'Reason', text: 'With a partly filled band, or overlapping bands, electrons can move into empty levels at once: a metal.' }],
    explanation: 'b is an insulator and c a semiconductor.',
    errors: [
      { value: 'c', mistake: 'Gave a metal a small gap', why: 'A small gap is a semiconductor’s; a metal has none.', misconceptionId: 'gap-in-metal', key: true },
      { value: 'b', mistake: 'Gave a metal a wide gap', why: 'A wide gap is an insulator’s.', misconceptionId: 'gap-in-metal' },
      { value: 'd', mistake: 'Left out the bands', why: 'In a solid, the atoms’ levels spread into bands.', misconceptionId: 'band-from-one-atom' },
    ],
  }),
  mcq(4, 'intrinsic', 'foundation', {
    prompt: 'How does a crystal of pure germanium behave at absolute zero?',
    options: [
      { id: 'a', text: 'As an insulator: every valence electron is held in a covalent bond' },
      { id: 'b', text: 'As a good conductor: its gap is small' },
      { id: 'c', text: 'As an n-type semiconductor' },
      { id: 'd', text: 'As a semiconductor with equal numbers of free electrons and holes' },
    ],
    answer: 'a',
    hints: ['What breaks the bonds at higher temperatures?'],
    working: [{ title: 'Reason', text: 'Bonds are broken by thermal energy; at 0 K there is none, so there are no free carriers.' }],
    explanation: 'Every intrinsic semiconductor is an insulator at 0 K.',
    errors: [
      { value: 'd', mistake: 'Gave it carriers at 0 K', why: 'Electron–hole pairs need thermal energy to form.', misconceptionId: 'intrinsic-conducts-0k', key: true },
      { value: 'b', mistake: 'Took a small gap to mean a conductor', why: 'Even a small gap must be crossed, and at 0 K nothing crosses it.', misconceptionId: 'intrinsic-conducts-0k' },
      { value: 'c', mistake: 'Called pure germanium n-type', why: 'n-type needs a donor impurity.', misconceptionId: 'intrinsic-unequal' },
    ],
  }),
  ar(5, 'intrinsic', {
    assertion: 'In an intrinsic semiconductor the number of free electrons equals the number of holes.',
    reason: 'Each bond broken by thermal energy frees one electron and leaves one hole.',
    answer: 'A',
    hints: ['How are the carriers made?'],
    working: [{ title: 'Judge each', text: 'Both true, and pair creation is exactly why the numbers are equal: R explains A.' }],
    explanation: 'Hence nₑ = nₕ = nᵢ.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'Carriers are made in pairs, which is the reason the numbers match.', misconceptionId: 'intrinsic-unequal', key: true },
      { value: 'C', mistake: 'Doubted the reason', why: 'Breaking one bond gives one free electron and one vacancy.', misconceptionId: 'hole-is-particle' },
    ],
  }),
  mcq(6, 'extrinsic', 'foundation', {
    prompt: 'Which impurity, added in a few parts per million, makes silicon a p-type semiconductor?',
    options: [
      { id: 'a', text: 'Boron' },
      { id: 'b', text: 'Arsenic' },
      { id: 'c', text: 'Phosphorus' },
      { id: 'd', text: 'Germanium' },
    ],
    answer: 'a',
    hints: ['p-type needs an atom with one valence electron fewer than silicon.'],
    working: [{ title: 'Reason', text: 'Boron is trivalent: an acceptor, which creates holes.' }],
    explanation: 'Arsenic and phosphorus are pentavalent donors; germanium has four valence electrons like silicon.',
    errors: [
      { value: 'b', mistake: 'Picked a donor', why: 'Arsenic has five valence electrons: it gives n-type.', misconceptionId: 'donor-trivalent', key: true },
      { value: 'c', mistake: 'Picked a donor', why: 'Phosphorus has five valence electrons: it gives n-type.', misconceptionId: 'donor-trivalent' },
      { value: 'd', mistake: 'Picked a tetravalent atom', why: 'Germanium fits the bonds exactly and adds no carriers.', misconceptionId: 'donor-trivalent' },
    ],
  }),
  ar(7, 'extrinsic', {
    assertion: 'Doping silicon with phosphorus makes the number of holes smaller than in pure silicon at the same temperature.',
    reason: 'At a given temperature the concentrations obey nₑnₕ = nᵢ², so raising nₑ lowers nₕ.',
    answer: 'A',
    hints: ['Phosphorus adds electrons. What does that do to the holes?'],
    working: [{ title: 'Judge each', text: 'Both true: the extra electrons recombine with holes, and nₑnₕ = nᵢ² puts a number on it. R explains A.' }],
    explanation: 'Doping raises the majority carriers and lowers the minority ones.',
    errors: [
      { value: 'D', mistake: 'Thought doping leaves the holes alone', why: 'Extra electrons recombine with holes, so nₕ falls.', misconceptionId: 'doping-adds-minority', key: true },
      { value: 'B', mistake: 'Missed the link', why: 'The law nₑnₕ = nᵢ² is what fixes the fall in nₕ.', misconceptionId: 'mass-action-sum' },
    ],
  }),
  ar(8, 'extrinsic', {
    assertion: 'A p-type semiconductor carries a net positive charge.',
    reason: 'The majority carriers in a p-type semiconductor are holes.',
    answer: 'D',
    hints: ['Count the fixed acceptor ions as well as the holes.'],
    working: [{ title: 'Judge each', text: 'R is true. A is false: each hole is matched by a fixed negative acceptor ion, so the crystal is neutral.' }],
    explanation: 'p and n describe the majority carriers, not the charge of the crystal.',
    errors: [
      { value: 'A', mistake: 'Took p-type to mean positively charged', why: 'The negative acceptor ions balance the holes exactly.', misconceptionId: 'acceptor-ion-positive', key: true },
      { value: 'C', mistake: 'Doubted the reason', why: 'Holes are indeed the majority carriers in p-type.', misconceptionId: 'n-type-negative' },
    ],
  }),
  long(9, 'extrinsic', 'medium', {
    prompt: 'Pure germanium at room temperature has nᵢ = 2.4 × 10¹⁹ m⁻³. It is doped with 6.0 × 10²² indium atoms per m³, each taking one electron from the lattice. Name the type of semiconductor formed, and find the concentrations of holes and of free electrons. (3 marks)',
    hints: ['Indium is trivalent.', 'Use nₑnₕ = nᵢ².'],
    working: [{ title: 'Points', text: 'Type; majority carriers from the doping; minority carriers from nₑnₕ = nᵢ².' }],
    explanation: 'The doping fixes the majority carriers; the law nₑnₕ = nᵢ² gives the minority ones.',
    model: [
      { text: 'Indium is trivalent, an acceptor: the crystal is p-type.', marks: 1 },
      { text: 'Holes: nₕ ≈ 6.0 × 10²² m⁻³ (the thermally made holes, about 10¹⁹, are negligible beside this).', marks: 1 },
      { text: 'Electrons: nₑ = nᵢ²/nₕ = (2.4 × 10¹⁹)²/(6.0 × 10²²) = 9.6 × 10¹⁵ m⁻³.', marks: 1 },
    ],
  }),
  ar(10, 'pn-junction', {
    assertion: 'When a p-n junction forms, the n side ends up at a higher potential than the p side.',
    reason: 'The donor ions left uncovered on the n side of the depletion layer are positive.',
    answer: 'A',
    hints: ['Which ions are left on each side?'],
    working: [{ title: 'Judge each', text: 'Both true: positive ions on the n side and negative ones on the p side give the n side the higher potential. R explains A.' }],
    explanation: 'This potential difference is the barrier potential V₀.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'The positive donor ions are what raise the n side’s potential.', misconceptionId: 'p-side-positive', key: true },
      { value: 'D', mistake: 'Put the p side higher', why: 'Electrons leave the n side, so it is left positive.', misconceptionId: 'p-side-positive' },
    ],
  }),
  mcq(11, 'pn-junction', 'practice', {
    prompt: 'What makes up the depletion layer of an unbiased p-n junction?',
    options: [
      { id: 'a', text: 'Fixed positive donor ions on the n side and fixed negative acceptor ions on the p side, with no free carriers' },
      { id: 'b', text: 'Free electrons on the p side and holes on the n side' },
      { id: 'c', text: 'Fixed negative ions on the n side and fixed positive ions on the p side' },
      { id: 'd', text: 'An equal mixture of free electrons and holes' },
    ],
    answer: 'a',
    hints: ['Electrons leave the n side; which ions stay behind?'],
    working: [{ title: 'Reason', text: 'Electrons diffusing out of the n side leave positive donor ions; holes diffusing out of the p side leave negative acceptor ions. The free carriers are gone: depleted.' }],
    explanation: 'The ions set up the field from n to p.',
    errors: [
      { value: 'd', mistake: 'Filled the layer with carriers', why: 'It is depleted of mobile carriers.', misconceptionId: 'depletion-has-carriers', key: true },
      { value: 'c', mistake: 'Swapped the ions', why: 'The n side loses electrons, so its ions are positive.', misconceptionId: 'p-side-positive' },
      { value: 'b', mistake: 'Put carriers in the layer', why: 'Carriers that cross recombine; only ions remain.', misconceptionId: 'depletion-has-carriers' },
    ],
  }),
  long(12, 'pn-junction', 'complex', {
    prompt: 'Explain, with a labelled diagram, how the depletion layer and the barrier potential form at a p-n junction. How do the barrier and the width of the depletion layer change when the junction is (i) forward biased and (ii) reverse biased? (5 marks)',
    hints: ['Diffusion first, then the ions, the field and drift.', 'V₀ − V and V₀ + V.'],
    working: [{ title: 'Points', text: 'Diffusion; ions uncovered; field and drift; equilibrium and V₀; diagram; forward; reverse.' }],
    explanation: 'Name both processes and the sign of the ions on each side.',
    model: [
      { text: 'Electrons diffuse from n to p and holes from p to n, because of the difference in concentration.', marks: 1 },
      { text: 'They leave behind fixed positive donor ions on the n side and negative acceptor ions on the p side: the depletion layer, with no free carriers.', marks: 1 },
      { text: 'The ions set up a field from n to p, which drives a drift current the other way; at equilibrium drift equals diffusion, and the n side is higher by the barrier potential V₀.', marks: 1 },
      { text: 'Diagram: p and n regions, the layer of − ions on the p side and + ions on the n side, the field arrow from n to p.', marks: 1 },
      { text: 'Forward bias: barrier falls to V₀ − V and the layer thins. Reverse bias: barrier rises to V₀ + V and the layer widens.', marks: 1 },
    ],
  }),
  mcq(13, 'diode-bias', 'practice', {
    prompt: 'A junction diode is forward biased well above its cut-in voltage. How is the current carried across the junction?',
    options: [
      { id: 'a', text: 'Mainly by majority carriers crossing the lowered barrier: holes into the n side and electrons into the p side' },
      { id: 'b', text: 'Mainly by minority carriers swept across by the junction field' },
      { id: 'c', text: 'By the fixed ions of the depletion layer moving across' },
      { id: 'd', text: 'By electrons only; holes cannot cross a junction' },
    ],
    answer: 'a',
    hints: ['Forward bias lowers the barrier for which carriers?'],
    working: [{ title: 'Reason', text: 'With the barrier lowered to V₀ − V, majority carriers diffuse across in large numbers and are injected as minority carriers on the other side.' }],
    explanation: 'This is why the forward current is milliamperes and the reverse current, carried by minority carriers, only microamperes.',
    errors: [
      { value: 'b', mistake: 'Described the reverse current', why: 'Minority carriers carry the small reverse current.', misconceptionId: 'bias-reverse-conducts', key: true },
      { value: 'c', mistake: 'Moved the fixed ions', why: 'The ions are fixed in the lattice.', misconceptionId: 'bias-diode-ignored' },
      { value: 'd', mistake: 'Left out the holes', why: 'Holes cross into the n side just as electrons cross into the p side.', misconceptionId: 'bias-diode-ignored' },
    ],
  }),
  ar(14, 'diode-bias', {
    assertion: 'Below breakdown, the reverse current of a junction diode hardly changes when the reverse voltage is increased.',
    reason: 'The reverse current is carried by minority carriers, whose number is set by the temperature rather than by the applied voltage.',
    answer: 'A',
    hints: ['What limits the reverse current?'],
    working: [{ title: 'Judge each', text: 'Both true: the voltage sweeps across whatever minority carriers reach the junction, so the supply of carriers, not the voltage, sets the current. R explains A.' }],
    explanation: 'Warming the diode, on the other hand, does raise its reverse current.',
    errors: [
      { value: 'B', mistake: 'Missed the link', why: 'The fixed supply of minority carriers is the reason the current saturates.', misconceptionId: 'reverse-current-grows', key: true },
      { value: 'D', mistake: 'Thought the reverse current follows Ohm’s law', why: 'A diode is not ohmic in reverse bias either.', misconceptionId: 'reverse-current-grows' },
    ],
  }),
  mcq(15, 'diode-iv', 'practice', {
    prompt: 'To draw the reverse characteristic of a silicon diode, which meter goes in series with the diode, and why?',
    options: [
      { id: 'a', text: 'A microammeter, because the reverse current is only of the order of microamperes' },
      { id: 'b', text: 'A milliammeter, because the reverse current is of the order of milliamperes' },
      { id: 'c', text: 'An ammeter reading in amperes, to be safe' },
      { id: 'd', text: 'A voltmeter, because no current flows in reverse bias' },
    ],
    answer: 'a',
    hints: ['How big is the reverse current?'],
    working: [{ title: 'Reason', text: 'The reverse current is about a microampere; a milliammeter would read zero.' }],
    explanation: 'Forward currents are milliamperes, so the forward curve uses a milliammeter.',
    errors: [
      { value: 'b', mistake: 'Used the forward meter', why: 'Reverse currents are a thousand times smaller.', misconceptionId: 'meter-swap', key: true },
      { value: 'c', mistake: 'Chose a meter far too coarse', why: 'It would read zero throughout.', misconceptionId: 'meter-swap' },
      { value: 'd', mistake: 'Said there is no reverse current', why: 'A small current of minority carriers does flow.', misconceptionId: 'diode-ohmic' },
    ],
  }),
  long(16, 'diode-iv', 'medium', {
    prompt: 'Draw the circuit used to study the forward characteristic of a junction diode, and sketch its full I–V characteristic in forward and reverse bias. Mark the cut-in voltage, and state why different meters are used for the two parts. (3 marks)',
    hints: ['Battery, potentiometer, diode, voltmeter across it, meter in series.', 'Knee near 0.7 V for silicon; reverse current tiny.'],
    working: [{ title: 'Points', text: 'Circuit; characteristic with the knee; reverse part; the two meters.' }],
    explanation: 'Label the axes with the units: mA forward, µA reverse.',
    model: [
      { text: 'Circuit: battery and potentiometer, the diode with p side to the positive end, a voltmeter across the diode and a milliammeter in series.', marks: 1 },
      { text: 'Forward curve: almost no current until the cut-in (knee) voltage, about 0.7 V for Si or 0.2 V for Ge, then a steep rise; cut-in marked.', marks: 1 },
      { text: 'Reverse curve: a small, nearly constant current of microamperes; a microammeter is used for it because the current is so small, a milliammeter forward because it is large.', marks: 1 },
    ],
  }),
  long(17, 'diode-circuits', 'medium', {
    prompt: 'A 12 V battery is joined in series with a 100 Ω resistor to a point J. From J two branches return to the battery’s negative terminal: one through an ideal diode D₁ with its p side toward J and a 200 Ω resistor, the other through an ideal diode D₂ with its n side toward J and a 300 Ω resistor. Find the current drawn from the battery and the current in each branch. (3 marks)',
    hints: ['Decide first which diode is forward biased.', 'A reverse-biased branch carries nothing.'],
    working: [{ title: 'Points', text: 'Decide the states; write the loop equation; give the currents with units.' }],
    explanation: 'An ideal conducting diode is a closed switch; a reverse-biased one, a break.',
    model: [
      { text: 'J is above the negative terminal: D₁ (p side toward J) is forward biased and conducts; D₂ (n side toward J) is reverse biased and carries no current.', marks: 1 },
      { text: 'Loop through D₁: 12 V = I(100 Ω + 200 Ω), the ideal diode taking no voltage.', marks: 1 },
      { text: 'I = 12/300 A = 0.040 A = 40 mA from the battery and through D₁’s branch; 0 mA through D₂’s branch.', marks: 1 },
    ],
  }),
  order(18, 'half-wave', 3, {
    prompt: 'Put the working of a half-wave rectifier in order, from the circuit to the output it gives.',
    items: [
      { id: 'circuit', text: 'The transformer’s secondary, a diode D and the load R_L are joined in series; the output is taken across R_L.' },
      { id: 'positive', text: 'In one half-cycle the end of the secondary joined to D’s p side is positive: D is forward biased and conducts, and current passes through R_L.' },
      { id: 'negative', text: 'In the next half-cycle that end is negative: D is reverse biased, no current passes and the output is zero.' },
      { id: 'output', text: 'So the load gets one pulse each cycle, always in the same direction: a pulsating direct voltage at the input frequency.' },
    ],
    answer: ['circuit', 'positive', 'negative', 'output'],
    hints: ['Circuit, then each half-cycle, then what the load gets.'],
    working: [{ title: 'Order', text: 'Circuit; the half-cycle that forward biases D; the half-cycle that reverse biases it; the output.' }],
    explanation: 'Only one half-cycle in each cycle is used, which is the half-wave rectifier’s drawback.',
    errors: [
      { value: 'output', mistake: 'Gave the output before the working', why: 'The output follows from what D does in each half-cycle.', misconceptionId: 'output-both-halves' },
      { value: 'negative', mistake: 'Let the blocking half come first without the circuit', why: 'Describe the circuit, then the half-cycles one after the other.', misconceptionId: 'output-both-halves' },
    ],
  }),
  order(19, 'full-wave', 3, {
    prompt: 'Put the working of a centre-tap full-wave rectifier, with diodes D₁ (joined to end A of the secondary) and D₂ (joined to end B), in order.',
    items: [
      { id: 'circuit', text: 'The p sides of D₁ and D₂ go to the ends A and B of a centre-tapped secondary; their n sides are joined, and R_L goes from that point to the centre tap.' },
      { id: 'first', text: 'Half-cycle 1: A is positive with respect to the centre tap. D₁ conducts and D₂ is reverse biased; current passes through R_L from the diodes’ side to the centre tap.' },
      { id: 'second', text: 'Half-cycle 2: B is positive with respect to the centre tap. D₂ conducts and D₁ is reverse biased; current passes through R_L in the same direction as before.' },
      { id: 'output', text: 'The load gets a pulse in every half-cycle, all the same way: a pulsating direct voltage at twice the input frequency.' },
    ],
    answer: ['circuit', 'first', 'second', 'output'],
    hints: ['Which end is positive decides which diode conducts.'],
    working: [{ title: 'Order', text: 'Circuit; D₁ when A is positive; D₂ when B is positive; the output.' }],
    explanation: 'The current through the load never reverses: that is what makes the output direct.',
    errors: [
      { value: 'second', mistake: 'Gave half-cycle 2 before half-cycle 1', why: 'The half-cycles are numbered: half-cycle 1, with A positive and D₁ conducting, comes first. In a written answer you may describe either half first, so long as each names the diode that conducts in it.', misconceptionId: 'wrong-diode' },
      { value: 'output', mistake: 'Gave the output before the working', why: 'The output follows from both half-cycles.', misconceptionId: 'load-current-reverses' },
    ],
  }),
  long(20, 'half-wave', 'easy', {
    prompt: 'Draw the circuit of a half-wave rectifier and show its input and output waveforms on the same time axis. (2 marks)',
    hints: ['Transformer, one diode, load.'],
    working: [{ title: 'Points', text: 'Circuit with labels; two waveforms lined up in time.' }],
    explanation: 'Line the output pulses up under the half-cycles that forward bias the diode.',
    model: [
      { text: 'Circuit: transformer secondary, diode and load resistor R_L in series, output across R_L.', marks: 1 },
      { text: 'Waveforms: input sine; output pulses only in alternate half-cycles, zero in the others, all on one side of the axis.', marks: 1 },
    ],
  }),
  long(21, 'full-wave', 'complex', {
    prompt: 'With a labelled circuit diagram, explain how a full-wave rectifier using a centre-tapped transformer works. Draw its input and output waveforms, and state the frequency of the output pulses when the input frequency is f. (5 marks)',
    hints: ['Name the diode that conducts in each half-cycle.', 'Both pulses go the same way through the load.'],
    working: [{ title: 'Points', text: 'Circuit; half-cycle 1; half-cycle 2; waveforms; frequency.' }],
    explanation: 'Marks go to the diagram, the working of each half-cycle and the waveforms.',
    model: [
      { text: 'Diagram: centre-tapped secondary with ends A and B, D₁ from A and D₂ from B, n sides joined, R_L from that point to the centre tap.', marks: 1 },
      { text: 'When A is positive with respect to the centre tap, D₁ is forward biased and conducts, D₂ is reverse biased; current passes through R_L.', marks: 1 },
      { text: 'When B is positive, D₂ conducts and D₁ is reverse biased; the current through R_L is in the same direction as before.', marks: 1 },
      { text: 'Waveforms: input sine; output a train of half-sine pulses, one in every half-cycle, all of one sign.', marks: 1 },
      { text: 'Two pulses a cycle, so the output pulses come at 2f.', marks: 1 },
    ],
  }),
  long(22, 'full-wave', 'medium', {
    prompt:
      'Case study. A student builds a power supply on the bench. A signal generator set to 100 Hz drives the primary of a transformer whose secondary has a centre tap. Diode D₁ is joined to end A of the secondary and diode D₂ to end B; their n sides are joined, and a load resistor goes from that point to the centre tap. Looking at the output on an oscilloscope, the student sees a train of pulses all on one side of the zero line, and then adds a capacitor to make the output steadier. Answer the four parts, 1 mark each.\n(i) In the half-cycle when end A is positive with respect to the centre tap: (a) D₁ alone conducts (b) D₂ alone conducts (c) both conduct (d) neither conducts.\n(ii) The output pulses come at: (a) 50 Hz (b) 100 Hz (c) 200 Hz (d) 400 Hz.\n(iii) The voltage that drives each output pulse is: (a) the whole secondary’s voltage (b) half the secondary’s voltage (c) twice the secondary’s voltage (d) the primary’s voltage.\n(iv) How should the capacitor be connected, and how does a larger capacitor change the output? (4 marks)',
    hints: ['Which diode has its p side at the higher potential when A is positive?', 'Count the pulses in one cycle.'],
    working: [{ title: 'Points', text: 'One mark for each part.' }],
    explanation: 'Parts (i) to (iii) are MCQs; part (iv) needs a short written answer.',
    model: [
      { text: '(i) (a): D₁ alone conducts; D₂ is reverse biased.', marks: 1 },
      { text: '(ii) (c): two pulses a cycle, so 200 Hz.', marks: 1 },
      { text: '(iii) (b): each diode works from half the secondary, between one end and the centre tap.', marks: 1 },
      { text: '(iv) Across (in parallel with) the load; a larger capacitor discharges more slowly between pulses, so the ripple is smaller and the output stays nearer the peak.', marks: 1 },
    ],
  }),
  long(23, 'filter', 'easy', {
    prompt: 'The output of a rectifier is smoothed by a capacitor. How is the capacitor connected, and how does it reduce the ripple? (2 marks)',
    hints: ['Charging near the peak, discharging between pulses.'],
    working: [{ title: 'Points', text: 'Connection; how it smooths.' }],
    explanation: 'Qualitative: no formula for the ripple is needed.',
    model: [
      { text: 'The capacitor is connected across (in parallel with) the load resistor.', marks: 1 },
      { text: 'It charges to the peak while a diode conducts and discharges slowly through the load between pulses, so the output stays near the peak; a large C·R_L gives a small ripple.', marks: 1 },
    ],
  }),
  ar(24, 'filter', {
    assertion: 'The output of a full-wave rectifier is easier to smooth with a capacitor than that of a half-wave rectifier.',
    reason: 'A full-wave rectifier uses two diodes.',
    answer: 'B',
    hints: ['Why is it easier to smooth? Is it the number of diodes?'],
    working: [{ title: 'Judge each', text: 'Both true, but the reason it is easier to smooth is that its pulses come twice as often, giving the capacitor less time to discharge. R does not explain A.' }],
    explanation: 'Read R against A: a true reason must also be the cause.',
    errors: [
      { value: 'A', mistake: 'Took a true statement as the explanation', why: 'Two diodes matter only because they give twice as many pulses.', misconceptionId: 'small-capacitor-better', key: true },
      { value: 'D', mistake: 'Doubted the assertion', why: 'Pulses twice as often leave less time for the capacitor to discharge.', misconceptionId: 'small-capacitor-better' },
    ],
  }),
  mcq(25, 'half-wave', 'practice', {
    prompt: 'In a half-wave rectifier, the peak voltage of the transformer’s secondary is Vm. What must be true of the diode’s reverse breakdown voltage?',
    options: [
      { id: 'a', text: 'It must be more than Vm, the peak reverse voltage across the diode when it blocks' },
      { id: 'b', text: 'It must be more than Vm/√2, the rms secondary voltage' },
      { id: 'c', text: 'It must be less than Vm, so that the diode can conduct' },
      { id: 'd', text: 'It does not matter, because a blocking diode has no voltage across it' },
    ],
    answer: 'a',
    hints: ['When the diode blocks, what voltage does it face?'],
    working: [{ title: 'Reason', text: 'With no current in the blocking half-cycle, the whole secondary voltage is across the diode, up to Vm.' }],
    explanation: 'A diode used beyond its rating breaks down and is destroyed.',
    errors: [
      { value: 'b', mistake: 'Used the rms value', why: 'The diode must stand the peak, not the rms value.', misconceptionId: 'rms-as-peak', key: true },
      { value: 'c', mistake: 'Confused breakdown with conduction', why: 'Breakdown in reverse is what must be avoided.', misconceptionId: 'output-both-halves' },
      { value: 'd', mistake: 'Thought no current means no voltage', why: 'With no current the load has no voltage, so the diode takes it all.', misconceptionId: 'blocking-no-voltage' },
    ],
  }),
  long(26, 'energy-bands', 'medium', {
    prompt: 'Using energy band diagrams, distinguish between a conductor, a semiconductor and an insulator. (3 marks)',
    hints: ['Valence band, conduction band, gap or overlap.', 'No numbers are needed beyond the sizes of the gaps.'],
    working: [{ title: 'Points', text: 'Three labelled sketches, each with its key feature.' }],
    explanation: 'Qualitative: label the bands and the gap; the sizes are enough.',
    model: [
      { text: 'Conductor: the conduction band is partly filled or overlaps the valence band, so there is no gap and electrons are free to move.', marks: 1 },
      { text: 'Semiconductor: full valence band and empty conduction band at 0 K, with a small gap (below 3 eV, about 1.1 eV for Si); at room temperature a few electrons cross it.', marks: 1 },
      { text: 'Insulator: full valence band and empty conduction band with a large gap (above 3 eV), which thermal energy cannot bridge.', marks: 1 },
    ],
  }),
  mcq(
    27,
    'rectifier-values',
    'entrance',
    {
      prompt: 'Two rectifiers with ideal diodes give output pulses of the same peak Vm across equal loads: one half-wave, one full-wave. What is the ratio of the full-wave output’s average (dc) value to the half-wave output’s?',
      options: [
        { id: 'a', text: '2' },
        { id: 'b', text: '1' },
        { id: 'c', text: '√2' },
        { id: 'd', text: '4' },
      ],
      answer: 'a',
      hints: ['Half-wave: Vm/π. Full-wave: 2Vm/π.'],
      working: [{ title: 'Ratio', text: '(2Vm/π)/(Vm/π) = 2: the full-wave output has a pulse in every half-cycle.' }],
      explanation: 'The half-wave output is zero for half of each cycle, which halves its mean.',
      errors: [
        { value: 'c', mistake: 'Used the ratio of rms values', why: 'The rms values are in the ratio √2; the averages are in the ratio 2.', misconceptionId: 'average-rms', key: true },
        { value: 'b', mistake: 'Took the same peak to mean the same average', why: 'The half-wave output is zero half the time.', misconceptionId: 'average-half-full' },
        { value: 'd', mistake: 'Squared the ratio', why: 'Averages scale with the number of pulses, not its square.', misconceptionId: 'average-half-full' },
      ],
    },
    JEE,
  ),
  ar(
    28,
    'rectifier-values',
    {
      assertion: 'In a centre-tap full-wave rectifier, each diode must withstand a reverse voltage of twice the peak output voltage.',
      reason: 'When one diode conducts, the other has the output on one side and the far end of the secondary on the other, which together span the whole secondary.',
      answer: 'A',
      hints: ['Write the potentials at the peak: output +Vm, far end −Vm.'],
      working: [{ title: 'Judge each', text: 'Both true: the blocking diode sees Vm − (−Vm) = 2Vm. R explains A.' }],
      explanation: 'The half-wave diode needs only Vm.',
      errors: [{ value: 'B', mistake: 'Missed the link', why: 'The two potentials either side of the blocking diode give exactly 2Vm.', misconceptionId: 'piv-half', key: true }],
    },
    JEE,
  ),
  mcq(29, 'full-wave', 'practice', {
    prompt: 'Why does the two-diode full-wave rectifier need a transformer with a centre-tapped secondary?',
    options: [
      { id: 'a', text: 'The centre tap is the common return for both halves, so each diode can feed the load from its own half of the secondary' },
      { id: 'b', text: 'The centre tap doubles the output voltage' },
      { id: 'c', text: 'The centre tap lets both diodes conduct at the same time' },
      { id: 'd', text: 'The centre tap reverses the current in the load every half-cycle' },
    ],
    answer: 'a',
    hints: ['Where does the load’s other end go?'],
    working: [{ title: 'Reason', text: 'The load returns to the centre tap, so A to the tap drives D₁’s pulses and B to the tap drives D₂’s.' }],
    explanation: 'The cost is that each pulse is driven by only half the secondary.',
    errors: [
      { value: 'b', mistake: 'Thought the tap raises the voltage', why: 'Each pulse is driven by half the secondary, not double.', misconceptionId: 'whole-secondary', key: true },
      { value: 'c', mistake: 'Let both diodes conduct together', why: 'They take turns, one in each half-cycle.', misconceptionId: 'both-diodes-conduct' },
      { value: 'd', mistake: 'Reversed the load current', why: 'The load current is the same way in both halves.', misconceptionId: 'load-current-reverses' },
    ],
  }),
  long(30, 'classification', 'easy', {
    prompt: 'Give two ways in which a semiconductor differs from a metal, and name two compound semiconductors. (2 marks)',
    hints: ['Resistivity, and the effect of warming.'],
    working: [{ title: 'Points', text: 'Two differences, two examples.' }],
    explanation: 'Half a mark for each point.',
    model: [
      { text: 'Resistivity: a semiconductor’s (10⁻⁵ to 10⁶ Ω m) is far higher than a metal’s (10⁻² to 10⁻⁸ Ω m).', marks: 0.5 },
      { text: 'On warming, a semiconductor’s resistance falls (more carriers are freed), while a metal’s rises.', marks: 0.5 },
      { text: 'One compound semiconductor, such as gallium arsenide (GaAs).', marks: 0.5 },
      { text: 'A second, such as cadmium sulphide (CdS), cadmium selenide (CdSe) or indium phosphide (InP).', marks: 0.5 },
    ],
  }),
  ar(31, 'half-wave', {
    assertion: 'The output pulses of a half-wave rectifier come at the same frequency as the input.',
    reason: 'The diode of a half-wave rectifier conducts in both half-cycles.',
    answer: 'C',
    hints: ['When is the diode reverse biased?'],
    working: [{ title: 'Judge each', text: 'A is true: one pulse a cycle. R is false: the diode conducts only in the half-cycle that forward biases it.' }],
    explanation: 'One conducting half-cycle a cycle gives pulses at the input frequency.',
    errors: [
      { value: 'A', mistake: 'Accepted a false reason', why: 'In the other half-cycle the diode is reverse biased and blocks.', misconceptionId: 'output-both-halves', key: true },
      { value: 'D', mistake: 'Doubted the assertion', why: 'One pulse a cycle is the input frequency.', misconceptionId: 'half-wave-doubles' },
    ],
  }),
  mcq(32, 'diode-circuits', 'practice', {
    prompt: 'A torch bulb, an ideal diode and a 3 V cell are joined in series. The bulb glows. The diode is then turned round. What happens?',
    options: [
      { id: 'a', text: 'The bulb goes out: the diode is now reverse biased and the whole 3 V is across it' },
      { id: 'b', text: 'The bulb glows as before: a diode is a wire in either direction' },
      { id: 'c', text: 'The bulb glows more brightly: reverse bias lowers the barrier' },
      { id: 'd', text: 'The bulb goes out, and the diode has no voltage across it' },
    ],
    answer: 'a',
    hints: ['Turning the diode round turns forward bias into reverse bias.'],
    working: [{ title: 'Reason', text: 'Reverse biased, the diode blocks: no current, so no voltage across the bulb; the cell’s 3 V is across the diode.' }],
    explanation: 'This is the quickest test of which way round a diode is.',
    errors: [
      { value: 'd', mistake: 'Thought a blocking diode has no voltage across it', why: 'With no current the bulb has no voltage, so the diode takes the whole emf.', misconceptionId: 'reverse-voltage-zero', key: true },
      { value: 'b', mistake: 'Ignored the diode', why: 'A diode conducts only one way.', misconceptionId: 'reverse-conducts' },
      { value: 'c', mistake: 'Had reverse bias lower the barrier', why: 'Reverse bias raises it, and the diode blocks.', misconceptionId: 'reverse-conducts' },
    ],
  }),
  integer(33, 'diode-circuits', 'medium', {
    prompt: 'A 6.0 V cell drives current through a 100 Ω resistor to a point P. From P, two silicon diodes D₁ and D₂ are joined side by side back to the cell’s negative terminal: D₁ with its p side towards P, and D₂ with its n side towards P. Find the current drawn from the cell, in mA.',
    answer: 53,
    unit: 'mA',
    conventions: ['Each silicon diode has a forward voltage of 0.7 V when it conducts, and carries no current when it is reverse biased.', 'Give a whole number of milliamperes.'],
    hints: ['P is above the negative terminal: which diode is forward biased?', 'Only one branch conducts, with one forward voltage across it.'],
    working: [
      { title: 'Which diode', text: 'D₁ (p side towards the higher point P) is forward biased and conducts; D₂ is reverse biased and carries nothing.' },
      { title: 'Loop', text: '$6.0\\ \\text{V} = I(100\\ \\Omega) + 0.7\\ \\text{V}$, so $I = \\dfrac{5.3\\ \\text{V}}{100\\ \\Omega} = 0.053\\ \\text{A} = 53\\ \\text{mA}$.' },
    ],
    explanation: 'Two diodes facing opposite ways side by side always let one of them through; only that one’s forward voltage counts.',
    errors: [
      { value: 60, mistake: 'Left out the forward voltage of D₁', why: 'A conducting silicon diode takes 0.7 V, leaving 5.3 V for the resistor.', misconceptionId: 'forgot-knee' },
      { value: 46, mistake: 'Took a forward voltage for each diode', why: 'The diodes are side by side, not in series, and only D₁ conducts: one 0.7 V, not 1.4 V.', misconceptionId: 'one-drop-series' },
      { value: 0, mistake: 'Thought the opposed diodes block all current', why: 'One of the pair is always forward biased; here D₁ conducts.', misconceptionId: 'parallel-blocks' },
      { value: 67, mistake: 'Added the forward voltage to the emf', why: 'The diode uses up 0.7 V of the cell’s 6.0 V, so subtract it.', misconceptionId: 'knee-added' },
    ],
  }),
  statements(34, 'diode-iv', 'medium', {
    statements: [
      'When the current in a silicon diode rises from 10 mA to 30 mA as its voltage rises from 0.70 V to 0.74 V, its dynamic resistance over that range is 2 Ω.',
      'For the same diode at 0.74 V, the ratio V/I equals its dynamic resistance.',
    ],
    answer: 'C',
    conventions: [],
    hints: ['Dynamic resistance is ΔV/ΔI, with the current in amperes.', 'Work out V/I at 0.74 V and compare.'],
    working: [
      { title: 'Statement I', text: '$r_d = \\dfrac{\\Delta V}{\\Delta I} = \\dfrac{0.04\\ \\text{V}}{0.020\\ \\text{A}} = 2\\ \\Omega$: true.' },
      { title: 'Statement II', text: '$\\dfrac{V}{I} = \\dfrac{0.74\\ \\text{V}}{0.030\\ \\text{A}} \\approx 25\\ \\Omega$, far from 2 Ω: false. The diode is not ohmic, so the two ratios differ.' },
    ],
    explanation: 'Beyond the knee a small rise in voltage gives a large rise in current, so the dynamic resistance is small while V/I stays large.',
    errors: [
      { value: 'A', mistake: 'Treated the diode as ohmic', why: 'For a resistor V/I and ΔV/ΔI agree; for a diode beyond the knee they do not (about 25 Ω against 2 Ω).', misconceptionId: 'diode-ohmic' },
      { value: 'B', mistake: 'Left the currents in milliamperes', why: '0.04 V ÷ 20 mA must be worked as 0.04 V ÷ 0.020 A = 2 Ω, so statement I is true.', misconceptionId: 'iv-ma-slip' },
      { value: 'D', mistake: 'Found the dynamic resistance from V/I at one point', why: 'Dynamic resistance is ΔV/ΔI between two points: 2 Ω. V/I at 0.74 V is about 25 Ω, a different quantity.', misconceptionId: 'static-resistance' },
    ],
  }),
  match(35, 'energy-bands', 'medium', {
    prompt: 'Match each solid or atom in List I with the description of its energy levels in List II.',
    listI: [
      { id: 'A', text: 'Copper' },
      { id: 'B', text: 'Diamond' },
      { id: 'C', text: 'Silicon, in a crystal' },
      { id: 'D', text: 'A single, isolated silicon atom' },
    ],
    listII: [
      { id: '1', text: 'At 0 K a full valence band and an empty conduction band, with a gap of about 1.1 eV' },
      { id: '2', text: 'Separate, sharp energy levels, with no bands' },
      { id: '3', text: 'A partly filled conduction band, or bands that overlap' },
      { id: '4', text: 'At 0 K a full valence band and an empty conduction band, with a gap of about 5.4 eV' },
    ],
    options: [
      { id: 'a', pairs: { A: '3', B: '4', C: '1', D: '2' } },
      { id: 'b', pairs: { A: '1', B: '4', C: '3', D: '2' } },
      { id: 'c', pairs: { A: '3', B: '1', C: '4', D: '2' } },
      { id: 'd', pairs: { A: '3', B: '4', C: '2', D: '1' } },
    ],
    answer: 'a',
    conventions: [],
    hints: ['Bands form only when many atoms sit close together.', 'No gap: metal. Small gap: semiconductor. Wide gap (above 3 eV): insulator.'],
    working: [
      { title: 'Solids', text: 'Copper is a metal: bands overlap or the conduction band is partly filled (A–3). Diamond is an insulator, gap about 5.4 eV (B–4). Silicon is a semiconductor, gap about 1.1 eV (C–1).' },
      { title: 'One atom', text: 'A lone atom has separate levels; they spread into bands only in a crystal (D–2).' },
    ],
    explanation: 'A–3, B–4, C–1, D–2.',
    errors: [
      { value: 'b', mistake: 'Gave copper a small gap and silicon overlapping bands', why: 'A metal has no gap; the small gap is silicon’s.', misconceptionId: 'gap-in-metal' },
      { value: 'c', mistake: 'Swapped the gaps of diamond and silicon', why: 'A gap above 3 eV makes an insulator, which diamond is; silicon’s gap is about 1.1 eV.', misconceptionId: 'gap-size-classification' },
      { value: 'd', mistake: 'Gave the lone atom bands and the crystal sharp levels', why: 'Bands form from the levels of many atoms close together; a single atom keeps sharp levels.', misconceptionId: 'band-from-one-atom' },
    ],
  }),
  multi(36, 'rectifier-values', 'complex', {
    prompt: 'A centre-tap full-wave rectifier with ideal diodes is fed at 50 Hz. Each half of the secondary has a peak voltage of 10 V, and the load is a resistor. Which statements are correct? Take π ≈ 3.14.',
    options: [
      { id: 'a', text: 'The output pulses come at 100 Hz.' },
      { id: 'b', text: 'The average (dc) output voltage is about 6.4 V.' },
      { id: 'c', text: 'Each diode must withstand a largest reverse voltage of 10 V.' },
      { id: 'd', text: 'A half-wave rectifier whose output pulses have the same 10 V peak gives an average output of about 3.2 V.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: ['Ideal diodes: no forward voltage, no reverse current.'],
    hints: ['Full-wave average 2V_m/π; half-wave average V_m/π.', 'When one diode conducts, the other faces the whole secondary.'],
    working: [
      { title: 'Pulses', text: 'Two pulses a cycle: 2 × 50 = 100 Hz, so (a) is correct.' },
      { title: 'Averages', text: 'Full-wave: 2V_m/π = 20/3.14 ≈ 6.4 V, so (b) is correct. Half-wave: V_m/π = 10/3.14 ≈ 3.2 V, so (d) is correct.' },
      { title: 'Reverse voltage', text: 'At the peak the output is +10 V and the far end of the secondary −10 V, so the blocking diode faces 20 V, not 10 V: (c) is wrong.' },
    ],
    explanation: 'The centre-tap circuit doubles the average output for the same pulse peak, but each diode must stand twice that peak in reverse.',
    errors: [
      { value: 'c', mistake: 'Gave the blocking diode only half the secondary', why: 'It has the output (+V_m) on one side and the far end (−V_m) on the other: 2V_m = 20 V.', misconceptionId: 'piv-half' },
      { value: 'b', mistake: 'Took the dc value as the rms value', why: 'V_m/√2 ≈ 7.1 V is the rms value; the average of the full-wave output is 2V_m/π ≈ 6.4 V.', misconceptionId: 'average-rms' },
      { value: 'd', mistake: 'Took the average of a half-sine pulse as half its peak', why: 'The mean of a half-sine is 2V_m/π, so the half-wave output (zero half the time) averages V_m/π ≈ 3.2 V.', misconceptionId: 'average-is-peak-half' },
    ],
  }),
  mcq(37, 'half-wave', 'board', {
    case: BENCH_SUPPLY,
    prompt: 'How many output pulses does the load receive each second?',
    options: [
      { id: 'a', text: '50' },
      { id: 'b', text: '100' },
      { id: 'c', text: '25' },
      { id: 'd', text: 'Pulses in both directions, 100 a second' },
    ],
    answer: 'a',
    hints: ['In how many half-cycles of each cycle is the diode forward biased?'],
    working: [{ title: 'Pulses', text: 'The diode conducts in one half-cycle of each cycle and blocks in the other: one pulse a cycle, 50 pulses a second.' }],
    explanation: 'A half-wave rectifier’s output pulses come at the input frequency.',
    errors: [
      { value: 'b', mistake: 'Counted a pulse in every half-cycle', why: 'That is the full-wave output; a single diode blocks one half-cycle of each cycle.', misconceptionId: 'half-wave-doubles', key: true },
      { value: 'c', mistake: 'Halved the frequency', why: 'One pulse comes in every cycle, so there are as many pulses as cycles: 50.', misconceptionId: 'half-wave-halves' },
      { value: 'd', mistake: 'Let the diode pass both half-cycles', why: 'In the other half-cycle the diode is reverse biased and no current passes.', misconceptionId: 'output-both-halves' },
    ],
  }, BOARD),
  mcq(38, 'half-wave', 'board', {
    case: BENCH_SUPPLY,
    prompt: 'What is the peak current through the load?',
    options: [
      { id: 'a', text: '11.3 mA' },
      { id: 'b', text: '12 mA' },
      { id: 'c', text: '8.0 mA' },
      { id: 'd', text: '0.0113 mA' },
    ],
    answer: 'a',
    hints: ['At the peak, the conducting diode takes 0.7 V of the 12 V.'],
    working: [
      { title: 'Peak voltage', text: 'Across the load: 12 V − 0.7 V = 11.3 V.' },
      { title: 'Peak current', text: '$I = \\dfrac{11.3\\ \\text{V}}{1.0\\times10^{3}\\ \\Omega} = 0.0113\\ \\text{A} = 11.3\\ \\text{mA}$' },
    ],
    explanation: 'Subtract the diode’s forward voltage before using Ohm’s law on the load.',
    errors: [
      { value: 'b', mistake: 'Left out the diode’s forward voltage', why: 'The conducting silicon diode takes 0.7 V, so the load’s peak is 11.3 V.', misconceptionId: 'peak-ignores-drop', key: true },
      { value: 'c', mistake: 'Gave the rms value', why: '11.3/√2 ≈ 8.0 is an rms figure; the question asks for the peak.', misconceptionId: 'hw-rms-as-peak' },
      { value: 'd', mistake: 'Gave the current in amperes but labelled it mA', why: '0.0113 A is 11.3 mA.', misconceptionId: 'hw-ma-slip' },
    ],
  }, BOARD),
  mcq(39, 'filter', 'board', {
    case: BENCH_SUPPLY,
    prompt: 'How should Aarav join the capacitor, and what size of capacitor gives the steadiest output?',
    options: [
      { id: 'a', text: 'Across the load, with as large a capacitance as is practical' },
      { id: 'b', text: 'In series with the load, with as large a capacitance as is practical' },
      { id: 'c', text: 'Across the load, with as small a capacitance as is practical' },
      { id: 'd', text: 'Across the load; a large one raises the output to twice the 11.3 V peak' },
    ],
    answer: 'a',
    hints: ['The capacitor must charge up while the diode conducts and feed the load in between.'],
    working: [{ title: 'Smoothing', text: 'Across the load, the capacitor charges to the peak while the diode conducts and discharges slowly through the load between pulses. A larger C·R_L means a slower discharge and a smaller ripple; the output still cannot rise above the peak.' }],
    explanation: 'Joined across the load, a large capacitor keeps the output close to the 11.3 V peak.',
    errors: [
      { value: 'b', mistake: 'Put the capacitor in series with the load', why: 'In series it would block the steady current the load needs; it must be across the load.', misconceptionId: 'capacitor-series', key: true },
      { value: 'c', mistake: 'Chose a small capacitor', why: 'A small capacitor discharges quickly between pulses, so the ripple is larger.', misconceptionId: 'small-capacitor-better' },
      { value: 'd', mistake: 'Let the filter raise the output above the peak', why: 'The capacitor only holds the output near the peak it charged to; it cannot double it.', misconceptionId: 'filter-above-peak' },
    ],
  }, BOARD),
];
