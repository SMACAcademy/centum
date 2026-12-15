import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { fitStoppingLine, toElectronVolts } from '@centum/modern-sim';
import { CBSE_ADV, CHAPTER, E, H, TEX, agrees, given, numeric, readNumbers, sci, sciTex, show } from './kit';

/**
 * The V₀–ν line (concept `stopping-line`, NCERT 11.6): V₀ = (h/e)ν − φ₀/e, slope h/e for every metal, meeting the ν
 * axis at ν₀. Every answer is re-found by fitting the printed readings with @centum/modern-sim's fitStoppingLine
 * (least squares), never from the slope formula the generator used.
 */

const SLOPES = [3.95, 4.05, 4.1, 4.15, 4.2, 4.25] as const;

export const planckFromSlope: Template<NumericQuestion> = {
  id: `${CHAPTER}.planck-from-slope`,
  chapterId: CHAPTER,
  conceptId: 'stopping-line',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const s = rng.pick(SLOPES);
    const slope = s * 1e-15;
    const h = slope * E;
    return numeric({
      prompt: `In a photoelectric experiment the stopping potential is plotted against the frequency of the light. The points lie on a straight line of slope ${s.toFixed(2)} × 10⁻¹⁵ V s. What value of Planck’s constant does this give, in J s? ${given('e')}`,
      hints: ['V₀ = (h/e)ν − φ₀/e: the slope is h/e.'],
      working: [
        { title: 'Slope', text: '$\\text{slope} = \\dfrac{h}{e}\\ \\Rightarrow\\ h = e\\times\\text{slope}$' },
        { title: 'Substitute', text: `$h = ${TEX.e}\\times${s.toFixed(2)}\\times10^{-15}$` },
        { title: 'Answer', text: `$h = ${show(h, 3).tex}\\,\\text{J s}$` },
      ],
      explanation: 'The slope h/e is the same for every metal; this is how h was measured from the photoelectric effect.',
      exact: h,
      sig: 3,
      unit: 'J s',
      errors: [
        { value: slope, mistake: 'Took the slope itself as h', why: 'The slope is h/e; multiply by e.', misconceptionId: 'slope-is-h' },
        { value: slope / E, mistake: 'Divided the slope by e', why: 'slope = h/e, so h = e × slope.', misconceptionId: 'planck-divided-e' },
      ],
    });
  },
  verify: (q) => {
    const [slope] = readNumbers(q.prompt);
    // Two points on a line of this slope through any threshold.
    const fit = fitStoppingLine([
      { frequency: 5e14, stoppingPotential: 0 },
      { frequency: 1e15, stoppingPotential: slope! * 5e14 },
    ]);
    return agrees(q, fit.h, 1e-9);
  },
};

type Ask = 'h' | 'threshold' | 'work';

export const twoReadings: Template<NumericQuestion> = {
  id: `${CHAPTER}.two-readings`,
  chapterId: CHAPTER,
  conceptId: 'stopping-line',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const nu0 = rng.pick([4.5, 5.0, 5.5, 6.0, 7.0] as const) * 1e14;
    const nu1 = nu0 + rng.pick([1.5, 2.0, 2.5] as const) * 1e14;
    const nu2 = nu1 + rng.pick([2.0, 3.0, 4.0] as const) * 1e14;
    // Readings to two decimals, as a voltmeter shows them, on the line V₀ = (h/e)(ν − ν₀).
    const V1 = Number(((H / E) * (nu1 - nu0)).toFixed(2));
    const V2 = Number(((H / E) * (nu2 - nu0)).toFixed(2));
    const slope = (V2 - V1) / (nu2 - nu1);
    const threshold = nu1 - V1 / slope;
    const ask: Ask = rng.pick(['h', 'threshold', 'work'] as const);
    const target = ask === 'h' ? slope * E : ask === 'threshold' ? threshold : slope * threshold;
    const question =
      ask === 'h' ? 'What value of Planck’s constant do these readings give, in J s?' : ask === 'threshold' ? 'What is the threshold frequency of the metal, in Hz?' : 'What is the work function of the metal, in eV?';
    return numeric({
      prompt: `With light of frequency ${sci(nu1, 2)} Hz on a metal, the stopping potential is ${V1.toFixed(2)} V; with light of frequency ${sci(nu2, 2)} Hz it is ${V2.toFixed(2)} V. ${question} ${given('e')}`,
      hints: ['V₀ = (h/e)ν − φ₀/e is a straight line: its slope is (V₂ − V₁)/(ν₂ − ν₁) = h/e.', 'The line meets V₀ = 0 at the threshold frequency ν₀; φ₀/e = slope × ν₀.'],
      working: [
        { title: 'Slope', text: `$\\dfrac{h}{e} = \\dfrac{${V2.toFixed(2)} - ${V1.toFixed(2)}}{${sciTex(nu2, 2)} - ${sciTex(nu1, 2)}} = ${show(slope, 4).tex}\\,\\text{V s}$` },
        ask === 'h'
          ? { title: 'Planck’s constant', text: `$h = e\\times\\text{slope} = ${TEX.e}\\times${show(slope, 4).tex} = ${show(target, 3).tex}\\,\\text{J s}$` }
          : { title: 'Threshold', text: `$\\nu_0 = \\nu_1 - \\dfrac{V_1}{\\text{slope}} = ${show(threshold, 4).tex}\\,\\text{Hz}$` },
        ...(ask === 'work' ? [{ title: 'Work function', text: `$\\phi_0 = e\\times\\text{slope}\\times\\nu_0 = ${show(target, 3).tex}\\,\\text{eV}$` }] : []),
        ...(ask === 'threshold' ? [{ title: 'Answer', text: `$\\nu_0 = ${show(target, 3).tex}\\,\\text{Hz}$` }] : []),
      ],
      explanation: 'Two readings fix the line: its slope gives h/e, and where it meets the frequency axis gives ν₀ and so φ₀ = hν₀.',
      exact: target,
      sig: 3,
      unit: ask === 'h' ? 'J s' : ask === 'threshold' ? 'Hz' : 'eV',
      errors:
        ask === 'h'
          ? [
              { value: slope, mistake: 'Took the slope itself as h', why: 'The slope is h/e.', misconceptionId: 'slope-is-h' },
              { value: slope / E, mistake: 'Divided the slope by e', why: 'h = e × slope.', misconceptionId: 'planck-divided-e' },
              { value: (V2 / nu2) * E, mistake: 'Took the line through the origin', why: 'The line meets the ν axis at ν₀, not at 0, so use the change in V₀.', misconceptionId: 'line-through-origin' },
            ]
          : ask === 'threshold'
            ? [
                { value: slope, mistake: 'Took the slope as the threshold', why: 'ν₀ is where the line meets the ν axis.', misconceptionId: 'threshold-from-slope' },
                { value: nu1 + V1 / slope, mistake: 'Went up the line instead of down', why: 'V₀ falls to zero at ν₀, below the frequencies used.', misconceptionId: 'intercept-sign' },
              ]
            : [
                { value: slope * threshold * E, mistake: 'Gave φ₀ in joules', why: 'The question asks for eV: φ₀/e in volts is φ₀ in eV.', misconceptionId: 'intercept-sign' },
                { value: slope * nu1, mistake: 'Multiplied the slope by the first reading’s frequency, not by ν₀', why: 'slope × ν₁ = hν₁/e is that light’s photon energy in eV; subtract V₁, or use slope × ν₀.', misconceptionId: 'phi-from-reading' },
                { value: V1, mistake: 'Took a stopping potential as the work function', why: 'V₀ measures K_max, not φ₀: φ₀/e = slope × ν₁ − V₁.', misconceptionId: 'phi-from-reading' },
              ],
    });
  },
  verify: (q) => {
    const [nu1, V1, nu2, V2] = readNumbers(q.prompt);
    const fit = fitStoppingLine([
      { frequency: nu1!, stoppingPotential: V1! },
      { frequency: nu2!, stoppingPotential: V2! },
    ]);
    const value = /Planck/.test(q.prompt) ? fit.h : /threshold/.test(q.prompt) ? fit.thresholdFrequency : toElectronVolts(fit.workFunction);
    return agrees(q, value, 1e-9);
  },
};

/**
 * A V₀–ν graph with its threshold labelled and one reading stated; the work function is read from the line alone.
 * The figure has no tick numbers and never prints the answer.
 */
export const graphStopping: Template<NumericQuestion> = {
  id: `${CHAPTER}.graph-stopping`,
  chapterId: CHAPTER,
  conceptId: 'stopping-line',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const nu0 = rng.pick([4.4, 4.8, 5.2, 5.6, 6.0, 6.4] as const);
    const nu1 = nu0 + rng.pick([2.0, 3.0, 4.0, 5.0] as const);
    const V1 = Number(((H / E) * (nu1 - nu0) * 1e14).toFixed(2));
    const slope = V1 / ((nu1 - nu0) * 1e14);
    const phi = slope * nu0 * 1e14;
    return numeric({
      prompt: `The graph shows how the stopping potential V₀ for a metal depends on the frequency ν of the light. The line meets the frequency axis at ${nu0.toFixed(1)} × 10¹⁴ Hz, and at ${nu1.toFixed(1)} × 10¹⁴ Hz the stopping potential is ${V1.toFixed(2)} V. Using only the graph, find the work function of the metal, in eV. ${given('e')}`,
      figure: {
        type: 'curve',
        scene: 'stopping-frequency',
        params: { nu0, slope: V1 / (nu1 - nu0), xMax: Math.max(nu1 + 1, 2 * nu0) },
        labels: { x: 'ν (10¹⁴ Hz)', y: 'V₀ (V)', O: 'O', nu0: `${nu0.toFixed(1)}` },
        ariaSummary: `A straight line of stopping potential against frequency, rising from the frequency axis at ${nu0.toFixed(1)} × 10¹⁴ Hz.`,
      },
      hints: ['The slope of the line is h/e = V₀/(ν − ν₀).', 'Extended back, the line meets the V₀ axis at −φ₀/e: φ₀/e = slope × ν₀.'],
      working: [
        { title: 'Slope', text: `$\\dfrac{h}{e} = \\dfrac{${V1.toFixed(2)}}{(${nu1.toFixed(1)} - ${nu0.toFixed(1)})\\times10^{14}} = ${show(slope, 4).tex}\\,\\text{V s}$` },
        { title: 'Intercept', text: `$\\dfrac{\\phi_0}{e} = \\text{slope}\\times\\nu_0 = ${show(slope, 4).tex}\\times${nu0.toFixed(1)}\\times10^{14}\\,\\text{V}$` },
        { title: 'Answer', text: `$\\phi_0 = ${show(phi, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'The V₀ intercept of the extended line is −φ₀/e; its size in volts is the work function in electronvolts.',
      exact: phi,
      sig: 3,
      unit: 'eV',
      errors: [
        { value: phi * E, mistake: 'Gave φ₀ in joules', why: 'The question asks for eV.', misconceptionId: 'intercept-sign' },
        { value: V1, mistake: 'Read the stopping potential as the work function', why: 'φ₀/e is the intercept on the V₀ axis, not a reading on the line.', misconceptionId: 'phi-from-reading' },
        { value: slope * nu1 * 1e14, mistake: 'Multiplied the slope by the reading’s frequency, not by ν₀', why: 'slope × ν = hν/e is the photon energy at that reading; φ₀/e = slope × ν₀.', misconceptionId: 'phi-from-reading' },
      ],
    });
  },
  verify: (q) => {
    const [nu0, nu1, V1] = readNumbers(q.prompt);
    const fit = fitStoppingLine([
      { frequency: nu0!, stoppingPotential: 0 },
      { frequency: nu1!, stoppingPotential: V1! },
    ]);
    return agrees(q, toElectronVolts(fit.workFunction), 1e-9);
  },
};

export const stoppingLineTemplates: Template[] = [planckFromSlope, twoReadings, graphStopping] as Template[];
