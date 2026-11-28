import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { ydse } from '@centum/optics-sim';
import { CBSE_ADV, CHAPTER, ENTRANCE, agrees, mcq, n, numeric, readNumbers, show } from './kit';

/**
 * Superposition and coherence (concepts `superposition` and `coherence`, NCERT 10.4–10.5): φ = 2πΔ/λ, the
 * conditions nλ and (n + ½)λ, I = 4I₀cos²(φ/2) = I_max cos²(φ/2), incoherent sources adding to 2I₀, and (Entrance)
 * two unequal sources. The YDSE-geometry item is re-solved with ydse() from @centum/optics-sim.
 */

/** Path differences as fractions [p, q] of the wavelength, chosen so the phases work out by hand. */
const PHASE_FRACTIONS: [number, number][] = [
  [1, 4],
  [1, 3],
  [1, 6],
  [3, 4],
  [1, 8],
  [2, 3],
  [3, 2],
  [5, 4],
];

export const pathPhase: Template<NumericQuestion> = {
  id: `${CHAPTER}.path-phase`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick([480, 600, 720]);
    const [p, q] = rng.pick(PHASE_FRACTIONS);
    const delta = (lambda * p) / q;
    const phi = (2 * Math.PI * delta) / lambda;
    return numeric({
      prompt: `Two coherent sources send out light of wavelength ${lambda} nm in phase. At a point P the two waves have a path difference of ${delta} nm. Find the phase difference between them at P, in radians.`,
      hints: ['One whole wavelength of path is one whole cycle of phase, 2π rad.', 'φ = (2π/λ) × Δ.'],
      working: [
        { title: 'Formula', text: '$\\phi = \\dfrac{2\\pi}{\\lambda}\\,\\Delta$' },
        { title: 'Substitute', text: `$\\phi = \\dfrac{2\\pi\\times${delta}}{${lambda}} = 2\\pi\\times\\dfrac{${p}}{${q}}$` },
        { title: 'Answer', text: `$\\phi = ${show(phi, 3).tex}\\,\\text{rad}$` },
      ],
      explanation: 'Path difference and phase difference say the same thing in two units: Δ in metres, φ in radians.',
      exact: phi,
      sig: 3,
      unit: 'rad',
      errors: [
        { value: (Math.PI * delta) / lambda, mistake: 'Used π instead of 2π', why: 'A whole wavelength is a whole cycle, 2π rad, not π.', misconceptionId: 'phase-no-2' },
        { value: (2 * Math.PI * lambda) / delta, mistake: 'Turned the ratio upside down', why: 'φ grows with the path difference: φ = 2πΔ/λ.', misconceptionId: 'phase-inverted' },
        { value: delta / lambda, mistake: 'Gave Δ/λ', why: 'Δ/λ counts wavelengths; multiply by 2π to get radians.', misconceptionId: 'phase-in-waves' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, delta] = readNumbers(q.prompt);
    return agrees(q, (2 * Math.PI * delta!) / lambda!);
  },
};

const BRIGHT = 'A bright fringe: the waves arrive in phase, 4I₀';
const DARK = 'A dark fringe: the waves arrive in opposite phase, zero intensity';
const BETWEEN = 'Neither: the intensity lies between, 2I₀';
const ONE_WAVE = 'Neither: the intensity is that of one wave, I₀';

/** What the point is, from the path difference in quarter wavelengths. */
const kindOf = (quarters: number) => (quarters % 4 === 0 ? BRIGHT : quarters % 2 === 0 ? DARK : BETWEEN);

export const brightOrDark: Template<McqQuestion> = {
  id: `${CHAPTER}.bright-or-dark`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick([500, 600, 640]);
    const quarters = rng.pick([2, 3, 4, 5, 6, 7, 8, 10, 12, 14]);
    const delta = (lambda * quarters) / 4;
    const correct = kindOf(quarters);
    const errors =
      correct === BRIGHT
        ? [
            { value: DARK, mistake: 'Took a whole number of wavelengths as cancelling', why: 'Δ = nλ brings crest onto crest: the waves are in phase.', misconceptionId: 'whole-wave-dark', key: true as const },
            { value: BETWEEN, mistake: 'Thought only the centre is fully bright', why: 'Every point with Δ = nλ is a full bright fringe, 4I₀.', misconceptionId: 'partial-at-fringe' },
            { value: ONE_WAVE, mistake: 'Gave the intensity of one wave', why: 'Two waves in phase double the amplitude, so the intensity is four times I₀.', misconceptionId: 'intensity-one-wave' },
          ]
        : correct === DARK
          ? [
              { value: BRIGHT, mistake: 'Took an odd number of half wavelengths as reinforcing', why: 'Δ = (n + ½)λ brings crest onto trough: the waves cancel.', misconceptionId: 'half-wave-bright', key: true as const },
              { value: BETWEEN, mistake: 'Thought half a wavelength cancels only partly', why: 'Two equal waves in opposite phase cancel completely.', misconceptionId: 'partial-at-fringe' },
              { value: ONE_WAVE, mistake: 'Gave the intensity of one wave', why: 'In opposite phase the two equal waves leave nothing: zero.', misconceptionId: 'intensity-one-wave' },
            ]
          : [
              { value: DARK, mistake: 'Thought any path difference that is not whole wavelengths gives darkness', why: 'Darkness needs Δ = (n + ½)λ exactly; an odd number of quarter wavelengths makes φ an odd multiple of π/2, so cos²(φ/2) = ½ and I = 2I₀.', misconceptionId: 'quarter-wave-dark', key: true as const },
              { value: BRIGHT, mistake: 'Thought any path difference other than half a wavelength gives full brightness', why: 'Full brightness needs Δ = nλ; here φ is an odd multiple of π/2.', misconceptionId: 'quarter-wave-bright' },
              { value: ONE_WAVE, mistake: 'Gave the intensity of one wave', why: 'With φ an odd multiple of π/2, cos²(φ/2) = ½, so I = 4I₀ × ½ = 2I₀.', misconceptionId: 'intensity-one-wave' },
            ];
    return mcq(rng, {
      prompt: `Two coherent sources send out light of wavelength ${lambda} nm in phase, each giving an intensity I₀ alone. At a point P the path difference between the two waves is ${delta} nm. What is seen at P?`,
      hints: ['Write the path difference as a number of wavelengths.', 'A whole number: in phase. A whole number and a half: opposite phase.'],
      working: [
        { title: 'In wavelengths', text: `$\\dfrac{\\Delta}{\\lambda} = \\dfrac{${delta}}{${lambda}} = ${n(quarters / 4)}$` },
        { title: 'Intensity', text: `$\\phi = 2\\pi\\times${n(quarters / 4)}$, so $I = 4I_0\\cos^2(\\phi/2)$` },
        { title: 'Answer', text: correct },
      ],
      explanation: 'Bright where Δ = nλ, dark where Δ = (n + ½)λ, and in between elsewhere.',
      correct,
      errors,
    });
  },
  verify: (q) => {
    const [lambda, delta] = readNumbers(q.prompt);
    const quarters = Math.round((4 * delta!) / lambda!);
    return q.options.find((o) => o.id === q.answer)?.text === kindOf(quarters);
  },
};

/** Path differences as fractions of λ whose cos²(πΔ/λ) is a simple fraction (the λ/3 case is left out). */
const INTENSITY_FRACTIONS: [number, number][] = [
  [1, 6],
  [1, 4],
  [2, 3],
  [3, 4],
  [5, 6],
  [4, 3],
];

export const intensityAtPoint: Template<NumericQuestion> = {
  id: `${CHAPTER}.intensity-at-point`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick([480, 600, 720]);
    const Imax = rng.pick([8, 12, 16, 20, 24]);
    const [p, q] = rng.pick(INTENSITY_FRACTIONS);
    const delta = (lambda * p) / q;
    const phi = (2 * Math.PI * delta) / lambda;
    const I = Imax * Math.cos(phi / 2) ** 2;
    return numeric({
      prompt: `In a double-slit experiment with light of wavelength ${lambda} nm, the intensity at the central bright fringe is ${Imax} W m⁻². Find the intensity at a point where the path difference between the two waves is ${delta} nm.`,
      hints: ['Find the phase difference φ = 2πΔ/λ.', 'The central fringe has I_max = 4I₀, so I = I_max cos²(φ/2).'],
      working: [
        { title: 'Phase', text: `$\\phi = \\dfrac{2\\pi\\times${delta}}{${lambda}} = 2\\pi\\times\\dfrac{${p}}{${q}}$` },
        { title: 'Formula', text: '$I = 4I_0\\cos^2\\dfrac{\\phi}{2} = I_{max}\\cos^2\\dfrac{\\phi}{2}$' },
        { title: 'Answer', text: `$I = ${Imax}\\cos^2\\left(\\pi\\times\\dfrac{${p}}{${q}}\\right) = ${show(I, 2).tex}\\,\\text{W m}^{-2}$` },
      ],
      explanation: 'The central fringe has zero path difference, so its intensity is the maximum 4I₀; every other point is that times cos²(φ/2).',
      exact: I,
      sig: 2,
      unit: 'W/m²',
      errors: [
        { value: Imax * Math.abs(Math.cos(phi / 2)), mistake: 'Left out the square', why: 'Intensity goes as the square of the resultant amplitude 2a cos(φ/2).', misconceptionId: 'intensity-not-squared' },
        { value: Imax * Math.cos(phi) ** 2, mistake: 'Used cos²φ', why: 'The resultant amplitude is 2a cos(φ/2): the half-angle.', misconceptionId: 'intensity-full-phase' },
        { value: 4 * Imax * Math.cos(phi / 2) ** 2, mistake: 'Multiplied the maximum by 4 again', why: 'The central intensity already is 4I₀.', misconceptionId: 'imax-is-i0' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, Imax, delta] = readNumbers(q.prompt);
    return agrees(q, Imax! * Math.cos((Math.PI * delta!) / lambda!) ** 2);
  },
};

/** A point y = f·β above the centre, with f a fraction whose intensity works out by hand. */
const HEIGHT_FRACTIONS: [number, number][] = [
  [1, 6],
  [1, 4],
  [2, 3],
  [3, 4],
  [5, 6],
];

/** [λ in nm, D in m, d in mm] whose fringe width (1.2, 1.8, 2.4, 3.0 or 3.6 mm) splits into the fractions exactly. */
const HEIGHT_SETS: [number, number, number][] = [
  [600, 1, 0.5],
  [600, 1.2, 0.3],
  [600, 1.5, 0.5],
  [600, 1.5, 0.3],
  [500, 1.2, 0.5],
  [500, 1.5, 0.25],
  [600, 2, 0.5],
  [600, 1.8, 0.3],
  [500, 1.2, 0.25],
];

export const intensityAtHeight: Template<NumericQuestion> = {
  id: `${CHAPTER}.intensity-at-height`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const [lambda, D, d] = rng.pick(HEIGHT_SETS);
    const Imax = rng.pick([8, 12, 16, 20]);
    const [p, q] = rng.pick(HEIGHT_FRACTIONS);
    const beta = (lambda * 1e-6 * D) / (d * 1e-3);
    const y = (beta * p) / q;
    const delta = (d * y * 1e3) / D; // nm, for d and y in mm, D in m
    const I = Imax * Math.cos((Math.PI * delta) / lambda) ** 2;
    return numeric({
      prompt: `In Young’s experiment the slits are ${d.toFixed(2)} mm apart, the screen is ${D.toFixed(1)} m away and the light has wavelength ${lambda} nm. The intensity at the central bright fringe is ${Imax} W m⁻². Find the intensity at a point on the screen ${n(y, 3)} mm from the central fringe.`,
      hints: ['The path difference at height y is Δ = yd/D.', 'Then φ = 2πΔ/λ and I = I_max cos²(φ/2).'],
      working: [
        { title: 'Path difference', text: `$\\Delta = \\dfrac{yd}{D} = \\dfrac{${n(y, 3)}\\times10^{-3}\\times${d.toFixed(2)}\\times10^{-3}}{${D.toFixed(1)}} = ${n(delta, 3)}\\,\\text{nm}$` },
        { title: 'Phase', text: `$\\phi = \\dfrac{2\\pi\\Delta}{\\lambda} = 2\\pi\\times\\dfrac{${p}}{${q}}$` },
        { title: 'Intensity', text: `$I = I_{max}\\cos^2\\dfrac{\\phi}{2} = ${Imax}\\cos^2\\left(\\pi\\times\\dfrac{${p}}{${q}}\\right)$` },
        { title: 'Answer', text: `$I = ${show(I, 2).tex}\\,\\text{W m}^{-2}$` },
      ],
      explanation: 'Equivalently, the point is a fraction y/β of a fringe width from the centre, and φ = 2π·y/β.',
      exact: I,
      sig: 2,
      unit: 'W/m²',
      errors: [
        { value: Imax * Math.abs(Math.cos((Math.PI * delta) / lambda)), mistake: 'Left out the square', why: 'Intensity goes as the square of the resultant amplitude.', misconceptionId: 'intensity-not-squared' },
        { value: Imax * Math.cos((2 * Math.PI * delta) / lambda) ** 2, mistake: 'Used cos²φ', why: 'The resultant amplitude is 2a cos(φ/2).', misconceptionId: 'intensity-full-phase' },
      ],
    });
  },
  verify: (q) => {
    const [d, D, lambda, Imax, y] = readNumbers(q.prompt);
    const set = ydse({ d: d! * 1e-3, D: D!, lambda: lambda! * 1e-9 });
    // Small angles: the path difference at height y is λ·y/β (y and β in metres).
    const delta = (lambda! * 1e-9 * y! * 1e-3) / set.beta;
    return agrees(q, Imax! * Math.cos((Math.PI * delta) / (lambda! * 1e-9)) ** 2);
  },
};

/** Intensity ratios I₁ : I₂ of two coherent sources whose square roots are simple. */
const RATIOS: [number, number][] = [
  [4, 1],
  [9, 1],
  [16, 1],
  [25, 1],
  [9, 4],
  [25, 9],
  [16, 9],
];

export const unequalSlits: Template<NumericQuestion> = {
  id: `${CHAPTER}.unequal-slits`,
  chapterId: CHAPTER,
  conceptId: 'superposition',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const [a, b] = rng.pick(RATIOS);
    const r = Math.sqrt(a / b);
    const ratio = ((r + 1) / (r - 1)) ** 2;
    return numeric({
      prompt: `Two coherent sources give intensities in the ratio ${a} : ${b} at a screen. Find the ratio of the maximum to the minimum intensity in the interference pattern.`,
      hints: ['Amplitudes go as the square root of intensity.', 'I_max ∝ (a₁ + a₂)² and I_min ∝ (a₁ − a₂)².'],
      working: [
        { title: 'Amplitudes', text: `$\\dfrac{a_1}{a_2} = \\sqrt{\\dfrac{${a}}{${b}}} = ${n(r, 3)}$` },
        { title: 'Formula', text: '$\\dfrac{I_{max}}{I_{min}} = \\left(\\dfrac{a_1 + a_2}{a_1 - a_2}\\right)^2$' },
        { title: 'Answer', text: `$\\dfrac{I_{max}}{I_{min}} = \\left(\\dfrac{${n(r, 3)} + 1}{${n(r, 3)} - 1}\\right)^2 = ${show(ratio, 3).tex}$` },
      ],
      explanation: 'With unequal sources the dark fringes are not completely dark: the larger wave is never fully cancelled.',
      exact: ratio,
      sig: 3,
      unit: '1',
      errors: [
        { value: (r + 1) / (r - 1), mistake: 'Did not square the amplitude ratio', why: 'Intensity is amplitude squared, so the ratio of amplitudes must be squared.', misconceptionId: 'ratio-not-squared' },
        { value: (a + b) / (a - b), mistake: 'Added and subtracted the intensities', why: 'Waves add by amplitude, not by intensity: use the square roots.', misconceptionId: 'intensities-not-amplitudes' },
      ],
    });
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    const s1 = Math.sqrt(a!);
    const s2 = Math.sqrt(b!);
    return agrees(q, (s1 + s2) ** 2 / (s1 - s2) ** 2);
  },
};

type Case = { setting: string; correct: string; errors: { value: string; mistake: string; why: string; misconceptionId: string; key?: true }[] };
const FRINGES = 'Steady fringes: 4I₀ at the bright fringes and zero at the dark ones';
const EVEN_2 = 'No steady fringes: an even intensity of about 2I₀';
const EVEN_1 = 'No fringes: an even intensity of about I₀';
const FRINGES_2 = 'Steady fringes: 2I₀ at the bright fringes and zero at the dark ones';
const FRINGES_1 = 'Steady fringes: 4I₀ at the bright fringes and I₀ at the dark ones';

const CASES: Case[] = [
  {
    setting: 'both slits are open and lit by the same small source',
    correct: FRINGES,
    errors: [
      { value: FRINGES_2, mistake: 'Added the intensities at the bright fringes', why: 'Coherent waves add by amplitude: 2a gives four times the intensity.', misconceptionId: 'intensities-add-coherent', key: true },
      { value: EVEN_2, mistake: 'Treated the slits as independent sources', why: 'Lit by one source, the slits are locked in phase, so the pattern stays put.', misconceptionId: 'incoherent-interfere' },
      { value: FRINGES_1, mistake: 'Thought the dark fringes keep one slit’s light', why: 'Two equal waves in opposite phase cancel completely.', misconceptionId: 'dark-not-zero' },
    ],
  },
  {
    setting: 'the two slits are lit by two separate lamps of the same colour',
    correct: EVEN_2,
    errors: [
      { value: FRINGES, mistake: 'Expected separate lamps of the same colour to interfere steadily', why: 'The same colour is not enough: each lamp changes its phase at random about every 10⁻¹⁰ s, so the pattern shifts too fast to see and the intensities add.', misconceptionId: 'incoherent-interfere', key: true },
      { value: FRINGES_2, mistake: 'Expected steady fringes and added the intensities at the bright ones', why: 'Separate lamps give no steady fringes at all: without a fixed phase difference the interference term averages to zero everywhere.', misconceptionId: 'incoherent-interfere' },
      { value: EVEN_1, mistake: 'Averaged the two lamps’ intensities instead of adding them', why: 'Incoherent light adds by intensity: both lamps light the screen, so I₀ + I₀ = 2I₀.', misconceptionId: 'incoherent-average' },
    ],
  },
  {
    setting: 'one slit is covered and the other stays lit by the source',
    correct: EVEN_1,
    errors: [
      { value: FRINGES, mistake: 'Expected the two-slit fringes to stay', why: 'With one slit there is no second wave to interfere with.', misconceptionId: 'one-slit-fringes', key: true },
      { value: FRINGES_2, mistake: 'Expected the same fringes at half the brightness', why: 'Two-slit fringes need a wave from each slit; the open slit alone lights the screen evenly.', misconceptionId: 'one-slit-fringes' },
      { value: EVEN_2, mistake: 'Counted both slits’ light', why: 'Only the open slit lights the screen now: about I₀.', misconceptionId: 'intensities-add-coherent' },
    ],
  },
];

export const intensityCases: Template<McqQuestion> = {
  id: `${CHAPTER}.intensity-cases`,
  chapterId: CHAPTER,
  conceptId: 'coherence',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const c = rng.pick(CASES);
    return mcq(rng, {
      prompt: `In a double-slit set-up, each slit alone would give an intensity I₀ near the centre of the screen. What is seen near the centre when ${c.setting}?`,
      hints: ['Are the two sources coherent: is their phase difference fixed?', 'Coherent waves add amplitudes; incoherent ones add intensities.'],
      working: [
        { title: 'Coherent?', text: 'One source lighting both slits locks their phases; separate lamps do not; one slit alone has nothing to interfere with.' },
        { title: 'Answer', text: c.correct },
      ],
      explanation: 'Coherent: I = 4I₀cos²(φ/2), from 4I₀ to 0. Incoherent: the average of cos² is ½, so 2I₀ everywhere.',
      correct: c.correct,
      errors: c.errors,
    });
  },
  verify: (q) => {
    const c = CASES.find((x) => q.prompt.includes(x.setting));
    return Boolean(c) && q.options.find((o) => o.id === q.answer)?.text === c!.correct;
  },
};

export const superpositionTemplates = [pathPhase, brightOrDark, intensityAtPoint, intensityAtHeight, unequalSlits, intensityCases] as Template[];
