import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { BOHR_PRECISE, bohrOrbit, bohrTransition, ionisationEnergy, levelTransition } from '@centum/modern-sim';
import { A0_STATED, CHAPTER, E1_STATED, ENTRANCE_ALL, RH_STATED, TEX, agreesStated, given, mcq, numeric, readNumbers, show } from './kit';

/**
 * Entrance extras (concept `rydberg-series`): the wavelengths of hydrogen’s lines from the Rydberg formula, series
 * limits, hydrogen-like ions and the region of a line. None of these carry cbse12: line spectra are qualitative only
 * for CBSE, and He⁺ and Li²⁺ are beyond the reprint. Each answer is re-solved with modern-sim's Bohr orbits at
 * BOHR_PRECISE (photon wavelengths by bisection on hc/λ = ΔE), which agree with R = 1.097 × 10⁷ m⁻¹ to 4 parts in 10⁴.
 */

const SERIES = ['', 'Lyman', 'Balmer', 'Paschen'] as const;
const nm = (m: number) => m / 1e-9;
const RYDBERG = '1/λ = R(1/n_f² − 1/n_i²)';

const LINES: readonly (readonly [number, number])[] = [
  [3, 2],
  [4, 2],
  [5, 2],
  [6, 2],
  [2, 1],
  [3, 1],
  [4, 3],
  [5, 3],
];

export const seriesWavelength: Template<NumericQuestion> = {
  id: `${CHAPTER}.series-wavelength`,
  chapterId: CHAPTER,
  conceptId: 'rydberg-series',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE_ALL,
  version: 1,
  marks: 4,
  generate(rng) {
    const [ni, nf] = rng.pick(LINES);
    const inv = RH_STATED * (1 / (nf * nf) - 1 / (ni * ni));
    const lambda = 1 / inv;
    return numeric({
      prompt: `The electron of a hydrogen atom falls from n = ${ni} to n = ${nf}. Use the Rydberg formula ${RYDBERG} to find the wavelength of the emitted line, in nm. ${given('R')}`,
      hints: ['Work out the bracket, multiply by R to get 1/λ, then invert.', '1 m = 10⁹ nm.'],
      working: [
        { title: 'Formula', text: `$\\dfrac{1}{\\lambda} = R\\left(\\dfrac{1}{${nf}^2} - \\dfrac{1}{${ni}^2}\\right) = ${TEX.R}\\times${show(1 / (nf * nf) - 1 / (ni * ni), 4).tex}\\,\\text{m}^{-1} = ${show(inv, 4).tex}\\,\\text{m}^{-1}$` },
        { title: 'Answer', text: `$\\lambda = ${show(lambda, 3).tex}\\,\\text{m} = ${show(nm(lambda), 3).tex}\\,\\text{nm}$` },
      ],
      explanation: `This line belongs to the ${SERIES[nf]} series, the lines that end on n = ${nf}.`,
      exact: nm(lambda),
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm'],
      errors: [
        { value: nm(1 / (RH_STATED * (1 / nf - 1 / ni))), mistake: 'Used 1/n instead of 1/n²', why: 'The Rydberg formula has the squares of the level numbers.', misconceptionId: 'rydberg-not-squared' },
        { value: lambda, mistake: 'Gave the wavelength in metres', why: 'The answer is asked in nm: 1 m = 10⁹ nm.', misconceptionId: 'rydberg-unit-slip' },
      ],
    });
  },
  verify: (q) => {
    const [ni, nf] = readNumbers(q.prompt);
    return agreesStated(q, nm(bohrTransition({ from: ni!, to: nf!, constants: BOHR_PRECISE }).wavelength));
  },
};

export const seriesLimit: Template<NumericQuestion> = {
  id: `${CHAPTER}.series-limit`,
  chapterId: CHAPTER,
  conceptId: 'rydberg-series',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE_ALL,
  version: 1,
  marks: 4,
  generate(rng) {
    const nf = rng.pick([1, 2, 3] as const);
    const shortest = rng.bool();
    const limit = (nf * nf) / RH_STATED;
    const first = 1 / (RH_STATED * (1 / (nf * nf) - 1 / ((nf + 1) * (nf + 1))));
    const lambda = shortest ? limit : first;
    return numeric({
      prompt: `What is the ${shortest ? 'shortest' : 'longest'} wavelength in the ${SERIES[nf]} series of hydrogen (the lines that end on n = ${nf}), in nm? Use ${RYDBERG}. ${given('R')}`,
      hints: [shortest ? 'The shortest line comes from the largest jump: n_i → ∞.' : 'The longest line comes from the smallest jump: n_i = n_f + 1.', 'Invert 1/λ and convert to nm.'],
      working: [
        { title: 'Jump', text: shortest ? `$n_i \\to \\infty$: $\\dfrac{1}{\\lambda} = \\dfrac{R}{${nf}^2}$` : `$n_i = ${nf + 1}$: $\\dfrac{1}{\\lambda} = R\\left(\\dfrac{1}{${nf}^2} - \\dfrac{1}{${nf + 1}^2}\\right)$` },
        { title: 'Answer', text: `$\\lambda = ${show(nm(lambda), 3).tex}\\,\\text{nm}$` },
      ],
      explanation: shortest ? 'This is the series limit: the lines crowd towards it as n_i grows.' : 'This is the first line of the series, from the nearest level above.',
      exact: nm(lambda),
      sig: 3,
      unit: 'nm',
      unitChoices: ['nm', 'm'],
      errors: [
        { value: nm(shortest ? first : limit), mistake: shortest ? 'Gave the first line instead of the limit' : 'Gave the series limit instead of the first line', why: 'The biggest jump gives the shortest wavelength; the smallest jump the longest.', misconceptionId: 'limit-vs-first-line' },
        ...(nf > 1 ? [{ value: nm(shortest ? nf / RH_STATED : 1 / (RH_STATED * (1 / nf - 1 / (nf + 1)))), mistake: 'Used n instead of n²', why: 'The Rydberg formula has the squares of the level numbers.', misconceptionId: 'rydberg-not-squared' }] : []),
        { value: lambda, mistake: 'Gave the wavelength in metres', why: 'The answer is asked in nm: 1 m = 10⁹ nm.', misconceptionId: 'rydberg-unit-slip' },
      ],
    });
  },
  verify: (q) => {
    const nf = Number(/end on n = (\d)/.exec(q.prompt)![1]);
    const lambda = /shortest/.test(q.prompt)
      ? levelTransition({ from: 0, to: bohrOrbit({ n: nf, constants: BOHR_PRECISE }).energy, constants: BOHR_PRECISE }).wavelength
      : bohrTransition({ from: nf + 1, to: nf, constants: BOHR_PRECISE }).wavelength;
    return agreesStated(q, nm(lambda));
  },
};

const IONS = [
  { name: 'singly ionised helium', Z: 2 },
  { name: 'doubly ionised lithium', Z: 3 },
] as const;

export const hydrogenicIon: Template<NumericQuestion> = {
  id: `${CHAPTER}.hydrogenic-ion`,
  chapterId: CHAPTER,
  conceptId: 'rydberg-series',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE_ALL,
  version: 1,
  marks: 4,
  generate(rng) {
    const ion = rng.pick(IONS);
    const level = rng.pick([1, 2, 3] as const);
    if (rng.bool()) {
      const ie = (E1_STATED * ion.Z * ion.Z) / (level * level);
      return numeric({
        prompt: `A ${ion.name} ion (Z = ${ion.Z}) has a single electron, in the level n = ${level}. How much energy is needed to free that electron, in eV? ${given('EnZ')}`,
        hints: ['Bohr’s energies for one electron round a charge Ze go as Z²/n².'],
        working: [
          { title: 'Formula', text: '$\\Delta E = 0 - E_n = \\dfrac{13.6Z^2}{n^2}\\,\\text{eV}$' },
          { title: 'Answer', text: `$\\Delta E = \\dfrac{13.6\\times${ion.Z}^2}{${level}^2} = ${show(ie, 3).tex}\\,\\text{eV}$` },
        ],
        explanation: 'More nuclear charge holds the single electron much more tightly: Z² times as tightly at the same n.',
        exact: ie,
        sig: 3,
        unit: 'eV',
        errors: [
          { value: (E1_STATED * ion.Z) / (level * level), mistake: 'Used Z instead of Z²', why: 'Both the pull and the orbit size change with Z, so the energy goes as Z².', misconceptionId: 'z-not-squared' },
          { value: E1_STATED / (level * level), mistake: 'Left out Z', why: 'This is not hydrogen: the nucleus has charge Ze.', misconceptionId: 'z-forgotten' },
        ],
      });
    }
    const r = (level * level * A0_STATED) / ion.Z;
    return numeric({
      prompt: `A ${ion.name} ion (Z = ${ion.Z}) has a single electron, in the Bohr orbit n = ${level}. What is the radius of this orbit, in m? Bohr’s radius for hydrogen’s ground state is r₁ = ${show(A0_STATED, 2).display} m; for an ion of charge Ze, rₙ = n²r₁/Z.`,
      hints: ['A larger nuclear charge pulls the orbit in: divide by Z.'],
      working: [
        { title: 'Formula', text: '$r_n = \\dfrac{n^2r_1}{Z}$' },
        { title: 'Answer', text: `$r_{${level}} = \\dfrac{${level}^2\\times${TEX.r1}}{${ion.Z}} = ${show(r, 3).tex}\\,\\text{m}$` },
      ],
      explanation: 'The orbit shrinks as 1/Z and grows as n².',
      exact: r,
      sig: 3,
      unit: 'm',
      errors: [
        { value: level * level * A0_STATED * ion.Z, mistake: 'Multiplied by Z', why: 'A stronger pull gives a smaller orbit: divide by Z.', misconceptionId: 'radius-times-z' },
        { value: (level * level * A0_STATED) / (ion.Z * ion.Z), mistake: 'Divided by Z²', why: 'The radius goes as 1/Z; the energy goes as Z².', misconceptionId: 'z-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [Z, level] = readNumbers(q.prompt);
    if (/to free/.test(q.prompt)) return agreesStated(q, ionisationEnergy({ n: level!, Z: Z!, constants: BOHR_PRECISE }) / BOHR_PRECISE.e);
    const ratio = bohrOrbit({ n: level!, Z: Z!, constants: BOHR_PRECISE }).radius / bohrOrbit({ n: 1, constants: BOHR_PRECISE }).radius;
    return agreesStated(q, ratio * A0_STATED, 1e-8);
  },
};

const REGION = { uv: 'In the ultraviolet', visible: 'In the visible', ir: 'In the infrared', xray: 'In the X-ray region' } as const;

/** In which part of the spectrum a Lyman or Paschen line falls. */
export const seriesRegion: Template<McqQuestion> = {
  id: `${CHAPTER}.series-region`,
  chapterId: CHAPTER,
  conceptId: 'rydberg-series',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: ENTRANCE_ALL,
  version: 1,
  marks: 4,
  generate(rng) {
    const nf = rng.pick([1, 3] as const);
    const ni = rng.int(nf + 1, 6);
    const uv = nf === 1;
    return mcq(rng, {
      prompt: `The electron of a hydrogen atom falls from n = ${ni} to n = ${nf}. In which part of the electromagnetic spectrum is the emitted photon?`,
      hints: ['Lines that end on n = 1 carry the most energy; those that end on n = 3 far less.', 'Compare the photon energy with visible light, about 1.6 to 3.3 eV.'],
      working: [{ title: 'Series', text: uv ? `It ends on n = 1: a Lyman line, at least 10.2 eV, so ultraviolet.` : `It ends on n = 3: a Paschen line, at most 1.51 eV, so infrared.` }],
      explanation: 'Lyman lines (to n = 1) are ultraviolet, Balmer lines (to n = 2) include the visible ones, and Paschen lines (to n = 3) are infrared.',
      correct: uv ? REGION.uv : REGION.ir,
      errors: [
        { value: uv ? REGION.ir : REGION.uv, mistake: 'Took a bigger drop to give a longer wavelength', why: 'More energy means a shorter wavelength: λ = hc/ΔE.', misconceptionId: 'region-reversed', key: true },
        { value: REGION.visible, mistake: 'Took every hydrogen line to be visible', why: 'Only some Balmer lines are visible; the other series lie outside the visible range.', misconceptionId: 'all-lines-visible' },
        { value: REGION.xray, mistake: 'Took the photon to be an X-ray', why: 'Hydrogen’s photons carry at most 13.6 eV: ultraviolet at the very most.', misconceptionId: 'hydrogen-xray' },
      ],
    });
  },
  verify: (q) => {
    const [ni, nf] = readNumbers(q.prompt);
    const lambda = nm(bohrTransition({ from: ni!, to: nf!, constants: BOHR_PRECISE }).wavelength);
    const region = lambda < 380 ? REGION.uv : lambda > 750 ? REGION.ir : REGION.visible;
    return q.options.find((o) => o.id === q.answer)!.text === region;
  },
};

export const entranceTemplates: Template[] = [seriesWavelength, seriesLimit, hydrogenicIon, seriesRegion] as Template[];
