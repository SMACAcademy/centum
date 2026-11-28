import type { McqQuestion, NumericQuestion, OpticsFigure } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { singleSlit } from '@centum/optics-sim';
import { CBSE_ADV, CHAPTER, ENTRANCE, agrees, mcq, numeric, readNumbers, show } from './kit';
import { ORD } from './ydse';

/**
 * Diffraction at a single slit (concepts `single-slit` and `central-maximum`, NCERT 10.6.1): minima at θ ≈ nλ/a.
 * The width of the central maximum is qualitative for CBSE, so its number, 2λD/a, is asked only in entrance form,
 * and CBSE items ask only how it changes. Answers are re-solved with singleSlit() from @centum/optics-sim.
 */

const LAMBDAS = [450, 500, 600, 700] as const;
const WIDTHS = [0.1, 0.15, 0.2, 0.25, 0.3, 0.5] as const;
const ofSlit = (a: number, D: number, lambda: number) => singleSlit({ a: a * 1e-3, D, lambda: lambda * 1e-9 });

/** The slit and screen drawn schematically, printing a, D and λ only (never a position or the width asked for). */
function slitFigure(lambda: number, D: number, a: number, answerMm: number): OpticsFigure | undefined {
  if (Math.abs(answerMm - a) <= 0.02 * Math.max(answerMm, a)) return undefined;
  return {
    type: 'optics',
    scene: 'single-slit',
    params: {},
    labels: { a: `a = ${a.toFixed(2)} mm`, D: `D = ${D.toFixed(1)} m`, lambda: `λ = ${lambda} nm`, O: 'O', screen: 'screen' },
    ariaSummary: `A plane wave of wavelength ${lambda} nm falls on a slit ${a.toFixed(2)} mm wide; the screen is ${D.toFixed(1)} m away, with O opposite the slit.`,
  };
}

export const slitMinimumAngle: Template<NumericQuestion> = {
  id: `${CHAPTER}.slit-minimum-angle`,
  chapterId: CHAPTER,
  conceptId: 'single-slit',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const a = rng.pick(WIDTHS);
    const k = rng.pick([1, 2, 3]);
    const theta = (k * lambda * 1e-9) / (a * 1e-3);
    return numeric({
      prompt: `Light of wavelength ${lambda} nm falls normally on a single slit ${a.toFixed(2)} mm wide. At what angle from the straight-through direction is the ${ORD[k]} minimum of the diffraction pattern? Give the angle in radians.`,
      hints: ['The minima of a single slit are at θ ≈ nλ/a (n = 1, 2, 3, …).', 'Put λ and a in metres.'],
      working: [
        { title: 'Formula', text: '$\\theta_n \\approx \\dfrac{n\\lambda}{a}$' },
        { title: 'Substitute', text: `$\\theta_{${k}} = \\dfrac{${k}\\times${lambda}\\times10^{-9}}{${a.toFixed(2)}\\times10^{-3}}$` },
        { title: 'Answer', text: `$\\theta_{${k}} = ${show(theta, 3).tex}\\,\\text{rad}$` },
      ],
      explanation: 'The minima are equally spaced in angle, λ/a apart, on both sides of the central maximum.',
      exact: theta,
      sig: 3,
      unit: 'rad',
      errors: [
        { value: ((k + 0.5) * lambda * 1e-9) / (a * 1e-3), mistake: 'Used (n + ½)λ/a', why: 'That is where the secondary maxima are; the minima are at nλ/a.', misconceptionId: 'minimum-is-maximum' },
        { value: (2 * k * lambda * 1e-9) / (a * 1e-3), mistake: 'Doubled the angle', why: 'The nth minimum is nλ/a from the centre line; 2nλ/a is the angle between the nth minima on the two sides.', misconceptionId: 'minimum-doubled' },
        { value: (a * 1e-3) / (k * lambda * 1e-9), mistake: 'Turned the ratio upside down', why: 'A narrower slit spreads the light more: θ = nλ/a.', misconceptionId: 'slit-ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, a] = readNumbers(q.prompt);
    const k = ORD.indexOf(/the (\w+) minimum/.exec(q.prompt)![1]! as (typeof ORD)[number]);
    // With D = 1, yMin(n) is sin θ = nλ/a, which the small-angle answer uses for θ.
    return agrees(q, ofSlit(a!, 1, lambda!).yMin(k));
  },
};

export const minimumOnScreen: Template<NumericQuestion> = {
  id: `${CHAPTER}.minimum-on-screen`,
  chapterId: CHAPTER,
  conceptId: 'single-slit',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const a = rng.pick(WIDTHS);
    const D = rng.pick([1, 1.5, 2]);
    const k = rng.pick([1, 2, 3]);
    const y = (k * lambda * 1e-9 * D) / (a * 1e-3) * 1e3;
    const figure = slitFigure(lambda, D, a, y);
    return numeric({
      prompt: `Light of wavelength ${lambda} nm falls normally on a single slit ${a.toFixed(2)} mm wide, and the pattern is seen on a screen ${D.toFixed(1)} m away. How far from the centre of the pattern is the ${ORD[k]} minimum?`,
      ...(figure ? { figure } : {}),
      hints: ['The nth minimum is at θ ≈ nλ/a.', 'On the screen, y = Dθ = nλD/a.'],
      working: [
        { title: 'Formula', text: '$y_n = D\\theta_n = \\dfrac{n\\lambda D}{a}$' },
        { title: 'Substitute', text: `$y_{${k}} = \\dfrac{${k}\\times${lambda}\\times10^{-9}\\times${D.toFixed(1)}}{${a.toFixed(2)}\\times10^{-3}}\\,\\text{m}$` },
        { title: 'Answer', text: `$y_{${k}} = ${show(y, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'The distances double and treble for the second and third minima: they are equally spaced.',
      exact: y,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors: [
        { value: ((k + 0.5) * lambda * 1e-9 * D) / (a * 1e-3) * 1e3, mistake: 'Used (n + ½)λ/a', why: 'That places a secondary maximum, not a minimum.', misconceptionId: 'minimum-is-maximum' },
        { value: (2 * k * lambda * 1e-9 * D) / (a * 1e-3) * 1e3, mistake: 'Doubled the distance', why: 'The nth minimum is nλD/a from the centre; 2nλD/a is the distance between the nth minima on the two sides.', misconceptionId: 'minimum-doubled' },
        { value: (k * lambda * 1e-9 * a * 1e-3) / D * 1e3, mistake: 'Swapped a and D', why: 'A narrower slit and a farther screen both spread the pattern: y = nλD/a.', misconceptionId: 'slit-ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, a, D] = readNumbers(q.prompt);
    const k = ORD.indexOf(/the (\w+) minimum\?/.exec(q.prompt)![1]! as (typeof ORD)[number]);
    return agrees(q, ofSlit(a!, D!, lambda!).yMin(k) * 1e3);
  },
};

export const centralWidth: Template<NumericQuestion> = {
  id: `${CHAPTER}.central-width`,
  chapterId: CHAPTER,
  conceptId: 'central-maximum',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const a = rng.pick(WIDTHS);
    const D = rng.pick([1, 1.5, 2]);
    const w = (2 * lambda * 1e-9 * D) / (a * 1e-3) * 1e3;
    const figure = slitFigure(lambda, D, a, w);
    return numeric({
      prompt: `Light of wavelength ${lambda} nm falls normally on a slit ${a.toFixed(2)} mm wide. Find the width of the central maximum on a screen ${D.toFixed(1)} m away.`,
      ...(figure ? { figure } : {}),
      hints: ['The central maximum runs from the first minimum on one side to the first minimum on the other.', 'Each first minimum is λD/a from the centre.'],
      working: [
        { title: 'First minima', text: '$y_1 = \\pm\\dfrac{\\lambda D}{a}$' },
        { title: 'Formula', text: '$w = \\dfrac{2\\lambda D}{a}$' },
        { title: 'Answer', text: `$w = \\dfrac{2\\times${lambda}\\times10^{-9}\\times${D.toFixed(1)}}{${a.toFixed(2)}\\times10^{-3}} = ${show(w, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'The central maximum is twice as wide as each secondary maximum.',
      exact: w,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors: [
        { value: w / 2, mistake: 'Gave the distance to the first minimum', why: 'The central maximum spans both sides of the centre: 2λD/a.', misconceptionId: 'central-half-width' },
        { value: (2 * lambda * 1e-9 * a * 1e-3) / D * 1e3, mistake: 'Swapped a and D', why: 'A narrower slit gives a wider maximum: w = 2λD/a.', misconceptionId: 'central-ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, a, D] = readNumbers(q.prompt);
    return agrees(q, ofSlit(a!, D!, lambda!).centralWidth * 1e3);
  },
};

const WIDER = 'Wider, and still twice as wide as each secondary maximum';
const NARROWER = 'Narrower, and still twice as wide as each secondary maximum';
const SAME = 'Unchanged in width';
const WIDER_EQUAL = 'Wider, and now as wide as each secondary maximum';
const NARROWER_EQUAL = 'Narrower, and now as wide as each secondary maximum';

type WidthCase = { change: string; wider: boolean; keyMistake: string; keyWhy: string; keyId: string; sameId: string; sameWhy: string };
const WIDTH_CASES: WidthCase[] = [
  { change: 'the slit is made narrower', wider: true, keyMistake: 'Thought a narrower slit makes a narrower maximum', keyWhy: 'The first minima are at θ = ±λ/a: a smaller a spreads them further apart.', keyId: 'narrow-slit-narrower', sameId: 'central-fixed', sameWhy: 'The slit width sets the angle λ/a of the first minima, so the width must change.' },
  { change: 'the slit is made wider', wider: false, keyMistake: 'Thought a wider slit spreads the light more', keyWhy: 'With a larger a, the first minima at ±λ/a move closer to the centre.', keyId: 'narrow-slit-narrower', sameId: 'central-fixed', sameWhy: 'The slit width sets the angle λ/a of the first minima, so the width must change.' },
  { change: 'red light is replaced by blue light', wider: false, keyMistake: 'Thought blue light spreads more', keyWhy: 'Blue light has a shorter wavelength, so λ/a, and the central maximum, are smaller.', keyId: 'blue-wider', sameId: 'central-fixed', sameWhy: 'The angle of the first minima, λ/a, depends on the wavelength.' },
  { change: 'blue light is replaced by red light', wider: true, keyMistake: 'Thought red light spreads less', keyWhy: 'Red light has the longer wavelength, so λ/a is larger: the red pattern is the wider one.', keyId: 'blue-wider', sameId: 'central-fixed', sameWhy: 'The angle of the first minima, λ/a, depends on the wavelength.' },
  { change: 'the screen is moved further from the slit', wider: true, keyMistake: 'Thought the pattern shrinks with distance', keyWhy: 'The angles stay the same, so on a farther screen the same angle covers more distance.', keyId: 'central-ignores-distance', sameId: 'central-ignores-distance', sameWhy: 'The angular width is fixed, but its width on the screen is D times that angle.' },
];

export const centralWidthChange: Template<McqQuestion> = {
  id: `${CHAPTER}.central-width-change`,
  chapterId: CHAPTER,
  conceptId: 'central-maximum',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const c = rng.pick(WIDTH_CASES);
    const correct = c.wider ? WIDER : NARROWER;
    return mcq(rng, {
      prompt: `A single slit lit by a parallel beam gives a diffraction pattern on a screen. What happens to the central maximum when ${c.change}, everything else staying the same?`,
      hints: ['The central maximum lies between the first minima, at θ = ±λ/a.', 'The secondary maxima are each λ/a wide in angle, so the central one is always twice as wide.'],
      working: [
        { title: 'Edges', text: 'First minima at $\\theta = \\pm\\dfrac{\\lambda}{a}$, so the central maximum spans an angle $\\dfrac{2\\lambda}{a}$ and a width proportional to $\\dfrac{\\lambda D}{a}$ on the screen.' },
        { title: 'Answer', text: correct },
      ],
      explanation: 'Only the size of the pattern changes; the central maximum stays twice as wide as the others.',
      correct,
      errors: [
        { value: c.wider ? NARROWER : WIDER, mistake: c.keyMistake, why: c.keyWhy, misconceptionId: c.keyId, key: true },
        { value: SAME, mistake: 'Thought the width cannot change', why: c.sameWhy, misconceptionId: c.sameId },
        { value: c.wider ? WIDER_EQUAL : NARROWER_EQUAL, mistake: 'Thought the central maximum loses its double width', why: 'Every minimum moves in proportion, so the central maximum stays twice as wide as each secondary maximum.', misconceptionId: 'central-same-as-secondary' },
      ],
    });
  },
  verify: (q) => {
    const c = WIDTH_CASES.find((x) => q.prompt.includes(x.change));
    if (!c) return false;
    // Re-solve: the central width before and after the change, with singleSlit().
    const before = ofSlit(0.2, 1, c.change.includes('red light is replaced') ? 650 : 450).centralWidth;
    const after =
      c.change === 'the slit is made narrower'
        ? ofSlit(0.1, 1, 450).centralWidth
        : c.change === 'the slit is made wider'
          ? ofSlit(0.4, 1, 450).centralWidth
          : c.change === 'red light is replaced by blue light'
            ? ofSlit(0.2, 1, 450).centralWidth
            : c.change === 'blue light is replaced by red light'
              ? ofSlit(0.2, 1, 650).centralWidth
              : ofSlit(0.2, 2, 450).centralWidth;
    return q.options.find((o) => o.id === q.answer)?.text === (after > before ? WIDER : NARROWER);
  },
};

export const singleSlitTemplates = [slitMinimumAngle, minimumOnScreen, centralWidth, centralWidthChange] as Template[];
