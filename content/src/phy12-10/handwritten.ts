import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-10 (plan 2A Task 4): qualitative MCQs and assertion–reason items, Huygens proofs in
 * order, and long answers in the CBSE layout with marks per point. YDSE items in CBSE form use the final expression
 * only; the YDSE derivation in order is entrance form. Polarisation and Brewster items are entrance form and carry
 * no cbse12. Original wording (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
const MAIN_NEET: ExamTag[] = ['jee-main', 'neet'];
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

/** Phase B W6: the case study shared by hw:phy12-10:37 to :39. */
const LASER = {
  id: 'cs-laser-fringes',
  title: 'Fringes from a laser pointer',
  text: 'A school physics club sends the beam of a green laser of wavelength 520 nm through two narrow slits 0.5 mm apart. Bright and dark fringes form on a wall 2 m beyond the slits.',
};

export const handwritten: Question[] = [
  mcq(1, 'wavefront', 'foundation', {
    prompt: 'A small lamp sits at the focus of a concave mirror. Which describes the wavefront that leaves the mirror after reflection?',
    options: [
      { id: 'a', text: 'Plane' },
      { id: 'b', text: 'Spherical, diverging from the lamp' },
      { id: 'c', text: 'Spherical, converging to the focus' },
      { id: 'd', text: 'Cylindrical' },
    ],
    answer: 'a',
    hints: ['Where do rays from the focus go after reflection from a concave mirror?'],
    working: [{ title: 'Rays', text: 'Rays from F leave the mirror parallel to the axis; wavefronts at right angles to parallel rays are plane.' }],
    explanation: 'The mirror turns the diverging spherical wavefront from F into a plane one.',
    errors: [
      { value: 'b', mistake: 'Ignored the mirror', why: 'Before the mirror the wavefront diverges; after it the rays are parallel.', misconceptionId: 'wavefront-shape-fixed', key: true },
      { value: 'c', mistake: 'Reversed the light', why: 'Converging to F is what happens to a plane wave arriving at the mirror.', misconceptionId: 'wavefront-shape-fixed' },
      { value: 'd', mistake: 'Took a line source', why: 'A small lamp is a point source.', misconceptionId: 'wavefront-shape-fixed' },
    ],
  }),
  ar(2, 'wavefront', {
    assertion: 'A ray of light is always at right angles to the wavefront.',
    reason: 'The energy of a wave travels in a direction perpendicular to its wavefront.',
    answer: 'A',
    hints: ['What does a ray show?'],
    working: [{ title: 'Judge each', text: 'Both are true. A ray marks the direction in which energy travels, which is perpendicular to the wavefront, so R explains A.' }],
    explanation: 'Plane wavefronts have parallel rays; spherical ones have radial rays.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'A ray is the path of the energy, so R is exactly why A holds.', misconceptionId: 'ray-along-wavefront' }],
  }),
  mcq(3, 'wavefront', 'practice', {
    prompt: 'In Huygens’ construction, how is the new position of a wavefront found a time t later?',
    options: [
      { id: 'a', text: 'Draw wavelets of radius vt from points on the old wavefront and take their forward common tangent' },
      { id: 'b', text: 'Draw wavelets of radius vt and take both the forward and the backward tangents' },
      { id: 'c', text: 'Draw wavelets of radius 2vt and take their forward common tangent' },
      { id: 'd', text: 'Move each point of the wavefront a distance vt along the wavefront' },
    ],
    answer: 'a',
    hints: ['The wavelets travel at the speed of the wave.'],
    working: [{ title: 'Construction', text: 'Each point sends a wavelet at speed v; after time t its radius is vt; the forward envelope is the new wavefront.' }],
    explanation: 'Huygens left out the backward envelope; the full wave theory shows there is no backwave.',
    errors: [
      { value: 'b', mistake: 'Kept a backwave', why: 'Only the forward envelope is the new wavefront.', misconceptionId: 'backwave-exists', key: true },
      { value: 'c', mistake: 'Gave the wavelets the wrong speed', why: 'Wavelets travel at the wave’s own speed v.', misconceptionId: 'wavelets-slower' },
      { value: 'd', mistake: 'Moved the points along the wavefront', why: 'Energy travels at right angles to the wavefront, not along it.', misconceptionId: 'ray-along-wavefront' },
    ],
  }),
  ar(4, 'huygens-refraction', {
    assertion: 'The wave theory of light predicts that light travels more slowly in water than in air.',
    reason: 'In Huygens’ construction, a ray bends towards the normal only if the wavelet in the second medium grows more slowly than the incident wavefront advances.',
    answer: 'A',
    hints: ['Compare AE = v₂t with BC = v₁t when r < i.'],
    working: [{ title: 'Judge each', text: 'Both are true. sin i/sin r = v₁/v₂, so r < i needs v₂ < v₁; that is the prediction in A.' }],
    explanation: 'Measurement later confirmed the wave model’s prediction.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The construction is exactly what leads to the prediction.', misconceptionId: 'corpuscular-faster' }],
  }),
  ar(5, 'huygens-refraction', {
    assertion: 'The frequency of light does not change when it passes from air into glass.',
    reason: 'The wavelength of light in glass is greater than in air.',
    answer: 'C',
    hints: ['Use v = νλ with v = c/n.'],
    working: [{ title: 'Judge each', text: 'A is true: the frequency is fixed by the source. R is false: v falls by n at the same ν, so λ falls to λ/n.' }],
    explanation: 'In glass the speed and the wavelength both fall by the factor n.',
    errors: [{ value: 'A', mistake: 'Accepted the wrong reason', why: 'The wavelength in glass is shorter, not longer.', misconceptionId: 'wavelength-multiplied' }],
  }),
  mcq(6, 'huygens-refraction', 'foundation', {
    prompt: 'Which measurement decided between the particle (corpuscular) and the wave models of light?',
    options: [
      { id: 'a', text: 'The speed of light in water, found to be less than in air' },
      { id: 'b', text: 'The speed of light in water, found to be greater than in air' },
      { id: 'c', text: 'The frequency of light in water, found to be less than in air' },
      { id: 'd', text: 'The angle of reflection, found to equal the angle of incidence' },
    ],
    answer: 'a',
    hints: ['The two models agree on reflection but predict opposite speeds in a denser medium.'],
    working: [{ title: 'Predictions', text: 'Particles: faster in water. Waves: slower. Measurement: slower, so the wave model fits.' }],
    explanation: 'Both models give the law of reflection, so reflection cannot decide.',
    errors: [
      { value: 'b', mistake: 'Gave the particle model’s prediction', why: 'Light was measured to be slower in water.', misconceptionId: 'corpuscular-faster', key: true },
      { value: 'c', mistake: 'Thought the frequency changes', why: 'The frequency is the same in every medium.', misconceptionId: 'frequency-changes' },
      { value: 'd', mistake: 'Chose reflection', why: 'Both models explain the law of reflection.', misconceptionId: 'corpuscular-faster' },
    ],
  }),
  order(7, 'huygens-refraction', 3, {
    prompt: 'Put the steps of the Huygens proof of Snell’s law in order.',
    items: [
      { id: 'wavefront', text: 'A plane wavefront AB meets the surface at angle i, with A touching it first.' },
      { id: 'times', text: 'In time t the edge B travels BC = v₁t, while the wavelet from A grows to radius AE = v₂t in medium 2.' },
      { id: 'tangent', text: 'The tangent CE from C to the wavelet is the refracted wavefront, at angle r.' },
      { id: 'sines', text: 'In triangles ABC and AEC, sin i = BC/AC and sin r = AE/AC.' },
      { id: 'snell', text: 'Dividing gives sin i/sin r = v₁/v₂ = n₂/n₁.' },
    ],
    answer: ['wavefront', 'times', 'tangent', 'sines', 'snell'],
    hints: ['Start from the incident wavefront; end with the ratio of sines.'],
    working: [{ title: 'Order', text: 'Incident wavefront, the two distances in the same time, the refracted wavefront, the sines, the ratio.' }],
    explanation: 'Each step earns its own part of the 3 marks, with the labelled figure.',
    errors: [{ value: 'sines', mistake: 'Wrote the sines before constructing CE', why: 'The angle r is defined by the refracted wavefront CE, so CE must be drawn first.', misconceptionId: 'huygens-ratio-inverted' }],
  }),
  order(8, 'huygens-reflection', 2, {
    prompt: 'Put the steps of the Huygens proof of the law of reflection in order.',
    items: [
      { id: 'incident', text: 'A plane wavefront AB meets the mirror at angle i, with A on the mirror.' },
      { id: 'wavelet', text: 'While B travels BC = vt to the mirror, the wavelet from A grows to AE = vt.' },
      { id: 'tangent', text: 'The tangent CE from C to this wavelet is the reflected wavefront.' },
      { id: 'congruent', text: 'Right triangles EAC and BAC share AC and have AE = BC, so they are congruent.' },
      { id: 'equal', text: 'Hence the angle of incidence equals the angle of reflection.' },
    ],
    answer: ['incident', 'wavelet', 'tangent', 'congruent', 'equal'],
    hints: ['The wave stays in one medium, so its speed does not change.'],
    working: [{ title: 'Order', text: 'Incident wavefront, equal distances, reflected wavefront, congruence, i = r.' }],
    explanation: 'The congruence is the step examiners look for.',
    errors: [{ value: 'congruent', mistake: 'Claimed congruence before AE = BC', why: 'The congruence needs AE = BC, which comes from the equal speeds.', misconceptionId: 'reflection-congruence-wrong' }],
  }),
  ar(9, 'coherence', {
    assertion: 'Two independent sodium lamps placed side by side cannot produce a sustained interference pattern.',
    reason: 'The light from an ordinary lamp changes its phase abruptly and at random, roughly every 10⁻¹⁰ s.',
    answer: 'A',
    hints: ['What must stay constant for the fringes to stay put?'],
    working: [{ title: 'Judge each', text: 'Both are true. The random phase jumps of each lamp mean their phase difference is never constant, so the pattern cannot be sustained.' }],
    explanation: 'Coherent sources are made by deriving both from one source.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The random phase changes are why the two lamps are incoherent.', misconceptionId: 'incoherent-interfere' }],
  }),
  mcq(10, 'coherence', 'practice', {
    prompt: 'Which condition is essential for a sustained interference pattern from two sources?',
    options: [
      { id: 'a', text: 'A constant phase difference between the sources' },
      { id: 'b', text: 'Exactly equal brightness, whatever their phases' },
      { id: 'c', text: 'Different frequencies' },
      { id: 'd', text: 'Sources far apart compared with the screen distance' },
    ],
    answer: 'a',
    hints: ['What makes the bright and dark places stay where they are?'],
    working: [{ title: 'Coherence', text: 'Only a fixed phase difference keeps each point’s path-plus-phase condition fixed in time.' }],
    explanation: 'Equal amplitudes improve the contrast, but without coherence there are no steady fringes at all.',
    errors: [
      { value: 'b', mistake: 'Took equal brightness for coherence', why: 'Equal amplitudes only make the dark fringes darker.', misconceptionId: 'coherent-means-equal', key: true },
      { value: 'c', mistake: 'Chose different frequencies', why: 'Different frequencies drift in and out of step.', misconceptionId: 'incoherent-interfere' },
      { value: 'd', mistake: 'Chose widely spaced sources', why: 'A large d makes β = λD/d too small to see.', misconceptionId: 'incoherent-interfere' },
    ],
  }),
  ar(11, 'superposition', {
    assertion: 'Interference of light is consistent with the conservation of energy.',
    reason: 'The energy missing from the dark fringes appears in the bright fringes.',
    answer: 'A',
    hints: ['What is the average of 4I₀cos²(φ/2) across the pattern?'],
    working: [{ title: 'Judge each', text: 'Both are true. The average intensity is 2I₀, what the two sources give separately; energy is only redistributed, as R says.' }],
    explanation: 'Interference moves energy around; it never destroys it.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The redistribution in R is exactly how energy is conserved.', misconceptionId: 'energy-destroyed' }],
  }),
  mcq(12, 'coherence', 'practice', {
    prompt: 'In Young’s experiment one of the two slits is covered with an opaque card. What is seen on the screen?',
    options: [
      { id: 'a', text: 'The two-slit fringes disappear; the open slit gives a broad, fainter patch of light' },
      { id: 'b', text: 'The same fringes, only fainter' },
      { id: 'c', text: 'The fringes become twice as wide' },
      { id: 'd', text: 'The screen goes completely dark' },
    ],
    answer: 'a',
    hints: ['Two-slit interference needs a wave from each slit.'],
    working: [{ title: 'One wave', text: 'With one slit there is nothing to interfere with; only the open slit’s broad diffraction pattern remains.' }],
    explanation: 'The fringes come from two coherent waves overlapping.',
    errors: [
      { value: 'b', mistake: 'Kept the fringes', why: 'Without a second wave there is no interference.', misconceptionId: 'one-slit-fringes', key: true },
      { value: 'c', mistake: 'Thought d changes', why: 'There is no longer a slit separation: one slit gives no two-slit fringes.', misconceptionId: 'one-slit-fringes' },
      { value: 'd', mistake: 'Thought the light is blocked', why: 'The open slit still lights the screen.', misconceptionId: 'one-slit-fringes' },
    ],
  }),
  mcq(13, 'ydse', 'practice', {
    prompt: 'In Young’s experiment, which single change doubles the fringe width?',
    options: [
      { id: 'a', text: 'Doubling the distance from the slits to the screen' },
      { id: 'b', text: 'Doubling the slit separation' },
      { id: 'c', text: 'Halving the wavelength' },
      { id: 'd', text: 'Doubling the brightness of the source' },
    ],
    answer: 'a',
    hints: ['β = λD/d.'],
    working: [{ title: 'Formula', text: '$\\beta = \\lambda D/d$: doubling D doubles β; doubling d or halving λ halves it.' }],
    explanation: 'Brightness changes the contrast of the fringes, not their spacing.',
    errors: [
      { value: 'b', mistake: 'Took β as proportional to d', why: 'β is inversely proportional to d.', misconceptionId: 'fringe-d-D-swapped', key: true },
      { value: 'c', mistake: 'Reversed the effect of λ', why: 'β is proportional to λ: halving λ halves β.', misconceptionId: 'fringe-d-D-swapped' },
      { value: 'd', mistake: 'Thought brightness spreads the fringes', why: 'β does not depend on intensity.', misconceptionId: 'fringes-unequal' },
    ],
  }),
  ar(14, 'fringe-pattern', {
    assertion: 'When Young’s experiment is done with white light, the central fringe is white.',
    reason: 'At the centre the path difference is zero for every wavelength.',
    answer: 'A',
    hints: ['Which colours are bright where Δ = 0?'],
    working: [{ title: 'Judge each', text: 'Both are true. Every colour has a bright fringe where Δ = 0, so all of them add to white at the centre.' }],
    explanation: 'Away from the centre the colours have different β and separate.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Zero path difference for all colours is exactly why the centre is white.', misconceptionId: 'white-centre-coloured' }],
  }),
  mcq(15, 'fringe-pattern', 'practice', {
    prompt: 'A Young’s double-slit set-up is moved from air into water, with nothing else changed. What happens to the fringes?',
    options: [
      { id: 'a', text: 'They become narrower' },
      { id: 'b', text: 'They become wider' },
      { id: 'c', text: 'They stay exactly the same' },
      { id: 'd', text: 'They disappear' },
    ],
    answer: 'a',
    hints: ['What happens to the wavelength of light in water?'],
    working: [{ title: 'Wavelength', text: 'λ becomes λ/n in water, so β = λD/d becomes β/n: narrower.' }],
    explanation: 'The sources stay coherent, so the fringes remain, closer together.',
    errors: [
      { value: 'b', mistake: 'Multiplied by n', why: 'The wavelength in water is shorter, so β is smaller.', misconceptionId: 'medium-increases-beta', key: true },
      { value: 'c', mistake: 'Ignored the medium', why: 'β depends on the wavelength in the medium.', misconceptionId: 'medium-no-effect' },
      { value: 'd', mistake: 'Thought water destroys coherence', why: 'Both slits are still lit by the same source.', misconceptionId: 'medium-no-effect' },
    ],
  }),
  ar(16, 'central-maximum', {
    assertion: 'In single-slit diffraction the central maximum is twice as wide as each secondary maximum.',
    reason: 'The first minima lie at θ = ±λ/a, and further minima are spaced λ/a apart.',
    answer: 'A',
    hints: ['Where does the central maximum begin and end?'],
    working: [{ title: 'Judge each', text: 'Both are true. The central maximum spans −λ/a to +λ/a, an angle 2λ/a, while each secondary maximum spans λ/a between neighbouring minima.' }],
    explanation: 'This is the qualitative fact CBSE expects about the central maximum.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The positions of the minima are what fix the widths.', misconceptionId: 'central-same-as-secondary' }],
  }),
  mcq(17, 'single-slit', 'practice', {
    prompt: 'How does a single-slit diffraction pattern differ from a Young’s double-slit pattern made with very narrow slits?',
    options: [
      { id: 'a', text: 'Its secondary maxima grow fainter quickly away from the centre, while the double-slit fringes are nearly equally bright' },
      { id: 'b', text: 'Its bands are all of equal width, like the double-slit fringes' },
      { id: 'c', text: 'It has no central maximum' },
      { id: 'd', text: 'It needs two coherent sources, like the double-slit pattern' },
    ],
    answer: 'a',
    hints: ['Compare the brightness and the widths of the bands in the two patterns.'],
    working: [{ title: 'Compare', text: 'Single slit: a wide bright centre, then fading secondary maxima. Double slit: equally spaced, nearly equally bright fringes.' }],
    explanation: 'Diffraction comes from wavelets across one opening; interference from two separate sources.',
    errors: [
      { value: 'b', mistake: 'Thought the bands are equal', why: 'The central maximum is twice as wide as the others.', misconceptionId: 'secondary-equal', key: true },
      { value: 'c', mistake: 'Missed the central maximum', why: 'The brightest band is the central one at θ = 0.', misconceptionId: 'secondary-equal' },
      { value: 'd', mistake: 'Thought diffraction needs two sources', why: 'One opening is enough: every part of it sends wavelets.', misconceptionId: 'diffraction-needs-two' },
    ],
  }),
  ar(18, 'single-slit', {
    assertion: 'We notice sound bending round a doorway every day, but rarely notice light doing so.',
    reason: 'The wavelength of light is very much smaller than the size of a doorway, while that of sound is comparable to it.',
    answer: 'A',
    hints: ['The spread of a diffraction pattern goes as λ/a.'],
    working: [{ title: 'Judge each', text: 'Both are true. With λ/a tiny for light the spreading is too small to see; for sound λ/a is large.' }],
    explanation: 'Diffraction is a property of all waves; it shows only when λ is not tiny compared with the opening.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The ratio λ/a is what decides how much a wave spreads.', misconceptionId: 'diffraction-needs-two' }],
  }),
  long(19, 'wavefront', 'medium', {
    prompt: 'Define a wavefront and state Huygens’ principle. (2 marks)',
    hints: ['A wavefront is about phase.', 'Huygens’ principle has two parts.'],
    working: [{ title: 'Points', text: 'Definition of a wavefront, secondary wavelets, the forward envelope, a sketch.' }],
    explanation: 'Each of the two parts of the principle earns a mark.',
    model: [
      { text: 'Wavefront: the locus of all points that oscillate in the same phase.', marks: 0.5 },
      { text: 'Each point on a wavefront acts as a source of secondary wavelets spreading with the speed of the wave.', marks: 0.5 },
      { text: 'The forward envelope (common tangent) of these wavelets gives the wavefront at a later time.', marks: 0.5 },
      { text: 'Sketch of a plane or spherical wavefront with wavelets and the new wavefront, rays at right angles.', marks: 0.5 },
    ],
  }),
  long(20, 'huygens-refraction', 'complex', {
    prompt: 'Use Huygens’ principle to verify the laws of refraction for a plane wave passing from a rarer to a denser medium. Draw a labelled diagram. (3 marks)',
    hints: ['BC = v₁t and AE = v₂t in the same time.', 'Use the right triangles ABC and AEC.'],
    working: [{ title: 'Points', text: 'Figure, the construction, the sines, the ratio, the second law.' }],
    explanation: 'The labelled figure is worth a full mark on its own.',
    model: [
      { text: 'Labelled figure: incident wavefront AB, surface, BC = v₁t, wavelet AE = v₂t, refracted wavefront CE, angles i and r.', marks: 1 },
      { text: 'From triangle ABC: sin i = BC/AC = v₁t/AC; from triangle AEC: sin r = AE/AC = v₂t/AC.', marks: 0.5 },
      { text: 'Dividing: sin i/sin r = v₁/v₂ = a constant, n₂₁ (Snell’s law).', marks: 0.5 },
      { text: 'Since v₂ < v₁ in the denser medium, r < i: the ray bends towards the normal.', marks: 0.5 },
      { text: 'The incident ray, the refracted ray and the normal lie in the same plane (the plane of the figure).', marks: 0.5 },
    ],
  }),
  long(21, 'huygens-reflection', 'complex', {
    prompt: '(a) Using Huygens’ construction, show that the angle of incidence equals the angle of reflection for a plane wave falling on a plane mirror. Draw a labelled diagram. (3) (b) (i) Sketch the wavefront of light from a point source close to it, and far from it. (ii) What happens to a plane wavefront that passes through a thin convex lens? (2) (5 marks)',
    hints: ['(a) The wave stays in one medium, so AE = BC.', '(b)(ii) Which part of the wavefront goes through the most glass?'],
    working: [{ title: 'Points', text: 'The reflection construction and congruence; wavefront shapes; the lens.' }],
    explanation: 'Part (a) earns its marks for the figure, the equal distances and the congruence.',
    model: [
      { text: '(a) Labelled figure: incident wavefront AB, mirror MN, BC = vt, wavelet AE = vt, reflected wavefront CE, angles i and r.', marks: 1 },
      { text: '(a) Triangles EAC and BAC are right-angled, share the hypotenuse AC and have AE = BC.', marks: 1 },
      { text: '(a) So the triangles are congruent and i = r.', marks: 1 },
      { text: '(b)(i) Close to the source: spherical wavefronts; far away: nearly plane, with rays at right angles.', marks: 1 },
      { text: '(b)(ii) The thick centre holds back the middle of the wavefront most, so it comes out curved, a spherical wavefront closing in on the focus.', marks: 1 },
    ],
  }),
  long(22, 'coherence', 'medium', {
    prompt: 'What are coherent sources? Why do two independent lamps not give a steady interference pattern, and how did Young obtain coherent sources? (2 marks)',
    hints: ['Coherence is about phase.'],
    working: [{ title: 'Points', text: 'Definition, the reason, Young’s method.' }],
    explanation: '“Write two…” style answers earn marks per point.',
    model: [
      { text: 'Coherent sources: sources whose phase difference stays constant in time (same frequency).', marks: 0.5 },
      { text: 'An ordinary lamp changes its phase at random about every 10⁻¹⁰ s, so two lamps have no constant phase difference.', marks: 0.5 },
      { text: 'The pattern then shifts too fast to see and the intensities simply add.', marks: 0.5 },
      { text: 'Young lit two pinholes from a single small source, so any phase change reached both together.', marks: 0.5 },
    ],
  }),
  long(23, 'ydse', 'complex', {
    prompt: '(a) State the conditions, in terms of path difference, for a bright and for a dark fringe in Young’s double-slit experiment. (1) (b) Write the expression for the fringe width and use it to give two changes that make the fringes wider. (2) (c) The slits are 0.40 mm apart, the screen is 1.2 m away and the light has wavelength 500 nm. How far from the central bright fringe is the third bright fringe? (2) (5 marks)',
    hints: ['(b) No derivation is needed: β = λD/d.', '(c) The third bright fringe is 3β from the centre.'],
    working: [{ title: 'Numerical', text: '$\\beta = \\dfrac{500\\times10^{-9}\\times1.2}{0.40\\times10^{-3}} = 1.5\\times10^{-3}\\,\\text{m}$; $y_3 = 3\\beta = 4.5\\,\\text{mm}$' }],
    explanation: 'CBSE asks for the final expression only, so part (b) needs no derivation.',
    model: [
      { text: '(a) Bright: path difference nλ (n = 0, 1, 2, …).', marks: 0.5 },
      { text: '(a) Dark: path difference (n + ½)λ.', marks: 0.5 },
      { text: '(b) β = λD/d.', marks: 1 },
      { text: '(b) Any two: use light of longer wavelength; move the screen further away; bring the slits closer together.', marks: 1 },
      { text: '(c) y₃ = 3λD/d with values substituted in metres.', marks: 1 },
      { text: '(c) y₃ = 4.5 × 10⁻³ m = 4.5 mm (with unit).', marks: 1 },
    ],
  }),
  long(24, 'single-slit', 'medium', {
    prompt: 'Describe the diffraction pattern produced by a single narrow slit lit by a parallel beam of monochromatic light, giving the angular positions of the minima. How does the central maximum change if the slit is made narrower? (3 marks)',
    hints: ['Name the central maximum, the minima and the secondary maxima.'],
    working: [{ title: 'Points', text: 'Central maximum, minima, secondary maxima, intensity, the change.' }],
    explanation: 'An intensity–angle sketch earns credit alongside the description.',
    model: [
      { text: 'A broad, bright central maximum at θ = 0.', marks: 0.5 },
      { text: 'Minima (zero intensity) at θ ≈ nλ/a, n = ±1, ±2, ….', marks: 0.5 },
      { text: 'Secondary maxima between the minima, near θ ≈ (n + ½)λ/a.', marks: 0.5 },
      { text: 'The secondary maxima grow fainter with n (sketch of intensity against θ).', marks: 0.5 },
      { text: 'The central maximum is twice as wide as each secondary maximum.', marks: 0.5 },
      { text: 'A narrower slit (smaller a) makes the central maximum wider.', marks: 0.5 },
    ],
  }),
  long(25, 'single-slit', 'medium', {
    prompt: 'Write two differences between the interference pattern in Young’s experiment and the diffraction pattern of a single slit. (2 marks)',
    hints: ['Compare the widths and the brightness of the bands.'],
    working: [{ title: 'Points', text: 'Two differences, each stated for both patterns.' }],
    explanation: '“Write two” means exactly two points; each must describe both patterns.',
    model: [
      { text: 'Interference fringes are all of equal width; in diffraction the central maximum is twice as wide as the others.', marks: 1 },
      { text: 'Interference bright fringes are of nearly equal intensity; diffraction secondary maxima fall off rapidly in intensity.', marks: 1 },
    ],
  }),
  long(26, 'fringe-pattern', 'medium', {
    prompt: 'What happens to the interference pattern in Young’s experiment when (a) the whole apparatus is immersed in a liquid of refractive index n, (b) the monochromatic source is replaced by white light, (c) the slit separation is increased? Give a reason each time. (3 marks)',
    hints: ['Start from β = λD/d each time.'],
    working: [{ title: 'Points', text: 'Each change with its reason.' }],
    explanation: 'Each part earns half a mark for the effect and half for the reason.',
    model: [
      { text: '(a) The fringes become narrower: β/n.', marks: 0.5 },
      { text: '(a) Because the wavelength in the liquid is λ/n.', marks: 0.5 },
      { text: '(b) The central fringe is white, with a few coloured fringes either side.', marks: 0.5 },
      { text: '(b) Because Δ = 0 at the centre for every colour, while each colour has its own β elsewhere.', marks: 0.5 },
      { text: '(c) The fringes become narrower.', marks: 0.5 },
      { text: '(c) Because β = λD/d is inversely proportional to d.', marks: 0.5 },
    ],
  }),
  order(
    27,
    'ydse',
    4,
    {
      prompt: 'Entrance form: put the steps of the derivation of the fringe width in Young’s experiment in order.',
      items: [
        { id: 'squares', text: 'For a point P at height y, (S₂P)² − (S₁P)² = 2yd.' },
        { id: 'difference', text: 'So S₂P − S₁P = 2yd/(S₂P + S₁P).' },
        { id: 'approx', text: 'With D much larger than d and y, S₂P + S₁P ≈ 2D, so the path difference is yd/D.' },
        { id: 'bright', text: 'Bright fringes where yd/D = nλ, that is y = nλD/d.' },
        { id: 'width', text: 'Neighbouring bright fringes are β = λD/d apart.' },
      ],
      answer: ['squares', 'difference', 'approx', 'bright', 'width'],
      hints: ['Begin with the two distances from the slits to P.'],
      working: [{ title: 'Order', text: 'Difference of squares, the path difference, the approximation, the bright condition, the width.' }],
      explanation: 'CBSE 2026-27 needs only the final expression; entrance problems sometimes test the steps.',
      errors: [{ value: 'approx', mistake: 'Made the approximation before the exact difference', why: 'The approximation S₂P + S₁P ≈ 2D is applied to the exact expression from the difference of squares.', misconceptionId: 'fringe-d-D-swapped' }],
    },
    ENTRANCE,
  ),
  mcq(
    28,
    'polarisation',
    'entrance',
    {
      prompt: 'Which observation shows that light waves are transverse?',
      options: [
        { id: 'a', text: 'Light can be polarised by a polaroid' },
        { id: 'b', text: 'Light shows interference fringes' },
        { id: 'c', text: 'Light is diffracted by a narrow slit' },
        { id: 'd', text: 'Light travels in a vacuum' },
      ],
      answer: 'a',
      hints: ['Which of these could a longitudinal wave such as sound also do?'],
      working: [{ title: 'Transverse', text: 'Interference and diffraction happen for sound too; only a transverse wave has a direction of vibration across its path for a polaroid to select.' }],
      explanation: 'Polarisation is special to transverse waves.',
      errors: [
        { value: 'b', mistake: 'Chose interference', why: 'Longitudinal waves interfere too.', misconceptionId: 'longitudinal-polarised', key: true },
        { value: 'c', mistake: 'Chose diffraction', why: 'Sound diffracts round doorways.', misconceptionId: 'longitudinal-polarised' },
        { value: 'd', mistake: 'Chose travel in a vacuum', why: 'That shows light needs no medium, not that it is transverse.', misconceptionId: 'longitudinal-polarised' },
      ],
    },
    ENTRANCE,
  ),
  ar(
    29,
    'polarisation',
    {
      assertion: 'Sound waves in air cannot be polarised.',
      reason: 'Sound waves in air are longitudinal.',
      answer: 'A',
      hints: ['Polarisation selects a direction of vibration across the path of the wave.'],
      working: [{ title: 'Judge each', text: 'Both are true. In a longitudinal wave the vibration is along the path, so there is no transverse direction to select.' }],
      explanation: 'This is why polarisation, not interference, proves light is transverse.',
      errors: [{ value: 'B', mistake: 'Missed the link', why: 'Being longitudinal is exactly why sound cannot be polarised.', misconceptionId: 'longitudinal-polarised' }],
    },
    ENTRANCE,
  ),
  mcq(
    30,
    'brewster',
    'entrance',
    {
      prompt: 'Unpolarised light falls on glass at Brewster’s angle. What is the angle between the reflected ray and the refracted ray?',
      options: [
        { id: 'a', text: '90°' },
        { id: 'b', text: '0°: they lie along the same line' },
        { id: 'c', text: '180°' },
        { id: 'd', text: 'Equal to Brewster’s angle' },
      ],
      answer: 'a',
      hints: ['Use tan i_B = n together with Snell’s law.'],
      working: [{ title: 'Brewster', text: 'tan i_B = n and sin i_B = n sin r give sin r = cos i_B, so i_B + r = 90° and the two rays are at right angles.' }],
      explanation: 'At this angle the reflected light is completely polarised.',
      errors: [
        { value: 'b', mistake: 'Put the rays on one line', why: 'The reflected ray goes back into air, the refracted ray into glass; at i_B they are perpendicular.', misconceptionId: 'brewster-angle-sum', key: true },
        { value: 'c', mistake: 'Thought the rays are opposite', why: 'i_B + r = 90°, so the rays are at 90° to each other.', misconceptionId: 'brewster-angle-sum' },
        { value: 'd', mistake: 'Took r equal to i_B', why: 'The ray bends towards the normal in the glass.', misconceptionId: 'brewster-r-equals-i' },
      ],
    },
    MAIN_NEET,
  ),
  mcq(
    31,
    'polarisation',
    'entrance',
    {
      prompt: 'Unpolarised light of intensity I₀ falls on two crossed polaroids. A third polaroid is placed between them with its axis at 45° to each. What intensity emerges?',
      options: [
        { id: 'a', text: 'I₀/8' },
        { id: 'b', text: 'I₀/4' },
        { id: 'c', text: 'zero' },
        { id: 'd', text: 'I₀/2' },
      ],
      answer: 'a',
      hints: ['Half through the first; then cos² 45° twice.'],
      working: [{ title: 'Malus', text: '$\\dfrac{I_0}{2}\\cos^2 45^\\circ\\cos^2 45^\\circ = \\dfrac{I_0}{2}\\times\\dfrac12\\times\\dfrac12 = \\dfrac{I_0}{8}$' }],
      explanation: 'The middle polaroid turns the plane of polarisation, so the last one passes some light.',
      errors: [
        { value: 'b', mistake: 'Forgot the first polaroid halves unpolarised light', why: 'Start from I₀/2 after the first polaroid.', misconceptionId: 'malus-forgot-half', key: true },
        { value: 'c', mistake: 'Thought crossed polaroids always block the light', why: 'The middle polaroid changes the direction of polarisation reaching the last one.', misconceptionId: 'crossed-always-dark' },
        { value: 'd', mistake: 'Ignored the last two polaroids', why: 'Each later polaroid passes cos² of the angle between neighbouring axes.', misconceptionId: 'third-polaroid-ignored' },
      ],
    },
    ENTRANCE,
  ),
  mcq(
    32,
    'superposition',
    'entrance',
    {
      prompt: 'In a double-slit experiment the two slits give intensities in the ratio 4 : 1 at the screen. What is the ratio of the maximum to the minimum intensity in the fringes?',
      options: [
        { id: 'a', text: '9 : 1' },
        { id: 'b', text: '3 : 1' },
        { id: 'c', text: '5 : 3' },
        { id: 'd', text: '16 : 1' },
      ],
      answer: 'a',
      hints: ['Amplitudes are in the ratio of the square roots of the intensities.'],
      working: [{ title: 'Amplitudes', text: '$a_1 : a_2 = 2 : 1$, so $\\dfrac{I_{max}}{I_{min}} = \\dfrac{(2 + 1)^2}{(2 - 1)^2} = 9$' }],
      explanation: 'With unequal sources the dark fringes are not completely dark.',
      errors: [
        { value: 'b', mistake: 'Did not square the amplitude ratio', why: 'Intensity is amplitude squared.', misconceptionId: 'ratio-not-squared', key: true },
        { value: 'c', mistake: 'Added and subtracted intensities', why: 'Waves add by amplitude: use the square roots.', misconceptionId: 'intensities-not-amplitudes' },
        { value: 'd', mistake: 'Squared the intensity ratio', why: 'Square the amplitude ratio (a₁ + a₂)/(a₁ − a₂), not the intensity ratio.', misconceptionId: 'ratio-not-squared' },
      ],
    },
    ENTRANCE,
  ),
  // Phase B W6: one item of each new kind (integer, Statement I/II, match, multi-correct), then a case study of three
  // board MCQs. Only the case study is on the ladder (Mixed practice); the entrance kinds reach learners
  // through chapter tests and the JEE and NEET sectionals, which draw from every hand-written question.
  {
    ...common(33, 'ydse', 'medium', 'entrance', 4, ['jee-main']),
    kind: 'integer',
    prompt: 'In a Young’s double-slit experiment, light of wavelength 600 nm falls on two slits 0.3 mm apart, and the screen is 1.5 m from the slits. What is the distance between the third bright fringe on one side of the central bright fringe and the third bright fringe on the other side, in mm?',
    answer: 18,
    unit: 'mm',
    conventions: ['Give a whole number of millimetres.', 'The central bright fringe is the zeroth; the first bright fringe is the next one out.'],
    hints: ['Find the fringe width β = λD/d.', 'The third bright fringe on each side is 3β from the centre.'],
    working: [
      { title: 'Fringe width', text: '$\\beta = \\dfrac{\\lambda D}{d} = \\dfrac{600\\times10^{-9}\\,\\text{m} \\times 1.5\\,\\text{m}}{0.3\\times10^{-3}\\,\\text{m}} = 3\\times10^{-3}\\,\\text{m} = 3\\,\\text{mm}$' },
      { title: 'Two sides', text: 'Each third bright fringe is $3\\beta = 9\\,\\text{mm}$ from the centre, on opposite sides: $9 + 9 = 18\\,\\text{mm}$ apart.' },
    ],
    explanation: 'Bright fringes sit at y = nλD/d on both sides of the centre, so the two third fringes are 6β apart.',
    errors: [
      { value: 12, mistake: 'Counted the central fringe as the first', why: 'The central fringe is n = 0; the third bright fringe is at 3β, not 2β.', misconceptionId: 'counted-central-as-first' },
      { value: 9, mistake: 'Gave the distance from the centre to one of them', why: 'The two fringes are on opposite sides, 9 mm each from the centre.', misconceptionId: 'fringe-gap-count' },
      { value: 36, mistake: 'Took the fringe width as 2λD/d', why: '2λD/d is the width of a single slit’s central maximum; the double-slit fringe width is λD/d.', misconceptionId: 'beta-is-central-width' },
    ],
  },
  {
    ...common(34, 'fringe-pattern', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'statements',
    prompt: 'Read the two statements about the fringes in a Young’s double-slit experiment, then choose.',
    statements: [
      'Moving the whole apparatus from air into water, with nothing else changed, makes the fringes narrower.',
      'Moving the two slits further apart, with nothing else changed, makes the fringes wider.',
    ],
    answer: 'C',
    conventions: ['Water has refractive index greater than 1.'],
    hints: ['β = λD/d, with λ the wavelength in the medium between the slits and the screen.', 'How does β depend on d?'],
    working: [
      { title: 'Statement I', text: 'In water the wavelength is $\\lambda/n$, so $\\beta = \\dfrac{\\lambda D}{nd}$ is smaller. True.' },
      { title: 'Statement II', text: '$\\beta = \\dfrac{\\lambda D}{d}$ falls as $d$ grows: slits further apart give narrower fringes. False.' },
    ],
    explanation: 'The fringe width grows with λ and D and shrinks as d or the refractive index of the medium grows.',
    errors: [
      { value: 'A', mistake: 'Took the fringe width to grow with the slit separation', why: 'β = λD/d: d is in the denominator.', misconceptionId: 'fringe-d-direct' },
      { value: 'D', mistake: 'Multiplied the fringe width by n in water, and took it to grow with the slit separation', why: 'The wavelength in water is λ/n, so the fringes shrink to β/n. And β = λD/d has d in the denominator.', misconceptionId: 'medium-increases-beta' },
      { value: 'B', mistake: 'Thought the medium makes no difference', why: 'The fringe width uses the wavelength in the medium, which is λ/n in water.', misconceptionId: 'medium-no-effect' },
    ],
  },
  {
    ...common(35, 'superposition', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'match',
    prompt: 'Two coherent waves of wavelength λ, each of intensity I₀ alone, meet at points with the path differences in List I. Match each path difference with the resulting intensity in List II.',
    listI: [
      { id: 'A', text: 'λ' },
      { id: 'B', text: 'λ/2' },
      { id: 'C', text: 'λ/4' },
      { id: 'D', text: 'λ/3' },
    ],
    listII: [
      { id: '1', text: '2I₀' },
      { id: '2', text: 'I₀' },
      { id: '3', text: '4I₀' },
      { id: '4', text: '0' },
    ],
    options: [
      { id: 'a', pairs: { A: '4', B: '3', C: '1', D: '2' } },
      { id: 'b', pairs: { A: '3', B: '4', C: '1', D: '2' } },
      { id: 'c', pairs: { A: '3', B: '4', C: '2', D: '1' } },
      { id: 'd', pairs: { A: '1', B: '4', C: '3', D: '2' } },
    ],
    answer: 'b',
    conventions: ['The two waves arrive with equal amplitudes and start in phase at their sources.'],
    hints: ['Turn each path difference into a phase difference: φ = 2πΔ/λ.', 'Then I = 4I₀ cos²(φ/2).'],
    working: [
      { title: 'A and B', text: 'A: $\\varphi = 2\\pi$, so $I = 4I_0\\cos^2\\pi = 4I_0$. B: $\\varphi = \\pi$, so $I = 4I_0\\cos^2\\dfrac{\\pi}{2} = 0$.' },
      { title: 'C and D', text: 'C: $\\varphi = \\dfrac{\\pi}{2}$, so $I = 4I_0\\cos^2\\dfrac{\\pi}{4} = 2I_0$. D: $\\varphi = \\dfrac{2\\pi}{3}$, so $I = 4I_0\\cos^2\\dfrac{\\pi}{3} = 4I_0 \\times \\dfrac14 = I_0$.' },
    ],
    explanation: 'A–3, B–4, C–1, D–2. Waves add by amplitude, so the intensity runs from 4I₀ down to 0, not just between 2I₀ and 0.',
    errors: [
      { value: 'a', mistake: 'Made a half-wave path difference bright and a whole wave dark', why: 'A whole wavelength brings the waves back in step (bright); half a wavelength puts them in opposition (dark).', misconceptionId: 'half-wave-bright' },
      { value: 'c', mistake: 'Took I as 4I₀ cos(φ/2), not cos²', why: 'For D that gives 4I₀ × ½ = 2I₀; intensity goes as the square of the amplitude, giving I₀.', misconceptionId: 'intensity-not-squared' },
      { value: 'd', mistake: 'Took the quarter-wave path difference as fully bright', why: 'A quarter wave gives φ = π/2 and only 2I₀: full brightness needs a whole number of wavelengths.', misconceptionId: 'quarter-wave-bright' },
    ],
  },
  {
    ...common(36, 'central-maximum', 'complex', 'entrance', 4, ['jee-adv']),
    kind: 'multi',
    prompt: 'A parallel beam of light of wavelength 500 nm falls normally on a single slit 0.2 mm wide. The diffraction pattern is seen on a screen 2 m away. Which statements are correct?',
    options: [
      { id: 'a', text: 'The central maximum is 10 mm wide.' },
      { id: 'b', text: 'Halving the slit width would make the central maximum 5 mm wide.' },
      { id: 'c', text: 'With light of wavelength 400 nm, the central maximum would be narrower.' },
      { id: 'd', text: 'The central maximum is about twice as wide as each secondary maximum.' },
    ],
    answer: ['a', 'c', 'd'],
    conventions: ['Angles are small, so sin θ ≈ θ in radians.'],
    hints: ['The central maximum runs from the first minimum on one side, at θ = λ/a, to the first minimum on the other.', 'Its width is 2λD/a.'],
    working: [
      { title: 'Width', text: '$w = \\dfrac{2\\lambda D}{a} = \\dfrac{2 \\times 500\\times10^{-9}\\,\\text{m} \\times 2\\,\\text{m}}{0.2\\times10^{-3}\\,\\text{m}} = 1.0\\times10^{-2}\\,\\text{m} = 10\\,\\text{mm}$' },
      { title: 'Narrower slit', text: 'Halving $a$ doubles $w$, to 20 mm: a narrower slit spreads the light more.' },
      { title: 'Shorter wavelength', text: '$w \\propto \\lambda$: at 400 nm it is 8 mm, narrower.' },
      { title: 'Secondary maxima', text: 'Each secondary maximum lies between neighbouring minima λD/a apart, so it is 5 mm wide, half the central one.' },
    ],
    explanation: 'a, c and d are correct. The central maximum is 2λD/a wide, so it widens for a narrower slit or a longer wavelength.',
    errors: [
      { value: 'b', mistake: 'Thought a narrower slit gives a narrower central maximum', why: 'The width 2λD/a is inversely proportional to a: halving a doubles it, to 20 mm.', misconceptionId: 'narrow-slit-narrower' },
      { value: 'a', mistake: 'Took the width as λD/a', why: 'λD/a = 5 mm is the distance from the centre to the first minimum; the maximum spreads that far on both sides.', misconceptionId: 'central-half-width' },
      { value: 'd', mistake: 'Took the central maximum as wide as the others', why: 'The first minima are λD/a either side of the centre, but the later minima are only λD/a apart.', misconceptionId: 'central-same-as-secondary' },
    ],
  },
  mcq(
    37,
    'ydse',
    'board',
    {
      case: LASER,
      prompt: 'What is the fringe width on the wall?',
      options: [
        { id: 'a', text: '2.08 × 10⁻³ m' },
        { id: 'b', text: '4.16 × 10⁻³ m' },
        { id: 'c', text: '2.08 × 10⁻⁶ m' },
        { id: 'd', text: '1.3 × 10⁻¹⁰ m' },
      ],
      answer: 'a',
      hints: ['β = λD/d, with every length in metres.'],
      working: [{ title: 'Fringe width', text: '$\\beta = \\dfrac{\\lambda D}{d} = \\dfrac{520\\times10^{-9}\\,\\text{m} \\times 2\\,\\text{m}}{0.5\\times10^{-3}\\,\\text{m}} = 2.08\\times10^{-3}\\,\\text{m}$, about 2 mm' }],
      explanation: 'A fringe width of about 2 mm is easy to see and measure on a wall.',
      errors: [
        { value: 'b', mistake: 'Used 2λD/d', why: 'That is the form of a single slit’s central maximum; the double-slit fringe width is λD/d.', misconceptionId: 'beta-is-central-width', key: true },
        { value: 'c', mistake: 'Left the slit separation in millimetres', why: '0.5 mm is 0.5 × 10⁻³ m.', misconceptionId: 'mm-not-converted' },
        { value: 'd', mistake: 'Wrote the fringe width as λd/D', why: 'β = λD/d: the screen distance goes on top and the slit separation below.', misconceptionId: 'fringe-d-D-swapped' },
      ],
    },
    BOARD,
  ),
  mcq(
    38,
    'fringe-pattern',
    'board',
    {
      case: LASER,
      prompt: 'Which single change would make the fringes wider?',
      options: [
        { id: 'a', text: 'Moving the wall further from the slits' },
        { id: 'b', text: 'Using a pair of slits further apart' },
        { id: 'c', text: 'Using a blue laser in place of the green one' },
        { id: 'd', text: 'Filling the space between the slits and the wall with water' },
      ],
      answer: 'a',
      hints: ['β = λD/d: which change makes λD/d larger?'],
      working: [{ title: 'Each change', text: 'A larger $D$ makes $\\beta$ larger. A larger $d$, a shorter $\\lambda$ (blue), or water (wavelength $\\lambda/n$) each make $\\beta$ smaller.' }],
      explanation: 'Only moving the wall back widens the fringes; each of the other changes narrows them.',
      errors: [
        { value: 'b', mistake: 'Took the fringe width to grow with the slit separation', why: 'β = λD/d: slits further apart give narrower fringes.', misconceptionId: 'fringe-d-direct', key: true },
        { value: 'c', mistake: 'Thought a shorter wavelength gives wider fringes', why: 'Blue light has a shorter wavelength than green, and β is proportional to λ.', misconceptionId: 'fringe-lambda-inverted' },
        { value: 'd', mistake: 'Thought water widens the fringes', why: 'In water the wavelength is λ/n, so the fringes narrow to β/n.', misconceptionId: 'medium-increases-beta' },
      ],
    },
    BOARD,
  ),
  mcq(
    39,
    'coherence',
    'board',
    {
      case: LASER,
      prompt: 'The slits are taken away, and two separate green laser pointers of the same wavelength and brightness are aimed at the same patch of the wall. What is seen there?',
      options: [
        { id: 'a', text: 'An evenly lit patch with no steady fringes, about twice as bright as one pointer alone' },
        { id: 'b', text: 'Steady fringes like those from the two slits' },
        { id: 'c', text: 'Steady fringes, because the two pointers have the same colour and brightness' },
        { id: 'd', text: 'An evenly lit patch, only as bright as one pointer alone' },
      ],
      answer: 'a',
      hints: ['Do two separate sources keep a constant phase difference?', 'When the fringes wash out, how do the intensities combine?'],
      working: [{ title: 'Coherence', text: 'The phase difference between two separate lasers drifts randomly and very fast, so any fringe pattern shifts about far too quickly to see. On average the intensities simply add: $I_0 + I_0 = 2I_0$.' }],
      explanation: 'Young’s two slits are lit by one source, so they stay coherent; two independent sources do not.',
      errors: [
        { value: 'b', mistake: 'Expected two independent sources to interfere steadily', why: 'A steady pattern needs a constant phase difference, which separate sources do not keep.', misconceptionId: 'incoherent-interfere', key: true },
        { value: 'c', mistake: 'Took coherent to mean of equal colour and brightness', why: 'Coherent means a constant phase difference; the same colour and brightness are not enough.', misconceptionId: 'coherent-means-equal' },
        { value: 'd', mistake: 'Averaged the two intensities', why: 'With no steady interference the energies of the two beams add: 2I₀.', misconceptionId: 'incoherent-average' },
      ],
    },
    BOARD,
  ),
];
