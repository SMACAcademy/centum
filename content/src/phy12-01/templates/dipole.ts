import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import { dipole, fieldOfCharges, norm, type PointCharge, type Vec3 } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { AXES, CBSE, CHAPTER, DIRECTIONS, K, K_NOTE, VACUUM, agrees, charges, mcq, n, numeric, precision, readNumbers, sci, show } from './kit';

/**
 * The electric dipole (concepts `dipole`, `dipole-torque`): its moment, its field far away and close to it, the
 * direction of its field, and the torque on it in a uniform field. `verify` builds the two charges and sums their
 * fields with em-sim's fieldOfCharges (a point dipole as a very short one), and takes p and τ from em-sim's dipole,
 * which finds the torque from the forces on the two charges.
 */

const UC = 1e-6;
const NC = 1e-9;
const CM = 0.01;
const DEG = Math.PI / 180;

/** −q and +q a distance d apart about the origin, along the direction `angle` (radians) from +x: +q ahead. */
const pair = (q: number, d: number, angle = 0): PointCharge[] => [
  { q: -q, at: [(-d / 2) * Math.cos(angle), (-d / 2) * Math.sin(angle), 0] },
  { q, at: [(d / 2) * Math.cos(angle), (d / 2) * Math.sin(angle), 0] },
];

export const dipoleMoment: Template<NumericQuestion> = {
  id: `${CHAPTER}.dipole-moment`,
  chapterId: CHAPTER,
  conceptId: 'dipole',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const q = rng.pick([1, 2, 3, 4, 5, 8]);
    const unit = rng.pick(['nC', 'µC'] as const);
    const d = rng.pick([1, 2, 4, 5, 6]);
    const Q = q * (unit === 'nC' ? NC : UC);
    const exact = Q * d * CM;
    return numeric({
      prompt: `Charges of +${q} ${unit} and −${q} ${unit} are held ${d} cm apart. What is the size of the electric dipole moment of the pair, in C m?`,
      conventions: [precision(3)],
      hints: ['p = q × 2a, where 2a is the distance between the two charges.'],
      working: [
        { title: 'Formula', text: '$p = q\\times2a$' },
        { title: 'Substitute', text: `$p = ${q}\\times10^{${unit === 'nC' ? -9 : -6}}\\times${n(d * CM)}\\,\\text{C m}$` },
        { title: 'Answer', text: `$p = ${show(exact, 3).tex}\\,\\text{C m}$, pointing from −q to +q` },
      ],
      explanation: 'The dipole moment is one charge times the whole separation, and points from the negative charge to the positive one.',
      exact,
      sig: 3,
      unit: 'C m',
      errors: [
        { value: exact / 2, mistake: 'Used half the separation', why: 'p = q × 2a: the whole distance between the charges.', misconceptionId: 'moment-uses-a' },
        { value: Q * d, mistake: 'Left the separation in centimetres', why: 'p is in C m, so the length must be in metres.', misconceptionId: 'dipole-cm' },
      ],
    });
  },
  verify: (q) => {
    const [size, , d] = readNumbers(q.prompt);
    const Q = size! * (q.prompt.includes('nC') ? NC : UC);
    return agrees(q, norm(dipole({ q: Q, d: d! * CM, E: 1, angle: 0 }).p));
  },
};

export const dipoleFarField: Template<NumericQuestion> = {
  id: `${CHAPTER}.dipole-far-field`,
  chapterId: CHAPTER,
  conceptId: 'dipole',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const pm = rng.pick([1, 2, 3, 4, 5, 8]);
    const pp = rng.pick([-9, -8]);
    const p = pm * 10 ** pp;
    const r = rng.pick([10, 20, 30, 50]);
    const axial = rng.bool();
    const factor = axial ? 2 : 1;
    const exact = (factor * K * p) / (r * CM) ** 3;
    const where = axial ? 'on its axis' : 'on its equatorial line (the perpendicular bisector of its axis)';
    return numeric({
      prompt: `A short electric dipole of moment $${sci(pm, pp)}$ C m lies in air. Find the size of its electric field at a point ${where}, ${r} cm from its centre. The dipole is so short that it may be treated as a point dipole.`,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: [axial ? 'On the axis, far away: E = 2kp/r³, along p.' : 'On the equatorial line, far away: E = kp/r³, opposite to p.', 'r in metres, and cube it.'],
      working: [
        { title: 'Formula', text: axial ? '$E = \\dfrac{2kp}{r^3}$' : '$E = \\dfrac{kp}{r^3}$' },
        { title: 'Substitute', text: `$E = \\dfrac{${axial ? '2\\times' : ''}9\\times10^{9}\\times${sci(pm, pp)}}{(${n(r * CM)})^3}\\,\\text{N/C}$` },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{N/C}$, ${axial ? 'along' : 'opposite to'} p` },
      ],
      explanation: 'A dipole’s field falls as 1/r³, and on the axis it is twice as strong as on the equatorial line at the same distance.',
      exact,
      sig: 3,
      unit: 'N/C',
      errors: [
        { value: axial ? exact / 2 : exact * 2, mistake: axial ? 'Used the equatorial formula kp/r³' : 'Used the axial formula 2kp/r³', why: 'On the axis E = 2kp/r³; on the equatorial line E = kp/r³.', misconceptionId: 'axial-equatorial-swapped' },
        { value: (factor * K * p) / (r * CM) ** 2, mistake: 'Divided by r² instead of r³', why: 'The two charges nearly cancel far away, so a dipole’s field falls as 1/r³.', misconceptionId: 'dipole-inverse-square' },
        { value: (factor * K * p) / r ** 3, mistake: 'Left r in centimetres', why: 'k is in N m² C⁻², so r must be in metres.', misconceptionId: 'dipole-cm' },
      ],
    });
  },
  verify: (q) => {
    const [p, r] = readNumbers(q.prompt);
    const R = r! * CM;
    // A point dipole: a very short pair with the same moment, far shorter than r.
    const d = R * 1e-5;
    const P: Vec3 = q.prompt.includes('on its axis') ? [R, 0, 0] : [0, R, 0];
    return agrees(q, norm(fieldOfCharges(pair(p! / d, d), P, { constant: 'k' })));
  },
};

export const dipoleExact: Template<NumericQuestion> = {
  id: `${CHAPTER}.dipole-exact`,
  chapterId: CHAPTER,
  conceptId: 'dipole',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const axial = rng.bool();
    const [r, a] = axial
      ? rng.pick([
          [5, 3],
          [5, 4],
          [10, 6],
          [10, 8],
          [13, 5],
        ] as const)
      : rng.pick([
          [4, 3],
          [3, 4],
          [8, 6],
          [6, 8],
          [12, 5],
        ] as const);
    const q = rng.pick([1, 2, 4, 5, 8]);
    const p = q * NC * 2 * a * CM;
    const R = r * CM;
    const A = a * CM;
    const exact = axial ? (2 * K * p * R) / (R * R - A * A) ** 2 : (K * p) / (R * R + A * A) ** 1.5;
    const far = axial ? (2 * K * p) / R ** 3 : (K * p) / R ** 3;
    const other = axial ? (K * p) / (R * R + A * A) ** 1.5 : (2 * K * p * R) / (R * R - A * A) ** 2;
    const where = axial ? 'on the axis of the pair, on the side of the positive charge' : 'on the perpendicular bisector of the line joining them';
    const figure = charges('dipole', axial ? {} : { equatorial: 1 }, { q1: `${q} nC`, q2: `${q} nC`, d: `${2 * a} cm`, O: 'O', P: 'P', r: `${r} cm` }, `Charges minus and plus ${q} nanocoulomb, ${2 * a} cm apart about their midpoint O, and a point P ${r} cm from O ${axial ? 'along the axis beyond the positive charge' : 'on the perpendicular bisector'}.`);
    return numeric({
      prompt: `Charges of −${q} nC and +${q} nC are ${2 * a} cm apart in air, as in the figure. P is ${r} cm from their midpoint O, ${where}. Find the size of the electric field at P. (P is not far from the pair, so do not use the short-dipole formula.)`,
      figure,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: [axial ? 'On the axis: E = 2kpr/(r² − a²)², with p = q × 2a.' : 'On the bisector: E = kp/(r² + a²)^{3/2}, with p = q × 2a.', `Here a = ${a} cm, half the separation.`],
      working: [
        { title: 'Moment', text: `$p = q\\times2a = ${q}\\times10^{-9}\\times${n(2 * A)} = ${show(p, 3).tex}\\,\\text{C m}$` },
        {
          title: 'Formula and substitution',
          text: axial
            ? `$E = \\dfrac{2kpr}{(r^2 - a^2)^2} = \\dfrac{2\\times9\\times10^{9}\\times${show(p, 3).tex}\\times${n(R)}}{(${n(R * R - A * A, 6)})^2}$`
            : `$E = \\dfrac{kp}{(r^2 + a^2)^{3/2}} = \\dfrac{9\\times10^{9}\\times${show(p, 3).tex}}{(${n(R * R + A * A, 6)})^{3/2}}$`,
        },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{N/C}$, ${axial ? 'along' : 'opposite to'} p` },
      ],
      explanation: `Close to the pair the exact form is needed: the short-dipole value here would be ${show(far, 3).display} N/C.`,
      exact,
      sig: 3,
      unit: 'N/C',
      errors: [
        { value: far, mistake: 'Used the short-dipole formula', why: 'r is comparable with a, so (r² ∓ a²) cannot be replaced by r².', misconceptionId: 'far-formula-near' },
        { value: other, mistake: axial ? 'Used the equatorial formula' : 'Used the axial formula', why: 'P’s position decides the formula: on the axis, or on the bisector.', misconceptionId: 'axial-equatorial-swapped' },
        { value: exact / 2, mistake: 'Took p = qa', why: 'p = q × 2a, the whole separation.', misconceptionId: 'moment-uses-a' },
      ],
    });
  },
  verify: (q) => {
    const [q1, , d, r] = readNumbers(q.prompt);
    const Q = Math.abs(q1!) * NC;
    const R = r! * CM;
    const P: Vec3 = q.prompt.includes('on the axis') ? [R, 0, 0] : [0, R, 0];
    return agrees(q, norm(fieldOfCharges(pair(Q, d! * CM), P, { constant: 'k' })));
  },
};

type Way = 'right' | 'left' | 'up' | 'down';
const TURN: Record<number, Way> = { 0: 'right', 90: 'up', 180: 'left', 270: 'down' };
const NO_FIELD = 'There is no field: the total charge is zero';

export const dipoleFieldDirection: Template<McqQuestion> = {
  id: `${CHAPTER}.dipole-field-direction`,
  chapterId: CHAPTER,
  conceptId: 'dipole',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    // P on the perpendicular bisector, on the side 90° anticlockwise of p: the field there points opposite to p.
    const tilt = rng.pick([0, 90, 180, 270]);
    const pWay = TURN[tilt]!;
    const fieldWay = TURN[(tilt + 180) % 360]!;
    const opWay = TURN[(tilt + 90) % 360]!;
    const where: Record<Way, string> = { right: 'to the right of', left: 'to the left of', up: 'above', down: 'below' };
    return mcq(rng, {
      prompt: `An electric dipole lies in air with its moment p pointing ${pWay === 'up' ? 'up the page' : pWay === 'down' ? 'down the page' : `to the ${pWay}`}, as in the figure. P is on its perpendicular bisector, ${where[opWay]} its centre O and far from it. Which way does the dipole’s electric field at P point?`,
      figure: charges('dipole', { tilt, equatorial: 1 }, { O: 'O', P: 'P', p: 'p' }, `A dipole of charges minus q and plus q about its centre O, its moment p pointing ${pWay === 'up' || pWay === 'down' ? `${pWay} the page` : `to the ${pWay}`}, and a point P on its perpendicular bisector.`),
      conventions: [AXES, VACUUM],
      hints: ['Draw the field of each charge at P: away from +q, towards −q.', 'Their parts along OP cancel; their parts parallel to the axis add.'],
      working: [
        { title: 'The two fields', text: 'P is the same distance from both charges, so the two fields have the same size.' },
        { title: 'Add', text: `The parts along OP cancel. The parts parallel to the axis both point from +q’s end towards −q’s end: opposite to p, so ${DIRECTIONS[fieldWay].toLowerCase()}.` },
      ],
      explanation: 'On the equatorial line a dipole’s field is antiparallel to p; on the axis it is parallel to p.',
      correct: DIRECTIONS[fieldWay],
      errors: [
        { value: DIRECTIONS[pWay], mistake: 'Took the field on the bisector to be along p', why: 'That is so on the axis; on the bisector the field is opposite to p.', misconceptionId: 'equatorial-along-p', key: true },
        { value: DIRECTIONS[opWay], mistake: 'Took the field to point away from the centre, along OP', why: 'The parts of the two fields along OP cancel, since one charge pushes and the other pulls.', misconceptionId: 'field-radial-from-centre' },
        { value: NO_FIELD, mistake: 'Took zero total charge to mean zero field', why: 'The two charges are at different places, so their fields do not cancel.', misconceptionId: 'zero-net-charge-zero-field' },
      ],
    });
  },
  verify: (q) => {
    const tiltOf: Record<string, number> = { right: 0, up: 90, left: 180, down: 270 };
    const word = /pointing (?:to the )?(right|left|up|down)/.exec(q.prompt)?.[1];
    if (!word) return false;
    const angle = tiltOf[word]! * DEG;
    const P: Vec3 = [0.5 * Math.cos(angle + Math.PI / 2), 0.5 * Math.sin(angle + Math.PI / 2), 0];
    const E = fieldOfCharges(pair(UC, 0.01, angle), P, { constant: 'k' });
    const size = norm(E);
    const axis = [E[0] / size, E[1] / size];
    const found = (Object.entries({ right: [1, 0], left: [-1, 0], up: [0, 1], down: [0, -1] }) as [Way, number[]][]).find(([, v]) => v[0]! * axis[0]! + v[1]! * axis[1]! > 0.999);
    return found !== undefined && q.options.find((o) => o.id === q.answer)!.text === DIRECTIONS[found[0]];
  },
};

export const dipoleTorque: Template<NumericQuestion> = {
  id: `${CHAPTER}.dipole-torque`,
  chapterId: CHAPTER,
  conceptId: 'dipole-torque',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const q = rng.pick([1, 2, 4, 5]);
    const d = rng.pick([1, 2, 4, 5]);
    const [m, pw] = rng.pick([
      [1, 3],
      [2, 3],
      [5, 3],
      [1, 4],
      [2, 4],
      [5, 4],
    ] as const);
    const E = m * 10 ** pw;
    const theta = rng.pick([30, 90, 150]);
    const sin = theta === 90 ? 1 : 0.5;
    const p = q * UC * d * CM;
    const exact = p * E * sin;
    return numeric({
      prompt: `A dipole is made of charges +${q} µC and −${q} µC, ${d} cm apart. It is placed in a uniform electric field of $${sci(m, pw)}$ N/C with its axis at ${theta}° to the field. What is the size of the torque on it?`,
      conventions: [precision(3)],
      hints: ['τ = pE sin θ, with p = q × 2a.', 'θ is the angle between p and E.'],
      working: [
        { title: 'Moment', text: `$p = ${q}\\times10^{-6}\\times${n(d * CM)} = ${show(p, 3).tex}\\,\\text{C m}$` },
        { title: 'Torque', text: `$\\tau = pE\\sin\\theta = ${show(p, 3).tex}\\times${sci(m, pw)}\\times\\sin${theta}^\\circ$` },
        { title: 'Answer', text: `$\\tau = ${show(exact, 3).tex}\\,\\text{N m}$` },
      ],
      explanation: 'The two forces qE are equal and opposite, so there is no net force, but their lines of action are apart: a couple of size pE sin θ.',
      exact,
      sig: 3,
      unit: 'N m',
      errors: [
        // The size the cos θ slip gives (the question asks for a size, so a learner drops the sign of cos 150°).
        ...(theta === 90 ? [] : [{ value: Math.abs(p * E * Math.cos(theta * DEG)), mistake: 'Used cos θ', why: 'The arm of the couple is 2a sin θ, so τ = pE sin θ.', misconceptionId: 'torque-uses-cos' }]),
        { value: exact / 2, mistake: 'Used half the length as the arm', why: 'The two forces are 2a sin θ apart; p = q × 2a.', misconceptionId: 'torque-uses-a' },
        { value: exact * 100, mistake: 'Left the length in centimetres', why: 'p must be in C m for τ in N m.', misconceptionId: 'torque-length-cm' },
      ],
    });
  },
  verify: (q) => {
    const [size, , d, E, theta] = readNumbers(q.prompt);
    return agrees(q, norm(dipole({ q: size! * UC, d: d! * CM, E: E!, angle: theta! * DEG }).torque));
  },
};

export const torqueAngle: Template<NumericQuestion> = {
  id: `${CHAPTER}.torque-angle`,
  chapterId: CHAPTER,
  conceptId: 'dipole-torque',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [pm, pp] = rng.pick([
      [2, -8],
      [4, -8],
      [5, -9],
      [1, -7],
      [3, -8],
    ] as const);
    const p = pm * 10 ** pp;
    const [m, pw] = rng.pick([
      [2, 4],
      [5, 4],
      [1, 5],
      [4, 3],
    ] as const);
    const E = m * 10 ** pw;
    const theta = rng.pick([30, 90, 150]);
    const tau = p * E * (theta === 90 ? 1 : 0.5);
    const kind = theta === 30 ? 'The angle is acute.' : theta === 150 ? 'The angle is obtuse.' : '';
    return numeric({
      prompt: `A dipole of moment $${sci(pm, pp)}$ C m sits in a uniform field of $${sci(m, pw)}$ N/C and feels a torque of $${show(tau, 3).tex}$ N m. What angle does its moment make with the field, in degrees?${kind ? ` ${kind}` : ''}`,
      conventions: [precision(3)],
      hints: ['sin θ = τ/(pE).'],
      working: [
        { title: 'Formula', text: '$\\sin\\theta = \\dfrac{\\tau}{pE}$' },
        { title: 'Substitute', text: `$\\sin\\theta = \\dfrac{${show(tau, 3).tex}}{${sci(pm, pp)}\\times${sci(m, pw)}} = ${theta === 90 ? '1' : '0.5'}$` },
        { title: 'Answer', text: `$\\theta = ${theta}^\\circ$` },
      ],
      explanation: theta === 90 ? 'The torque is the largest it can be, pE, so p is at right angles to E.' : 'sin θ = 0.5 at 30° and at 150°; the question says which.',
      exact: theta,
      sig: 3,
      unit: '°',
      errors: [
        { value: theta === 90 ? 0 : 60, mistake: 'Took τ/pE as cos θ', why: 'τ = pE sin θ.', misconceptionId: 'angle-from-sin-wrong' },
        ...(theta === 90 ? [] : [{ value: theta === 30 ? 150 : 30, mistake: 'Took the other angle with the same sine', why: 'Both 30° and 150° have sin θ = 0.5; the question says whether θ is acute or obtuse.', misconceptionId: 'angle-from-sin-wrong' }]),
      ],
    });
  },
  verify: (q) => {
    const [p, E, tau] = readNumbers(q.prompt);
    const t = norm(dipole({ q: p! / 0.01, d: 0.01, E: E!, angle: q.exact! * DEG }).torque);
    return agrees(q, q.exact!) && Math.abs(t - tau!) <= 1e-6 * tau! && (q.exact! < 90) === /acute/.test(q.prompt) && (q.exact! > 90) === /obtuse/.test(q.prompt);
  },
};

/**
 * Examiner (rulings-2-phy12-01 R2-03): the two turning options name only the sense of turning. Each used to end
 * "towards E", so the wrong one claimed to turn p towards E while turning it away.
 */
const TORQUE = {
  into: 'Into the page (⊗): it turns p clockwise',
  out: 'Out of the page (⊙): it turns p anticlockwise',
  none: 'There is no torque: the two forces are equal and opposite',
  push: 'There is no torque: the field pushes the dipole along E',
} as const;

export const torqueDirection: Template<McqQuestion> = {
  id: `${CHAPTER}.torque-direction`,
  chapterId: CHAPTER,
  conceptId: 'dipole-torque',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const theta = rng.pick([30, 45, 60, 120, 135, 150]);
    const up = rng.bool();
    const tilt = up ? theta : -theta;
    const correct = up ? 'into' : 'out';
    const wrong = up ? 'out' : 'into';
    return mcq(rng, {
      prompt: `A dipole sits in a uniform electric field E that points to the right, as in the figure. Its moment p makes ${theta}° with E, turned ${up ? 'anticlockwise (up)' : 'clockwise (down)'} from the direction of E. Which way does the torque on the dipole point?`,
      figure: charges('dipole', { tilt }, { E0: 'E', theta: `${theta}°`, p: 'p', F1: '−qE', F2: 'qE' }, `A dipole in a uniform field pointing to the right, its moment p at ${theta} degrees ${up ? 'above' : 'below'} the field direction, with the forces on its two charges drawn.`),
      conventions: [AXES],
      hints: ['τ = p × E: point the fingers of the right hand along p and curl them towards E.', 'The force qE on +q is to the right and on −q to the left.'],
      working: [
        { title: 'The couple', text: `+q is pushed to the right and −q to the left; with p ${up ? 'above' : 'below'} E, the pair turns the dipole ${up ? 'clockwise' : 'anticlockwise'}.` },
        { title: 'Direction', text: `τ = p × E points ${up ? 'into the page (⊗)' : 'out of the page (⊙)'}, and it turns p towards E.` },
      ],
      explanation: 'The torque always tends to line p up with E: zero only when p is along E or exactly against it.',
      correct: TORQUE[correct],
      errors: [
        { value: TORQUE[wrong], mistake: 'Took the torque to turn p away from E', why: 'The couple turns p towards E, so τ = p × E.', misconceptionId: 'torque-turns-away', key: true },
        { value: TORQUE.none, mistake: 'Thought equal and opposite forces cannot turn the dipole', why: 'They act at different points, so they form a couple.', misconceptionId: 'forces-cancel-no-torque' },
        { value: TORQUE.push, mistake: 'Thought a uniform field pushes the dipole along E', why: 'The forces qE and −qE cancel: no net force, only a torque.', misconceptionId: 'uniform-field-net-force' },
      ],
    });
  },
  verify: (q) => {
    const [theta] = readNumbers(q.prompt);
    const up = q.prompt.includes('anticlockwise (up)');
    const t = dipole({ q: UC, d: 0.01, E: 1000, angle: (up ? 1 : -1) * theta! * DEG }).torque;
    const word = t[2] < 0 ? TORQUE.into : TORQUE.out;
    return Math.abs(t[2]) > 0 && q.options.find((o) => o.id === q.answer)!.text === word;
  },
};

export const dipoleTemplates = [dipoleMoment, dipoleFarField, dipoleExact, dipoleFieldDirection, dipoleTorque, torqueAngle, torqueDirection];
