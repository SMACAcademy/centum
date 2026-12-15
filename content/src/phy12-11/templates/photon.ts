import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { photonEnergy, photonMomentum, photonRate, photonWavelength, toElectronVolts, toJoules } from '@centum/modern-sim';
import { C, CBSE_ADV, CHAPTER, E, H, TEX, agrees, change, given, mcq, numeric, readNumbers, sci, sciTex, show } from './kit';

/**
 * The photon (concept `photon`, NCERT 11.7): E = hν = hc/λ, p = h/λ and the number of photons a second N = P/hν.
 * Every answer is re-solved with @centum/modern-sim (photonEnergy, photonMomentum, photonRate and photonWavelength,
 * the last by bisection on hc/λ), from the numbers printed in the prompt.
 */

/** Sources that can give one frequency anywhere from the red to the far ultraviolet (an LED or a mercury line cannot). */
const SOURCES = ['a laser', 'a monochromatic source', 'a lamp behind a narrow-band filter'] as const;
/** No 6.0 × 10¹⁴ Hz from a laser: that is the reprint's worked example (rulings-2-phy12-11 R2-10). */
const FREQS = [4.5, 5.5, 6.5, 7.0, 7.5, 8.0, 9.0, 10, 12, 14] as const;
const LAMBDAS = [250, 300, 400, 450, 480, 500, 550, 600, 650, 700] as const;

export const photonEnergyFrequency: Template<NumericQuestion> = {
  id: `${CHAPTER}.photon-energy-frequency`,
  chapterId: CHAPTER,
  conceptId: 'photon',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const k = rng.pick(FREQS);
    const nu = k * 1e14;
    const energy = H * nu;
    return numeric({
      prompt: `The light from ${rng.pick(SOURCES)} has a single frequency, ${sci(nu, 1)} Hz. How much energy does each of its photons carry, in J? ${given('h')}`,
      hints: ['One photon carries E = hν.'],
      working: [
        { title: 'Formula', text: '$E = h\\nu$' },
        { title: 'Substitute', text: `$E = ${TEX.h}\\,\\text{J s}\\times${sciTex(nu, 1)}\\,\\text{Hz}$` },
        { title: 'Answer', text: `$E = ${show(energy, 3).tex}\\,\\text{J}$` },
      ],
      explanation: 'Every photon of one frequency has the same energy, however bright the light.',
      exact: energy,
      sig: 3,
      unit: 'J',
      unitChoices: ['J', 'eV'],
      errors: [{ value: energy / E, mistake: 'Gave the energy in electronvolts', why: 'The question asks for joules: hν with h in J s and ν in Hz is already in J.', misconceptionId: 'photon-ev-slip' }],
    });
  },
  verify: (q) => {
    const [nu] = readNumbers(q.prompt);
    return agrees(q, photonEnergy({ frequency: nu! }));
  },
};

export const photonEnergyWavelength: Template<NumericQuestion> = {
  id: `${CHAPTER}.photon-energy-wavelength`,
  chapterId: CHAPTER,
  conceptId: 'photon',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const joules = (H * C) / (lambda * 1e-9);
    const eV = joules / E;
    return numeric({
      prompt: `Light of wavelength ${lambda} nm travels in a vacuum. What is the energy of one of its photons, in eV? ${given('h', 'c', 'eV')}`,
      hints: ['E = hc/λ, with λ in metres.', 'Divide the energy in joules by 1.6 × 10⁻¹⁹ to get electronvolts.'],
      working: [
        { title: 'Formula', text: '$E = \\dfrac{hc}{\\lambda}$' },
        { title: 'Substitute', text: `$E = \\dfrac{${TEX.h}\\times${TEX.c}}{${lambda}\\times10^{-9}}\\,\\text{J} = ${show(joules, 3).tex}\\,\\text{J}$` },
        { title: 'Answer', text: `$E = \\dfrac{${show(joules, 4).tex}}{${TEX.e}}\\,\\text{eV} = ${show(eV, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'A shorter wavelength means a more energetic photon: E is inversely proportional to λ.',
      exact: eV,
      sig: 3,
      unit: 'eV',
      unitChoices: ['eV', 'J'],
      errors: [
        { value: joules, mistake: 'Stopped at joules', why: 'The question asks for eV: divide by 1.6 × 10⁻¹⁹ J per eV.', misconceptionId: 'photon-ev-slip' },
        { value: (H * C) / lambda / E, mistake: 'Left λ in nanometres', why: 'λ must be in metres: 1 nm = 10⁻⁹ m.', misconceptionId: 'photon-nm-slip' },
        { value: joules * E, mistake: 'Multiplied by e instead of dividing', why: 'Joules to electronvolts means dividing by 1.6 × 10⁻¹⁹.', misconceptionId: 'photon-ev-slip' },
      ],
    });
  },
  verify: (q) => {
    const [lambda] = readNumbers(q.prompt);
    return agrees(q, toElectronVolts(photonEnergy({ wavelength: lambda! * 1e-9 })));
  },
};

export const photonMomentumTemplate: Template<NumericQuestion> = {
  id: `${CHAPTER}.photon-momentum`,
  chapterId: CHAPTER,
  conceptId: 'photon',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick(LAMBDAS);
    const p = H / (lambda * 1e-9);
    return numeric({
      prompt: `What is the momentum of a photon of wavelength ${lambda} nm, in kg m/s? ${given('h')}`,
      hints: ['A photon’s momentum is p = h/λ.'],
      working: [
        { title: 'Formula', text: '$p = \\dfrac{h}{\\lambda}$' },
        { title: 'Substitute', text: `$p = \\dfrac{${TEX.h}}{${lambda}\\times10^{-9}}$` },
        { title: 'Answer', text: `$p = ${show(p, 3).tex}\\,\\text{kg m s}^{-1}$` },
      ],
      explanation: 'A photon has no rest mass, yet it carries momentum h/λ, the same as hν/c.',
      exact: p,
      sig: 3,
      unit: 'kg m/s',
      errors: [
        { value: (H * C) / (lambda * 1e-9), mistake: 'Gave hν, the energy, without dividing by c', why: 'Momentum is E/c = hν/c = h/λ.', misconceptionId: 'photon-momentum-wrong' },
        { value: H / lambda, mistake: 'Left λ in nanometres', why: 'λ must be in metres: 1 nm = 10⁻⁹ m.', misconceptionId: 'photon-nm-slip' },
      ],
    });
  },
  verify: (q) => {
    const [lambda] = readNumbers(q.prompt);
    return agrees(q, photonMomentum({ wavelength: lambda! * 1e-9 }));
  },
};

const POWERS = [1.0, 1.5, 2.5, 3.0, 4.0, 5.0] as const;
const DEVICES = ['laser pointer', 'laser module', 'small diode laser', 'laboratory laser'] as const;

export const photonRateTemplate: Template<NumericQuestion> = {
  id: `${CHAPTER}.photon-rate`,
  chapterId: CHAPTER,
  conceptId: 'photon',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const P = rng.pick(POWERS);
    const lambda = rng.pick([400, 500, 532, 600, 650] as const);
    const energy = (H * C) / (lambda * 1e-9);
    const N = (P * 1e-3) / energy;
    return numeric({
      prompt: `A ${rng.pick(DEVICES)} gives out ${P.toFixed(1)} mW of light of wavelength ${lambda} nm. On average, how many photons does it emit per second? ${given('h', 'c')}`,
      hints: ['Find the energy of one photon, E = hc/λ.', 'The power is N photons a second times E: N = P/E, with P in watts.'],
      working: [
        { title: 'One photon', text: `$E = \\dfrac{hc}{\\lambda} = \\dfrac{${TEX.h}\\times${TEX.c}}{${lambda}\\times10^{-9}}\\,\\text{J} = ${show(energy, 4).tex}\\,\\text{J}$` },
        { title: 'Formula', text: '$N = \\dfrac{P}{E}$' },
        { title: 'Answer', text: `$N = \\dfrac{${P.toFixed(1)}\\times10^{-3}}{${show(energy, 4).tex}} = ${show(N, 3).tex}\\ \\text{photons per second}$` },
      ],
      explanation: 'Brighter light of the same colour means more photons each second, not more energetic ones.',
      exact: N,
      sig: 3,
      unit: 's⁻¹',
      errors: [
        { value: P / energy, mistake: 'Used the power in milliwatts as watts', why: '1 mW = 10⁻³ W.', misconceptionId: 'mw-not-converted' },
        { value: energy / (P * 1e-3), mistake: 'Divided the photon energy by the power', why: 'N photons a second each of energy E give P = NE, so N = P/E.', misconceptionId: 'rate-inverted' },
        { value: (P * 1e-3) / ((H * C) / lambda), mistake: 'Left λ in nanometres', why: 'λ must be in metres: 1 nm = 10⁻⁹ m.', misconceptionId: 'photon-nm-slip' },
      ],
    });
  },
  verify: (q) => {
    const [P, lambda] = readNumbers(q.prompt);
    return agrees(q, photonRate(P! * 1e-3, { wavelength: lambda! * 1e-9 }));
  },
};

export const photonWavelengthTemplate: Template<NumericQuestion> = {
  id: `${CHAPTER}.photon-wavelength`,
  chapterId: CHAPTER,
  conceptId: 'photon',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const eV = rng.pick([1.5, 1.8, 2.0, 2.4, 2.5, 3.0, 4.0, 5.0, 6.0] as const);
    const joules = eV * E;
    const lambda = (H * C) / joules / 1e-9;
    return numeric({
      prompt: `A photon has an energy of ${eV.toFixed(1)} eV. What is its wavelength in a vacuum, in nm? ${given('h', 'c', 'eV')}`,
      hints: ['Turn the energy into joules first.', 'λ = hc/E, then 1 m = 10⁹ nm.'],
      working: [
        { title: 'Energy in J', text: `$E = ${eV.toFixed(1)}\\times${TEX.e}\\,\\text{J} = ${show(joules, 3).tex}\\,\\text{J}$` },
        { title: 'Formula', text: '$\\lambda = \\dfrac{hc}{E}$' },
        { title: 'Answer', text: `$\\lambda = \\dfrac{${TEX.h}\\times${TEX.c}}{${show(joules, 3).tex}}\\,\\text{m} = ${show(lambda, 3).tex}\\,\\text{nm}$` },
      ],
      explanation: 'About 1240 divided by the energy in eV gives the wavelength in nm, a handy check.',
      exact: lambda,
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm'],
      errors: [
        { value: (H * C) / eV / 1e-9, mistake: 'Used the energy in eV as joules', why: 'hc is in J m, so E must be in joules: multiply by 1.6 × 10⁻¹⁹.', misconceptionId: 'photon-ev-slip' },
        { value: lambda * 1e-9, mistake: 'Gave the wavelength in metres', why: 'The answer is asked in nm: 1 m = 10⁹ nm.', misconceptionId: 'photon-nm-slip' },
      ],
    });
  },
  verify: (q) => {
    const [eV] = readNumbers(q.prompt);
    return agrees(q, photonWavelength(toJoules(eV!)) / 1e-9, 1e-7);
  },
};

type Change = { what: string; factor: number; factorText: string; quantity: 'energy' | 'momentum' | 'rate' };

const describe = change;

/**
 * What a change to the light does to one photon's energy or momentum, or to the photons a second. Each option is a
 * factor; verify re-computes the factor from @centum/modern-sim before and after the change.
 */
export const photonChange: Template<McqQuestion> = {
  id: `${CHAPTER}.photon-change`,
  chapterId: CHAPTER,
  conceptId: 'photon',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const k = rng.pick([2, 3, 4] as const);
    const lambda = rng.pick([480, 600, 720] as const);
    const shorter = lambda / k;
    const kind = rng.pick(['brighter', 'shorter-energy', 'shorter-momentum', 'shorter-rate'] as const);
    const c: Change =
      kind === 'brighter'
        ? { what: `A beam of ${lambda} nm light is made ${k} times as intense, with its colour unchanged. What happens to the energy of each photon?`, factor: 1, factorText: '1', quantity: 'energy' }
        : kind === 'shorter-energy'
          ? { what: `Light of wavelength ${lambda} nm is replaced by light of wavelength ${shorter} nm. What happens to the energy of each photon?`, factor: k, factorText: String(k), quantity: 'energy' }
          : kind === 'shorter-momentum'
            ? { what: `Light of wavelength ${lambda} nm is replaced by light of wavelength ${shorter} nm. What happens to the momentum of each photon?`, factor: k, factorText: String(k), quantity: 'momentum' }
            : { what: `A lamp giving light of wavelength ${lambda} nm is replaced by one giving light of wavelength ${shorter} nm, with the same power reaching a screen. What happens to the number of photons reaching the screen each second?`, factor: 1 / k, factorText: `1/${k}`, quantity: 'rate' };
    const wrong =
      kind === 'brighter'
        ? [
            { value: describe(k), mistake: 'Thought brighter light has bigger photons', why: 'Intensity sets how many photons arrive, not how much energy each carries: E = hν.', misconceptionId: 'photon-energy-intensity', key: true as const },
            { value: describe(1 / k), mistake: 'Shared the energy among more photons', why: 'Each photon’s energy hν depends only on the frequency.', misconceptionId: 'photon-energy-intensity' },
            { value: describe(k * k), mistake: 'Squared the change in intensity', why: 'Nothing about one photon changes when only the intensity changes.', misconceptionId: 'photon-energy-intensity' },
          ]
        : kind === 'shorter-rate'
          ? [
              { value: describe(k), mistake: 'Took more energy per photon to mean more photons', why: 'At a fixed power, bigger photons arrive fewer at a time: N = P/E.', misconceptionId: 'rate-inverted', key: true as const },
              { value: describe(1), mistake: 'Took the same power to mean the same photons', why: 'Each photon now carries more energy, so fewer of them make the same power.', misconceptionId: 'photon-energy-intensity' },
              { value: describe(1 / (k * k)), mistake: 'Squared the change', why: 'N = Pλ/hc is proportional to λ, not to λ².', misconceptionId: 'photon-energy-lambda-direct' },
            ]
          : [
              { value: describe(1 / k), mistake: `Took the ${c.quantity} as proportional to the wavelength`, why: c.quantity === 'energy' ? 'E = hc/λ: a shorter wavelength means a larger energy.' : 'p = h/λ: a shorter wavelength means a larger momentum.', misconceptionId: 'photon-energy-lambda-direct', key: true as const },
              {
                value: describe(1),
                mistake: c.quantity === 'energy' ? 'Thought a photon’s energy is fixed' : 'Thought a photon has no momentum to change',
                why: c.quantity === 'energy' ? 'The photon energy depends on λ through E = hc/λ.' : 'A photon’s momentum is h/λ, so it changes with λ.',
                misconceptionId: c.quantity === 'energy' ? 'photon-energy-intensity' : 'photon-no-momentum',
              },
              { value: describe(k * k), mistake: 'Squared the change', why: c.quantity === 'energy' ? 'E is inversely proportional to λ, not to λ².' : 'p is inversely proportional to λ, not to λ².', misconceptionId: 'photon-energy-lambda-direct' },
            ];
    const law = c.quantity === 'energy' ? 'E = hc/λ' : c.quantity === 'momentum' ? 'p = h/λ' : 'N = P/E = Pλ/hc';
    const what = c.quantity === 'rate' ? 'number of photons a second' : c.quantity;
    return mcq(rng, {
      prompt: c.what,
      hints: [`Use ${law}.`],
      working: [{ title: 'Ratio', text: c.factor === 1 ? `With ${law}, the ${what} depends on λ only, so it stays the same.` : `With ${law}, the ${what} changes by the factor ${c.factorText}.` }],
      explanation: 'A photon’s energy and momentum depend only on its frequency (or wavelength); the intensity sets the number of photons.',
      correct: describe(c.factor),
      errors: wrong,
    });
  },
  verify: (q) => {
    const [lambda, newLambda] = readNumbers(q.prompt);
    const answer = q.options.find((o) => o.id === q.answer)!.text;
    const before = { wavelength: lambda! * 1e-9 };
    let factor: number;
    if (/intense/.test(q.prompt)) factor = photonEnergy(before) / photonEnergy(before);
    else {
      const after = { wavelength: newLambda! * 1e-9 };
      if (/number of photons/.test(q.prompt)) factor = photonRate(1, after) / photonRate(1, before);
      else if (/momentum/.test(q.prompt)) factor = photonMomentum(after) / photonMomentum(before);
      else factor = photonEnergy(after) / photonEnergy(before);
    }
    return answer === change(factor);
  },
};

export const photonTemplates: Template[] = [photonEnergyFrequency, photonEnergyWavelength, photonMomentumTemplate, photonRateTemplate, photonWavelengthTemplate, photonChange] as Template[];
