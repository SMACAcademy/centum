import type { NumericQuestion } from '@centum/content-schema';
import { emfFromFlux } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { ALL, CHAPTER, MU0, MU0_LINE, NAMES, agrees, giveIn, n, numeric, readNumbers, show, simpson, solenoidFieldPerNI } from './kit';

/**
 * Energy stored in an inductor (concept `inductor-energy`). Verify never uses ½LI²: it builds the current up from 0
 * on a ramp and adds the work done against the back emf, ∫ I |ε| dt, with ε from @centum/em-sim emfFromFlux on the
 * flux linkage LI(t) (Simpson's rule); a solenoid's L comes from its Biot–Savart field.
 */

/** An energy in J from 1 J up, mJ from 0.1 mJ, otherwise µJ. */
const jouleUnit = (U: number): { value: number; unit: 'J' | 'mJ' | 'µJ' } => (U >= 1 ? { value: U, unit: 'J' } : U >= 1e-4 ? { value: U * 1e3, unit: 'mJ' } : { value: U * 1e6, unit: 'µJ' });
const JOULE_FACTOR: Record<string, number> = { J: 1, mJ: 1e3, 'µJ': 1e6 };

/** The work done against the back emf in raising the current of an inductance L from 0 to I on a steady ramp. */
export function workToBuild(L: number, I: number): number {
  const T = 1;
  const current = (t: number) => (I * t) / T;
  return simpson((t) => current(t) * Math.abs(emfFromFlux((s) => L * current(s), t)), 0, T, 20);
}

const INDUCTORS = [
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
const henry = (v: number, prompt: string) => (prompt.includes(`${n(v)} mH`) ? v * 1e-3 : v);

export const inductorEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.inductor-energy`,
  chapterId: CHAPTER,
  conceptId: 'inductor-energy',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: ALL,
  version: 1,
  marks: 1,
  generate(rng) {
    const [Lv, Lu] = rng.pick(INDUCTORS);
    const L = Lu === 'mH' ? Lv * 1e-3 : Lv;
    const I = rng.pick([2, 3, 4, 5, 6, 10]);
    const U = 0.5 * L * I * I;
    const { value, unit } = jouleUnit(U);
    const f = JOULE_FACTOR[unit]!;
    return numeric({
      prompt: `A coil of self-inductance ${n(Lv)} ${Lu} carries a steady current of ${I} A. Find the energy stored in its magnetic field.`,
      conventions: [giveIn(unit)],
      hints: ['Building the current up takes work against the back emf: ∫ L I dI from 0 to I.', 'U = ½LI², with L in henry.'],
      working: [
        { title: 'Formula', text: '$U = \\tfrac12 LI^2$' },
        { title: 'Substitute', text: `$U = \\tfrac12\\times${show(L, 3).tex}\\,\\text{H}\\times(${I}\\,\\text{A})^2$` },
        { title: 'Answer', text: `$U = ${show(U, 3).tex}\\,\\text{J} = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'Like ½mv² for a moving mass: L plays the part of inertia and I of the speed.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: 2 * value, mistake: 'Left out the half', why: 'The back emf grows with the current from 0, so the average push is half: U = ½LI².', misconceptionId: 'energy-no-half' },
        { value: 0.5 * L * I * f, mistake: 'Used I instead of I²', why: 'Both the back emf and the charge moved grow with I: U = ½LI².', misconceptionId: 'energy-linear-i' },
      ],
    });
  },
  verify: (q) => {
    const [Lv, I] = readNumbers(q.prompt);
    return agrees(q, workToBuild(henry(Lv!, q.prompt), I!) * JOULE_FACTOR[q.unit]!, 1e-8);
  },
};

export const energyCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.energy-current`,
  chapterId: CHAPTER,
  conceptId: 'inductor-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: ALL,
  version: 1,
  marks: 2,
  generate(rng) {
    const [Lv, Lu] = rng.pick(INDUCTORS);
    const L = Lu === 'mH' ? Lv * 1e-3 : Lv;
    const I = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const U = 0.5 * L * I * I;
    // The printed energy must be exact to three figures, so the answer is exactly the chosen I or L.
    if (Number(U.toPrecision(3)) !== Number(U.toPrecision(12))) return null;
    const who = rng.pick(NAMES);
    if (rng.bool()) {
      return numeric({
        prompt: `${who} finds that a coil of self-inductance ${n(Lv)} ${Lu} stores ${n(U, 4)} J in its magnetic field. What steady current is it carrying?`,
        conventions: [giveIn('A')],
        hints: ['U = ½LI², so I² = 2U/L.', 'Take the square root, with L in henry.'],
        working: [
          { title: 'Rearrange', text: '$I = \\sqrt{\\dfrac{2U}{L}}$' },
          { title: 'Substitute', text: `$I = \\sqrt{\\dfrac{2\\times${n(U, 4)}}{${show(L, 3).tex}}} = \\sqrt{${n((2 * U) / L, 4)}}$` },
          { title: 'Answer', text: `$I = ${show(I, 3).tex}\\,\\text{A}$` },
        ],
        explanation: 'The energy goes as the square of the current: half the current, a quarter of the energy.',
        exact: I,
        sig: 3,
        unit: 'A',
        errors: [
          { value: (2 * U) / L, mistake: 'Forgot the square root', why: '2U/L is I², not I.', misconceptionId: 'energy-sqrt-missed' },
          { value: Math.sqrt(U / L), mistake: 'Left out the half', why: 'U = ½LI², so I = √(2U/L).', misconceptionId: 'energy-no-half' },
        ],
      });
    }
    const { value, unit } = L >= 1 ? { value: L, unit: 'H' } : { value: L * 1e3, unit: 'mH' };
    const f = unit === 'H' ? 1 : 1e3;
    return numeric({
      prompt: `${who} finds that a coil carrying a steady current of ${I} A stores ${n(U, 4)} J in its magnetic field. Find the self-inductance of the coil.`,
      conventions: [giveIn(unit)],
      hints: ['U = ½LI², so L = 2U/I².'],
      working: [
        { title: 'Rearrange', text: '$L = \\dfrac{2U}{I^2}$' },
        { title: 'Substitute', text: `$L = \\dfrac{2\\times${n(U, 4)}}{${I}^2}$` },
        { title: 'Answer', text: `$L = ${show(L, 3).tex}\\,\\text{H} = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'One henry carrying one ampere stores half a joule.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: (U / (I * I)) * f, mistake: 'Left out the half', why: 'U = ½LI², so L = 2U/I².', misconceptionId: 'energy-no-half' },
        { value: ((2 * U) / I) * f, mistake: 'Divided by I instead of I²', why: 'The energy goes as I².', misconceptionId: 'energy-linear-i' },
      ],
    });
  },
  // The answer, put back in as an inductance or a current, must store the printed energy (work against the back emf).
  verify: (q) => {
    if (q.unit === 'A') {
      const [Lv, U] = readNumbers(q.prompt);
      return agrees(q, q.exact!) && Math.abs(workToBuild(henry(Lv!, q.prompt), q.exact!) - U!) <= 1e-8 * U!;
    }
    const [I, U] = readNumbers(q.prompt);
    const L = q.unit === 'H' ? q.exact! : q.exact! * 1e-3;
    return agrees(q, q.exact!) && Math.abs(workToBuild(L, I!) - U!) <= 1e-8 * U!;
  },
};

export const solenoidEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.solenoid-energy`,
  chapterId: CHAPTER,
  conceptId: 'inductor-energy',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: ALL,
  version: 1,
  marks: 3,
  generate(rng) {
    const lcm = rng.pick([20, 25, 40, 50]);
    const N = rng.pick([200, 400, 500, 1000]);
    const A = rng.pick([2, 4, 5, 8, 10]);
    const I = rng.pick([1, 2, 3, 4, 5]);
    const l = lcm / 100;
    const L = (MU0 * N * N * A * 1e-4) / l;
    const U = 0.5 * L * I * I;
    const { value, unit } = jouleUnit(U);
    const f = JOULE_FACTOR[unit]!;
    return numeric({
      prompt: `An air-cored solenoid ${lcm} cm long has ${N} turns and a cross-sectional area of ${A} cm². Treating it as a long solenoid, find the energy stored in its magnetic field when it carries a steady current of ${I} A.`,
      conventions: [MU0_LINE, giveIn(unit)],
      hints: ['First the self-inductance: L = μ₀N²A/l.', 'Then U = ½LI².'],
      working: [
        { title: 'Self-inductance', text: `$L = \\dfrac{\\mu_0N^2A}{l} = \\dfrac{4\\pi\\times10^{-7}\\times${N}^2\\times${A}\\times10^{-4}}{${n(l)}} = ${show(L, 3).tex}\\,\\text{H}$` },
        { title: 'Energy', text: `$U = \\tfrac12LI^2 = \\tfrac12\\times${show(L, 3).tex}\\times${I}^2$` },
        { title: 'Answer', text: `$U = ${show(U, 3).tex}\\,\\text{J} = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'The energy sits in the field inside the solenoid, B²/2μ₀ in each cubic metre of its volume Al.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: 2 * value, mistake: 'Left out the half', why: 'U = ½LI².', misconceptionId: 'energy-no-half' },
        { value: value / N, mistake: 'Used μ₀NA/l for L', why: 'The field μ₀NI/l threads all N turns: L = μ₀N²A/l.', misconceptionId: 'energy-l-wrong' },
        { value: 0.5 * L * I * f, mistake: 'Used I instead of I²', why: 'U = ½LI².', misconceptionId: 'energy-linear-i' },
      ],
    });
  },
  // L from the solenoid's Biot–Savart field, then the work done against its back emf.
  verify: (q) => {
    const [lcm, N, A, I] = readNumbers(q.prompt);
    const L = solenoidFieldPerNI() * (N! / (lcm! / 100)) * A! * 1e-4 * N!;
    return agrees(q, workToBuild(L, I!) * JOULE_FACTOR[q.unit]!, 2e-3);
  },
};

export const energyTemplates = [inductorEnergy, energyCurrent, solenoidEnergy] as Template[];
