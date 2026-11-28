import type { CommonError, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { emfFromFlux } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { ALL, CHAPTER, MU0, MU0_LINE, NAMES, agrees, chosen, giveIn, loopCentreField, mcq, n, numeric, readNumbers, show, simpson, solenoidFieldPerNI } from './kit';
import { VOLT_FACTOR, voltUnit } from './faraday';

/**
 * Mutual and self-inductance (concepts `mutual-inductance` and `self-inductance`). Two routes stand in for the
 * textbook formulas in verify: emfs and flux linkages from @centum/em-sim emfFromFlux on the linkage MI(t) or LI(t)
 * (integrated with Simpson's rule where a change of linkage is asked), and inductances of solenoids and coils from
 * Biot–Savart fields (fieldOfSolenoid, fieldOfLoop) as flux linkage per ampere, never μ₀N²A/l.
 */

/** An inductance in H from 1 H up, mH from 0.1 mH, otherwise µH. */
export function henryUnit(L: number): { value: number; unit: 'H' | 'mH' | 'µH' } {
  if (L >= 1) return { value: L, unit: 'H' };
  if (L >= 1e-4) return { value: L * 1e3, unit: 'mH' };
  return { value: L * 1e6, unit: 'µH' };
}
export const HENRY_FACTOR: Record<string, number> = { H: 1, mH: 1e3, 'µH': 1e6 };
/** The inductance printed in a prompt ("… 40 mH" or "… 1.2 H"), in henry. */
const printedHenry = (value: number, prompt: string) => (prompt.includes(`${n(value)} mH`) ? value * 1e-3 : value);

const STEPS = [
  [0, 4],
  [2, 8],
  [6, 1],
  [5, 0],
  [1, 6],
  [3, 0],
  [0, 2],
] as const;
const INDUCTANCES = [
  [20, 'mH'],
  [40, 'mH'],
  [50, 'mH'],
  [80, 'mH'],
  [120, 'mH'],
  [250, 'mH'],
  [0.2, 'H'],
  [0.5, 'H'],
  [1.2, 'H'],
  [2.5, 'H'],
] as const;
const ramp = (I1: number, I2: number, dt: number) => (t: number) => I1 + ((I2 - I1) * t) / dt;

export const mutualEmf: Template<NumericQuestion> = {
  id: `${CHAPTER}.mutual-emf`,
  chapterId: CHAPTER,
  conceptId: 'mutual-inductance',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: ALL,
  version: 1,
  marks: 1,
  generate(rng) {
    const [Mv, Mu] = rng.pick(INDUCTANCES);
    const M = Mu === 'mH' ? Mv * 1e-3 : Mv;
    const [I1, I2] = rng.pick(STEPS);
    const dt = rng.pick([0.02, 0.05, 0.1, 0.2, 0.4]);
    const emf = (M * Math.abs(I2 - I1)) / dt;
    const { value, unit } = voltUnit(emf);
    const f = VOLT_FACTOR[unit]!;
    return numeric({
      prompt: `Two coils sit side by side with a mutual inductance of ${n(Mv)} ${Mu}. The current in one of them is changed steadily from ${I1} A to ${I2} A in ${n(dt)} s. Find the size of the emf induced in the other coil.`,
      conventions: [giveIn(unit)],
      hints: ['ε₂ = M dI₁/dt.', 'The current changes by the same amount every second, so dI/dt = ΔI/Δt.'],
      working: [
        { title: 'Rate of change of current', text: `$\\dfrac{\\Delta I}{\\Delta t} = \\dfrac{${Math.abs(I2 - I1)}}{${n(dt)}} = ${show(Math.abs(I2 - I1) / dt, 3).tex}\\,\\text{A/s}$` },
        { title: 'Emf', text: `$|\\varepsilon_2| = M\\dfrac{\\Delta I}{\\Delta t} = ${show(M, 3).tex}\\,\\text{H}\\times${show(Math.abs(I2 - I1) / dt, 3).tex}\\,\\text{A/s}$` },
        { title: 'Answer', text: `$|\\varepsilon_2| = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'A steady current in one coil induces nothing in the other; only a changing one does.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: M * Math.abs(I2 - I1) * f, mistake: 'Gave M ΔI, the change of flux linkage', why: 'The emf is the rate of change of flux linkage: divide by the time.', misconceptionId: 'linkage-vs-emf' },
        ...(I2 !== 0 ? [{ value: ((M * I2) / dt) * f, mistake: 'Used the final current instead of its change', why: 'Only the change of current changes the flux.', misconceptionId: 'mutual-no-rate' }] : []),
        ...(Mu === 'mH' ? [{ value: value * 1e3, mistake: 'Left M in mH', why: '1 mH = 10⁻³ H.', misconceptionId: 'm-mh-unconverted' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [Mv, I1, I2, dt] = readNumbers(q.prompt);
    const M = printedHenry(Mv!, q.prompt);
    const I = ramp(I1!, I2!, dt!);
    return agrees(q, Math.abs(emfFromFlux((t) => M * I(t), dt! / 2)) * VOLT_FACTOR[q.unit]!);
  },
};

export const mutualFlux: Template<NumericQuestion> = {
  id: `${CHAPTER}.mutual-flux`,
  chapterId: CHAPTER,
  conceptId: 'mutual-inductance',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: ALL,
  version: 1,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const M = rng.pick([0.2, 0.4, 0.6, 0.8, 1.2, 2.5]);
      const I = rng.pick([2, 3, 5, 8, 10, 12]);
      const dt = rng.pick([0.1, 0.2, 0.4, 0.5]);
      const change = M * I;
      return numeric({
        prompt: `Two coils have a mutual inductance of ${n(M)} H. The current in the first coil rises from 0 to ${I} A in ${n(dt)} s. By how much does the flux linkage of the second coil change?`,
        conventions: [giveIn('Wb')],
        hints: ['The flux linkage of the second coil is N₂Φ₂ = M I₁.', 'So its change is M ΔI₁, whatever the time taken.'],
        working: [
          { title: 'Formula', text: '$\\Delta(N_2\\Phi_2) = M\\,\\Delta I_1$' },
          { title: 'Substitute', text: `$\\Delta(N_2\\Phi_2) = ${n(M)}\\times${I}$` },
          { title: 'Answer', text: `$\\Delta(N_2\\Phi_2) = ${show(change, 3).tex}\\,\\text{Wb}$` },
        ],
        explanation: 'The time matters for the emf (the rate of change) but not for the change of flux linkage itself.',
        exact: change,
        sig: 3,
        unit: 'Wb',
        errors: [{ value: change / dt, mistake: 'Divided by the time', why: 'That is the average emf in volts; the change of flux linkage is M ΔI.', misconceptionId: 'linkage-vs-emf' }],
      });
    }
    const N = rng.pick([50, 100, 200, 250, 400]);
    const phi = rng.pick([0.2, 0.4, 0.5, 0.8, 1.5, 2]);
    const I = rng.pick([2, 4, 5, 8]);
    const M = (N * phi * 1e-3) / I;
    const { value, unit } = henryUnit(M);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} passes a current of ${I} A through coil P and measures a flux of ${n(phi)} mWb through each of the ${N} turns of a nearby coil Q. Find the mutual inductance of the pair.`,
      conventions: [giveIn(unit)],
      hints: ['M is the flux linkage of one coil per ampere in the other: M = N_QΦ_Q/I_P.', 'Count every turn of Q.'],
      working: [
        { title: 'Flux linkage of Q', text: `$N_Q\\Phi_Q = ${N}\\times${n(phi)}\\times10^{-3} = ${show(N * phi * 1e-3, 3).tex}\\,\\text{Wb}$` },
        { title: 'Mutual inductance', text: `$M = \\dfrac{N_Q\\Phi_Q}{I_P} = \\dfrac{${show(N * phi * 1e-3, 3).tex}}{${I}}$` },
        { title: 'Answer', text: `$M = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'The same M gives the flux linkage of P per ampere in Q: M₁₂ = M₂₁.',
      exact: value,
      sig: 3,
      unit,
      errors: [{ value: value / N, mistake: 'Used the flux through one turn', why: 'M is defined by the flux linkage NΦ, not Φ.', misconceptionId: 'mutual-flux-per-turn' }],
    });
  },
  // A change of flux linkage as −∫ε dt, with the current rising smoothly (Simpson's rule over emfFromFlux); M as the
  // emf per unit rate of change of current, from a linkage growing in step with a ramped current.
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (q.unit === 'Wb') {
      const [M, , I, dt] = nums;
      const current = (t: number) => (I! * (1 - Math.cos((Math.PI * Math.min(Math.max(t, 0), dt!)) / dt!))) / 2;
      return agrees(q, Math.abs(simpson((t) => emfFromFlux((s) => M! * current(s), t, dt! / 1000), 0, dt!, 60)), 1e-6);
    }
    const [I, phi, N] = nums;
    const linkagePerSecond = Math.abs(emfFromFlux((t) => N! * phi! * 1e-3 * (1 + t), 0));
    return agrees(q, (linkagePerSecond / I!) * HENRY_FACTOR[q.unit]!);
  },
};

export const mutualSolenoids: Template<NumericQuestion> = {
  id: `${CHAPTER}.mutual-solenoids`,
  chapterId: CHAPTER,
  conceptId: 'mutual-inductance',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: ALL,
  version: 1,
  marks: 3,
  generate(rng) {
    const lcm = rng.pick([20, 25, 40, 50, 80]);
    const N1 = rng.pick([200, 400, 500, 1000]);
    const N2 = rng.pick([100, 200, 300, 500]);
    const A1 = rng.pick([2, 4, 5, 8, 10]);
    const A2 = A1 * rng.pick([2, 3, 4]);
    const l = lcm / 100;
    const M = (MU0 * N1 * N2 * A1 * 1e-4) / l;
    const askEmf = rng.bool();
    const rate = rng.pick([50, 100, 200, 500]);
    const setup = `Two long coaxial solenoids are each ${lcm} cm long. The inner one has ${N1} turns and a cross-section of ${A1} cm²; the outer one has ${N2} turns and a cross-section of ${A2} cm².`;
    const common = {
      conventions: [] as string[],
      hints: ['A current I₁ in the inner solenoid makes B = μ₀(N₁/l)I₁ inside it, and almost none outside it.', 'So the outer solenoid links that field only over the inner cross-section A₁: M = μ₀N₁N₂A₁/l.'],
      explanation: 'The flux both coils share is confined to the inner cross-section, so the outer area does not enter. Working the other way round, from a current in the outer solenoid, gives the same M.',
    };
    const Mw = [
      { title: 'Field inside the inner solenoid', text: `$B_1 = \\mu_0\\dfrac{N_1}{l}I_1 = 4\\pi\\times10^{-7}\\times\\dfrac{${N1}}{${n(l)}}I_1$` },
      { title: 'Flux linkage of the outer solenoid', text: `$N_2\\Phi_2 = N_2B_1A_1$, so $M = \\dfrac{\\mu_0N_1N_2A_1}{l} = \\dfrac{4\\pi\\times10^{-7}\\times${N1}\\times${N2}\\times${A1}\\times10^{-4}}{${n(l)}}$` },
      { title: 'Mutual inductance', text: `$M = ${show(M, 3).tex}\\,\\text{H}$` },
    ];
    if (!askEmf) {
      const { value, unit } = henryUnit(M);
      return numeric({
        ...common,
        prompt: `${setup} Find their mutual inductance.`,
        conventions: [MU0_LINE, giveIn(unit)],
        working: Mw,
        exact: value,
        sig: 3,
        unit,
        errors: [
          { value: (value * A2) / A1, mistake: 'Used the outer cross-section', why: 'The field of the inner solenoid is confined to its own cross-section, so the shared flux uses A₁.', misconceptionId: 'mutual-uses-outer-area' },
          { value: value * l * l, mistake: 'Put total turns in place of turns per metre', why: 'M = μ₀n₁n₂A₁l with n = N/l, which is μ₀N₁N₂A₁/l.', misconceptionId: 'mutual-n-total' },
        ],
      });
    }
    const emf = M * rate;
    const { value, unit } = voltUnit(emf);
    return numeric({
      ...common,
      prompt: `${setup} The current in the inner solenoid is changing at ${rate} A/s. Find the size of the emf induced in the outer solenoid.`,
      conventions: [MU0_LINE, giveIn(unit)],
      working: [...Mw, { title: 'Emf', text: `$|\\varepsilon_2| = M\\dfrac{dI_1}{dt} = ${show(M, 3).tex}\\times${rate} = ${show(value, 3).tex}\\,\\text{${unit}}$` }],
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: (value * A2) / A1, mistake: 'Used the outer cross-section', why: 'The shared flux is confined to the inner solenoid’s cross-section A₁.', misconceptionId: 'mutual-uses-outer-area' },
        { value: value * l * l, mistake: 'Put total turns in place of turns per metre', why: 'n = N/l: M = μ₀N₁N₂A₁/l.', misconceptionId: 'mutual-n-total' },
      ],
    });
  },
  // The inner solenoid's field per ampere from Biot–Savart, linked by the outer one's N₂ turns over A₁.
  verify: (q) => {
    const [lcm, N1, A1, N2, , rate] = readNumbers(q.prompt);
    const M = solenoidFieldPerNI() * (N1! / (lcm! / 100)) * A1! * 1e-4 * N2!;
    if (rate === undefined) return agrees(q, M * HENRY_FACTOR[q.unit]!, 2e-3);
    return agrees(q, Math.abs(emfFromFlux((t) => M * rate * t, 0.5)) * VOLT_FACTOR[q.unit]!, 2e-3);
  },
};

export const coaxialCoils: Template<NumericQuestion> = {
  id: `${CHAPTER}.coaxial-coils`,
  chapterId: CHAPTER,
  conceptId: 'mutual-inductance',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: ALL,
  version: 1,
  marks: 2,
  generate(rng) {
    const N1 = rng.pick([10, 20, 50]);
    const N2 = rng.pick([100, 200, 500]);
    const r1 = rng.pick([1, 1.5, 2]);
    const r2 = rng.pick([10, 15, 20, 25]);
    const M = (MU0 * N1 * N2 * Math.PI * (r1 / 100) ** 2) / (2 * (r2 / 100));
    const { value, unit } = henryUnit(M);
    return numeric({
      prompt: `A small flat coil of ${N1} turns and radius ${n(r1)} cm sits at the centre of a large flat coil of ${N2} turns and radius ${r2} cm, in the same plane and with the same centre. Taking the field of the large coil to be uniform over the small one, find their mutual inductance.`,
      conventions: [MU0_LINE, 'Take π² = 9.87.', giveIn(unit)],
      hints: ['A current I₂ in the large coil makes B = μ₀N₂I₂/2r₂ at its centre.', 'The small coil links N₁Bπr₁² of it: M = N₁Φ₁/I₂.'],
      working: [
        { title: 'Field at the centre', text: `$B_2 = \\dfrac{\\mu_0N_2I_2}{2r_2}$` },
        { title: 'Flux linkage of the small coil', text: `$N_1\\Phi_1 = N_1\\pi r_1^2\\dfrac{\\mu_0N_2I_2}{2r_2}$, so $M = \\dfrac{\\mu_0N_1N_2\\pi r_1^2}{2r_2}$` },
        { title: 'Substitute', text: `$M = \\dfrac{4\\pi\\times10^{-7}\\times${N1}\\times${N2}\\times\\pi\\times(${n(r1 / 100, 4)})^2}{2\\times${n(r2 / 100)}}$` },
        { title: 'Answer', text: `$M = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'It is easy to find the flux of the large coil through the small one; the reverse would be hard, but M₁₂ = M₂₁ makes it unnecessary.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: value / (r1 / 100), mistake: 'Used πr₁ for the area', why: 'The area of the small coil is πr₁².', misconceptionId: 'mutual-radius-not-squared' },
        { value: (value * r2) / r1, mistake: 'Used the small radius for the large coil’s field', why: 'The field at the centre of the large coil is μ₀N₂I/2r₂, with its own radius.', misconceptionId: 'coaxial-field-wrong-radius' },
        { value: 2 * value, mistake: 'Took the field at the centre as μ₀NI/r', why: 'At the centre of a circular coil B = μ₀NI/2r.', misconceptionId: 'loop-field-no-half' },
      ],
    });
  },
  // The large coil's field at its centre by Biot–Savart (fieldOfLoop, N₂ turns as N₂ amperes in one loop).
  verify: (q) => {
    const [N1, r1, N2, r2] = readNumbers(q.prompt);
    const M = loopCentreField(N2!, r2! / 100) * N1! * Math.PI * (r1! / 100) ** 2;
    return agrees(q, M * HENRY_FACTOR[q.unit]!, 1e-6);
  },
};

export const selfEmf: Template<NumericQuestion> = {
  id: `${CHAPTER}.self-emf`,
  chapterId: CHAPTER,
  conceptId: 'self-inductance',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: ALL,
  version: 1,
  marks: 1,
  generate(rng) {
    const [Lv, Lu] = rng.pick(INDUCTANCES);
    const L = Lu === 'mH' ? Lv * 1e-3 : Lv;
    const [I1, I2] = rng.pick(STEPS);
    const dt = rng.pick([0.02, 0.05, 0.1, 0.2, 0.4]);
    const emf = (L * Math.abs(I2 - I1)) / dt;
    const { value, unit } = voltUnit(emf);
    const f = VOLT_FACTOR[unit]!;
    return numeric({
      prompt: `The current through a coil of self-inductance ${n(Lv)} ${Lu} is changed steadily from ${I1} A to ${I2} A in ${n(dt)} s. Find the size of the emf induced in the coil.`,
      conventions: [giveIn(unit)],
      hints: ['ε = −L dI/dt: the emf depends on how fast the current changes.', 'For a steady change, dI/dt = ΔI/Δt.'],
      working: [
        { title: 'Formula', text: '$|\\varepsilon| = L\\dfrac{\\Delta I}{\\Delta t}$' },
        { title: 'Substitute', text: `$|\\varepsilon| = ${show(L, 3).tex}\\,\\text{H}\\times\\dfrac{${Math.abs(I2 - I1)}\\,\\text{A}}{${n(dt)}\\,\\text{s}}$` },
        { title: 'Answer', text: `$|\\varepsilon| = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: `The emf acts ${I2 > I1 ? 'against the current, opposing its rise' : 'along the current, opposing its fall'}: self-inductance resists any change of current, like inertia.`,
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: L * Math.max(I1, I2) * f, mistake: 'Used L × I', why: 'The self-induced emf is L times the rate of change of the current, not L times the current.', misconceptionId: 'emf-l-times-i' },
        ...(Lu === 'mH' ? [{ value: value * 1e3, mistake: 'Left L in mH', why: '1 mH = 10⁻³ H.', misconceptionId: 'l-mh-unconverted' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [Lv, I1, I2, dt] = readNumbers(q.prompt);
    const L = printedHenry(Lv!, q.prompt);
    const I = ramp(I1!, I2!, dt!);
    return agrees(q, Math.abs(emfFromFlux((t) => L * I(t), dt! / 2)) * VOLT_FACTOR[q.unit]!);
  },
};

export const selfFindL: Template<NumericQuestion> = {
  id: `${CHAPTER}.self-find-l`,
  chapterId: CHAPTER,
  conceptId: 'self-inductance',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: ALL,
  version: 1,
  marks: 2,
  generate(rng) {
    const [Lv, Lu] = rng.pick(INDUCTANCES);
    const L = Lu === 'mH' ? Lv * 1e-3 : Lv;
    const [I1, I2] = rng.pick(STEPS);
    const dt = rng.pick([0.01, 0.02, 0.05, 0.1, 0.2]);
    const E = (L * Math.abs(I2 - I1)) / dt;
    // The printed emf must be exact to three figures, so the answer is exactly the chosen L.
    if (Number(E.toPrecision(3)) !== Number(E.toPrecision(12)) || E < 0.1 || E > 2000) return null;
    const { value, unit } = henryUnit(L);
    const f = HENRY_FACTOR[unit]!;
    const Ifinal = Math.max(I1, I2);
    return numeric({
      prompt: `When the current in a coil changes steadily from ${I1} A to ${I2} A in ${n(dt)} s, an emf of ${n(E)} V is induced in it. Find the self-inductance of the coil.`,
      conventions: [giveIn(unit)],
      hints: ['|ε| = L ΔI/Δt.', 'So L = |ε| Δt/ΔI.'],
      working: [
        { title: 'Formula', text: '$L = \\dfrac{|\\varepsilon|\\,\\Delta t}{\\Delta I}$' },
        { title: 'Substitute', text: `$L = \\dfrac{${n(E)}\\times${n(dt)}}{${Math.abs(I2 - I1)}}$` },
        { title: 'Answer', text: `$L = ${show(L, 3).tex}\\,\\text{H} = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'One henry is the self-inductance in which a current changing at 1 A/s induces 1 V.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: (E / Ifinal) * f, mistake: 'Divided the emf by the current', why: 'L is the emf per unit rate of change of current: divide by ΔI/Δt.', misconceptionId: 'l-from-current' },
        { value: (Math.abs(I2 - I1) / (E * dt)) * f, mistake: 'Turned the ratio upside down', why: 'L = ε Δt/ΔI; a bigger emf for the same change means a bigger L.', misconceptionId: 'l-inverted' },
      ],
    });
  },
  // The answer as an inductance: its linkage L·I(t) must give back the printed emf (emfFromFlux).
  verify: (q) => {
    const [I1, I2, dt, E] = readNumbers(q.prompt);
    const L = q.exact! / HENRY_FACTOR[q.unit]!;
    const I = ramp(I1!, I2!, dt!);
    return agrees(q, q.exact!) && Math.abs(Math.abs(emfFromFlux((t) => L * I(t), dt! / 2)) - E!) <= 1e-9 * E!;
  },
};

export const solenoidL: Template<NumericQuestion> = {
  id: `${CHAPTER}.solenoid-l`,
  chapterId: CHAPTER,
  conceptId: 'self-inductance',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: ALL,
  version: 1,
  marks: 2,
  generate(rng) {
    const lcm = rng.pick([20, 25, 40, 50]);
    const N = rng.pick([200, 300, 400, 500, 1000]);
    const A = rng.pick([2, 4, 5, 8, 10]);
    const core = rng.bool(0.35);
    const mu = core ? rng.pick([50, 100, 200, 400]) : 1;
    const l = lcm / 100;
    const L = (mu * MU0 * N * N * A * 1e-4) / l;
    const { value, unit } = henryUnit(L);
    const f = HENRY_FACTOR[unit]!;
    return numeric({
      prompt: `A solenoid ${lcm} cm long has ${N} turns wound evenly on a ${core ? `soft-iron core of relative permeability ${mu}` : 'hollow tube (air inside)'}, with a cross-sectional area of ${A} cm². Treating it as a long solenoid, find its self-inductance.`,
      conventions: [MU0_LINE, giveIn(unit)],
      hints: ['A current I gives B = μᵣμ₀(N/l)I inside, through every one of the N turns.', 'L = NΦ/I = μᵣμ₀N²A/l.'],
      working: [
        { title: 'Flux linkage per ampere', text: `$L = \\dfrac{N\\Phi}{I} = \\dfrac{\\mu_r\\mu_0N^2A}{l}$` },
        { title: 'Substitute', text: `$L = \\dfrac{${core ? `${mu}\\times` : ''}4\\pi\\times10^{-7}\\times${N}^2\\times${A}\\times10^{-4}}{${n(l)}}$` },
        { title: 'Answer', text: `$L = ${show(L, 3).tex}\\,\\text{H} = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'L depends only on the geometry and the core, never on the current: double the turns on the same length and L is four times as large.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: value / N, mistake: 'Used N instead of N²', why: 'More turns make a stronger field and link it more times: L grows as N².', misconceptionId: 'l-linear-n' },
        { value: value * l * l, mistake: 'Used n²Al with n as the total turns', why: 'n in μ₀n²Al is turns per metre, N/l.', misconceptionId: 'l-n-per-length' },
        { value: value * 1e4, mistake: 'Left the area in cm²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'l-area-cm2' },
        ...(core ? [{ value: (L / mu) * f, mistake: 'Left out the core', why: 'A core of relative permeability μᵣ multiplies L by μᵣ.', misconceptionId: 'l-no-core' }] : []),
      ],
    });
  },
  // The solenoid's own field per ampere by Biot–Savart, linked by all N turns over its area (and μᵣ for the core).
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [lcm, N] = nums;
    const core = q.prompt.includes('relative permeability');
    const mu = core ? nums[2]! : 1;
    const A = core ? nums[3]! : nums[2]!;
    const L = mu * solenoidFieldPerNI() * (N! / (lcm! / 100)) * A * 1e-4 * N!;
    return agrees(q, L * HENRY_FACTOR[q.unit]!, 2e-3);
  },
};

const SCALINGS = [
  { id: 'turns', text: (k: number) => `the number of turns is made ${k} times as large, wound evenly over the same length and on the same tube` },
  { id: 'stretch', text: (k: number) => `it is stretched to ${k} times its length, with the same turns on the same tube` },
  { id: 'core', text: (mu: number) => `the same winding is slid onto a core of relative permeability ${mu}` },
  { id: 'current', text: (k: number) => `the current through it is made ${k} times as large` },
] as const;

export const lScaling: Template<NumericQuestion> = {
  id: `${CHAPTER}.l-scaling`,
  chapterId: CHAPTER,
  conceptId: 'self-inductance',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: ALL,
  version: 1,
  marks: 1,
  generate(rng) {
    const L0 = rng.pick([2, 5, 8, 12, 20, 40]);
    const s = rng.pick(SCALINGS);
    const k = s.id === 'core' ? rng.pick([50, 100, 200]) : rng.pick([2, 3]);
    const L = s.id === 'turns' ? L0 * k * k : s.id === 'stretch' ? L0 / k : s.id === 'core' ? L0 * k : L0;
    const errors: CommonError<number>[] =
      s.id === 'turns'
        ? [{ value: L0 * k, mistake: 'Took L proportional to N', why: 'More turns on the same length raise both the field and the number of turns it links: L ∝ N².', misconceptionId: 'l-linear-n' }]
        : s.id === 'stretch'
          ? [{ value: L0 * k, mistake: 'Took L to grow with the length', why: 'With the same N, a longer solenoid has fewer turns per metre: L = μ₀N²A/l falls as l grows.', misconceptionId: 'l-n-per-length' }]
          : s.id === 'core'
            ? [{ value: L0, mistake: 'Left out the core', why: 'The core multiplies the field, and so L, by μᵣ.', misconceptionId: 'l-no-core' }]
            : [
                { value: L0 * k, mistake: 'Took L to grow with the current', why: 'L = NΦ/I: the flux grows with the current in the same proportion, so L is unchanged.', misconceptionId: 'l-depends-current' },
                { value: L0 * k * k, mistake: 'Took L to grow with the square of the current', why: 'It is the energy ½LI² that grows as I²; L itself depends only on the coil.', misconceptionId: 'l-depends-current' },
              ];
    return numeric({
      prompt: `A long air-cored solenoid has a self-inductance of ${L0} mH. Find its self-inductance when ${s.text(k)}.`,
      conventions: [giveIn('mH')],
      hints: ['For a long solenoid L = μᵣμ₀N²A/l.', 'Ask which of N, A, l and μᵣ change.'],
      working: [
        { title: 'Formula', text: '$L = \\dfrac{\\mu_r\\mu_0N^2A}{l}$' },
        { title: 'What changes', text: s.id === 'turns' ? `$N \\to ${k}N$, so $L \\to ${k * k}L$` : s.id === 'stretch' ? `$l \\to ${k}l$, so $L \\to L/${k}$` : s.id === 'core' ? `$\\mu_r: 1 \\to ${k}$, so $L \\to ${k}L$` : 'Nothing in the formula depends on the current: L is unchanged' },
        { title: 'Answer', text: `$L = ${show(L, 3).tex}\\,\\text{mH}$` },
      ],
      explanation: 'Inductance is a property of the coil (its turns, size and core), as capacitance is of a capacitor.',
      exact: L,
      sig: 3,
      unit: 'mH',
      errors,
    });
  },
  // A base solenoid's inductance by Biot–Savart, and the changed one's, scale the printed L₀.
  verify: (q) => {
    const [L0, k] = readNumbers(q.prompt);
    const b = solenoidFieldPerNI();
    const L = (N: number, l: number, A: number, mu: number) => mu * b * (N / l) * A * N;
    const base = L(400, 0.5, 4e-4, 1);
    const p = q.prompt;
    const changed = p.includes('number of turns') ? L(400 * k!, 0.5, 4e-4, 1) : p.includes('stretched') ? L(400, 0.5 * k!, 4e-4, 1) : p.includes('relative permeability') ? L(400, 0.5, 4e-4, k!) : L(400, 0.5, 4e-4, 1);
    return agrees(q, (L0! * changed) / base, 1e-9);
  },
};

const AGAINST = 'Against the current';
const ALONG = 'Along the current';
const ZERO = 'There is no self-induced emf';
const PROP = 'Against the current, and in proportion to the current';

const CHANGES = [
  { text: 'The switch in a circuit with a large coil has just been closed, and the current is still growing.', rising: true },
  { text: 'The current through a coil is being increased steadily by a variable supply.', rising: true },
  { text: 'The switch has just been opened, and the current in a large coil is dying away.', rising: false },
  { text: 'The current through a coil is being reduced steadily by a variable supply.', rising: false },
] as const;

export const backEmfSense: Template<McqQuestion> = {
  id: `${CHAPTER}.back-emf-sense`,
  chapterId: CHAPTER,
  conceptId: 'self-inductance',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: ALL,
  version: 1,
  marks: 1,
  generate(rng) {
    const c = rng.pick(CHANGES);
    return mcq(rng, {
      prompt: `${c.text} Compared with the direction of the current in the coil, which way does the self-induced emf act?`,
      conventions: ['Current means conventional current.'],
      hints: ['The self-induced emf opposes the change of current, not the current itself.', c.rising ? 'A growing current is held back.' : 'A falling current is kept going.'],
      working: [
        { title: 'Change', text: `The current is ${c.rising ? 'rising' : 'falling'}, so the coil’s own flux linkage LI is ${c.rising ? 'rising' : 'falling'}.` },
        { title: 'Lenz', text: c.rising ? 'The emf opposes the rise: it acts against the current (a back emf).' : 'The emf opposes the fall: it acts along the current, trying to keep it flowing.' },
      ],
      explanation: c.rising ? 'That is why the current in a coil cannot jump to its final value at once.' : 'That is why breaking the circuit of a large coil can make a spark at the switch: the emf keeps the current going across the gap.',
      correct: c.rising ? AGAINST : ALONG,
      errors: [
        c.rising
          ? { value: ALONG, mistake: 'Made the emf help the change', why: 'An emf that helped a rising current would make it run away, creating energy from nothing.', misconceptionId: 'back-emf-helps-change', key: true }
          : { value: AGAINST, mistake: 'Took the back emf to oppose the current always', why: 'It opposes the change: when the current falls, it acts along the current.', misconceptionId: 'back-emf-opposes-current', key: true },
        { value: ZERO, mistake: 'Looked for a magnet or a second coil', why: 'A coil’s own changing current changes its own flux, and induces an emf in itself.', misconceptionId: 'self-needs-outside' },
        { value: PROP, mistake: 'Linked the emf to the current instead of its change', why: 'ε = −L dI/dt: a steady current, however large, induces nothing.', misconceptionId: 'emf-l-times-i' },
      ],
    });
  },
  // The sign of emfFromFlux on the linkage L·I(t), for a positive current rising or falling, against the current's sign.
  verify: (q) => {
    const rising = q.prompt.includes('growing') || q.prompt.includes('increased');
    const I = (t: number) => (rising ? 1 + 2 * t : 3 - 2 * t);
    const emf = emfFromFlux((t) => 0.5 * I(t), 0.5);
    if (emf === 0) return chosen(q) === ZERO;
    return chosen(q) === (Math.sign(emf) === Math.sign(I(0.5)) ? ALONG : AGAINST);
  },
};

export const inductanceTemplates = [mutualEmf, mutualFlux, mutualSolenoids, coaxialCoils, selfEmf, selfFindL, solenoidL, lScaling, backEmfSense] as Template[];
