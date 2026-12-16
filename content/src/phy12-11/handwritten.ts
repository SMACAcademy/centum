import type { ArQuestion, CaseStudy, ExamTag, IntegerQuestion, LongQuestion, MatchQuestion, McqQuestion, MultiQuestion, OrderQuestion, Question, StatementsQuestion } from '@centum/content-schema';
import { CH } from './concepts';
import { PHOTOCURRENT_FREQUENCY, PHOTOCURRENT_INTENSITY, STOPPING_TWO_METALS } from './lessons';
import { GIVEN, TEX } from './templates/kit';

/**
 * Hand-written questions for XII-11 (plan 2D Task 4): qualitative MCQs and assertion–reason items, the two board
 * derivations in order (the V₀–ν line and λ of an electron through V), and long answers in the CBSE layout with marks
 * per point. The force of light is entrance form and carries no cbse12. Every prompt that calculates states its
 * constants (GIVEN, built from @centum/facts). Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
const JEE: ExamTag[] = ['jee-main', 'jee-adv'];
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

/**
 * Phase B (plan W5–W7): the new kinds. Each is an entrance form worth 4 marks, tagged as the form is set
 * (content.test.ts): an integer answer by JEE Main, Statement I/II and match by NEET and JEE Main, one-or-more-correct
 * by JEE Advanced. They carry no cbse12 and sit in no ladder level: chapter tests and the sectionals draw them. The
 * case study (items 34–36) is a board form: three 1-mark MCQs on one passage.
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

const FILTERS: CaseStudy = {
  id: 'cs-photocell-filters',
  title: 'A photocell and three filters',
  text: 'Ishaan lights the emitter of a photocell, whose work function is 2.3 eV, through one coloured filter at a time. The red, green and violet filters pass photons of energy 1.9 eV, 2.6 eV and 3.1 eV, and each beam has the same intensity. For every filter Ishaan reads the microammeter, then makes the collector more and more negative until the current, if there is one, falls to zero.',
};

export const handwritten: Question[] = [
  mcq(1, 'electron-emission', 'foundation', {
    prompt: 'Why do the free electrons in a metal not leave its surface at room temperature?',
    options: [
      { id: 'a', text: 'The positive ions pull them back, and they lack the energy (the work function) needed to escape' },
      { id: 'b', text: 'They are bound to single atoms and cannot move through the metal' },
      { id: 'c', text: 'Air molecules push them back into the metal' },
      { id: 'd', text: 'Only light can ever free them' },
    ],
    answer: 'a',
    hints: ['What holds an electron back at the surface?'],
    working: [{ title: 'Reason', text: 'Free electrons roam inside the metal, but at the surface the attraction of the ions must be overcome, which needs energy φ₀.' }],
    explanation: 'Heat, a strong field or light can supply that energy.',
    errors: [
      { value: 'd', mistake: 'Thought only light frees electrons', why: 'Heating (thermionic) and strong fields (field emission) also do.', misconceptionId: 'emission-only-light', key: true },
      { value: 'b', mistake: 'Forgot the free electrons', why: 'Conduction electrons move freely inside the metal.', misconceptionId: 'free-electrons-escape' },
      { value: 'c', mistake: 'Blamed the air', why: 'The electrons are held back by the metal’s own ions, even in a vacuum.', misconceptionId: 'free-electrons-escape' },
    ],
  }),
  ar(2, 'photoelectric-observations', {
    assertion: 'A negatively charged zinc plate loses its charge when ultraviolet light falls on it.',
    reason: 'Ultraviolet light frees electrons from zinc.',
    answer: 'A',
    hints: ['What does the plate lose?'],
    working: [{ title: 'Judge each', text: 'Both are true. The light frees electrons, which carries away the negative charge: R explains A.' }],
    explanation: 'A neutral plate in the same light becomes positive for the same reason.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Losing electrons is exactly how the plate loses its negative charge.', misconceptionId: 'negative-plate-gains' }],
  }),
  mcq(3, 'photoelectric-observations', 'foundation', {
    prompt: 'In 1887 Hertz noticed something about the sparks across the gap of a detector. What was it?',
    options: [
      { id: 'a', text: 'They jumped more easily when the gap was lit by ultraviolet light' },
      { id: 'b', text: 'They jumped more easily when the gap was lit by red light' },
      { id: 'c', text: 'They carried on after the light was switched off' },
      { id: 'd', text: 'They could only jump in the dark' },
    ],
    answer: 'a',
    hints: ['The light came from an arc lamp.'],
    working: [{ title: 'Recall', text: 'Ultraviolet light from an arc lamp helped charges leave the metal, so the sparks jumped more easily.' }],
    explanation: 'This was the first sign of the photoelectric effect.',
    errors: [
      { value: 'b', mistake: 'Thought visible light was the cause', why: 'It was the ultraviolet part that mattered.', misconceptionId: 'hertz-visible', key: true },
      { value: 'c', mistake: 'Thought the effect outlasts the light', why: 'Emission stops when the light stops.', misconceptionId: 'current-continues' },
      { value: 'd', mistake: 'Turned the observation round', why: 'The light helped the sparks.', misconceptionId: 'hertz-visible' },
    ],
  }),
  ar(4, 'photocurrent', {
    assertion: 'For light of one frequency, the stopping potential does not change when the intensity is increased.',
    reason: 'Each photoelectron gets its energy from a single photon, and the energy of a photon depends only on the frequency.',
    answer: 'A',
    hints: ['What does V₀ measure?'],
    working: [{ title: 'Judge each', text: 'Both are true. V₀ measures K_max = hν − φ₀, which contains no intensity, because one photon supplies one electron: R explains A.' }],
    explanation: 'Intensity changes the number of electrons, not their largest energy.',
    errors: [{ value: 'C', mistake: 'Doubted the reason', why: 'A photon’s energy is hν, whatever the intensity.', misconceptionId: 'stopping-depends-intensity' }],
  }),
  mcq(5, 'photocurrent', 'practice', {
    prompt: 'With the collector at the same potential as the emitter, the photocurrent is not zero. Why?',
    options: [
      { id: 'a', text: 'The electrons leave the emitter with kinetic energy, so some reach the collector unaided' },
      { id: 'b', text: 'The light pushes the electrons across the gap' },
      { id: 'c', text: 'All the electrons leave with the same energy' },
      { id: 'd', text: 'The current is at its saturation value at zero potential' },
    ],
    answer: 'a',
    hints: ['Do photoelectrons need a push to cross the gap?'],
    working: [{ title: 'Reason', text: 'Photoelectrons leave with kinetic energies from 0 to K_max; those heading towards the collector reach it without help.' }],
    explanation: 'A retarding potential is needed to bring the current to zero.',
    errors: [
      { value: 'd', mistake: 'Took zero potential as saturation', why: 'A positive collector potential collects more electrons; saturation comes later.', misconceptionId: 'saturation-from-potential', key: true },
      { value: 'c', mistake: 'Thought every electron has the same energy', why: 'They leave with a spread of energies.', misconceptionId: 'all-same-energy' },
      { value: 'b', mistake: 'Gave the light a role it does not play', why: 'The electrons cross on the kinetic energy they leave with.', misconceptionId: 'current-zero-at-zero-v' },
    ],
  }),
  ar(6, 'frequency-effect', {
    assertion: 'Light of frequency below the threshold frees no electrons from a metal, however intense it is.',
    reason: 'The energy of each photon rises with the intensity of the light.',
    answer: 'C',
    hints: ['Judge A and R separately. What does intensity change?'],
    working: [{ title: 'Judge each', text: 'A is true: below ν₀ no photon has enough energy. R is false: a photon’s energy is hν; intensity changes only the number of photons.' }],
    explanation: 'Below ν₀ no single photon can free an electron, so more photons do not help.',
    errors: [
      { value: 'A', mistake: 'Accepted the reason', why: 'If photon energy rose with intensity, bright light below ν₀ would free electrons, which it does not.', misconceptionId: 'bright-enough-emits' },
      { value: 'D', mistake: 'Thought bright light below the threshold works', why: 'No intensity frees electrons below ν₀.', misconceptionId: 'bright-enough-emits' },
    ],
  }),
  mcq(7, 'frequency-effect', 'foundation', {
    prompt: 'Very dim ultraviolet light is switched on above a metal whose threshold lies in the visible. When do the first photoelectrons appear?',
    options: [
      { id: 'a', text: 'Almost at once, within about 10⁻⁹ s' },
      { id: 'b', text: 'After several minutes, once enough energy has built up' },
      { id: 'c', text: 'Only once the light is made brighter' },
      { id: 'd', text: 'Never, because dim light cannot free electrons' },
    ],
    answer: 'a',
    hints: ['How does one photon deliver its energy?'],
    working: [{ title: 'Reason', text: 'Each photon gives all its energy to one electron in a single event, so there is no wait.' }],
    explanation: 'The intensity only sets how many electrons a second come out.',
    errors: [
      { value: 'b', mistake: 'Expected a time lag', why: 'The energy arrives in whole photons, not gradually.', misconceptionId: 'time-lag', key: true },
      { value: 'c', mistake: 'Thought brightness decides emission', why: 'Above ν₀ even dim light frees electrons.', misconceptionId: 'bright-enough-emits' },
      { value: 'd', mistake: 'Thought dim light never works', why: 'Above the threshold, dim light frees fewer electrons, but some.', misconceptionId: 'bright-enough-emits' },
    ],
  }),
  ar(8, 'wave-theory-failure', {
    assertion: 'The wave picture of light cannot explain why there is a threshold frequency.',
    reason: 'In the wave picture the energy delivered depends on the intensity, so light of any frequency would free electrons if bright enough or given long enough.',
    answer: 'A',
    hints: ['What does the wave picture say sets the energy delivered?'],
    working: [{ title: 'Judge each', text: 'Both are true, and R is the reason A holds: a wave of any frequency could, in time, deliver φ₀.' }],
    explanation: 'The photon picture fixes the energy of each lump at hν, which gives the threshold.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'R is precisely why waves predict no threshold.', misconceptionId: 'wave-explains-threshold' }],
  }),
  ar(9, 'einstein-equation', {
    assertion: 'Doubling the intensity of light of one frequency doubles the largest kinetic energy of the electrons it frees.',
    reason: 'The energy of each photon is proportional to the intensity of the light.',
    answer: 'D',
    hints: ['Judge A and R separately.'],
    working: [{ title: 'Judge each', text: 'A is false: K_max = hν − φ₀ does not contain the intensity. R is false: a photon’s energy is hν, set by the frequency.' }],
    explanation: 'Intensity sets the number of electrons; frequency sets their largest energy.',
    errors: [{ value: 'A', mistake: 'Thought brighter light gives faster electrons', why: 'Each electron still gets one photon of the same energy.', misconceptionId: 'brighter-faster' }],
  }),
  order(10, 'stopping-line', 3, {
    prompt: 'Put the steps that turn Einstein’s photoelectric equation into the straight-line graph of stopping potential against frequency in order.',
    items: [
      { id: 'energy', text: 'One photon gives all its energy to one electron: hν = φ₀ + K_max.' },
      { id: 'stop', text: 'The stopping potential just stops the fastest electron: K_max = eV₀.' },
      { id: 'substitute', text: 'So eV₀ = hν − φ₀, that is V₀ = (h/e)ν − φ₀/e.' },
      { id: 'line', text: 'This is a straight line of slope h/e, meeting the V₀ axis at −φ₀/e.' },
      { id: 'threshold', text: 'Setting V₀ = 0 gives the threshold ν₀ = φ₀/h, where the line meets the ν axis.' },
    ],
    answer: ['energy', 'stop', 'substitute', 'line', 'threshold'],
    hints: ['Start from energy conservation for one photon; finish with the threshold.'],
    working: [{ title: 'Order', text: 'Einstein’s equation, K_max = eV₀, substitute, read the line, set V₀ = 0.' }],
    explanation: 'The slope h/e is the same for every metal, which is how Millikan found h.',
    errors: [{ value: 'stop', mistake: 'Brought in eV₀ after the line', why: 'The equation must be written in terms of V₀ before it can be read as a line.', misconceptionId: 'slope-is-h' }],
  }),
  order(11, 'debroglie-energy', 2, {
    prompt: 'Put the steps that give the de Broglie wavelength of an electron accelerated from rest through a potential difference V in order.',
    items: [
      { id: 'gain', text: 'The electron gains kinetic energy K = eV.' },
      { id: 'momentum', text: 'K = p²/2mₑ, so p = √(2mₑK) = √(2mₑeV).' },
      { id: 'relation', text: 'de Broglie: λ = h/p.' },
      { id: 'result', text: 'So λ = h/√(2mₑeV): it falls as 1/√V.' },
    ],
    answer: ['gain', 'momentum', 'relation', 'result'],
    hints: ['Energy first, then momentum, then the wavelength.'],
    working: [{ title: 'Order', text: 'K = eV, p = √(2mK), λ = h/p, the result.' }],
    explanation: 'A larger accelerating potential gives a shorter wavelength.',
    errors: [{ value: 'momentum', mistake: 'Wrote the momentum before the energy', why: 'The momentum comes from the kinetic energy eV, so K = eV comes first.', misconceptionId: 'no-square-root' }],
  }),
  mcq(12, 'stopping-line', 'practice', {
    prompt: 'In the graph of stopping potential V₀ against frequency ν for a metal, what does the point where the line meets the ν axis give?',
    options: [
      { id: 'a', text: 'The threshold frequency of the metal' },
      { id: 'b', text: 'Planck’s constant' },
      { id: 'c', text: 'h/e' },
      { id: 'd', text: 'The work function in joules' },
    ],
    answer: 'a',
    hints: ['What is V₀ at that point?'],
    working: [{ title: 'Reason', text: 'At V₀ = 0 the photon just frees an electron, so ν = ν₀.' }],
    explanation: 'The slope gives h/e; the V₀-axis intercept gives −φ₀/e.',
    errors: [
      { value: 'c', mistake: 'Confused the intercept with the slope', why: 'h/e is the slope.', misconceptionId: 'threshold-from-slope', key: true },
      { value: 'b', mistake: 'Read h straight off the graph', why: 'h is e times the slope.', misconceptionId: 'slope-is-h' },
      { value: 'd', mistake: 'Used the wrong intercept', why: 'The V₀-axis intercept is −φ₀/e, in volts.', misconceptionId: 'intercept-sign' },
    ],
  }),
  ar(13, 'photon', {
    assertion: 'A beam of light is not deflected by an electric field.',
    reason: 'Photons carry no electric charge.',
    answer: 'A',
    hints: ['What does a field act on?'],
    working: [{ title: 'Judge each', text: 'Both are true: an electric field pushes on charge, and photons have none, so R explains A.' }],
    explanation: 'Electron beams, by contrast, are bent by fields.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Having no charge is exactly why there is no force.', misconceptionId: 'photon-charged' }],
  }),
  mcq(14, 'photon', 'foundation', {
    prompt: 'Two beams of the same colour have different intensities. How do their photons compare?',
    options: [
      { id: 'a', text: 'Same energy each; the brighter beam has more photons a second' },
      { id: 'b', text: 'The brighter beam’s photons each have more energy' },
      { id: 'c', text: 'The brighter beam’s photons travel faster' },
      { id: 'd', text: 'The brighter beam’s photons have more momentum each' },
    ],
    answer: 'a',
    hints: ['A photon’s energy is hν.'],
    working: [{ title: 'Reason', text: 'Same colour, same ν, same hν and h/λ; intensity counts photons.' }],
    explanation: 'Intensity is photon flux.',
    errors: [
      { value: 'b', mistake: 'Thought brighter light has bigger photons', why: 'Photon energy depends only on the frequency.', misconceptionId: 'photon-energy-intensity', key: true },
      { value: 'c', mistake: 'Gave brighter photons more speed', why: 'All photons move at c in a vacuum.', misconceptionId: 'photon-energy-intensity' },
      { value: 'd', mistake: 'Gave brighter photons more momentum', why: 'p = h/λ depends only on the wavelength.', misconceptionId: 'photon-momentum-wrong' },
    ],
  }),
  ar(15, 'matter-waves', {
    assertion: 'A cricket ball in flight shows no wave effects.',
    reason: 'The de Broglie wavelength of a cricket ball is far too small to be detected.',
    answer: 'A',
    hints: ['Does the ball have a wavelength at all?'],
    working: [{ title: 'Judge each', text: 'Both are true. The ball does have λ = h/mv, but it is so tiny that no opening could show diffraction: R explains A.' }],
    explanation: 'Wave effects show only when λ is comparable with the obstacles or openings.',
    errors: [{ value: 'C', mistake: 'Thought the ball has no wavelength', why: 'Every moving body has one; it is only too small to notice.', misconceptionId: 'macroscopic-no-wave' }],
  }),
  mcq(16, 'matter-waves', 'practice', {
    prompt: 'Which statement about the dual nature of radiation and matter is right?',
    options: [
      { id: 'a', text: 'Light and electrons can each show wave or particle behaviour, depending on the experiment' },
      { id: 'b', text: 'Light is really a wave; the photon picture is wrong' },
      { id: 'c', text: 'Electrons are really particles; they never show wave effects' },
      { id: 'd', text: 'Only charged particles have a de Broglie wavelength' },
    ],
    answer: 'a',
    hints: ['Interference needs waves; the photoelectric effect needs photons.'],
    working: [{ title: 'Reason', text: 'Each picture describes a different set of experiments; neither is wrong.' }],
    explanation: 'Both light and matter have a dual nature.',
    errors: [
      { value: 'b', mistake: 'Kept only one picture', why: 'The photoelectric effect cannot be explained by waves.', misconceptionId: 'dual-either-or', key: true },
      { value: 'c', mistake: 'Denied electron waves', why: 'Electron beams show wave behaviour with crystals.', misconceptionId: 'dual-either-or' },
      { value: 'd', mistake: 'Linked λ to charge', why: 'λ = h/p, with no charge in it.', misconceptionId: 'debroglie-charge' },
    ],
  }),
  long(17, 'electron-emission', 'easy', {
    prompt: 'Define the work function of a metal. Name two ways, other than light, of giving electrons enough energy to leave a metal, and define the electronvolt. (2 marks)',
    hints: ['A least energy, a surface.', 'Heat and field.'],
    working: [{ title: 'Points', text: 'Definition, two methods, the electronvolt and its value.' }],
    explanation: 'Each half-mark point is a short statement.',
    model: [
      { text: 'Work function: the least energy that must be given to an electron to free it from the metal’s surface.', marks: 0.5 },
      { text: 'Thermionic emission: heating the metal.', marks: 0.5 },
      { text: 'Field emission: a very strong electric field (about 10⁸ V/m).', marks: 0.5 },
      { text: '1 eV is the energy an electron gains across a potential difference of 1 V, 1.6 × 10⁻¹⁹ J.', marks: 0.5 },
    ],
  }),
  long(18, 'wave-theory-failure', 'medium', {
    prompt: 'Give three observations of the photoelectric effect that the wave picture of light cannot explain, and show how the photon picture explains each. (3 marks)',
    hints: ['Threshold, K_max and intensity, time lag.'],
    working: [{ title: 'Points', text: 'Three failures, each with the photon explanation.' }],
    explanation: 'Do not give the rise of current with intensity: the wave picture explains that.',
    model: [
      { text: 'Threshold: waves of any frequency would free electrons if intense enough; observed, none below ν₀.', marks: 0.5 },
      { text: 'Photon: one photon of energy hν frees one electron only if hν ≥ φ₀, so ν₀ = φ₀/h.', marks: 0.5 },
      { text: 'K_max: waves predict it rises with intensity; observed, it depends only on frequency.', marks: 0.5 },
      { text: 'Photon: K_max = hν − φ₀ has no intensity in it; intensity only sets the number of photons.', marks: 0.5 },
      { text: 'Time lag: waves predict a long delay in dim light; observed, emission is instantaneous.', marks: 0.5 },
      { text: 'Photon: absorbing one photon is a single event, so the electron leaves at once.', marks: 0.5 },
    ],
  }),
  long(19, 'photocurrent', 'medium', {
    prompt: 'Draw graphs of photocurrent against collector potential (a) for light of one frequency at two intensities, and (b) for light of two frequencies at the same intensity. State what each graph shows. (3 marks)',
    hints: ['(a) two saturation levels; (b) two cut-offs.'],
    working: [{ title: 'Points', text: 'Two labelled sketches and what each shows.' }],
    explanation: 'Label the axes, the saturation currents and the stopping potentials.',
    model: [
      { text: '(a) Sketch: two curves with different saturation currents meeting the potential axis at the same −V₀.', marks: 1, figure: PHOTOCURRENT_INTENSITY },
      { text: '(a) Saturation current ∝ intensity; stopping potential independent of intensity.', marks: 0.5 },
      { text: '(b) Sketch: two curves with the same saturation current, the higher frequency ν₂ cutting off at the larger |V₀| (−V₀₂).', marks: 1, figure: PHOTOCURRENT_FREQUENCY },
      { text: '(b) Stopping potential (so K_max) rises with frequency; saturation current depends only on intensity.', marks: 0.5 },
    ],
  }),
  long(20, 'einstein-equation', 'complex', {
    prompt: `(a) Write Einstein’s photoelectric equation and state what each term means. Use it to explain the threshold frequency. (3) (b) Light of wavelength 310 nm falls on a metal of work function 2.6 eV. Calculate the stopping potential. Take ${GIVEN.h}, ${GIVEN.c} and ${GIVEN.eV}. (2) (5 marks)`,
    hints: ['(b) Photon energy in eV first: hc/λ.', 'eV₀ = hν − φ₀.'],
    working: [{ title: 'Points', text: 'The equation and its terms, the threshold, the photon energy, V₀.' }],
    explanation: 'In (b) put both energies in eV before subtracting.',
    model: [
      { text: '(a) K_max = hν − φ₀.', marks: 0.5 },
      { text: 'hν is the energy of one photon, given wholly to one electron.', marks: 0.5 },
      { text: 'φ₀ is the work function: the energy spent to free the electron; K_max is the kinetic energy of the fastest electron.', marks: 1 },
      { text: 'Emission needs hν ≥ φ₀, so below ν₀ = φ₀/h no electron is freed whatever the intensity.', marks: 1 },
      { text: '(b) E = hc/λ = (6.63 × 10⁻³⁴ × 3 × 10⁸)/(310 × 10⁻⁹) J = 6.42 × 10⁻¹⁹ J = 4.01 eV.', marks: 1 },
      { text: 'eV₀ = 4.01 − 2.6 = 1.41 eV, so V₀ = 1.41 V.', marks: 1 },
    ],
  }),
  long(21, 'debroglie-energy', 'complex', {
    prompt: '(a) Show that the de Broglie wavelength of a particle of mass m and charge q, accelerated from rest through a potential difference V, is h/√(2mqV). (b) A proton and an alpha particle (four times the mass, twice the charge) are accelerated through the same potential difference. Which has the longer de Broglie wavelength, and by what factor? (3 marks)',
    hints: ['K = qV and p = √(2mK).', 'λ ∝ 1/√(mq).'],
    working: [{ title: 'Points', text: 'Energy, momentum, wavelength, the ratio.' }],
    explanation: 'Through the same V both the mass and the charge count.',
    model: [
      { text: 'K = qV and K = p²/2m, so p = √(2mqV).', marks: 1 },
      { text: 'λ = h/p = h/√(2mqV).', marks: 0.5 },
      { text: 'λ ∝ 1/√(mq): for the alpha particle mq is 8 times the proton’s.', marks: 0.5 },
      { text: 'The proton has the longer wavelength, √8 ≈ 2.83 times the alpha particle’s.', marks: 1 },
    ],
  }),
  long(22, 'stopping-line', 'medium', {
    prompt: 'Sketch the graph of stopping potential against frequency for two metals of different work functions. How are Planck’s constant and each work function found from it? (2 marks)',
    hints: ['Two parallel lines.', 'Slope and intercepts.'],
    working: [{ title: 'Points', text: 'Sketch, slope, threshold, work function.' }],
    explanation: 'The two lines must be drawn parallel.',
    model: [
      { text: 'Sketch: two parallel straight lines meeting the ν axis at ν₀ and ν₀′, the larger work function to the right.', marks: 0.5, figure: STOPPING_TWO_METALS },
      { text: 'Slope = h/e, the same for both, so h = e × slope.', marks: 0.5 },
      { text: 'Each line meets the ν axis at its threshold frequency ν₀.', marks: 0.5 },
      { text: 'Work function φ₀ = hν₀, or e times the size of the V₀-axis intercept.', marks: 0.5 },
    ],
  }),
  mcq(23, 'radiation-pressure', 'entrance', {
    prompt: 'A beam of power P falls normally on a surface that reflects half of the light straight back and absorbs the rest. What force does it exert?',
    options: [
      { id: 'a', text: '3P/(2c)' },
      { id: 'b', text: 'P/c' },
      { id: 'c', text: '2P/c' },
      { id: 'd', text: 'P/(2c)' },
    ],
    answer: 'a',
    hints: ['The absorbed half hands over P/(2c); the reflected half hands over twice its own momentum.'],
    working: [{ title: 'Add', text: 'Absorbed: (P/2)/c. Reflected: 2(P/2)/c. Total 3P/(2c).' }],
    explanation: 'Every reflected photon reverses its momentum; every absorbed one just stops.',
    errors: [
      { value: 'b', mistake: 'Treated it all as absorbed', why: 'The reflected half doubles its momentum change.', misconceptionId: 'reflect-no-double', key: true },
      { value: 'c', mistake: 'Treated it all as reflected', why: 'Only half is reflected.', misconceptionId: 'absorb-double' },
      { value: 'd', mistake: 'Counted only the absorbed half', why: 'The reflected half pushes too.', misconceptionId: 'reflect-no-double' },
    ],
  }, JEE),
  ar(24, 'radiation-pressure', {
    assertion: 'A perfectly reflecting surface feels twice the force of a perfectly absorbing one in the same beam.',
    reason: 'A reflected photon’s momentum is reversed, a change of 2h/λ, while an absorbed photon’s changes by h/λ.',
    answer: 'A',
    hints: ['Force is the rate of change of momentum.'],
    working: [{ title: 'Judge each', text: 'Both are true, and the doubled momentum change is why the force doubles.' }],
    explanation: 'F = 2P/c for a mirror, P/c for a black surface.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The momentum change per photon is what sets the force.', misconceptionId: 'reflect-no-double' }],
  }, JEE),
  mcq(25, 'einstein-equation', 'entrance', {
    prompt: 'Photons of energy 4.5 eV fall on a metal and the fastest photoelectrons move at speed v. With photons of 7.5 eV, they move at 2v. What is the work function?',
    options: [
      { id: 'a', text: '3.5 eV' },
      { id: 'b', text: '1.5 eV' },
      { id: 'c', text: '3.0 eV' },
      { id: 'd', text: '1.0 eV' },
    ],
    answer: 'a',
    hints: ['K ∝ v², so the second K is four times the first.'],
    working: [{ title: 'Solve', text: '7.5 − φ₀ = 4(4.5 − φ₀) gives 3φ₀ = 10.5, φ₀ = 3.5 eV. Check: K₁ = 1.0 eV, K₂ = 4.0 eV.' }],
    explanation: 'Square the speed ratio to get the energy ratio.',
    errors: [
      { value: 'b', mistake: 'Used the speed ratio as the energy ratio', why: '7.5 − φ₀ = 2(4.5 − φ₀) uses K ∝ v; it should be v².', misconceptionId: 'speed-ratio-as-energy', key: true },
      { value: 'c', mistake: 'Took the difference of the photon energies as φ₀', why: '7.5 − 4.5 = 3.0 eV is K₂ − K₁, the extra kinetic energy, not the work function.', misconceptionId: 'kmax-is-photon-energy' },
      { value: 'd', mistake: 'Gave K_max for the 4.5 eV photons', why: 'K₁ = 1.0 eV is what is left after φ₀ is paid; the question asks for φ₀.', misconceptionId: 'kmax-is-photon-energy' },
    ],
  }, ENTRANCE),
  mcq(26, 'debroglie-energy', 'practice', {
    prompt: 'A photon and an electron have the same de Broglie wavelength. Which is true?',
    options: [
      { id: 'a', text: 'They have the same momentum, but the photon has more energy' },
      { id: 'b', text: 'They have the same energy' },
      { id: 'c', text: 'They have the same momentum and the same energy' },
      { id: 'd', text: 'The electron has more momentum' },
    ],
    answer: 'a',
    hints: ['p = h/λ for both. Photon: E = pc. Electron: K = p²/2m.'],
    working: [{ title: 'Compare', text: 'Same λ gives the same p. The photon’s pc is far larger than the electron’s p²/2m at ordinary speeds.' }],
    explanation: 'The ratio of the energies is 2mc/p, a large number.',
    errors: [
      { value: 'b', mistake: 'Took equal wavelengths to mean equal energies', why: 'Equal wavelengths mean equal momenta.', misconceptionId: 'photon-electron-same-energy', key: true },
      { value: 'c', mistake: 'Equated both', why: 'The energy–momentum relations differ.', misconceptionId: 'photon-electron-same-energy' },
      { value: 'd', mistake: 'Gave the electron more momentum', why: 'p = h/λ for both.', misconceptionId: 'ratio-inverted' },
    ],
  }),
  ar(27, 'debroglie-energy', {
    assertion: 'An electron and a proton with the same kinetic energy have different de Broglie wavelengths, the electron’s being longer.',
    reason: 'For the same kinetic energy, λ = h/√(2mK) is inversely proportional to the square root of the mass.',
    answer: 'A',
    hints: ['Which particle is lighter?'],
    working: [{ title: 'Judge each', text: 'Both are true; the lighter electron has the smaller momentum √(2mK), so the longer λ. R explains A.' }],
    explanation: 'Same K: λ ∝ 1/√m.',
    errors: [{ value: 'C', mistake: 'Dropped the square root', why: 'p = √(2mK), so λ ∝ 1/√m is right.', misconceptionId: 'ratio-not-rooted' }],
  }),
  mcq(28, 'matter-waves', 'foundation', {
    prompt: 'The speed of an electron is doubled. What happens to its de Broglie wavelength?',
    options: [
      { id: 'a', text: 'It halves' },
      { id: 'b', text: 'It doubles' },
      { id: 'c', text: 'It falls to a quarter' },
      { id: 'd', text: 'It does not change' },
    ],
    answer: 'a',
    hints: ['λ = h/(mv).'],
    working: [{ title: 'Ratio', text: 'Twice the speed, twice the momentum, half the wavelength.' }],
    explanation: 'λ is inversely proportional to the speed at a fixed mass.',
    errors: [
      { value: 'b', mistake: 'Took λ to grow with speed', why: 'λ = h/(mv).', misconceptionId: 'faster-longer', key: true },
      { value: 'c', mistake: 'Squared the change', why: 'λ ∝ 1/v, not 1/v².', misconceptionId: 'debroglie-inverted' },
      { value: 'd', mistake: 'Thought λ is fixed for an electron', why: 'λ depends on the momentum.', misconceptionId: 'debroglie-inverted' },
    ],
  }),
  // The 2026-27 sample paper asks this chapter only as a 4-mark case study (Q30). The schema has no case-study kind,
  // so the form is a passage with four 1-mark parts, marked per part (rulings-2-phy12-11 R2-12).
  long(29, 'stopping-line', 'medium', {
    prompt: `Case study (4 marks). Harpreet lights the emitter of a photocell with light of one frequency at a time and finds the collector potential that just stops the current. With light of frequency 7.0 × 10¹⁴ Hz the stopping potential is 0.80 V; with 9.0 × 10¹⁴ Hz it is 1.60 V. Take ${GIVEN.e}. (i) What does the slope of the graph of stopping potential against frequency give, and what value of Planck’s constant do these readings give? (1) (ii) Find the threshold frequency of the emitter. (1) (iii) Find its work function in eV. (1) (iv) The 9.0 × 10¹⁴ Hz light is made twice as intense. What is the stopping potential now? Give a reason. (1)`,
    hints: ['V₀ = (h/e)ν − φ₀/e: two readings give the slope.', 'The line meets V₀ = 0 at ν₀.'],
    working: [{ title: 'Points', text: 'Slope and h, threshold, work function, the effect of intensity.' }],
    explanation: 'Every part reads the same straight line: slope h/e, ν-intercept ν₀, and φ₀ = hν₀.',
    model: [
      { text: '(i) The slope is h/e = (1.60 − 0.80) V/(2.0 × 10¹⁴ Hz) = 4.0 × 10⁻¹⁵ V s, so h = e × slope = 6.4 × 10⁻³⁴ J s.', marks: 1 },
      { text: '(ii) V₀ = 0 at ν₀ = 7.0 × 10¹⁴ − 0.80/(4.0 × 10⁻¹⁵) = 5.0 × 10¹⁴ Hz.', marks: 1 },
      { text: '(iii) φ₀ = hν₀ = 6.4 × 10⁻³⁴ × 5.0 × 10¹⁴ J = 3.2 × 10⁻¹⁹ J = 2.0 eV.', marks: 1 },
      { text: '(iv) Still 1.60 V: each electron gets its energy from one photon of the same frequency; more intensity only frees more electrons.', marks: 1 },
    ],
  }),
  integer(30, 'debroglie-energy', 'medium', {
    prompt: `An electron starts from rest and is accelerated through a potential difference V. Its de Broglie wavelength is then 0.10 nm. Find V, in volts, to the nearest whole number. Take ${GIVEN.h}, ${GIVEN.me} and ${GIVEN.e}.`,
    answer: 151,
    unit: 'V',
    conventions: ['Give the nearest whole number of volts.'],
    hints: ['The electron gains kinetic energy eV, so its momentum is √(2mₑeV).', 'Square λ = h/√(2mₑeV) and solve for V, with 0.10 nm written in metres.'],
    working: [
      { title: 'Relation', text: '$\\lambda = \\dfrac{h}{\\sqrt{2m_e eV}}$, so $V = \\dfrac{h^2}{2m_e e\\lambda^2}$.' },
      { title: 'Substitute', text: `$V = \\dfrac{(${TEX.h})^2}{2 \\times ${TEX.me} \\times ${TEX.e} \\times (1.0\\times10^{-10})^2}\\ \\text{V} = \\dfrac{4.396\\times10^{-67}}{2.912\\times10^{-69}}\\ \\text{V}$` },
      { title: 'Answer', text: '$V \\approx 150.95\\ \\text{V}$, which is 151 V to the nearest whole number.' },
    ],
    explanation: 'A wavelength of 0.1 nm, about the spacing of atoms in a crystal, needs only about 150 V.',
    errors: [
      { value: 302, mistake: 'Wrote the momentum as √(mₑeV), leaving out the 2', why: 'K = p²/2m, so p = √(2mₑeV); leaving out the 2 doubles V to about 302 V.', misconceptionId: 'no-factor-two' },
      { value: 2, mistake: 'Took 0.10 nm as 1.0 × 10⁻⁹ m', why: '1 nm is 10⁻⁹ m, so 0.10 nm is 1.0 × 10⁻¹⁰ m. The slip makes λ² a hundred times too large and V about 1.5 V.', misconceptionId: 'nm-power-slip' },
    ],
  }),
  statements(31, 'einstein-equation', 'medium', {
    statements: [
      'Of two metals, the one with the larger work function has the shorter threshold wavelength.',
      'Doubling the frequency of the light that falls on a metal doubles the largest kinetic energy of the photoelectrons.',
    ],
    answer: 'C',
    conventions: [],
    hints: ['λ₀ = hc/φ₀.', 'Try numbers: φ₀ = 2 eV with hν = 3 eV, then with hν = 6 eV.'],
    working: [
      { title: 'Statement I', text: 'λ₀ = hc/φ₀, so a larger φ₀ gives a shorter λ₀: true.' },
      { title: 'Statement II', text: 'K_max = hν − φ₀. With φ₀ = 2 eV, hν = 3 eV gives 1 eV but hν = 6 eV gives 4 eV, four times as much. In general 2hν − φ₀ = 2K_max + φ₀, more than twice K_max: false.' },
    ],
    explanation: 'K_max rises in a straight line with ν but is not proportional to it, because the work function is paid first.',
    errors: [
      { value: 'A', mistake: 'Took K_max as proportional to the frequency', why: 'That would be so only if the whole photon energy became kinetic energy; φ₀ is spent first, so 2hν − φ₀ is more than twice hν − φ₀.', misconceptionId: 'kmax-is-photon-energy' },
      { value: 'B', mistake: 'Turned the threshold wavelength upside down', why: 'λ₀ = hc/φ₀, not φ₀/hc: a larger work function needs more energetic photons, which have shorter wavelengths.', misconceptionId: 'threshold-inverted' },
      { value: 'D', mistake: 'Gave the larger work function the longer threshold, and took K_max ∝ ν', why: 'Both are wrong: λ₀ = hc/φ₀ falls as φ₀ rises, and K_max = hν − φ₀ is not proportional to ν.', misconceptionId: 'bigger-phi-longer-threshold' },
    ],
  }),
  match(32, 'photon', 'medium', {
    prompt: 'Light of frequency ν and wavelength λ is treated as a stream of photons. Match each quantity in List I with its expression in List II.',
    listI: [
      { id: 'A', text: 'The energy of one photon' },
      { id: 'B', text: 'The momentum of one photon' },
      { id: 'C', text: 'The number of photons a second in a beam of power P' },
      { id: 'D', text: 'The power of a beam that carries N photons a second' },
    ],
    listII: [
      { id: '1', text: '$h/\\lambda$' },
      { id: '2', text: '$P/(h\\nu)$' },
      { id: '3', text: '$Nh\\nu$' },
      { id: '4', text: '$hc/\\lambda$' },
    ],
    options: [
      { id: 'a', pairs: { A: '1', B: '4', C: '2', D: '3' } },
      { id: 'b', pairs: { A: '4', B: '1', C: '2', D: '3' } },
      { id: 'c', pairs: { A: '4', B: '1', C: '3', D: '2' } },
      { id: 'd', pairs: { A: '1', B: '4', C: '3', D: '2' } },
    ],
    answer: 'b',
    conventions: [],
    hints: ['E = hν = hc/λ and p = h/λ.', 'The power of a beam is the photons a second times the energy of each.'],
    working: [
      { title: 'One photon', text: 'E = hν = hc/λ (A–4); p = E/c = h/λ (B–1).' },
      { title: 'A beam', text: 'P = Nhν, so N = P/(hν) (C–2) and the power is Nhν (D–3).' },
    ],
    explanation: 'A–4, B–1, C–2, D–3. A check on units helps: hc/λ is in joules, h/λ in kg m/s, P/(hν) in photons per second and Nhν in watts.',
    errors: [
      { value: 'a', mistake: 'Swapped the energy and the momentum', why: 'p = hν/c = h/λ; hc/λ is the energy, c times larger.', misconceptionId: 'photon-momentum-wrong' },
      { value: 'c', mistake: 'Swapped the photon rate and the beam power', why: 'Power = (photons a second) × (energy of each), so N = P/(hν) and P = Nhν, not the other way round.', misconceptionId: 'rate-inverted' },
      { value: 'd', mistake: 'Made both swaps', why: 'Energy and momentum differ by a factor c, and the photon rate is the power divided by hν, not multiplied by it.', misconceptionId: 'photon-momentum-wrong' },
    ],
  }),
  multi(33, 'radiation-pressure', 'complex', {
    prompt: `A laser beam of power 6.0 W falls normally on a flat surface and covers an area of 2.0 mm² of it. Take ${GIVEN.c}. Which statements are correct?`,
    options: [
      { id: 'a', text: 'If the surface absorbs all the light, the beam pushes on it with a force of 2.0 × 10⁻⁸ N.' },
      { id: 'b', text: 'If the surface reflects all the light straight back, the force is 4.0 × 10⁻⁸ N.' },
      { id: 'c', text: 'On the absorbing surface, the pressure of the light is 4.0 × 10⁻¹⁴ Pa.' },
      { id: 'd', text: 'On the reflecting surface, the pressure of the light is 2.0 × 10⁻² Pa.' },
    ],
    answer: ['a', 'b', 'd'],
    conventions: [],
    hints: ['Each second the beam brings momentum P/c.', 'Reflection reverses that momentum. Pressure is force divided by area, with 1 mm² = 10⁻⁶ m².'],
    working: [
      { title: 'Absorbing', text: `$F = \\dfrac{P}{c} = \\dfrac{6.0\\ \\text{W}}{${TEX.c}\\ \\text{m/s}} = 2.0\\times10^{-8}\\ \\text{N}$: (a) is correct.` },
      { title: 'Reflecting', text: '$F = \\dfrac{2P}{c} = 4.0\\times10^{-8}\\ \\text{N}$: (b) is correct.' },
      { title: 'Pressures', text: 'The area is $2.0\\times10^{-6}\\ \\text{m}^2$. Absorbing: $\\dfrac{2.0\\times10^{-8}}{2.0\\times10^{-6}} = 1.0\\times10^{-2}$ Pa, so (c), which multiplies by the area, is wrong. Reflecting: $\\dfrac{4.0\\times10^{-8}}{2.0\\times10^{-6}} = 2.0\\times10^{-2}$ Pa: (d) is correct.' },
    ],
    explanation: 'A mirror feels twice the push of a black surface, because each photon’s momentum is reversed rather than just stopped.',
    errors: [
      { value: 'c', mistake: 'Multiplied the force by the area', why: 'Pressure is force per unit area: 2.0 × 10⁻⁸ N ÷ 2.0 × 10⁻⁶ m² = 1.0 × 10⁻² Pa.', misconceptionId: 'pressure-area-slip' },
      { value: 'b', mistake: 'Used P/c for the reflecting surface', why: 'A reflected photon’s momentum is reversed, a change of 2h/λ, so the force is 2P/c.', misconceptionId: 'reflect-no-double' },
      { value: 'd', mistake: 'Took the reflecting surface’s pressure as I/c', why: 'The force on a mirror is 2P/c, so its pressure is 2I/c = 2.0 × 10⁻² Pa.', misconceptionId: 'reflect-no-double' },
    ],
  }),
  mcq(34, 'frequency-effect', 'board', {
    case: FILTERS,
    prompt: 'Which filters give a photocurrent?',
    options: [
      { id: 'a', text: 'The green and violet filters only' },
      { id: 'b', text: 'All three, since the beams are equally intense' },
      { id: 'c', text: 'All three, if the red light is left on for long enough' },
      { id: 'd', text: 'The green and violet filters, but each only after a delay while the electrons gather energy' },
    ],
    answer: 'a',
    hints: ['Compare each photon energy with the work function.'],
    working: [{ title: 'Compare', text: 'Emission needs hν ≥ φ₀ = 2.3 eV. Red photons (1.9 eV) fall short; green (2.6 eV) and violet (3.1 eV) photons are enough.' }],
    explanation: 'One photon frees one electron, so neither brightness nor time makes up for red photons that are too weak, and above the threshold emission starts at once.',
    errors: [
      { value: 'b', mistake: 'Let intensity make up for frequency', why: 'Each red photon has only 1.9 eV, less than 2.3 eV; more of them free no electrons.', misconceptionId: 'bright-enough-emits', key: true },
      { value: 'c', mistake: 'Let time make up for frequency', why: 'A photon’s energy is not stored up; a red photon cannot free an electron however long the light shines.', misconceptionId: 'long-exposure-emits' },
      { value: 'd', mistake: 'Expected a time lag', why: 'Each green or violet photon hands its energy to one electron at once, so emission starts within about 10⁻⁹ s.', misconceptionId: 'time-lag' },
    ],
  }, BOARD),
  mcq(35, 'einstein-equation', 'board', {
    case: FILTERS,
    prompt: 'What stopping potential does Ishaan find with the violet filter?',
    options: [
      { id: 'a', text: '0.8 V' },
      { id: 'b', text: '3.1 V' },
      { id: 'c', text: '5.4 V' },
      { id: 'd', text: 'None: violet light frees no electrons from this emitter' },
    ],
    answer: 'a',
    hints: ['K_max = hν − φ₀, and eV₀ = K_max.'],
    working: [
      { title: 'Energy', text: 'K_max = 3.1 eV − 2.3 eV = 0.8 eV.' },
      { title: 'Potential', text: 'eV₀ = K_max, so V₀ = 0.8 V.' },
    ],
    explanation: 'With the energies in eV, the stopping potential in volts is the same number as K_max in eV.',
    errors: [
      { value: 'b', mistake: 'Took the whole photon energy as kinetic energy', why: 'The work function is spent freeing the electron: 3.1 − 2.3 = 0.8 eV is left.', misconceptionId: 'kmax-is-photon-energy', key: true },
      { value: 'c', mistake: 'Added the work function', why: 'The electron loses φ₀ in escaping; it does not gain it.', misconceptionId: 'kmax-adds-phi' },
      { value: 'd', mistake: 'Thought the violet light falls short', why: 'Violet photons carry 3.1 eV, more than the 2.3 eV needed; it is the red ones, of longer wavelength, that fall short.', misconceptionId: 'shorter-wavelength-fails' },
    ],
  }, BOARD),
  mcq(36, 'photocurrent', 'board', {
    case: FILTERS,
    prompt: 'Ishaan now makes the green beam twice as intense, keeping its colour. What happens?',
    options: [
      { id: 'a', text: 'The saturation current doubles, and the stopping potential stays at 0.3 V' },
      { id: 'b', text: 'The saturation current doubles, and the stopping potential doubles to 0.6 V' },
      { id: 'c', text: 'Neither changes: the saturation current and the stopping potential (0.3 V) stay the same' },
      { id: 'd', text: 'The saturation current stays the same, and the stopping potential doubles to 0.6 V' },
    ],
    answer: 'a',
    hints: ['Intensity sets how many photons arrive each second; the colour sets the energy of each.'],
    working: [
      { title: 'Current', text: 'Twice as many photons a second free twice as many electrons, so the saturation current doubles.' },
      { title: 'Stopping potential', text: 'Each electron still gets one 2.6 eV photon: K_max = 2.6 − 2.3 = 0.3 eV, so V₀ stays 0.3 V.' },
    ],
    explanation: 'Brighter light of one colour gives more photoelectrons, not faster ones.',
    errors: [
      { value: 'b', mistake: 'Let the intensity raise the stopping potential', why: 'V₀ measures K_max = hν − φ₀, which has no intensity in it.', misconceptionId: 'stopping-depends-intensity', key: true },
      { value: 'c', mistake: 'Left the current unchanged', why: 'More photons a second free more electrons a second, so the saturation current rises in proportion.', misconceptionId: 'intensity-no-current-effect' },
      { value: 'd', mistake: 'Swapped what the intensity changes', why: 'Intensity changes the current, not the stopping potential.', misconceptionId: 'stopping-depends-intensity' },
    ],
  }, BOARD),
];
