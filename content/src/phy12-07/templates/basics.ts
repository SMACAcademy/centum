import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { acSeries, emfFromFlux } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { roundSig } from '@centum/units';
import { CBSE, CHAPTER, NAMES, PI_NOTE, ROOT2_NOTE, agrees, mcq, n, numeric, precision, readNumbers, show } from './kit';

/**
 * Alternating voltage and current, peak and rms values, the phase in a single element, and the AC generator
 * (concepts `alternating`, `rms`, `generator`). Every value is called rms or peak in the question. `verify` measures
 * rms values by sampling (em-sim acSeries) and the generator's emf as a numerical derivative of its flux
 * (em-sim emfFromFlux), never by the formula the generator used.
 */

/** True when an answer worked with √2 = 1.414 rounds the same as the exact one, so the hand method gives the key. */
const sameByHand = (exact: number, byHand: number, sig: number) => roundSig(exact, sig) === roundSig(byHand, sig);

/** Agreement to 1e-6, for a value em-sim measured. */
const close = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * Math.max(Math.abs(a), Math.abs(b));

export const rmsPeak: Template<NumericQuestion> = {
  id: `${CHAPTER}.rms-peak`,
  chapterId: CHAPTER,
  conceptId: 'rms',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const V = rng.pick([100, 110, 120, 150, 200, 220, 230, 240]);
      const exact = V * Math.SQRT2;
      if (!sameByHand(exact, V * 1.414, 3)) return null;
      return numeric({
        prompt: `A laboratory AC supply has an rms voltage of ${V} V. What is the peak value of its voltage?`,
        conventions: [ROOT2_NOTE, precision(3)],
        hints: ['For a sinusoidal voltage, the peak value is √2 times the rms value.'],
        working: [
          { title: 'Formula', text: '$v_m = \\sqrt{2}\\,V$' },
          { title: 'Substitute', text: `$v_m = 1.414 \\times ${V}\\,\\text{V}$` },
          { title: 'Answer', text: `$v_m = ${show(exact, 3).tex}\\,\\text{V}$` },
        ],
        explanation: 'The rms value is the peak divided by √2, so the supply swings up to √2 times its rated value in each half cycle.',
        exact,
        sig: 3,
        unit: 'V',
        unitChoices: ['V', 'A', 'W'],
        errors: [
          { value: V, mistake: 'Took the rms value as the peak', why: 'The rms value is smaller than the peak: v_m = √2 V.', misconceptionId: 'rms-no-root2' },
          { value: V / Math.SQRT2, mistake: 'Divided by √2', why: 'Dividing by √2 turns a peak into an rms value; here the rms value is given, so multiply.', misconceptionId: 'rms-root2-wrong-way' },
          { value: 2 * V, mistake: 'Multiplied by 2 instead of √2', why: 'For a sine wave the ratio of peak to rms is √2, not 2.', misconceptionId: 'rms-factor-two' },
          { value: (V * Math.PI) / 2, mistake: 'Used the half-cycle average factor 2/π', why: '2/π links the peak to the mean over a half cycle; the rms value is the peak ÷ √2.', misconceptionId: 'rms-is-mean' },
        ],
      });
    }
    const I0 = rng.pick([0.5, 1.5, 2, 3, 4, 5, 6, 8, 10, 12]);
    const exact = I0 / Math.SQRT2;
    if (!sameByHand(exact, I0 * 0.707, 3)) return null;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `On an oscilloscope, ${who} sees the alternating current in a heater coil rise to a peak value of ${n(I0)} A in each half cycle. What is the rms value of the current?`,
      conventions: ['Take 1/√2 = 0.707.', precision(3)],
      hints: ['For a sinusoidal current, I = i_m/√2.'],
      working: [
        { title: 'Formula', text: '$I = \\dfrac{i_m}{\\sqrt{2}} = 0.707\\,i_m$' },
        { title: 'Substitute', text: `$I = 0.707 \\times ${n(I0)}\\,\\text{A}$` },
        { title: 'Answer', text: `$I = ${show(exact, 3).tex}\\,\\text{A}$` },
      ],
      explanation: 'The rms current is the steady current that would heat the coil at the same average rate: 0.707 of the peak.',
      exact,
      sig: 3,
      unit: 'A',
      unitChoices: ['A', 'V', 'W'],
      errors: [
        { value: I0, mistake: 'Took the peak as the rms value', why: 'The rms value is the peak ÷ √2.', misconceptionId: 'rms-no-root2' },
        { value: I0 * Math.SQRT2, mistake: 'Multiplied by √2', why: 'Multiplying by √2 turns an rms value into a peak; here the peak is given.', misconceptionId: 'rms-root2-wrong-way' },
        { value: I0 / 2, mistake: 'Halved the peak', why: 'The factor is √2, not 2.', misconceptionId: 'rms-factor-two' },
        { value: (2 * I0) / Math.PI, mistake: 'Took the average over a half cycle', why: '2i_m/π is the half-cycle mean; heating depends on the mean of i², which gives i_m/√2.', misconceptionId: 'rms-is-mean' },
      ],
    });
  },
  verify: (q) => {
    // Across 1 Ω, the sampled peak current equals the peak voltage.
    const [x] = readNumbers(q.prompt);
    if (q.unit === 'V') return agrees(q, acSeries({ R: 1, Vrms: x!, f: 50 }).Ipeak);
    const perVolt = acSeries({ R: 1, Vrms: 1, f: 50 });
    return agrees(q, x! / perVolt.Ipeak);
  },
};

type Asked = 'rms' | 'frequency' | 'period' | 'instant';

export const acEquation: Template<NumericQuestion> = {
  id: `${CHAPTER}.ac-equation`,
  chapterId: CHAPTER,
  conceptId: 'alternating',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const a = rng.pick([100, 110, 200, 220, 230, 240]);
    const w = rng.pick([50, 100, 120, 200, 400]);
    const asked = rng.pick<Asked>(['rms', 'frequency', 'period', 'instant']);
    const source = `A source gives $v = ${a}\\sqrt{2}\\,\\sin(${w}\\pi t)$ volts, with t in seconds.`;
    const form = 'In $v = v_m\\sin\\omega t$, $v_m$ is the peak value and ω the angular frequency.';
    const f = w / 2;
    if (asked === 'rms') {
      return numeric({
        prompt: `${source} What is the rms value of this voltage?`,
        conventions: [form, precision(3)],
        hints: ['Read the peak value v_m from the equation.', 'V = v_m/√2.'],
        working: [
          { title: 'Peak', text: `$v_m = ${a}\\sqrt{2}\\,\\text{V}$` },
          { title: 'rms', text: `$V = \\dfrac{v_m}{\\sqrt{2}} = \\dfrac{${a}\\sqrt{2}}{\\sqrt{2}}$` },
          { title: 'Answer', text: `$V = ${a}\\,\\text{V}$` },
        ],
        explanation: 'Writing the peak as a multiple of √2 makes the rms value easy to read: the √2 cancels.',
        exact: a,
        sig: 3,
        unit: 'V',
        errors: [
          { value: a * Math.SQRT2, mistake: 'Gave the peak value', why: 'The number in front of the sine is the peak; the rms value is that ÷ √2.', misconceptionId: 'phasor-length-rms' },
          { value: a / Math.SQRT2, mistake: 'Divided the rms value by √2 again', why: 'Only the peak a√2 is divided by √2.', misconceptionId: 'phasor-length-rms' },
        ],
      });
    }
    if (asked === 'frequency') {
      return numeric({
        prompt: `${source} What is the frequency of the supply?`,
        conventions: [form, precision(3)],
        hints: ['Compare the equation with v = v_m sin ωt to find ω.', 'f = ω/2π.'],
        working: [
          { title: 'Angular frequency', text: `$\\omega = ${w}\\pi\\,\\text{rad s}^{-1}$` },
          { title: 'Formula', text: `$f = \\dfrac{\\omega}{2\\pi} = \\dfrac{${w}\\pi}{2\\pi}$` },
          { title: 'Answer', text: `$f = ${n(f)}\\,\\text{Hz}$` },
        ],
        explanation: 'The number multiplying t is ω, in radians per second; one cycle is 2π radians.',
        exact: f,
        sig: 3,
        unit: 'Hz',
        unitChoices: ['Hz', 'rad/s', 's'],
        errors: [
          { value: w * Math.PI, mistake: 'Gave ω as the frequency', why: 'ω = 2πf is in radians per second; divide by 2π for hertz.', misconceptionId: 'omega-is-f' },
          { value: w, mistake: 'Took the number before π as the frequency', why: 'ω = wπ, and f = ω/2π is half of w.', misconceptionId: 'omega-is-f' },
        ],
      });
    }
    if (asked === 'period') {
      const T = 1000 / f;
      return numeric({
        prompt: `${source} What is the time period of the voltage, in milliseconds?`,
        conventions: [form, precision(3)],
        hints: ['Find ω from the equation, then T = 2π/ω.'],
        working: [
          { title: 'Angular frequency', text: `$\\omega = ${w}\\pi\\,\\text{rad s}^{-1}$` },
          { title: 'Formula', text: `$T = \\dfrac{2\\pi}{\\omega} = \\dfrac{2}{${w}}\\,\\text{s}$` },
          { title: 'Answer', text: `$T = ${show(T, 3).tex}\\,\\text{ms}$` },
        ],
        explanation: 'One cycle is 2π radians of ωt, so it takes 2π/ω seconds.',
        exact: T,
        sig: 3,
        unit: 'ms',
        unitChoices: ['ms', 's', 'Hz'],
        errors: [
          { value: 1000 / (w * Math.PI), mistake: 'Took T = 1/ω', why: 'The period is 2π/ω, the time for ωt to grow by a whole turn.', misconceptionId: 'period-from-omega' },
          { value: 1000 / w, mistake: 'Took T as 1 over the number before π', why: 'That leaves out the 2 in T = 2π/ω = 2/w.', misconceptionId: 'period-from-omega' },
        ],
      });
    }
    // The instant when ωt = π/6 or π/4: t = 1/(6w) or 1/(4w).
    const k = rng.pick([4, 6]);
    const v = a * Math.SQRT2 * Math.sin(Math.PI / k);
    if (!sameByHand(v, k === 4 ? a : (a * 1.414) / 2, 3)) return null;
    return numeric({
      prompt: `${source} What is the instantaneous voltage at $t = \\dfrac{1}{${k * w}}$ s?`,
      conventions: [form, ROOT2_NOTE, precision(3)],
      hints: ['Work out the angle ωt in radians first.', `${w}π × 1/${k * w} = π/${k}.`],
      working: [
        { title: 'Phase', text: `$\\omega t = ${w}\\pi \\times \\dfrac{1}{${k * w}} = \\dfrac{\\pi}{${k}}$` },
        { title: 'Substitute', text: `$v = ${a}\\sqrt{2}\\,\\sin\\dfrac{\\pi}{${k}} = ${a}\\sqrt{2}\\times${k === 4 ? '\\dfrac{1}{\\sqrt{2}}' : '\\dfrac{1}{2}'}$` },
        { title: 'Answer', text: `$v = ${show(v, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The phase ωt is in radians; π/6 is 30° and π/4 is 45°.',
      exact: v,
      sig: 3,
      unit: 'V',
      errors: [
        { value: a * Math.sin(Math.PI / k), mistake: 'Used the rms value as the amplitude', why: 'The equation’s amplitude is the peak, a√2.', misconceptionId: 'phasor-length-rms' },
        { value: a * Math.SQRT2, mistake: 'Gave the peak value', why: 'At this instant the sine is less than 1.', misconceptionId: 'phasor-length-rms' },
      ],
    });
  },
  verify: (q) => {
    const m = /v = (\d+)\\sqrt\{2\}\\,\\sin\((\d+)\\pi t\)/.exec(q.prompt);
    if (!m) return false;
    const a = Number(m[1]);
    const w = Number(m[2]);
    const v = (t: number) => a * Math.SQRT2 * Math.sin(w * Math.PI * t);
    if (/rms value/.test(q.prompt)) return close(acSeries({ R: 1, Vrms: q.exact!, f: 50 }).Ipeak, a * Math.SQRT2) && q.answer === roundSig(q.exact!, 3);
    if (/frequency/.test(q.prompt) || /period/.test(q.prompt)) {
      // The period by search: the first t > 0 at which v returns to 0 going upwards.
      let t = 1e-6;
      const dt = 1e-6;
      while (!(v(t) < 0 && v(t + dt) >= 0)) t += dt;
      const T = t + dt;
      return /frequency/.test(q.prompt) ? Math.abs(q.exact! - 1 / T) <= 1e-3 * q.exact! && q.answer === roundSig(q.exact!, 3) : Math.abs(q.exact! - 1000 * T) <= 1e-3 * q.exact! && q.answer === roundSig(q.exact!, 3);
    }
    const t = /t = \\dfrac\{1\}\{(\d+)\}/.exec(q.prompt);
    return t !== null && agrees(q, v(1 / Number(t[1])));
  },
};

export const rmsHeating: Template<NumericQuestion> = {
  id: `${CHAPTER}.rms-heating`,
  chapterId: CHAPTER,
  conceptId: 'rms',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    if (rng.bool()) {
      const P = rng.pick([440, 660, 880, 1100, 1320, 2200]);
      const V = 220;
      const I = P / V;
      const exact = I * Math.SQRT2;
      if (!sameByHand(exact, I * 1.414, 3)) return null;
      const thing = rng.pick(['An electric iron', 'A room heater', 'A water heater', 'A toaster']);
      return numeric({
        prompt: `${thing} is rated ${P} W, 220 V. What is the peak value of the current it draws from the 220 V (rms) mains?`,
        conventions: ['Ratings are rms values.', ROOT2_NOTE, precision(3)],
        hints: ['The rating gives the rms current: I = P/V.', 'The peak current is √2 times the rms current.'],
        working: [
          { title: 'rms current', text: `$I = \\dfrac{P}{V} = \\dfrac{${P}}{220} = ${n(I)}\\,\\text{A}$` },
          { title: 'Peak', text: `$i_m = \\sqrt{2}\\,I = 1.414\\times${n(I)}$` },
          { title: 'Answer', text: `$i_m = ${show(exact, 3).tex}\\,\\text{A}$` },
        ],
        explanation: 'P = VI holds for rms values; the current then swings to √2 times that value in each half cycle.',
        exact,
        sig: 3,
        unit: 'A',
        unitChoices: ['A', 'V', 'W'],
        errors: [
          { value: I, mistake: 'Gave the rms current', why: 'P/V gives the rms current; the peak is √2 times it.', misconceptionId: 'rms-no-root2' },
          { value: I / Math.SQRT2, mistake: 'Divided the rms current by √2', why: 'The peak is larger than the rms value: multiply by √2.', misconceptionId: 'rms-root2-wrong-way' },
          { value: 2 * I, mistake: 'Doubled the rms current', why: 'The ratio of peak to rms is √2.', misconceptionId: 'rms-factor-two' },
        ],
      });
    }
    const im = rng.pick([2, 3, 4, 5, 6, 10]);
    const R = rng.pick([10, 20, 25, 40, 50, 100]);
    const P = (im * im * R) / 2;
    return numeric({
      prompt: `A ${R} Ω resistor carries an alternating current of peak value ${im} A. At what average rate is heat produced in it?`,
      conventions: [precision(3)],
      hints: ['Heating depends on the rms current, I = i_m/√2.', 'P = I²R.'],
      working: [
        { title: 'Formula', text: '$P = I^2R = \\left(\\dfrac{i_m}{\\sqrt{2}}\\right)^2 R = \\dfrac{i_m^2R}{2}$' },
        { title: 'Substitute', text: `$P = \\dfrac{${im}^2\\times${R}}{2}$` },
        { title: 'Answer', text: `$P = ${show(P, 3).tex}\\,\\text{W}$` },
      ],
      explanation: 'The average of sin²ωt over a cycle is ½, so the average power is half the peak power i_m²R.',
      exact: P,
      sig: 3,
      unit: 'W',
      unitChoices: ['W', 'J', 'A'],
      errors: [
        { value: im * im * R, mistake: 'Put the peak current into I²R', why: 'I²R gives the average power only with the rms current.', misconceptionId: 'peak-in-power' },
        { value: (im * im * R) / 4, mistake: 'Halved the current before squaring', why: 'The rms current is i_m/√2, so its square is i_m²/2.', misconceptionId: 'rms-factor-two' },
        { value: (im * im * R) / Math.SQRT2, mistake: 'Divided the peak power by √2', why: 'The square of i_m/√2 is i_m²/2: divide the peak power by 2.', misconceptionId: 'rms-root2-wrong-way' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    if (q.unit === 'A') {
      const [P, V] = nums;
      return agrees(q, acSeries({ R: (V! * V!) / P!, Vrms: V!, f: 50 }).Ipeak);
    }
    const [R, im] = nums;
    const s = acSeries({ R: R!, Vrms: (im! * R!) / Math.SQRT2, f: 50 });
    return close(s.Ipeak, im!) && agrees(q, s.power);
  },
};

/** A coil's flux linkage N·B·A·cos ωt (θ = ωt between the normal and B), and its emf by a numerical derivative. */
const generatorEmf = (N: number, B: number, A: number, w: number, t: number) => emfFromFlux((s) => N * B * A * Math.cos(w * s), t, 1e-6 / w);

export const generatorPeak: Template<NumericQuestion> = {
  id: `${CHAPTER}.generator-peak`,
  chapterId: CHAPTER,
  conceptId: 'generator',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const N = rng.pick([50, 100, 200, 250, 500]);
    const Acm = rng.pick([50, 100, 200, 400]);
    const B = rng.pick([0.05, 0.1, 0.2, 0.4, 0.5]);
    const byRevs = rng.bool();
    const nu = rng.pick([10, 25, 50]);
    const w = byRevs ? 2 * Math.PI * nu : rng.pick([50, 100, 150, 200]);
    const wHand = byRevs ? 2 * 3.14 * nu : w;
    const A = Acm * 1e-4;
    const peak = N * B * A * w;
    const askRms = rng.bool(0.35);
    const exact = askRms ? peak / Math.SQRT2 : peak;
    const sig = 3;
    if (!sameByHand(exact, askRms ? (N * B * A * wHand) / 1.414 : N * B * A * wHand, sig)) return null;
    if (exact < 1 || exact > 2000) return null;
    const turning = byRevs ? `makes ${nu} revolutions per second` : `turns at ${w} rad/s`;
    const notes = [...(byRevs ? [PI_NOTE] : []), ...(askRms ? [ROOT2_NOTE] : []), precision(sig)];
    return numeric({
      prompt: `The armature of a simple AC generator is a coil of ${N} turns, each of area ${Acm} cm². It ${turning} about an axis perpendicular to a uniform magnetic field of ${n(B)} T. What is the ${askRms ? 'rms value of the emf' : 'peak emf'} it produces?`,
      conventions: notes,
      hints: ['The flux linkage is NBA cos ωt, so the emf is NBAω sin ωt: its peak is NBAω.', ...(byRevs ? ['ω = 2πν.'] : []), 'Put the area in m²: 1 cm² = 10⁻⁴ m².'],
      working: [
        { title: 'Formula', text: `$\\varepsilon_0 = NBA\\omega${byRevs ? ',\\quad \\omega = 2\\pi\\nu' : ''}$` },
        { title: 'Substitute', text: `$\\varepsilon_0 = ${N}\\times${n(B)}\\times${n(A, 4)}\\times${byRevs ? `(2\\times3.14\\times${nu})` : w}$` },
        ...(askRms ? [{ title: 'rms', text: `$\\varepsilon = \\dfrac{\\varepsilon_0}{\\sqrt{2}} = \\dfrac{${show(peak, 3).tex}}{1.414}$` }] : []),
        { title: 'Answer', text: `$${askRms ? '\\varepsilon' : '\\varepsilon_0'} = ${show(exact, sig).tex}\\,\\text{V}$` },
      ],
      explanation: 'The emf is greatest when the plane of the coil lies along the field, where the flux through it is changing fastest.',
      exact,
      sig,
      unit: 'V',
      unitChoices: ['V', 'A', 'Wb'],
      errors: [
        { value: exact / N, mistake: 'Left out the number of turns', why: 'Every turn adds its own emf: ε₀ = NBAω.', misconceptionId: 'gen-no-turns' },
        ...(byRevs ? [{ value: exact / (2 * Math.PI), mistake: 'Used revolutions per second as ω', why: 'ω = 2πν: one revolution is 2π radians.', misconceptionId: 'gen-rev-as-omega' }] : []),
        { value: exact * 1e4, mistake: 'Used the area in cm² as if in m²', why: 'Convert: 1 cm² = 10⁻⁴ m².', misconceptionId: 'gen-area-cm2' },
        askRms
          ? { value: peak, mistake: 'Gave the peak emf', why: 'The rms emf is the peak ÷ √2.', misconceptionId: 'gen-rms-peak' }
          : { value: peak / Math.SQRT2, mistake: 'Gave the rms emf', why: 'The peak emf is NBAω itself.', misconceptionId: 'gen-rms-peak' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const [N, Acm, x, B] = nums;
    const w = /revolutions per second/.test(q.prompt) ? 2 * Math.PI * x! : x!;
    const A = Acm! * 1e-4;
    // Sample the emf over one period: its largest size is the peak, and its rms is measured from the samples.
    const T = (2 * Math.PI) / w;
    const samples = Array.from({ length: 72 }, (_, k) => generatorEmf(N!, B!, A, w, T * (k + 0.5) / 72));
    const peak = Math.max(...samples.map(Math.abs));
    const rms = Math.sqrt(samples.reduce((s, e) => s + e * e, 0) / samples.length);
    const peakAtQuarter = Math.abs(generatorEmf(N!, B!, A, w, T / 4));
    return /rms value/.test(q.prompt) ? agrees(q, rms) : agrees(q, peakAtQuarter) && peakAtQuarter >= peak * (1 - 1e-9);
  },
};

export const generatorInstant: Template<NumericQuestion> = {
  id: `${CHAPTER}.generator-instant`,
  chapterId: CHAPTER,
  conceptId: 'generator',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const N = rng.pick([100, 200, 500]);
    const Acm = rng.pick([100, 200, 400]);
    const B = rng.pick([0.1, 0.2, 0.25, 0.5]);
    const w = rng.pick([50, 100, 200]);
    const A = Acm * 1e-4;
    const peak = N * B * A * w;
    const byPlane = rng.bool();
    const angle = rng.pick([30, 60]);
    const normal = byPlane ? 90 - angle : angle;
    const e = peak * Math.sin((normal * Math.PI) / 180);
    const wrong = peak * Math.cos((normal * Math.PI) / 180);
    const hand = peak * (normal === 30 ? 0.5 : 0.866);
    if (!sameByHand(e, hand, 3)) return null;
    const where = byPlane ? `the plane of the coil makes an angle of ${angle}° with the field` : `the normal to the coil makes an angle of ${angle}° with the field`;
    return numeric({
      prompt: `A coil of ${N} turns, each of area ${Acm} cm², turns at ${w} rad/s about an axis perpendicular to a uniform magnetic field of ${n(B)} T. What emf is induced in it at the instant when ${where}?`,
      conventions: ['The emf asked for is the instantaneous value, not the peak or rms value.', 'Take √3 = 1.732.', precision(3)],
      hints: ['The emf is NBAω sin θ, where θ is the angle between the coil’s normal and the field.', ...(byPlane ? ['The normal is at 90° to the plane of the coil.'] : [])],
      working: [
        { title: 'Peak', text: `$\\varepsilon_0 = NBA\\omega = ${N}\\times${n(B)}\\times${n(A, 4)}\\times${w} = ${show(peak, 3).tex}\\,\\text{V}$` },
        { title: 'Angle', text: `$\\theta = ${normal}^\\circ$ between the normal and $\\vec B$${byPlane ? ` (the plane is at ${angle}°)` : ''}` },
        { title: 'Answer', text: `$\\varepsilon = \\varepsilon_0\\sin\\theta = ${show(e, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The flux NBA cos θ changes fastest when θ = 90°, with the plane along the field: the emf goes as sin θ.',
      exact: e,
      sig: 3,
      unit: 'V',
      unitChoices: ['V', 'A', 'Wb'],
      errors: [
        { value: wrong, mistake: byPlane ? 'Used the angle of the plane as the angle of the normal' : 'Used cos θ, as for the flux', why: 'The emf goes as sin θ, with θ measured between the normal and the field.', misconceptionId: 'gen-plane-normal' },
        { value: peak, mistake: 'Gave the peak emf', why: 'The emf reaches its peak only when the plane is along the field.', misconceptionId: 'gen-max-at-max-flux' },
        { value: e / N, mistake: 'Left out the number of turns', why: 'Each turn adds its own emf.', misconceptionId: 'gen-no-turns' },
      ],
    });
  },
  verify: (q) => {
    const [N, Acm, w, B, angle] = readNumbers(q.prompt);
    const normal = /plane of the coil/.test(q.prompt) ? 90 - angle! : angle!;
    const t = (normal * Math.PI) / 180 / w!;
    return agrees(q, Math.abs(generatorEmf(N!, B!, Acm! * 1e-4, w!, t)));
  },
};

type Element = 'resistor' | 'inductor' | 'capacitor';

export const phaseSingle: Template<McqQuestion> = {
  id: `${CHAPTER}.phase-single`,
  chapterId: CHAPTER,
  conceptId: 'alternating',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const el = rng.pick<Element>(['resistor', 'inductor', 'capacitor']);
    const ofCurrent = rng.bool();
    const other = ofCurrent ? 'the voltage' : 'the current';
    const say = { inPhase: `It is in phase with ${other}`, lags: `It lags ${other} by π/2`, leads: `It leads ${other} by π/2`, lagsPi: `It lags ${other} by π` };
    // Voltage leads the current by +π/2 in L, −π/2 in C: so the current lags in L and leads in C.
    const currentState = el === 'resistor' ? 'inPhase' : el === 'inductor' ? 'lags' : 'leads';
    const state = ofCurrent ? currentState : currentState === 'lags' ? 'leads' : currentState === 'leads' ? 'lags' : 'inPhase';
    const correct = say[state];
    const errors =
      el === 'resistor'
        ? [
            { value: say.lags, mistake: 'Gave a resistor a phase lag', why: 'v = iR at every instant, so v and i reach their peaks together.', misconceptionId: 'resistor-out-of-phase', key: true as const },
            { value: say.leads, mistake: 'Gave a resistor a phase lead', why: 'A resistor stores no energy, so nothing shifts the current against the voltage.', misconceptionId: 'resistor-out-of-phase' },
            { value: say.lagsPi, mistake: 'Took the two as opposite', why: 'In a resistor v and i have the same sign at every instant.', misconceptionId: 'resistor-out-of-phase' },
          ]
        : [
            { value: say[state === 'lags' ? 'leads' : 'lags'], mistake: 'Swapped lag and lead', why: el === 'inductor' ? 'In an inductor v = L di/dt, so the voltage peaks a quarter cycle before the current.' : 'In a capacitor i = C dv/dt, so the current peaks a quarter cycle before the voltage.', misconceptionId: 'lag-lead-swapped', key: true as const },
            { value: say.inPhase, mistake: 'Treated it like a resistor', why: `A pure ${el} shifts the current by a quarter cycle against the voltage.`, misconceptionId: 'reactive-in-phase' },
            { value: say.lagsPi, mistake: 'Took the shift as half a cycle', why: 'The shift is a quarter cycle, π/2.', misconceptionId: 'phase-is-pi' },
          ];
    return mcq(rng, {
      prompt: `An AC source is connected across a pure ${el}. How does ${ofCurrent ? 'the current through it' : 'the voltage across it'} compare with ${ofCurrent ? 'the voltage across it' : 'the current through it'}?`,
      hints: [el === 'resistor' ? 'Ohm’s law holds at every instant.' : el === 'inductor' ? 'ELI: in L, the voltage (E) comes before the current (I).' : 'ICE: in C, the current (I) comes before the voltage (E).'],
      working: [
        { title: 'Relation', text: el === 'resistor' ? '$v = iR$: same phase' : el === 'inductor' ? '$v = L\\dfrac{di}{dt}$: the current lags the voltage by $\\pi/2$' : '$i = C\\dfrac{dv}{dt}$: the current leads the voltage by $\\pi/2$' },
        { title: 'Answer', text: correct },
      ],
      explanation: 'In a phasor diagram the current phasor is along the voltage for R, π/2 behind it for L and π/2 ahead of it for C.',
      correct,
      errors,
    });
  },
  verify: (q) => {
    const el = /pure (\w+)/.exec(q.prompt)![1] as Element;
    const s = acSeries(el === 'resistor' ? { R: 10, Vrms: 1, f: 50 } : el === 'inductor' ? { L: 0.1, Vrms: 1, f: 50 } : { C: 1e-5, Vrms: 1, f: 50 });
    // s.phase is how far the voltage leads the current.
    const ofCurrent = /How does the current/.test(q.prompt);
    const lead = ofCurrent ? -s.phase : s.phase;
    const other = ofCurrent ? 'the voltage' : 'the current';
    const want = Math.abs(lead) < 1e-9 ? `It is in phase with ${other}` : lead > 0 ? `It leads ${other} by π/2` : `It lags ${other} by π/2`;
    return q.options.find((o) => o.id === q.answer)?.text === want;
  },
};

export const basicsTemplates = [rmsPeak, acEquation, rmsHeating, generatorPeak, generatorInstant, phaseSingle] as Template[];
