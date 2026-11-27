import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { MATERIALS } from '@centum/facts';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, ENTRANCE, NAMES, mcq, n, agrees, numeric, readNumbers, show } from './kit';

/** Ohm’s law, resistance and resistivity (concept `ohm-resistivity`). */

export const ohmVIR: Template<NumericQuestion> = {
  id: `${CHAPTER}.ohm-v-ir`,
  chapterId: CHAPTER,
  conceptId: 'ohm-resistivity',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const R = rng.pick([4, 5, 6, 8, 10, 12, 15, 20, 24, 30]);
    const I = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 1.5, 2]);
    const V = I * R;
    return numeric({
      prompt: `A resistor of ${R} Ω carries a steady current of ${I} A. What is the potential difference across it?`,
      hints: ['Use Ohm’s law.', 'Multiply the current by the resistance.'],
      working: [
        { title: 'Formula', text: '$V = IR$' },
        { title: 'Substitute', text: `$V = ${I}\\,\\text{A}\\times${R}\\,\\Omega$` },
        { title: 'Answer', text: `$V = ${show(V, 2).tex}\\,\\text{V}$` },
      ],
      explanation: 'For an ohmic resistor the potential difference is the current times the resistance.',
      exact: V,
      sig: 2,
      unit: 'V',
      unitChoices: ['V', 'A', 'Ω'],
      errors: [
        { value: I / R, mistake: 'Divided the current by the resistance', why: 'Ohm’s law is V = IR: multiply, do not divide.', misconceptionId: 'ohm-rearranged-wrong' },
        { value: R / I, mistake: 'Divided the resistance by the current', why: 'Ohm’s law is V = IR: multiply, do not divide.', misconceptionId: 'ohm-rearranged-wrong' },
      ],
    });
  },
  verify: (q) => {
    const [R, I] = readNumbers(q.prompt);
    return agrees(q, I! * R!);
  },
};

const WIRE_MATERIALS = ['copper', 'aluminium', 'nichrome', 'manganin'] as const;

export const wireResistance: Template<NumericQuestion> = {
  id: `${CHAPTER}.wire-resistance`,
  chapterId: CHAPTER,
  conceptId: 'ohm-resistivity',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const m = MATERIALS[rng.pick(WIRE_MATERIALS)];
    const l = rng.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
    const Amm = rng.pick([0.1, 0.2, 0.25, 0.5, 1]);
    const rho = m.rho0;
    const R = (rho * l) / (Amm * 1e-6);
    const rhoTex = show(rho, 2).tex;
    return numeric({
      prompt: `${/^[aeiou]/i.test(m.name) ? 'An' : 'A'} ${m.name.toLowerCase()} wire is ${l} m long with a cross-section of ${Amm} mm². The resistivity of ${m.name.toLowerCase()} is $${rhoTex}$ Ω m. Find the wire’s resistance.`,
      hints: ['Use R = ρl/A.', 'Convert the area to m²: 1 mm² = 10⁻⁶ m².'],
      working: [
        { title: 'Formula', text: '$R = \\rho\\dfrac{l}{A}$' },
        { title: 'Substitute', text: `$R = \\dfrac{${rhoTex}\\times${l}}{${Amm}\\times10^{-6}}$` },
        { title: 'Answer', text: `$R = ${show(R, 2).tex}\\,\\Omega$` },
      ],
      explanation: 'Resistance grows with length and falls with cross-section; the area must be in square metres to match ρ in Ω m.',
      exact: R,
      sig: 2,
      unit: 'Ω',
      unitChoices: ['Ω', 'Ω m', 'S'],
      errors: [
        { value: (rho * l) / Amm, mistake: 'Left the area in mm²', why: 'ρ is in Ω m, so the area must be in m²: multiply mm² by 10⁻⁶.', misconceptionId: 'mm2-not-converted' },
        { value: (rho * Amm * 1e-6) / l, mistake: 'Turned the formula upside down', why: 'A longer wire has more resistance, a thicker one less: R = ρl/A.', misconceptionId: 'resistance-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [l, Amm, rho] = readNumbers(q.prompt);
    return agrees(q, (rho! * l!) / (Amm! * 1e-6));
  },
};

export const stretchedWire: Template<McqQuestion> = {
  id: `${CHAPTER}.stretched-wire`,
  chapterId: CHAPTER,
  conceptId: 'ohm-resistivity',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 1,
  generate(rng) {
    const R0 = rng.pick([2, 3, 4, 5, 6, 8, 10, 12]);
    const k = rng.pick([2, 3, 4]);
    const om = (x: number) => `${n(x)} Ω`;
    return mcq(
      rng,
      {
        prompt: `A uniform wire of resistance ${R0} Ω is drawn out until it is ${k} times as long, its volume staying the same. What is its new resistance?`,
        hints: ['Constant volume: if the length grows k times, the area shrinks to A/k.', 'R = ρl/A, and ρ does not change.'],
        working: [
          { title: 'Area', text: `$A' = \\dfrac{A}{${k}}$, since $lA$ is fixed` },
          { title: 'Resistance', text: `$R' = \\rho\\dfrac{${k}l}{A/${k}} = ${k}^2R = ${k * k}\\times${R0}\\,\\Omega$` },
          { title: 'Answer', text: `$R' = ${k * k * R0}\\,\\Omega$` },
        ],
        explanation: 'Stretching makes the wire both longer and thinner, so the resistance grows as the square of the stretch.',
        correct: om(k * k * R0),
        errors: [
          { value: om(k * R0), mistake: 'Allowed for the length only', why: 'The area falls by the same factor, so R grows by k twice: k².', misconceptionId: 'area-not-squared', key: true },
          { value: om(R0), mistake: 'Kept the resistance the same', why: 'The material is the same, so ρ is unchanged, but l/A is not.', misconceptionId: 'stretch-no-change' },
          { value: om(R0 / k), mistake: 'Made the resistance fall', why: 'A longer, thinner wire resists more, not less.', misconceptionId: 'resistance-inverted' },
          { value: om(k * k * k * R0), mistake: 'Used k³', why: 'Length up k times and area down k times give k², not k³.', misconceptionId: 'area-not-squared' },
        ],
      },
      { correct: k * k * R0, of: parseFloat },
    );
  },
  verify: (q) => {
    const [R0, k] = readNumbers(q.prompt);
    return q.options.find((o) => o.id === q.answer)?.text === `${n(k! * k! * R0!)} Ω`;
  },
};

export const conductivity: Template<NumericQuestion> = {
  id: `${CHAPTER}.conductivity`,
  chapterId: CHAPTER,
  conceptId: 'ohm-resistivity',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const mant = rng.pick([1.6, 2.0, 2.5, 4.0, 5.0, 8.0]);
    const exp = rng.pick([-8, -7]);
    const rho = mant * 10 ** exp;
    const sigma = 1 / rho;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} measures the resistivity of a metal sample as $${mant.toFixed(1)}\\times10^{${exp}}$ Ω m. What is its conductivity?`,
      hints: ['Conductivity is the reciprocal of resistivity.'],
      working: [
        { title: 'Formula', text: '$\\sigma = \\dfrac{1}{\\rho}$' },
        { title: 'Substitute', text: `$\\sigma = \\dfrac{1}{${mant.toFixed(1)}\\times10^{${exp}}}$` },
        { title: 'Answer', text: `$\\sigma = ${show(sigma, 3).tex}\\,\\text{S m}^{-1}$` },
      ],
      explanation: 'A good conductor has a small resistivity and so a large conductivity; σ is measured in siemens per metre.',
      exact: sigma,
      sig: 3,
      unit: 'S/m',
      unitChoices: ['S/m', 'Ω m', 'Ω'],
      errors: [{ value: rho, mistake: 'Gave the resistivity back', why: 'Conductivity is 1/ρ, the reciprocal.', misconceptionId: 'conductivity-is-resistivity' }],
    });
  },
  verify: (q) => {
    const [rho] = readNumbers(q.prompt);
    return agrees(q, 1 / rho!);
  },
};

export const ohmTemplates = [ohmVIR, wireResistance, stretchedWire, conductivity] as Template[];
