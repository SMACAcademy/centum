import type { NumericQuestion } from '@centum/content-schema';
import { fieldOfRing, traceCharge } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CALCULATOR_NOTE, CHAPTER, ENTRANCE, E_CHARGE, K, K_NOTE, M_ELECTRON, M_PROTON, NAMES, VACUUM, agrees, n, numeric, precision, readNumbers, sci, show } from './kit';

/**
 * Entrance items (never cbse12, never in a CBSE level): the number of electrons behind a charge (quantisation, which
 * the 2026-27 CBSE syllabus does not name), the field of a ring on its axis, and the sideways shift of a charge fired
 * across a uniform field (the lab's plates view, which the 2026-27 text does not have). `verify` uses em-sim's
 * fieldOfRing (720 point charges) and traceCharge (Runge–Kutta), and q = ne read back for the count.
 */

const NC = 1e-9;
const CM = 0.01;

export const electronCount: Template<NumericQuestion> = {
  id: `${CHAPTER}.electron-count`,
  chapterId: CHAPTER,
  conceptId: 'quantisation',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const [m, p] = rng.pick([
      [1.6, -6],
      [3.2, -6],
      [4.8, -9],
      [8, -9],
      [1.6, -12],
      [6.4, -7],
    ] as const);
    const q = m * 10 ** p;
    const positive = rng.bool();
    const exact = q / E_CHARGE;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} rubs a neutral plastic rod until it carries a charge of $${positive ? '' : '-'}${sci(m, p)}$ C. How many electrons were ${positive ? 'removed from' : 'added to'} the rod?`,
      conventions: ['Take e = 1.6 × 10⁻¹⁹ C.', precision(3)],
      hints: ['Charge is quantised: q = ne.', 'n = |q|/e.'],
      working: [
        { title: 'Formula', text: '$n = \\dfrac{|q|}{e}$' },
        { title: 'Substitute', text: `$n = \\dfrac{${sci(m, p)}}{1.6\\times10^{-19}}$` },
        { title: 'Answer', text: `$n = ${show(exact, 3).tex}$ electrons ${positive ? 'removed' : 'added'}` },
      ],
      explanation: positive ? 'A positive body has lost electrons; protons do not move in rubbing.' : 'A negative body has gained electrons.',
      exact,
      sig: 3,
      unit: '1',
      errors: [
        { value: E_CHARGE / q, mistake: 'Divided e by q', why: 'q = ne, so n = q/e: a huge number.', misconceptionId: 'n-inverted' },
        { value: (m * 10 ** (p - 6)) / E_CHARGE, mistake: 'Took the charge as if it were in µC', why: 'The charge is given in coulombs; use it as it stands.', misconceptionId: 'microcoulomb-as-coulomb' },
      ],
    });
  },
  verify: (q) => {
    const [charge] = readNumbers(q.prompt);
    // The count from the printed charge, n = |q|/e; it must be the key and a whole number of electrons. The charge
    // has three figures at most, so n to 12 figures is n itself, cleared of the division's float noise.
    const count = Math.abs(charge!) / E_CHARGE;
    return agrees(q, count) && Number.isInteger(Number(count.toPrecision(12)));
  },
};

export const ringAxis: Template<NumericQuestion> = {
  id: `${CHAPTER}.ring-axis`,
  chapterId: CHAPTER,
  conceptId: 'beyond',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const [R, x] = rng.pick([
      [3, 4],
      [4, 3],
      [6, 8],
      [8, 6],
      [5, 12],
    ] as const);
    const Q = rng.pick([1, 2, 4, 5, 8, 10]);
    const r2 = (R * CM) ** 2 + (x * CM) ** 2;
    const exact = (K * Q * NC * x * CM) / r2 ** 1.5;
    return numeric({
      prompt: `A thin ring of radius ${R} cm carries ${Q} nC spread evenly round it. What is the size of the electric field at a point on its axis, ${x} cm from its centre?`,
      conventions: [K_NOTE, VACUUM, CALCULATOR_NOTE, precision(3)],
      hints: ['Each element’s field has a part along the axis and a part across it; the parts across cancel round the ring.', 'E = kQx/(R² + x²)^{3/2}.'],
      working: [
        { title: 'Formula', text: '$E = \\dfrac{kQx}{(R^2 + x^2)^{3/2}}$' },
        { title: 'Substitute', text: `$E = \\dfrac{9\\times10^{9}\\times${Q}\\times10^{-9}\\times${n(x * CM)}}{(${n(r2, 6)})^{3/2}}$` },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{N/C}$, along the axis` },
      ],
      explanation: 'Every element is the same distance √(R² + x²) away and makes the same angle with the axis, so only the axial parts survive.',
      exact,
      sig: 3,
      unit: 'N/C',
      errors: [
        { value: (K * Q * NC) / (x * CM) ** 2, mistake: 'Treated the ring as a point charge at its centre', why: 'The elements are √(R² + x²) away, not x.', misconceptionId: 'ring-as-point' },
        { value: (K * Q * NC) / r2, mistake: 'Added the elements’ fields without their axial parts', why: 'Only the part along the axis, a fraction x/√(R² + x²), survives.', misconceptionId: 'ring-no-cosine' },
        { value: (K * Q * NC * x * CM) / r2 ** 2, mistake: 'Used (R² + x²)² in the denominator', why: 'The power is 3/2.', misconceptionId: 'ring-power-wrong' },
      ],
    });
  },
  verify: (q) => {
    const [R, Q, x] = readNumbers(q.prompt);
    return agrees(q, fieldOfRing({ Q: Q! * NC, R: R! * CM, x: x! * CM, constant: 'k' })[0]);
  },
};

export const plateDeflection: Template<NumericQuestion> = {
  id: `${CHAPTER}.plate-deflection`,
  chapterId: CHAPTER,
  conceptId: 'beyond',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const E = rng.pick([1000, 2000, 3000, 5000]);
    const L = rng.pick([2, 3, 4, 5]);
    const v = rng.pick([2, 3, 4, 5]) * 1e7;
    const a = (E_CHARGE * E) / M_ELECTRON;
    const t = (L * CM) / v;
    const exact = 0.5 * a * t * t * 1000;
    if (exact > 5) return null;
    return numeric({
      prompt: `An electron enters the space between two charged parallel plates moving at $${sci(v / 1e7, 7)}$ m/s, parallel to the plates. The field between them is ${E} N/C, at right angles to the plates, and the plates are ${L} cm long. By how much has the electron been deflected sideways when it leaves the plates, in millimetres? It does not hit a plate.`,
      conventions: ['Take e = 1.6 × 10⁻¹⁹ C and mₑ = 9.1 × 10⁻³¹ kg; neglect gravity.', CALCULATOR_NOTE, precision(3)],
      hints: ['Along the plates the speed is unchanged: t = L/v.', 'Across them it accelerates at eE/m from rest: y = ½(eE/m)t².'],
      working: [
        { title: 'Time and acceleration', text: `$t = \\dfrac{L}{v} = ${show(t, 3).tex}\\,\\text{s}, \\quad a = \\dfrac{eE}{m_e} = ${show(a, 3).tex}\\,\\text{m/s}^2$` },
        { title: 'Shift', text: '$y = \\tfrac12at^2 = \\dfrac{eEL^2}{2m_ev^2}$' },
        { title: 'Answer', text: `$y = ${show(exact, 3).tex}\\,\\text{mm}$` },
      ],
      explanation: 'The path between the plates is a parabola, like a ball thrown sideways, with eE/m in place of g.',
      exact,
      sig: 3,
      unit: 'mm',
      errors: [
        { value: a * t * t * 1000, mistake: 'Left the ½ out of y = ½at²', why: 'From rest across the plates, y = ½at².', misconceptionId: 'deflection-no-half' },
        { value: ((E_CHARGE * E) / M_PROTON) * t * t * 500, mistake: 'Used the proton’s mass', why: 'An electron is about 1840 times lighter, so it is deflected that much more.', misconceptionId: 'deflection-mass-mixed' },
        { value: 0.5 * a * ((L * CM) / Math.sqrt(v)) ** 2 * 1000, mistake: 'Used v in place of v²', why: 'y = eEL²/(2mv²): the time across, L/v, is squared.', misconceptionId: 'deflection-uses-v' },
      ],
    });
  },
  verify: (q) => {
    const [v, E, L] = readNumbers(q.prompt);
    const time = (L! * CM) / v!;
    const trace = traceCharge({ q: -E_CHARGE, m: M_ELECTRON, v0: [v!, 0, 0], B: [0, 0, 0], E: [0, -E!, 0], t: time, steps: 200 });
    const end = trace.r[trace.r.length - 1]!;
    return Math.abs(end[0] - L! * CM) < 1e-9 && agrees(q, Math.abs(end[1]) * 1000);
  },
};

export const entranceTemplates = [electronCount, ringAxis, plateDeflection];
