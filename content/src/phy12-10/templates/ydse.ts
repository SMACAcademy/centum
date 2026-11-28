import type { NumericQuestion, OpticsFigure } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { ydse } from '@centum/optics-sim';
import { CBSE_ADV, CHAPTER, agrees, n, numeric, readNumbers, show } from './kit';

/**
 * Young’s double-slit experiment (concept `ydse`, NCERT 10.5): fringe width β = λD/d, bright fringes at nλD/d, dark
 * fringes at (n + ½)λD/d with n = 0 for the first dark fringe (as in the 2026-27 reprint), and the angular width λ/d. CBSE asks for the final
 * expressions only, so these items use them and never ask for the derivation. Every answer is re-solved with ydse()
 * from @centum/optics-sim, which finds the positions from path differences.
 */

export const ORD = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'] as const;
const ordIndex = (word: string) => ORD.indexOf(word as (typeof ORD)[number]);

const LAMBDAS = [450, 500, 600, 700] as const;
const SCREENS = [1, 1.2, 1.5, 2] as const;
const SEPARATIONS = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6] as const;

/** β in mm for λ in nm, D in m and d in mm. */
export const betaMm = (lambda: number, D: number, d: number) => (lambda * 1e-9 * D) / (d * 1e-3) * 1e3;
/** The independent check: ydse() in metres. */
export const ydseOf = (lambda: number, D: number, d: number) => ydse({ d: d * 1e-3, D, lambda: lambda * 1e-9 });

const DARK_COUNT = 'Count fringes outwards from the central bright fringe: the first dark fringe is the one nearest to it.';

/**
 * The set-up drawn schematically. It prints only the given d, D and λ, so it never shows a fringe position or width
 * (Review Focus 2); a seed whose answer happens to equal d in millimetres is drawn without its figure.
 */
export function ydseFigure(lambda: number, D: number, d: number, answerMm: number): OpticsFigure | undefined {
  if (Math.abs(answerMm - d) <= 0.02 * Math.max(answerMm, d)) return undefined;
  return {
    type: 'optics',
    scene: 'ydse',
    params: {},
    labels: { S: 'S', S1: 'S₁', S2: 'S₂', O: 'O', d: `d = ${d.toFixed(2)} mm`, D: `D = ${D.toFixed(1)} m`, lambda: `λ = ${lambda} nm`, screen: 'screen' },
    ariaSummary: `Young’s double slit: a source S lights two slits S₁ and S₂, ${d.toFixed(2)} mm apart, with light of wavelength ${lambda} nm; the screen is ${D.toFixed(1)} m away, with O on the centre line.`,
  };
}

const setUp = (lambda: number, D: number, d: number) =>
  `In Young’s double-slit experiment the slits are ${d.toFixed(2)} mm apart, the screen is ${D.toFixed(1)} m away and the light has wavelength ${lambda} nm.`;

export const fringeWidth: Template<NumericQuestion> = {
  id: `${CHAPTER}.fringe-width`,
  chapterId: CHAPTER,
  conceptId: 'ydse',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const D = rng.pick(SCREENS);
    const d = rng.pick(SEPARATIONS);
    const beta = betaMm(lambda, D, d);
    const figure = ydseFigure(lambda, D, d, beta);
    return numeric({
      prompt: `${setUp(lambda, D, d)} Find the fringe width.`,
      ...(figure ? { figure } : {}),
      hints: ['β = λD/d.', 'Put every length in metres first: 1 nm = 10⁻⁹ m, 1 mm = 10⁻³ m.'],
      working: [
        { title: 'Formula', text: '$\\beta = \\dfrac{\\lambda D}{d}$' },
        { title: 'Substitute', text: `$\\beta = \\dfrac{${lambda}\\times10^{-9}\\times${D.toFixed(1)}}{${d.toFixed(2)}\\times10^{-3}}\\,\\text{m}$` },
        { title: 'Answer', text: `$\\beta = ${show(beta, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'The fringe width is the distance between neighbouring bright fringes, and also between neighbouring dark ones.',
      exact: beta,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors: [
        { value: (lambda * 1e-9 * d * 1e-3) / D * 1e3, mistake: 'Swapped d and D', why: 'Fringes widen as the screen moves away and narrow as the slits move apart: β = λD/d.', misconceptionId: 'fringe-d-D-swapped' },
        { value: (lambda * 1e-9 * D) / d * 1e3, mistake: 'Left d in millimetres', why: 'With λ and D in metres, d must be in metres too: 10⁻³ m per mm.', misconceptionId: 'mm-not-converted' },
        { value: 2 * beta, mistake: 'Used 2λD/d', why: 'Neighbouring two-slit fringes are λD/d apart; the factor 2 belongs to the central maximum of a single slit, a different pattern.', misconceptionId: 'beta-is-central-width' },
      ],
    });
  },
  verify: (q) => {
    const [d, D, lambda] = readNumbers(q.prompt);
    return agrees(q, ydseOf(lambda!, D!, d!).beta * 1e3);
  },
};

export const nthBright: Template<NumericQuestion> = {
  id: `${CHAPTER}.nth-bright`,
  chapterId: CHAPTER,
  conceptId: 'ydse',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const D = rng.pick(SCREENS);
    const d = rng.pick(SEPARATIONS);
    const k = rng.pick([2, 3, 4, 5]);
    const beta = betaMm(lambda, D, d);
    const y = k * beta;
    const figure = ydseFigure(lambda, D, d, y);
    return numeric({
      prompt: `${setUp(lambda, D, d)} How far from the central bright fringe is the ${ORD[k]} bright fringe?`,
      ...(figure ? { figure } : {}),
      hints: ['The nth bright fringe is at y = nλD/d.', 'The central fringe is n = 0, so the first bright fringe beside it is n = 1.'],
      working: [
        { title: 'Formula', text: '$y_n = \\dfrac{n\\lambda D}{d}$' },
        { title: 'Substitute', text: `$y_{${k}} = \\dfrac{${k}\\times${lambda}\\times10^{-9}\\times${D.toFixed(1)}}{${d.toFixed(2)}\\times10^{-3}}\\,\\text{m}$` },
        { title: 'Answer', text: `$y_{${k}} = ${show(y, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'Bright fringes are equally spaced, one fringe width apart, starting from the central one.',
      exact: y,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors: [
        { value: (k - 0.5) * beta, mistake: 'Used the dark-fringe condition', why: 'Bright fringes have a path difference nλ; (n + ½)λ gives the dark ones.', misconceptionId: 'bright-dark-swapped' },
        { value: (k - 1) * beta, mistake: 'Counted the central fringe as the first', why: 'The central fringe is the zeroth; the nth bright fringe is n fringe widths from it.', misconceptionId: 'counted-central-as-first' },
      ],
    });
  },
  verify: (q) => {
    const [d, D, lambda] = readNumbers(q.prompt);
    const k = ordIndex(/the (\w+) bright fringe\?/.exec(q.prompt)![1]!);
    return agrees(q, ydseOf(lambda!, D!, d!).yBright(k) * 1e3);
  },
};

export const nthDark: Template<NumericQuestion> = {
  id: `${CHAPTER}.nth-dark`,
  chapterId: CHAPTER,
  conceptId: 'ydse',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const D = rng.pick(SCREENS);
    const d = rng.pick(SEPARATIONS);
    const k = rng.pick([1, 2, 3, 4]);
    const beta = betaMm(lambda, D, d);
    const y = (k - 0.5) * beta;
    const figure = ydseFigure(lambda, D, d, y);
    return numeric({
      prompt: `${setUp(lambda, D, d)} How far from the central bright fringe is the ${ORD[k]} dark fringe?`,
      conventions: [DARK_COUNT, 'Give the answer to 3 significant figures.'],
      ...(figure ? { figure } : {}),
      hints: ['Dark fringes have a path difference of an odd number of half wavelengths.', 'The first dark fringe is half a fringe width from the centre: y = (n + ½)λD/d with n = 0 for the first dark fringe.'],
      working: [
        { title: 'Formula', text: `$y = \\left(n + \\tfrac{1}{2}\\right)\\dfrac{\\lambda D}{d}$, with $n = 0$ for the first dark fringe${k > 1 ? `, so $n = ${k - 1}$ for the ${ORD[k]}` : ''}` },
        { title: 'Fringe width', text: `$\\beta = \\dfrac{${lambda}\\times10^{-9}\\times${D.toFixed(1)}}{${d.toFixed(2)}\\times10^{-3}}\\,\\text{m} = ${show(beta, 4).tex}\\,\\text{mm}$` },
        { title: 'Answer', text: `$y = ${n(k - 0.5)}\\times${show(beta, 4).tex} = ${show(y, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'Each dark fringe sits midway between two bright ones.',
      exact: y,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors: [
        { value: k * beta, mistake: 'Used the bright-fringe condition', why: 'nλD/d is the nth bright fringe; the dark ones lie half a fringe width closer.', misconceptionId: 'bright-dark-swapped' },
        { value: (k + 0.5) * beta, mistake: 'Used (n + ½) with the first dark fringe as n = 1', why: `In y = (n + ½)λD/d the first dark fringe is n = 0${k > 1 ? `, so the ${ORD[k]} is n = ${k - 1}` : ', half a fringe width from the centre'}.`, misconceptionId: 'dark-count-off-by-one' },
      ],
    });
  },
  verify: (q) => {
    const [d, D, lambda] = readNumbers(q.prompt);
    const k = ordIndex(/the (\w+) dark fringe\?/.exec(q.prompt)![1]!);
    return agrees(q, ydseOf(lambda!, D!, d!).yDark(k) * 1e3);
  },
};

export const wavelengthFromFringes: Template<NumericQuestion> = {
  id: `${CHAPTER}.wavelength-from-fringes`,
  chapterId: CHAPTER,
  conceptId: 'ydse',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const D = rng.pick(SCREENS);
    const d = rng.pick(SEPARATIONS);
    const p = rng.pick([1, 2, 3]);
    const q = rng.pick([2, 3, 4, 5].filter((x) => x > p));
    const same = rng.bool();
    const k = same ? q - p : q + p;
    const x = k * betaMm(lambda, D, d);
    // The printed distance must be exact (at most 3 significant figures), so the wavelength comes back exactly.
    if (Math.abs(Number(x.toPrecision(3)) - x) > 1e-9 * x) return null;
    const where = same
      ? `The ${ORD[p]} and the ${ORD[q]} bright fringes on the same side of the central fringe are ${n(x, 3)} mm apart.`
      : `The ${ORD[p]} bright fringe on one side of the central fringe and the ${ORD[q]} bright fringe on the other side are ${n(x, 3)} mm apart.`;
    const wrongK = same ? q + p : q - p;
    return numeric({
      prompt: `In Young’s double-slit experiment the slits are ${d.toFixed(2)} mm apart and the screen is ${D.toFixed(1)} m away. ${where} Find the wavelength of the light.`,
      hints: ['How many fringe widths lie between the two fringes? Count the gaps, and mind which side each fringe is on.', 'Then β = (distance)/(number of gaps) and λ = βd/D.'],
      working: [
        { title: 'Fringe widths between', text: same ? `${q} − ${p} = ${k} fringe widths` : `${p} + ${q} = ${k} fringe widths` },
        { title: 'Fringe width', text: `$\\beta = \\dfrac{${n(x, 3)}}{${k}} = ${n(x / k, 4)}\\,\\text{mm}$` },
        { title: 'Formula', text: '$\\lambda = \\dfrac{\\beta d}{D}$' },
        { title: 'Answer', text: `$\\lambda = \\dfrac{${n(x / k, 4)}\\times10^{-3}\\times${d.toFixed(2)}\\times10^{-3}}{${D.toFixed(1)}} = ${show(lambda, 3).tex}\\,\\text{nm}$` },
      ],
      explanation: 'Fringes on opposite sides of the centre are separated by the sum of their orders; on the same side, by the difference.',
      exact: lambda,
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'mm', 'm'],
      errors: [
        { value: (x * d) / (wrongK * D) * 1e3, mistake: same ? 'Added the orders of two fringes on the same side' : 'Subtracted the orders of fringes on opposite sides', why: 'On the same side the gap is the difference of the orders; across the centre it is the sum.', misconceptionId: 'fringe-gap-count' },
        { value: (x * d) / ((k + 1) * D) * 1e3, mistake: 'Counted fringes instead of gaps', why: k === 1 ? 'Two neighbouring fringes are only one fringe width apart.' : `${k + 1} fringes span only ${k} fringe widths.`, misconceptionId: 'fringe-gap-count' },
        { value: ((x * 1e-3 * D) / (k * d * 1e-3)) * 1e9, mistake: 'Swapped d and D', why: 'From β = λD/d, λ = βd/D.', misconceptionId: 'fringe-d-D-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [d, D, x] = readNumbers(q.prompt);
    const same = /The (\w+) and the (\w+) bright fringes on the same side/.exec(q.prompt);
    const opposite = /The (\w+) bright fringe on one side of the central fringe and the (\w+) bright fringe on the other side/.exec(q.prompt);
    const [p, r] = (same ?? opposite)!.slice(1, 3).map(ordIndex) as [number, number];
    // Find λ from the gap, then re-solve the two fringe positions with ydse() and check they are x apart.
    const k = same ? r - p : r + p;
    const lambdaNm = ((x! * 1e-3 * d! * 1e-3) / (k * D!)) * 1e9;
    const set = ydseOf(lambdaNm, D!, d!);
    const apart = Math.abs(set.yBright(r) - (same ? set.yBright(p) : set.yBright(-p))) * 1e3;
    return Math.abs(apart - x!) <= 1e-9 * x! && agrees(q, lambdaNm);
  },
};

export const angularFringeWidth: Template<NumericQuestion> = {
  id: `${CHAPTER}.angular-fringe-width`,
  chapterId: CHAPTER,
  conceptId: 'ydse',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const D = rng.pick(SCREENS);
    const d = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
    const theta = (lambda * 1e-9) / (d * 1e-3);
    return numeric({
      prompt: `${setUp(lambda, D, d)} Find the angular fringe width, in radians.`,
      hints: ['The angular fringe width is the fringe width divided by the screen distance.', 'θ = β/D = λ/d: it does not depend on D.'],
      working: [
        { title: 'Formula', text: '$\\theta = \\dfrac{\\beta}{D} = \\dfrac{\\lambda}{d}$' },
        { title: 'Substitute', text: `$\\theta = \\dfrac{${lambda}\\times10^{-9}}{${d.toFixed(2)}\\times10^{-3}}$` },
        { title: 'Answer', text: `$\\theta = ${show(theta, 3).tex}\\,\\text{rad}$` },
      ],
      explanation: 'Moving the screen changes the fringe width but not the angle each fringe subtends at the slits.',
      exact: theta,
      sig: 3,
      unit: 'rad',
      errors: [
        { value: (lambda * 1e-9 * D) / (d * 1e-3), mistake: 'Gave the fringe width in metres', why: 'β = λD/d is a length; the angular width divides by D again: λ/d.', misconceptionId: 'angular-uses-D' },
        { value: (d * 1e-3) / (lambda * 1e-9), mistake: 'Turned the ratio upside down', why: 'Closer slits spread the fringes: θ = λ/d.', misconceptionId: 'angular-inverted' },
        { value: (lambda * 1e-9) / d, mistake: 'Left d in millimetres', why: 'λ is in metres, so d must be too.', misconceptionId: 'mm-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [d, D, lambda] = readNumbers(q.prompt);
    return agrees(q, ydseOf(lambda!, D!, d!).angularWidth);
  },
};

export const fringeSeparation: Template<NumericQuestion> = {
  id: `${CHAPTER}.fringe-separation`,
  chapterId: CHAPTER,
  conceptId: 'ydse',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const lambda = rng.pick([500, 600]);
    const D = rng.pick([1, 1.5, 2]);
    const d = rng.pick([0.3, 0.4, 0.5, 0.6]);
    const p = rng.pick([1, 2, 3, 4]);
    const q = rng.pick([1, 2, 3, 4]);
    const same = rng.bool();
    const beta = betaMm(lambda, D, d);
    const darkAt = (q - 0.5) * beta;
    const y = same ? Math.abs(p * beta - darkAt) : p * beta + darkAt;
    const figure = ydseFigure(lambda, D, d, y);
    return numeric({
      prompt: `${setUp(lambda, D, d)} Find the distance between the ${ORD[p]} bright fringe and the ${ORD[q]} dark fringe, ${same ? 'both on the same side' : 'on opposite sides'} of the central fringe.`,
      conventions: [DARK_COUNT, 'Give the answer to 3 significant figures.'],
      ...(figure ? { figure } : {}),
      hints: ['Find each position from the centre: bright at nβ, dark at (n + ½)β with n = 0 for the first dark fringe.', 'Same side: subtract. Opposite sides: add.'],
      working: [
        { title: 'Fringe width', text: `$\\beta = \\dfrac{\\lambda D}{d} = ${show(beta, 4).tex}\\,\\text{mm}$` },
        { title: 'Positions', text: `bright: $${p}\\beta = ${show(p * beta, 4).tex}\\,\\text{mm}$; dark: $${n(q - 0.5)}\\beta = ${show(darkAt, 4).tex}\\,\\text{mm}$` },
        { title: 'Answer', text: `${same ? 'Subtract' : 'Add'}: $${show(y, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'Measure every fringe from the central one, then combine the two positions by their sides.',
      exact: y,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors: [
        { value: same ? Math.abs(p - q) * beta : (p + q) * beta, mistake: 'Placed the dark fringe like a bright one', why: `The ${ORD[q]} dark fringe is at ${n(q - 0.5)}β, half a fringe width inside the ${ORD[q]} bright fringe.`, misconceptionId: 'bright-dark-swapped' },
        { value: same ? p * beta + darkAt : Math.abs(p * beta - darkAt), mistake: same ? 'Added positions on the same side' : 'Subtracted positions on opposite sides', why: 'Fringes on opposite sides are separated by the sum of their distances from the centre; on the same side, by the difference.', misconceptionId: 'fringe-gap-count' },
        { value: same ? Math.abs(p * beta - (q + 0.5) * beta) : p * beta + (q + 0.5) * beta, mistake: 'Used (n + ½)β with the first dark fringe as n = 1', why: `In (n + ½)β the first dark fringe is n = 0, at 0.5β${q > 1 ? `, so the ${ORD[q]} is at ${n(q - 0.5)}β` : ''}.`, misconceptionId: 'dark-count-off-by-one' },
      ],
    });
  },
  verify: (q) => {
    const [d, D, lambda] = readNumbers(q.prompt);
    const m = /between the (\w+) bright fringe and the (\w+) dark fringe, (both on the same side|on opposite sides)/.exec(q.prompt)!;
    const p = ordIndex(m[1]!);
    const k = ordIndex(m[2]!);
    const set = ydseOf(lambda!, D!, d!);
    const dark = m[3]!.startsWith('both') ? set.yDark(k) : set.yDark(-k);
    return agrees(q, Math.abs(set.yBright(p) - dark) * 1e3);
  },
};

export const ydseTemplates = [fringeWidth, nthBright, nthDark, wavelengthFromFringes, angularFringeWidth, fringeSeparation] as Template[];
