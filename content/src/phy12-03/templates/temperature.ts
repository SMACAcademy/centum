import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, NAMES, agrees, n, numeric, readNumbers, show } from './kit';

/** Temperature dependence of resistance (concept `temperature`): R_T = R₀[1 + α(T − T₀)]. α is always stated. */

export const tempResistance: Template<NumericQuestion> = {
  id: `${CHAPTER}.temp-resistance`,
  chapterId: CHAPTER,
  conceptId: 'temperature',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const aMant = rng.pick([2.0, 3.0, 4.0, 5.0]);
    const alpha = aMant * 1e-3;
    const R0 = rng.pick([10, 20, 25, 40, 50]);
    const T = rng.pick([70, 100, 120, 170, 220]);
    const R = R0 * (1 + alpha * (T - 20));
    return numeric({
      prompt: `A metal coil has a resistance of ${R0} Ω at 20 °C. Its temperature coefficient of resistance is $${aMant.toFixed(1)}\\times10^{-3}$ per °C. What is its resistance at ${T} °C?`,
      hints: ['Use R = R₀[1 + α(T − T₀)] with T₀ = 20 °C.', `The rise in temperature is ${T - 20} °C.`],
      working: [
        { title: 'Formula', text: '$R_T = R_0[1 + \\alpha(T - T_0)]$' },
        { title: 'Substitute', text: `$R_T = ${R0}[1 + ${aMant.toFixed(1)}\\times10^{-3}\\times(${T} - 20)]$` },
        { title: 'Answer', text: `$R_T = ${show(R, 3).tex}\\,\\Omega$` },
      ],
      explanation: 'For a metal the resistance rises in proportion to the rise in temperature above the reference.',
      exact: R,
      sig: 3,
      unit: 'Ω',
      errors: [
        { value: R0 * (1 + alpha * T), mistake: 'Used the temperature instead of the rise', why: 'The formula needs T − T₀, the change from the reference temperature.', misconceptionId: 'alpha-temperature-only' },
        { value: R0 * alpha * (T - 20), mistake: 'Gave only the increase', why: 'R₀α(T − T₀) is the increase; add R₀ to get the new resistance.', misconceptionId: 'alpha-change-only' },
      ],
    });
  },
  verify: (q) => {
    const [R0, , a, T] = readNumbers(q.prompt);
    return agrees(q, R0! * (1 + a! * (T! - 20)));
  },
};

export const tempAlpha: Template<NumericQuestion> = {
  id: `${CHAPTER}.temp-alpha`,
  chapterId: CHAPTER,
  conceptId: 'temperature',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const R1 = rng.pick([20, 25, 40, 50]);
    const alpha = rng.pick([2.0, 2.5, 4.0, 5.0]) * 1e-3;
    const dT = rng.pick([50, 80, 100, 125]);
    const T1 = rng.pick([20, 25, 27]);
    const T2 = T1 + dT;
    // The exact answer comes from the printed reading, so the learner can reproduce it.
    const R2 = Number(n(R1 * (1 + alpha * dT), 2));
    const exact = (R2 - R1) / (R1 * dT);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} measures a wire’s resistance as ${R1} Ω at ${T1} °C and ${n(R2, 2)} Ω at ${T2} °C. Taking ${T1} °C as the reference, find the temperature coefficient of resistance.`,
      hints: ['R₂ = R₁[1 + α(T₂ − T₁)].', 'Rearrange: α = (R₂ − R₁)/(R₁(T₂ − T₁)).'],
      working: [
        { title: 'Formula', text: '$\\alpha = \\dfrac{R_2 - R_1}{R_1(T_2 - T_1)}$' },
        { title: 'Substitute', text: `$\\alpha = \\dfrac{${n(R2, 2)} - ${R1}}{${R1}\\times(${T2} - ${T1})}$` },
        { title: 'Answer', text: `$\\alpha = ${show(exact, 2).tex}\\,{}^\\circ\\text{C}^{-1}$` },
      ],
      explanation: 'α is the fractional change in resistance for each degree, measured against the reference resistance.',
      exact,
      sig: 2,
      unit: '/°C',
      errors: [
        { value: (R2 - R1) / (R2 * dT), mistake: 'Divided by the final resistance', why: 'α is measured against the resistance at the reference temperature, R₁.', misconceptionId: 'alpha-reference' },
        { value: (R2 - R1) / dT, mistake: 'Left out R₁', why: 'Without dividing by R₁ the answer is in ohms per degree, not per degree.', misconceptionId: 'alpha-units' },
      ],
    });
  },
  verify: (q) => {
    const [R1, T1, R2, T2] = readNumbers(q.prompt);
    return agrees(q, (R2! - R1!) / (R1! * (T2! - T1!)));
  },
};

export const tempFindT: Template<NumericQuestion> = {
  id: `${CHAPTER}.temp-find-t`,
  chapterId: CHAPTER,
  conceptId: 'temperature',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 2,
  marks: 3,
  generate(rng) {
    const R0 = rng.pick([20, 40, 50, 80]);
    const aMant = rng.pick([2.0, 4.0, 5.0]);
    const alpha = aMant * 1e-3;
    // A motor coil of a pure metal, run hot: rises of up to 150 °C (rulings-1 R1-05).
    const dT = rng.pick([50, 75, 100, 150]);
    const R = Number(n(R0 * (1 + alpha * dT), 2));
    const T = 20 + (R / R0 - 1) / alpha;
    return numeric({
      prompt: `The coil of an electric motor has a resistance of ${R0} Ω at 20 °C. Its metal has a temperature coefficient of resistance of $${aMant.toFixed(1)}\\times10^{-3}$ per °C. After a long run the coil’s resistance is ${n(R, 2)} Ω. Find the temperature of the coil.`,
      hints: ['R = R₀[1 + α(T − T₀)]: solve for T − T₀ first.', 'Then add the reference temperature, 20 °C.'],
      working: [
        { title: 'Rise', text: `$T - 20 = \\dfrac{R/R_0 - 1}{\\alpha} = \\dfrac{${n(R, 2)}/${R0} - 1}{${aMant.toFixed(1)}\\times10^{-3}} = ${dT}$` },
        { title: 'Answer', text: `$T = ${show(T, 3).tex}\\,{}^\\circ\\text{C}$` },
      ],
      explanation: 'The formula gives the rise above the reference; the temperature itself is the reference plus the rise.',
      exact: T,
      sig: 3,
      unit: '°C',
      errors: [{ value: dT, mistake: 'Gave the rise as the temperature', why: 'T − T₀ is the rise; add T₀ = 20 °C.', misconceptionId: 'forgot-reference-temperature' }],
    });
  },
  verify: (q) => {
    const [R0, , a, R] = readNumbers(q.prompt);
    return agrees(q, 20 + (R! / R0! - 1) / a!);
  },
};

export const temperatureTemplates = [tempResistance, tempAlpha, tempFindT] as Template[];
