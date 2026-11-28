import type { NumericQuestion } from '@centum/content-schema';
import { emfFromFlux } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { ADV, CALC, CHAPTER, ENTRANCE, agrees, cosDeg, giveIn, n, numeric, readNumbers, rk4, show, sinDeg } from './kit';
import { VOLT_FACTOR, voltUnit } from './faraday';

/**
 * The extras outside the CBSE list for this chapter: LR circuits (concept `lr-circuits`, JEE Advanced only, not in
 * the reprint) and the AC generator (concept `ac-generator`, NCERT 6.8, tagged for JEE and NEET; CBSE teaches it in
 * XII-7, so it never reaches a CBSE level here). Verify integrates L di/dt = E − iR by RK4 for the LR items, and
 * differentiates the generator's flux linkage NBA cos ωt numerically, never using the closed forms.
 */

const ampUnit = (I: number) => (Math.abs(I) >= 1 ? { value: I, unit: 'A' } : { value: I * 1e3, unit: 'mA' });
const AMP: Record<string, number> = { A: 1, mA: 1e3 };

export const lrGrowth: Template<NumericQuestion> = {
  id: `${CHAPTER}.lr-growth`,
  chapterId: CHAPTER,
  conceptId: 'lr-circuits',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ADV,
  version: 2,
  marks: 4,
  generate(rng) {
    const LmH = rng.pick([50, 100, 200, 400, 500]);
    const R = rng.pick([5, 10, 20, 25, 50]);
    const E = rng.pick([6, 10, 12, 20, 24]);
    const tms = rng.pick([2, 5, 10, 20]);
    const tau = LmH / R; // ms
    const x = tms / tau;
    if (x < 0.1 || x > 4) return null;
    const grow = rng.bool();
    const final = E / R;
    const i = grow ? final * (1 - Math.exp(-x)) : final * Math.exp(-x);
    const { value, unit } = ampUnit(i);
    const k = AMP[unit]!;
    const prompt = grow
      ? `A coil of inductance ${LmH} mH and resistance ${R} Ω is connected through a switch to a battery of emf ${E} V and negligible internal resistance. Find the current ${tms} ms after the switch is closed.`
      : `A coil of inductance ${LmH} mH and resistance ${R} Ω carries the steady current of a ${E} V battery of negligible internal resistance. The battery is then removed and the coil’s ends are joined at the same instant. Find the current ${tms} ms later.`;
    return numeric({
      prompt,
      conventions: [CALC, giveIn(unit)],
      hints: ['The time constant is τ = L/R.', grow ? 'Growing: i = (E/R)(1 − e^{−t/τ}).' : 'Decaying: i = (E/R) e^{−t/τ}.'],
      working: [
        { title: 'Time constant', text: `$\\tau = \\dfrac{L}{R} = \\dfrac{${n(LmH / 1000)}}{${R}} = ${show(tau, 3).tex}\\,\\text{ms}$` },
        { title: 'Final (or starting) current', text: `$\\dfrac{E}{R} = \\dfrac{${E}}{${R}} = ${show(final, 3).tex}\\,\\text{A}$` },
        { title: 'Current', text: grow ? `$i = ${show(final, 3).tex}\\left(1 - e^{-${n(x, 4)}}\\right)$` : `$i = ${show(final, 3).tex}\\,e^{-${n(x, 4)}}$` },
        { title: 'Answer', text: `$i = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'The coil’s back emf slows every change: the current approaches its new value exponentially, getting 63% of the way in each time constant.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: (grow ? final * Math.exp(-x) : final * (1 - Math.exp(-x))) * k, mistake: grow ? 'Used the decay formula' : 'Used the growth formula', why: grow ? 'A current switched on grows: i = (E/R)(1 − e^{−t/τ}).' : 'A current switched off decays: i = I₀e^{−t/τ}.', misconceptionId: 'lr-decay-form' },
        ...(grow ? [{ value: final * k, mistake: 'Took the final current at once', why: 'The back emf stops the current jumping: it only approaches E/R.', misconceptionId: 'lr-instant' }] : []),
        { value: (grow ? final * (1 - Math.exp(-(tms / 1000) * (LmH / 1000) / R)) : final * Math.exp(-(tms / 1000) * (LmH / 1000) / R)) * k, mistake: 'Took the time constant as R/L', why: 'τ = L/R: a larger inductance slows the change.', misconceptionId: 'tau-rl' },
      ],
    });
  },
  // RK4 on L di/dt = E − iR (with E = 0 after the battery is removed), never the exponential.
  verify: (q) => {
    const [LmH, R, E, tms] = readNumbers(q.prompt);
    const t = tms! / 1000;
    const L = LmH! / 1000;
    const grow = q.prompt.includes('switch is closed');
    const i = grow ? rk4((_s, y) => (E! - y * R!) / L, 0, t) : rk4((_s, y) => (-y * R!) / L, E! / R!, t);
    return agrees(q, i * AMP[q.unit]!, 1e-8);
  },
};

export const lrTimeConstant: Template<NumericQuestion> = {
  id: `${CHAPTER}.lr-time-constant`,
  chapterId: CHAPTER,
  conceptId: 'lr-circuits',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ADV,
  version: 1,
  marks: 2,
  generate(rng) {
    const LmH = rng.pick([20, 50, 100, 150, 300, 600]);
    const R = rng.pick([4, 5, 10, 12, 20, 30]);
    const E = rng.pick([6, 12, 24]);
    const tau = LmH / R; // ms
    const half = rng.bool();
    const answer = half ? tau * Math.LN2 : tau;
    return numeric({
      prompt: half
        ? `A coil of inductance ${LmH} mH and resistance ${R} Ω is switched across a ${E} V battery of negligible internal resistance. How long does the current take to reach half its final value?`
        : `A coil of inductance ${LmH} mH and resistance ${R} Ω is switched across a ${E} V battery of negligible internal resistance. Find the time constant of the circuit.`,
      conventions: [CALC, giveIn('ms')],
      hints: ['τ = L/R; with L in mH and R in Ω, τ comes out in ms.', half ? 'Half the final value: 1 − e^{−t/τ} = ½, so t = τ ln 2.' : 'In one time constant the current reaches 1 − 1/e, about 63%, of its final value.'],
      working: [
        { title: 'Time constant', text: `$\\tau = \\dfrac{L}{R} = \\dfrac{${LmH}\\,\\text{mH}}{${R}\\,\\Omega} = ${show(tau, 3).tex}\\,\\text{ms}$` },
        ...(half ? [{ title: 'Half the final current', text: `$t = \\tau\\ln 2 = ${show(tau, 3).tex}\\times0.693 = ${show(answer, 3).tex}\\,\\text{ms}$` }] : []),
      ],
      explanation: 'The time constant does not depend on the battery: E sets the final current, L/R the pace of the approach.',
      exact: answer,
      sig: 3,
      unit: 'ms',
      errors: half
        ? [
            { value: tau, mistake: 'Took half the final value at one time constant', why: 'In τ the current reaches 63% of its final value; half takes τ ln 2 ≈ 0.69τ.', misconceptionId: 'half-is-tau' },
            { value: (R / LmH) * Math.LN2 * 1000, mistake: 'Took the time constant as R/L', why: 'τ = L/R.', misconceptionId: 'tau-rl' },
          ]
        : [{ value: R / (LmH / 1000), mistake: 'Took the time constant as R/L', why: 'τ = L/R: a larger inductance slows the change.', misconceptionId: 'tau-rl' }],
    });
  },
  // RK4 on L di/dt = E − iR, and bisection for the moment the current reaches half (or 1 − 1/e) of E/R.
  verify: (q) => {
    const [LmH, R, E] = readNumbers(q.prompt);
    const L = LmH! / 1000;
    const final = E! / R!;
    const target = q.prompt.includes('half') ? 0.5 * final : (1 - Math.exp(-1)) * final;
    const at = (t: number) => rk4((_s, y) => (E! - y * R!) / L, 0, t, 1000);
    let lo = 0;
    let hi = (2 * L) / R!;
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      if (at(mid) < target) lo = mid;
      else hi = mid;
    }
    return agrees(q, ((lo + hi) / 2) * 1000, 1e-7);
  },
};

export const generatorPeak: Template<NumericQuestion> = {
  id: `${CHAPTER}.generator-peak`,
  chapterId: CHAPTER,
  conceptId: 'ac-generator',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 1,
  generate(rng) {
    const N = rng.pick([50, 100, 200, 500]);
    const A = rng.pick([50, 100, 200, 400]);
    const B = rng.pick([0.05, 0.1, 0.2, 0.4]);
    const nu = rng.pick([5, 10, 25, 50]);
    const w = 2 * Math.PI * nu;
    const peak = N * B * A * 1e-4 * w;
    const { value, unit } = voltUnit(peak);
    const f = VOLT_FACTOR[unit]!;
    return numeric({
      prompt: `The coil of a simple AC generator has ${N} turns, each of area ${A} cm², and spins at ${nu} revolutions per second about an axis perpendicular to a uniform magnetic field of ${n(B)} T. Find the peak emf.`,
      conventions: [giveIn(unit)],
      hints: ['Φ = NBA cos ωt, so ε = NBAω sin ωt.', 'The peak is NBAω, with ω = 2πν.'],
      working: [
        { title: 'Angular speed', text: `$\\omega = 2\\pi\\nu = 2\\pi\\times${nu} = ${show(w, 4).tex}\\,\\text{rad/s}$` },
        { title: 'Peak emf', text: `$\\varepsilon_0 = NBA\\omega = ${N}\\times${n(B)}\\times${A}\\times10^{-4}\\times${show(w, 4).tex}$` },
        { title: 'Answer', text: `$\\varepsilon_0 = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'The emf peaks when the coil’s plane lies along the field: the flux through it is then zero, but changing fastest.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: N * B * A * 1e-4 * nu * f, mistake: 'Used ν in place of ω', why: 'ω = 2πν in rad/s.', misconceptionId: 'gen-nu-for-omega' },
        { value: value / N, mistake: 'Left out the number of turns', why: 'Each of the N turns adds the same emf.', misconceptionId: 'gen-no-n' },
      ],
    });
  },
  // The flux linkage NBA cos ωt differentiated numerically, a quarter of a turn after the coil faces the field.
  verify: (q) => {
    const [N, A, nu, B] = readNumbers(q.prompt);
    const w = 2 * Math.PI * nu!;
    const e = emfFromFlux((t) => N! * B! * A! * 1e-4 * Math.cos(w * t), 1 / (4 * nu!));
    return agrees(q, Math.abs(e) * VOLT_FACTOR[q.unit]!, 1e-7);
  },
};

export const generatorInstant: Template<NumericQuestion> = {
  id: `${CHAPTER}.generator-instant`,
  chapterId: CHAPTER,
  conceptId: 'ac-generator',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    const N = rng.pick([50, 100, 200, 500]);
    const A = rng.pick([50, 100, 200, 400]);
    const B = rng.pick([0.05, 0.1, 0.2, 0.4]);
    const w = rng.pick([50, 100, 150, 200, 314]);
    const theta = rng.pick([30, 60, 90]);
    const peak = N * B * A * 1e-4 * w;
    const emf = peak * sinDeg(theta);
    const { value, unit } = voltUnit(emf);
    const f = VOLT_FACTOR[unit]!;
    return numeric({
      prompt: `A generator coil of ${N} turns, each of area ${A} cm², turns at ${w} rad/s in a uniform magnetic field of ${n(B)} T, about an axis perpendicular to the field. Find the emf at the instant the normal to the coil makes ${theta}° with the field.`,
      conventions: [CALC, giveIn(unit)],
      hints: ['With θ = ωt between the normal and the field, Φ = NBA cos θ.', 'ε = −dΦ/dt = NBAω sin θ.'],
      working: [
        { title: 'Peak', text: `$\\varepsilon_0 = NBA\\omega = ${N}\\times${n(B)}\\times${A}\\times10^{-4}\\times${w} = ${show(peak, 3).tex}\\,\\text{V}$` },
        { title: 'At the angle', text: `$\\varepsilon = \\varepsilon_0\\sin ${theta}^\\circ$` },
        { title: 'Answer', text: `$\\varepsilon = ${show(value, 3).tex}\\,\\text{${unit}}$` },
      ],
      explanation: 'At θ = 0 the coil faces the field: the flux is greatest but momentarily not changing, so the emf is zero.',
      exact: value,
      sig: 3,
      unit,
      errors: [
        { value: peak * cosDeg(theta) * f, mistake: 'Used cos θ', why: 'The flux goes as cos θ, so its rate of change, the emf, goes as sin θ.', misconceptionId: 'gen-cos' },
        ...(theta !== 90 ? [{ value: peak * f, mistake: 'Gave the peak emf', why: 'The emf reaches NBAω only when the plane of the coil lies along the field (θ = 90°).', misconceptionId: 'gen-peak-always' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [N, A, w, B, theta] = readNumbers(q.prompt);
    const e = emfFromFlux((t) => N! * B! * A! * 1e-4 * Math.cos(w! * t), (theta! * Math.PI) / 180 / w!);
    return agrees(q, Math.abs(e) * VOLT_FACTOR[q.unit]!, 1e-7);
  },
};

export const extraTemplates = [lrGrowth, lrTimeConstant, generatorPeak, generatorInstant] as Template[];
