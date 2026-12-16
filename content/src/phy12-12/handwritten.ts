import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';
import { given } from './templates/kit';

/**
 * Hand-written questions for XII-12 (plan 2D Task 4): qualitative MCQs and assertion–reason items, the two board
 * derivations in order (the radius and the energy of the nth orbit), de Broglie’s explanation of the second postulate
 * (2026-27 sample paper), and long answers in the CBSE layout with marks per point. Line spectra stay qualitative for
 * CBSE; the one series-wavelength item is entrance form and carries no cbse12. Every prompt that calculates states
 * its values (GIVEN, built from @centum/facts and the reprint’s stated −13.6/n² eV). Original wording (ADR 0005).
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

export const handwritten: Question[] = [
  mcq(1, 'alpha-scattering', 'foundation', {
    prompt: 'In the alpha-particle scattering experiment, what happened to most of the alpha particles that struck the gold foil?',
    options: [
      { id: 'a', text: 'They passed straight through, or were turned through very small angles' },
      { id: 'b', text: 'They were turned back towards the source' },
      { id: 'c', text: 'They were absorbed by the foil' },
      { id: 'd', text: 'They were turned through about 90°' },
    ],
    answer: 'a',
    hints: ['What does it tell you about how much of the atom is empty?'],
    working: [{ title: 'Recall', text: 'Most went straight through; about 0.14% were turned by more than 1°, and about 1 in 8000 by more than 90°.' }],
    explanation: 'So most of the atom is empty space.',
    errors: [
      { value: 'b', mistake: 'Took the rare event for the usual one', why: 'Only about 1 in 8000 were turned by more than 90°.', misconceptionId: 'most-deflected', key: true },
      { value: 'd', mistake: 'Thought most were turned through large angles', why: 'Large deflections were rare.', misconceptionId: 'most-deflected' },
      { value: 'c', mistake: 'Thought the thin foil stopped them', why: 'The foil is about 2 × 10⁻⁷ m thick; the flashes behind it show the alpha particles got through.', misconceptionId: 'thick-foil' },
    ],
  }),
  ar(2, 'alpha-scattering', {
    assertion: 'Thomson’s model of the atom cannot explain why some alpha particles are scattered through more than 90°.',
    reason: 'In Thomson’s model the positive charge is spread through the whole atom, so the repulsion it exerts on an alpha particle is never very strong.',
    answer: 'A',
    hints: ['How strong is the field of charge spread through a whole atom?'],
    working: [{ title: 'Judge each', text: 'Both are true. Spread-out charge gives only a weak field, too weak to turn a fast alpha particle back: R explains A.' }],
    explanation: 'Only charge packed into a tiny nucleus gives a strong enough field close to it.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The weak repulsion is exactly why Thomson’s model fails.', misconceptionId: 'thomson-backscatter' }],
  }),
  mcq(3, 'alpha-trajectory', 'practice', {
    prompt: 'An alpha particle heads straight for a gold nucleus and stops at a distance d before turning back. If its kinetic energy is doubled, how far from the nucleus does it now stop?',
    options: [
      { id: 'a', text: 'd/2' },
      { id: 'b', text: '2d' },
      { id: 'c', text: 'd/4' },
      { id: 'd', text: 'd' },
    ],
    answer: 'a',
    hints: ['At the turning point, K = (1/4πε₀)(2Ze²)/d.'],
    working: [{ title: 'Proportion', text: 'd = (1/4πε₀)(2Ze²)/K, so d ∝ 1/K: doubling K halves d.' }],
    explanation: 'A faster alpha particle climbs farther up the potential hill before stopping.',
    errors: [
      { value: 'b', mistake: 'Took d to grow with K', why: 'More energy takes it closer, against the repulsion.', misconceptionId: 'closest-proportional-energy', key: true },
      { value: 'c', mistake: 'Used 1/K² because the force goes as 1/r²', why: 'The energy balance uses the potential energy, which goes as 1/d.', misconceptionId: 'closest-inverse-square' },
      { value: 'd', mistake: 'Took d as the fixed size of the nucleus', why: 'd depends on the energy; it is only an upper limit on the nuclear size.', misconceptionId: 'closest-is-radius' },
    ],
  }),
  ar(4, 'alpha-trajectory', {
    assertion: 'The distance of closest approach of an alpha particle gives only an upper limit on the size of a nucleus.',
    reason: 'An alpha particle aimed head-on turns back before it reaches the nucleus.',
    answer: 'A',
    hints: ['Does the alpha particle touch the nucleus?'],
    working: [{ title: 'Judge each', text: 'Both are true. The alpha particle stops while still outside the nucleus, so the nucleus must be smaller than d: R explains A.' }],
    explanation: 'Faster alpha particles give smaller values of d, and so tighter limits.',
    errors: [{ value: 'C', mistake: 'Took d to be the nuclear radius', why: 'The nucleus is smaller than d; the assertion is true.', misconceptionId: 'closest-is-radius' }],
  }),
  mcq(5, 'nuclear-model', 'foundation', {
    prompt: 'According to Rutherford’s nuclear model, roughly how does the size of an atom compare with the size of its nucleus?',
    options: [
      { id: 'a', text: 'The atom is about 10 000 to 100 000 times larger' },
      { id: 'b', text: 'They are about the same size' },
      { id: 'c', text: 'The atom is about 10 times larger' },
      { id: 'd', text: 'The nucleus is larger than the atom' },
    ],
    answer: 'a',
    hints: ['Nucleus about 10⁻¹⁵ to 10⁻¹⁴ m; atom about 10⁻¹⁰ m.'],
    working: [{ title: 'Ratio', text: '10⁻¹⁰/10⁻¹⁵ = 10⁵ and 10⁻¹⁰/10⁻¹⁴ = 10⁴.' }],
    explanation: 'So the atom is mostly empty space.',
    errors: [
      { value: 'b', mistake: 'Took the nucleus to fill the atom', why: 'That was close to Thomson’s picture, which scattering ruled out.', misconceptionId: 'nucleus-size-atom', key: true },
      { value: 'c', mistake: 'Underestimated the emptiness', why: 'The ratio is 10⁴ to 10⁵.', misconceptionId: 'atom-mostly-filled' },
      { value: 'd', mistake: 'Reversed the sizes', why: 'The nucleus sits inside the atom.', misconceptionId: 'nucleus-size-atom' },
    ],
  }),
  ar(6, 'line-spectra', {
    assertion: 'Cool hydrogen gas absorbs light at the same wavelengths at which hot hydrogen gas emits light.',
    reason: 'Both emission and absorption happen only between the same allowed energy levels of the atom.',
    answer: 'A',
    hints: ['What sets which photons the atom can take in or give out?'],
    working: [{ title: 'Judge each', text: 'Both are true. The gaps between the levels fix both the emitted and the absorbed photon energies: R explains A.' }],
    explanation: 'The dark lines in an absorption spectrum sit exactly where the bright emission lines are.',
    errors: [{ value: 'C', mistake: 'Thought absorption and emission differ', why: 'The same levels set both.', misconceptionId: 'absorption-different-lines' }],
  }),
  mcq(7, 'line-spectra', 'foundation', {
    prompt: 'Which group of hydrogen’s spectral lines includes lines in the visible region?',
    options: [
      { id: 'a', text: 'The Balmer series' },
      { id: 'b', text: 'The Lyman series' },
      { id: 'c', text: 'The Paschen series' },
      { id: 'd', text: 'None: all of hydrogen’s lines are ultraviolet' },
    ],
    answer: 'a',
    hints: ['One series lies in the ultraviolet, one in the infrared.'],
    working: [{ title: 'Recall', text: 'Lyman: ultraviolet. Balmer: partly visible. Paschen: infrared.' }],
    explanation: 'Its red line is the brightest visible line of hydrogen.',
    errors: [
      { value: 'b', mistake: 'Picked the ultraviolet series', why: 'Lyman lines are all ultraviolet.', misconceptionId: 'series-region-mixed', key: true },
      { value: 'c', mistake: 'Picked the infrared series', why: 'Paschen lines are infrared.', misconceptionId: 'series-region-mixed' },
      { value: 'd', mistake: 'Forgot the visible lines', why: 'A hydrogen lamp glows reddish-pink: some lines are visible.', misconceptionId: 'series-region-mixed' },
    ],
  }),
  ar(8, 'rutherford-failure', {
    assertion: 'According to classical electromagnetism, Rutherford’s atom should give a continuous spectrum.',
    reason: 'As the radiating electron spirals inwards, its frequency of revolution changes continuously.',
    answer: 'A',
    hints: ['Classically, the light has the frequency of revolution.'],
    working: [{ title: 'Judge each', text: 'Both are true. A steadily changing frequency of revolution would give out every frequency in turn: R explains A.' }],
    explanation: 'Real atoms give line spectra, so the classical picture fails.',
    errors: [{ value: 'C', mistake: 'Thought Rutherford’s model predicts lines', why: 'Classically it predicts a continuous spectrum, which is the problem.', misconceptionId: 'rutherford-explains-lines' }],
  }),
  ar(9, 'bohr-postulates', {
    assertion: 'An electron in a stationary orbit of a hydrogen atom does not radiate energy.',
    reason: 'The electron in a stationary orbit has no acceleration.',
    answer: 'C',
    hints: ['Is the electron in a circular orbit accelerating?'],
    working: [{ title: 'Judge each', text: 'A is true, by Bohr’s first postulate. R is false: moving in a circle, the electron has a centripetal acceleration.' }],
    explanation: 'Bohr simply postulated that these orbits do not radiate, against classical electromagnetism.',
    errors: [{ value: 'A', mistake: 'Accepted the reason', why: 'Circular motion is accelerated motion.', misconceptionId: 'stationary-at-rest' }],
  }),
  order(10, 'bohr-orbits', 3, {
    prompt: 'Put the steps that give the radius of the nth Bohr orbit of a hydrogen atom in order.',
    items: [
      { id: 'force', text: 'The Coulomb pull provides the centripetal force: mv²/r = e²/(4πε₀r²).' },
      { id: 'quantum', text: 'Bohr’s second postulate: mvr = nh/2π.' },
      { id: 'speed', text: 'Dividing the two gives vₙ = e²/(2ε₀nh).' },
      { id: 'radius', text: 'Putting vₙ back into mvr = nh/2π gives rₙ = ε₀n²h²/(πme²).' },
      { id: 'scale', text: 'So rₙ = n²r₁, with r₁ ≈ 5.3 × 10⁻¹¹ m.' },
    ],
    answer: ['force', 'quantum', 'speed', 'radius', 'scale'],
    hints: ['Two equations first, then eliminate v.'],
    working: [{ title: 'Order', text: 'Force balance, quantum condition, speed, radius, scaling.' }],
    explanation: 'The radius grows as n², and the speed falls as 1/n.',
    errors: [{ value: 'radius', mistake: 'Wrote the radius before finding the speed', why: 'v must be eliminated using the two equations first.', misconceptionId: 'radius-derivation-order' }],
  }),
  order(11, 'bohr-energy', 3, {
    prompt: 'Put the steps that give the energy of the electron in the nth orbit of a hydrogen atom in order.',
    items: [
      { id: 'kinetic', text: 'From the force balance, K = ½mv² = e²/(8πε₀r).' },
      { id: 'potential', text: 'The potential energy is U = −e²/(4πε₀r).' },
      { id: 'total', text: 'So E = K + U = −e²/(8πε₀r).' },
      { id: 'substitute', text: 'Putting in rₙ = ε₀n²h²/(πme²) gives Eₙ = −me⁴/(8n²ε₀²h²).' },
      { id: 'value', text: 'Numerically Eₙ = −13.6/n² eV.' },
    ],
    answer: ['kinetic', 'potential', 'total', 'substitute', 'value'],
    hints: ['K, then U, then add, then bring in the radius.'],
    working: [{ title: 'Order', text: 'Kinetic, potential, total, substitute the radius, the number.' }],
    explanation: 'The total energy is negative and rises towards 0 as n grows.',
    errors: [{ value: 'substitute', mistake: 'Substituted the radius before adding K and U', why: 'Write E in terms of r first, then bring in rₙ once.', misconceptionId: 'energy-derivation-order' }],
  }),
  mcq(12, 'bohr-orbits', 'practice', {
    prompt: 'The speed of the electron in the ground state of a hydrogen atom is v. What is its speed in the orbit n = 3?',
    options: [
      { id: 'a', text: 'v/3' },
      { id: 'b', text: '3v' },
      { id: 'c', text: 'v/9' },
      { id: 'd', text: 'v' },
    ],
    answer: 'a',
    hints: ['vₙ = e²/(2ε₀nh).'],
    working: [{ title: 'Proportion', text: 'vₙ ∝ 1/n, so v₃ = v/3.' }],
    explanation: 'Farther out, the pull is weaker and the electron slower.',
    errors: [
      { value: 'b', mistake: 'Took the speed to grow with n', why: 'vₙ ∝ 1/n.', misconceptionId: 'speed-grows-n', key: true },
      { value: 'c', mistake: 'Used 1/n²', why: 'n² is how the radius changes, not the speed.', misconceptionId: 'speed-inverse-square' },
      { value: 'd', mistake: 'Kept the speed fixed', why: 'Each orbit has its own speed.', misconceptionId: 'speed-same' },
    ],
  }),
  mcq(13, 'bohr-energy', 'practice', {
    prompt: 'In one orbit of a hydrogen atom the electron’s total energy is −1.51 eV. What is its potential energy in that orbit?',
    options: [
      { id: 'a', text: '−3.02 eV' },
      { id: 'b', text: '−1.51 eV' },
      { id: 'c', text: '+3.02 eV' },
      { id: 'd', text: '−0.755 eV' },
    ],
    answer: 'a',
    hints: ['U = 2E in every Bohr orbit.'],
    working: [{ title: 'Relation', text: 'U = 2E = 2 × (−1.51) = −3.02 eV, and K = −E = +1.51 eV.' }],
    explanation: 'This is the orbit n = 3.',
    errors: [
      { value: 'b', mistake: 'Took U equal to E', why: 'U = 2E: twice as negative.', misconceptionId: 'pe-equals-e', key: true },
      { value: 'c', mistake: 'Dropped the minus sign', why: 'The potential energy of the attracted electron is negative.', misconceptionId: 'pe-positive' },
      { value: 'd', mistake: 'Halved E', why: 'U = 2E, not E/2.', misconceptionId: 'pe-equals-e' },
    ],
  }),
  ar(14, 'energy-levels', {
    assertion: 'A hydrogen atom in its ground state does not absorb a photon of energy 11 eV.',
    reason: 'An atom absorbs only a photon whose energy matches the gap between its level and another allowed level, or one that frees the electron.',
    answer: 'A',
    hints: ['From −13.6 eV, where would 11 eV take the electron?'],
    working: [{ title: 'Judge each', text: 'With Eₙ = −13.6/n² eV, the gaps from n = 1 are 10.2 eV (to n = 2) and 12.09 eV (to n = 3); 11 eV matches neither and is below 13.6 eV, so it is not absorbed. R explains A.' }],
    explanation: 'An electron of 11 eV, unlike a photon, can give up just 10.2 eV and keep the rest.',
    errors: [{ value: 'D', mistake: 'Thought any energy below 13.6 eV is absorbed', why: 'Only the exact gaps are.', misconceptionId: 'absorb-any-energy' }],
  }),
  mcq(15, 'energy-levels', 'practice', {
    prompt: `Hydrogen atoms in the ground state are lit by photons of several energies. Which photons can they absorb, raising the electron to an excited state? ${given('En')}`,
    options: [
      { id: 'a', text: '10.2 eV' },
      { id: 'b', text: '3.40 eV' },
      { id: 'c', text: '8.5 eV' },
      { id: 'd', text: '11.5 eV' },
    ],
    answer: 'a',
    hints: ['Find E₂ − E₁ and E₃ − E₁.'],
    working: [{ title: 'Gaps', text: 'E₂ − E₁ = −3.40 − (−13.6) = 10.2 eV; E₃ − E₁ = 12.09 eV. Only 10.2 eV matches a gap.' }],
    explanation: 'The smallest energy a ground-state hydrogen atom can absorb is 10.2 eV.',
    errors: [
      { value: 'b', mistake: 'Used the size of E₂', why: 'The photon must supply the gap E₂ − E₁.', misconceptionId: 'excitation-final-only', key: true },
      { value: 'c', mistake: 'Thought any energy can be absorbed', why: 'Only the exact gaps between levels are absorbed.', misconceptionId: 'absorb-any-energy' },
      { value: 'd', mistake: 'Thought any energy can be absorbed', why: '11.5 eV lies between two gaps and matches neither.', misconceptionId: 'absorb-any-energy' },
    ],
  }),
  long(16, 'debroglie-orbits', 'medium', {
    prompt: 'Using de Broglie’s hypothesis, explain Bohr’s second postulate of the quantisation of the angular momentum of an electron in an atom. (2 marks)',
    hints: ['λ = h/mv.', 'A standing wave must fit round the orbit.'],
    working: [{ title: 'Points', text: 'Wavelength, standing-wave condition, substitute, the result.' }],
    explanation: 'A sketch of a standing wave with a whole number of wavelengths round a circle earns credit too.',
    model: [
      { text: 'The electron in its orbit behaves as a wave of wavelength λ = h/mv.', marks: 0.5 },
      { text: 'Only orbits round which a standing wave can form are allowed: the circumference holds a whole number of wavelengths, 2πrₙ = nλ.', marks: 0.5 },
      { text: 'Substituting λ: 2πrₙ = nh/(mvₙ).', marks: 0.5 },
      { text: 'So mvₙrₙ = nh/2π: the angular momentum is a whole-number multiple of h/2π, Bohr’s second postulate.', marks: 0.5 },
    ],
  }),
  long(17, 'alpha-scattering', 'medium', {
    prompt: 'Describe the alpha-particle scattering experiment of Geiger and Marsden, give its main observations and state the conclusions drawn from them. (3 marks)',
    hints: ['Source, foil, detector.', 'Most through; a few back.'],
    working: [{ title: 'Points', text: 'Set-up, observations, conclusions.' }],
    explanation: 'A labelled sketch of the apparatus helps.',
    model: [
      { text: 'A narrow beam of alpha particles (about 5.5 MeV) from a radioactive source, collimated by lead bricks, strikes a thin gold foil in a vacuum.', marks: 0.5 },
      { text: 'Scattered alpha particles are counted by the flashes they make on a zinc sulphide screen, viewed through a microscope that can be turned to different angles.', marks: 0.5 },
      { text: 'Most alpha particles pass straight through or are turned through small angles.', marks: 0.5 },
      { text: 'A very few (about 1 in 8000) are turned through more than 90°, some almost straight back.', marks: 0.5 },
      { text: 'Conclusion: most of the atom is empty space.', marks: 0.5 },
      { text: 'Conclusion: all the positive charge and nearly all the mass are concentrated in a tiny central nucleus.', marks: 0.5 },
    ],
  }),
  long(18, 'bohr-energy', 'complex', {
    prompt: 'State Bohr’s postulates for the hydrogen atom. Use them to derive an expression for the total energy of the electron in the nth orbit, and hence give the energy needed to ionise a hydrogen atom in its ground state. (5 marks)',
    hints: ['Three postulates.', 'Force balance and mvr = nh/2π give rₙ; then E = −e²/(8πε₀rₙ).'],
    working: [{ title: 'Points', text: 'Postulates, radius, energies, result, ionisation energy.' }],
    explanation: 'Show every step: the derivation carries most of the marks.',
    model: [
      { text: 'Postulate 1: the electron moves in certain stationary orbits without radiating energy.', marks: 0.5 },
      { text: 'Postulate 2: in these orbits the angular momentum is mvr = nh/2π, n = 1, 2, 3, …', marks: 0.5 },
      { text: 'Postulate 3: a jump between stationary states emits or absorbs one photon with hν = Eᵢ − E_f.', marks: 0.5 },
      { text: 'Force balance: mv²/r = e²/(4πε₀r²).', marks: 0.5 },
      { text: 'Eliminating v with mvr = nh/2π gives rₙ = ε₀n²h²/(πme²).', marks: 1 },
      { text: 'K = e²/(8πε₀r) and U = −e²/(4πε₀r), so E = −e²/(8πε₀r).', marks: 0.5 },
      { text: 'Substituting rₙ: Eₙ = −me⁴/(8n²ε₀²h²) = −13.6/n² eV.', marks: 1 },
      { text: 'The ionisation energy from n = 1 is 0 − E₁ = 13.6 eV.', marks: 0.5 },
    ],
  }),
  long(19, 'bohr-limitations', 'easy', {
    prompt: 'Give two limitations of Bohr’s model of the atom, and say why the model fails for atoms with more than one electron. (2 marks)',
    hints: ['Which atoms? Which property of the lines?'],
    working: [{ title: 'Points', text: 'Two limitations and the reason.' }],
    explanation: 'Each point is a short statement.',
    model: [
      { text: 'It applies only to one-electron (hydrogen-like) atoms.', marks: 0.5 },
      { text: 'It cannot explain the relative intensities of the spectral lines.', marks: 0.5 },
      { text: 'It includes only the force between the nucleus and the electron.', marks: 0.5 },
      { text: 'In a many-electron atom the electrons’ forces on each other are comparable with the nucleus’s pull, so they cannot be left out.', marks: 0.5 },
    ],
  }),
  long(20, 'energy-levels', 'medium', {
    prompt: `The electron of a hydrogen atom falls from the level n = 3 to the level n = 2. Find the energy of the photon emitted, in eV and in J, and say how much energy would then be needed to ionise the atom. ${given('En', 'eV')} (3 marks)`,
    hints: ['hν = E₃ − E₂.', 'After the jump the electron is in n = 2.'],
    working: [{ title: 'Points', text: 'Level energies, the difference, the conversion, the ionisation energy from n = 2.' }],
    explanation: 'Subtract the energies with their signs; the photon energy is positive.',
    model: [
      { text: 'E₃ = −13.6/9 = −1.51 eV and E₂ = −13.6/4 = −3.40 eV.', marks: 1 },
      { text: 'hν = E₃ − E₂ = −1.51 − (−3.40) = 1.89 eV.', marks: 0.5 },
      { text: 'In joules: 1.89 × 1.6 × 10⁻¹⁹ = 3.02 × 10⁻¹⁹ J.', marks: 0.5 },
      { text: 'The electron is now in n = 2, so ionising needs 0 − E₂ = 3.40 eV.', marks: 1 },
    ],
  }),
  mcq(21, 'rydberg-series', 'entrance', {
    prompt: `What is the ratio of the longest wavelength in hydrogen’s Lyman series (lines ending on n = 1) to the longest wavelength in its Balmer series (lines ending on n = 2)? Use 1/λ = R(1/n_f² − 1/n_i²).`,
    options: [
      { id: 'a', text: '5/27' },
      { id: 'b', text: '27/5' },
      { id: 'c', text: '1/4' },
      { id: 'd', text: '1/3' },
    ],
    answer: 'a',
    hints: ['The longest line comes from the smallest jump: 2 → 1 and 3 → 2.'],
    working: [{ title: 'Ratio', text: '1/λ_L = R(1 − 1/4) = 3R/4; 1/λ_B = R(1/4 − 1/9) = 5R/36. λ_L/λ_B = (5/36)/(3/4) = 5/27.' }],
    explanation: 'The Lyman line is the shorter, as it carries more energy.',
    errors: [
      { value: 'b', mistake: 'Took λ proportional to the bracket', why: 'The bracket gives 1/λ: invert it.', misconceptionId: 'rydberg-not-inverted', key: true },
      { value: 'c', mistake: 'Compared the series limits', why: 'The limits are 1/R and 4/R; the longest lines come from the smallest jumps.', misconceptionId: 'limit-vs-first-line' },
      { value: 'd', mistake: 'Used 1/n instead of 1/n²', why: 'With 1/n the brackets are 1/2 and 1/6, giving 1/3; the formula has the squares of n.', misconceptionId: 'rydberg-not-squared' },
    ],
  }, ENTRANCE),
  mcq(22, 'debroglie-orbits', 'practice', {
    prompt: 'In de Broglie’s picture of the hydrogen atom, how does the de Broglie wavelength of the electron in the nth orbit depend on n?',
    options: [
      { id: 'a', text: 'It is proportional to n' },
      { id: 'b', text: 'It is the same in every orbit' },
      { id: 'c', text: 'It is proportional to n²' },
      { id: 'd', text: 'It is proportional to 1/n' },
    ],
    answer: 'a',
    hints: ['λ = 2πrₙ/n with rₙ ∝ n².'],
    working: [{ title: 'Proportion', text: 'λ = 2πrₙ/n ∝ n²/n = n. (Or λ = h/mvₙ with vₙ ∝ 1/n.)' }],
    explanation: 'Larger orbits hold more wavelengths, and each wavelength is longer.',
    errors: [
      { value: 'b', mistake: 'Fitted one wavelength to the ground-state circumference for every orbit', why: 'The nth orbit holds n wavelengths round a circumference that grows as n².', misconceptionId: 'debroglie-one-wave', key: true },
      { value: 'c', mistake: 'Fitted one wavelength into every orbit', why: 'Then λ = 2πrₙ would grow like the radius; but the circumference grows as n² and holds n wavelengths.', misconceptionId: 'debroglie-one-wave' },
      { value: 'd', mistake: 'Used the ground-state radius for every orbit', why: 'Then λ = 2πr₁/n would fall with n; but the nth orbit has radius n²r₁, and the electron is slower there, so λ = h/mv is longer.', misconceptionId: 'debroglie-r1-every-orbit' },
    ],
  }),
  ar(23, 'bohr-limitations', {
    assertion: 'Bohr’s model gets hydrogen’s line frequencies right but fails for helium.',
    reason: 'Bohr’s model leaves out the forces that electrons exert on each other.',
    answer: 'A',
    hints: ['How many electrons does helium have?'],
    working: [{ title: 'Judge each', text: 'Both are true. Helium has two electrons whose mutual repulsion matters as much as the nucleus’s pull, and the model ignores it: R explains A.' }],
    explanation: 'The model works for one electron round a nucleus.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Leaving out the electron–electron force is exactly why it fails for helium.', misconceptionId: 'bohr-helium' }],
  }),
  mcq(24, 'bohr-orbits', 'foundation', {
    prompt: 'What is the angular momentum of the electron in the orbit n = 3 of a hydrogen atom, according to Bohr?',
    options: [
      { id: 'a', text: '3h/2π' },
      { id: 'b', text: '3h' },
      { id: 'c', text: '9h/2π' },
      { id: 'd', text: 'h/2π' },
    ],
    answer: 'a',
    hints: ['L = nh/2π.'],
    working: [{ title: 'Substitute', text: 'L = 3 × h/2π = 3h/2π.' }],
    explanation: 'Each orbit up adds one more quantum h/2π.',
    errors: [
      { value: 'b', mistake: 'Left out 2π', why: 'The quantum of angular momentum is h/2π.', misconceptionId: 'L-no-2pi', key: true },
      { value: 'c', mistake: 'Used n²', why: 'L ∝ n; n² is how the radius grows.', misconceptionId: 'L-proportional-n2' },
      { value: 'd', mistake: 'Gave every orbit the same L', why: 'L = nh/2π grows with n.', misconceptionId: 'L-same' },
    ],
  }),
  long(25, 'alpha-trajectory', 'medium', {
    prompt: `An alpha particle of kinetic energy 5.0 MeV moves straight towards a gold nucleus (Z = 79). Find its distance of closest approach. ${given('k', 'e', 'MeV')} (3 marks)`,
    hints: ['At the turning point all the kinetic energy has become potential energy.', 'The alpha particle’s charge is 2e.'],
    working: [{ title: 'Points', text: 'Energy balance, the energy in joules, substitution, answer.' }],
    explanation: 'This is an upper limit on the size of the gold nucleus.',
    model: [
      { text: 'At closest approach K = (1/4πε₀)(2e)(Ze)/d, so d = (1/4πε₀)(2Ze²)/K.', marks: 1 },
      { text: 'K = 5.0 × 1.6 × 10⁻¹³ = 8.0 × 10⁻¹³ J.', marks: 0.5 },
      { text: 'd = 9 × 10⁹ × 2 × 79 × (1.6 × 10⁻¹⁹)² / (8.0 × 10⁻¹³).', marks: 0.5 },
      { text: 'd = 4.55 × 10⁻¹⁴ m, about 45 fm.', marks: 1 },
    ],
  }),
];
