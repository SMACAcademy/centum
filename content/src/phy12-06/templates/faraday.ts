import type { GraphFigure, NumericQuestion } from '@centum/content-schema';
import { emfFromFlux } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { ALL, CALC, CBSE, CHAPTER, ENTRANCE, MU0, MU0_LINE, NAMES, agrees, giveIn, n, numeric, readNumbers, show, simpson, solenoidFieldPerNI } from './kit';

/**
 * Faraday's law (concept `faraday-law`): emf from a changing field, a turning coil, a flux–time graph and a solenoid,
 * the induced current, and the charge that flows. Every verify differentiates a flux linkage numerically with
 * @centum/em-sim emfFromFlux (and integrates it where an average or a charge is asked), never N ΔΦ/Δt.
 */

/** A voltage in the unit a learner would use: V from 1 V up, otherwise mV (µV below 0.1 mV). */
export function voltUnit(V: number): { value: number; unit: 'V' | 'mV' | 'µV' } {
  const a = Math.abs(V);
  if (a >= 1) return { value: V, unit: 'V' };
  if (a >= 1e-4) return { value: V * 1e3, unit: 'mV' };
  return { value: V * 1e6, unit: 'µV' };
}
export const VOLT_FACTOR: Record<string, number> = { V: 1, mV: 1e3, 'µV': 1e6 };
const ampUnit = (I: number): { value: number; unit: 'A' | 'mA' } => (Math.abs(I) >= 1 ? { value: I, unit: 'A' } : { value: I * 1e3, unit: 'mA' });
const AMP_FACTOR: Record<string, number> = { A: 1, mA: 1e3 };

/** Coils whose emf from a steady change of field lands between 10 mV and 60 V. */
export const emfFieldChange: Template<NumericQuestion> = {
  id: `${CHAPTER}.emf-field-change`,
  chapterId: CHAPTER,
  conceptId: 'faraday-law',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const N = rng.pick([50, 100, 200, 250, 500]);
    const A = rng.pick([20, 40, 50, 80, 100]);
    const [B1, B2] = rng.pick([
      [0.2, 0.5],
      [0.1, 0.4],
      [0.6, 0.2],
      [0.5, 0.1],
      [0.3, 0.8],
      [0.8, 0.3],
    ] as const);
    const dt = rng.pick([0.05, 0.1, 0.2, 0.25, 0.4, 0.5]);
    const V = (N * A * 1e-4 * Math.abs(B2 - B1)) / dt;
    const { value, unit } = voltUnit(V);
    const f = VOLT_FACTOR[unit]!;
    const rising = B2 > B1;
    return numeric({
      prompt: `A coil of ${N} turns, each of area ${A} cm², lies with its plane perpendicular to a uniform magnetic field. The field is ${rising ? 'raised' : 'lowered'} steadily from ${n(B1)} T to ${n(B2)} T in ${n(dt)} s. Find the size of the emf induced in the coil.`,
      conventions: [giveIn(unit)],
      hints: ['Faraday’s law: ε = N ΔΦ/Δt, with Φ = BA for a field along the normal.', 'Only the change of field counts: ΔΦ = A ΔB.'],
      working: [
        { title: 'Change of flux per turn', text: `$\\Delta\\Phi = A\\,\\Delta B = ${A}\\times10^{-4}\\times${n(Math.abs(B2 - B1))} = ${show(A * 1e-4 * Math.abs(B2 - B1), 3).tex}\\,\\text{Wb}$` },
        { title: 'Formula', text: '$|\\varepsilon| = N\\dfrac{\\Delta\\Phi}{\\Delta t}$' },
        { title: 'Substitute', text: `$|\\varepsilon| = ${N}\\times\\dfrac{${show(A * 1e-4 * Math.abs(B2 - B1), 3).tex}}{${n(dt)}}$` },
        { title: 'Answer', text: `$|\\varepsilon| = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'The emf depends on how fast the flux linkage changes, not on how large it is.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: value / N, mistake: 'Left out the number of turns', why: 'Every turn has the same emf, and they add in series: ε = N dΦ/dt.', misconceptionId: 'emf-no-n' },
        { value: N * A * 1e-4 * Math.abs(B2 - B1) * dt * f, mistake: 'Multiplied by the time', why: 'The emf is a rate: divide the change of flux linkage by the time.', misconceptionId: 'emf-times-t' },
        { value: ((N * A * 1e-4 * B2) / dt) * f, mistake: 'Used the final field instead of the change', why: 'Only the change of flux, A(B₂ − B₁), induces an emf.', misconceptionId: 'final-flux-only' },
        { value: value * 1e4, mistake: 'Left the area in cm²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'emf-area-cm2' },
      ],
    });
  },
  verify: (q) => {
    const [N, A, B1, B2, dt] = readNumbers(q.prompt);
    const linkage = (t: number) => N! * A! * 1e-4 * (B1! + ((B2! - B1!) * t) / dt!);
    return agrees(q, Math.abs(emfFromFlux(linkage, dt! / 2)) * VOLT_FACTOR[q.unit]!);
  },
};

export const emfCurrent: Template<NumericQuestion> = {
  id: `${CHAPTER}.emf-current`,
  chapterId: CHAPTER,
  conceptId: 'faraday-law',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const N = rng.pick([20, 50, 100, 200]);
    const A = rng.pick([25, 40, 50, 80, 100]);
    const R = rng.pick([2, 4, 5, 8, 10]);
    const B = rng.pick([0.1, 0.2, 0.4, 0.5, 0.6]);
    const dt = rng.pick([0.1, 0.2, 0.25, 0.5]);
    const emf = (N * A * 1e-4 * B) / dt;
    const I = emf / R;
    const { value, unit } = ampUnit(I);
    const f = AMP_FACTOR[unit]!;
    return numeric({
      prompt: `A coil of ${N} turns and area ${A} cm² has a resistance of ${R} Ω, and its ends are joined. Its plane is perpendicular to a uniform magnetic field of ${n(B)} T, which falls steadily to zero in ${n(dt)} s. Find the current induced in the coil while the field is falling.`,
      conventions: [giveIn(unit)],
      hints: ['First the emf: ε = N ΔΦ/Δt with ΔΦ = BA.', 'Then the current: I = ε/R.'],
      working: [
        { title: 'Emf', text: `$\\varepsilon = N\\dfrac{BA}{\\Delta t} = \\dfrac{${N}\\times${n(B)}\\times${A}\\times10^{-4}}{${n(dt)}} = ${show(emf, 3).tex}\\,\\text{V}$` },
        { title: 'Current', text: `$I = \\dfrac{\\varepsilon}{R} = \\dfrac{${show(emf, 3).tex}}{${R}}$` },
        { title: 'Answer', text: `$I = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'The induced emf drives a current round the closed coil exactly as a cell of that emf would.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: emf * f, mistake: 'Gave the emf, not the current', why: 'The current is the emf divided by the resistance of the circuit.', misconceptionId: 'current-no-r' },
        { value: emf * R * f, mistake: 'Multiplied by the resistance', why: 'I = ε/R: a larger resistance gives a smaller current.', misconceptionId: 'current-no-r' },
        { value: value / N, mistake: 'Left out the number of turns', why: 'ε = N ΔΦ/Δt: each of the N turns contributes.', misconceptionId: 'emf-no-n' },
      ],
    });
  },
  verify: (q) => {
    const [N, A, R, B, dt] = readNumbers(q.prompt);
    const linkage = (t: number) => N! * A! * 1e-4 * B! * (1 - t / dt!);
    return agrees(q, (Math.abs(emfFromFlux(linkage, dt! / 2)) / R!) * AMP_FACTOR[q.unit]!);
  },
};

export const emfRotate: Template<NumericQuestion> = {
  id: `${CHAPTER}.emf-rotate`,
  chapterId: CHAPTER,
  conceptId: 'faraday-law',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const N = rng.pick([50, 100, 200, 250]);
    const A = rng.pick([50, 100, 200, 400]);
    const B = rng.pick([0.05, 0.1, 0.2, 0.4, 0.5]);
    const turn = rng.pick([90, 180] as const);
    const dt = rng.pick([0.05, 0.1, 0.2, 0.25, 0.5]);
    const change = turn === 180 ? 2 * B * A * 1e-4 : B * A * 1e-4;
    const emf = (N * change) / dt;
    const { value, unit } = voltUnit(emf);
    const f = VOLT_FACTOR[unit]!;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} holds a coil of ${N} turns, each of area ${A} cm², with its plane perpendicular to a uniform magnetic field of ${n(B)} T, and turns it through ${turn}° ${turn === 90 ? '(so that its plane ends up along the field)' : '(so that it faces the field the other way round)'} in ${n(dt)} s. Find the average emf induced in the coil during the turn.`,
      conventions: [giveIn(unit)],
      hints: ['Φ = BA cos θ, with θ between B and the normal: work out the flux at the start and at the end.', turn === 180 ? 'Turned right round, the flux goes from +BA to −BA.' : 'Edge on to the field, the flux is zero.'],
      working: [
        { title: 'Flux per turn', text: `Start: $\\Phi_1 = BA = ${show(B * A * 1e-4, 3).tex}\\,\\text{Wb}$; end: $\\Phi_2 = BA\\cos ${turn}^\\circ = ${turn === 180 ? `-${show(B * A * 1e-4, 3).tex}` : '0'}\\,\\text{Wb}$` },
        { title: 'Change', text: `$|\\Delta\\Phi| = ${show(change, 3).tex}\\,\\text{Wb}$` },
        { title: 'Average emf', text: `$\\varepsilon = N\\dfrac{|\\Delta\\Phi|}{\\Delta t} = \\dfrac{${N}\\times${show(change, 3).tex}}{${n(dt)}} = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'Turning a coil changes the angle in BA cos θ. The emf at each instant depends on how fast it is turned; the average over the turn is the total change of flux linkage over the time.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        ...(turn === 180 ? [{ value: value / 2, mistake: 'Took the change of flux as BA', why: 'The flux goes from +BA to −BA, a change of 2BA.', misconceptionId: 'flip-no-double' }] : []),
        { value: value / N, mistake: 'Left out the number of turns', why: 'ε = N ΔΦ/Δt.', misconceptionId: 'emf-no-n' },
        { value: N * change * dt * f, mistake: 'Multiplied by the time', why: 'The emf is the rate of change: divide by the time.', misconceptionId: 'emf-times-t' },
        { value: value * 1e4, mistake: 'Left the area in cm²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'emf-area-cm2' },
      ],
    });
  },
  // The average emf as the time average of the instantaneous emf of a coil turned at a steady rate (Simpson's rule
  // over emfFromFlux), not as the change of flux over the time.
  verify: (q) => {
    const [N, A, B, turn, dt] = readNumbers(q.prompt);
    const rate = (turn! * Math.PI) / 180 / dt!;
    const linkage = (t: number) => N! * B! * A! * 1e-4 * Math.cos(rate * t);
    const average = simpson((t) => emfFromFlux(linkage, t), 0, dt!, 40) / dt!;
    return agrees(q, Math.abs(average) * VOLT_FACTOR[q.unit]!, 1e-6);
  },
};

/** A piecewise-linear flux: 0 → P (mWb) over 0..t1, steady to t2, back to 0 at t3 (seconds). */
const GRAPH_TIMES = [
  [1, 2, 4],
  [1, 3, 4],
  [2, 3, 5],
  [2, 4, 5],
  [2, 3, 7],
  [3, 4, 5],
  [1, 2, 6],
  [3, 5, 6],
] as const;

export const emfGraph: Template<NumericQuestion> = {
  id: `${CHAPTER}.emf-graph`,
  chapterId: CHAPTER,
  conceptId: 'faraday-law',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const [t1, t2, t3] = rng.pick(GRAPH_TIMES);
    const P = rng.pick([4, 6, 8, 10, 12]);
    const N = rng.pick([50, 100, 200, 400]);
    const rise = rng.bool();
    const [a, b] = rise ? [0, t1] : [t2, t3];
    const emf = (N * P * 1e-3) / (b - a);
    const { value, unit } = voltUnit(emf);
    const f = VOLT_FACTOR[unit]!;
    const figure: GraphFigure = {
      type: 'graph',
      xLabel: 't',
      yLabel: 'Φ (one turn)',
      xUnit: 's',
      yUnit: 'mWb',
      x: [0, t3 + 1],
      y: [0, P + 2],
      series: [
        {
          label: 'Flux through one turn',
          points: [
            [0, 0],
            [t1, P],
            [t2, P],
            [t3, 0],
            [t3 + 1, 0],
          ],
          style: 'solid',
        },
      ],
      ariaSummary: `Flux through one turn against time: it rises steadily from 0 at 0 s to ${P} mWb at ${t1} s, stays at ${P} mWb until ${t2} s, falls steadily to 0 at ${t3} s and then stays at 0.`,
      gridStep: [1, 2],
    };
    return numeric({
      prompt: `The flux through each turn of a coil of ${N} turns changes with time as the graph shows. Find the size of the emf induced in the coil between t = ${a} s and t = ${b} s.`,
      figure,
      conventions: [giveIn(unit)],
      hints: ['The emf is N times the slope of the flux–time graph, not its height.', `Read the change of flux between ${a} s and ${b} s, and divide by the time it takes.`],
      working: [
        { title: 'Slope', text: `$\\left|\\dfrac{\\Delta\\Phi}{\\Delta t}\\right| = \\dfrac{${P}\\times10^{-3}\\,\\text{Wb}}{${b - a}\\,\\text{s}}$` },
        { title: 'Faraday’s law', text: `$|\\varepsilon| = N\\left|\\dfrac{\\Delta\\Phi}{\\Delta t}\\right| = ${N}\\times\\dfrac{${P}\\times10^{-3}}{${b - a}}$` },
        { title: 'Answer', text: `$|\\varepsilon| = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: `Where the graph is flat (between ${t1} s and ${t2} s, and after ${t3} s) the flux is steady and no emf is induced, however large the flux.`,
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: N * P * 1e-3 * f, mistake: 'Used the flux linkage instead of its rate of change', why: 'The emf is the slope of the graph times N, not the height.', misconceptionId: 'emf-from-flux' },
        ...(rise ? [] : [{ value: ((N * P * 1e-3) / b) * f, mistake: 'Divided by the time read from the origin', why: `The flux falls over ${b - a} s, from ${a} s to ${b} s: use that interval.`, misconceptionId: 'slope-wrong-part' }]),
        { value: value / N, mistake: 'Left out the number of turns', why: 'The graph shows one turn; the coil has N.', misconceptionId: 'emf-no-n' },
      ],
    });
  },
  verify: (q) => {
    const [N, a, b] = readNumbers(q.prompt);
    const pts = (q.figure as GraphFigure).series[0]!.points;
    const phi = (t: number) => {
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1]!;
        const [x1, y1] = pts[k]!;
        if (t <= x1) return (y0 + ((y1 - y0) * (t - x0)) / (x1 - x0)) * 1e-3;
      }
      return pts[pts.length - 1]![1] * 1e-3;
    };
    // The derivative is taken in the middle of the interval, with a step small enough to stay on one straight piece.
    return agrees(q, Math.abs(emfFromFlux((t) => N! * phi(t), (a! + b!) / 2, 1e-3)) * VOLT_FACTOR[q.unit]!);
  },
};

const CURRENT_STEPS = [
  [1, 3],
  [0, 5],
  [2, 6],
  [4, 1],
  [5, 0],
  [0, 2],
] as const;

export const loopInSolenoid: Template<NumericQuestion> = {
  id: `${CHAPTER}.loop-in-solenoid`,
  chapterId: CHAPTER,
  conceptId: 'faraday-law',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: ALL,
  version: 1,
  marks: 3,
  generate(rng) {
    const perCm = rng.pick([10, 20, 25, 40, 50]);
    const k = rng.pick([1, 20, 50, 100, 200]);
    const a = rng.pick([1.5, 3, 4, 5, 6]);
    const [I1, I2] = rng.pick(CURRENT_STEPS);
    const dt = rng.pick([0.05, 0.1, 0.2, 0.4]);
    const nPerM = perCm * 100;
    const rate = Math.abs(I2 - I1) / dt;
    const emf = k * MU0 * nPerM * rate * a * 1e-4;
    const { value, unit } = voltUnit(emf);
    const f = VOLT_FACTOR[unit]!;
    return numeric({
      prompt: `A long solenoid has ${perCm} turns per cm. A small coil of ${k} turn${k === 1 ? '' : 's'}, each of area ${n(a)} cm², sits inside it near the middle, with its axis along the solenoid’s axis. The current in the solenoid is changed steadily from ${I1} A to ${I2} A in ${n(dt)} s. Find the size of the emf induced in the small coil.`,
      conventions: [MU0_LINE, giveIn(unit)],
      hints: ['Inside a long solenoid B = μ₀nI, with n in turns per metre, and the field is the same across the small coil.', 'ε = k A μ₀n (ΔI/Δt) for the small coil of k turns.'],
      working: [
        { title: 'Turns per metre', text: `$n = ${perCm}\\,\\text{per cm} = ${nPerM}\\,\\text{m}^{-1}$` },
        { title: 'Rate of change of field', text: `$\\dfrac{\\Delta B}{\\Delta t} = \\mu_0 n\\dfrac{\\Delta I}{\\Delta t} = 4\\pi\\times10^{-7}\\times${nPerM}\\times\\dfrac{${Math.abs(I2 - I1)}}{${n(dt)}} = ${show(MU0 * nPerM * rate, 3).tex}\\,\\text{T s}^{-1}$` },
        { title: 'Emf', text: `$|\\varepsilon| = kA\\dfrac{\\Delta B}{\\Delta t} = ${k}\\times${n(a)}\\times10^{-4}\\times${show(MU0 * nPerM * rate, 3).tex}$` },
        { title: 'Answer', text: `$|\\varepsilon| = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'The small coil links the solenoid’s field, which changes with the solenoid’s current: this is mutual induction, ε = M dI/dt with M = μ₀nkA.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: value / 100, mistake: 'Used the turns per cm as turns per metre', why: `${perCm} turns per cm is ${nPerM} turns per metre.`, misconceptionId: 'per-cm-unconverted' },
        ...(k > 1 ? [{ value: value / k, mistake: 'Left out the turns of the small coil', why: 'Each of its turns links the same changing flux: multiply by their number.', misconceptionId: 'emf-no-n' }] : []),
        { value: value * 1e4, mistake: 'Left the area in cm²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'emf-area-cm2' },
        ...(I2 !== 0 ? [{ value: ((k * MU0 * nPerM * I2 * a * 1e-4) / dt) * f, mistake: 'Used the final current instead of the change', why: 'Only the change of current changes the flux.', misconceptionId: 'final-flux-only' }] : []),
      ],
    });
  },
  // The solenoid's field comes from a Biot–Savart sum over its turns, not from μ₀nI.
  verify: (q) => {
    const [perCm, k, a, I1, I2, dt] = readNumbers(q.prompt);
    const b = solenoidFieldPerNI();
    const linkage = (t: number) => k! * a! * 1e-4 * b * perCm! * 100 * (I1! + ((I2! - I1!) * t) / dt!);
    return agrees(q, Math.abs(emfFromFlux(linkage, dt! / 2)) * VOLT_FACTOR[q.unit]!, 2e-3);
  },
};

/** What is done to the coil, and the change of flux per turn it gives, as a multiple of BA. */
const ACTIONS = [
  { text: 'pulled right out of the field', change: 1 },
  { text: 'turned through 180° about a diameter perpendicular to the field', change: 2 },
  { text: 'left in place while the field is switched off', change: 1 },
] as const;

export const inducedCharge: Template<NumericQuestion> = {
  id: `${CHAPTER}.induced-charge`,
  chapterId: CHAPTER,
  conceptId: 'faraday-law',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const N = rng.pick([20, 50, 100, 150, 200]);
    const A = rng.pick([20, 30, 50, 80, 120]);
    const B = rng.pick([0.1, 0.2, 0.25, 0.4, 0.6]);
    const R = rng.pick([2, 4, 5, 8, 12, 20]);
    const dt = rng.pick([0.05, 0.1, 0.2, 0.5]);
    const action = rng.pick(ACTIONS);
    const dq = (N * action.change * B * A * 1e-4) / R;
    const mC = dq * 1e3;
    return numeric({
      prompt: `A closed coil of ${N} turns, area ${A} cm² and resistance ${R} Ω lies with its plane perpendicular to a uniform magnetic field of ${n(B)} T. It is ${action.text}, which takes ${n(dt)} s. Find the charge that flows round the coil.`,
      conventions: [CALC, giveIn('mC')],
      hints: ['q = ∫I dt = ∫(ε/R) dt, and ∫ε dt is the change of flux linkage.', 'So q = N ΔΦ/R, whatever the time taken.'],
      working: [
        { title: 'Change of flux linkage', text: `$N\\,\\Delta\\Phi = ${N}\\times${action.change === 2 ? '2\\times' : ''}${n(B)}\\times${A}\\times10^{-4} = ${show(N * action.change * B * A * 1e-4, 3).tex}\\,\\text{Wb}$` },
        { title: 'Charge', text: `$q = \\dfrac{N\\,\\Delta\\Phi}{R} = \\dfrac{${show(N * action.change * B * A * 1e-4, 3).tex}}{${R}}$` },
        { title: 'Answer', text: `$q = ${show(mC, 3).tex}\\,\\text{mC}$` },
      ],
      explanation: 'A faster change gives a larger current for a shorter time; the charge, N ΔΦ/R, is the same either way.',
      exact: mC,
      sig: 3,
      unit: 'mC',
      errors: [
        { value: mC / dt, mistake: 'Divided by the time', why: 'That is the average current. The charge is N ΔΦ/R and does not depend on the time.', misconceptionId: 'charge-needs-time' },
        ...(action.change === 2 ? [{ value: mC / 2, mistake: 'Took the change of flux as BA', why: 'Turned right round, the flux goes from +BA to −BA.', misconceptionId: 'flip-no-double' }] : []),
        { value: mC / N, mistake: 'Left out the number of turns', why: 'The flux linkage is NΦ.', misconceptionId: 'emf-no-n' },
      ],
    });
  },
  // The charge as ∫I dt, with the flux following a smooth (not steady) change over the time: Simpson's rule over
  // emfFromFlux. That it agrees shows the charge does not depend on how the change happens.
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [N, A, R, B] = nums;
    const dt = nums[nums.length - 1];
    const change = q.prompt.includes('180°') ? 2 : 1;
    const phi0 = N! * B! * A! * 1e-4;
    const linkage = (t: number) => phi0 - change * phi0 * (1 - Math.cos((Math.PI * Math.min(Math.max(t, 0), dt!)) / dt!)) / 2;
    const charge = Math.abs(simpson((t) => emfFromFlux(linkage, t, dt! / 1000), 0, dt!, 60) / R!);
    return agrees(q, charge * 1e3, 1e-6);
  },
};

export const faradayTemplates = [emfFieldChange, emfCurrent, emfRotate, emfGraph, loopInSolenoid, inducedCharge] as Template[];
