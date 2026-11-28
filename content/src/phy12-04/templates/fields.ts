import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fieldOfLoop, fieldOfSolenoid, fieldOfWire, type Vec3 } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { roundSig } from '@centum/units';
import { AXES, CBSE, CHAPTER, DIRECTIONS, ENTRANCE, IN_PLANE, MU0, NAMES, OPPOSITE, PLAIN, agrees, directionOf, mcq, n, near, numeric, readNumbers, show, sig3, type Direction } from './kit';

/**
 * Fields of currents (concepts `biot-savart`, `ampere-law`, `circular-loop` and `solenoid`; reprint 4.4–4.7). Every
 * answer is re-found by numerical Biot–Savart integration in @centum/em-sim: a short segment for a current element,
 * the infinite wire for Ampère's result, the loop for its centre and axis, and stacked loops for the solenoid. The
 * solenoid is qualitative for CBSE, so its numeric item is Entrance only.
 */

const PI = Math.PI;
/** μ0/4π and μ0/2π, as the working prints them. */
const K4 = MU0 / (4 * PI);
const K2 = MU0 / (2 * PI);

/** A field in tesla, shown in µT below 1 mT and in mT above. */
function fieldUnit(B: number): { unit: 'µT' | 'mT'; scale: number } {
  return B < 1e-3 ? { unit: 'µT', scale: 1e6 } : { unit: 'mT', scale: 1e3 };
}
const unitTex = (unit: 'µT' | 'mT') => (unit === 'µT' ? '\\mu\\text{T}' : '\\text{mT}');
const scaleOf = (_prompt: string, conventions: string[]) => (conventions.join(' ').includes('in mT') ? 1e3 : conventions.join(' ').includes('in µT') ? 1e6 : 1);

export const elementField: Template<NumericQuestion> = {
  id: `${CHAPTER}.element-field`,
  chapterId: CHAPTER,
  conceptId: 'biot-savart',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const dl = rng.pick([0.5, 1]);
    const r = rng.pick([20, 25, 40, 50]);
    const I = rng.pick([2, 4, 5, 6, 8, 12, 15, 20]);
    const dB = (K4 * I * (dl / 100)) / (r / 100) ** 2;
    return numeric({
      prompt: `A short straight piece of a circuit, ${n(dl)} cm long, carries a steady current of ${I} A. Find the size of the magnetic field it produces at a point ${r} cm away, on the line through its middle at right angles to it.`,
      conventions: [`Treat the piece as a current element. Take μ₀/4π = 10⁻⁷ T m/A.`, ...sig3('T')],
      hints: ['Biot–Savart: dB = (μ₀/4π) I dl sin θ / r².', 'Here θ = 90°, and dl and r must be in metres.'],
      working: [
        { title: 'Formula', text: '$dB = \\dfrac{\\mu_0}{4\\pi}\\,\\dfrac{I\\,dl\\sin\\theta}{r^2}$' },
        { title: 'Substitute', text: `$dB = 10^{-7}\\times\\dfrac{${I}\\times${n(dl / 100, 4)}\\times 1}{(${n(r / 100)})^2}$` },
        { title: 'Answer', text: `$dB = ${show(dB, 3).tex}\\,\\text{T}$, at right angles to both the piece and the line to the point` },
      ],
      explanation: 'The field of a current element falls as 1/r², like Coulomb’s law, but points at right angles to the line joining the element to the point.',
      exact: dB,
      sig: 3,
      unit: 'T',
      errors: [
        { value: (K4 * I * (dl / 100)) / (r / 100), mistake: 'Divided by r instead of r²', why: 'The field of an element falls as the inverse square of the distance.', misconceptionId: 'bs-inverse-r' },
        { value: (MU0 * I * (dl / 100)) / (r / 100) ** 2, mistake: 'Used μ₀ in place of μ₀/4π', why: 'The constant in the Biot–Savart law is μ₀/4π = 10⁻⁷ T m/A.', misconceptionId: 'bs-constant' },
      ],
    });
  },
  verify: (q) => {
    const [dl, I, r] = readNumbers(q.prompt);
    // A segment dl long, integrated numerically: within (dl/2r)²/2 of the element's field, at most 3.2 × 10⁻⁴ here.
    const B = Math.abs(fieldOfWire({ I: I!, d: r! / 100, length: dl! / 100 })[1]);
    return near(q.exact!, B, 5e-4) && q.answer === roundSig(q.exact!, 3);
  },
};

export const wireField: Template<NumericQuestion> = {
  id: `${CHAPTER}.wire-field`,
  chapterId: CHAPTER,
  conceptId: 'ampere-law',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const I = rng.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40]);
    const r = rng.pick([2, 4, 5, 8, 10, 12, 15, 25, 40, 50]);
    const B = (K2 * I) / (r / 100);
    const thing = rng.pick(['A long straight wire', 'A long straight cable', 'A long vertical wire', 'A long straight busbar']);
    return numeric({
      prompt: `${thing} carries a steady current of ${I} A. Find the size of the magnetic field at a point ${r} cm from it.`,
      conventions: [`Take μ₀ = 4π × 10⁻⁷ T m/A.`, ...sig3('µT')],
      hints: ['Ampère’s law round a circle of radius r: B × 2πr = μ₀I.', 'Put r in metres; 1 µT = 10⁻⁶ T.'],
      working: [
        { title: 'Formula', text: '$B = \\dfrac{\\mu_0 I}{2\\pi r}$' },
        { title: 'Substitute', text: `$B = \\dfrac{4\\pi\\times10^{-7}\\times${I}}{2\\pi\\times${n(r / 100)}} = \\dfrac{2\\times10^{-7}\\times${I}}{${n(r / 100)}}$` },
        { title: 'Answer', text: `$B = ${show(B * 1e6, 3).tex}\\,\\mu\\text{T}$` },
      ],
      explanation: 'The field lines are circles round the wire; B falls as 1/r, not 1/r², because the wire is long.',
      exact: B * 1e6,
      sig: 3,
      unit: 'µT',
      errors: [
        { value: ((MU0 * I) / (2 * (r / 100))) * 1e6, mistake: 'Used μ₀I/2r, the field at the centre of a loop', why: 'Round a long straight wire the Amperian circle has length 2πr.', misconceptionId: 'wire-uses-loop' },
        { value: ((K4 * I) / (r / 100)) * 1e6, mistake: 'Used μ₀I/4πr', why: 'Ampère’s law gives B = μ₀I/2πr.', misconceptionId: 'wire-missing-2' },
        { value: ((K2 * I) / (r / 100) ** 2) * 1e6, mistake: 'Divided by r²', why: 'The field of a long wire falls as 1/r.', misconceptionId: 'wire-inverse-square' },
      ],
    });
  },
  verify: (q) => {
    const [I, r] = readNumbers(q.prompt);
    return agrees(q, Math.abs(fieldOfWire({ I: I!, d: r! / 100 })[1]) * 1e6);
  },
};

/** Rotate an in-plane vector by a quarter turn n times (anticlockwise). */
const QUARTER: Record<Direction, number> = { right: 0, up: 1, left: 2, down: 3, out: 0, into: 0 };
const rotate = (v: Vec3, quarters: number): Vec3 => {
  let [x, y] = [v[0], v[1]];
  for (let k = 0; k < quarters; k++) [x, y] = [-y, x];
  return [x, y, v[2]];
};

export const wireFieldDirection: Template<McqQuestion> = {
  id: `${CHAPTER}.wire-field-direction`,
  chapterId: CHAPTER,
  conceptId: 'ampere-law',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const current = rng.pick(['out', 'into'] as Direction[]);
    const side = rng.pick(IN_PLANE);
    // Grip rule: for a current out of the page the field circles anticlockwise, so at a point to the right it is up.
    const anticlockwise: Record<Direction, Direction> = { right: 'up', up: 'left', left: 'down', down: 'right', out: 'out', into: 'into' };
    const B = current === 'out' ? anticlockwise[side] : OPPOSITE[anticlockwise[side]];
    const who = rng.pick(NAMES);
    return mcq(rng, {
      prompt: `A long straight wire runs at right angles to the page and carries a current ${PLAIN[current]}. ${who} places a small compass at a point P ${side === 'up' || side === 'down' ? `${side === 'up' ? 'above' : 'below'} the wire on the page` : `${PLAIN[side]} of the wire`}. Which way does the magnetic field of the wire point at P?`,
      conventions: [AXES, 'Ignore the earth’s field.'],
      hints: ['Grip the wire with the right hand, thumb along the current: the fingers curl the way B goes.', 'B is a tangent to the circle through P centred on the wire.'],
      working: [
        { title: 'Grip rule', text: `Current ${PLAIN[current]}: the field lines circle ${current === 'out' ? 'anticlockwise' : 'clockwise'} as seen on the page.` },
        { title: 'At P', text: `The tangent to that circle at P points ${PLAIN[B]}.` },
      ],
      explanation: 'The field of a straight current is never along the line to the wire and never along the wire: it circles round it.',
      correct: DIRECTIONS[B].text,
      errors: [
        { value: DIRECTIONS[OPPOSITE[B]].text, mistake: 'Curled the field the wrong way round', why: 'With the right thumb along the current, the fingers give the sense of B.', misconceptionId: 'grip-reversed', key: true },
        { value: DIRECTIONS[side].text, mistake: 'Pointed the field away from the wire', why: 'The field of a current is not radial, as an electric field of a line charge is.', misconceptionId: 'field-radial' },
        { value: DIRECTIONS[current].text, mistake: 'Pointed the field along the current', why: 'B circles round the wire, at right angles to the current.', misconceptionId: 'field-along-current' },
      ],
    });
  },
  verify: (q) => {
    const out = q.prompt.includes('current out of the page');
    const side: Direction = q.prompt.includes('above the wire') ? 'up' : q.prompt.includes('below the wire') ? 'down' : q.prompt.includes('to the left of') ? 'left' : 'right';
    // em-sim: wire on the z axis, current along +z, point at +x. Turn the picture so that +x becomes P's side.
    const B = rotate(fieldOfWire({ I: out ? 5 : -5, d: 0.1 }), QUARTER[side]);
    const d = directionOf(B);
    return d !== null && q.options.find((o) => o.id === q.answer)!.text === DIRECTIONS[d].text;
  },
};

export const twoWiresField: Template<NumericQuestion> = {
  id: `${CHAPTER}.two-wires-field`,
  chapterId: CHAPTER,
  conceptId: 'ampere-law',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const d = rng.pick([4, 6, 8, 10, 12, 20]);
    const a = rng.pick([d / 2, d / 4, (3 * d) / 4]);
    const I1 = rng.pick([2, 3, 4, 5, 6, 8, 10, 12]);
    const I2 = rng.pick([2, 3, 4, 5, 6, 8, 10, 12]);
    const same = rng.bool();
    const B1 = (K2 * I1) / (a / 100);
    const B2 = (K2 * I2) / ((d - a) / 100);
    const net = same ? Math.abs(B1 - B2) : B1 + B2;
    if (net < 0.1 * Math.max(B1, B2)) return null;
    return numeric({
      prompt: `Two long straight parallel wires P and Q are ${d} cm apart and carry currents of ${I1} A and ${I2} A ${same ? 'in the same direction' : 'in opposite directions'}. Find the size of the magnetic field at the point between them, on the line joining them, ${n(a)} cm from P.`,
      conventions: [`Take μ₀ = 4π × 10⁻⁷ T m/A.`, ...sig3('µT')],
      hints: ['Find each wire’s field there with B = μ₀I/2πr.', same ? 'Between two currents in the same direction the two fields point opposite ways.' : 'Between two opposite currents the two fields point the same way.'],
      working: [
        { title: 'From P', text: `$B_P = \\dfrac{2\\times10^{-7}\\times${I1}}{${n(a / 100, 4)}} = ${show(B1 * 1e6, 3).tex}\\,\\mu\\text{T}$` },
        { title: 'From Q', text: `$B_Q = \\dfrac{2\\times10^{-7}\\times${I2}}{${n((d - a) / 100, 4)}} = ${show(B2 * 1e6, 3).tex}\\,\\mu\\text{T}$` },
        { title: 'Combine', text: same ? `Opposite directions: $B = |B_P - B_Q| = ${show(net * 1e6, 3).tex}\\,\\mu\\text{T}$` : `Same direction: $B = B_P + B_Q = ${show(net * 1e6, 3).tex}\\,\\mu\\text{T}$` },
      ],
      explanation: 'Fields add as vectors. The grip rule for each wire gives the direction of its field at the point before the sizes are combined.',
      exact: net * 1e6,
      sig: 3,
      unit: 'µT',
      errors: [
        { value: (same ? B1 + B2 : Math.abs(B1 - B2)) * 1e6, mistake: same ? 'Added the two fields' : 'Subtracted the two fields', why: same ? 'Between currents in the same direction the fields oppose.' : 'Between opposite currents the fields point the same way and add.', misconceptionId: 'fields-added-wrongly' },
        { value: (net / 2) * 1e6, mistake: 'Used μ₀I/4πr for each wire', why: 'Each long wire gives μ₀I/2πr.', misconceptionId: 'wire-missing-2' },
      ],
    });
  },
  verify: (q) => {
    const [d, I1, I2, a] = readNumbers(q.prompt);
    const same = q.prompt.includes('same direction');
    // P on the z axis and Q at x = d; the point at x = a. Q's field at a point on its −x side is its +x field turned half a turn.
    const fromP = fieldOfWire({ I: I1!, d: a! / 100 });
    const fromQ = rotate(fieldOfWire({ I: same ? I2! : -I2!, d: (d! - a!) / 100 }), 2);
    return agrees(q, Math.abs(fromP[1] + fromQ[1]) * 1e6);
  },
};

export const loopCentre: Template<NumericQuestion> = {
  id: `${CHAPTER}.loop-centre`,
  chapterId: CHAPTER,
  conceptId: 'circular-loop',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const N = rng.pick([1, 10, 20, 25, 50, 200, 250]);
    const R = rng.pick([2, 4, 5, 10, 12, 15, 20, 25]);
    const I = rng.pick([0.5, 1, 2, 2.5, 3, 4, 5]);
    const diameter = rng.bool(0.35);
    const B = (MU0 * N * I) / (2 * (R / 100));
    const { unit, scale } = fieldUnit(B);
    const coil = N === 1 ? 'A single circular loop of wire' : `A flat circular coil of ${N} turns`;
    const size = diameter ? `diameter ${2 * R} cm` : `radius ${R} cm`;
    return numeric({
      prompt: `${coil}, ${N === 1 ? 'of' : 'each of'} ${size}, carries a current of ${n(I)} A. Find the size of the magnetic field at its centre.`,
      conventions: [`Take μ₀ = 4π × 10⁻⁷ T m/A.`, ...sig3(unit)],
      hints: ['At the centre B = μ₀NI/2R.', diameter ? 'R is the radius: half the diameter, in metres.' : 'Put R in metres.'],
      working: [
        { title: 'Formula', text: '$B = \\dfrac{\\mu_0 N I}{2R}$' },
        { title: 'Substitute', text: `$B = \\dfrac{4\\pi\\times10^{-7}\\times${N}\\times${n(I)}}{2\\times${n(R / 100)}}$` },
        { title: 'Answer', text: `$B = ${show(B * scale, 3).tex}\\,${unitTex(unit)}$, along the axis (right-hand thumb rule)` },
      ],
      explanation: 'Every element of the loop is the same distance R from the centre and at right angles to the line to it, so all their fields add along the axis.',
      exact: B * scale,
      sig: 3,
      unit,
      errors: [
        { value: (B / PI) * scale, mistake: 'Used μ₀I/2πR, the field of a long straight wire', why: 'Biot–Savart round the loop gives μ₀NI/2R at the centre.', misconceptionId: 'loop-uses-wire' },
        ...(N > 1 ? [{ value: (B / N) * scale, mistake: 'Left out the number of turns', why: 'Each turn adds its own μ₀I/2R.', misconceptionId: 'loop-no-n' }] : []),
        ...(diameter ? [{ value: (B / 2) * scale, mistake: 'Used the diameter as R', why: 'R in μ₀NI/2R is the radius.', misconceptionId: 'loop-diameter' }] : []),
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const single = q.prompt.startsWith('A single');
    const [N, size, I] = single ? [1, nums[0]!, nums[1]!] : [nums[0]!, nums[1]!, nums[2]!];
    const R = (q.prompt.includes('diameter') ? size / 2 : size) / 100;
    return agrees(q, N * fieldOfLoop({ I, R, x: 0 })[0] * scaleOf(q.prompt, q.conventions));
  },
};

/** Radius and axial distance (cm) with R² + x² a perfect square, so (R² + x²)^3/2 works out by hand. */
const TRIPLES: [number, number][] = [
  [3, 4],
  [4, 3],
  [6, 8],
  [8, 6],
  [5, 12],
  [12, 5],
];

export const loopAxis: Template<NumericQuestion> = {
  id: `${CHAPTER}.loop-axis`,
  chapterId: CHAPTER,
  conceptId: 'circular-loop',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [R, x] = rng.pick(TRIPLES);
    const N = rng.pick([10, 20, 40, 50, 100]);
    const I = rng.pick([0.5, 1, 2, 2.5, 4, 5]);
    const r = R / 100;
    const X = x / 100;
    const B = (MU0 * N * I * r * r) / (2 * (r * r + X * X) ** 1.5);
    const { unit, scale } = fieldUnit(B);
    const hyp = Math.round(Math.hypot(R, x));
    return numeric({
      prompt: `A circular coil of ${N} turns and radius ${R} cm carries a current of ${n(I)} A. Find the size of the magnetic field at a point on its axis ${x} cm from its centre.`,
      conventions: [`Take μ₀ = 4π × 10⁻⁷ T m/A.`, ...sig3(unit)],
      hints: ['On the axis B = μ₀NIR²/2(R² + x²)^3/2.', `Here R² + x² = ${hyp}² cm², so (R² + x²)^3/2 = ${hyp}³ cm³.`],
      working: [
        { title: 'Formula', text: '$B = \\dfrac{\\mu_0 N I R^2}{2(R^2 + x^2)^{3/2}}$' },
        { title: 'Substitute', text: `$B = \\dfrac{4\\pi\\times10^{-7}\\times${N}\\times${n(I)}\\times(${n(r)})^2}{2\\times(${n(hyp / 100)})^3}$` },
        { title: 'Answer', text: `$B = ${show(B * scale, 3).tex}\\,${unitTex(unit)}$, along the axis` },
      ],
      explanation: 'Only the components of the elements’ fields along the axis survive; the sideways parts cancel in pairs across a diameter.',
      exact: B * scale,
      sig: 3,
      unit,
      errors: [
        { value: ((MU0 * N * I) / (2 * r)) * scale, mistake: 'Used the field at the centre', why: 'Away from the centre the field falls: the distance to every element is √(R² + x²).', misconceptionId: 'axis-uses-centre' },
        { value: ((MU0 * N * I * r * r) / (2 * (r * r + X * X))) * scale, mistake: 'Used the power 1 instead of 3/2', why: 'The field goes as R²/(R² + x²)^3/2.', misconceptionId: 'axis-power-one' },
        { value: ((MU0 * N * I * r * r) / (2 * X ** 3)) * scale, mistake: 'Used the far-field result μ₀NIR²/2x³', why: 'That holds only for x much larger than R.', misconceptionId: 'axis-dipole-near' },
      ],
    });
  },
  verify: (q) => {
    const [N, R, I, x] = readNumbers(q.prompt);
    return agrees(q, N! * fieldOfLoop({ I: I!, R: R! / 100, x: x! / 100 })[0] * scaleOf(q.prompt, q.conventions));
  },
};

/** Fractions B/B₀ for which (1 + x²/R²)^3/2 = B₀/B works out: x/R = √3, 2√2, √15, 4/3 and 3/4. */
const FRACTIONS: { text: string; f: number; ratio: string }[] = [
  { text: '1/8', f: 1 / 8, ratio: '\\sqrt{3}' },
  { text: '1/27', f: 1 / 27, ratio: '2\\sqrt{2}' },
  { text: '1/64', f: 1 / 64, ratio: '\\sqrt{15}' },
  { text: '27/125', f: 27 / 125, ratio: '4/3' },
  { text: '64/125', f: 64 / 125, ratio: '3/4' },
];

/**
 * The distance (cm) along the axis of a loop of radius R cm at which the numerically integrated field is f of its
 * centre value, by bisection (no axial formula). Cached by geometry: there are few (R, f) pairs, and the harness
 * checks 300 seeds.
 */
const distanceCache = new Map<string, number>();
function axialDistance(R: number, f: number): number {
  const key = `${R}|${f}`;
  const hit = distanceCache.get(key);
  if (hit !== undefined) return hit;
  const centre = fieldOfLoop({ I: 1, R: R / 100, x: 0 })[0];
  let [lo, hi] = [0, 10 * R];
  for (let k = 0; k < 45; k++) {
    const mid = (lo + hi) / 2;
    if (fieldOfLoop({ I: 1, R: R / 100, x: mid / 100 })[0] / centre > f) lo = mid;
    else hi = mid;
  }
  const x = (lo + hi) / 2;
  distanceCache.set(key, x);
  return x;
}

/** The field (T per ampere) at the middle of a solenoid of stacked loops, cached by geometry (B is linear in I). */
const solenoidCache = new Map<string, number>();
function solenoidPerAmp(Lcm: number, rcm: number, N: number): number {
  const key = `${Lcm}|${rcm}|${N}`;
  const hit = solenoidCache.get(key);
  if (hit !== undefined) return hit;
  const B = fieldOfSolenoid({ n: N / (Lcm / 100), I: 1, length: Lcm / 100, radius: rcm / 100, x: 0 })[0];
  solenoidCache.set(key, B);
  return B;
}

export const loopAxisDistance: Template<NumericQuestion> = {
  id: `${CHAPTER}.loop-axis-distance`,
  chapterId: CHAPTER,
  conceptId: 'circular-loop',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const { text, f, ratio } = rng.pick(FRACTIONS);
    const R = rng.pick([4, 5, 6, 9, 10, 12, 15]);
    const k = Math.cbrt(1 / f) ** 2;
    const x = R * Math.sqrt(k - 1);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} measures the magnetic field at the centre of a circular coil of radius ${R} cm. How far from the centre, along the axis, does the field fall to ${text} of that value?`,
      conventions: sig3('cm'),
      hints: ['Divide the axial field by the centre field: B/B₀ = R³/(R² + x²)^3/2.', 'Set that equal to the fraction and solve for x.'],
      working: [
        { title: 'Ratio', text: '$\\dfrac{B}{B_0} = \\dfrac{R^3}{(R^2 + x^2)^{3/2}} = \\left(1 + \\dfrac{x^2}{R^2}\\right)^{-3/2}$' },
        { title: 'Solve', text: `$\\left(1 + \\dfrac{x^2}{R^2}\\right)^{3/2} = ${text.includes('/') ? `\\dfrac{${text.split('/')[1]}}{${text.split('/')[0]}}` : text}$, so $1 + \\dfrac{x^2}{R^2} = ${n(k, 4)}$ and $\\dfrac{x}{R} = ${ratio}$` },
        { title: 'Answer', text: `$x = ${show(x, 3).tex}\\,\\text{cm}$` },
      ],
      explanation: 'The field on the axis falls off slowly at first and then, far out, as 1/x³, like the field of a dipole.',
      exact: x,
      sig: 3,
      unit: 'cm',
      errors: [
        { value: R * Math.sqrt(1 / f - 1), mistake: 'Used the power 1 instead of 3/2', why: 'B/B₀ = (1 + x²/R²)^−3/2, so first take the 2/3 power.', misconceptionId: 'axis-power-one' },
        { value: R * Math.cbrt(1 / f), mistake: 'Used the far-field 1/x³ law near the coil', why: 'B ∝ 1/x³ holds only for x ≫ R; use the full axial formula.', misconceptionId: 'axis-dipole-near' },
      ],
    });
  },
  verify: (q) => {
    const [R, a, b] = readNumbers(q.prompt);
    return agrees(q, axialDistance(R!, a! / b!), 1e-6);
  },
};

export const solenoidField: Template<NumericQuestion> = {
  id: `${CHAPTER}.solenoid-field`,
  chapterId: CHAPTER,
  conceptId: 'solenoid',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 2,
  generate(rng) {
    // At least 5 turns per cm on a 0.4–0.5 cm radius, so the stacked loops of the check smooth out to well under 10⁻⁴.
    const L = rng.pick([40, 50, 60]);
    const r = rng.pick([0.4, 0.5]);
    const N = L * rng.pick([5, 6, 8, 10]);
    const I = rng.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
    const B = (MU0 * N * I) / (L / 100);
    return numeric({
      prompt: `(Entrance) A closely wound solenoid ${L} cm long and ${n(r)} cm in radius has ${N} turns and carries a current of ${n(I)} A. Treating it as a long solenoid, find the magnetic field inside it near its middle.`,
      conventions: [`Take μ₀ = 4π × 10⁻⁷ T m/A.`, ...sig3('mT')],
      hints: ['Inside a long solenoid B = μ₀nI, with n the number of turns per metre.', 'n = N/L, with L in metres.'],
      working: [
        { title: 'Turns per metre', text: `$n = \\dfrac{${N}}{${n(L / 100)}} = ${n(N / (L / 100), 1)}\\,\\text{m}^{-1}$` },
        { title: 'Field', text: `$B = \\mu_0 n I = 4\\pi\\times10^{-7}\\times${n(N / (L / 100), 1)}\\times${n(I)}$` },
        { title: 'Answer', text: `$B = ${show(B * 1e3, 3).tex}\\,\\text{mT}$, along the axis` },
      ],
      explanation: 'The field inside a long solenoid does not depend on its radius or on where you are inside it, away from the ends; at an end it is half as much.',
      exact: B * 1e3,
      sig: 3,
      unit: 'mT',
      errors: [
        { value: MU0 * N * I * 1e3, mistake: 'Used the total number of turns for n', why: 'n is the number of turns per metre of length.', misconceptionId: 'solenoid-total-n' },
        { value: (B / 2) * 1e3, mistake: 'Gave the field at an end', why: 'Near the middle of a long solenoid B = μ₀nI; it halves only at the ends.', misconceptionId: 'solenoid-end-value' },
      ],
    });
  },
  verify: (q) => {
    const [L, r, N, I] = readNumbers(q.prompt);
    // Stacked loops (finite length L and radius r): within (2r/L)²/2 of the long-solenoid value, at most 3.2 × 10⁻⁴ here.
    const B = solenoidPerAmp(L!, r!, N!) * I! * 1e3;
    return near(q.exact!, B, 5e-4) && q.answer === roundSig(q.exact!, 3);
  },
};

export const fieldTemplates = [elementField, wireField, wireFieldDirection, twoWiresField, loopCentre, loopAxis, loopAxisDistance, solenoidField] as Template[];
