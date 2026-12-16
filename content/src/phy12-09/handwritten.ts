import type { ArQuestion, ExamTag, LongQuestion, McqQuestion, OrderQuestion, Question } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Hand-written questions for XII-9 (plan 2A Task 4): qualitative MCQs and assertion–reason items, derivation steps
 * in order, and long answers in the CBSE layout with marks per point, plus entrance-form items. Original wording
 * (ADR 0005).
 */

const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
/** Phase A Ruling 6: long answers and steps in order are board forms; assertion–reason is set by the board and NEET. */
const BOARD: ExamTag[] = ['cbse12'];
const BOARD_NEET: ExamTag[] = ['cbse12', 'neet'];
const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
const CARTESIAN = 'Use the Cartesian sign convention.';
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

const ar = (k: number, conceptId: string, q: Omit<ArQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'prompt' | 'conventions'>): ArQuestion => ({
  ...common(k, conceptId, 'medium', 'board', 1, BOARD_NEET),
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
const mcq = (k: number, conceptId: string, stage: Question['learningStage'], q: Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>, exams: ExamTag[] = CBSE, conventions: string[] = []): McqQuestion => {
  const at = k % 4;
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, at), right!, ...wrong.slice(at)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    ...common(k, conceptId, stage === 'foundation' ? 'easy' : 'medium', stage, 1, exams),
    kind: 'mcq',
    conventions,
    ...q,
    options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
    answer: relabel.get(q.answer)!,
    errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
  };
};

const order = (k: number, conceptId: string, marks: number, q: Omit<OrderQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>): OrderQuestion => ({
  ...common(k, conceptId, 'medium', 'board', marks, BOARD),
  kind: 'order',
  conventions: [],
  ...q,
});

const long = (k: number, conceptId: string, difficulty: Question['difficulty'], q: Omit<LongQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks' | 'conventions'>): LongQuestion => ({
  ...common(k, conceptId, difficulty, 'board', q.model.reduce((s, m) => s + m.marks, 0), BOARD),
  kind: 'long',
  conventions: ['Write each point as a separate line; tick the points your answer made.'],
  ...q,
});

/** Phase B W6: the case study shared by hw:phy12-09:35 to :37. */
const POOL = {
  id: 'cs-pool-lamp',
  title: 'A lamp at the bottom of a pool',
  text: 'A swimming pool is 2.4 m deep and full of still water of refractive index 4/3. A small waterproof lamp rests on the floor of the pool. For water and air, the critical angle C has sin C = 3/4, so C is about 48.6°.',
};

export const handwritten: Question[] = [
  ar(1, 'mirrors', {
    assertion: 'A convex mirror always forms a virtual image of a real object.',
    reason: 'A convex mirror makes the rays falling on it diverge after reflection.',
    answer: 'A',
    hints: ['Can diverging reflected rays ever meet in front of the mirror?'],
    working: [{ title: 'Judge each', text: 'Both are true. Rays that diverge after reflection only seem to come from a point behind the mirror, so the image is virtual: R explains A.' }],
    explanation: 'That is why a convex mirror’s image is always erect, diminished and between P and F.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The divergence of the reflected rays is exactly why the image cannot be real.', misconceptionId: 'convex-mirror-real' }],
  }),
  mcq(2, 'mirrors', 'foundation', {
    prompt: 'A concave mirror has a radius of curvature of 24 cm. In the Cartesian sign convention, what is its focal length?',
    options: [
      { id: 'a', text: '−12 cm' },
      { id: 'b', text: '+12 cm' },
      { id: 'c', text: '−24 cm' },
      { id: 'd', text: '−48 cm' },
    ],
    answer: 'a',
    hints: ['f = R/2, and the focus of a concave mirror is in front of it.'],
    working: [{ title: 'Focal length', text: '$f = R/2 = 12$ cm in size; in front of the mirror, against the light, so $f = -12$ cm.' }],
    explanation: 'Concave mirrors have negative focal lengths in the Cartesian convention.',
    errors: [
      { value: 'b', mistake: 'Dropped the sign', why: 'The focus is in front of a concave mirror, against the incident light: f < 0.', misconceptionId: 'f-sign-ignored', key: true },
      { value: 'c', mistake: 'Took f = R', why: 'The focus is halfway to the centre of curvature.', misconceptionId: 'f-is-r' },
      { value: 'd', mistake: 'Took f = 2R', why: 'f is half of R.', misconceptionId: 'f-double' },
    ],
  }),
  ar(3, 'mirror-equation', {
    assertion: 'An object at the centre of curvature of a concave mirror has a real image at the same place, of the same size.',
    reason: 'With u = 2f the mirror equation gives v = 2f, so m = −v/u = −1.',
    answer: 'A',
    hints: ['Put u = 2f (both negative) into 1/v + 1/u = 1/f.'],
    working: [{ title: 'Judge each', text: '$\\dfrac{1}{v} = \\dfrac{1}{f} - \\dfrac{1}{2f} = \\dfrac{1}{2f}$, so $v = 2f = u$ and $m = -1$: real, inverted, same size, at C. R explains A.' }],
    explanation: 'Rays from C strike the mirror along the normal and come straight back through C.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The calculation in R is exactly what puts the image at C with m = −1.', misconceptionId: 'nature-region-confused' }],
  }),
  mcq(4, 'mirror-equation', 'practice', {
    prompt: 'A spherical mirror forms an image with magnification m = +0.5. What is the image like?',
    options: [
      { id: 'a', text: 'Virtual, erect and half the size of the object' },
      { id: 'b', text: 'Real, inverted and half the size of the object' },
      { id: 'c', text: 'Virtual, erect and twice the size of the object' },
      { id: 'd', text: 'Real, erect and half the size of the object' },
    ],
    answer: 'a',
    hints: ['Positive m means erect; for a mirror, an erect image of a real object is virtual.', '|m| < 1 means diminished.'],
    working: [{ title: 'Read m', text: '$m > 0$: erect, so virtual; $|m| = 0.5$: half the size. A convex mirror does this.' }],
    explanation: 'The sign of m gives the orientation; its size gives the size of the image.',
    errors: [
      { value: 'b', mistake: 'Read a positive m as inverted', why: 'In the Cartesian convention an inverted image has m < 0.', misconceptionId: 'height-no-sign', key: true },
      { value: 'c', mistake: 'Inverted the size', why: 'm = h′/h = 0.5: the image is half as tall, not twice.', misconceptionId: 'm-inverted' },
      { value: 'd', mistake: 'Called an erect image real', why: 'A single mirror’s real image of a real object is always inverted.', misconceptionId: 'concave-always-real' },
    ],
  }),
  ar(5, 'refraction', {
    assertion: 'A ray that passes through a parallel-sided glass slab comes out parallel to its first direction.',
    reason: 'The ray is refracted at both faces, and the bending at the second face undoes the bending at the first.',
    answer: 'A',
    hints: ['Apply Snell’s law at each face. The two faces are parallel.'],
    working: [{ title: 'Judge each', text: 'At the first face sin i = n sin r; at the second, n sin r = sin e, so e = i. The ray is shifted sideways but not turned: R explains A.' }],
    explanation: 'A slab produces a lateral shift and no deviation.',
    errors: [{ value: 'C', mistake: 'Thought the slab turns the ray', why: 'The second refraction exactly reverses the first.', misconceptionId: 'slab-deviates' }],
  }),
  ar(6, 'refraction', {
    assertion: 'Kerosene is optically denser than water.',
    reason: 'Kerosene has a greater mass density than water.',
    answer: 'C',
    hints: ['Does kerosene float on water?', 'Optical density is about the speed of light.'],
    working: [{ title: 'Judge each', text: 'A is true: light is slower in kerosene. R is false: kerosene floats on water, so its mass density is smaller.' }],
    explanation: 'Optical density and mass density are different properties.',
    errors: [{ value: 'A', mistake: 'Linked optical and mass density', why: 'A medium can be optically denser yet lighter in mass.', misconceptionId: 'optical-density-mass' }],
  }),
  mcq(7, 'tir', 'foundation', {
    prompt: 'For which of these can total internal reflection happen?',
    options: [
      { id: 'a', text: 'Light going from glass into air' },
      { id: 'b', text: 'Light going from air into glass' },
      { id: 'c', text: 'Light going from air into water' },
      { id: 'd', text: 'Light going from water into glass' },
    ],
    answer: 'a',
    hints: ['Total internal reflection needs the light to be going from a denser to a rarer medium.'],
    working: [{ title: 'Condition', text: 'Only glass into air goes from denser to rarer; only then can the refracted ray reach 90°.' }],
    explanation: 'Going into a denser medium the ray bends towards the normal, so a refracted ray always exists.',
    errors: [
      { value: 'b', mistake: 'Reversed the direction', why: 'From rarer to denser the ray bends towards the normal: it always refracts.', misconceptionId: 'tir-rare-to-dense', key: true },
      { value: 'c', mistake: 'Reversed the direction', why: 'Water is denser than air.', misconceptionId: 'tir-rare-to-dense' },
      { value: 'd', mistake: 'Reversed the direction', why: 'Glass is denser than water.', misconceptionId: 'tir-rare-to-dense' },
    ],
  }),
  ar(8, 'tir', {
    assertion: 'A well-cut diamond sparkles far more than a glass copy of the same shape.',
    reason: 'The critical angle of diamond is very small, about 24°, so light inside it is totally reflected many times before it escapes.',
    answer: 'A',
    hints: ['A smaller critical angle traps light more easily.'],
    working: [{ title: 'Judge each', text: 'Both are true, and the small critical angle is the reason light bounces about inside before leaving through a few faces: R explains A.' }],
    explanation: 'Glass has a critical angle of about 42°, so much more light leaks out at the first face it meets.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'Repeated total internal reflection is what makes the diamond sparkle.', misconceptionId: 'tir-never-total' }],
  }),
  ar(9, 'thin-lens', {
    assertion: 'A concave lens always forms a virtual image of a real object.',
    reason: 'A concave lens makes the light passing through it diverge.',
    answer: 'A',
    hints: ['Can diverging rays meet beyond the lens?'],
    working: [{ title: 'Judge each', text: 'Both are true. The refracted rays spread out, so they only seem to meet, on the object’s side: R explains A.' }],
    explanation: 'The image is always erect, diminished and between F₁ and O.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The divergence is exactly why no real image can form.', misconceptionId: 'concave-lens-real' }],
  }),
  mcq(10, 'thin-lens', 'practice', {
    prompt: 'A convex lens forms a sharp image of a lamp on a screen. The screen is then taken away. What happens to the image?',
    options: [
      { id: 'a', text: 'It still forms in the same place; rays still cross there' },
      { id: 'b', text: 'It disappears, since a real image needs a screen' },
      { id: 'c', text: 'It moves to the focus of the lens' },
      { id: 'd', text: 'It becomes virtual' },
    ],
    answer: 'a',
    hints: ['What does the screen do to the rays that reach it?'],
    working: [{ title: 'Rays', text: 'The rays from each point of the lamp still meet at the image point and spread out again; the screen only scattered some of them to the eye.' }],
    explanation: 'Look from beyond the image point, along the rays, and you can see the real image in the air.',
    errors: [
      { value: 'b', mistake: 'Thought the screen makes the image', why: 'The rays cross whether or not a screen is there.', misconceptionId: 'image-needs-screen', key: true },
      { value: 'c', mistake: 'Moved the image', why: 'The image position depends on u and f, not on the screen.', misconceptionId: 'image-needs-screen' },
      { value: 'd', mistake: 'Changed its nature', why: 'The rays really meet, so the image stays real.', misconceptionId: 'image-needs-screen' },
    ],
  }),
  ar(11, 'lens-maker', {
    assertion: 'A convex glass lens can behave as a diverging lens.',
    reason: 'In a liquid of refractive index greater than that of the glass, the factor (n_glass/n_liquid − 1) is negative.',
    answer: 'A',
    hints: ['Look at the sign of each factor in the lens maker’s formula.'],
    working: [{ title: 'Judge each', text: 'For a convex lens (1/R₁ − 1/R₂) > 0; with n_glass/n_liquid < 1 the first factor is negative, so f < 0. R explains A.' }],
    explanation: 'A lens’s action depends on the medium around it.',
    errors: [{ value: 'C', mistake: 'Thought a convex lens always converges', why: 'In a denser liquid it diverges.', misconceptionId: 'lens-always-converging' }],
  }),
  mcq(12, 'power-combination', 'practice', {
    prompt: 'Thin lenses of power +3 D and −5 D are placed in contact. The combination behaves as',
    options: [
      { id: 'a', text: 'a diverging lens of focal length 50 cm' },
      { id: 'b', text: 'a converging lens of focal length 12.5 cm' },
      { id: 'c', text: 'a converging lens of focal length 50 cm' },
      { id: 'd', text: 'a diverging lens of focal length 0.5 cm' },
    ],
    answer: 'a',
    hints: ['Powers in contact add with their signs.', 'f = 1/P gives metres.'],
    working: [{ title: 'Add', text: '$P = +3 - 5 = -2$ D, so $f = 1/P = -0.5$ m: a diverging lens of focal length 50 cm.' }],
    explanation: 'The stronger concave lens wins, so the pair diverges.',
    errors: [
      { value: 'b', mistake: 'Added the powers without signs', why: 'The concave lens has negative power: +3 − 5 = −2 D.', misconceptionId: 'contact-signs-dropped', key: true },
      { value: 'c', mistake: 'Lost the sign of the result', why: 'A negative power is a diverging lens.', misconceptionId: 'power-sign' },
      { value: 'd', mistake: 'Read 1/P as centimetres', why: '1/P is in metres: 1/2 m = 50 cm, not 0.5 cm.', misconceptionId: 'power-cm' },
    ],
  }),
  ar(13, 'prism', {
    assertion: 'A prism gives the same angle of deviation for two different angles of incidence, except at minimum deviation.',
    reason: 'The path of a ray can be reversed, so swapping the angles of incidence and emergence leaves the deviation unchanged.',
    answer: 'A',
    hints: ['Look at δ = i + e − A: what happens if i and e are swapped?'],
    working: [{ title: 'Judge each', text: 'Both are true. δ = i + e − A is symmetric in i and e, and a reversed ray swaps them; only when i = e do the two coincide. R explains A.' }],
    explanation: 'This is why the δ–i graph is U-shaped with a single lowest point.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The reversibility of light is exactly why two angles give one deviation.', misconceptionId: 'deviation-unique' }],
  }),
  mcq(14, 'prism', 'practice', {
    prompt: 'When a ray passes through a prism at minimum deviation, the ray inside the prism is',
    options: [
      { id: 'a', text: 'parallel to the base of the prism' },
      { id: 'b', text: 'along the normal to the first face' },
      { id: 'c', text: 'along the normal to the second face' },
      { id: 'd', text: 'at the critical angle to the second face' },
    ],
    answer: 'a',
    hints: ['At minimum deviation r₁ = r₂ = A/2.'],
    working: [{ title: 'Symmetry', text: 'With r₁ = r₂ the ray makes equal angles with both faces, so in an isosceles prism it runs parallel to the base.' }],
    explanation: 'The symmetric passage is what the formula n = sin[(A + D_m)/2]/sin(A/2) assumes.',
    errors: [
      { value: 'b', mistake: 'Put the ray along a normal', why: 'Then r₁ = 0 and r₂ = A: not symmetric.', misconceptionId: 'prism-r-sum', key: true },
      { value: 'c', mistake: 'Put the ray along a normal', why: 'Then r₂ = 0 and r₁ = A: not symmetric.', misconceptionId: 'prism-r-sum' },
      { value: 'd', mistake: 'Confused it with grazing emergence', why: 'At the critical angle the ray grazes out at e = 90°, far from minimum deviation.', misconceptionId: 'prism-r-sum' },
    ],
  }),
  ar(15, 'microscope', {
    assertion: 'Both the objective and the eyepiece of a compound microscope should have short focal lengths.',
    reason: 'In normal adjustment its magnifying power is (L/f_o)(D/f_e).',
    answer: 'A',
    hints: ['What happens to each factor if f_o or f_e is made smaller?'],
    working: [{ title: 'Judge each', text: 'Both are true; smaller f_o and f_e make both factors larger, so R explains A.' }],
    explanation: 'In practice focal lengths much below about 1 cm are hard to make, so a long tube helps too.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'The formula shows directly why short focal lengths are needed.', misconceptionId: 'microscope-long-f' }],
  }),
  ar(16, 'telescope', {
    assertion: 'The largest astronomical telescopes use a concave mirror, not a lens, as the objective.',
    reason: 'A mirror has no chromatic aberration and can be supported over its whole back surface.',
    answer: 'A',
    hints: ['What problems does a very large lens have?'],
    working: [{ title: 'Judge each', text: 'Both are true. Big lenses are heavy, held only at the rim and give coloured fringes; a mirror avoids both, so R explains A.' }],
    explanation: 'A reflecting telescope (such as the Cassegrain type) is also shorter for the same focal length.',
    errors: [{ value: 'B', mistake: 'Missed the link', why: 'These two advantages are the reasons mirrors are chosen.', misconceptionId: 'mirror-chromatic' }],
  }),
  mcq(17, 'telescope', 'foundation', {
    prompt: 'For a powerful astronomical telescope, the objective should have',
    options: [
      { id: 'a', text: 'a long focal length and a large aperture' },
      { id: 'b', text: 'a short focal length and a small aperture' },
      { id: 'c', text: 'a short focal length and a large aperture' },
      { id: 'd', text: 'a long focal length and a small aperture' },
    ],
    answer: 'a',
    hints: ['m = f_o/f_e; light-gathering and resolving power grow with the objective’s size.'],
    working: [{ title: 'Both', text: 'A long f_o raises f_o/f_e; a large aperture gathers more light and resolves finer detail.' }],
    explanation: 'The eyepiece, by contrast, has a short focal length.',
    errors: [
      { value: 'b', mistake: 'Chose a small objective', why: 'A small objective gathers little light and resolves poorly, and a short f_o lowers m.', misconceptionId: 'objective-small', key: true },
      { value: 'c', mistake: 'Chose a short objective', why: 'A short f_o lowers f_o/f_e.', misconceptionId: 'telescope-ratio-inverted' },
      { value: 'd', mistake: 'Chose a small aperture', why: 'A small aperture gathers less light and resolves less.', misconceptionId: 'objective-small' },
    ],
  }),
  order(18, 'mirror-equation', 3, {
    prompt: 'Put the steps of the derivation of the mirror equation for a concave mirror in order.',
    items: [
      { id: 'diagram', text: 'Draw the ray diagram of a real image A′B′ of an object AB, using the ray parallel to the axis and the ray to the pole.' },
      { id: 'triangles', text: 'Use two pairs of similar triangles: A′B′F with MPF gives B′A′/BA = B′F/FP, and A′B′P with ABP gives B′A′/BA = B′P/BP.' },
      { id: 'equate', text: 'Equate the two ratios, with B′F = B′P − FP.' },
      { id: 'signs', text: 'Put in B′P = −v, FP = −f and BP = −u.' },
      { id: 'result', text: 'Simplify and divide by v: 1/v + 1/u = 1/f.' },
    ],
    answer: ['diagram', 'triangles', 'equate', 'signs', 'result'],
    hints: ['The sign convention is applied only after the magnitudes are related.'],
    working: [{ title: 'Order', text: 'Diagram, two pairs of similar triangles (either pair may come first), equate, apply the signs, simplify.' }],
    explanation: 'Each line earns marks; the signs come in at the end.',
    errors: [{ value: 'signs', mistake: 'Applied the signs too early', why: 'The triangles relate sizes; the convention turns them into signed distances afterwards.', misconceptionId: 'mirror-sign-dropped' }],
  }),
  order(19, 'lens-maker', 3, {
    prompt: 'Put the steps of the derivation of the lens maker’s formula in order.',
    items: [
      { id: 'figure', text: 'Draw a thin biconvex lens: the first face forms an image I₁ of the object O, which is the object for the second face.' },
      { id: 'first', text: 'Write the refraction equation at the first face, from n₁ into n₂.' },
      { id: 'second', text: 'Write the refraction equation at the second face, from n₂ into n₁, with I₁ as a virtual object.' },
      { id: 'add', text: 'Add them, using BI₁ = DI₁ for a thin lens, so the n₂ terms cancel.' },
      { id: 'infinity', text: 'Put the object at infinity, so the image is at the focus: DI = f.' },
      { id: 'signs', text: 'Put in BC₁ = +R₁ and DC₂ = −R₂ to get 1/f = (n₂₁ − 1)(1/R₁ − 1/R₂).' },
    ],
    answer: ['figure', 'first', 'second', 'add', 'infinity', 'signs'],
    hints: ['Treat the lens as two refracting surfaces, one after the other.'],
    working: [{ title: 'Order', text: 'Figure, first surface, second surface, add, object at infinity, signs.' }],
    explanation: 'The same sum with OB = −u and DI = v gives the thin lens formula.',
    errors: [{ value: 'infinity', mistake: 'Put the object at infinity before adding', why: 'The two surface equations are added first; the focus is found from the sum.', misconceptionId: 'lm-r2-sign' }],
  }),
  order(20, 'prism', 2, {
    prompt: 'Put the steps leading to n = sin[(A + D_m)/2]/sin(A/2) in order.',
    items: [
      { id: 'angles', text: 'From the quadrilateral and triangle made by the faces and normals: r₁ + r₂ = A.' },
      { id: 'deviation', text: 'Add the turns at the faces: δ = i + e − A.' },
      { id: 'symmetric', text: 'At minimum deviation i = e, so r₁ = r₂ = A/2 and i = (A + D_m)/2.' },
      { id: 'snell', text: 'Snell’s law at the first face: n = sin i / sin r.' },
    ],
    answer: ['angles', 'deviation', 'symmetric', 'snell'],
    hints: ['Geometry first, then the symmetric case, then Snell’s law.'],
    working: [{ title: 'Order', text: 'r₁ + r₂ = A, δ = i + e − A, the symmetric ray, Snell’s law.' }],
    explanation: 'Each step earns ½ mark in the board scheme.',
    errors: [{ value: 'snell', mistake: 'Used Snell’s law before finding i and r', why: 'The angles at minimum deviation must be known before n = sin i/sin r gives the formula.', misconceptionId: 'min-dev-no-half' }],
  }),
  long(21, 'mirrors', 'medium', {
    prompt: 'Define the principal focus of a concave mirror. Using a ray diagram, show that its focal length is half its radius of curvature. (2 marks)',
    hints: ['Take a ray parallel to the axis meeting the mirror at M; the normal at M is the radius CM.'],
    working: [{ title: 'Points', text: 'Definition, ray diagram with angles, small-angle step, result.' }],
    explanation: 'The result holds for paraxial rays only.',
    model: [
      { text: 'Principal focus: the point on the axis where rays parallel and close to the axis meet after reflection.', marks: 0.5 },
      { text: 'Diagram: ray parallel to the axis at M, normal CM, angle of incidence θ, reflected ray through F with ∠MFP = 2θ.', marks: 0.5 },
      { text: 'For small θ: tan θ ≈ θ = MD/CD and tan 2θ ≈ 2θ = MD/FD, so FD = CD/2.', marks: 0.5 },
      { text: 'With D close to P, FD = f and CD = R, so f = R/2.', marks: 0.5 },
    ],
  }),
  long(22, 'thin-lens', 'medium', {
    prompt: 'Draw a ray diagram for an object placed between F₁ and 2F₁ of a convex lens, and state the position and nature of the image. (2 marks)',
    hints: ['Use the ray parallel to the axis and the ray through the optical centre.'],
    working: [{ title: 'Points', text: 'Two correct rays with arrows, image drawn, position, nature.' }],
    explanation: 'Ray diagrams lose marks for missing arrows or unlabelled points.',
    model: [
      { text: 'Ray from the top of the object parallel to the axis, refracted through F₂ (with arrows).', marks: 0.5 },
      { text: 'Ray through the optical centre, undeviated; F₁, F₂, 2F₁, 2F₂ and O labelled.', marks: 0.5 },
      { text: 'Image beyond 2F₂, where the rays meet.', marks: 0.5 },
      { text: 'Nature: real, inverted and magnified.', marks: 0.5 },
    ],
  }),
  long(23, 'spherical-surface', 'complex', {
    prompt: 'Derive the relation n₂/v − n₁/u = (n₂ − n₁)/R for refraction at a convex spherical surface separating media of refractive indices n₁ and n₂. State the sign convention used. (3 marks)',
    hints: ['Use the small-angle forms of the three angles at N.', 'Snell’s law becomes n₁i = n₂r.'],
    working: [{ title: 'Points', text: 'Figure, angle relations, Snell’s law, magnitudes, signs.' }],
    explanation: 'State the Cartesian sign convention before applying it.',
    model: [
      { text: 'Labelled figure: object O, point N on the surface, centre C, image I, foot M of the perpendicular from N.', marks: 0.5 },
      { text: '$i = \\angle NOM + \\angle NCM \\approx \\dfrac{MN}{OM} + \\dfrac{MN}{MC}$.', marks: 0.5 },
      { text: '$r = \\angle NCM - \\angle NIM \\approx \\dfrac{MN}{MC} - \\dfrac{MN}{MI}$.', marks: 0.5 },
      { text: 'Snell’s law for small angles: $n_1 i = n_2 r$, giving $\\dfrac{n_1}{OM} + \\dfrac{n_2}{MI} = \\dfrac{n_2 - n_1}{MC}$.', marks: 0.5 },
      { text: 'Cartesian sign convention: distances from M, positive along the incident light; so $OM = -u$, $MI = +v$, $MC = +R$.', marks: 0.5 },
      { text: 'Result: $\\dfrac{n_2}{v} - \\dfrac{n_1}{u} = \\dfrac{n_2 - n_1}{R}$.', marks: 0.5 },
    ],
  }),
  long(24, 'lens-maker', 'complex', {
    prompt: 'Derive the lens maker’s formula for a thin biconvex lens of refractive index n₂ placed in a medium of refractive index n₁. (3 marks)',
    hints: ['Apply the single-surface relation at each face in turn.', 'For a thin lens BI₁ = DI₁.'],
    working: [{ title: 'Points', text: 'Figure, two surface equations, addition, object at infinity, signs.' }],
    explanation: 'Say which face is R₁ and give each radius its sign.',
    model: [
      { text: 'Labelled figure: object O, first face ABC with centre C₁, intermediate image I₁, second face ADC with centre C₂, final image I.', marks: 0.5 },
      { text: 'First face: $\\dfrac{n_1}{OB} + \\dfrac{n_2}{BI_1} = \\dfrac{n_2 - n_1}{BC_1}$.', marks: 0.5 },
      { text: 'Second face: $-\\dfrac{n_2}{DI_1} + \\dfrac{n_1}{DI} = \\dfrac{n_2 - n_1}{DC_2}$.', marks: 0.5 },
      { text: 'Add, with $BI_1 = DI_1$: $\\dfrac{n_1}{OB} + \\dfrac{n_1}{DI} = (n_2 - n_1)\\left(\\dfrac{1}{BC_1} + \\dfrac{1}{DC_2}\\right)$.', marks: 0.5 },
      { text: 'Object at infinity, image at the focus: $DI = f$.', marks: 0.5 },
      { text: 'With $BC_1 = +R_1$, $DC_2 = -R_2$: $\\dfrac{1}{f} = \\left(\\dfrac{n_2}{n_1} - 1\\right)\\left(\\dfrac{1}{R_1} - \\dfrac{1}{R_2}\\right)$.', marks: 0.5 },
    ],
  }),
  long(25, 'microscope', 'complex', {
    prompt: '(a) Draw a labelled ray diagram of a compound microscope forming its final image at infinity. (1½) (b) Obtain an expression for its magnifying power in this adjustment. (2) (c) Find the magnifying power of a microscope with an objective of focal length 1.5 cm, an eyepiece of focal length 2.5 cm and a tube length of 15 cm, taking D = 25 cm. (1½) (5 marks)',
    hints: ['(a) The first image is real, inverted and at the eyepiece’s focus.', '(b) Multiply the objective’s linear magnification by the eyepiece’s angular magnification.', '(c) m = (L/f_o)(D/f_e).'],
    working: [{ title: 'Numerical', text: '$m = \\dfrac{15}{1.5}\\times\\dfrac{25}{2.5} = 10\\times10 = 100$' }],
    explanation: 'The final image of a compound microscope is inverted.',
    model: [
      { text: '(a) Objective and eyepiece drawn and labelled, object just beyond F_o.', marks: 0.5 },
      { text: '(a) Real, inverted first image at the eyepiece’s focus F_e.', marks: 0.5 },
      { text: '(a) Parallel rays leaving the eyepiece, final image at infinity, arrows on the rays.', marks: 0.5 },
      { text: '(b) Objective: $m_o = \\dfrac{h\'}{h} = \\dfrac{L}{f_o}$ (similar triangles at the objective’s focus).', marks: 0.5 },
      { text: '(b) Eyepiece, as a magnifier with its image at infinity: $m_e = \\dfrac{D}{f_e}$.', marks: 0.5 },
      { text: '(b) The two act in turn, so the magnifications multiply.', marks: 0.5 },
      { text: '(b) $m = m_o m_e = \\dfrac{L}{f_o}\\cdot\\dfrac{D}{f_e}$.', marks: 0.5 },
      { text: '(c) $m = \\dfrac{15}{1.5}\\times\\dfrac{25}{2.5}$ with values substituted.', marks: 0.5 },
      { text: '(c) $m_o = 10$ and $m_e = 10$.', marks: 0.5 },
      { text: '(c) $m = 100$.', marks: 0.5 },
    ],
  }),
  long(26, 'telescope', 'medium', {
    prompt: 'Draw a ray diagram of an astronomical telescope in normal adjustment and write its magnifying power. Give two advantages of a reflecting telescope over a refracting one. (3 marks)',
    hints: ['In normal adjustment the objective’s image is at the common focus.'],
    working: [{ title: 'Points', text: 'Diagram, angles, formula, two advantages.' }],
    explanation: 'Mark α at the objective and β at the eye.',
    model: [
      { text: 'Diagram: parallel rays from a distant object, image at the common focus of objective and eyepiece.', marks: 0.5 },
      { text: 'Parallel rays leaving the eyepiece; angles α (object at the objective) and β (image at the eye) marked.', marks: 0.5 },
      { text: 'Magnifying power $m = \\dfrac{\\beta}{\\alpha} = \\dfrac{f_o}{f_e}$, tube length $f_o + f_e$.', marks: 1 },
      { text: 'Advantage 1: a mirror has no chromatic aberration.', marks: 0.5 },
      { text: 'Advantage 2: a mirror is lighter and can be supported over its whole back, so a much larger objective is possible.', marks: 0.5 },
    ],
  }),
  long(27, 'prism', 'complex', {
    prompt: '(a) Derive the relation between the refractive index of a prism, its angle A and the angle of minimum deviation D_m. (3) (b) A prism of angle 60° has a minimum deviation of 30°. Find its refractive index. (1) (c) Show that a thin prism deviates light by (n − 1)A. (1) (5 marks)',
    hints: ['(a) Show r₁ + r₂ = A and δ = i + e − A first.', '(b) sin 45° = 1/√2 and sin 30° = 1/2.', '(c) For small angles, sin θ ≈ θ.'],
    working: [{ title: 'Numerical', text: '$n = \\dfrac{\\sin 45^\\circ}{\\sin 30^\\circ} = \\sqrt{2} \\approx 1.41$' }],
    explanation: 'The δ–i graph may be drawn to show where D_m lies.',
    model: [
      { text: '(a) Labelled figure of the ray through the prism with i, r₁, r₂, e, δ and A.', marks: 0.5 },
      { text: '(a) Quadrilateral and triangle give $r_1 + r_2 = A$.', marks: 0.5 },
      { text: '(a) $\\delta = (i - r_1) + (e - r_2) = i + e - A$.', marks: 0.5 },
      { text: '(a) At minimum deviation $i = e$, $r_1 = r_2 = A/2$.', marks: 0.5 },
      { text: '(a) So $i = (A + D_m)/2$.', marks: 0.5 },
      { text: '(a) $n = \\dfrac{\\sin\\frac{A + D_m}{2}}{\\sin\\frac{A}{2}}$.', marks: 0.5 },
      { text: '(b) $n = \\sin 45^\\circ/\\sin 30^\\circ = \\sqrt{2} \\approx 1.41$.', marks: 1 },
      { text: '(c) For small A and D_m the sines become angles: $n \\approx \\dfrac{(A + D_m)/2}{A/2}$, so $D_m = (n - 1)A$.', marks: 1 },
    ],
  }),
  long(28, 'tir', 'medium', {
    prompt: 'State the two conditions for total internal reflection, and explain how an optical fibre uses it. (2 marks)',
    hints: ['One condition is about the media, the other about the angle.'],
    working: [{ title: 'Points', text: 'Two conditions, the fibre’s structure, how light is guided.' }],
    explanation: '“Write two” means exactly two conditions.',
    model: [
      { text: 'Light must go from an optically denser medium to a rarer one.', marks: 0.5 },
      { text: 'The angle of incidence must exceed the critical angle.', marks: 0.5 },
      { text: 'A fibre has a core of higher refractive index inside a cladding of lower index.', marks: 0.5 },
      { text: 'Light meets the core–cladding boundary beyond the critical angle each time and is totally reflected along the fibre, with little loss, even when it bends.', marks: 0.5 },
    ],
  }),
  mcq(
    29,
    'lens-maker',
    'entrance',
    {
      prompt: 'A thin equiconvex lens of focal length 20 cm is cut into two identical halves by a plane through its centre, perpendicular to its axis. What is the focal length of each half?',
      options: [
        { id: 'a', text: '40 cm' },
        { id: 'b', text: '20 cm' },
        { id: 'c', text: '10 cm' },
        { id: 'd', text: '80 cm' },
      ],
      answer: 'a',
      hints: ['Each half is plano-convex: one curved face and one flat face.', 'A flat face has 1/R = 0.'],
      working: [{ title: 'Lens maker', text: 'Whole lens: $\\dfrac{1}{20} = (n - 1)\\dfrac{2}{R}$. Each half: $\\dfrac{1}{f} = (n - 1)\\dfrac{1}{R} = \\dfrac{1}{40}$, so $f = 40$ cm.' }],
      explanation: 'The two halves in contact give back 1/40 + 1/40 = 1/20.',
      errors: [
        { value: 'b', mistake: 'Kept the focal length', why: 'Each half has only one curved face, so half the power.', misconceptionId: 'cut-lens-same-f', key: true },
        { value: 'c', mistake: 'Halved the focal length', why: 'Less curvature means less power, so a longer focal length.', misconceptionId: 'cut-lens-same-f' },
        { value: 'd', mistake: 'Quartered the power', why: 'One curved face of the two remains: half the power, twice the focal length.', misconceptionId: 'cut-lens-same-f' },
      ],
    },
    ENTRANCE,
    [CARTESIAN],
  ),
  mcq(
    30,
    'lens-systems',
    'entrance',
    {
      prompt: 'A parallel beam falls on a thin convex lens of focal length 20 cm. A thin concave lens of focal length 10 cm stands 10 cm beyond it, on the same axis. Where is the final image?',
      options: [
        { id: 'a', text: 'At infinity: the beam leaves parallel' },
        { id: 'b', text: '20 cm in front of the concave lens' },
        { id: 'c', text: '5 cm in front of the concave lens' },
        { id: 'd', text: '10 cm beyond the concave lens' },
      ],
      answer: 'a',
      hints: ['The convex lens alone would focus the beam 20 cm beyond it.', 'Measured from the concave lens, that point is a virtual object at u₂ = +10 cm.'],
      working: [{ title: 'Second lens', text: '$\\dfrac{1}{v_2} = \\dfrac{1}{-10} + \\dfrac{1}{+10} = 0$, so $v_2$ is infinite: the beam leaves parallel.' }],
      explanation: 'A convex lens followed by a concave lens placed f₁ − |f₂| beyond it sends a parallel beam out parallel again, only narrower.',
      errors: [
        { value: 'b', mistake: 'Treated the lenses as in contact', why: 'They are 10 cm apart; 1/f₁ + 1/f₂ applies only to lenses in contact.', misconceptionId: 'separated-as-contact', key: true },
        { value: 'c', mistake: 'Gave the virtual object a negative u₂', why: 'The light converges towards a point beyond the second lens: u₂ = +10 cm.', misconceptionId: 'virtual-object-sign' },
        { value: 'd', mistake: 'Ignored the second lens', why: 'The convex lens alone would focus the beam there, 10 cm beyond the concave lens, but the concave lens meets the converging light first and changes where it goes.', misconceptionId: 'second-lens-ignored' },
      ],
    },
    ENTRANCE,
    [CARTESIAN],
  ),
  // Phase B W6: one item of each new kind (integer, Statement I/II, match, multi-correct), then a case study of three
  // board MCQs. Only the case study is on the ladder (Mixed practice); the entrance kinds reach learners
  // through chapter tests and the JEE and NEET sectionals, which draw from every hand-written question.
  {
    ...common(31, 'lens-maker', 'medium', 'entrance', 4, ['jee-main']),
    kind: 'integer',
    prompt: 'A thin biconvex glass lens has faces of radii of curvature 20 cm and 30 cm. The glass has refractive index 1.5. The lens is placed in water of refractive index 4/3. What is the size of its focal length in water, in cm?',
    answer: 96,
    unit: 'cm',
    conventions: ['Give a whole number of centimetres.', CARTESIAN, 'Light travels from left to right; the 20 cm face meets it first.'],
    hints: ['In a liquid, (n − 1) becomes (n_glass/n_liquid − 1).', 'For a biconvex lens, R₁ is positive and R₂ negative.'],
    working: [
      { title: 'Relative index', text: '$\\dfrac{n_g}{n_w} = \\dfrac{1.5}{4/3} = 1.125$' },
      { title: 'Lens maker’s formula', text: '$\\dfrac{1}{f} = (1.125 - 1)\\left(\\dfrac{1}{+20\\,\\text{cm}} - \\dfrac{1}{-30\\,\\text{cm}}\\right) = 0.125 \\times \\dfrac{1}{12\\,\\text{cm}} = \\dfrac{1}{96\\,\\text{cm}}$' },
      { title: 'Focal length', text: '$f = +96\\,\\text{cm}$: still converging, but four times as long as in air (24 cm).' },
    ],
    explanation: 'Water is nearly as dense optically as the glass, so the lens bends light much less and its focal length grows from 24 cm to 96 cm.',
    errors: [
      { value: 24, mistake: 'Kept n_glass − 1, the value in air', why: 'In water the bending depends on the index of glass relative to water: 1.5/(4/3) − 1 = 0.125, not 0.5.', misconceptionId: 'lm-relative-index' },
      { value: 480, mistake: 'Took R₂ as positive', why: 'The second face of a biconvex lens curves the other way: R₂ = −30 cm, so the two terms add.', misconceptionId: 'lm-r2-sign' },
    ],
  },
  {
    ...common(32, 'tir', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'statements',
    prompt: 'Read the two statements about total internal reflection, then choose.',
    statements: [
      'Light travelling in water can be totally reflected where it meets a block of glass of higher refractive index.',
      'For a glass–air surface, the critical angle for violet light is smaller than that for red light.',
    ],
    answer: 'D',
    conventions: [],
    hints: ['Total internal reflection needs light going from the denser medium towards the rarer one.', 'sin C = 1/n: glass has a larger n for violet than for red.'],
    working: [
      { title: 'Statement I', text: 'Water to glass is rarer to denser: the ray bends towards the normal and some always enters the glass. There is no critical angle. False.' },
      { title: 'Statement II', text: '$\\sin C = 1/n$, and $n_{\\text{violet}} > n_{\\text{red}}$, so $\\sin C$, and $C$, is smaller for violet. True.' },
    ],
    explanation: 'Total internal reflection happens only from the optically denser side, and a larger refractive index gives a smaller critical angle.',
    errors: [
      { value: 'A', mistake: 'Allowed total internal reflection from the rarer side', why: 'Going into a denser medium the refracted ray bends towards the normal, so it can always enter.', misconceptionId: 'tir-rare-to-dense' },
      { value: 'B', mistake: 'Wrote sin C = n', why: 'sin C = 1/n, so the larger index for violet gives the smaller critical angle.', misconceptionId: 'critical-sine-inverted' },
      { value: 'C', mistake: 'Allowed total internal reflection from the rarer side, and inverted sin C', why: 'Water to glass can never give total reflection, and sin C = 1/n makes C smaller for violet.', misconceptionId: 'tir-rare-to-dense' },
    ],
  },
  {
    ...common(33, 'thin-lens', 'medium', 'entrance', 4, ['neet', 'jee-main']),
    kind: 'match',
    prompt: 'An object stands on the axis of a thin convex lens of focal length 20 cm. Match each object distance u in List I with the image distance v and magnification m in List II.',
    listI: [
      { id: 'A', text: 'u = −60 cm' },
      { id: 'B', text: 'u = −40 cm' },
      { id: 'C', text: 'u = −30 cm' },
      { id: 'D', text: 'u = −10 cm' },
    ],
    listII: [
      { id: '1', text: 'v = +40 cm, m = −1' },
      { id: '2', text: 'v = −20 cm, m = +2' },
      { id: '3', text: 'v = +30 cm, m = −0.5' },
      { id: '4', text: 'v = +60 cm, m = −2' },
    ],
    options: [
      { id: 'a', pairs: { A: '3', B: '1', C: '4', D: '2' } },
      { id: 'b', pairs: { A: '4', B: '1', C: '3', D: '2' } },
      { id: 'c', pairs: { A: '3', B: '1', C: '2', D: '4' } },
      { id: 'd', pairs: { A: '1', B: '3', C: '4', D: '2' } },
    ],
    answer: 'a',
    conventions: [CARTESIAN],
    hints: ['Use 1/v − 1/u = 1/f with f = +20 cm.', 'For a lens, m = v/u.'],
    working: [
      { title: 'A and B', text: 'A: $\\dfrac1v = \\dfrac1{20} - \\dfrac1{60} = \\dfrac1{30}$, so $v = +30$ cm and $m = \\dfrac{30}{-60} = -0.5$. B: $\\dfrac1v = \\dfrac1{20} - \\dfrac1{40}$, so $v = +40$ cm and $m = -1$.' },
      { title: 'C and D', text: 'C: $\\dfrac1v = \\dfrac1{20} - \\dfrac1{30} = \\dfrac1{60}$, so $v = +60$ cm and $m = -2$. D: $\\dfrac1v = \\dfrac1{20} - \\dfrac1{10} = -\\dfrac1{20}$, so $v = -20$ cm and $m = \\dfrac{-20}{-10} = +2$.' },
    ],
    explanation: 'A–3, B–1, C–4, D–2. Beyond 2F the image is real and smaller, at 2F the same size, between F and 2F real and larger, and inside F virtual and erect.',
    errors: [
      { value: 'b', mistake: 'Matched by m and took it as u/v', why: 'm = v/u: for A it is 30/(−60) = −0.5, not −2.', misconceptionId: 'lens-m-inverted' },
      { value: 'c', mistake: 'Gave the object between F and 2F a virtual image', why: 'Only an object inside F (here D) gives a virtual, erect image; C at 30 cm gives a real image at +60 cm.', misconceptionId: 'lens-nature-confused' },
      { value: 'd', mistake: 'Put the same-size image beyond 2F', why: 'The image is the same size only for an object at 2F, here u = −40 cm.', misconceptionId: 'lens-nature-confused' },
    ],
  },
  {
    ...common(34, 'prism', 'complex', 'entrance', 4, ['jee-adv']),
    kind: 'multi',
    prompt: 'An equilateral glass prism (angle A = 60°) has refractive index √2 for the light used. Which statements are correct?',
    options: [
      { id: 'a', text: 'The angle of minimum deviation is 30°.' },
      { id: 'b', text: 'At minimum deviation the angle of incidence is 45°.' },
      { id: 'c', text: 'At minimum deviation the ray inside the prism runs parallel to its base.' },
      { id: 'd', text: 'A deviation of 40° is produced by just one angle of incidence.' },
    ],
    answer: ['a', 'b', 'c'],
    conventions: ['Angles are in degrees.'],
    hints: ['At minimum deviation r₁ = r₂ = A/2.', 'n = sin[(A + D_m)/2] / sin(A/2).', 'If a ray is reversed, i and e swap: does the deviation change?'],
    working: [
      { title: 'Minimum deviation', text: '$\\sin\\dfrac{A + D_m}{2} = n\\sin\\dfrac{A}{2} = \\sqrt2 \\times \\tfrac12 = \\dfrac{1}{\\sqrt2}$, so $\\dfrac{A + D_m}{2} = 45°$ and $D_m = 30°$.' },
      { title: 'Incidence', text: 'At minimum deviation $i = e = \\dfrac{A + D_m}{2} = 45°$, and $r_1 = r_2 = 30°$.' },
      { title: 'Path inside', text: 'With $r_1 = r_2$ the ray inside makes equal angles with the two faces, so in an equilateral prism it is parallel to the base.' },
      { title: 'Two angles for one deviation', text: 'The deviation $i + e - A$ is unchanged when $i$ and $e$ swap, so every deviation above $D_m$ comes from two angles of incidence. With $i = 90°$ the deviation is about 51.5°, so 40° is reached twice.' },
    ],
    explanation: 'a, b and c are correct. Only the minimum deviation has a single angle of incidence, where i = e.',
    errors: [
      { value: 'd', mistake: 'Took each deviation to come from one angle of incidence', why: 'Reversing the ray swaps i and e and keeps i + e − A, so any deviation above the minimum comes from two angles.', misconceptionId: 'deviation-unique' },
      { value: 'c', mistake: 'Did not use r₁ = r₂ at minimum deviation', why: 'At minimum deviation r₁ = r₂ = A/2 = 30°, so the ray inside is symmetrical: parallel to the base of an equilateral prism.', misconceptionId: 'prism-r-sum' },
    ],
  },
  mcq(
    35,
    'refraction',
    'board',
    {
      case: POOL,
      prompt: 'Seen from directly above, by how much does the lamp appear to be raised?',
      options: [
        { id: 'a', text: '0.6 m' },
        { id: 'b', text: '1.8 m' },
        { id: 'c', text: '0.8 m' },
        { id: 'd', text: '0 m' },
      ],
      answer: 'a',
      hints: ['Apparent depth = real depth ÷ n.', 'The rise is the real depth minus the apparent depth.'],
      working: [
        { title: 'Apparent depth', text: '$d_{\\text{apparent}} = \\dfrac{d_{\\text{real}}}{n} = \\dfrac{2.4\\,\\text{m}}{4/3} = 1.8\\,\\text{m}$' },
        { title: 'Rise', text: '$2.4\\,\\text{m} - 1.8\\,\\text{m} = 0.6\\,\\text{m}$' },
      ],
      explanation: 'The pool looks only three-quarters as deep as it is, which is why it is safer to judge depth from markings than by eye.',
      errors: [
        { value: 'b', mistake: 'Gave the apparent depth', why: '1.8 m is how deep the lamp seems; the rise is 2.4 m − 1.8 m.', misconceptionId: 'shift-is-apparent', key: true },
        { value: 'c', mistake: 'Multiplied the real depth by n', why: 'The lamp seems shallower, so divide by n: 2.4 × 4/3 = 3.2 m would put it deeper.', misconceptionId: 'apparent-depth-times-n' },
        { value: 'd', mistake: 'Thought looking straight down removes the shift', why: 'The eye takes in a narrow cone of rays near the normal; they bend slightly and seem to come from 1.8 m.', misconceptionId: 'normal-no-shift' },
      ],
    },
    BOARD,
  ),
  mcq(
    36,
    'tir',
    'board',
    {
      case: POOL,
      prompt: 'Light from the lamp leaves the water only through a bright circle on the surface. What is the area of this circle, to 3 significant figures?',
      options: [
        { id: 'a', text: '23.3 m²' },
        { id: 'b', text: '10.2 m²' },
        { id: 'c', text: '14.1 m²' },
        { id: 'd', text: '8.55 m²' },
      ],
      answer: 'a',
      hints: ['At the edge of the circle the ray meets the surface at the critical angle C.', 'The radius is r = h tan C, and tan²C = sin²C/(1 − sin²C).'],
      working: [
        { title: 'Radius', text: '$\\tan^2 C = \\dfrac{\\sin^2 C}{1 - \\sin^2 C} = \\dfrac{9/16}{7/16} = \\dfrac{9}{7}$, so $r^2 = h^2\\tan^2 C = (2.4\\,\\text{m})^2 \\times \\dfrac97 = 7.41\\,\\text{m}^2$' },
        { title: 'Area', text: '$A = \\pi r^2 = 3.142 \\times 7.406\\,\\text{m}^2 = 23.3\\,\\text{m}^2$' },
      ],
      explanation: 'Rays meeting the surface beyond the critical angle are totally reflected, so the light escapes only inside a circle of radius h tan C.',
      errors: [
        { value: 'b', mistake: 'Took the radius as h sin C', why: 'In the right triangle from the lamp, the radius is the side opposite C and the depth the side next to it: r = h tan C.', misconceptionId: 'circle-uses-sin', key: true },
        { value: 'c', mistake: 'Took the radius as h/tan C', why: 'C is measured from the vertical, so r = h tan C, not h/tan C.', misconceptionId: 'circle-uses-sin' },
        { value: 'd', mistake: 'Did not square the radius', why: 'The area is πr²; π × 2.72 m is not an area.', misconceptionId: 'circle-radius-not-area' },
      ],
    },
    BOARD,
  ),
  mcq(
    37,
    'tir',
    'board',
    {
      case: POOL,
      prompt: 'A ray from the lamp meets the water surface at an angle of incidence of 60°. What happens to it?',
      options: [
        { id: 'a', text: 'It is totally reflected back into the water.' },
        { id: 'b', text: 'It passes into the air, bending away from the normal.' },
        { id: 'c', text: 'It passes into the air, bending towards the normal.' },
        { id: 'd', text: 'It passes into the air without bending.' },
      ],
      answer: 'a',
      hints: ['Compare 60° with the critical angle, about 48.6°.'],
      working: [{ title: 'Compare', text: 'The ray goes from water to air (denser to rarer), and 60° is larger than $C \\approx 48.6°$: $n \\sin 60° = \\tfrac43 \\times 0.866 = 1.15$ would need a sine above 1 in air, so no ray can leave. It is totally reflected.' }],
      explanation: 'Both conditions hold: denser to rarer, and an angle of incidence above the critical angle.',
      errors: [
        { value: 'b', mistake: 'Expected some light always to leave', why: 'Above the critical angle no refracted ray exists; all the light is reflected.', misconceptionId: 'tir-never-total', key: true },
        { value: 'c', mistake: 'Bent the ray towards the normal going into air', why: 'Light going into a rarer medium bends away from the normal, and here it cannot leave at all.', misconceptionId: 'tir-bends-towards' },
        { value: 'd', mistake: 'Let the ray pass without bending', why: 'Only a ray along the normal passes straight; at 60° the ray is totally reflected.', misconceptionId: 'tir-bends-towards' },
      ],
    },
    BOARD,
  ),
];
