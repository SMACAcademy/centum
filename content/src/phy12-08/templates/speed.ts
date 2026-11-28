import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { C, CBSE, CHAPTER, ENTRANCE, EPS0, MU0, NAMES, agrees, cTex, eps0Tex, lambdaText, mu0NumTex, mu0Tex, n, numeric, readNumbers, readPiTerms, show, tex, withoutPi } from './kit';

/**
 * Speed, frequency and wavelength (concept `em-wave-speed`). c is printed from @centum/facts; each verify reads the
 * printed numbers back and checks the answer by a second route.
 */

const PREFIX = { kHz: 1e3, MHz: 1e6, GHz: 1e9 } as const;
type Prefix = keyof typeof PREFIX;
/** The power of ten a student might wrongly use for each prefix (kilo as mega, mega as kilo, giga as mega). */
const WRONG: Record<Prefix, [number, string]> = { kHz: [1e6, 'Took kilo as 10⁶'], MHz: [1e3, 'Took mega as 10³'], GHz: [1e6, 'Took giga as 10⁶'] };

/**
 * Each source's frequencies give a wavelength inside the band its name implies, by the chapter's table (radio above
 * 0.1 m, microwaves 0.1 m to 1 mm): 1.5, 2.5 and 3 GHz would give 0.2, 0.12 and 0.1 m, radio by that table, so the
 * radar and the microwave link start at 5 GHz (rulings-2-phy12-08 R2-07).
 */
const SOURCES: { text: string; unit: Prefix; values: number[] }[] = [
  { text: 'An AM radio station broadcasts', unit: 'kHz', values: [600, 750, 1000, 1200, 1500] },
  { text: 'A short-wave transmitter sends its signal', unit: 'MHz', values: [6, 7.5, 10, 15, 20, 25] },
  { text: 'A television transmitter broadcasts', unit: 'MHz', values: [60, 75, 100, 150, 200, 300, 600] },
  { text: 'A ship’s radar works', unit: 'GHz', values: [5, 6, 10, 15] },
  { text: 'A microwave telephone link works', unit: 'GHz', values: [6, 7.5, 12, 20] },
];

const prefixIn = (text: string): Prefix | undefined => (['kHz', 'MHz', 'GHz'] as const).find((p) => text.includes(` ${p}`));

export const wavelengthFromFrequency: Template<NumericQuestion> = {
  id: `${CHAPTER}.wavelength-from-frequency`,
  chapterId: CHAPTER,
  conceptId: 'em-wave-speed',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const s = rng.pick(SOURCES);
    const f = rng.pick(s.values);
    const nu = f * PREFIX[s.unit];
    const lambda = C / nu;
    const [wrongPower, wrongText] = WRONG[s.unit];
    return numeric({
      prompt: `${s.text} at ${n(f)} ${s.unit}. What is the wavelength of its waves in air? Take the speed of the waves as $c = ${cTex}$.`,
      hints: ['Use c = νλ and solve for λ.', `Write ${s.unit} as a power of ten first: 1 ${s.unit} = ${show(PREFIX[s.unit], 1).display} Hz.`],
      working: [
        { title: 'Formula', text: '$\\lambda = \\dfrac{c}{\\nu}$' },
        { title: 'Substitute', text: `$\\lambda = \\dfrac{${tex(C)}\\,\\text{m s}^{-1}}{${tex(nu)}\\,\\text{Hz}}$` },
        { title: 'Answer', text: `$\\lambda = ${show(lambda, 2).tex}\\,\\text{m}$` },
      ],
      explanation: 'Every electromagnetic wave travels at c, so the wavelength is c divided by the frequency: the higher the frequency, the shorter the wave.',
      exact: lambda,
      sig: 2,
      unit: 'm',
      unitChoices: ['m', 'Hz', 'm/s'],
      errors: [
        { value: nu / C, mistake: 'Divided the frequency by c', why: 'c = νλ gives λ = c/ν, with c on top.', misconceptionId: 'cf-inverted' },
        { value: C / f, mistake: `Left out the ${s.unit.charAt(0)} in ${s.unit}`, why: `${n(f)} ${s.unit} is ${show(nu, 2).display} Hz, not ${n(f)} Hz.`, misconceptionId: 'prefix-dropped' },
        { value: C / (f * wrongPower), mistake: wrongText, why: `1 ${s.unit} is ${show(PREFIX[s.unit], 1).display} Hz.`, misconceptionId: 'prefix-wrong' },
      ],
    });
  },
  verify: (q) => {
    const unit = prefixIn(q.prompt);
    const [f, c] = readNumbers(q.prompt);
    // Second route: the wave covers one wavelength per cycle, so λ = (distance per second)/(cycles per second).
    return unit !== undefined && agrees(q, c! / (f! * PREFIX[unit])) && Math.abs(q.exact! * f! * PREFIX[unit] - c!) <= 1e-6 * c!;
  },
};

const WAVELENGTHS = [5e-7, 6e-7, 7.5e-7, 3e-7, 2e-7, 1.5e-7, 3e-10, 1.5e-10, 2, 5, 0.03, 0.06, 0.012, 1e-5, 3e-6];

export const frequencyFromWavelength: Template<NumericQuestion> = {
  id: `${CHAPTER}.frequency-from-wavelength`,
  chapterId: CHAPTER,
  conceptId: 'em-wave-speed',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick(WAVELENGTHS);
    const p = lambdaText(lambda);
    const nu = C / lambda;
    const who = rng.pick(NAMES);
    const wrongFactor: Record<string, [number, string]> = { nm: [1e-6, 'Took nano as 10⁻⁶'], 'µm': [1e-9, 'Took micro as 10⁻⁹'], cm: [1e-3, 'Took centi as 10⁻³'] };
    const wrong = wrongFactor[p.unit];
    return numeric({
      prompt: `${who} reads that a source gives out electromagnetic waves of wavelength $${p.tex}$ ${p.unit} in vacuum. What is their frequency? Take $c = ${cTex}$.`,
      hints: ['Use c = νλ and solve for ν.', p.factor === 1 ? 'The wavelength is already in metres.' : `Change the wavelength to metres first: 1 ${p.unit} = ${show(p.factor, 1).display} m.`],
      working: [
        { title: 'Formula', text: '$\\nu = \\dfrac{c}{\\lambda}$' },
        { title: 'Substitute', text: `$\\nu = \\dfrac{${tex(C)}\\,\\text{m s}^{-1}}{${tex(lambda)}\\,\\text{m}}$` },
        { title: 'Answer', text: `$\\nu = ${show(nu, 2).tex}\\,\\text{Hz}$` },
      ],
      explanation: 'The speed is the same for every electromagnetic wave, so a shorter wavelength means a higher frequency.',
      exact: nu,
      sig: 2,
      unit: 'Hz',
      unitChoices: ['Hz', 'm', 's'],
      errors: [
        { value: lambda / C, mistake: 'Divided the wavelength by c', why: 'c = νλ gives ν = c/λ, with c on top.', misconceptionId: 'cf-inverted' },
        ...(p.factor !== 1 ? [{ value: C / p.value, mistake: `Left the wavelength in ${p.unit}`, why: 'c is in metres per second, so λ must be in metres.', misconceptionId: 'prefix-dropped' }] : []),
        ...(wrong ? [{ value: C / (p.value * wrong[0]), mistake: wrong[1], why: `1 ${p.unit} is ${show(p.factor, 1).display} m.`, misconceptionId: 'prefix-wrong' }] : []),
      ],
    });
  },
  verify: (q) => {
    const unit = (['nm', 'µm', 'cm'] as const).find((u) => q.prompt.includes(`$ ${u} `));
    const factor = unit === 'nm' ? 1e-9 : unit === 'µm' ? 1e-6 : unit === 'cm' ? 1e-2 : 1;
    const [l, c] = readNumbers(q.prompt);
    const lambda = l! * factor;
    // Second route: the period is λ/c, and the frequency is its reciprocal.
    return agrees(q, 1 / (lambda / c!));
  },
};

const MEDIA: [number, number][] = [
  [4, 1],
  [2.25, 1],
  [9, 1],
  [6.25, 1],
  [2.56, 1],
  [1.69, 1],
  [1.44, 1],
  [2, 2],
  [8, 2],
  [3, 3],
];

export const mediumSpeed: Template<NumericQuestion> = {
  id: `${CHAPTER}.medium-speed`,
  chapterId: CHAPTER,
  conceptId: 'em-wave-speed',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [er, mr] = rng.pick(MEDIA);
    const root = Math.sqrt(er * mr);
    const v = C / root;
    return numeric({
      prompt: `A non-conducting medium has relative permittivity $\\varepsilon_r = ${n(er)}$ and relative permeability $\\mu_r = ${n(mr)}$. Find the speed of electromagnetic waves in it. Take $c = ${cTex}$.`,
      hints: ['In a medium v = 1/√(με), with ε = ε_r ε₀ and μ = μ_r μ₀.', 'So v = c/√(ε_r μ_r).'],
      working: [
        { title: 'Formula', text: '$v = \\dfrac{1}{\\sqrt{\\mu\\varepsilon}} = \\dfrac{c}{\\sqrt{\\mu_r\\varepsilon_r}}$' },
        { title: 'Substitute', text: `$v = \\dfrac{${tex(C)}}{\\sqrt{${n(er)}\\times${n(mr)}}} = \\dfrac{${tex(C)}}{${n(root, 3)}}$` },
        { title: 'Answer', text: `$v = ${show(v, 2).tex}\\,\\text{m s}^{-1}$` },
      ],
      explanation: 'The medium’s permittivity and permeability replace those of free space, so the wave travels more slowly than c.',
      exact: v,
      sig: 2,
      unit: 'm/s',
      errors: [
        { value: C / (er * mr), mistake: 'Forgot the square root', why: 'v = c/√(ε_r μ_r): the product sits under a square root.', misconceptionId: 'root-forgotten' },
        { value: C * root, mistake: 'Multiplied c by the root', why: 'A medium slows the wave, so v must come out smaller than c.', misconceptionId: 'medium-multiplied' },
        ...(mr !== 1 ? [{ value: C / Math.sqrt(er), mistake: 'Left out μ_r', why: 'Both ε_r and μ_r go under the root.', misconceptionId: 'mu-r-ignored' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [er, mr, c] = readNumbers(q.prompt);
    // Second route: the refractive index is √(ε_r μ_r), and v = c/n.
    const index = Math.sqrt(er!) * Math.sqrt(mr!);
    return agrees(q, c! / index);
  },
};

const PLACES = ['an aircraft approaching an airport', 'a storm cloud', 'a ship out at sea', 'a weather balloon'];

export const radarEcho: Template<NumericQuestion> = {
  id: `${CHAPTER}.radar-echo`,
  chapterId: CHAPTER,
  conceptId: 'em-wave-speed',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const t = rng.pick([20, 40, 60, 100, 120, 200, 300, 400]);
    const place = rng.pick(PLACES);
    const dKm = (C * t * 1e-6) / 2 / 1000;
    return numeric({
      prompt: `A radar sends out a short pulse of microwaves, and the echo from ${place} comes back ${t} µs later. How far away, in km, is it? Take $c = ${cTex}$.`,
      hints: ['The pulse goes out and comes back, so it travels twice the distance.', 'Convert µs to s: 1 µs = 10⁻⁶ s.'],
      working: [
        { title: 'Formula', text: '$2d = ct \\;\\Rightarrow\\; d = \\dfrac{ct}{2}$' },
        { title: 'Substitute', text: `$d = \\dfrac{${tex(C)}\\times${t}\\times10^{-6}}{2}\\,\\text{m}$` },
        { title: 'Answer', text: `$d = ${show(dKm, 2).tex}\\,\\text{km}$` },
      ],
      explanation: 'Radar uses microwaves, which travel at c; the echo time covers the trip there and back.',
      exact: dKm,
      sig: 2,
      unit: 'km',
      unitChoices: ['km', 'm', 's'],
      errors: [
        { value: 2 * dKm, mistake: 'Did not halve the echo time', why: 'The pulse covers the distance twice, out and back.', misconceptionId: 'echo-not-halved' },
        { value: (C * t) / 2 / 1000, mistake: 'Left the time in µs', why: 'With c in m s⁻¹, the time must be in seconds.', misconceptionId: 'prefix-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [t, c] = readNumbers(q.prompt);
    // Second route: the one-way trip takes t/2, and distance = speed × time.
    const oneWay = (t! / 2) * 1e-6;
    return agrees(q, (c! * oneWay) / 1000);
  },
};

const BAND_ENDS = [5, 6, 7.5, 10, 15, 20, 25];
const RECEIVERS = ['A marine radio receiver', 'A short-wave receiver', 'An amateur radio set', 'A field radio'];

export const tuningBand: Template<NumericQuestion> = {
  id: `${CHAPTER}.tuning-band`,
  chapterId: CHAPTER,
  conceptId: 'em-wave-speed',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const i = rng.int(0, BAND_ENDS.length - 2);
    const j = rng.int(i + 1, BAND_ENDS.length - 1);
    const f1 = BAND_ENDS[i]!;
    const f2 = BAND_ENDS[j]!;
    const l1 = C / (f1 * 1e6);
    const l2 = C / (f2 * 1e6);
    const change = l1 - l2;
    const set = rng.pick(RECEIVERS);
    return numeric({
      prompt: `${set} can be tuned to any frequency from ${n(f1)} MHz to ${n(f2)} MHz. By how much does the wavelength of the waves it receives change, from one end of this band to the other? Take $c = ${cTex}$.`,
      hints: ['Find the wavelength at each end with λ = c/ν.', 'The lower frequency gives the longer wavelength.'],
      working: [
        { title: 'Longer end', text: `$\\lambda_1 = \\dfrac{c}{\\nu_1} = \\dfrac{${tex(C)}}{${tex(f1 * 1e6)}} = ${n(l1, 3)}\\,\\text{m}$` },
        { title: 'Shorter end', text: `$\\lambda_2 = \\dfrac{c}{\\nu_2} = \\dfrac{${tex(C)}}{${tex(f2 * 1e6)}} = ${n(l2, 3)}\\,\\text{m}$` },
        { title: 'Answer', text: `$\\Delta\\lambda = \\lambda_1 - \\lambda_2 = ${show(change, 2).tex}\\,\\text{m}$` },
      ],
      explanation: `The receiver covers wavelengths from ${n(l2, 3)} m to ${n(l1, 3)} m.`,
      exact: change,
      sig: 2,
      unit: 'm',
      errors: [
        { value: C / ((f2 - f1) * 1e6), mistake: 'Divided c by the width of the frequency band', why: 'λ = c/ν is not linear in ν: find λ at each end, then subtract.', misconceptionId: 'band-width-from-frequency-width' },
        { value: l1, mistake: 'Gave the longest wavelength only', why: 'The change is the difference between the two ends.', misconceptionId: 'range-one-end' },
        { value: l1 + l2, mistake: 'Added the two wavelengths', why: 'A change is a difference.', misconceptionId: 'range-one-end' },
      ],
    });
  },
  verify: (q) => {
    const [f1, f2, c] = readNumbers(q.prompt);
    // Second route: Δλ = c(ν₂ − ν₁)/(ν₁ν₂).
    const a = f1! * 1e6;
    const b = f2! * 1e6;
    return agrees(q, (c! * (b - a)) / (a * b));
  },
};

const PERMITTIVITIES = [1, 2, 2.5, 3, 5, 6, 8];
const MATERIALS = ['a plastic', 'a glass', 'a ceramic', 'an oil'];

export const cFromConstants: Template<NumericQuestion> = {
  id: `${CHAPTER}.c-from-constants`,
  chapterId: CHAPTER,
  conceptId: 'em-wave-speed',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    const er = rng.pick(PERMITTIVITIES);
    const v = 1 / Math.sqrt(MU0 * er * EPS0);
    const vacuum = er === 1;
    const material = rng.pick(MATERIALS);
    return numeric({
      prompt: vacuum
        ? `Using $\\mu_0 = ${mu0Tex}$ and $\\varepsilon_0 = ${eps0Tex}$, calculate the speed of electromagnetic waves in vacuum.`
        : `Electromagnetic waves travel through ${material} with relative permittivity $\\varepsilon_r = ${n(er)}$ and relative permeability 1. Using $\\mu_0 = ${mu0Tex}$ and $\\varepsilon_0 = ${eps0Tex}$, calculate their speed in it.`,
      conventions: ['A calculator may be used. Give the answer to 3 significant figures.'],
      hints: [vacuum ? 'c = 1/√(μ₀ε₀).' : 'v = 1/√(με) with μ = μ₀ and ε = ε_r ε₀.', 'Multiply the constants first, then take the square root, then the reciprocal.'],
      working: [
        { title: 'Formula', text: vacuum ? '$c = \\dfrac{1}{\\sqrt{\\mu_0\\varepsilon_0}}$' : '$v = \\dfrac{1}{\\sqrt{\\mu_0\\varepsilon_r\\varepsilon_0}}$' },
        { title: 'Substitute', text: `$${vacuum ? 'c' : 'v'} = \\dfrac{1}{\\sqrt{${mu0NumTex}\\times${vacuum ? '' : `${n(er)}\\times`}${tex(EPS0)}}}$` },
        { title: 'Answer', text: `$${vacuum ? 'c' : 'v'} = ${show(v, 3).tex}\\,\\text{m s}^{-1}$` },
      ],
      explanation: vacuum ? 'The speed of light comes out of the two constants of electricity and magnetism: the clue that light is an electromagnetic wave.' : 'A larger permittivity slows the wave by the factor √ε_r.',
      exact: v,
      sig: 3,
      unit: 'm/s',
      errors: [
        { value: 1 / (MU0 * er * EPS0), mistake: 'Forgot the square root', why: 'The speed is the reciprocal of the square root of μ₀ε_rε₀.', misconceptionId: 'root-forgotten' },
        ...(vacuum ? [] : [{ value: Math.sqrt(er) / Math.sqrt(MU0 * EPS0), mistake: 'Multiplied by √ε_r instead of dividing', why: 'A medium slows the wave: v = c/√ε_r.', misconceptionId: 'medium-multiplied' }]),
      ],
    });
  },
  verify: (q) => {
    const [mu0] = readPiTerms(q.prompt);
    const plain = readNumbers(withoutPi(q.prompt));
    const eps0 = plain[plain.length - 1]!;
    const er = q.prompt.includes('\\varepsilon_r') ? plain[0]! : 1;
    // Second route: c from the two constants, then divide by √ε_r.
    const c = Math.sqrt(1 / (mu0! * Math.PI * eps0));
    return agrees(q, c / Math.sqrt(er));
  },
};

export const speedTemplates = [wavelengthFromFrequency, frequencyFromWavelength, mediumSpeed, radarEcho, tuningBand, cFromConstants] as Template[];
