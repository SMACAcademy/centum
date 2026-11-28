import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE_ADV, CHAPTER, ENTRANCE, agrees, n, numeric, readNumbers, show } from './kit';
import { ORD, betaMm, ydseOf } from './ydse';

/**
 * How the fringe pattern changes (concept `fringe-pattern`): β = λD/d under changes of λ, d and D; the apparatus in
 * a liquid (λ → λ/n, NCERT 10.3.1 with 10.5); two wavelengths whose bright fringes coincide; and (Entrance) the
 * shift of the pattern by a thin sheet over one slit. Answers are re-solved with ydse() from @centum/optics-sim.
 */

/** One change to the set-up: its wording, and the factor it applies to β. */
type Change = { text: string; factor: number; part: 'lambda' | 'd' | 'D' };
const D_CHANGES: Change[] = [
  { text: 'the slit separation is doubled', factor: 1 / 2, part: 'd' },
  { text: 'the slit separation is halved', factor: 2, part: 'd' },
  { text: 'the slit separation is made 1.5 times as large', factor: 2 / 3, part: 'd' },
];
const SCREEN_CHANGES: Change[] = [
  { text: 'the screen is moved to twice its distance from the slits', factor: 2, part: 'D' },
  { text: 'the screen is moved to half its distance from the slits', factor: 1 / 2, part: 'D' },
  { text: 'the screen is moved to 1.5 times its distance from the slits', factor: 1.5, part: 'D' },
];
const LIGHT_CHANGES: Change[] = [
  { text: 'light of 600 nm is replaced by light of 450 nm', factor: 3 / 4, part: 'lambda' },
  { text: 'light of 480 nm is replaced by light of 640 nm', factor: 4 / 3, part: 'lambda' },
  { text: 'light of 500 nm is replaced by light of 700 nm', factor: 7 / 5, part: 'lambda' },
];
const ALL_CHANGES = [...D_CHANGES, ...SCREEN_CHANGES, ...LIGHT_CHANGES];

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const fringeChange: Template<NumericQuestion> = {
  id: `${CHAPTER}.fringe-change`,
  chapterId: CHAPTER,
  conceptId: 'fringe-pattern',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const beta = rng.pick([1.2, 1.5, 1.8, 2.4, 3]);
    const groups = rng.shuffle([D_CHANGES, SCREEN_CHANGES, LIGHT_CHANGES]).slice(0, rng.pick([2, 3]));
    const changes = groups.map((g) => rng.pick(g));
    const factor = changes.reduce((f, c) => f * c.factor, 1);
    // Changes that cancel leave β as given: a learner who ignored every change would score, so such seeds are rejected.
    if (Math.abs(factor - 1) < 1e-9) return null;
    const after = beta * factor;
    if (Math.abs(Number(after.toPrecision(3)) - after) > 1e-9 * after) return null;
    const texts = changes.map((c) => c.text);
    const listed = texts.length === 3 ? `${texts[0]}, ${texts[1]} and ${texts[2]}` : texts.join(' and ');
    const dChange = changes.find((c) => c.part === 'd');
    const screen = changes.find((c) => c.part === 'D');
    const light = changes.find((c) => c.part === 'lambda');
    const errors: NumericQuestion['errors'] = [];
    if (dChange) errors.push({ value: (after / dChange.factor) * (1 / dChange.factor), mistake: 'Took β as proportional to d', why: 'β = λD/d: slits further apart give narrower fringes.', misconceptionId: 'fringe-d-direct' });
    if (screen) errors.push({ value: after / screen.factor, mistake: 'Left out the change of screen distance', why: 'β = λD/d grows in proportion to D.', misconceptionId: 'fringe-ignores-D' });
    if (light) errors.push({ value: (after / light.factor) * (1 / light.factor), mistake: 'Took β as inversely proportional to λ', why: 'Longer waves give wider fringes: β is proportional to λ.', misconceptionId: 'fringe-lambda-inverted' });
    return numeric({
      prompt: `In a double-slit experiment the fringes are ${n(beta)} mm wide. ${capital(listed)}. Find the new fringe width.`,
      hints: ['Write β = λD/d and see how each change scales it.', 'Multiply the old width by every factor in turn.'],
      working: [
        { title: 'Formula', text: '$\\beta = \\dfrac{\\lambda D}{d}$, so $\\beta\\prime = \\beta\\cdot\\dfrac{\\lambda\\prime}{\\lambda}\\cdot\\dfrac{D\\prime}{D}\\cdot\\dfrac{d}{d\\prime}$' },
        { title: 'Factors', text: changes.map((c) => `${c.text}: ×${n(c.factor, 3)}`).join('; ') },
        { title: 'Answer', text: `$\\beta\\prime = ${n(beta)}\\times${n(factor, 4)} = ${show(after, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'β is proportional to λ and D and inversely proportional to d, so the changes multiply.',
      exact: after,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors,
    });
  },
  verify: (q) => {
    const [beta] = readNumbers(q.prompt);
    const factor = ALL_CHANGES.filter((c) => q.prompt.toLowerCase().includes(c.text)).reduce((f, c) => f * c.factor, 1);
    return agrees(q, beta! * factor);
  },
};

/** [β in the liquid in mm, n] pairs whose width in air prints exactly; no liquid has n = 1.2 (house rules §16). */
const LIQUIDS: [number, number][] = [
  [1.6, 1.25],
  [3, 1.5],
  [1.2, 1.25],
  [2, 1.25],
  [2.4, 1.25],
  [1.2, 1.5],
  [1.6, 1.5],
  [2, 1.5],
  [1.5, 1.6],
  [2, 1.6],
];

export const fringeInMedium: Template<NumericQuestion> = {
  id: `${CHAPTER}.fringe-in-medium`,
  chapterId: CHAPTER,
  conceptId: 'fringe-pattern',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const [inLiquid, nn] = rng.pick(LIQUIDS);
    const inAir = inLiquid * nn;
    return numeric({
      prompt: `A double-slit set-up gives fringes ${n(inAir, 3)} mm wide in air. The whole set-up, source, slits and screen, is then placed in a clear liquid of refractive index ${nn}. Find the new fringe width.`,
      hints: ['In the liquid the wavelength becomes λ/n; d and D are unchanged.', 'So β becomes β/n.'],
      working: [
        { title: 'Wavelength', text: '$\\lambda\\prime = \\dfrac{\\lambda}{n}$, so $\\beta\\prime = \\dfrac{\\lambda\\prime D}{d} = \\dfrac{\\beta}{n}$' },
        { title: 'Substitute', text: `$\\beta\\prime = \\dfrac{${n(inAir, 3)}}{${nn}}$` },
        { title: 'Answer', text: `$\\beta\\prime = ${show(inLiquid, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'The liquid slows the light at the same frequency, so its wavelength, and with it every fringe, shrinks by n.',
      exact: inLiquid,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors: [
        { value: inAir * nn, mistake: 'Multiplied by n', why: 'The wavelength in the liquid is shorter, λ/n, so the fringes get narrower.', misconceptionId: 'medium-increases-beta' },
        { value: inAir, mistake: 'Kept the width in air', why: 'β depends on the wavelength, which changes in the liquid.', misconceptionId: 'medium-no-effect' },
      ],
    });
  },
  verify: (q) => {
    const [inAir, nn] = readNumbers(q.prompt);
    // Re-solve as a ydse in the liquid: any λ, d and D with this width in air, with λ/n.
    const lambda = 600;
    const D = 1;
    const d = (lambda * 1e-9 * D) / (inAir! * 1e-3) * 1e3;
    return agrees(q, ydseOf(lambda / nn!, D, d).beta * 1e3);
  },
};

/** Pairs of wavelengths in nm (longer first) and their least common multiple. */
const PAIRS: [number, number, number][] = [
  [600, 450, 1800],
  [600, 400, 1200],
  [500, 400, 2000],
  [540, 450, 2700],
  [720, 480, 1440],
  [630, 420, 1260],
  [560, 420, 1680],
  [600, 480, 2400],
];

export const coincidingFringes: Template<NumericQuestion> = {
  id: `${CHAPTER}.coinciding-fringes`,
  chapterId: CHAPTER,
  conceptId: 'fringe-pattern',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const [l1, l2, lcm] = rng.pick(PAIRS);
    const D = rng.pick([1, 1.2, 1.5, 2]);
    const d = rng.pick([0.3, 0.4, 0.5, 0.6, 0.8]);
    const y = betaMm(lcm, D, d);
    const n1 = lcm / l1;
    const n2 = lcm / l2;
    return numeric({
      prompt: `A double-slit experiment uses light with two wavelengths, ${l1} nm and ${l2} nm, together. The slits are ${d.toFixed(1)} mm apart and the screen is ${D.toFixed(1)} m away. Find the distance from the centre of the pattern to the nearest point, other than the centre itself, where a bright fringe of one colour lands exactly on a bright fringe of the other.`,
      hints: ['Bright fringes coincide where n₁λ₁ = n₂λ₂, with whole numbers n₁ and n₂.', 'Find the smallest such n₁λ₁, then y = n₁λ₁D/d.'],
      working: [
        { title: 'Condition', text: `$n_1\\times${l1} = n_2\\times${l2}$; the smallest whole numbers are $n_1 = ${n1}$, $n_2 = ${n2}$` },
        { title: 'Formula', text: `$y = \\dfrac{n_1\\lambda_1D}{d} = \\dfrac{${n1}\\times${l1}\\times10^{-9}\\times${D.toFixed(1)}}{${d.toFixed(1)}\\times10^{-3}}$` },
        { title: 'Answer', text: `$y = ${show(y, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: `Here the ${ORD[n1]} bright fringe of ${l1} nm meets the ${ORD[n2]} of ${l2} nm; the central maxima of course coincide too.`,
      exact: y,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'nm'],
      errors: [
        { value: betaMm(l1 + l2, D, d), mistake: 'Added the two wavelengths', why: 'Coincidence needs whole numbers of each wavelength to match: n₁λ₁ = n₂λ₂.', misconceptionId: 'coincide-sum' },
        { value: betaMm(l1, D, d), mistake: 'Took the first bright fringe of the longer wavelength', why: 'The first fringes of the two colours are at different places; they first meet at n₁λ₁ = n₂λ₂.', misconceptionId: 'coincide-first-fringe' },
      ],
    });
  },
  verify: (q) => {
    const [l1, l2, d, D] = readNumbers(q.prompt);
    const a = ydseOf(l1!, D!, d!);
    const b = ydseOf(l2!, D!, d!);
    for (let n1 = 1; n1 <= 20; n1++) {
      const y = a.yBright(n1);
      const n2 = Math.round(y / b.beta);
      if (n2 >= 1 && Math.abs(b.yBright(n2) - y) <= 1e-12) return agrees(q, y * 1e3);
    }
    return false;
  },
};

export const sheetShift: Template<NumericQuestion> = {
  id: `${CHAPTER}.sheet-shift`,
  chapterId: CHAPTER,
  conceptId: 'fringe-pattern',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const mu = rng.pick([1.5, 1.6]);
    const t = rng.pick([3, 4, 5, 6, 7.5]);
    const lambda = rng.pick([500, 600]);
    const D = rng.pick([1, 1.5]);
    const d = rng.pick([0.3, 0.5]);
    const shift = ((mu - 1) * t * 1e-6 * D) / (d * 1e-3) * 1e3;
    const fringes = ((mu - 1) * t * 1e-6) / (lambda * 1e-9);
    return numeric({
      prompt: `In Young’s experiment the slits are ${d.toFixed(1)} mm apart, the screen is ${D.toFixed(1)} m away and the light has wavelength ${lambda} nm. A thin transparent sheet of thickness ${n(t)} µm and refractive index ${mu} is placed over one slit. How far does the central bright fringe move?`,
      conventions: ['Give the size of the shift, to 3 significant figures.'],
      hints: ['The sheet adds an optical path (μ − 1)t to the light from its slit.', 'The central fringe moves to where yd/D = (μ − 1)t.'],
      working: [
        { title: 'Extra path', text: `$(\\mu - 1)t = ${n(mu - 1)}\\times${n(t)}\\times10^{-6}\\,\\text{m}$` },
        { title: 'Shift', text: `$\\Delta y = \\dfrac{(\\mu - 1)tD}{d} = \\dfrac{${n(mu - 1)}\\times${n(t)}\\times10^{-6}\\times${D.toFixed(1)}}{${d.toFixed(1)}\\times10^{-3}}$` },
        { title: 'Answer', text: `$\\Delta y = ${show(shift, 3).tex}\\,\\text{mm}$, towards the covered slit (${n(fringes, 3)} fringe widths)` },
      ],
      explanation: 'The fringe width is unchanged; the whole pattern slides towards the slit with the sheet.',
      exact: shift,
      sig: 3,
      unit: 'mm',
      unitChoices: ['mm', 'm', 'µm'],
      errors: [
        { value: (mu * t * 1e-6 * D) / (d * 1e-3) * 1e3, mistake: 'Used μt for the extra path', why: 'The sheet replaces a thickness t of air, so it adds only (μ − 1)t.', misconceptionId: 'sheet-forgot-minus-one' },
        { value: ((mu - 1) * t * 1e-6 * d * 1e-3) / D * 1e3, mistake: 'Swapped d and D', why: 'The shift is (μ − 1)t·D/d, like the fringe width λD/d.', misconceptionId: 'sheet-shift-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [d, D, lambda, t, mu] = readNumbers(q.prompt);
    // The shift in fringe widths is (μ − 1)t/λ; ydse() gives the width.
    const set = ydseOf(lambda!, D!, d!);
    return agrees(q, (((mu! - 1) * t! * 1e-6) / (lambda! * 1e-9)) * set.beta * 1e3);
  },
};

export const fringePatternTemplates = [fringeChange, fringeInMedium, coincidingFringes, sheetShift] as Template[];
