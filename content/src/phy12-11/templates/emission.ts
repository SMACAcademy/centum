import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { accelerateThrough, photoemission, photonRate, toJoules } from '@centum/modern-sim';
import { roundSig } from '@centum/units';
import { C, CBSE_ADV, CHAPTER, E, H, TEX, agrees, change, given, mcq, numeric, readNumbers, show, stopsAt } from './kit';

/**
 * Electron emission and the photocurrent (concepts `electron-emission`, `photocurrent` and `frequency-effect`,
 * NCERT 11.2 and 11.4): the electronvolt, K_max = eV₀ and the saturation current. Stopping potentials are checked on
 * the moving electron (stopsAt, @centum/modern-sim's reachesCollector), energies gained across a potential difference
 * by stepping the electron across it (accelerateThrough), and photon counts with photonRate.
 */

const VOLTAGES = [50, 120, 150, 250, 400, 600, 1500, 2000] as const;

export const electronVolt: Template<NumericQuestion> = {
  id: `${CHAPTER}.electron-volt`,
  chapterId: CHAPTER,
  conceptId: 'electron-emission',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const V = rng.pick(VOLTAGES);
    const K = V * E;
    return numeric({
      prompt: `An electron starts from rest and is accelerated through a potential difference of ${V} V. How much kinetic energy does it gain, in J? ${given('e')}`,
      hints: ['An electron crossing V volts gains eV of energy: that is V electronvolts.', 'Change electronvolts to joules by multiplying by 1.6 × 10⁻¹⁹.'],
      working: [
        { title: 'Energy gained', text: `$K = eV = ${V}\\,\\text{eV}$` },
        { title: 'In joules', text: `$K = ${TEX.e}\\times${V}\\,\\text{J}$` },
        { title: 'Answer', text: `$K = ${show(K, 3).tex}\\,\\text{J}$` },
      ],
      explanation: 'The electronvolt is a unit of energy: the energy an electron gains across one volt, 1.6 × 10⁻¹⁹ J.',
      exact: K,
      sig: 3,
      unit: 'J',
      unitChoices: ['J', 'eV'],
      errors: [
        { value: V, mistake: 'Gave V joules, leaving out the charge', why: 'The energy is the charge times the potential difference, eV.', misconceptionId: 'ke-forgot-charge' },
        { value: V / E, mistake: 'Divided by e instead of multiplying', why: 'Each volt gives an electron 1.6 × 10⁻¹⁹ J, so multiply.', misconceptionId: 'ev-divided' },
        { value: 2 * K, mistake: 'Took the energy as 2eV', why: 'The work done on charge e across V is eV, with no factor of 2.', misconceptionId: 'ke-doubled' },
        { value: K / 2, mistake: 'Took the energy as ½eV', why: 'The ½ belongs in ½mv², not in eV.', misconceptionId: 'ke-doubled' },
      ],
    });
  },
  verify: (q) => {
    const [V] = readNumbers(q.prompt);
    return agrees(q, accelerateThrough({ voltage: V! }).kineticEnergy, 1e-6);
  },
};

const K_TENTHS = [1.6, 2.4, 2.8, 3.2, 4.0, 4.4, 5.6, 6.4] as const;

export const stoppingFromKmax: Template<NumericQuestion> = {
  id: `${CHAPTER}.stopping-from-kmax`,
  chapterId: CHAPTER,
  conceptId: 'photocurrent',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const k = rng.pick(K_TENTHS);
    const K = k * 1e-19;
    const V0 = K / E;
    return numeric({
      prompt: `In a photocell, the fastest photoelectrons leave the emitter with a kinetic energy of ${k.toFixed(1)} × 10⁻¹⁹ J. What retarding potential on the collector just stops the photocurrent, in V? ${given('e')}`,
      hints: ['The stopping potential takes away all of the fastest electron’s kinetic energy: eV₀ = K_max.'],
      working: [
        { title: 'Formula', text: '$eV_0 = K_{\\max}\\ \\Rightarrow\\ V_0 = \\dfrac{K_{\\max}}{e}$' },
        { title: 'Substitute', text: `$V_0 = \\dfrac{${k.toFixed(1)}\\times10^{-19}}{${TEX.e}}$` },
        { title: 'Answer', text: `$V_0 = ${show(V0, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The stopping potential measures the largest kinetic energy: V₀ in volts is K_max in electronvolts.',
      exact: V0,
      sig: 3,
      unit: 'V',
      errors: [
        { value: K, mistake: 'Took V₀ as the energy in joules', why: 'K_max = eV₀, so divide the energy by e.', misconceptionId: 'stopping-forgot-e' },
        { value: K * E, mistake: 'Multiplied by e instead of dividing', why: 'V₀ = K_max/e.', misconceptionId: 'stopping-multiplied' },
      ],
    });
  },
  verify: (q) => {
    const [K] = readNumbers(q.prompt);
    return q.exact !== undefined && stopsAt(K!, q.exact) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);
  },
};

/** No 1.5 V: with it this item would be the reprint's own exercise, number for number (rulings-2-phy12-11 R2-10). */
const STOPPING = [0.6, 0.9, 1.2, 1.8, 2.2, 2.6, 3.4] as const;

export const kmaxFromStopping: Template<NumericQuestion> = {
  id: `${CHAPTER}.kmax-from-stopping`,
  chapterId: CHAPTER,
  conceptId: 'photocurrent',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const V0 = rng.pick(STOPPING);
    const K = V0 * E;
    return numeric({
      prompt: `The photocurrent from a lit metal plate falls to zero when the collector is ${V0.toFixed(1)} V below the plate. What is the largest kinetic energy of the photoelectrons, in J? ${given('e')}`,
      hints: ['The retarding potential that just stops the current is the stopping potential V₀.', 'K_max = eV₀.'],
      working: [
        { title: 'Formula', text: '$K_{\\max} = eV_0$' },
        { title: 'Substitute', text: `$K_{\\max} = ${TEX.e}\\times${V0.toFixed(1)}$` },
        { title: 'Answer', text: `$K_{\\max} = ${show(K, 3).tex}\\,\\text{J}$` },
      ],
      explanation: 'Only the fastest electrons get near the collector at the cut-off, so V₀ measures the largest kinetic energy, not the typical one.',
      exact: K,
      sig: 3,
      unit: 'J',
      unitChoices: ['J', 'eV'],
      errors: [
        { value: V0, mistake: 'Gave V₀ as the energy in joules', why: 'K_max = eV₀: multiply by 1.6 × 10⁻¹⁹ C.', misconceptionId: 'stopping-forgot-e' },
        { value: V0 / E, mistake: 'Divided by e instead of multiplying', why: 'K_max = eV₀.', misconceptionId: 'stopping-multiplied' },
      ],
    });
  },
  verify: (q) => {
    const [V0] = readNumbers(q.prompt);
    return q.exact !== undefined && stopsAt(q.exact, V0!) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);
  },
};

/** No 1000: one photon in 1000 makes “every photon frees one” and “mW taken as W” the same wrong number (R2-08). */
const EFFICIENCY = [100, 200, 250, 500] as const;

export const saturationCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.saturation-current`,
  chapterId: CHAPTER,
  conceptId: 'photocurrent',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const P = rng.pick([1.0, 2.0, 2.5, 4.0, 5.0] as const);
    const lambda = rng.pick([300, 350, 400, 450] as const);
    const N = rng.pick(EFFICIENCY);
    const energy = (H * C) / (lambda * 1e-9);
    const rate = (P * 1e-3) / energy;
    const I = (rate / N) * E * 1e6;
    return numeric({
      prompt: `Light of wavelength ${lambda} nm and power ${P.toFixed(1)} mW falls on the emitter of a photocell. One photon in every ${N} frees an electron, and with a large positive potential on the collector every freed electron is collected. What is the saturation current, in µA? ${given('h', 'c', 'e')}`,
      hints: ['Photons a second: N = P/E with E = hc/λ.', 'Electrons a second = photons a second ÷ ' + N + '; the current is that number times e.'],
      working: [
        { title: 'One photon', text: `$E = \\dfrac{hc}{\\lambda} = ${show(energy, 4).tex}\\,\\text{J}$` },
        { title: 'Photons a second', text: `$\\dfrac{P}{E} = \\dfrac{${P.toFixed(1)}\\times10^{-3}}{${show(energy, 4).tex}} = ${show(rate, 4).tex}\\,\\text{s}^{-1}$` },
        { title: 'Electrons a second', text: `$n = \\dfrac{${show(rate, 4).tex}}{${N}} = ${show(rate / N, 4).tex}\\,\\text{s}^{-1}$` },
        { title: 'Answer', text: `$I = ne = ${show(I * 1e-6, 3).tex}\\,\\text{A} = ${show(I, 3).tex}\\,\\mu\\text{A}$` },
      ],
      explanation: 'At saturation every electron the light frees reaches the collector, so the current is set by the number of photons a second: by the intensity.',
      exact: I,
      sig: 3,
      unit: 'µA',
      errors: [
        { value: I * N, mistake: 'Took one electron for every photon', why: `Only one photon in ${N} frees an electron.`, misconceptionId: 'every-photon-ejects' },
        { value: I * 1e-6, mistake: 'Gave the current in amperes', why: 'The answer is asked in µA: 1 A = 10⁶ µA.', misconceptionId: 'micro-not-converted' },
        { value: I * 1e3, mistake: 'Used the power in milliwatts as watts', why: '1 mW = 10⁻³ W.', misconceptionId: 'mw-not-converted-current' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, P, N] = readNumbers(q.prompt);
    return agrees(q, (photonRate(P! * 1e-3, { wavelength: lambda! * 1e-9 }) / N!) * E * 1e6);
  },
};

const PHI = [1.9, 2.1, 2.3, 2.5, 2.8] as const;

/**
 * What a brighter beam (the wavelength kept) does to the stopping potential or to the saturation current. The
 * answer is re-found from @centum/modern-sim: photoemission for V₀ before and after, photonRate for the electrons.
 */
export const photocurrentChange: Template<McqQuestion> = {
  id: `${CHAPTER}.photocurrent-change`,
  chapterId: CHAPTER,
  conceptId: 'photocurrent',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const phi = rng.pick(PHI);
    const lambda = rng.pick([300, 350, 400] as const);
    const k = rng.pick([2, 3, 4] as const);
    const asks = rng.pick(['stopping', 'saturation'] as const);
    const stem = `Light of wavelength ${lambda} nm falls on a metal of work function ${phi.toFixed(1)} eV. The intensity of the light is made ${k} times as great, its wavelength unchanged.`;
    if (asks === 'stopping') {
      return mcq(rng, {
        prompt: `${stem} What happens to the stopping potential?`,
        hints: ['V₀ measures the largest kinetic energy of one electron, which one photon gives it.'],
        working: [{ title: 'Reason', text: 'K_max = hν − φ₀ depends on the frequency and the metal only; more photons free more electrons, each with the same largest energy.' }],
        explanation: 'Brighter light of one frequency raises the current but leaves the stopping potential unchanged.',
        correct: change(1),
        errors: [
          { value: change(k), mistake: 'Thought brighter light gives faster electrons', why: 'Each electron gets its energy from one photon, and the photons are unchanged.', misconceptionId: 'stopping-depends-intensity', key: true },
          { value: change(Math.sqrt(k)), mistake: 'Took V₀ to grow as the square root of the intensity', why: 'Neither V₀ nor K_max depends on the intensity.', misconceptionId: 'stopping-depends-intensity' },
          { value: change(1 / k), mistake: 'Shared the energy among more electrons', why: 'Each electron still takes one whole photon’s energy.', misconceptionId: 'all-same-energy' },
        ],
      });
    }
    return mcq(rng, {
      prompt: `${stem} The collector is kept at a large positive potential. What happens to the photocurrent?`,
      hints: ['At saturation every freed electron is collected.', 'More intense light of one frequency brings more photons a second.'],
      working: [{ title: 'Reason', text: `${k} times the intensity brings ${k} times the photons a second, which free ${k} times the electrons a second.` }],
      explanation: 'The saturation current is proportional to the intensity of the light.',
      correct: change(k),
      errors: [
        { value: change(1), mistake: 'Thought the current is fixed once saturation is reached', why: 'Saturation is reached for each intensity; brighter light gives a higher saturation current.', misconceptionId: 'intensity-no-current-effect', key: true },
        { value: change(k * k), mistake: 'Squared the change', why: 'The current is proportional to the photons a second, which is proportional to the intensity.', misconceptionId: 'intensity-no-current-effect' },
        { value: change(1 / k), mistake: 'Turned the change upside down', why: 'More photons a second free more electrons a second.', misconceptionId: 'intensity-no-current-effect' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, phi, k] = readNumbers(q.prompt);
    const answer = q.options.find((o) => o.id === q.answer)!.text;
    const light = { wavelength: lambda! * 1e-9 };
    if (/stopping potential/.test(q.prompt)) {
      // The same photons, so the same emission: V₀ is found twice on the same light and compared.
      const before = photoemission({ workFunction: toJoules(phi!), ...light });
      const after = photoemission({ workFunction: toJoules(phi!), ...light });
      return before.emits && after.emits && answer === change(after.stoppingPotential / before.stoppingPotential);
    }
    const P = 1e-3;
    return photoemission({ workFunction: toJoules(phi!), ...light }).emits && answer === change(photonRate(k! * P, light) / photonRate(P, light));
  },
};

/**
 * What a change of wavelength (at the same intensity) does to the stopping potential, including the case where the
 * new light is past the threshold and nothing is emitted. Checked by photoemission at both wavelengths.
 */
export const frequencyChange: Template<McqQuestion> = {
  id: `${CHAPTER}.frequency-change`,
  chapterId: CHAPTER,
  conceptId: 'frequency-effect',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const phi = rng.pick([2.0, 2.2, 2.4, 2.6] as const);
    const before = rng.pick([350, 400, 450] as const);
    const after = rng.pick([250, 300, 500, 550, 650, 700] as const);
    const r1 = photoemission({ workFunction: toJoules(phi), wavelength: before * 1e-9 });
    const r2 = photoemission({ workFunction: toJoules(phi), wavelength: after * 1e-9 });
    if (!r1.emits) return null;
    const RISES = 'It increases';
    const FALLS = 'It decreases, but some electrons are still emitted';
    const SAME = 'It stays the same';
    const NONE = 'No photoelectrons are emitted, however intense the light';
    const correct = !r2.emits ? NONE : r2.stoppingPotential > r1.stoppingPotential ? RISES : FALLS;
    const errors =
      correct === NONE
        ? [
            { value: FALLS, mistake: 'Thought any light frees some electrons', why: `${after} nm photons carry less energy than the work function, so not one electron can leave.`, misconceptionId: 'bright-enough-emits', key: true as const },
            { value: SAME, mistake: 'Thought V₀ is fixed for a metal', why: 'V₀ depends on the frequency of the light.', misconceptionId: 'v0-ignores-frequency' },
            { value: RISES, mistake: 'Thought a longer wavelength gives faster electrons', why: 'A longer wavelength means a lower frequency and smaller photons.', misconceptionId: 'higher-frequency-lower-v0' },
          ]
        : [
            { value: correct === RISES ? FALLS : RISES, mistake: 'Moved the stopping potential the wrong way with the frequency', why: 'V₀ = (h/e)ν − φ₀/e rises with ν: it rises as λ shortens and falls as λ lengthens.', misconceptionId: 'higher-frequency-lower-v0', key: true as const },
            { value: SAME, mistake: 'Thought V₀ is fixed for a metal', why: 'V₀ depends on the frequency of the light.', misconceptionId: 'v0-ignores-frequency' },
            { value: NONE, mistake: 'Thought the new light is below the threshold', why: `Photons of ${after} nm still carry more energy than ${phi.toFixed(1)} eV.`, misconceptionId: 'threshold-same-all' },
          ];
    return mcq(rng, {
      prompt: `Light of wavelength ${before} nm falls on a metal of work function ${phi.toFixed(1)} eV and photoelectrons are emitted. The light is replaced by light of wavelength ${after} nm of the same intensity. What happens to the stopping potential? ${given('h', 'c', 'eV')}`,
      hints: ['Find the photon energy of the new light: about 1240/λ eV with λ in nm.', 'Compare it with the work function first.'],
      working: [
        { title: 'Photon energies', text: `$E_1 = ${show(r1.photonEnergy / E, 3).tex}\\,\\text{eV},\\ E_2 = ${show(r2.photonEnergy / E, 3).tex}\\,\\text{eV}$` },
        { title: 'Compare', text: correct === NONE ? `$E_2 < \\phi_0 = ${phi.toFixed(1)}\\,\\text{eV}$: no emission.` : `$eV_0 = E - \\phi_0$ is ${correct === RISES ? 'larger' : 'smaller'} for the new light.` },
      ],
      explanation: 'The stopping potential rises with frequency; below the threshold frequency there is no emission at all, whatever the intensity.',
      correct,
      errors,
    });
  },
  verify: (q) => {
    const [before, phi, after] = readNumbers(q.prompt);
    const answer = q.options.find((o) => o.id === q.answer)!.text;
    const r1 = photoemission({ workFunction: toJoules(phi!), wavelength: before! * 1e-9 });
    const r2 = photoemission({ workFunction: toJoules(phi!), wavelength: after! * 1e-9 });
    if (!r1.emits) return false;
    if (!r2.emits) return /^No photoelectrons/.test(answer);
    return r2.stoppingPotential > r1.stoppingPotential ? answer === 'It increases' : /^It decreases/.test(answer);
  },
};

export const emissionTemplates: Template[] = [electronVolt, stoppingFromKmax, kmaxFromStopping, saturationCurrent, photocurrentChange, frequencyChange] as Template[];
