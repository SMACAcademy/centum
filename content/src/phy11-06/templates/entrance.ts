import type { CommonError, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, BODY, bodyIn, type BodyId, CALCULATOR_NOTE, ENTRANCE, farFrom, G, G_NOTE, gOf, handOk, inertiaBySlices, JEE_ADV, meta, near, nt, numeric, readNumbers, sig3, t3, tidy, zeroAt } from './kit';

/**
 * The two Entrance extras of the chapter (content-plan §3.1 row 6): the parallel and perpendicular axes theorems
 * (concept `axes-theorems`; JEE Main, JEE Advanced and NEET) and rolling without slipping (concept `rolling`; JEE
 * Advanced only). Neither is in the reprint or the CBSE list, so no item here carries cbse11. `verify` sums r² dm over
 * the body in the plane, or steps the forces on a rolling body, never the theorem or the closed formula.
 */

// ---------------------------------------------------------------- axes-theorems

type Shift = 'disc-rim' | 'ring-rim' | 'sphere-tangent' | 'rod-end' | 'disc-plane' | 'ring-plane';
/**
 * Each case: the body, the new axis in words, the standard result it starts from, and the moments in units of M s²
 * (s = the radius, or the rod's length): `cm` about the parallel axis through the centre, `d2` the added Md².
 */
const SHIFTS: Record<Shift, { body: string; size: 'radius' | 'length'; axis: string; given: string; cm: number; d2: number; wrongD2: number; central?: number; cmTex: string }> = {
  'disc-rim': { body: 'uniform circular disc', size: 'radius', axis: 'an axis at right angles to its plane through a point on its rim', given: 'About the parallel axis through its centre, I = ½MR².', cm: 0.5, d2: 1, wrongD2: 4, cmTex: '\\tfrac{1}{2}MR^2' },
  'ring-rim': { body: 'thin uniform ring', size: 'radius', axis: 'an axis at right angles to its plane through a point on the ring', given: 'About the parallel axis through its centre, I = MR².', cm: 1, d2: 1, wrongD2: 4, cmTex: 'MR^2' },
  'sphere-tangent': { body: 'uniform solid sphere', size: 'radius', axis: 'an axis that touches its surface (a tangent)', given: 'About a diameter, I = (2/5)MR².', cm: 0.4, d2: 1, wrongD2: 4, cmTex: '\\tfrac{2}{5}MR^2' },
  'rod-end': { body: 'thin uniform rod', size: 'length', axis: 'an axis at right angles to it through one end', given: 'About the parallel axis through its middle, I = ML²/12.', cm: 1 / 12, d2: 1 / 4, wrongD2: 1, cmTex: '\\tfrac{1}{12}ML^2' },
  'disc-plane': { body: 'uniform circular disc', size: 'radius', axis: 'an axis that lies in its plane and touches its rim (a tangent)', given: 'About the axis through its centre at right angles to its plane, I = ½MR².', cm: 0.25, d2: 1, wrongD2: 4, central: 0.5, cmTex: '\\tfrac{1}{4}MR^2' },
  'ring-plane': { body: 'thin uniform ring', size: 'radius', axis: 'an axis that lies in its plane and touches it (a tangent)', given: 'About the axis through its centre at right angles to its plane, I = MR².', cm: 0.5, d2: 1, wrongD2: 4, central: 1, cmTex: '\\tfrac{1}{2}MR^2' },
};

/** The answer and named mistakes of one case, for mass M and radius or length s. */
function shiftCase(id: Shift, M: number, s: number): { answer: number; errors: CommonError<number>[] } {
  const c = SHIFTS[id];
  const unit = M * s * s;
  const rod = c.size === 'length';
  const errors: CommonError<number>[] = [
    { value: c.cm * unit, mistake: 'Left out the Md² term', why: 'That is the moment of inertia about the parallel axis through the centre of mass; the new axis is a distance d away, so add Md².', key: true, misconceptionId: 'md2-dropped' },
    { value: c.d2 * unit, mistake: 'Gave only Md²', why: 'Md² is the part for moving the axis; the body also has its own moment of inertia about the parallel axis through its centre.', misconceptionId: 'cm-term-dropped' },
    { value: (c.cm + c.wrongD2) * unit, mistake: rod ? 'Took the whole length of the rod as d' : 'Took the diameter as d', why: rod ? 'd is the distance from the end to the middle of the rod, L/2.' : 'd is the distance from the new axis to the centre of the body: one radius.', misconceptionId: 'wrong-axis-distance' },
  ];
  if (c.central !== undefined) errors.push({ value: (c.central + c.d2) * unit, mistake: 'Started from the axis at right angles to the plane', why: 'The theorem needs the axis through the centre parallel to the new one: a diameter. By the perpendicular axes theorem that is half the central value.', misconceptionId: 'not-parallel-axis' });
  return { answer: (c.cm + c.d2) * unit, errors };
}

const SHIFT_CASES: { id: Shift; M: number; s: number }[] = [];
for (const id of Object.keys(SHIFTS) as Shift[])
  for (const M of [2, 3, 4, 5, 6, 8])
    for (const s of SHIFTS[id].size === 'length' ? [0.6, 1.2, 1.5, 2] : [0.1, 0.2, 0.3, 0.4]) {
      // The axes lab opens on a 3 kg disc of radius 0.2 m.
      if (id.startsWith('disc') && M === 3 && s === 0.2) continue;
      // One rod of the square frame in hand-written question 31.
      if (id === 'rod-end' && M === 3 && s === 2) continue;
      const { answer, errors } = shiftCase(id, M, s);
      if (answer >= 0.02 && tidy(answer, 4) && handOk(answer) && farFrom(answer, errors.map((e) => e.value))) SHIFT_CASES.push({ id, M, s });
    }

export const axisParallel: Template<NumericQuestion> = {
  ...meta('axis-parallel', 'axes-theorems', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const id = rng.pick(Object.keys(SHIFTS) as Shift[]);
    const { M, s } = rng.pick(SHIFT_CASES.filter((c) => c.id === id));
    const c = SHIFTS[id];
    const { answer, errors } = shiftCase(id, M, s);
    const rod = c.size === 'length';
    const d = rod ? s / 2 : s;
    return numeric({
      prompt: `A ${c.body} has mass ${M} kg and ${rod ? 'length' : 'radius'} ${s} m. What is its moment of inertia about ${c.axis}, in kg m²?`,
      conventions: [c.given, sig3],
      hints: [
        c.central === undefined ? 'Use the parallel axes theorem: I = I_cm + Md².' : 'First find I about a diameter from the perpendicular axes theorem: twice it equals the central value.',
        `d is the distance between the new axis and the parallel axis through the centre: ${rod ? 'half the length' : 'one radius'}.`,
      ],
      working: [
        c.central === undefined
          ? { title: 'Through the centre', text: `$I_{\\text{cm}} = ${c.cmTex} = ${nt(c.cm * M * s * s, 5)}\\ \\text{kg m}^2$` }
          : { title: 'About a diameter', text: `By symmetry $2I_{\\text{dia}} = I_{\\text{central}}$, so $I_{\\text{dia}} = ${c.cmTex} = ${nt(c.cm * M * s * s, 5)}\\ \\text{kg m}^2$` },
        { title: 'Shift', text: `$Md^2 = ${M}\\times${nt(d, 3)}^2 = ${nt(M * d * d, 5)}\\ \\text{kg m}^2$` },
        { title: 'Answer', text: `$I = I_{\\text{cm}} + Md^2 = ${t3(answer)}\\ \\text{kg m}^2$` },
      ],
      explanation: 'Of all parallel axes, the one through the centre of mass gives the least moment of inertia; moving away from it always adds Md².',
      exact: answer,
      unit: 'kg m²',
      errors,
    });
  },
  verify: (q) => {
    const [M, s] = readNumbers(q.prompt);
    const inPlane = q.prompt.includes('lies in its plane');
    let I = 0;
    let mass = 0;
    if (q.prompt.includes('rod')) {
      const N = 20000;
      for (let k = 0; k < N; k++) I += (M! / N) * (((k + 0.5) * s!) / N) ** 2;
      return near(I, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
    }
    if (q.prompt.includes('sphere')) {
      // Sum r² dm over the whole sphere in cylindrical cells, with the axis along z through (R, 0).
      const N = 150;
      for (let i = 0; i < N; i++) {
        const z = -s! + ((i + 0.5) * 2 * s!) / N;
        const top = Math.sqrt(s! * s! - z * z);
        for (let j = 0; j < N; j++) {
          const r = ((j + 0.5) * top) / N;
          const cell = r * top;
          for (let k = 0; k < 8; k++) {
            const phi = (k * Math.PI) / 4;
            mass += cell;
            I += cell * ((r * Math.cos(phi) - s!) ** 2 + (r * Math.sin(phi)) ** 2);
          }
        }
      }
      return near((M! * I) / mass, q.exact ?? NaN, 1e-3) && agrees(q, q.exact ?? NaN);
    }
    // Disc or ring: sum r² dm over the plane, with the axis through (R, 0), at right angles to the plane or along y.
    const ring = q.prompt.includes('ring');
    const rings = ring ? 1 : 400;
    const around = 400;
    for (let i = 0; i < rings; i++) {
      const r = ring ? s! : ((i + 0.5) * s!) / rings;
      for (let j = 0; j < around; j++) {
        const phi = ((j + 0.5) * 2 * Math.PI) / around;
        const x = r * Math.cos(phi) - s!;
        const y = r * Math.sin(phi);
        mass += r;
        I += r * (inPlane ? x * x : x * x + y * y);
      }
    }
    return near((M! * I) / mass, q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

type Sheet = { M: number; a: number; b: number };
const SHEETS: Sheet[] = [];
const sheetErrors = ({ M, a, b }: Sheet) => [(M * a * a) / 12, (M * (a + b) ** 2) / 12, (M * (a * a - b * b)) / 12];
for (const M of [1.2, 2.4, 3, 3.6, 4.8, 6])
  for (const [a, b] of [[0.4, 0.3], [0.5, 0.2], [0.6, 0.4], [0.8, 0.6], [0.8, 0.4], [1, 0.4], [1, 0.5], [1.2, 0.5], [1.2, 0.8]] as const) {
    const I = (M * (a * a + b * b)) / 12;
    if (I >= 0.02 && tidy(I, 4) && handOk(I) && farFrom(I, sheetErrors({ M, a, b }))) SHEETS.push({ M, a, b });
  }

export const sheetAxis: Template<NumericQuestion> = {
  ...meta('sheet-axis', 'axes-theorems', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const c = rng.pick(SHEETS);
    const { M, a, b } = c;
    const I = (M * (a * a + b * b)) / 12;
    const [one, sum, minus] = sheetErrors(c);
    return numeric({
      prompt: `A thin uniform rectangular sheet of metal has mass ${M} kg and sides ${a} m and ${b} m. What is its moment of inertia about the axis through its centre at right angles to its plane, in kg m²?`,
      conventions: ['About an axis in its plane, through its centre and parallel to one side, the moment of inertia is (mass) × (length of the other side)²/12.', sig3],
      hints: ['Take two axes in the plane of the sheet, through the centre and parallel to the two sides.', 'For a flat sheet, I_z = Iₓ + I_y.'],
      working: [
        { title: 'In the plane', text: `$I_x = \\dfrac{${M}\\times${b}^2}{12} = ${nt((M * b * b) / 12, 5)}$, $\\;I_y = \\dfrac{${M}\\times${a}^2}{12} = ${nt((M * a * a) / 12, 5)}\\ \\text{kg m}^2$` },
        { title: 'Perpendicular axes', text: '$I_z = I_x + I_y = \\dfrac{M(a^2 + b^2)}{12}$' },
        { title: 'Answer', text: `$I_z = ${t3(I)}\\ \\text{kg m}^2$` },
      ],
      explanation: 'The perpendicular axes theorem holds only for flat bodies, because every point then has r² = x² + y².',
      exact: I,
      unit: 'kg m²',
      errors: [
        { value: one!, mistake: 'Used only one of the two axes in the plane', why: 'The axis at right angles to the plane needs the sum of both: I_z = Iₓ + I_y.', key: true, misconceptionId: 'one-plane-axis' },
        { value: sum!, mistake: 'Added the sides before squaring', why: 'It is the squares that add, a² + b², not the sides.', misconceptionId: 'sides-added-first' },
        { value: minus!, mistake: 'Subtracted the two moments of inertia', why: 'Moments of inertia are never negative and here they add: r² = x² + y².', misconceptionId: 'moments-subtracted' },
      ],
    });
  },
  verify: (q) => {
    const [M, a, b] = readNumbers(q.prompt);
    const N = 400;
    let I = 0;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const x = -a! / 2 + ((i + 0.5) * a!) / N;
        const y = -b! / 2 + ((j + 0.5) * b!) / N;
        I += (M! / (N * N)) * (x * x + y * y);
      }
    return near(I, q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- rolling

const ROLLERS = ['ring', 'disc', 'solid-cylinder', 'hollow-cylinder', 'sphere'] as const;
/** The other shape a learner would mix this one up with: a hollow one for a solid one, and the other way round. */
const swapped = (id: BodyId) => (BODY[id].factor === 1 ? 0.5 : 1);
const swapName = (id: BodyId) => (BODY[id].factor === 1 ? 'a solid disc or cylinder' : 'a ring or a hollow cylinder');

const KES: { body: BodyId; m: number; v: number }[] = [];
const keErrors = (body: BodyId, m: number, v: number) => [0.5 * m * v * v, 0.5 * BODY[body].factor * m * v * v, 0.5 * m * v * v * (1 + swapped(body))];
for (const body of ROLLERS)
  for (const m of [0.5, 0.8, 1.5, 2, 3, 4, 5])
    for (const v of [2, 3, 4, 5, 6]) {
      const K = 0.5 * m * v * v * (1 + BODY[body].factor);
      if (tidy(K, 2) && handOk(K) && farFrom(K, keErrors(body, m, v))) KES.push({ body, m, v });
    }

export const rollKe: Template<NumericQuestion> = {
  ...meta('roll-ke', 'rolling', 'medium', JEE_ADV),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { body, m, v } = rng.pick(KES);
    const b = BODY[body];
    const K = 0.5 * m * v * v * (1 + b.factor);
    const [slide, rotOnly, other] = keErrors(body, m, v);
    return numeric({
      prompt: `A ${b.name} of mass ${m} kg rolls without slipping along a level floor. Its centre moves at ${v} m/s. What is its total kinetic energy, in J?`,
      hints: ['Total kinetic energy = ½mv² for the centre of mass + ½Iω² about it.', 'Rolling without slipping: ω = v/R, so the radius cancels.'],
      working: [
        { title: 'Two parts', text: `$K = \\tfrac{1}{2}mv^2 + \\tfrac{1}{2}I\\omega^2$, with $I = ${b.tex.replace('M', 'm')}$ and $\\omega = \\dfrac{v}{R}$` },
        { title: 'Combine', text: `$K = \\tfrac{1}{2}mv^2\\,(1 + ${nt(b.factor, 2)}) = \\tfrac{1}{2}\\times${m}\\times${v}^2\\times${nt(1 + b.factor, 2)}$` },
        { title: 'Answer', text: `$K = ${t3(K)}\\ \\text{J}$` },
      ],
      explanation: 'The share of the energy in the turning depends only on the shape of the body, not on its mass or radius.',
      exact: K,
      unit: 'J',
      errors: [
        { value: slide!, mistake: 'Left out the energy of turning', why: '½mv² is the energy of the centre’s motion alone; a rolling body also has ½Iω².', key: true, misconceptionId: 'rotation-ignored' },
        { value: rotOnly!, mistake: 'Left out the energy of moving forward', why: '½Iω² is the energy of turning about the centre; add ½mv² for the motion of the centre.', misconceptionId: 'translation-ignored' },
        { value: other!, mistake: `Used the moment of inertia of ${swapName(body)}`, why: `This body has I = ${b.text.replace('M', 'm')} about the axis through its centre.`, misconceptionId: 'wrong-shape' },
      ],
    });
  },
  verify: (q) => {
    const [m, v] = readNumbers(q.prompt);
    // About the line of contact the body only turns: K = ½(I_cm + mR²)(v/R)², with I_cm summed over slices (R = 1 m).
    const I = inertiaBySlices(bodyIn(q.prompt), m!, 1) + m!;
    return near(0.5 * I * v! * v!, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const DROPS: { body: BodyId; h: number; th: number }[] = [];
const dropErrors = (body: BodyId, h: number) => [Math.sqrt(2 * G * h), Math.sqrt((2 * G * h) / (1 + swapped(body))), (2 * G * h) / (1 + BODY[body].factor)];
for (const body of ROLLERS)
  for (const h of [0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 1.8])
    for (const th of [20, 25, 30]) {
      const v = Math.sqrt((2 * G * h) / (1 + BODY[body].factor));
      if (handOk(v) && farFrom(v, dropErrors(body, h))) DROPS.push({ body, h, th });
    }

export const rollSpeed: Template<NumericQuestion> = {
  ...meta('roll-speed', 'rolling', 'complex', JEE_ADV),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { body, h, th } = rng.pick(DROPS);
    const b = BODY[body];
    const v = Math.sqrt((2 * G * h) / (1 + b.factor));
    const [slide, other, squared] = dropErrors(body, h);
    return numeric({
      prompt: `A ${b.name} starts from rest and rolls without slipping down a slope inclined at ${th}° to the horizontal. How fast is its centre moving when the centre has come down through a height of ${h} m, in m/s?`,
      conventions: [G_NOTE, zeroAt('the level of the centre at the end'), CALCULATOR_NOTE, sig3],
      hints: ['Without slipping, friction does no work, so mechanical energy is conserved.', 'mgh = ½mv² + ½Iω², with ω = v/R.'],
      working: [
        { title: 'Energy', text: `$mgh = \\tfrac{1}{2}mv^2\\left(1 + \\dfrac{I}{mR^2}\\right)$, with $\\dfrac{I}{mR^2} = ${nt(b.factor, 2)}$` },
        { title: 'Solve', text: `$v = \\sqrt{\\dfrac{2gh}{1 + ${nt(b.factor, 2)}}} = \\sqrt{\\dfrac{2\\times${G}\\times${h}}{${nt(1 + b.factor, 2)}}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'The slope’s angle, the mass and the radius do not matter: only the height and the shape do.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: slide!, mistake: 'Treated the body as sliding', why: '√(2gh) puts all the energy into ½mv²; a rolling body also stores ½Iω², so it is slower.', key: true, misconceptionId: 'rotation-ignored' },
        { value: other!, mistake: `Used the moment of inertia of ${swapName(body)}`, why: `This body has I = ${b.text.replace('M', 'm')} about the axis through its centre.`, misconceptionId: 'wrong-shape' },
        { value: squared!, mistake: 'Forgot the square root', why: '2gh/(1 + I/mR²) is v².', misconceptionId: 'root-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [th, h] = readNumbers(q.prompt);
    const g = gOf(q);
    const beta = inertiaBySlices(bodyIn(q.prompt), 1, 1);
    // Forces on unit mass, unit radius: bisect for the friction f that keeps a = α (no slipping), then v² = 2a × distance.
    const drive = g * Math.sin((th! * Math.PI) / 180);
    let lo = 0;
    let hi = drive;
    for (let i = 0; i < 80; i++) {
      const f = (lo + hi) / 2;
      if (drive - f > f / beta) lo = f;
      else hi = f;
    }
    const a = drive - (lo + hi) / 2;
    const s = h! / Math.sin((th! * Math.PI) / 180);
    return near(Math.sqrt(2 * a * s), q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

export const entranceTemplates: Template[] = [axisParallel, sheetAxis, rollKe, rollSpeed] as Template[];
