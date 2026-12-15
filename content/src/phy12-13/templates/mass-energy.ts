import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { MASS_ENERGY_ROUNDED, massToEnergy } from '@centum/modern-sim';
import { C, CBSE_ADV, CHAPTER, TEX, U, U_MEV, agrees, given, n, numeric, readNumbers, sciTex, show, valueAfter } from './kit';

/**
 * Mass–energy equivalence (concept `mass-energy`, NCERT 13.4.1): E = mc² with c = 3 × 10⁸ m/s stated, and the 931.5
 * MeV/u shortcut. Verify uses @centum/modern-sim's massToEnergy: E = mc² in joules (with the rounded c and e when the
 * prompt states c = 3 × 10⁸ m/s, MASS_ENERGY_ROUNDED), and MeV from the exact SI c and e when the prompt states
 * 931.5 MeV/c², which it matches to 1 part in 10⁵.
 */

/** Each mass with an everyday object that really has about that mass (house rules §16; examiner R2-05). */
const MASSES = [
  { text: '1.0 mg', kg: 1e-6, thing: 'a coarse grain of sand' },
  { text: '4.0 mg', kg: 4e-6, thing: 'a small raindrop' },
  { text: '50 mg', kg: 50e-6, thing: 'a drop of water from a dropper' },
  { text: '0.30 g', kg: 0.3e-3, thing: 'a pinch of salt' },
  { text: '0.50 g', kg: 0.5e-3, thing: 'a small paper clip' },
  { text: '2.7 g', kg: 2.7e-3, thing: 'a table-tennis ball' },
  { text: '5.0 g', kg: 5e-3, thing: 'a sheet of A4 paper' },
] as const;

export const massEnergyJoules: Template<NumericQuestion> = {
  id: `${CHAPTER}.mass-energy-joules`,
  chapterId: CHAPTER,
  conceptId: 'mass-energy',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const m = rng.pick(MASSES);
    const E = m.kg * C * C;
    // The slip: 10⁻³ for milligrams, or grams left as kilograms; either way the mass is 1000 times too large.
    const gramsAsKg = m.kg * 1e3;
    return numeric({
      prompt: `Suppose a mass of ${m.text}, about that of ${m.thing}, could be turned wholly into energy. How much energy would that be, in J? ${given('c')}`,
      hints: ['E = mc², with m in kilograms.', m.text.endsWith(' mg') ? '1 mg = 10⁻⁶ kg.' : '1 g = 10⁻³ kg.'],
      working: [
        { title: 'Formula', text: '$E = mc^2$' },
        { title: 'Substitute', text: `$E = ${sciTex(m.kg, 1)}\\,\\text{kg}\\times(${TEX.c}\\,\\text{m s}^{-1})^2$` },
        { title: 'Answer', text: `$E = ${show(E, 2).tex}\\,\\text{J}$` },
      ],
      explanation: 'c² is about 9 × 10¹⁶ m²/s², so even a milligram of mass is a huge energy.',
      exact: E,
      sig: 2,
      unit: 'J',
      errors: [
        { value: gramsAsKg * C * C, mistake: m.text.endsWith(' mg') ? 'Turned milligrams into kilograms with 10⁻³' : 'Used the mass in grams as kilograms', why: m.text.endsWith(' mg') ? '1 mg = 10⁻⁶ kg.' : '1 g = 10⁻³ kg.', misconceptionId: 'grams-as-kg' },
        { value: m.kg * C, mistake: 'Used E = mc', why: 'The speed of light is squared: E = mc².', misconceptionId: 'c-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [value] = readNumbers(q.prompt);
    const kg = value! * (/\d mg/.test(q.prompt) ? 1e-6 : 1e-3);
    return agrees(q, massToEnergy(kg, MASS_ENERGY_ROUNDED).joules);
  },
};

const SOURCES = [
  { what: 'A nuclear power station gives out', P: 1000e6, Ptext: '1000 MW', time: 'each second', seconds: 1 },
  { what: 'A nuclear power station gives out', P: 600e6, Ptext: '600 MW', time: 'each hour', seconds: 3600 },
  { what: 'A research reactor gives out', P: 30e6, Ptext: '30 MW', time: 'each day (24 hours)', seconds: 86400 },
  { what: 'The Sun radiates', P: 3.8e26, Ptext: '3.8 × 10²⁶ W', time: 'each second', seconds: 1 },
  // Not a solar farm: its energy comes from mass lost in the Sun, not from its own (examiner R2-05).
  { what: 'A small modular reactor gives out', P: 300e6, Ptext: '300 MW', time: 'each hour', seconds: 3600 },
] as const;

export const massFromPower: Template<NumericQuestion> = {
  id: `${CHAPTER}.mass-from-power`,
  chapterId: CHAPTER,
  conceptId: 'mass-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE_ADV,
  version: 2,
  marks: 2,
  generate(rng) {
    const s = rng.pick(SOURCES);
    const E = s.P * s.seconds;
    const m = E / (C * C);
    const inMW = s.Ptext.endsWith('MW');
    return numeric({
      prompt: `${s.what} ${s.Ptext} of power. What mass is turned into energy ${s.time} to supply it, in kg? ${given('c')}`,
      hints: ['Energy = power × time, in J with the time in seconds.', 'm = E/c².'],
      working: [
        { title: 'Energy', text: `$E = Pt = ${sciTex(s.P, 1)}\\,\\text{W}\\times${s.seconds}\\,\\text{s} = ${show(E, 3).tex}\\,\\text{J}$` },
        { title: 'Formula', text: '$m = \\dfrac{E}{c^2}$' },
        { title: 'Answer', text: `$m = \\dfrac{${show(E, 3).tex}}{(${TEX.c})^2}\\,\\text{kg} = ${show(m, 2).tex}\\,\\text{kg}$` },
      ],
      explanation: 'Every source of energy loses mass E/c²; it is only measurable when the energy is enormous.',
      exact: m,
      sig: 2,
      unit: 'kg',
      errors: [
        { value: E / C, mistake: 'Divided by c instead of c²', why: 'E = mc², so m = E/c².', misconceptionId: 'c-not-squared' },
        ...(s.seconds > 1 ? [{ value: (s.P * (s.seconds / 3600)) / (C * C), mistake: 'Used the time in hours', why: 'Power in watts is joules per second: the time must be in seconds.', misconceptionId: 'power-time-slip' }] : []),
        ...(inMW ? [{ value: m / 1e6, mistake: 'Used the power in megawatts as watts', why: '1 MW = 10⁶ W.', misconceptionId: 'power-time-slip' }] : []),
        { value: E * C * C, mistake: 'Multiplied by c² instead of dividing', why: 'm = E/c².', misconceptionId: 'c-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const s = SOURCES.find((x) => q.prompt.startsWith(`${x.what} ${x.Ptext} `) && q.prompt.includes(x.time))!;
    // The mass the checker turns into energy must give back P × t joules.
    return agrees(q, q.exact!, 0) && Math.abs(massToEnergy(q.exact!, MASS_ENERGY_ROUNDED).joules - s.P * s.seconds) <= 1e-9 * s.P * s.seconds && valueAfter(q.prompt, 'c = ') === C;
  },
};

/**
 * Each setting with mass losses it really has (examiner R2-05): light-nucleus reactions and fusions a few to 25 MeV,
 * a fission about 0.2 u, and the mass defects of light nuclei (helium-4 to carbon-12, from the kit's table).
 */
const DEFECT_SETTINGS = [
  { lead: 'In a nuclear reaction the products are', defects: [0.0048, 0.00531, 0.0186, 0.0256] },
  { lead: 'After a fusion reaction the particles are', defects: [0.0186, 0.0197, 0.024, 0.0256] },
  { lead: 'The fragments of a fission, with the neutrons it frees, are', defects: [0.186, 0.198, 0.205, 0.212] },
  { lead: 'A nucleus is', defects: [0.0304, 0.0421, 0.0624, 0.0818, 0.0989] },
] as const;

export const defectToMev: Template<NumericQuestion> = {
  id: `${CHAPTER}.defect-to-mev`,
  chapterId: CHAPTER,
  conceptId: 'mass-energy',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE_ADV,
  version: 2,
  marks: 1,
  generate(rng) {
    const setting = rng.pick(DEFECT_SETTINGS);
    const dm = rng.pick(setting.defects);
    const tail = setting.lead === 'A nucleus is' ? `lighter than its protons and neutrons apart by ${n(dm)} u. What energy does this mass difference stand for, in MeV?` : `lighter than what went in by ${n(dm)} u. How much energy is released, in MeV?`;
    const E = dm * U_MEV;
    return numeric({
      prompt: `${setting.lead} ${tail} ${given('uMeV')}`,
      hints: ['Each u of mass is 931.5 MeV of energy.'],
      working: [
        { title: 'Formula', text: '$E = \\Delta m\\times931.5\\ \\text{MeV/u}$' },
        { title: 'Substitute', text: `$E = ${n(dm)}\\times${TEX.uMeV}\\,\\text{MeV}$` },
        { title: 'Answer', text: `$E = ${show(E, 3).tex}\\,\\text{MeV}$` },
      ],
      explanation: '931.5 MeV/c² is just E = mc² for 1 u, worked out once.',
      exact: E,
      sig: 3,
      unit: 'MeV',
      errors: [{ value: dm / U_MEV, mistake: 'Divided by 931.5', why: 'Each u is 931.5 MeV, so multiply.', misconceptionId: 'mev-divided' }],
    });
  },
  verify: (q) => {
    const dm = valueAfter(q.prompt, 'apart by ') || valueAfter(q.prompt, 'went in by ');
    return agrees(q, massToEnergy(dm * U).MeV, 1e-4);
  },
};

export const massEnergyTemplates: Template[] = [massEnergyJoules, massFromPower, defectToMev] as Template[];

