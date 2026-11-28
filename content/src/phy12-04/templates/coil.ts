import type { NumericQuestion } from '@centum/content-schema';
import { fieldOfLoop, torqueOnLoop } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { roundSig } from '@centum/units';
import { CBSE, CHAPTER, MU0, NAMES, agrees, n, near, numeric, readNumbers, sci, sciTex, show, sig3 } from './kit';

/**
 * Coils in fields (concepts `torque-loop`, `magnetic-dipole` and the galvanometer's sensitivity; reprint 4.9 and
 * 4.10). Torques and moments are re-found with @centum/em-sim's torqueOnLoop, which sums r × F over the sides of the
 * coil; the dipole field is checked against the numerically integrated field of the actual loop far along its axis.
 */

const rad = (deg: number) => (deg * Math.PI) / 180;

export const torque: Template<NumericQuestion> = {
  id: `${CHAPTER}.torque`,
  chapterId: CHAPTER,
  conceptId: 'torque-loop',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const a = rng.pick([2, 4, 5, 8]);
    const b = rng.pick([4, 5, 6, 10]);
    const N = rng.pick([10, 25, 40, 50, 100]);
    const I = rng.pick([0.5, 1, 2, 4, 5]);
    const B = rng.pick([0.1, 0.2, 0.4, 0.5]);
    const theta = rng.pick([90, 30, 150]);
    const A = (a / 100) * (b / 100);
    const tau = N * I * A * B * Math.sin(rad(theta));
    return numeric({
      prompt: `A rectangular coil ${a} cm by ${b} cm has ${N} turns and carries a current of ${n(I)} A in a uniform magnetic field of ${n(B)} T. The normal to the plane of the coil makes an angle of ${theta}° with the field. Find the size of the torque on the coil.`,
      conventions: sig3('N m'),
      hints: ['τ = NIAB sin θ, with θ the angle between the normal (the moment m) and B.', 'Area in m²: multiply the sides in metres.'],
      working: [
        { title: 'Formula', text: '$\\tau = NIAB\\sin\\theta$' },
        { title: 'Substitute', text: `$\\tau = ${N}\\times${n(I)}\\times(${n(a / 100)}\\times${n(b / 100)})\\times${n(B)}\\times\\sin ${theta}^\\circ$` },
        { title: 'Answer', text: `$\\tau = ${show(tau, 3).tex}\\,\\text{N m}$` },
      ],
      explanation: 'The forces on the two sides across the field are equal and opposite but not in line: they form a couple that turns the moment towards B. The net force is zero.',
      exact: tau,
      sig: 3,
      unit: 'N m',
      errors: [
        ...(theta !== 90 ? [{ value: N * I * A * B * Math.abs(Math.cos(rad(theta))), mistake: 'Used cos θ', why: 'With θ measured from the normal, τ = NIAB sin θ.', misconceptionId: 'torque-cos' }] : []),
        { value: tau / N, mistake: 'Left out the number of turns', why: 'Each turn feels the same couple: m = NIA.', misconceptionId: 'torque-no-n' },
      ],
    });
  },
  verify: (q) => {
    const [a, b, N, I, B, theta] = readNumbers(q.prompt);
    return agrees(q, torqueOnLoop({ I: I!, N: N!, A: (a! / 100) * (b! / 100), B: B!, angle: rad(theta!) }).magnitude);
  },
};

export const torquePlaneAngle: Template<NumericQuestion> = {
  id: `${CHAPTER}.torque-plane-angle`,
  chapterId: CHAPTER,
  conceptId: 'torque-loop',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const r = rng.pick([2, 4, 5, 10]);
    const N = rng.pick([20, 50, 100, 200]);
    const I = rng.pick([0.5, 1, 2, 2.5, 4]);
    const B = rng.pick([0.1, 0.2, 0.25, 0.5]);
    const alpha = rng.pick([0, 30, 60]);
    const A = Math.PI * (r / 100) ** 2;
    const tau = N * I * A * B * Math.cos(rad(alpha));
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} hangs a flat circular coil of ${N} turns and radius ${r} cm in a uniform magnetic field of ${n(B)} T, with a current of ${n(I)} A in it. The plane of the coil makes an angle of ${alpha}° with the field. Find the size of the torque on the coil.`,
      conventions: sig3('N m'),
      hints: ['τ = NIAB sin θ uses θ, the angle between B and the normal to the coil.', `The normal is at right angles to the plane, so θ = 90° − ${alpha}°.`],
      working: [
        { title: 'Angle', text: `$\\theta = 90^\\circ - ${alpha}^\\circ = ${90 - alpha}^\\circ$, between the normal and B` },
        { title: 'Substitute', text: `$\\tau = NIAB\\sin\\theta = ${N}\\times${n(I)}\\times\\pi(${n(r / 100)})^2\\times${n(B)}\\times\\sin ${90 - alpha}^\\circ$` },
        { title: 'Answer', text: `$\\tau = ${show(tau, 3).tex}\\,\\text{N m}$` },
      ],
      explanation: 'The torque is greatest when the plane of the coil lies along the field (its moment at right angles to B), and zero when the plane is at right angles to the field.',
      exact: tau,
      sig: 3,
      unit: 'N m',
      errors: [
        { value: N * I * A * B * Math.sin(rad(alpha)), mistake: 'Used the angle with the plane as θ', why: 'θ in τ = NIAB sin θ is measured from the normal to the coil.', misconceptionId: 'plane-vs-normal', key: true },
        { value: tau / N, mistake: 'Left out the number of turns', why: 'The moment of the coil is NIA.', misconceptionId: 'torque-no-n' },
      ],
    });
  },
  verify: (q) => {
    const [N, r, B, I, alpha] = readNumbers(q.prompt);
    return agrees(q, torqueOnLoop({ I: I!, N: N!, A: Math.PI * (r! / 100) ** 2, B: B!, angle: Math.PI / 2 - rad(alpha!) }).magnitude);
  },
};

export const moment: Template<NumericQuestion> = {
  id: `${CHAPTER}.moment`,
  chapterId: CHAPTER,
  conceptId: 'magnetic-dipole',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const r = rng.pick([2, 3, 4, 5, 6, 8]);
    const N = rng.pick([10, 20, 50, 100, 200, 500]);
    const I = rng.pick([0.1, 0.2, 0.5, 1, 2, 2.5]);
    const diameter = rng.bool(0.35);
    const m = N * I * Math.PI * (r / 100) ** 2;
    return numeric({
      prompt: `A circular coil of ${N} turns, each of ${diameter ? `diameter ${2 * r}` : `radius ${r}`} cm, carries a current of ${n(I)} A. Find the size of its magnetic moment.`,
      conventions: sig3('A m²'),
      hints: ['m = NIA, with A the area of one turn.', diameter ? 'A = πr², with r half the diameter, in metres.' : 'A = πr², with r in metres.'],
      working: [
        { title: 'Formula', text: '$m = NIA = NI\\pi r^2$' },
        { title: 'Substitute', text: `$m = ${N}\\times${n(I)}\\times\\pi\\times(${n(r / 100)})^2$` },
        { title: 'Answer', text: `$m = ${show(m, 3).tex}\\,\\text{A m}^2$, along the axis by the right-hand thumb rule` },
      ],
      explanation: 'A current loop is a magnetic dipole whose moment points along its axis: curl the fingers with the current and the thumb gives m.',
      exact: m,
      sig: 3,
      unit: 'A m²',
      errors: [
        ...(diameter ? [{ value: 4 * m, mistake: 'Used the diameter as the radius', why: 'A = πr², with r half the diameter.', misconceptionId: 'moment-diameter' }] : []),
        { value: m / N, mistake: 'Left out the number of turns', why: 'Each turn adds IA: m = NIA.', misconceptionId: 'moment-no-n' },
        { value: N * I * 2 * Math.PI * (r / 100), mistake: 'Used the circumference instead of the area', why: 'The moment is current times area.', misconceptionId: 'moment-perimeter' },
      ],
    });
  },
  verify: (q) => {
    const [N, size, I] = readNumbers(q.prompt);
    const r = (q.prompt.includes('diameter') ? size! / 2 : size!) / 100;
    return agrees(q, torqueOnLoop({ I: I!, N: N!, A: Math.PI * r * r, B: 0.1, angle: 0 }).momentMagnitude);
  },
};

export const dipoleFarField: Template<NumericQuestion> = {
  id: `${CHAPTER}.dipole-far-field`,
  chapterId: CHAPTER,
  conceptId: 'magnetic-dipole',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const r = rng.pick([0.2, 0.4, 0.5]);
    const x = rng.pick([25, 30, 40, 50]);
    const N = rng.pick([50, 100, 200, 500]);
    const I = rng.pick([1, 2, 5]);
    const m = N * I * Math.PI * (r / 100) ** 2;
    const B = ((MU0 / (4 * Math.PI)) * 2 * m) / (x / 100) ** 3;
    return numeric({
      prompt: `A small coil of ${N} turns, each of radius ${n(r)} cm, carries a current of ${I} A. Treating the coil as a magnetic dipole, find the size of its magnetic field at a point on its axis ${x} cm away.`,
      conventions: ['Take μ₀/4π = 10⁻⁷ T m/A; the point is far from the coil compared with its radius.', ...sig3('µT')],
      hints: ['First m = NIπr².', 'On the axis of a dipole, far away: B = (μ₀/4π)(2m/x³).'],
      working: [
        { title: 'Moment', text: `$m = ${N}\\times${I}\\times\\pi\\times(${n(r / 100, 4)})^2 = ${show(m, 3).tex}\\,\\text{A m}^2$` },
        { title: 'Field', text: `$B = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{2m}{x^3} = 10^{-7}\\times\\dfrac{2\\times${show(m, 3).tex}}{(${n(x / 100)})^3}$` },
        { title: 'Answer', text: `$B = ${show(B * 1e6, 3).tex}\\,\\mu\\text{T}$` },
      ],
      explanation: 'Far along its axis a loop’s field μ₀NIR²/2(R² + x²)^3/2 becomes (μ₀/4π)(2m/x³), the same form as an electric dipole’s field with p replaced by m.',
      exact: B * 1e6,
      sig: 3,
      unit: 'µT',
      errors: [
        { value: (B / 2) * 1e6, mistake: 'Used the equatorial result (μ₀/4π)(m/x³)', why: 'On the axis the field is twice the equatorial one: 2m/x³.', misconceptionId: 'axial-equatorial-swap' },
        { value: B * (x / 100) * 1e6, mistake: 'Divided by x² instead of x³', why: 'A dipole’s field falls as 1/x³.', misconceptionId: 'dipole-inverse-square' },
      ],
    });
  },
  verify: (q) => {
    const [N, r, I, x] = readNumbers(q.prompt);
    // The real loop's field, integrated numerically: within (3/2)(r/x)² of the dipole value, at most 6 × 10⁻⁴ here.
    const B = N! * fieldOfLoop({ I: I!, R: r! / 100, x: x! / 100 })[0] * 1e6;
    return near(q.exact!, B, 1e-3) && q.answer === roundSig(q.exact!, 3);
  },
};

export const sensitivity: Template<NumericQuestion> = {
  id: `${CHAPTER}.sensitivity`,
  chapterId: CHAPTER,
  conceptId: 'galvanometer',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const N = rng.pick([50, 100, 150, 200, 250]);
    const A = rng.pick([1, 2, 2.5, 4, 5]);
    const B = rng.pick([0.2, 0.25, 0.4, 0.5]);
    const k = rng.pick([1, 2, 5]) * 1e-6;
    const perAmp = (N * (A / 1e4) * B) / k;
    // A believable swing: between about 1° and 57° (0.02 to 1 rad).
    const I = rng.pick([5, 10, 20, 25, 40, 50, 100, 200].filter((x) => perAmp * x * 1e-6 >= 0.02 && perAmp * x * 1e-6 <= 1));
    if (I === undefined) return null;
    const phi = perAmp * I * 1e-6;
    return numeric({
      prompt: `A moving-coil galvanometer has a coil of ${N} turns, each of area ${n(A)} cm², in a radial magnetic field of ${n(B)} T. The torsion constant of its spring is ${sci(k, 1)} N m per radian. Find the deflection of the coil for a current of ${I} µA.`,
      conventions: sig3('rad'),
      hints: ['In a radial field the plane of the coil always lies along B, so τ = NIAB at every angle.', 'In equilibrium kφ = NIAB, so φ = (NAB/k) I.'],
      working: [
        { title: 'Balance', text: '$k\\phi = NIAB \\Rightarrow \\phi = \\dfrac{NAB}{k}\\,I$' },
        { title: 'Substitute', text: `$\\phi = \\dfrac{${N}\\times${n(A / 1e4, 6)}\\times${n(B)}}{${sciTex(k)}}\\times${I}\\times10^{-6}$` },
        { title: 'Answer', text: `$\\phi = ${show(phi, 3).tex}\\,\\text{rad}$; the current sensitivity NAB/k is $${show(perAmp * 1e-6, 3).tex}$ rad per µA` },
      ],
      explanation: 'The deflection is proportional to the current, so the scale is linear. More turns, a larger area, a stronger field or a weaker spring make the meter more sensitive.',
      exact: phi,
      sig: 3,
      unit: 'rad',
      errors: [
        { value: N * (A / 1e4) * B * k * I * 1e-6, mistake: 'Multiplied by k instead of dividing', why: 'kφ balances NIAB, so φ = NIAB/k.', misconceptionId: 'sensitivity-k-inverted' },
        { value: phi / N, mistake: 'Left out the number of turns', why: 'The torque on the coil is NIAB, from all N turns.', misconceptionId: 'sensitivity-no-n' },
      ],
    });
  },
  verify: (q) => {
    const [N, A, B, k, I] = readNumbers(q.prompt);
    // Radial field: the field always lies in the plane of the coil, so its normal is at 90° to B.
    const tau = torqueOnLoop({ I: I! * 1e-6, N: N!, A: A! / 1e4, B: B!, angle: Math.PI / 2 }).magnitude;
    return agrees(q, tau / k!);
  },
};

export const coilTemplates = [torque, torquePlaneAngle, moment, dipoleFarField, sensitivity] as Template[];
