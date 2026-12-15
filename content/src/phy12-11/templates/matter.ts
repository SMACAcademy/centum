import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import type { Template } from '@centum/generators';
import { accelerateThrough, deBroglieWavelength, photonEnergy, toJoules } from '@centum/modern-sim';
import { roundSig } from '@centum/units';
import { C, CBSE_ADV, CHAPTER, E, H, ME, TEX, agrees, change, given, mcq, near, numeric, readNumbers, sci, sciTex, show } from './kit';

/**
 * Matter waves (concepts `matter-waves` and `debroglie-energy`, NCERT 11.8): λ = h/p = h/mv, and for a particle of
 * known kinetic energy, or one accelerated from rest through V, p = √(2mK) = √(2meV). Every answer is re-found with
 * @centum/modern-sim: deBroglieWavelength (the speed from K by bisection on ½mv²) and accelerateThrough (the
 * particle stepped across the potential difference), never λ = h/√(2meV) itself.
 */

const SPEEDS_6 = [1.2, 1.5, 2.0, 2.5, 3.0, 4.0, 6.0, 8.0] as const;

export const debroglieElectron: Template<NumericQuestion> = {
  id: `${CHAPTER}.debroglie-electron`,
  chapterId: CHAPTER,
  conceptId: 'matter-waves',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const v = rng.pick(SPEEDS_6) * 1e6;
    const lambda = H / (ME * v) / 1e-9;
    return numeric({
      prompt: `An electron moves at ${sci(v, 1)} m/s. What is its de Broglie wavelength, in nm? ${given('h', 'me')}`,
      hints: ['λ = h/p = h/(mv).', '1 nm = 10⁻⁹ m.'],
      working: [
        { title: 'Formula', text: '$\\lambda = \\dfrac{h}{m_e v}$' },
        { title: 'Substitute', text: `$\\lambda = \\dfrac{${TEX.h}}{${TEX.me}\\times${sciTex(v, 1)}}\\,\\text{m}$` },
        { title: 'Answer', text: `$\\lambda = ${show(lambda * 1e-9, 3).tex}\\,\\text{m} = ${show(lambda, 3).tex}\\,\\text{nm}$` },
      ],
      explanation: 'Electron wavelengths of this size are like the spacing of atoms in a crystal, which is why electron beams can show wave effects.',
      exact: lambda,
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm'],
      errors: [
        { value: lambda * 1e-9, mistake: 'Gave the wavelength in metres', why: 'The answer is asked in nm: 1 m = 10⁹ nm.', misconceptionId: 'lambda-nm-slip' },
        { value: (ME * v) / H / 1e-9, mistake: 'Wrote λ = p/h', why: 'λ = h/p: a larger momentum means a shorter wavelength.', misconceptionId: 'debroglie-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [v] = readNumbers(q.prompt);
    return agrees(q, deBroglieWavelength({ mass: ME, speed: v! }) / 1e-9);
  },
};

/**
 * Everyday objects, each with masses (g) and speeds (m/s) it really has (house rules §16; rulings-2-phy12-11 R2-09):
 * no 400 g marble. No pair repeats the reprint's own examples (a 150 g ball at 30 m/s, a 60 g ball at 1 m/s).
 */
const OBJECTS = [
  { name: 'cricket ball', grams: [156, 160], speeds: [20, 25, 35] },
  { name: 'tennis ball', grams: [57, 58], speeds: [15, 30, 40] },
  { name: 'marble', grams: [5, 10, 20], speeds: [2, 3, 4] },
  { name: 'pebble', grams: [20, 50, 100], speeds: [5, 8, 12] },
  { name: 'toy car', grams: [100, 250, 400], speeds: [1.5, 2, 3] },
] as const;

export const debroglieObject: Template<NumericQuestion> = {
  id: `${CHAPTER}.debroglie-object`,
  chapterId: CHAPTER,
  conceptId: 'matter-waves',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const object = rng.pick(OBJECTS);
    const grams: number = rng.pick(object.grams);
    const v: number = rng.pick(object.speeds);
    const m = grams / 1000;
    const lambda = H / (m * v);
    return numeric({
      prompt: `A ${object.name} of mass ${grams} g moves at ${v} m/s. What is its de Broglie wavelength, in m? ${given('h')}`,
      hints: ['λ = h/(mv), with m in kilograms.'],
      working: [
        { title: 'Mass', text: `$m = ${grams}\\,\\text{g} = ${n3(m)}\\,\\text{kg}$` },
        { title: 'Formula', text: `$\\lambda = \\dfrac{h}{mv} = \\dfrac{${TEX.h}}{${n3(m)}\\times${v}}$` },
        { title: 'Answer', text: `$\\lambda = ${show(lambda, 3).tex}\\,\\text{m}$` },
      ],
      explanation: 'The wavelength is far smaller than anything that could show it up, so an everyday object shows no wave behaviour.',
      exact: lambda,
      sig: 3,
      unit: 'm',
      errors: [
        { value: H / (grams * v), mistake: 'Left the mass in grams', why: 'h is in J s = kg m²/s, so the mass must be in kilograms.', misconceptionId: 'grams-not-converted' },
        { value: (m * v) / H, mistake: 'Wrote λ = mv/h', why: 'λ = h/p.', misconceptionId: 'debroglie-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [grams, v] = readNumbers(q.prompt);
    return agrees(q, deBroglieWavelength({ mass: grams! / 1000, speed: v! }));
  },
};

export const debroglieSpeed: Template<NumericQuestion> = {
  id: `${CHAPTER}.debroglie-speed`,
  chapterId: CHAPTER,
  conceptId: 'matter-waves',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const nm = rng.pick([0.12, 0.15, 0.2, 0.25, 0.4, 0.5, 0.8, 1.0] as const);
    const v = H / (ME * nm * 1e-9);
    return numeric({
      prompt: `An electron has a de Broglie wavelength of ${nm} nm. What is its speed, in m/s? ${given('h', 'me')}`,
      hints: ['λ = h/(mv), so v = h/(mλ).', 'Put λ in metres.'],
      working: [
        { title: 'Rearrange', text: '$v = \\dfrac{h}{m_e\\lambda}$' },
        { title: 'Substitute', text: `$v = \\dfrac{${TEX.h}}{${TEX.me}\\times${nm}\\times10^{-9}}$` },
        { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{m s}^{-1}$` },
      ],
      explanation: 'A shorter wavelength means a faster electron: λ is inversely proportional to the speed.',
      exact: v,
      sig: 3,
      unit: 'm/s',
      errors: [
        { value: H / (ME * nm), mistake: 'Left λ in nanometres', why: '1 nm = 10⁻⁹ m.', misconceptionId: 'lambda-nm-slip' },
        { value: (ME * nm * 1e-9) / H, mistake: 'Turned the relation upside down', why: 'v = h/(mλ).', misconceptionId: 'debroglie-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [nm] = readNumbers(q.prompt);
    return q.exact !== undefined && near(deBroglieWavelength({ mass: ME, speed: q.exact }), nm! * 1e-9, 1e-9) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);
  },
};

const VOLTS = [25, 49, 64, 100, 144, 225, 400, 900, 2500] as const;

export const debroglieVoltage: Template<NumericQuestion> = {
  id: `${CHAPTER}.debroglie-voltage`,
  chapterId: CHAPTER,
  conceptId: 'debroglie-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const V = rng.pick(VOLTS);
    const K = E * V;
    const p = Math.sqrt(2 * ME * K);
    const lambda = H / p / 1e-9;
    return numeric({
      prompt: `An electron starts from rest and is accelerated through a potential difference of ${V} V. What is its de Broglie wavelength, in nm? ${given('h', 'me', 'e')}`,
      hints: ['The electron gains kinetic energy K = eV.', 'K = p²/2m, so p = √(2mₑeV); then λ = h/p.'],
      working: [
        { title: 'Energy gained', text: `$K = eV = ${TEX.e}\\times${V} = ${show(K, 4).tex}\\,\\text{J}$` },
        { title: 'Momentum', text: `$p = \\sqrt{2m_eK} = \\sqrt{2\\times${TEX.me}\\times${show(K, 4).tex}} = ${show(p, 4).tex}\\,\\text{kg m s}^{-1}$` },
        { title: 'Wavelength', text: `$\\lambda = \\dfrac{h}{p} = \\dfrac{${TEX.h}}{${show(p, 4).tex}}\\,\\text{m}$` },
        { title: 'Answer', text: `$\\lambda = ${show(lambda, 3).tex}\\,\\text{nm}$` },
      ],
      explanation: 'A larger accelerating potential gives a faster electron and so a shorter wavelength, falling as 1/√V.',
      exact: lambda,
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm'],
      errors: [
        { value: H / (2 * ME * K) / 1e-9, mistake: 'Left out the square root', why: 'p = √(2mK).', misconceptionId: 'no-square-root' },
        { value: H / Math.sqrt(ME * K) / 1e-9, mistake: 'Used p = √(mK)', why: 'K = p²/2m gives p = √(2mK).', misconceptionId: 'no-factor-two' },
        { value: H / Math.sqrt(2 * ME * V) / 1e-9, mistake: 'Used V volts as V joules', why: 'The energy gained is eV joules.', misconceptionId: 'ev-as-joule-debroglie' },
      ],
    });
  },
  verify: (q) => {
    const [V] = readNumbers(q.prompt);
    return agrees(q, accelerateThrough({ voltage: V! }).wavelength / 1e-9, 1e-6);
  },
};

const KE_EV = [10, 25, 40, 60, 100, 150, 250, 500] as const;

export const debroglieKinetic: Template<NumericQuestion> = {
  id: `${CHAPTER}.debroglie-kinetic`,
  chapterId: CHAPTER,
  conceptId: 'debroglie-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const eV = rng.pick(KE_EV);
    const K = eV * E;
    const p = Math.sqrt(2 * ME * K);
    const lambda = H / p / 1e-9;
    return numeric({
      prompt: `An electron has a kinetic energy of ${eV} eV. What is its de Broglie wavelength, in nm? ${given('h', 'me', 'eV')}`,
      hints: ['Turn the kinetic energy into joules.', 'p = √(2mK), λ = h/p.'],
      working: [
        { title: 'Energy in J', text: `$K = ${eV}\\times${TEX.e} = ${show(K, 4).tex}\\,\\text{J}$` },
        { title: 'Momentum', text: `$p = \\sqrt{2m_eK} = ${show(p, 4).tex}\\,\\text{kg m s}^{-1}$` },
        { title: 'Answer', text: `$\\lambda = \\dfrac{h}{p} = ${show(lambda, 3).tex}\\,\\text{nm}$` },
      ],
      explanation: 'For a given kinetic energy, λ = h/√(2mK): a lighter particle has the longer wavelength.',
      exact: lambda,
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm'],
      errors: [
        { value: H / Math.sqrt(2 * ME * eV) / 1e-9, mistake: 'Used the energy in eV as joules', why: 'Multiply by 1.6 × 10⁻¹⁹ first.', misconceptionId: 'ev-as-joule-debroglie' },
        { value: H / Math.sqrt(ME * K) / 1e-9, mistake: 'Used p = √(mK)', why: 'K = p²/2m gives p = √(2mK).', misconceptionId: 'no-factor-two' },
        { value: lambda * 1e-9, mistake: 'Gave λ in metres', why: 'The answer is asked in nm: 1 m = 10⁹ nm.', misconceptionId: 'lambda-unit-slip' },
      ],
    });
  },
  verify: (q) => {
    const [eV] = readNumbers(q.prompt);
    return agrees(q, deBroglieWavelength({ mass: ME, kineticEnergy: toJoules(eV!) }) / 1e-9, 1e-8);
  },
};

/** Charged particles as multiples of the proton's mass and charge, as the prompts state them. */
const PARTICLES = {
  proton: { m: 1, q: 1, words: 'a proton' },
  deuteron: { m: 2, q: 1, words: 'a deuteron (twice the mass of a proton, the same charge)' },
  alpha: { m: 4, q: 2, words: 'an alpha particle (four times the mass of a proton, twice its charge)' },
} as const;
type Particle = keyof typeof PARTICLES;
const PAIRS: [Particle, Particle][] = [
  ['proton', 'alpha'],
  ['alpha', 'proton'],
  ['proton', 'deuteron'],
  ['deuteron', 'alpha'],
  ['alpha', 'deuteron'],
];
const NAME: Record<Particle, string> = { proton: 'proton', deuteron: 'deuteron', alpha: 'alpha particle' };

export const debroglieRatio: Template<NumericQuestion> = {
  id: `${CHAPTER}.debroglie-ratio`,
  chapterId: CHAPTER,
  conceptId: 'debroglie-energy',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const [a, b] = rng.pick(PAIRS);
    const how = rng.pick(['voltage', 'energy'] as const);
    const A = PARTICLES[a];
    const B = PARTICLES[b];
    const sameV = how === 'voltage';
    const inside = sameV ? (B.m * B.q) / (A.m * A.q) : B.m / A.m;
    const ratio = Math.sqrt(inside);
    const words = (p: Particle) => PARTICLES[p].words;
    return numeric({
      prompt: `${cap(words(a))} and ${words(b)} ${sameV ? 'are each accelerated from rest through the same potential difference' : 'have the same kinetic energy'}. What is the ratio of the de Broglie wavelength of the ${NAME[a]} to that of the ${NAME[b]}?`,
      conventions: ['Give the ratio to 3 significant figures.'],
      hints: sameV ? ['Each gains K = qV.', 'λ = h/√(2mK) = h/√(2mqV), so λ ∝ 1/√(mq).'] : ['λ = h/√(2mK).', 'At the same K, λ ∝ 1/√m.'],
      working: [
        { title: 'Wavelength', text: sameV ? '$\\lambda = \\dfrac{h}{\\sqrt{2mqV}}$' : '$\\lambda = \\dfrac{h}{\\sqrt{2mK}}$' },
        { title: 'Ratio', text: sameV ? `$\\dfrac{\\lambda_1}{\\lambda_2} = \\sqrt{\\dfrac{m_2q_2}{m_1q_1}} = \\sqrt{${n3(inside)}}$` : `$\\dfrac{\\lambda_1}{\\lambda_2} = \\sqrt{\\dfrac{m_2}{m_1}} = \\sqrt{${n3(inside)}}$` },
        { title: 'Answer', text: `$\\dfrac{\\lambda_1}{\\lambda_2} = ${show(ratio, 3).tex}$` },
      ],
      explanation: sameV ? 'Through the same potential difference a particle with more charge gains more energy, so both mass and charge shorten the wavelength.' : 'At the same kinetic energy the heavier particle has the larger momentum and the shorter wavelength.',
      exact: ratio,
      sig: 3,
      unit: '1',
      errors: [
        { value: inside, mistake: 'Left out the square root', why: sameV ? 'Through the same V, λ ∝ 1/√(mq): take the root of the ratio.' : 'At the same K, λ ∝ 1/√m: take the root of the mass ratio.', misconceptionId: 'ratio-not-rooted' },
        { value: 1 / ratio, mistake: 'Turned the ratio upside down', why: 'The lighter particle has the longer wavelength.', misconceptionId: 'ratio-inverted' },
        ...(sameV ? [{ value: Math.sqrt(B.m / A.m), mistake: 'Left out the charges', why: 'Through the same V, a particle of charge q gains qV of energy.', misconceptionId: 'charge-ignored' }] : []),
      ],
    });
  },
  verify: (q) => {
    const match = /wavelength of the (proton|deuteron|alpha particle) to that of the (proton|deuteron|alpha particle)/.exec(q.prompt);
    if (!match || q.exact === undefined) return false;
    const key = (s: string): Particle => (s === 'alpha particle' ? 'alpha' : (s as Particle));
    const mp = fact('mp').value;
    const lambda = (p: Particle) => {
      const { m, q: charge } = PARTICLES[p];
      return /same potential difference/.test(q.prompt) ? accelerateThrough({ voltage: 100, mass: m * mp, charge: charge * E }).wavelength : deBroglieWavelength({ mass: m * mp, kineticEnergy: 1e-16 });
    };
    return agrees(q, lambda(key(match[1]!)) / lambda(key(match[2]!)), 1e-6);
  },
};

/** What a change of speed, mass or momentum does to the de Broglie wavelength, re-found with deBroglieWavelength. */
export const debroglieChange: Template<McqQuestion> = {
  id: `${CHAPTER}.debroglie-change`,
  chapterId: CHAPTER,
  conceptId: 'matter-waves',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const k = rng.pick([2, 3, 4] as const);
    const what = rng.pick(['speed', 'mass', 'momentum'] as const);
    const prompt =
      what === 'speed'
        ? `The speed of an electron is made ${k} times as great. What happens to its de Broglie wavelength?`
        : what === 'mass'
          ? `A particle is replaced by one ${k} times as heavy moving at the same speed. What happens to the de Broglie wavelength?`
          : `The momentum of a neutron is made ${k} times as great. What happens to its de Broglie wavelength?`;
    const key = what === 'speed' ? 'faster-longer' : what === 'mass' ? 'heavier-longer' : 'debroglie-inverted';
    return mcq(rng, {
      prompt,
      hints: ['λ = h/p = h/(mv).'],
      working: [{ title: 'Ratio', text: `$\\lambda = \\dfrac{h}{mv}$: ${k} times the ${what} gives 1/${k} of the wavelength.` }],
      explanation: 'The de Broglie wavelength is inversely proportional to the momentum.',
      correct: change(1 / k),
      errors: [
        { value: change(k), mistake: `Took λ to grow with the ${what}`, why: 'λ = h/p: more momentum means a shorter wavelength.', misconceptionId: key, key: true },
        { value: change(1), mistake: 'Thought the wavelength is fixed for a particle', why: 'λ depends on the momentum, which has changed.', misconceptionId: 'debroglie-inverted' },
        { value: change(1 / (k * k)), mistake: 'Squared the change', why: 'λ is inversely proportional to p, not to p².', misconceptionId: 'debroglie-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [k] = readNumbers(q.prompt);
    const answer = q.options.find((o) => o.id === q.answer)!.text;
    const before = /momentum/.test(q.prompt) ? deBroglieWavelength({ momentum: 1e-24 }) : deBroglieWavelength({ mass: ME, speed: 1e6 });
    const after = /momentum/.test(q.prompt)
      ? deBroglieWavelength({ momentum: k! * 1e-24 })
      : /heavy/.test(q.prompt)
        ? deBroglieWavelength({ mass: k! * ME, speed: 1e6 })
        : deBroglieWavelength({ mass: ME, speed: k! * 1e6 });
    return answer === change(after / before);
  },
};

export const photonElectronEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.photon-electron-energy`,
  chapterId: CHAPTER,
  conceptId: 'debroglie-energy',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const nm = rng.pick([0.1, 0.2, 0.5, 1.0, 2.0] as const);
    const lambda = nm * 1e-9;
    const Ephoton = (H * C) / lambda;
    const p = H / lambda;
    const Ke = (p * p) / (2 * ME);
    const ratio = Ephoton / Ke;
    return numeric({
      prompt: `A photon and an electron each have a wavelength of ${nm} nm. What is the ratio of the photon’s energy to the electron’s kinetic energy? ${given('h', 'c', 'me')}`,
      conventions: ['Give the ratio to 3 significant figures.'],
      hints: ['Photon: E = hc/λ.', 'Electron: p = h/λ and K = p²/2mₑ.'],
      working: [
        { title: 'Photon', text: `$E = \\dfrac{hc}{\\lambda} = ${show(Ephoton, 4).tex}\\,\\text{J}$` },
        { title: 'Electron', text: `$p = \\dfrac{h}{\\lambda},\\ K = \\dfrac{p^2}{2m_e} = ${show(Ke, 4).tex}\\,\\text{J}$` },
        { title: 'Answer', text: `$\\dfrac{E}{K} = \\dfrac{2m_ec\\lambda}{h} = ${show(ratio, 3).tex}$` },
      ],
      explanation: 'At the same wavelength the two have the same momentum, but the photon’s energy pc is far more than the electron’s p²/2m.',
      exact: ratio,
      sig: 3,
      unit: '1',
      errors: [
        { value: 1, mistake: 'Took the energies as equal', why: 'The same wavelength means the same momentum, not the same energy.', misconceptionId: 'photon-electron-same-energy' },
        { value: 1 / ratio, mistake: 'Turned the ratio upside down', why: 'The photon’s energy is the larger.', misconceptionId: 'ratio-inverted' },
        { value: ratio / 2, mistake: 'Used K = p²/m', why: 'K = p²/2m.', misconceptionId: 'no-factor-two' },
      ],
    });
  },
  verify: (q) => {
    const [nm] = readNumbers(q.prompt);
    if (q.exact === undefined) return false;
    const lambda = nm! * 1e-9;
    // The electron's kinetic energy that the answer implies must give back the same wavelength.
    const K = photonEnergy({ wavelength: lambda }) / q.exact;
    return near(deBroglieWavelength({ mass: ME, kineticEnergy: K }), lambda, 1e-9) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);
  },
};

const n3 = (x: number) => String(Number(x.toFixed(3)));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const matterTemplates: Template[] = [debroglieElectron, debroglieObject, debroglieSpeed, debroglieVoltage, debroglieKinetic, debroglieRatio, debroglieChange, photonElectronEnergy] as Template[];
