import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { BANDS, C, CBSE, CHAPTER, agrees, answerText, bandIndex, bandMistakes, cTex, cap, mcq, n, numeric, piTex, readNumbers, readPiTerms, show, tex } from './kit';

/**
 * The fields of a plane wave and their directions (concepts `field-amplitudes` and `em-wave-nature`). Directions are
 * checked by an independent cross product; amplitudes from the printed numbers.
 */

/**
 * Settings whose fields can believably be 1.5–300 V m⁻¹ (house rules §16; rulings-2-phy12-08 R2-06). A received radio
 * signal (µV m⁻¹ to mV m⁻¹) and sunlight (about 10³ V m⁻¹) cannot, so they are not used.
 */
const CONTEXTS = ['the beam of a radar transmitter', 'a beam of light from a lamp', 'a microwave beam in a laboratory', 'a laser beam in a laboratory'];

export const bFromE: Template<NumericQuestion> = {
  id: `${CHAPTER}.b-from-e`,
  chapterId: CHAPTER,
  conceptId: 'field-amplitudes',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const E0 = rng.pick([1.5, 3, 4.5, 9, 12, 15, 18, 24, 30, 45, 60, 90, 150, 300]);
    const ctx = rng.pick(CONTEXTS);
    const B0 = E0 / C;
    return numeric({
      prompt: `Treat ${ctx} as a plane electromagnetic wave in vacuum. Its electric field has amplitude ${n(E0)} V m⁻¹. What is the amplitude of its magnetic field? Take $c = ${cTex}$.`,
      hints: ['The amplitudes are linked by E₀ = cB₀.', 'Divide E₀ by c.'],
      working: [
        { title: 'Formula', text: '$B_0 = \\dfrac{E_0}{c}$' },
        { title: 'Substitute', text: `$B_0 = \\dfrac{${n(E0)}\\,\\text{V m}^{-1}}{${tex(C)}\\,\\text{m s}^{-1}}$` },
        { title: 'Answer', text: `$B_0 = ${show(B0, 2).tex}\\,\\text{T}$` },
      ],
      explanation: 'B₀ is small in tesla only because c is large; the magnetic field is still a full partner in the wave.',
      exact: B0,
      sig: 2,
      unit: 'T',
      unitChoices: ['T', 'V/m', 'm/s'],
      errors: [
        { value: E0 * C, mistake: 'Multiplied by c', why: 'E₀ = cB₀, so B₀ = E₀/c: divide.', misconceptionId: 'multiplied-by-c' },
        { value: C / E0, mistake: 'Divided c by E₀', why: 'B₀ = E₀/c, with E₀ on top.', misconceptionId: 'ratio-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [E0, c] = readNumbers(q.prompt);
    // Second route: multiplying back by c must give E₀.
    return agrees(q, E0! / c!) && Math.abs(q.exact! * c! - E0!) <= 1e-9 * E0!;
  },
};

export const eFromB: Template<NumericQuestion> = {
  id: `${CHAPTER}.e-from-b`,
  chapterId: CHAPTER,
  conceptId: 'field-amplitudes',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const BnT = rng.pick([20, 40, 50, 80, 100, 150, 200, 250, 300, 600]);
    const ctx = rng.pick(CONTEXTS);
    const E0 = C * BnT * 1e-9;
    return numeric({
      prompt: `Treat ${ctx} as a plane electromagnetic wave in vacuum. Its magnetic field has amplitude ${BnT} nT. What is the amplitude of its electric field? Take $c = ${cTex}$.`,
      hints: ['Convert nT to T: 1 nT = 10⁻⁹ T.', 'Then E₀ = cB₀.'],
      working: [
        { title: 'Formula', text: '$E_0 = cB_0$' },
        { title: 'Substitute', text: `$E_0 = ${tex(C)}\\,\\text{m s}^{-1}\\times${BnT}\\times10^{-9}\\,\\text{T}$` },
        { title: 'Answer', text: `$E_0 = ${show(E0, 2).tex}\\,\\text{V m}^{-1}$` },
      ],
      explanation: 'A magnetic amplitude of a few tens of nanotesla goes with an electric amplitude of several volts per metre.',
      exact: E0,
      sig: 2,
      unit: 'V/m',
      unitChoices: ['V/m', 'T', 'm/s'],
      errors: [
        { value: C * BnT, mistake: 'Left B₀ in nT', why: 'Change nT to T (× 10⁻⁹) before multiplying by c.', misconceptionId: 'nano-dropped' },
        { value: C * BnT * 1e-6, mistake: 'Took nano as 10⁻⁶', why: '1 nT = 10⁻⁹ T; 10⁻⁶ is micro.', misconceptionId: 'nano-as-micro' },
        { value: (BnT * 1e-9) / C, mistake: 'Divided by c', why: 'E₀ = cB₀: the electric amplitude is c times the magnetic one.', misconceptionId: 'multiplied-by-c' },
      ],
    });
  },
  verify: (q) => {
    const [B, c] = readNumbers(q.prompt);
    // Second route: dividing the answer by c must give B₀ back in tesla.
    return agrees(q, c! * B! * 1e-9) && Math.abs(q.exact! / c! - B! * 1e-9) <= 1e-9 * B! * 1e-9;
  },
};

/**
 * A wavelength λ as k = (2/λ)π: the multiple of π written m × 10^p with m in 1, 2, 4, 5. ω = ck is (3m) π × 10^(p+8),
 * written with a mantissa below 10.
 */
function waveNumbers(lambda: number) {
  const a = 2 / lambda;
  const p = Math.floor(Math.log10(a) + 1e-9);
  const m = Number((a / 10 ** p).toPrecision(6));
  const w = C * a;
  const q = Math.floor(Math.log10(w) + 1e-9);
  const b = Number((w / 10 ** q).toPrecision(6));
  return { a, w, kTex: piTex(m, p), wTex: piTex(b, q) };
}

const EQ_LAMBDAS = [2e-6, 4e-7, 5e-7, 1e-6, 1e-5, 2e-5, 4e-3, 1e-2, 2e-2, 5e-2, 2e-10];

export const waveEquation: Template<NumericQuestion> = {
  id: `${CHAPTER}.wave-equation`,
  chapterId: CHAPTER,
  conceptId: 'field-amplitudes',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick(EQ_LAMBDAS);
    const E0 = rng.pick([20, 30, 40, 50, 60, 80]);
    const askLambda = rng.bool();
    const { a, w, kTex, wTex } = waveNumbers(lambda);
    const nu = w / 2;
    const prompt = `The electric field of a plane electromagnetic wave in vacuum is $E_y = ${E0}\\sin(${kTex}\\,x - ${wTex}\\,t)$ V m⁻¹, with x in metres and t in seconds. Find the ${askLambda ? 'wavelength' : 'frequency'} of the wave.`;
    if (askLambda) {
      return numeric({
        prompt,
        hints: ['Compare with E = E₀ sin(kx − ωt): the number multiplying x is k.', 'λ = 2π/k.'],
        working: [
          { title: 'Read k', text: `$k = ${kTex}\\,\\text{m}^{-1}$` },
          { title: 'Formula', text: '$\\lambda = \\dfrac{2\\pi}{k}$' },
          { title: 'Answer', text: `$\\lambda = \\dfrac{2\\pi}{${kTex}} = ${show(lambda, 2).tex}\\,\\text{m}$` },
        ],
        explanation: 'The coefficient of x is the wave number k = 2π/λ; the π cancels.',
        exact: 2 / a,
        sig: 2,
        unit: 'm',
        errors: [
          { value: a / 2, mistake: 'Used λ = k/2π', why: 'k = 2π/λ, so λ = 2π/k: k goes underneath.', misconceptionId: 'lambda-k-inverted' },
          { value: 1 / a, mistake: 'Left out the 2', why: 'λ = 2π/k, not π/k.', misconceptionId: 'two-pi-dropped' },
          { value: 1 / (a * Math.PI), mistake: 'Took λ = 1/k', why: 'The 2π in k = 2π/λ must be kept.', misconceptionId: 'two-pi-dropped' },
        ],
      });
    }
    return numeric({
      prompt,
      hints: ['Compare with E = E₀ sin(kx − ωt): the number multiplying t is ω.', 'ν = ω/2π.'],
      working: [
        { title: 'Read ω', text: `$\\omega = ${wTex}\\,\\text{rad s}^{-1}$` },
        { title: 'Formula', text: '$\\nu = \\dfrac{\\omega}{2\\pi}$' },
        { title: 'Answer', text: `$\\nu = \\dfrac{${wTex}}{2\\pi} = ${show(nu, 2).tex}\\,\\text{Hz}$` },
      ],
      explanation: 'The coefficient of t is the angular frequency ω = 2πν; the π cancels.',
      exact: nu,
      sig: 2,
      unit: 'Hz',
      errors: [
        { value: w * Math.PI, mistake: 'Took ω as the frequency', why: 'ω is the angular frequency; ν = ω/2π.', misconceptionId: 'omega-as-f' },
        { value: w, mistake: 'Left out the 2', why: 'ν = ω/2π, not ω/π.', misconceptionId: 'two-pi-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [a, w] = readPiTerms(q.prompt);
    // The wave must travel at c (ω/k), and the answer comes from k or ω by the other relation's partner.
    if (!a || !w || Math.abs(w / a - C) > 1e-6 * C) return false;
    return q.prompt.includes('wavelength') ? agrees(q, C / (w / 2)) : agrees(q, (C * a) / 2);
  },
};

/** Wavelengths for the band question, one or more in every band, each with a tidy k. */
const BAND_LAMBDAS = [1e-14, 2e-14, 2e-10, 1e-7, 2e-7, 5e-8, 5e-7, 2e-6, 1e-5, 5e-6, 0.01, 0.05, 5, 10, 200];

export const waveEquationBand: Template<McqQuestion> = {
  id: `${CHAPTER}.wave-equation-band`,
  chapterId: CHAPTER,
  conceptId: 'em-spectrum',
  kind: 'mcq',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick(BAND_LAMBDAS);
    const B0 = rng.pick([1, 2, 3, 4, 5]);
    const { kTex, wTex } = waveNumbers(lambda);
    const i = bandIndex(lambda);
    return mcq(rng, {
      prompt: `The magnetic field of a plane electromagnetic wave in vacuum is $B_z = ${B0}\\times10^{-8}\\sin(${kTex}\\,x - ${wTex}\\,t)$ T, with x in metres and t in seconds. To which part of the electromagnetic spectrum does it belong?`,
      conventions: ['Use the usual wavelength ranges; the bands overlap only near their edges.'],
      hints: ['Read k, the number multiplying x, and find λ = 2π/k.', 'Then place λ in the spectrum.'],
      working: [
        { title: 'Wavelength', text: `$\\lambda = \\dfrac{2\\pi}{k} = \\dfrac{2\\pi}{${kTex}} = ${show(lambda, 2).tex}\\,\\text{m}$` },
        { title: 'Band', text: `$${show(lambda, 2).tex}\\,\\text{m}$ lies in the range of ${BANDS[i]!.name}.` },
      ],
      explanation: 'The amplitude says how strong the wave is, not which band it is in; only λ (or ν) decides that.',
      correct: cap(BANDS[i]!.name),
      errors: bandMistakes(i).map((m) => ({ value: cap(BANDS[m.index]!.name), mistake: m.mistake, why: m.why, misconceptionId: m.misconceptionId, ...(m.key ? { key: true as const } : {}) })),
    });
  },
  verify: (q) => {
    const [a, w] = readPiTerms(q.prompt);
    // Independent route: λ = c/ν with ν = ω/2π.
    const lambda = C / (w! / 2);
    return Math.abs(2 / a! - lambda) <= 1e-6 * lambda && answerText(q) === cap(BANDS[bandIndex(lambda)]!.name);
  },
};

type Axis = { name: string; v: [number, number, number] };
const AXES: Axis[] = [
  { name: '+x', v: [1, 0, 0] },
  { name: '−x', v: [-1, 0, 0] },
  { name: '+y', v: [0, 1, 0] },
  { name: '−y', v: [0, -1, 0] },
  { name: '+z', v: [0, 0, 1] },
  { name: '−z', v: [0, 0, -1] },
];
const cross = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const axisOf = (v: [number, number, number]) => AXES.find((x) => x.v.every((c, i) => c === v[i]))!;
const negate = (a: Axis) => axisOf([-a.v[0], -a.v[1], -a.v[2]]);
const dot = (a: Axis, b: Axis) => a.v[0] * b.v[0] + a.v[1] * b.v[1] + a.v[2] * b.v[2];
/** A direction of travel and a field direction at right angles to it. */
function pickPair(rng: { pick<T>(xs: readonly T[]): T }): [Axis, Axis] {
  const k = rng.pick(AXES);
  return [k, rng.pick(AXES.filter((x) => dot(x, k) === 0))];
}
const axisNamesIn = (text: string) => [...text.matchAll(/along (\+|−)([xyz])/g)].map((m) => AXES.find((a) => a.name === `${m[1]}${m[2]}`)!);

export const ebDirection: Template<McqQuestion> = {
  id: `${CHAPTER}.e-b-direction`,
  chapterId: CHAPTER,
  conceptId: 'em-wave-nature',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const [k, given] = pickPair(rng);
    const giveE = rng.bool();
    // E × B is along k: with E given, B = k × E; with B given, E = B × k.
    const answer = giveE ? axisOf(cross(k.v, given.v)) : axisOf(cross(given.v, k.v));
    const known = giveE ? 'electric' : 'magnetic';
    const wanted = giveE ? 'magnetic' : 'electric';
    return mcq(rng, {
      prompt: `A plane electromagnetic wave travels along ${k.name}. At some instant its ${known} field at a point is along ${given.name}. Along which direction is its ${wanted} field at that point?`,
      hints: ['The direction of travel is the direction of E × B.', 'Both fields are at right angles to the direction of travel and to each other.'],
      working: [
        { title: 'Rule', text: '$\\mathbf{E}\\times\\mathbf{B}$ points along the direction of travel.' },
        { title: 'Answer', text: giveE ? `E along ${given.name} and B along ${answer.name} give E × B along ${k.name}.` : `E along ${answer.name} and B along ${given.name} give E × B along ${k.name}.` },
      ],
      explanation: 'The wave is transverse: the two fields and the direction of travel form a right-handed set.',
      correct: answer.name,
      errors: [
        { value: negate(answer).name, mistake: 'Took B × E along the travel', why: 'It is E × B, not B × E, that points along the direction of travel.', misconceptionId: 'cross-reversed', key: true },
        { value: k.name, mistake: 'Put the field along the direction of travel', why: 'Electromagnetic waves are transverse: neither field lies along the travel.', misconceptionId: 'longitudinal' },
        { value: given.name, mistake: 'Made the two fields parallel', why: 'E and B are perpendicular to each other.', misconceptionId: 'e-parallel-b' },
      ],
    });
  },
  verify: (q) => {
    const [k, given] = axisNamesIn(q.prompt);
    const picked = AXES.find((a) => a.name === answerText(q));
    if (!k || !given || !picked) return false;
    // Independent check: E × B must be a positive multiple of k.
    const [E, B] = q.prompt.includes('its electric field at a point') ? [given, picked] : [picked, given];
    const s = cross(E.v, B.v);
    return s[0] * k.v[0] + s[1] * k.v[1] + s[2] * k.v[2] === 1;
  },
};

const fieldText = (dir: string, B: number) => `along ${dir}, of size $${show(B, 2).tex}$ T`;

export const fieldVector: Template<McqQuestion> = {
  id: `${CHAPTER}.field-vector`,
  chapterId: CHAPTER,
  conceptId: 'field-amplitudes',
  kind: 'mcq',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [k, e] = pickPair(rng);
    const E = rng.pick([3, 9, 12, 15, 30, 45, 60, 90]);
    const B = E / C;
    const b = axisOf(cross(k.v, e.v));
    return mcq(rng, {
      prompt: `A plane electromagnetic wave travels through vacuum along ${k.name}. At a certain point and instant its electric field is ${n(E)} V m⁻¹ along ${e.name}. What is its magnetic field at that point and instant? Take $c = ${cTex}$.`,
      hints: ['Size: B = E/c.', 'Direction: E × B must point along the direction of travel.'],
      working: [
        { title: 'Size', text: `$B = \\dfrac{E}{c} = \\dfrac{${n(E)}}{${tex(C)}} = ${show(B, 2).tex}\\,\\text{T}$` },
        { title: 'Direction', text: `E along ${e.name} with B along ${b.name} gives E × B along ${k.name}.` },
      ],
      explanation: 'At every point and instant B = E/c, at right angles to E and to the direction of travel.',
      correct: fieldText(b.name, B),
      errors: [
        { value: fieldText(negate(b).name, B), mistake: 'Reversed the direction', why: 'E × B, not B × E, points along the direction of travel.', misconceptionId: 'b-direction-reversed', key: true },
        { value: fieldText(k.name, B), mistake: 'Put B along the direction of travel', why: 'The wave is transverse: B is perpendicular to the travel.', misconceptionId: 'b-along-travel' },
        { value: fieldText(b.name, E * C), mistake: 'Multiplied by c', why: 'E = cB, so B = E/c.', misconceptionId: 'multiplied-by-c' },
      ],
    });
  },
  verify: (q) => {
    const [k, e, picked] = [...axisNamesIn(q.prompt), ...axisNamesIn(answerText(q) ?? '')];
    const [E, c] = readNumbers(q.prompt);
    const size = readNumbers(answerText(q) ?? '')[0];
    if (!k || !e || !picked || size === undefined) return false;
    const s = cross(e.v, picked.v);
    return s[0] * k.v[0] + s[1] * k.v[1] + s[2] * k.v[2] === 1 && Math.abs(size - E! / c!) <= 0.01 * (E! / c!);
  },
};

export const fieldTemplates = [bFromE, eFromB, waveEquation, waveEquationBand, ebDirection, fieldVector] as Template[];
