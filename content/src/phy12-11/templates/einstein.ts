import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Rng, Template } from '@centum/generators';
import { photoemission, photonEnergy, photonWavelength, threshold, toElectronVolts, toJoules, workFunctionFromStopping } from '@centum/modern-sim';
import { roundSig } from '@centum/units';
import { C, CBSE_ADV, CHAPTER, E, ENTRANCE_ALL, H, ME, TEX, agrees, given, mcq, near, numeric, readNumbers, sci, sciTex, show } from './kit';

/**
 * Einstein's photoelectric equation (concept `einstein-equation`, NCERT 11.6): K_max = hν − φ₀, ν₀ = φ₀/h, λ₀ = hc/φ₀
 * and eV₀ = hν − φ₀. Every answer is re-found with @centum/modern-sim: threshold() by bisection on hν = φ₀,
 * photoemission() for K_max, V₀ (by bisection on the decelerating electron) and the speed, and
 * workFunctionFromStopping() by bisection on φ₀. Below the threshold the answer is “no emission”, never 0.
 */

/** Work functions in eV, written for the questions (the reprint gives no table, so no metal is named with a value). */
const PHI = [1.9, 2.1, 2.3, 2.5, 2.8, 3.2, 3.7, 4.2, 4.5, 5.0] as const;
const SURFACES = ['A metal surface', 'A clean metal plate', 'The emitter of a photocell', 'A metal foil'] as const;

export const thresholdFrequency: Template<NumericQuestion> = {
  id: `${CHAPTER}.threshold-frequency`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const phi = rng.pick(PHI);
    const J = phi * E;
    const nu0 = J / H;
    return numeric({
      prompt: `${rng.pick(SURFACES)} has a work function of ${phi.toFixed(1)} eV. What is its threshold frequency, in Hz? ${given('h', 'eV')}`,
      hints: ['At the threshold the photon has just enough energy to free an electron: hν₀ = φ₀.', 'Put φ₀ in joules first.'],
      working: [
        { title: 'Formula', text: '$\\nu_0 = \\dfrac{\\phi_0}{h}$' },
        { title: 'Substitute', text: `$\\nu_0 = \\dfrac{${phi.toFixed(1)}\\times${TEX.e}}{${TEX.h}}$` },
        { title: 'Answer', text: `$\\nu_0 = ${show(nu0, 3).tex}\\,\\text{Hz}$` },
      ],
      explanation: 'Light of any frequency below ν₀ frees no electrons from this metal, however intense it is.',
      exact: nu0,
      sig: 3,
      unit: 'Hz',
      errors: [
        { value: H / J, mistake: 'Wrote ν₀ = h/φ₀', why: 'hν₀ = φ₀ gives ν₀ = φ₀/h.', misconceptionId: 'threshold-inverted' },
        { value: phi / H, mistake: 'Left φ₀ in electronvolts', why: 'h is in J s, so φ₀ must be in joules.', misconceptionId: 'phi-ev-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [phi] = readNumbers(q.prompt);
    return agrees(q, threshold(toJoules(phi!)).frequency, 1e-8);
  },
};

export const thresholdWavelength: Template<NumericQuestion> = {
  id: `${CHAPTER}.threshold-wavelength`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const phi = rng.pick(PHI);
    const J = phi * E;
    const lambda0 = (H * C) / J / 1e-9;
    return numeric({
      prompt: `${rng.pick(SURFACES)} has a work function of ${phi.toFixed(1)} eV. What is the longest wavelength of light that can free electrons from it, in nm? ${given('h', 'c', 'eV')}`,
      hints: ['The longest wavelength is the threshold wavelength, where hc/λ₀ = φ₀.'],
      working: [
        { title: 'Formula', text: '$\\lambda_0 = \\dfrac{hc}{\\phi_0}$' },
        { title: 'Substitute', text: `$\\lambda_0 = \\dfrac{${TEX.h}\\times${TEX.c}}{${phi.toFixed(1)}\\times${TEX.e}}\\,\\text{m}$` },
        { title: 'Answer', text: `$\\lambda_0 = ${show(lambda0, 3).tex}\\,\\text{nm}$` },
      ],
      explanation: 'A larger work function means a shorter threshold wavelength: the photons must be more energetic.',
      exact: lambda0,
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm'],
      errors: [
        { value: (H * C) / phi / 1e-9, mistake: 'Left φ₀ in electronvolts', why: 'hc is in J m, so φ₀ must be in joules.', misconceptionId: 'phi-ev-not-converted' },
        { value: lambda0 * 1e-9, mistake: 'Gave λ₀ in metres', why: 'The answer is asked in nm: 1 m = 10⁹ nm.', misconceptionId: 'nm-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [phi] = readNumbers(q.prompt);
    return agrees(q, threshold(toJoules(phi!)).wavelength / 1e-9, 1e-8);
  },
};

/** A wavelength (nm) and a work function (eV) that emit, with K_max at least 0.3 eV. */
function emittingPair(rng: Rng): { lambda: number; phi: number } | null {
  const lambda = rng.pick([200, 220, 250, 280, 300, 320, 350, 380, 400, 420] as const);
  const phi = rng.pick(below((H * C) / (lambda * 1e-9) / E));
  return phi === undefined ? null : { lambda, phi };
}

/** The work functions at least 0.3 eV below a photon energy (eV), so the light emits with room to spare. */
const below = (photon: number) => PHI.filter((phi) => photon - phi >= 0.3);

export const kmaxFromLight: Template<NumericQuestion> = {
  id: `${CHAPTER}.kmax-from-light`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const pair = emittingPair(rng);
    if (!pair) return null;
    const { lambda, phi } = pair;
    const photon = (H * C) / (lambda * 1e-9) / E;
    const K = photon - phi;
    return numeric({
      prompt: `Light of wavelength ${lambda} nm falls on a metal of work function ${phi.toFixed(1)} eV. What is the largest kinetic energy of the photoelectrons, in eV? ${given('h', 'c', 'eV')}`,
      hints: ['Find the photon energy hc/λ in eV.', 'K_max = hν − φ₀.'],
      working: [
        { title: 'Photon energy', text: `$E = \\dfrac{hc}{\\lambda} = \\dfrac{${TEX.h}\\times${TEX.c}}{${lambda}\\times10^{-9}\\times${TEX.e}}\\,\\text{eV} = ${show(photon, 4).tex}\\,\\text{eV}$` },
        { title: 'Einstein’s equation', text: '$K_{\\max} = h\\nu - \\phi_0$' },
        { title: 'Answer', text: `$K_{\\max} = ${show(photon, 4).tex} - ${phi.toFixed(1)} = ${show(K, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'The photon’s energy pays the work function first; what is left is the most kinetic energy an electron can carry away.',
      exact: K,
      sig: 3,
      unit: 'eV',
      unitChoices: ['eV', 'J'],
      errors: [
        { value: photon + phi, mistake: 'Added the work function', why: 'The work function is spent to free the electron: subtract it.', misconceptionId: 'kmax-adds-phi' },
        { value: photon, mistake: 'Gave the whole photon energy', why: 'Part of the photon’s energy, φ₀, is used to free the electron.', misconceptionId: 'kmax-is-photon-energy' },
        { value: K * E, mistake: 'Gave the answer in joules', why: 'The question asks for eV.', misconceptionId: 'phi-ev-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, phi] = readNumbers(q.prompt);
    const r = photoemission({ workFunction: toJoules(phi!), wavelength: lambda! * 1e-9 });
    return r.emits && agrees(q, toElectronVolts(r.maxKineticEnergy), 1e-8);
  },
};

const FREQ_14 = [7.5, 8.0, 9.0, 10, 11, 12, 13, 15] as const;

export const stoppingPotentialTemplate: Template<NumericQuestion> = {
  id: `${CHAPTER}.stopping-potential`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const k = rng.pick(FREQ_14);
    const nu = k * 1e14;
    const photon = (H * nu) / E;
    const phi = rng.pick(below(photon));
    const V0 = photon - phi;
    return numeric({
      prompt: `Light of frequency ${sci(nu, 1)} Hz falls on a metal of work function ${phi.toFixed(1)} eV. What is the stopping potential, in V? ${given('h', 'eV', 'e')}`,
      hints: ['eV₀ = hν − φ₀.', 'With hν and φ₀ both in eV, V₀ in volts is the difference.'],
      working: [
        { title: 'Photon energy', text: `$h\\nu = \\dfrac{${TEX.h}\\times${sciTex(nu, 1)}}{${TEX.e}}\\,\\text{eV} = ${show(photon, 4).tex}\\,\\text{eV}$` },
        { title: 'Einstein’s equation', text: '$eV_0 = h\\nu - \\phi_0$' },
        { title: 'Answer', text: `$V_0 = ${show(photon, 4).tex} - ${phi.toFixed(1)} = ${show(V0, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The stopping potential rises in a straight line with the frequency, with slope h/e.',
      exact: V0,
      sig: 3,
      unit: 'V',
      errors: [
        { value: photon, mistake: 'Gave the photon energy in eV as V₀', why: 'The work function is spent first: eV₀ = hν − φ₀.', misconceptionId: 'kmax-is-photon-energy' },
        { value: photon + phi, mistake: 'Added the work function', why: 'Subtract φ₀: eV₀ = hν − φ₀.', misconceptionId: 'kmax-adds-phi' },
      ],
    });
  },
  verify: (q) => {
    const [nu, phi] = readNumbers(q.prompt);
    const r = photoemission({ workFunction: toJoules(phi!), frequency: nu! });
    return r.emits && agrees(q, r.stoppingPotential, 1e-8);
  },
};

const NONE = 'No photoelectrons are emitted';
const ev = (x: number) => `${show(x, 3).display} eV`;
const evValue = (text: string) => (text === NONE ? Number.NaN : Number(text.replace(/ eV$/, '').replace('−', '-')));

/** Does this light free electrons, and with what K_max? Below the threshold the right answer is “none”, not 0. */
export const emissionCheck: Template<McqQuestion> = {
  id: `${CHAPTER}.emission-check`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick([250, 300, 350, 400, 450, 500, 550, 600, 650] as const);
    const phi = rng.pick(PHI);
    const photon = (H * C) / (lambda * 1e-9) / E;
    const K = photon - phi;
    if (Math.abs(K) < 0.2) return null;
    const emits = K > 0;
    const base = {
      prompt: `Light of wavelength ${lambda} nm falls on a metal of work function ${phi.toFixed(1)} eV. What is the largest kinetic energy of the electrons it frees? ${given('h', 'c', 'eV')}`,
      hints: ['Compare the photon energy hc/λ with the work function first.'],
      working: [
        { title: 'Photon energy', text: `$E = \\dfrac{hc}{\\lambda} = ${show(photon, 3).tex}\\,\\text{eV}$` },
        { title: 'Compare', text: emits ? `$E > \\phi_0$, so $K_{\\max} = ${show(photon, 4).tex} - ${phi.toFixed(1)} = ${show(K, 3).tex}\\,\\text{eV}$` : `$E < \\phi_0 = ${phi.toFixed(1)}\\,\\text{eV}$: one photon cannot free an electron.` },
      ],
      explanation: emits ? 'Above the threshold, K_max = hν − φ₀.' : 'Below the threshold no electron is emitted at all: there is no kinetic energy to give, not a kinetic energy of zero.',
    };
    if (emits) {
      return mcq(
        rng,
        {
          ...base,
          correct: ev(K),
          errors: [
            { value: NONE, mistake: 'Thought this light is below the threshold', why: `Each photon carries ${show(photon, 3).display} eV, more than the ${phi.toFixed(1)} eV needed.`, misconceptionId: 'shorter-wavelength-fails', key: true },
            { value: ev(photon + phi), mistake: 'Added the work function', why: 'K_max = hν − φ₀.', misconceptionId: 'kmax-adds-phi' },
            { value: ev(photon), mistake: 'Gave the whole photon energy', why: 'The work function is spent first.', misconceptionId: 'kmax-is-photon-energy' },
          ],
        },
        { correct: K, of: evValue },
      );
    }
    return mcq(rng, {
      ...base,
      correct: NONE,
      errors: [
        { value: '0 eV', mistake: 'Gave zero kinetic energy', why: 'Below the threshold no electron leaves, so there is no kinetic energy to speak of.', misconceptionId: 'below-threshold-zero', key: true },
        { value: ev(K).replace('-', '−'), mistake: 'Gave a negative kinetic energy', why: 'A negative hν − φ₀ means no emission, not a negative energy.', misconceptionId: 'below-threshold-zero' },
        { value: ev(photon), mistake: 'Thought the electron takes the whole photon', why: 'It must first be given φ₀, which this photon cannot supply.', misconceptionId: 'longer-wavelength-emits' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, phi] = readNumbers(q.prompt);
    const answer = q.options.find((o) => o.id === q.answer)!.text;
    const r = photoemission({ workFunction: toJoules(phi!), wavelength: lambda! * 1e-9 });
    if (!r.emits) return answer === NONE;
    return answer === ev(toElectronVolts(r.maxKineticEnergy));
  },
};

export const maxSpeed: Template<NumericQuestion> = {
  id: `${CHAPTER}.max-speed`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const pair = emittingPair(rng);
    if (!pair) return null;
    const { lambda, phi } = pair;
    const photon = (H * C) / (lambda * 1e-9) / E;
    const K = (photon - phi) * E;
    const v = Math.sqrt((2 * K) / ME);
    return numeric({
      prompt: `Light of wavelength ${lambda} nm falls on a metal of work function ${phi.toFixed(1)} eV. What is the largest speed of the photoelectrons, in m/s? ${given('h', 'c', 'eV', 'me')}`,
      hints: ['K_max = hc/λ − φ₀, in joules.', '½mₑv² = K_max, so v = √(2K_max/mₑ).'],
      working: [
        { title: 'Photon energy', text: `$E = \\dfrac{hc}{\\lambda} = ${show(photon, 4).tex}\\,\\text{eV}$` },
        { title: 'K_max', text: `$K_{\\max} = (${show(photon, 4).tex} - ${phi.toFixed(1)})\\times${TEX.e}\\,\\text{J} = ${show(K, 4).tex}\\,\\text{J}$` },
        { title: 'Speed', text: `$v = \\sqrt{\\dfrac{2K_{\\max}}{m_e}} = \\sqrt{\\dfrac{2\\times${show(K, 4).tex}}{${TEX.me}}}$` },
        { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{m s}^{-1}$` },
      ],
      explanation: 'Only the electrons from the very surface leave with this speed; the rest lose some energy on the way out.',
      exact: v,
      sig: 3,
      unit: 'm/s',
      errors: [
        { value: Math.sqrt(K / ME), mistake: 'Left out the ½ in ½mv²', why: 'v = √(2K/m).', misconceptionId: 'speed-no-half' },
        { value: (2 * K) / ME, mistake: 'Forgot the square root', why: 'v² = 2K/m; take the root.', misconceptionId: 'speed-no-root' },
        { value: Math.sqrt((2 * photon * E) / ME), mistake: 'Used the whole photon energy', why: 'Subtract the work function first.', misconceptionId: 'kmax-is-photon-energy' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, phi] = readNumbers(q.prompt);
    const r = photoemission({ workFunction: toJoules(phi!), wavelength: lambda! * 1e-9 });
    return r.emits && agrees(q, r.maxSpeed, 1e-8);
  },
};

export const workFunctionFromStoppingTemplate: Template<NumericQuestion> = {
  id: `${CHAPTER}.work-function-from-stopping`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const lambda = rng.pick([220, 250, 280, 310, 340, 370, 400] as const);
    const V0 = rng.pick([0.5, 0.8, 1.1, 1.4, 1.7, 2.0] as const);
    const photon = (H * C) / (lambda * 1e-9) / E;
    const phi = photon - V0;
    if (phi < 1.5) return null;
    return numeric({
      prompt: `When light of wavelength ${lambda} nm falls on a metal, the stopping potential is ${V0.toFixed(1)} V. What is the work function of the metal, in eV? ${given('h', 'c', 'eV')}`,
      hints: ['eV₀ = hc/λ − φ₀, so φ₀ = hc/λ − eV₀.', 'Work in electronvolts: eV₀ is V₀ electronvolts.'],
      working: [
        { title: 'Photon energy', text: `$E = \\dfrac{hc}{\\lambda} = ${show(photon, 4).tex}\\,\\text{eV}$` },
        { title: 'Rearrange', text: '$\\phi_0 = \\dfrac{hc}{\\lambda} - eV_0$' },
        { title: 'Answer', text: `$\\phi_0 = ${show(photon, 4).tex} - ${V0.toFixed(1)} = ${show(phi, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'One stopping-potential reading at a known wavelength fixes the work function.',
      exact: phi,
      sig: 3,
      unit: 'eV',
      unitChoices: ['eV', 'J'],
      errors: [
        { value: photon + V0, mistake: 'Added eV₀ to the photon energy', why: 'The work function is what is left after K_max is taken away: φ₀ = hν − eV₀.', misconceptionId: 'kmax-adds-phi' },
        { value: photon, mistake: 'Took the whole photon energy as φ₀', why: 'Part of the photon energy, eV₀, goes to the electron.', misconceptionId: 'kmax-is-photon-energy' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, V0] = readNumbers(q.prompt);
    return agrees(q, toElectronVolts(workFunctionFromStopping({ stoppingPotential: V0!, wavelength: lambda! * 1e-9 })), 1e-8);
  },
};

export const wavelengthForStopping: Template<NumericQuestion> = {
  id: `${CHAPTER}.wavelength-for-stopping`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 1,
  marks: 3,
  generate(rng) {
    const phi = rng.pick(PHI);
    const V0 = rng.pick([0.4, 0.7, 1.0, 1.3, 1.6, 2.5] as const);
    const photon = phi + V0;
    const lambda = (H * C) / (photon * E) / 1e-9;
    return numeric({
      prompt: `A photocell has an emitter of work function ${phi.toFixed(1)} eV. What wavelength of light must fall on it for the stopping potential to be ${V0.toFixed(1)} V, in nm? ${given('h', 'c', 'eV')}`,
      hints: ['The photon must supply φ₀ and then eV₀: hc/λ = φ₀ + eV₀.', 'Turn the energy in eV into joules before λ = hc/E.'],
      working: [
        { title: 'Photon energy needed', text: `$\\dfrac{hc}{\\lambda} = \\phi_0 + eV_0 = ${phi.toFixed(1)} + ${V0.toFixed(1)} = ${show(photon, 3).tex}\\,\\text{eV}$` },
        { title: 'Rearrange', text: '$\\lambda = \\dfrac{hc}{\\phi_0 + eV_0}$' },
        { title: 'Answer', text: `$\\lambda = \\dfrac{${TEX.h}\\times${TEX.c}}{${show(photon, 3).tex}\\times${TEX.e}}\\,\\text{m} = ${show(lambda, 3).tex}\\,\\text{nm}$` },
      ],
      explanation: 'A larger stopping potential needs more energetic photons, so a shorter wavelength.',
      exact: lambda,
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm'],
      errors: [
        { value: (H * C) / (phi * E) / 1e-9, mistake: 'Found the threshold wavelength instead', why: 'At λ₀ the stopping potential is zero; the photon must also supply eV₀.', misconceptionId: 'kmax-is-photon-energy' },
        { value: (H * C) / (V0 * E) / 1e-9, mistake: 'Left out the work function', why: 'The photon pays φ₀ before giving the electron its kinetic energy.', misconceptionId: 'kmax-is-photon-energy' },
        { value: phi > V0 ? (H * C) / ((phi - V0) * E) / 1e-9 : Number.NaN, mistake: 'Subtracted eV₀ from φ₀', why: 'hν = φ₀ + K_max: the two add.', misconceptionId: 'kmax-adds-phi' },
      ],
    });
  },
  verify: (q) => {
    const [phi, V0] = readNumbers(q.prompt);
    if (q.exact === undefined) return false;
    const r = photoemission({ workFunction: toJoules(phi!), wavelength: q.exact * 1e-9 });
    return r.emits && near(r.stoppingPotential, V0!, 1e-8) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);
  },
};

const SPEEDS = [3.0, 4.0, 5.0, 6.0, 7.0, 8.0] as const;

export const thresholdFromSpeed: Template<NumericQuestion> = {
  id: `${CHAPTER}.threshold-from-speed`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE_ADV,
  version: 2,
  marks: 3,
  generate(rng) {
    const k = rng.pick([8.0, 9.0, 10, 12, 14] as const);
    const nu = k * 1e14;
    const s = rng.pick(SPEEDS);
    const v = s * 1e5;
    const K = 0.5 * ME * v * v;
    const nu0 = nu - K / H;
    if (nu0 < 3e14) return null;
    return numeric({
      prompt: `Light of frequency ${sci(nu, 1)} Hz frees electrons from a metal, the fastest leaving at ${sci(v, 1)} m/s. What is the threshold frequency of the metal, in Hz? ${given('h', 'me')}`,
      hints: ['K_max = ½mₑv² for the fastest electrons.', 'hν = hν₀ + K_max, so ν₀ = ν − K_max/h.'],
      working: [
        { title: 'K_max', text: `$K_{\\max} = \\tfrac12 m_e v^2 = \\tfrac12\\times${TEX.me}\\times(${sciTex(v, 1)})^2 = ${show(K, 4).tex}\\,\\text{J}$` },
        { title: 'Einstein’s equation', text: '$h\\nu = h\\nu_0 + K_{\\max}\\ \\Rightarrow\\ \\nu_0 = \\nu - \\dfrac{K_{\\max}}{h}$' },
        { title: 'Substitute', text: `$\\nu_0 = ${sciTex(nu, 1)} - \\dfrac{${show(K, 4).tex}}{${TEX.h}}$` },
        { title: 'Answer', text: `$\\nu_0 = ${show(nu0, 3).tex}\\,\\text{Hz}$` },
      ],
      explanation: 'The photon energy above the threshold, h(ν − ν₀), becomes the fastest electron’s kinetic energy.',
      exact: nu0,
      sig: 3,
      unit: 'Hz',
      errors: [
        { value: nu + K / H, mistake: 'Added K_max/h', why: 'hν₀ = hν − K_max: the threshold is below the frequency used.', misconceptionId: 'kmax-adds-phi' },
        // At the fastest speeds this slip gives a threshold of zero or less: left out there (R2-08).
        ...(nu - (ME * v * v) / H > 0 ? [{ value: nu - (ME * v * v) / H, mistake: 'Used mv² for the kinetic energy', why: 'K = ½mv².', misconceptionId: 'speed-no-half' }] : []),
        { value: K / H, mistake: 'Took K_max/h as the threshold', why: 'K_max/h is the frequency above the threshold, ν − ν₀.', misconceptionId: 'kmax-is-photon-energy' },
      ],
    });
  },
  verify: (q) => {
    const [nu, v] = readNumbers(q.prompt);
    if (q.exact === undefined) return false;
    const r = photoemission({ workFunction: photonEnergy({ frequency: q.exact }), frequency: nu! });
    return r.emits && near(r.maxSpeed, v!, 1e-8) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);
  },
};

/**
 * Entrance: two photon energies and the ratio of the fastest electrons' speeds fix the work function. Verified by
 * photoemission at the answer for both photons (their wavelengths from photonWavelength), comparing the speeds.
 */
export const speedRatioWorkFunction: Template<NumericQuestion> = {
  id: `${CHAPTER}.speed-ratio-work-function`,
  chapterId: CHAPTER,
  conceptId: 'einstein-equation',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE_ALL,
  version: 2,
  marks: 4,
  generate(rng) {
    const phi = rng.pick([1.5, 2.0, 2.5, 3.0] as const);
    const K1 = rng.pick([0.5, 1.0, 1.5] as const);
    const k = rng.pick([2, 3] as const);
    const E1 = phi + K1;
    const E2 = phi + k * k * K1;
    const ratioWrong = (k * E1 - E2) / (k - 1);
    return numeric({
      prompt: `Photons of energy ${n1(E1)} eV and ${n1(E2)} eV fall in turn on the same metal. The largest speeds of the photoelectrons are in the ratio 1 : ${k}. What is the work function of the metal, in eV?`,
      hints: ['½mv₁² = E₁ − φ₀ and ½mv₂² = E₂ − φ₀.', `Divide: (E₂ − φ₀)/(E₁ − φ₀) = ${k}² = ${k * k}.`],
      working: [
        { title: 'Ratio of energies', text: `$\\dfrac{E_2 - \\phi_0}{E_1 - \\phi_0} = \\left(\\dfrac{v_2}{v_1}\\right)^2 = ${k * k}$` },
        { title: 'Solve', text: `$\\phi_0 = \\dfrac{${k * k}E_1 - E_2}{${k * k} - 1} = \\dfrac{${k * k}\\times${n1(E1)} - ${n1(E2)}}{${k * k - 1}}$` },
        { title: 'Answer', text: `$\\phi_0 = ${show(phi, 3).tex}\\,\\text{eV}$` },
      ],
      explanation: 'Kinetic energy goes as the square of the speed, so a speed ratio of 1 : k is an energy ratio of 1 : k².',
      exact: phi,
      sig: 3,
      unit: 'eV',
      // The slip gives a work function of zero or less for some seeds: no learner would type that, so it is left out
      // there (rulings-2-phy12-11 R2-08).
      errors: ratioWrong > 0 ? [{ value: ratioWrong, mistake: 'Used the speed ratio as the energy ratio', why: 'K ∝ v², so square the speed ratio.', misconceptionId: 'speed-ratio-as-energy' }] : [],
    });
  },
  verify: (q) => {
    const [E1, E2, , k] = readNumbers(q.prompt);
    if (q.exact === undefined) return false;
    const at = (eV: number) => photoemission({ workFunction: toJoules(q.exact!), wavelength: photonWavelength(toJoules(eV)) });
    const r1 = at(E1!);
    const r2 = at(E2!);
    return r1.emits && r2.emits && near(r2.maxSpeed / r1.maxSpeed, k!, 1e-7) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);
  },
};

const n1 = (x: number) => x.toFixed(1);

export const einsteinTemplates: Template[] = [
  thresholdFrequency,
  thresholdWavelength,
  kmaxFromLight,
  stoppingPotentialTemplate,
  emissionCheck,
  maxSpeed,
  workFunctionFromStoppingTemplate,
  wavelengthForStopping,
  thresholdFromSpeed,
] as Template[];

/** The entrance extra kept with its concept's file but listed apart. */
export const einsteinEntrance: Template[] = [speedRatioWorkFunction] as Template[];
