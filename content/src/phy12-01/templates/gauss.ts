import type { NumericQuestion } from '@centum/content-schema';
import { fieldOfCharges, fieldOfLine, fieldOfSheet, fieldOfShell, gaussFlux, surfaceFlux, type PointCharge, type Vec3 } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import { CBSE, CHAPTER, EPS0, EPS0_NOTE, K, K_NOTE, NAMES, VACUUM, agrees, faceIntegral, n, near, numeric, precision, readNumbers, sci, show, signed } from './kit';

/**
 * Flux, Gauss's theorem and its three applications (concepts `flux`, `gauss-law`, `gauss-applications`,
 * `continuous`). CBSE asks Gauss's theorem as a statement and the fields of a long straight wire, an infinite plane
 * sheet and a thin spherical shell: nothing here goes further (Review Focus 2). `verify` integrates E·dA numerically
 * (em-sim's gaussFlux for closed surfaces and surfaceFlux for a flat card, or a face integral of em-sim's
 * fieldOfCharges) and takes the line, sheet and shell fields from em-sim's sums over point elements, with the
 * constant each prompt states.
 */

const UC = 1e-6;
const NC = 1e-9;
const CM = 0.01;
const DEG = Math.PI / 180;

export const planeFlux: Template<NumericQuestion> = {
  id: `${CHAPTER}.plane-flux`,
  chapterId: CHAPTER,
  conceptId: 'flux',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const E = rng.pick([200, 500, 1000, 2000, 4000]);
    const A = rng.pick([10, 20, 50, 100, 200, 400]);
    const withSurface = rng.bool();
    // The angle between E and the normal is 0° or 60°; the prompt may give the angle with the surface instead.
    const theta = rng.pick([0, 60]);
    const given = withSurface ? 90 - theta : theta;
    const cos = theta === 0 ? 1 : 0.5;
    const exact = E * A * 1e-4 * cos;
    const angleText = withSurface ? `the field makes ${given}° with the plane of the card` : `the field makes ${given}° with the normal to the card`;
    // Exact values at the angles used, so the slip at 90° is a true 0 and not cos 90° = 6 × 10⁻¹⁷ (examiner, R2-04).
    const COS: Record<number, number> = { 0: 1, 30: Math.sqrt(3) / 2, 60: 0.5, 90: 0 };
    const wrongCos = withSurface ? COS[given]! : COS[90 - given]!;
    return numeric({
      prompt: `A flat card of area ${A} cm² is held in a uniform electric field of ${E} N/C, so that ${angleText}. What is the electric flux through the card, in N m²/C?`,
      conventions: [precision(3)],
      hints: ['Φ = EA cos θ, θ being the angle between E and the normal to the surface.', 'Convert the area to m².'],
      working: [
        { title: 'Angle with the normal', text: withSurface ? `$\\theta = 90^\\circ - ${given}^\\circ = ${theta}^\\circ$` : `$\\theta = ${theta}^\\circ$` },
        { title: 'Formula', text: `$\\Phi = EA\\cos\\theta = ${E}\\times${n(A * 1e-4, 6)}\\times\\cos${theta}^\\circ$` },
        { title: 'Answer', text: `$\\Phi = ${show(exact, 3).tex}\\,\\text{N m}^2\\text{/C}$` },
      ],
      explanation: 'Only the part of E along the normal goes through the surface: face-on the flux is EA, edge-on it is zero.',
      exact,
      sig: 3,
      unit: 'N m²/C',
      errors: [
        ...(Math.abs(wrongCos - cos) > 1e-9 ? [{ value: E * A * 1e-4 * wrongCos, mistake: withSurface ? 'Used the angle with the surface as θ' : 'Used sin θ', why: 'θ in Φ = EA cos θ is measured from the normal to the surface.', misconceptionId: 'angle-with-surface' }] : []),
        { value: E * A * cos, mistake: 'Left the area in cm²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'area-in-cm2' },
      ],
    });
  },
  verify: (q) => {
    const [A, E, angle] = readNumbers(q.prompt);
    const theta = q.prompt.includes('plane of the card') ? 90 - angle! : angle!;
    // The card is a square of the printed area in the plane z = 0, normal +z; the uniform field is a vector in the
    // xz plane at θ to that normal. em-sim integrates E·n̂ dA over the card.
    const field: Vec3 = [E! * Math.sin(theta * DEG), 0, E! * Math.cos(theta * DEG)];
    const side = Math.sqrt(A! * 1e-4);
    return agrees(q, surfaceFlux(() => field, 'rectangle', { normal: [0, 0, 1], width: side, height: side }));
  },
};

export const gaussFluxT: Template<NumericQuestion> = {
  id: `${CHAPTER}.gauss-flux`,
  chapterId: CHAPTER,
  conceptId: 'gauss-law',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const a = rng.pick([1, 2, 3, 4, 5]) * rng.pick([1, -1]);
    const b = rng.pick([1, 2, 3, 4, 5, 6]) * rng.pick([1, -1]);
    const c = rng.pick([1, 2, 3, 4]) * rng.pick([1, -1]);
    const inside = a + b;
    if (inside === 0 || Math.abs(a) === Math.abs(b)) return null;
    const exact = (inside * UC) / EPS0;
    const who = rng.pick(NAMES);
    const shape = rng.pick(['a closed plastic box', 'a balloon', 'a closed bottle']);
    return numeric({
      prompt: `${who} draws an imagined closed surface shaped like ${shape} around two point charges, ${signed(Math.sign(a), `${Math.abs(a)} µC`)} and ${signed(Math.sign(b), `${Math.abs(b)} µC`)}. A third charge, ${signed(Math.sign(c), `${Math.abs(c)} µC`)}, lies outside it. What is the net outward electric flux through the surface, with its sign?`,
      conventions: [EPS0_NOTE, VACUUM, precision(3)],
      hints: ['Gauss’s theorem: Φ = q/ε₀, with q the total charge inside, signs included.', 'Charges outside do not change the net flux.'],
      working: [
        { title: 'Charge inside', text: `$q = (${a}) + (${b}) = ${inside}\\,\\mu\\text{C}$` },
        { title: 'Gauss’s theorem', text: `$\\Phi = \\dfrac{q}{\\varepsilon_0} = \\dfrac{${inside}\\times10^{-6}}{8.854\\times10^{-12}}$` },
        { title: 'Answer', text: `$\\Phi = ${show(exact, 3).tex}\\,\\text{N m}^2\\text{/C}$` },
      ],
      explanation: 'The shape and size of the surface do not matter. The outside charge’s field lines go in on one side and out on the other.',
      exact,
      sig: 3,
      unit: 'N m²/C',
      errors: [
        { value: ((inside + c) * UC) / EPS0, mistake: 'Counted the charge outside', why: 'Only charges inside the surface count in Gauss’s theorem.', misconceptionId: 'outside-charges-counted' },
        { value: ((Math.abs(a) + Math.abs(b)) * UC) / EPS0, mistake: 'Added the charges without their signs', why: 'A negative charge inside draws flux in: add with signs.', misconceptionId: 'enclosed-signs-dropped' },
        { value: K * inside * UC, mistake: 'Wrote the flux as kq', why: 'The flux out of a closed surface is q/ε₀ = 4πkq.', misconceptionId: 'flux-written-kq' },
      ],
    });
  },
  verify: (q) => {
    const [a, b, c] = readNumbers(q.prompt);
    const cs: PointCharge[] = [
      { q: a! * UC, at: [0.02, 0.01, 0] },
      { q: b! * UC, at: [-0.03, 0, 0.01] },
      { q: c! * UC, at: [0.4, 0, 0] },
    ];
    return agrees(q, gaussFlux((p) => fieldOfCharges(cs, p, { constant: 'eps0' }), 'sphere', { radius: 0.1 }), 2e-4);
  },
};

export const cubeFaceFlux: Template<NumericQuestion> = {
  id: `${CHAPTER}.cube-face-flux`,
  chapterId: CHAPTER,
  conceptId: 'gauss-law',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const q = rng.pick([3, 6, 12, 18, 24]);
    const s = rng.pick([1, -1]);
    const L = rng.pick([10, 20, 50]);
    const exact = (s * q * NC) / (6 * EPS0);
    return numeric({
      prompt: `A point charge of ${signed(s, `${q} nC`)} sits at the centre of a closed cubical box of side ${L} cm. What is the electric flux through one face of the box, with its sign (outward positive)?`,
      conventions: [EPS0_NOTE, VACUUM, precision(3)],
      hints: ['The flux out of the whole cube is q/ε₀ by Gauss’s theorem.', 'By symmetry the six faces share it equally.'],
      working: [
        { title: 'Whole cube', text: `$\\Phi_{\\text{cube}} = \\dfrac{q}{\\varepsilon_0} = \\dfrac{${s * q}\\times10^{-9}}{8.854\\times10^{-12}}$` },
        { title: 'One face', text: '$\\Phi_{\\text{face}} = \\dfrac{q}{6\\varepsilon_0}$' },
        { title: 'Answer', text: `$\\Phi_{\\text{face}} = ${show(exact, 3).tex}\\,\\text{N m}^2\\text{/C}$` },
      ],
      explanation: 'The side of the cube does not matter: Gauss’s theorem fixes the whole flux, and symmetry splits it into six.',
      exact,
      sig: 3,
      unit: 'N m²/C',
      errors: [
        { value: exact * 6, mistake: 'Gave the flux through the whole cube', why: 'That is shared equally by the six faces.', misconceptionId: 'face-gets-total' },
        { value: (K * s * q * NC) / 6, mistake: 'Wrote the flux as kq', why: 'Gauss’s theorem gives q/ε₀, which is 4πkq.', misconceptionId: 'flux-written-kq' },
      ],
    });
  },
  verify: (q) => {
    const [charge, L] = readNumbers(q.prompt);
    const h = (L! * CM) / 2;
    const cs: PointCharge[] = [{ q: charge! * NC, at: [0, 0, 0] }];
    // The outward flux through the top face z = h: the z part of E integrated over it.
    const flux = faceIntegral((u, v) => fieldOfCharges(cs, [u, v, h], { constant: 'eps0' })[2], h, 4);
    return agrees(q, flux);
  },
};

export const lineField: Template<NumericQuestion> = {
  id: `${CHAPTER}.line-field`,
  chapterId: CHAPTER,
  conceptId: 'gauss-applications',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  // v2 (plan 2C follow-up 3): λ carries a sign in the prompt, and the direction in the answer follows it.
  version: 2,
  marks: 1,
  generate(rng) {
    const lambda = rng.pick([1, 2, 3, 4, 5, 6]);
    const s = rng.pick([1, -1]);
    const unit = rng.pick(['µC/m', 'nC/m'] as const);
    const r = rng.pick([2, 3, 5, 10, 20, 30]);
    // The size of λ in C/m: the question asks for the size of E, so every number below is a size.
    const L = lambda * (unit === 'nC/m' ? NC : UC);
    const exact = (2 * K * L) / (r * CM);
    return numeric({
      prompt: `A very long straight wire carries ${s > 0 ? 'positive' : 'negative'} charge spread evenly along it, λ = ${signed(s, `${lambda}`)} ${unit}. What is the size of its electric field at a point ${r} cm from the wire, far from its ends?`,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: ['Gauss’s theorem with a cylinder round the wire gives E = |λ|/(2πε₀r).', '|λ|/(2πε₀r) = 2k|λ|/r.'],
      working: [
        { title: 'Formula', text: '$E = \\dfrac{|\\lambda|}{2\\pi\\varepsilon_0 r} = \\dfrac{2k|\\lambda|}{r}$' },
        { title: 'Substitute', text: `$E = \\dfrac{2\\times9\\times10^{9}\\times${lambda}\\times10^{${unit === 'nC/m' ? -9 : -6}}}{${n(r * CM)}}\\,\\text{N/C}$` },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{N/C}$, radially ${s > 0 ? 'outward, away from the wire' : 'inward, towards the wire'}` },
      ],
      explanation: 'A long line charge’s field falls as 1/r, more slowly than a point charge’s 1/r². It points away from a positively charged wire and towards a negatively charged one.',
      exact,
      sig: 3,
      unit: 'N/C',
      errors: [
        { value: exact / 2, mistake: 'Used kλ/r', why: 'The line’s field is λ/(2πε₀r) = 2kλ/r.', misconceptionId: 'line-missing-2' },
        { value: (2 * K * L) / (r * CM) ** 2, mistake: 'Divided by r²', why: 'A line charge’s field goes as 1/r.', misconceptionId: 'line-inverse-square' },
        { value: (2 * K * L) / r, mistake: 'Left r in centimetres', why: 'r must be in metres.', misconceptionId: 'gauss-r-in-cm' },
      ],
    });
  },
  verify: (q) => {
    const [lambda, r] = readNumbers(q.prompt);
    const L = lambda! * (q.prompt.includes('nC/m') ? NC : UC);
    // em-sim's field at (d, 0, 0) is along +x for λ > 0 (outward) and −x for λ < 0 (inward): the direction the
    // answer step names must be that sign, and the key its size.
    const Ex = fieldOfLine({ lambda: L, d: r! * CM, constant: 'k' })[0];
    const answer = q.working.find((w) => w.title === 'Answer')?.text ?? '';
    const named = /radially outward/.test(answer) ? 1 : /radially inward/.test(answer) ? -1 : 0;
    return named === Math.sign(Ex) && agrees(q, Math.abs(Ex));
  },
};

export const sheetCharge: Template<NumericQuestion> = {
  id: `${CHAPTER}.sheet-charge`,
  chapterId: CHAPTER,
  conceptId: 'gauss-applications',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const [m, p] = rng.pick([
      [1, 3],
      [2, 3],
      [5, 3],
      [1, 4],
      [3, 4],
      [5, 4],
    ] as const);
    const E = m * 10 ** p;
    const d = rng.pick([2, 5, 10, 20]);
    const exact = 2 * EPS0 * E;
    return numeric({
      prompt: `A very large, flat, thin sheet carries positive charge spread evenly over it. Its electric field ${d} cm from the sheet (far from its edges) is $${sci(m, p)}$ N/C. What is the surface charge density σ of the sheet, in C/m²?`,
      conventions: [EPS0_NOTE, VACUUM, precision(3)],
      hints: ['An infinite plane sheet has E = σ/2ε₀ on each side.', 'The field does not depend on the distance from the sheet.'],
      working: [
        { title: 'Formula', text: '$E = \\dfrac{\\sigma}{2\\varepsilon_0} \\Rightarrow \\sigma = 2\\varepsilon_0E$' },
        { title: 'Substitute', text: `$\\sigma = 2\\times8.854\\times10^{-12}\\times${sci(m, p)}$` },
        { title: 'Answer', text: `$\\sigma = ${show(exact, 3).tex}\\,\\text{C/m}^2$` },
      ],
      explanation: `The ${d} cm is not needed: the field of an infinite sheet is the same at every distance.`,
      exact,
      sig: 3,
      unit: 'C/m²',
      errors: [
        { value: EPS0 * E, mistake: 'Used E = σ/ε₀', why: 'An isolated sheet sends half its flux to each side: E = σ/2ε₀.', misconceptionId: 'sheet-sigma-over-eps0' },
        { value: E / (2 * EPS0), mistake: 'Turned the formula upside down', why: 'σ = 2ε₀E: multiply by ε₀, which makes σ a tiny number of coulombs per square metre.', misconceptionId: 'sheet-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [d, E] = readNumbers(q.prompt);
    return agrees(q, q.exact!) && near(fieldOfSheet({ sigma: q.exact!, x: d! * CM, constant: 'eps0' })[0], E!);
  },
};

export const shellField: Template<NumericQuestion> = {
  id: `${CHAPTER}.shell-field`,
  chapterId: CHAPTER,
  conceptId: 'gauss-applications',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const R = rng.pick([10, 20, 30]);
    const Q = rng.pick([1, 2, 3, 4, 5, 8]);
    const s = rng.pick([1, -1]);
    const r = R + rng.pick([10, 20, 30, 50]);
    const exact = (K * Q * NC) / (r * CM) ** 2;
    return numeric({
      prompt: `A thin spherical shell of radius ${R} cm carries a charge of ${signed(s, `${Q} nC`)} spread evenly over it. What is the size of its electric field at a point ${r} cm from its centre?`,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: ['Outside the shell, Gauss’s theorem gives the field of a point charge Q at the centre: E = kQ/r².', 'r is measured from the centre.'],
      working: [
        { title: 'Outside', text: `$r = ${r}$ cm is more than $R = ${R}$ cm, so $E = \\dfrac{kQ}{r^2}$` },
        { title: 'Substitute', text: `$E = \\dfrac{9\\times10^{9}\\times${Q}\\times10^{-9}}{(${n(r * CM)})^2}\\,\\text{N/C}$` },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{N/C}$, radially ${s > 0 ? 'outward' : 'inward'}` },
      ],
      explanation: 'Outside, the shell acts as if all its charge were at its centre; inside, its field is zero.',
      exact,
      sig: 3,
      unit: 'N/C',
      errors: [
        { value: (K * Q * NC) / (R * CM) ** 2, mistake: 'Used the radius of the shell', why: 'Outside, E = kQ/r² with r the distance of the point from the centre.', misconceptionId: 'shell-uses-radius' },
        { value: (K * Q * NC) / ((r - R) * CM) ** 2, mistake: 'Measured the distance from the surface', why: 'The field is as if the charge were at the centre, so r is from the centre.', misconceptionId: 'shell-distance-from-surface' },
        { value: (K * Q * NC) / r ** 2, mistake: 'Left r in centimetres', why: 'r must be in metres.', misconceptionId: 'gauss-r-in-cm' },
      ],
    });
  },
  verify: (q) => {
    const [R, Q, r] = readNumbers(q.prompt);
    return agrees(q, Math.abs(fieldOfShell({ Q: Q! * NC, R: R! * CM, r: r! * CM, constant: 'k' })[0]));
  },
};

export const wireDensity: Template<NumericQuestion> = {
  id: `${CHAPTER}.wire-density`,
  chapterId: CHAPTER,
  conceptId: 'continuous',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const L = rng.pick([1, 2, 4, 5]);
    const Q = L * rng.pick([0.5, 1, 1.5, 2, 3]);
    const r = rng.pick([1, 2, 3, 5]);
    const lambda = (Q * UC) / L;
    const exact = (2 * K * lambda) / (r * CM);
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} charges a thin straight rod ${L} m long with ${n(Q)} µC, spread evenly along it. Treating the rod as an infinitely long line charge, find the size of the electric field at a point ${r} cm from the middle of the rod.`,
      conventions: [K_NOTE, VACUUM, precision(3)],
      hints: ['First the linear charge density: λ = Q/L.', 'Then the field of a long line: E = λ/(2πε₀r) = 2kλ/r.'],
      working: [
        { title: 'Density', text: `$\\lambda = \\dfrac{Q}{L} = \\dfrac{${n(Q)}\\times10^{-6}}{${L}} = ${show(lambda, 3).tex}\\,\\text{C/m}$` },
        { title: 'Field', text: `$E = \\dfrac{2k\\lambda}{r} = \\dfrac{2\\times9\\times10^{9}\\times${show(lambda, 3).tex}}{${n(r * CM)}}$` },
        { title: 'Answer', text: `$E = ${show(exact, 3).tex}\\,\\text{N/C}$` },
      ],
      explanation: `The point is only ${r} cm from a rod ${L} m long, so near its middle the rod looks infinitely long.`,
      exact,
      sig: 3,
      unit: 'N/C',
      errors: [
        ...(L === 1 ? [] : [{ value: (2 * K * Q * UC) / (r * CM), mistake: 'Used the whole charge as λ', why: 'λ is the charge per metre: Q/L.', misconceptionId: 'density-is-total' }]),
        ...(L === 1 ? [] : [{ value: (2 * K * Q * UC * L) / (r * CM), mistake: 'Multiplied the charge by the length', why: 'λ = Q/L, charge per unit length.', misconceptionId: 'density-multiplied' }]),
        { value: (2 * K * lambda) / r, mistake: 'Left r in centimetres', why: 'r must be in metres.', misconceptionId: 'length-in-cm' },
      ],
    });
  },
  verify: (q) => {
    const [L, Q, r] = readNumbers(q.prompt);
    return agrees(q, fieldOfLine({ lambda: (Q! * UC) / L!, d: r! * CM, constant: 'k' })[0]);
  },
};

export const gaussTemplates = [planeFlux, gaussFluxT, cubeFaceFlux, lineField, sheetCharge, shellField, wireDensity];
