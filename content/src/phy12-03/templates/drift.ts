import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import type { Template } from '@centum/generators';
import { CBSE, CBSE_ADV, CHAPTER, agrees, mcq, n, numeric, readNumbers, show } from './kit';

/** Drift velocity, mobility and relaxation time (concept `drift`). Constants come from @centum/facts and are printed. */

const e = fact('e').value;
const me = fact('me').value;
const nCu = fact('n_cu').value;

export const driftSpeed: Template<NumericQuestion> = {
  id: `${CHAPTER}.drift-speed`,
  chapterId: CHAPTER,
  conceptId: 'drift',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const I = rng.pick([1.36, 2.04, 2.72, 4.08]);
    const Amm = rng.pick([1, 2, 4]);
    const A = Amm * 1e-6;
    const v = I / (nCu * e * A);
    return numeric({
      prompt: `A copper wire of cross-section ${Amm}.0 mm² carries a steady current of ${I} A. Taking $n = 8.5\\times10^{28}$ m⁻³ free electrons and $e = 1.6\\times10^{-19}$ C, find the drift speed of the electrons.`,
      hints: ['Use I = neAv_d and solve for v_d.', 'Convert the area: 1 mm² = 10⁻⁶ m².'],
      working: [
        { title: 'Formula', text: '$v_d = \\dfrac{I}{neA}$' },
        { title: 'Substitute', text: `$v_d = \\dfrac{${I}}{8.5\\times10^{28}\\times1.6\\times10^{-19}\\times${Amm}\\times10^{-6}}$` },
        { title: 'Answer', text: `$v_d = ${show(v, 2).tex}\\,\\text{m s}^{-1}$` },
      ],
      explanation: 'There are so many free electrons that a tiny drift carries the whole current: a fraction of a millimetre a second.',
      exact: v,
      sig: 2,
      unit: 'm/s',
      unitChoices: ['m/s', 'mm/s', 'A/m²'],
      errors: [
        { value: I / (nCu * A), mistake: 'Left e out', why: 'Each electron carries charge e: I = neAv_d.', misconceptionId: 'drift-forgets-e' },
        { value: I / (nCu * e * Amm), mistake: 'Left the area in mm²', why: 'n is per m³, so the area must be in m².', misconceptionId: 'drift-area-units' },
      ],
    });
  },
  verify: (q) => {
    const [Amm, I, nn, ee] = readNumbers(q.prompt);
    return agrees(q, I! / (nn! * ee! * Amm! * 1e-6));
  },
};

export const mobility: Template<NumericQuestion> = {
  id: `${CHAPTER}.mobility`,
  chapterId: CHAPTER,
  conceptId: 'drift',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const vMant = rng.pick([1.2, 1.5, 2.0, 2.4, 3.0, 3.6]);
    const V = rng.pick([0.6, 1.2, 1.8, 2.4]);
    const L = rng.pick([10, 20, 30, 40]);
    const v = vMant * 1e-4;
    const E = V / L;
    const mu = v / E;
    // Metals' electron mobilities are a few times 10⁻³ m² V⁻¹ s⁻¹ (copper about 4 × 10⁻³): reject unbelievable ones.
    if (mu > 1e-2) return null;
    return numeric({
      prompt: `A potential difference of ${V} V is kept across a wire ${L} m long. The free electrons drift at $${vMant.toFixed(1)}\\times10^{-4}$ m s⁻¹. Find their mobility.`,
      hints: ['First find the field in the wire, E = V/L.', 'Mobility is drift speed per unit field.'],
      working: [
        { title: 'Field', text: `$E = \\dfrac{V}{L} = \\dfrac{${V}}{${L}} = ${show(E, 3).tex}\\,\\text{V m}^{-1}$` },
        { title: 'Formula', text: '$\\mu = \\dfrac{v_d}{E}$' },
        { title: 'Answer', text: `$\\mu = ${show(mu, 2).tex}\\,\\text{m}^2\\,\\text{V}^{-1}\\,\\text{s}^{-1}$` },
      ],
      explanation: 'Mobility measures how far a carrier drifts each second for each volt per metre of field.',
      exact: mu,
      sig: 2,
      unit: 'm²/(V s)',
      unitChoices: ['m²/(V s)', 'm/s', 'V/m'],
      errors: [
        { value: E / v, mistake: 'Divided the field by the drift speed', why: 'Mobility is v_d/E: drift per unit field.', misconceptionId: 'mobility-ratio-inverted' },
        { value: v / V, mistake: 'Used the voltage as the field', why: 'The field is the voltage per metre of wire: E = V/L.', misconceptionId: 'field-is-voltage' },
        { value: v * E, mistake: 'Multiplied drift speed by field', why: 'Mobility is v_d divided by E.', misconceptionId: 'mobility-product' },
      ],
    });
  },
  verify: (q) => {
    const [V, L, v] = readNumbers(q.prompt);
    return agrees(q, v! / (V! / L!));
  },
};

export const relaxationTime: Template<NumericQuestion> = {
  id: `${CHAPTER}.relaxation-time`,
  chapterId: CHAPTER,
  conceptId: 'drift',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const nMant = rng.pick([5.0, 6.0, 8.0, 8.5]);
    const rhoMant = rng.pick([1.5, 1.7, 2.0, 2.5]);
    const nn = nMant * 1e28;
    const rho = rhoMant * 1e-8;
    const tau = me / (nn * e * e * rho);
    return numeric({
      prompt: `A metal has $${nMant.toFixed(1)}\\times10^{28}$ free electrons per m³ and resistivity $${rhoMant.toFixed(1)}\\times10^{-8}$ Ω m. Find the average relaxation time of its electrons. Take $m = 9.1\\times10^{-31}$ kg and $e = 1.6\\times10^{-19}$ C.`,
      hints: ['Start from ρ = m/(ne²τ).', 'Rearrange: τ = m/(ne²ρ). Square e.'],
      working: [
        { title: 'Formula', text: '$\\tau = \\dfrac{m}{ne^2\\rho}$' },
        { title: 'Substitute', text: `$\\tau = \\dfrac{9.1\\times10^{-31}}{${nMant.toFixed(1)}\\times10^{28}\\times(1.6\\times10^{-19})^2\\times${rhoMant.toFixed(1)}\\times10^{-8}}$` },
        { title: 'Answer', text: `$\\tau = ${show(tau, 2).tex}\\,\\text{s}$` },
      ],
      explanation: 'A smaller resistivity means the electrons travel longer between collisions.',
      exact: tau,
      sig: 2,
      unit: 's',
      errors: [
        { value: me / (nn * e * rho), mistake: 'Used e instead of e²', why: 'The charge enters twice: once in the force, once in the current.', misconceptionId: 'rho-e-not-squared' },
        { value: (nn * e * e * rho) / me, mistake: 'Turned the formula upside down', why: 'τ = m/(ne²ρ): the mass is on top.', misconceptionId: 'tau-formula-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [nn, rho, m, ee] = readNumbers(q.prompt);
    return agrees(q, m! / (nn! * ee! * ee! * rho!));
  },
};

type DriftCase = { change: string; correct: string; key: [string, string, string]; others: [string, string, string][] };
const CASES: DriftCase[] = [
  {
    change: 'the potential difference across it is doubled, everything else the same',
    correct: 'It doubles',
    key: ['It stays the same', 'Thought drift speed depends only on the wire', 'v_d = eEτ/m and E = V/L doubles with V.'],
    others: [['It halves', 'Turned the dependence round', 'A larger field drives a faster drift, not a slower one.'], ['It becomes four times', 'Squared the change', 'v_d is proportional to E, not E².']],
  },
  {
    change: 'it is replaced by a wire of the same material and area but twice as long, across the same potential difference',
    correct: 'It halves',
    key: ['It stays the same', 'Thought drift speed depends only on the current', 'The field E = V/L halves when L doubles, and v_d is proportional to E.'],
    others: [['It doubles', 'Thought a longer wire speeds the electrons', 'The same voltage spread over twice the length is half the field.'], ['It becomes four times', 'Squared the change', 'v_d is proportional to E = V/L, so it halves.']],
  },
  {
    change: 'it is replaced by a wire of the same material and length but twice the cross-section, across the same potential difference',
    correct: 'It stays the same',
    key: ['It halves', 'Used I = neAv_d with the current held fixed', 'The current doubles here; the field V/L, and so v_d = eEτ/m, does not change.'],
    others: [['It doubles', 'Thought more area speeds the electrons', 'Area changes the current, not the field.'], ['It becomes four times', 'Squared the change', 'Neither V nor L changes, so E and v_d stay the same.']],
  },
  {
    change: 'the same current is sent through a section where the wire is half as thick in area',
    correct: 'It doubles',
    key: ['It stays the same', 'Ignored the area', 'With I fixed, v_d = I/(neA): half the area, twice the drift.'],
    others: [['It halves', 'Turned the dependence round', 'v_d is inversely proportional to A at a fixed current.'], ['It becomes four times', 'Squared the change', 'Area enters once, not squared.']],
  },
];

export const driftChange: Template<McqQuestion> = {
  id: `${CHAPTER}.drift-change`,
  chapterId: CHAPTER,
  conceptId: 'drift',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const c = rng.pick(CASES);
    const keyId = c.change.includes('cross-section') ? 'drift-ignores-area' : c.change.includes('half as thick') ? 'drift-ignores-area' : 'drift-depends-on-current-only';
    return mcq(rng, {
      prompt: `A metal wire carries a steady current. What happens to the drift speed of its free electrons when ${c.change}?`,
      hints: ['Write v_d = eEτ/m, and E = V/L.', 'At a fixed current, also use I = neAv_d.'],
      working: [
        { title: 'Drift', text: '$v_d = \\dfrac{eE\\tau}{m}$ with $E = \\dfrac{V}{L}$; at fixed $I$, $v_d = \\dfrac{I}{neA}$' },
        { title: 'Answer', text: c.correct },
      ],
      explanation: c.key[2],
      correct: c.correct,
      errors: [
        { value: c.key[0], mistake: c.key[1], why: c.key[2], misconceptionId: keyId, key: true },
        ...c.others.map(([value, mistake, why]) => ({ value, mistake, why, misconceptionId: 'drift-depends-on-current-only' })),
      ],
    });
  },
  verify: (q) => {
    const c = CASES.find((x) => q.prompt.includes(x.change));
    return Boolean(c) && q.options.find((o) => o.id === q.answer)?.text === c!.correct;
  },
};

export const driftTemplates = [driftSpeed, mobility, relaxationTime, driftChange] as Template[];
void n;
