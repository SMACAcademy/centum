import type { NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import type { Rng, Template } from '@centum/generators';
import { CBSE_ADV, CHAPTER, agrees, numeric, readNumbers, show } from './kit';

/**
 * Refraction of a plane wave by Huygens’ construction (concept `huygens-refraction`, NCERT 10.3.1): v = c/n,
 * λ_medium = λ/n, the frequency unchanged, and v₂/v₁ = AE/BC from the construction itself. The speed of light is
 * fact('c') and is printed in the prompt; every refractive index is stated in the question (house rules §8).
 */

const C = fact('c');
const c = C.value;
const CTEX = C.tex;
/**
 * A medium that can have index n (house rules §16): water at 1.33, a liquid near 1.25, glass, plastic or a liquid
 * from 1.5 to 1.6, and a crystal at 2. No glass or plastic below 1.45 exists, and no common liquid near 2.
 */
const mediumFor = (rng: Rng, n: number) =>
  n === 1.33 ? 'water' : n < 1.3 ? 'a clear liquid' : n >= 1.9 ? 'a crystal slab' : rng.pick(['a glass block', 'a transparent plastic sheet', 'a clear liquid'] as const);

export const speedInMedium: Template<NumericQuestion> = {
  id: `${CHAPTER}.speed-in-medium`,
  chapterId: CHAPTER,
  conceptId: 'huygens-refraction',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const n = rng.pick([1.25, 1.33, 1.5, 1.6, 2]);
    const what = mediumFor(rng, n);
    const v = c / n;
    return numeric({
      prompt: `Light passes from vacuum into ${what} of refractive index ${n}. Take $${CTEX}$. Find the speed of light in it.`,
      hints: ['The refractive index compares the speed in vacuum with the speed in the medium: n = c/v.', 'So v = c/n: a larger n means slower light.'],
      working: [
        { title: 'Formula', text: '$v = \\dfrac{c}{n}$' },
        { title: 'Substitute', text: `$v = \\dfrac{3\\times10^{8}\\,\\text{m s}^{-1}}{${n}}$` },
        { title: 'Answer', text: `$v = ${show(v, 2).tex}\\,\\text{m s}^{-1}$` },
      ],
      explanation: 'In Huygens’ picture the wavelets spread more slowly in the denser medium; that slowing is what turns the wavefront.',
      exact: v,
      sig: 2,
      unit: 'm/s',
      unitChoices: ['m/s', 'km/s'],
      errors: [
        { value: c * n, mistake: 'Multiplied c by n', why: 'n = c/v, so v = c/n: light is slower in the medium, never faster than c.', misconceptionId: 'speed-multiplied' },
        { value: c, mistake: 'Kept the speed in vacuum', why: 'Light slows down in any material medium; that is what n measures.', misconceptionId: 'speed-unchanged' },
      ],
    });
  },
  verify: (q) => {
    const [n, cc] = readNumbers(q.prompt);
    return agrees(q, cc! / n!);
  },
};

export const wavelengthInMedium: Template<NumericQuestion> = {
  id: `${CHAPTER}.wavelength-in-medium`,
  chapterId: CHAPTER,
  conceptId: 'huygens-refraction',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick([480, 540, 600, 660, 720]);
    const n = rng.pick([1.25, 1.5, 1.6]);
    const what = mediumFor(rng, n);
    const inside = lambda / n;
    return numeric({
      prompt: `Light of wavelength ${lambda} nm in air enters ${what} of refractive index ${n}. Find its wavelength inside.`,
      hints: ['The frequency does not change on refraction; the speed falls to c/n.', 'So λ = v/ν falls by the same factor: λ_medium = λ/n.'],
      working: [
        { title: 'Formula', text: '$\\lambda_m = \\dfrac{\\lambda}{n}$ (ν is unchanged, v = c/n)' },
        { title: 'Substitute', text: `$\\lambda_m = \\dfrac{${lambda}\\,\\text{nm}}{${n}}$` },
        { title: 'Answer', text: `$\\lambda_m = ${show(inside, 3).tex}\\,\\text{nm}$` },
      ],
      explanation: 'The wavefronts crowd closer together: the same number arrive each second, but each moves more slowly.',
      exact: inside,
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm', 'Hz'],
      errors: [
        { value: lambda * n, mistake: 'Multiplied by n', why: 'Light is slower in the medium at the same frequency, so its wavelength is shorter, λ/n.', misconceptionId: 'wavelength-multiplied' },
        { value: lambda, mistake: 'Kept the wavelength in air', why: 'The frequency stays the same but the speed falls, so the wavelength must fall too.', misconceptionId: 'wavelength-unchanged' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, n] = readNumbers(q.prompt);
    return agrees(q, lambda! / n!);
  },
};

export const frequencyInMedium: Template<NumericQuestion> = {
  id: `${CHAPTER}.frequency-in-medium`,
  chapterId: CHAPTER,
  conceptId: 'huygens-refraction',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick([400, 480, 500, 600, 750]);
    const n = rng.pick([1.25, 1.33, 1.5, 1.6, 2]);
    const what = mediumFor(rng, n);
    const nu = c / (lambda * 1e-9);
    return numeric({
      prompt: `Light of wavelength ${lambda} nm in air enters ${what} of refractive index ${n}. Take $${CTEX}$. Find the frequency of the light inside the medium.`,
      hints: ['Does the frequency change on refraction? The atoms of the medium oscillate at the frequency of the light that drives them.', 'Find ν from the values in air: ν = c/λ.'],
      working: [
        { title: 'Idea', text: 'The frequency is the same in every medium, so use the speed and wavelength in air.' },
        { title: 'Formula', text: '$\\nu = \\dfrac{c}{\\lambda}$' },
        { title: 'Substitute', text: `$\\nu = \\dfrac{3\\times10^{8}}{${lambda}\\times10^{-9}}$` },
        { title: 'Answer', text: `$\\nu = ${show(nu, 3).tex}\\,\\text{Hz}$, the same inside and outside` },
      ],
      explanation: 'Inside, v = c/n and λ = λ_air/n, and their ratio gives back the same frequency.',
      exact: nu,
      sig: 3,
      unit: 'Hz',
      unitChoices: ['Hz', 'm/s', 'nm'],
      errors: [
        { value: (c * n) / (lambda * 1e-9), mistake: 'Used c with the shortened wavelength λ/n', why: 'Inside, both the speed and the wavelength fall by n; c with λ/n mixes the two media.', misconceptionId: 'frequency-changes' },
        { value: c / n / (lambda * 1e-9), mistake: 'Used the speed in the medium with the wavelength in air', why: 'v = c/n goes with the wavelength inside, λ/n; with the air wavelength it gives a wrong, smaller frequency.', misconceptionId: 'frequency-from-medium-speed' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, , cc] = readNumbers(q.prompt);
    return agrees(q, cc! / (lambda! * 1e-9));
  },
};

/**
 * [BC, AE] in cm: the distance the incident wavefront's far edge covers, and the wavelet radius in medium 2. The
 * ratios are 1.25, 1.5 and 1.6, indices a real transparent medium has (no 1.2: house rules §16).
 */
const CONSTRUCTIONS: [number, number][] = [
  [6, 4],
  [9, 6],
  [7.5, 5],
  [7.5, 6],
  [4.5, 3],
  [4.5, 3.6],
  [8, 5],
  [8, 6.4],
  [5, 4],
];

export const huygensConstruction: Template<NumericQuestion> = {
  id: `${CHAPTER}.huygens-construction`,
  chapterId: CHAPTER,
  conceptId: 'huygens-refraction',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const [BC, AE] = rng.pick(CONSTRUCTIONS);
    const ask = rng.pick(['speed', 'index'] as const);
    const setUp = `A plane wavefront AB crosses from air into a transparent medium. In Huygens’ construction, while the edge B travels BC = ${BC.toFixed(1)} cm to the surface, the wavelet from A grows to a radius AE = ${AE.toFixed(1)} cm inside the medium.`;
    if (ask === 'index') {
      const nn = BC / AE;
      return numeric({
        prompt: `${setUp} Find the refractive index of the medium with respect to air.`,
        hints: ['Both distances are covered in the same time t: BC = v₁t and AE = v₂t.', 'n = v₁/v₂ = BC/AE.'],
        working: [
          { title: 'Same time', text: '$BC = v_1t$, $AE = v_2t$, so $\\dfrac{v_1}{v_2} = \\dfrac{BC}{AE}$' },
          { title: 'Formula', text: '$n = \\dfrac{\\sin i}{\\sin r} = \\dfrac{v_1}{v_2} = \\dfrac{BC}{AE}$' },
          { title: 'Answer', text: `$n = \\dfrac{${BC.toFixed(1)}}{${AE.toFixed(1)}} = ${show(nn, 3).tex}$` },
        ],
        explanation: 'sin i = BC/AC and sin r = AE/AC share the hypotenuse AC, so their ratio is BC/AE.',
        exact: nn,
        sig: 3,
        unit: '1',
        errors: [{ value: AE / BC, mistake: 'Divided AE by BC', why: 'The wave is slower in the medium, so AE is the shorter distance and n = BC/AE is above 1.', misconceptionId: 'huygens-ratio-inverted' }],
      });
    }
    const v2 = (c * AE) / BC;
    return numeric({
      prompt: `${setUp} Take the speed of light in air as $${CTEX}$. Find the speed of light in the medium.`,
      hints: ['Both distances are covered in the same time t: BC = v₁t and AE = v₂t.', 'So v₂ = v₁ × AE/BC.'],
      working: [
        { title: 'Same time', text: '$\\dfrac{v_2}{v_1} = \\dfrac{AE}{BC}$' },
        { title: 'Substitute', text: `$v_2 = 3\\times10^{8}\\times\\dfrac{${AE.toFixed(1)}}{${BC.toFixed(1)}}$` },
        { title: 'Answer', text: `$v_2 = ${show(v2, 2).tex}\\,\\text{m s}^{-1}$` },
      ],
      explanation: 'The wavelet in the medium is smaller than BC because the wave is slower there; that is why the refracted wavefront bends towards the normal.',
      exact: v2,
      sig: 2,
      unit: 'm/s',
      unitChoices: ['m/s', 'km/s'],
      errors: [
        { value: (c * BC) / AE, mistake: 'Used BC/AE', why: 'AE is grown in the medium in the same time, so v₂ = v₁·AE/BC, smaller than v₁.', misconceptionId: 'huygens-ratio-inverted' },
        { value: c, mistake: 'Kept the speed in air', why: 'A wavelet radius shorter than BC means a slower wave in the medium.', misconceptionId: 'speed-unchanged' },
      ],
    });
  },
  verify: (q) => {
    const [BC, AE, cc] = readNumbers(q.prompt);
    return q.prompt.includes('refractive index of the medium') ? agrees(q, BC! / AE!) : agrees(q, (cc! * AE!) / BC!);
  },
};

export const huygensTemplates = [speedInMedium, wavelengthInMedium, frequencyInMedium, huygensConstruction] as Template[];
