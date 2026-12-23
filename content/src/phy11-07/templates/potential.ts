import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, bigGOf, EARTH_NOTE, ENTRANCE, farFrom, g, g_NOTE, GN, GN_NOTE, gOf, handOk, INF_NOTE, meta, near, NO_AIR, nt, numeric, R_NOTE, RE, RE_KM, readNumbers, rOf, sciTex, sig3, t3, tidy, VINF_NOTE, workAgainst } from './kit';

/**
 * Potential energy, potential and field, and escape speed (reprint 7.7 and 7.8). Every item prints its zero of energy
 * or potential and says whether a distance is from the centre or from the surface. No table holds a case that a lesson, a
 * check, a card, a lab or a hand-written question works: heights of R, 2R, 3R and 8R, three equal masses, masses in the
 * ratio 1 : 3 (potential) or 1 : 4 (field), a planet with M/R 25 times the Earth's, escape and launch speeds of 20 and 29,
 * a launch at √(gR).
 */

/** Far enough away to count as infinity for `workAgainst` (the rest is one part in 10⁷). */
const FAR = 1e7;

// ---------------------------------------------------------------- gravitational-pe

const LIFTS: { m: number; h: number }[] = [];
/** In units of mgR: mgh, the size of the final potential energy, the energy to infinity. */
const liftErrors = (h: number) => [h / RE_KM, RE_KM / (RE_KM + h), 1];
for (const m of [50, 100, 150, 200, 250, 500, 1000])
  for (const h of [1280, 3200, 4800, 9600, 16000, 25600]) {
    const x = h / (RE_KM + h);
    if (handOk(m * g * RE * x) && farFrom(x, liftErrors(h))) LIFTS.push({ m, h });
  }

export const peRaise: Template<NumericQuestion> = {
  ...meta('pe-raise', 'gravitational-pe', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, h } = rng.pick(LIFTS);
    const c = m * g * RE;
    const s = (RE_KM + h) / RE_KM;
    const x = h / (RE_KM + h);
    const [mgh, final, away] = liftErrors(h);
    return numeric({
      prompt: `A body of mass ${m} kg is taken from rest on the surface of the Earth to rest at a height of ${h} km above the surface. How much work must be done against gravity, in J?`,
      conventions: [g_NOTE, R_NOTE, INF_NOTE, EARTH_NOTE, sig3],
      hints: ['The height is not small, so g is not constant: use U = −GMm/r at both places, with r from the centre.', 'Replace GM by gR².'],
      working: [
        { title: 'Change in potential energy', text: '$W = GMm\\left(\\dfrac{1}{R} - \\dfrac{1}{R + h}\\right) = mgR\\left(1 - \\dfrac{R}{R + h}\\right)$' },
        { title: 'Ratio', text: `$\\dfrac{R + h}{R} = ${nt(s, 4)}$, so $W = mgR\\left(1 - \\dfrac{1}{${nt(s, 4)}}\\right)$` },
        { title: 'Substitute', text: `$W = ${m}\\times${g}\\times${sciTex(RE)}\\times${nt(x, 4)}$` },
        { title: 'Answer', text: `$W = ${t3(c * x)}$ J` },
      ],
      explanation: 'This is mgh/(1 + h/R): less than mgh, because the pull gets weaker on the way up.',
      exact: c * x,
      unit: 'J',
      errors: [
        { value: c * mgh!, mistake: 'Used mgh', why: 'mgh takes g as constant, which holds only for heights very small compared with the radius of the Earth.', key: true, misconceptionId: 'mgh-everywhere' },
        { value: c * final!, mistake: 'Gave the size of the potential energy at the top', why: 'GMm/(R + h) is the energy still needed to reach infinity from there; the work done is the change from the surface.', misconceptionId: 'final-pe-only' },
        { value: c * away!, mistake: 'Gave the energy needed to take the body to infinity', why: 'GMm/R = mgR would take it right away from the Earth, not just to this height.', misconceptionId: 'energy-to-infinity' },
      ],
    });
  },
  verify: (q) => {
    const [m, h] = readNumbers(q.prompt);
    const R = rOf(q);
    return near(workAgainst(gOf(q) * R * R * m!, R, R + h! * 1000), q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

interface Trio {
  m: [number, number, number];
  a: number;
  line: boolean;
}
/** Σ mᵢmⱼ/rᵢⱼᵖ over the pairs AB, BC, CA. */
const pairs = ({ m: [A, B, C], a, line }: Trio, p = 1) => [(A * B) / a ** p, (B * C) / a ** p, (C * A) / ((line ? 2 : 1) * a) ** p];
const total = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const trioErrors = (t: Trio) => [-1, 2, (pairs(t)[0]! + pairs(t)[1]!) / total(pairs(t)), total(pairs(t, 2)) / total(pairs(t))];
const TRIOS: Trio[] = [];
for (const A of [2, 3, 4, 6])
  for (const B of [2, 5, 8])
    for (const C of [3, 4, 5, 10])
      for (const a of [0.2, 0.4, 0.5, 2])
        for (const line of [false, true]) {
          const t: Trio = { m: [A, B, C], a, line };
          if (new Set(t.m).size < 2) continue;
          if (tidy(total(pairs(t)), 1) && handOk(GN * total(pairs(t))) && farFrom(1, trioErrors(t))) TRIOS.push(t);
        }

export const peSystem: Template<NumericQuestion> = {
  ...meta('pe-system', 'gravitational-pe', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const line = rng.bool();
    const t = rng.pick(TRIOS.filter((x) => x.line === line));
    const [A, B, C] = t.m;
    const sum = total(pairs(t));
    const U = -GN * sum;
    const [sign, twice, some, square] = trioErrors(t);
    const last = line ? nt(2 * t.a) : String(t.a);
    return numeric({
      prompt: line
        ? `Three small spheres A, B and C, of masses ${A} kg, ${B} kg and ${C} kg, lie on a straight line in this order. A and B are ${t.a} m apart, and so are B and C. What is the gravitational potential energy of the three spheres together, in J?`
        : `Three small spheres A, B and C, of masses ${A} kg, ${B} kg and ${C} kg, lie at the corners of an equilateral triangle of side ${t.a} m. What is the gravitational potential energy of the three spheres together, in J?`,
      conventions: [GN_NOTE, INF_NOTE, 'Count only the pulls of the spheres on one another, and give the answer with its sign.', sig3],
      hints: ['Each pair has the energy −Gm₁m₂/r. How many pairs are there?', line ? 'A and C are twice as far apart as the neighbours.' : 'All three pairs are the same distance apart.'],
      working: [
        { title: 'Add over the pairs', text: '$U = -G\\left(\\dfrac{m_Am_B}{r_{AB}} + \\dfrac{m_Bm_C}{r_{BC}} + \\dfrac{m_Cm_A}{r_{CA}}\\right)$' },
        { title: 'Substitute', text: `$U = -${sciTex(GN)}\\times\\left(\\dfrac{${A}\\times${B}}{${t.a}} + \\dfrac{${B}\\times${C}}{${t.a}} + \\dfrac{${C}\\times${A}}{${last}}\\right) = -${sciTex(GN)}\\times${nt(sum, 1)}$` },
        { title: 'Answer', text: `$U = ${t3(U)}$ J` },
      ],
      explanation: 'It is negative: this much work would have to be done to pull the three spheres far apart.',
      exact: U,
      unit: 'J',
      errors: [
        { value: U * sign!, mistake: 'Left out the minus sign', why: 'With the zero at infinity, masses that attract each other have less energy than when far apart, so U is negative.', key: true, misconceptionId: 'sign-dropped' },
        { value: U * twice!, mistake: 'Counted every pair twice', why: 'The energy −Gm₁m₂/r belongs to the pair, so each pair is counted once.', misconceptionId: 'pairs-counted-twice' },
        { value: U * some!, mistake: 'Left out the pair A and C', why: 'Three spheres make three pairs: AB, BC and CA.', misconceptionId: 'one-pair-only' },
        { value: U * square!, mistake: 'Divided by the squares of the distances', why: 'The force goes as 1/r²; the potential energy goes as 1/r.', misconceptionId: 'pe-inverse-square' },
      ],
    });
  },
  verify: (q) => {
    const [A, B, C, a] = readNumbers(q.prompt);
    const G = bigGOf(q);
    // Bring B up to A from far away, then C against the pulls of both, and add the work done against gravity.
    const work = workAgainst(G * A! * B!, a!, FAR * a!) + workAgainst(G * B! * C!, a!, FAR * a!) + workAgainst(G * C! * A!, q.prompt.includes('line') ? 2 * a! : a!, FAR * a!);
    return near(-work, q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- potential-field

const LEVELS: number[] = [];
/** In units of −gR²/(R + h): sign, height as distance, surface value. */
const levelErrors = (h: number) => [-1, (RE_KM + h) / h, (RE_KM + h) / RE_KM];
for (const h of [640, 1280, 1600, 1920, 2240, 2560, 3200, 3840, 4480, 4800, 5120, 8000, 9600, 11200, 14400, 16000, 22400, 25600]) if (handOk((g * RE * RE_KM) / (RE_KM + h)) && farFrom(1, levelErrors(h))) LEVELS.push(h);

export const potentialHeight: Template<NumericQuestion> = {
  ...meta('potential-height', 'potential-field', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const h = rng.pick(LEVELS);
    const s = (RE_KM + h) / RE_KM;
    const V = (-g * RE) / s;
    const [sign, asDistance, surface] = levelErrors(h);
    return numeric({
      prompt: `What is the gravitational potential due to the Earth at a height of ${h} km above its surface, in J/kg?`,
      conventions: [g_NOTE, R_NOTE, VINF_NOTE, 'Treat the Earth as a uniform sphere, and give the answer with its sign.', sig3],
      hints: ['V = −GM/r, with r from the centre of the Earth.', 'Replace GM by gR²: V = −gR²/(R + h).'],
      working: [
        { title: 'Formula', text: '$V = -\\dfrac{GM}{R + h} = -\\dfrac{gR}{1 + h/R}$' },
        { title: 'Substitute', text: `$1 + \\dfrac{h}{R} = 1 + \\dfrac{${h}}{${RE_KM}} = ${nt(s, 4)}$, so $V = -\\dfrac{${g}\\times${sciTex(RE)}}{${nt(s, 4)}}$` },
        { title: 'Answer', text: `$V = ${t3(V)}$ J/kg` },
      ],
      explanation: 'Each kilogram there needs this much energy to get right away from the Earth.',
      exact: V,
      unit: 'J/kg',
      errors: [
        { value: V * sign!, mistake: 'Left out the minus sign', why: 'With the zero at infinity the potential near a mass is negative: work must be done to get away.', key: true, misconceptionId: 'potential-sign' },
        { value: V * asDistance!, mistake: 'Used the height as the distance from the centre', why: 'r = R + h: the Earth acts as if its mass were at its centre.', misconceptionId: 'height-for-distance' },
        { value: V * surface!, mistake: 'Gave the potential at the surface', why: '−gR is the value at r = R; higher up the potential is nearer zero.', misconceptionId: 'surface-value-kept' },
      ],
    });
  },
  verify: (q) => {
    const [h] = readNumbers(q.prompt);
    const R = rOf(q);
    const r = R + h! * 1000;
    return near(-workAgainst(gOf(q) * R * R, r, FAR * r), q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

const DOUBLES: { M1: number; M2: number; d: number }[] = [];
const doubleErrors = (M1: number, M2: number) => [Math.abs(M1 - M2) / (M1 + M2), 1 / 2, Math.max(M1, M2) / (M1 + M2)];
for (const M1 of [20, 40, 50, 80, 120, 200, 250])
  for (const M2 of [10, 30, 50, 100, 150, 300])
    for (const d of [0.4, 0.5, 0.8, 1.6, 2, 2.5]) {
      const x = (2 * (M1 + M2)) / d;
      const ratio = Math.max(M1, M2) / Math.min(M1, M2);
      if (M1 !== M2 && Math.abs(ratio - 3) > 0.01 && tidy(x, 1) && handOk(GN * x) && farFrom(1, doubleErrors(M1, M2))) DOUBLES.push({ M1, M2, d });
    }

export const potentialTwo: Template<NumericQuestion> = {
  ...meta('potential-two', 'potential-field', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { M1, M2, d } = rng.pick(DOUBLES);
    const x = (2 * (M1 + M2)) / d;
    const V = -GN * x;
    const [minus, whole, one] = doubleErrors(M1, M2);
    return numeric({
      prompt: `Two small spheres of masses ${M1} kg and ${M2} kg have their centres ${d} m apart. What is the gravitational potential due to the two spheres at the point half-way between them, in J/kg?`,
      conventions: [GN_NOTE, VINF_NOTE, 'Give the answer with its sign.', sig3],
      hints: ['V = −GM/r for each sphere, with r the distance from that sphere to the point.', 'Potential is a scalar: add the two values with their signs.'],
      working: [
        { title: 'Formula', text: `$V = -\\dfrac{GM_1}{d/2} - \\dfrac{GM_2}{d/2}$ with $\\dfrac{d}{2} = ${nt(d / 2)}$ m` },
        { title: 'Substitute', text: `$V = -${sciTex(GN)}\\times\\dfrac{${M1} + ${M2}}{${nt(d / 2)}} = -${sciTex(GN)}\\times${nt(x, 1)}$` },
        { title: 'Answer', text: `$V = ${t3(V)}$ J/kg` },
      ],
      explanation: 'The two fields point in opposite directions there, but the two potentials are both negative and add.',
      exact: V,
      unit: 'J/kg',
      errors: [
        { value: V * minus!, mistake: 'Subtracted one potential from the other', why: 'Fields in opposite directions subtract; potentials are numbers, and here both are negative.', key: true, misconceptionId: 'potential-subtracted' },
        { value: V * whole!, mistake: 'Used the whole distance between the spheres', why: 'The point is half that distance from each sphere.', misconceptionId: 'whole-separation' },
        { value: V * one!, mistake: 'Counted only the heavier sphere', why: 'Both spheres contribute to the potential.', misconceptionId: 'one-mass-only' },
      ],
    });
  },
  verify: (q) => {
    const [M1, M2, d] = readNumbers(q.prompt);
    const G = bigGOf(q);
    const r = d! / 2;
    return near(-(workAgainst(G * M1!, r, FAR * r) + workAgainst(G * M2!, r, FAR * r)), q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

interface Null {
  k: number;
  d: number;
  far: boolean;
}
const NULLS: Null[] = [];
const nullAt = ({ k, d, far }: Null) => (d * (far ? k : 1)) / (1 + k);
const nullErrors = ({ k, d, far }: Null) => [d / 2, (d * (far ? k * k : 1)) / (1 + k * k), (d * (far ? 1 : k)) / (1 + k)];
for (const k of [2.5, 3, 4, 5, 6, 7, 8])
  for (const d of [60000, 90000, 120000, 200000, 240000, 300000, 360000])
    for (const far of [false, true]) {
      const x = { k, d, far };
      if (handOk(nullAt(x)) && farFrom(nullAt(x), nullErrors(x))) NULLS.push(x);
    }

export const nullPoint: Template<NumericQuestion> = {
  ...meta('null-point', 'potential-field', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const x = rng.pick(NULLS);
    const { k, d, far } = x;
    const at = nullAt(x);
    const [middle, noRoot, other] = nullErrors(x);
    const from = far ? 'planet' : 'moon';
    return numeric({
      prompt: `A planet has ${nt(k * k, 4)} times the mass of its moon. Their centres are ${d} km apart. At one point on the line joining the centres, between the two bodies, their gravitational fields cancel. How far is this point from the centre of the ${from}, in km?`,
      conventions: ['Count only the fields of the planet and of the moon.', sig3],
      hints: ['Let the point be x from the centre of the moon and d − x from the centre of the planet, and put the two fields equal.', 'Take the square root of both sides before solving for x.'],
      working: [
        { title: 'Equal fields', text: `$\\dfrac{GM}{x^2} = \\dfrac{${nt(k * k, 4)}\\,GM}{(d - x)^2}$, with x from the moon` },
        { title: 'Square root', text: `$d - x = ${nt(k)}x$, so $x = \\dfrac{d}{${nt(1 + k)}} = ${t3(d / (1 + k))}$ km` },
        far ? { title: 'Answer', text: `From the planet: $d - x = \\dfrac{${nt(k)}}{${nt(1 + k)}}\\times${d} = ${t3(at)}$ km` } : { title: 'Answer', text: `From the moon: $x = \\dfrac{${d}}{${nt(1 + k)}} = ${t3(at)}$ km` },
      ],
      explanation: 'The point is nearer the lighter body, but the field falls as 1/r², so the distances go as the square roots of the masses.',
      exact: at,
      unit: 'km',
      errors: [
        { value: middle!, mistake: 'Took the point half-way between the two', why: 'The heavier body has the stronger field there, so the point is nearer the lighter one.', key: true, misconceptionId: 'null-at-middle' },
        { value: noRoot!, mistake: 'Divided the distance in the ratio of the masses', why: 'The field goes as M/r², so it is the squares of the distances that are in the ratio of the masses.', misconceptionId: 'null-root-forgotten' },
        { value: other!, mistake: `Gave the distance from the centre of the ${far ? 'moon' : 'planet'}`, why: 'Check from which body the question asks the distance.', misconceptionId: 'null-other-mass' },
      ],
    });
  },
  verify: (q) => {
    const [mass, d] = readNumbers(q.prompt);
    const x = q.prompt.includes('of the planet, in km') ? d! - (q.exact ?? NaN) : (q.exact ?? NaN);
    return near(1 / x ** 2, mass! / (d! - x) ** 2, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- escape-speed

/** Surface gravity (m/s²), radius (km) and the whole or half-whole escape speed √(2gR) in km/s. */
const LEAVING = (
  [
    [2, 1000],
    [2, 2250],
    [2.5, 1800],
    [3.2, 2500],
    [3.6, 5000],
    [4, 2000],
    [4.5, 4000],
    [5, 2500],
    [5, 3600],
    [6, 3000],
    [8, 4000],
    [9, 4500],
    [10, 5000],
    [12.5, 4000],
    [12.5, 9000],
    [20, 10000],
    [1.8, 2500],
    [2.5, 5000],
    [4, 4500],
    [4.5, 9000],
    [8, 9000],
    [10, 7200],
  ] as const
).map(([gp, R]) => ({ gp, R, v: Math.sqrt((2 * gp * R) / 1000) }));
const leavingErrors = (v: number) => [v / Math.SQRT2, v * Math.SQRT2, 11.2];
const ESCAPES = LEAVING.filter(({ v }) => tidy(v, 1) && farFrom(v, leavingErrors(v)));

export const escapePlanet: Template<NumericQuestion> = {
  ...meta('escape-planet', 'escape-speed', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { gp, R, v } = rng.pick(ESCAPES);
    const [orbital, diameter, earth] = leavingErrors(v);
    return numeric({
      prompt: `The acceleration due to gravity at the surface of a planet of radius ${R} km is ${gp} m/s². What is the escape speed from its surface, in km/s?`,
      conventions: ['Treat the planet as a uniform sphere.', NO_AIR, sig3],
      hints: ['The kinetic energy at the start must be GMm/R, so that the total energy is zero.', 'With GM = gR², v = √(2gR). Use metres.'],
      working: [
        { title: 'Formula', text: '$\\tfrac{1}{2}mv^2 = \\dfrac{GMm}{R}$ and $GM = gR^2$, so $v = \\sqrt{2gR}$' },
        { title: 'Substitute', text: `$v = \\sqrt{2\\times${gp}\\times${sciTex(R * 1000)}} = \\sqrt{${sciTex(2 * gp * R * 1000)}}$ m/s` },
        { title: 'Answer', text: `$v = ${sciTex(v * 1000)}$ m/s $= ${t3(v)}$ km/s` },
      ],
      explanation: 'The mass of the body that is thrown does not matter: it cancels.',
      exact: v,
      unit: 'km/s',
      errors: [
        { value: orbital!, mistake: 'Used √(gR)', why: '√(gR) is the speed of a satellite close to the surface; to get right away needs √2 times as much.', key: true, misconceptionId: 'orbital-for-escape' },
        { value: diameter!, mistake: 'Used the diameter as the radius', why: 'R is the distance from the centre to the surface.', misconceptionId: 'diameter-used' },
        { value: earth!, mistake: 'Gave the escape speed from the Earth', why: '11.2 km/s is for the Earth; √(2gR) is different for a planet with another g and R.', misconceptionId: 'escape-same-everywhere' },
      ],
    });
  },
  verify: (q) => {
    const [R, gp] = readNumbers(q.prompt);
    const r = R! * 1000;
    return near(Math.sqrt(2 * workAgainst(gp! * r * r, r, FAR * r)) / 1000, q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

const VE = 11.2;
const PAIRS = ([[2, 0.5], [4.5, 2], [8, 2], [18, 2], [0.5, 2], [0.4, 2.5], [0.1, 0.4], [0.9, 0.4], [3.2, 0.8], [0.72, 0.5], [5, 0.8], [10, 2.5], [9, 4], [64, 4], [0.18, 0.5], [0.32, 0.5], [1.6, 2.5], [1.8, 1.25], [2.7, 1.2], [6.4, 1.6], [12.5, 2], [24, 1.5], [36, 4]] as const).map(([a, b]) => ({ a, b }));
const pairErrors = ({ a, b }: { a: number; b: number }) => [(VE * a) / b, VE * Math.sqrt(a), (VE * Math.sqrt(a)) / b];
const ESCAPE_PAIRS = PAIRS.filter((p) => tidy(Math.sqrt(p.a / p.b), 2) && handOk(VE * Math.sqrt(p.a / p.b)) && farFrom(VE * Math.sqrt(p.a / p.b), pairErrors(p)));

export const escapeRatio: Template<NumericQuestion> = {
  ...meta('escape-ratio', 'escape-speed', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { a, b } = rng.pick(ESCAPE_PAIRS);
    const root = Math.sqrt(a / b);
    const [noRoot, massOnly, squared] = pairErrors({ a, b });
    return numeric({
      prompt: `A planet has ${a} times the mass of the Earth and ${b} times its radius. What is the escape speed from its surface, in km/s?`,
      conventions: [`Take the escape speed from the surface of the Earth as ${VE} km/s.`, 'Treat both bodies as uniform spheres.', NO_AIR, sig3],
      hints: ['v = √(2GM/R). Compare the planet with the Earth.', 'Divide the ratio of the masses by the ratio of the radii, then take the square root.'],
      working: [
        { title: 'Formula', text: '$\\dfrac{v_p}{v_E} = \\sqrt{\\dfrac{M_p}{M_E}\\cdot\\dfrac{R_E}{R_p}}$' },
        { title: 'Substitute', text: `$v_p = ${VE}\\times\\sqrt{\\dfrac{${a}}{${b}}} = ${VE}\\times\\sqrt{${nt(a / b, 4)}} = ${VE}\\times${nt(root)}$` },
        { title: 'Answer', text: `$v_p = ${t3(VE * root)}$ km/s` },
      ],
      explanation: 'A heavier planet is harder to leave; a larger one of the same mass is easier.',
      exact: VE * root,
      unit: 'km/s',
      errors: [
        { value: noRoot!, mistake: 'Forgot the square root', why: 'It is v² that is proportional to M/R.', key: true, misconceptionId: 'root-forgotten' },
        { value: massOnly!, mistake: 'Used only the ratio of the masses', why: 'v = √(2GM/R): the radius counts as well.', misconceptionId: 'escape-only-mass' },
        { value: squared!, mistake: 'Used M/R² under the root', why: 'M/R² belongs to g; the potential energy, and so v², goes as M/R.', misconceptionId: 'radius-inside-squared' },
      ],
    });
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    const ve = readNumbers(q.conventions.find((c) => c.includes('escape speed'))!)[0]!;
    return near(ve * Math.sqrt(workAgainst(a!, b!, FAR * b!) / workAgainst(1, 1, FAR)), q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

/** Escape speed, launch speed and speed far away (km/s): v₀² = v_e² + v². */
const PROBES = ([[4, 5, 3], [6, 10, 8], [8, 10, 6], [12, 13, 5], [5, 13, 12], [12, 15, 9], [9, 15, 12], [15, 17, 8], [8, 17, 15], [12, 20, 16], [16, 20, 12], [2.4, 2.6, 1], [2.4, 4, 3.2], [4.8, 5, 1.4], [3, 5, 4], [6, 6.5, 2.5], [7.5, 12.5, 10], [10, 12.5, 7.5], [10, 26, 24], [18, 30, 24]] as const).map(([ve, v0, v]) => ({ ve, v0, v }));

export const leftoverSpeed: Template<NumericQuestion> = {
  ...meta('leftover-speed', 'escape-speed', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { ve, v0, v } = rng.pick(PROBES);
    return numeric({
      prompt: `The escape speed from the surface of a planet is ${ve} km/s. A probe leaves the surface at ${v0} km/s and its engine is not used again. What is its speed when it is very far from the planet, in km/s?`,
      conventions: ['Count only the planet’s gravity.', NO_AIR, sig3],
      hints: ['The total energy does not change. Far away the potential energy is zero.', 'GMm/R = ½mv_e², so ½mv² = ½mv₀² − ½mv_e².'],
      working: [
        { title: 'Conserve energy', text: '$\\tfrac{1}{2}mv_0^2 - \\dfrac{GMm}{R} = \\tfrac{1}{2}mv^2$, with $\\dfrac{GMm}{R} = \\tfrac{1}{2}mv_e^2$' },
        { title: 'Substitute', text: `$v = \\sqrt{v_0^2 - v_e^2} = \\sqrt{${v0}^2 - ${ve}^2} = \\sqrt{${nt(v * v, 4)}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}$ km/s` },
      ],
      explanation: 'It is the energies that subtract, not the speeds.',
      exact: v,
      unit: 'km/s',
      errors: [
        { value: v0 - ve, mistake: 'Subtracted the speeds', why: 'The probe loses the energy ½mv_e², not the speed v_e: subtract the squares.', key: true, misconceptionId: 'speeds-subtracted' },
        { value: Math.hypot(v0, ve), mistake: 'Added the squares', why: 'The probe loses kinetic energy as it climbs, so its speed far away is smaller than at the start.', misconceptionId: 'energies-added' },
        { value: v0, mistake: 'Kept the speed the same', why: 'The planet pulls the probe back all the way, so it slows down.', misconceptionId: 'no-loss' },
      ],
    });
  },
  verify: (q) => {
    const [ve, v0] = readNumbers(q.prompt);
    // Climb from R = 1 in many steps: v² falls by twice the work done against the pull. GM is set by the escape speed.
    const GM = (ve! * ve!) / 2 / workAgainst(1, 1, FAR);
    return near(Math.sqrt(v0! * v0! - 2 * workAgainst(GM, 1, FAR, 30000)), q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

const riseErrors = (k: number, R: number) => [k * k * R, R / (1 - k * k), k * R];
const riseOf = (k: number, R: number) => (R * k * k) / (1 - k * k);
const RISES = [0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9].flatMap((k) =>
  [RE_KM, 1800, 3000, 3600, 5000].filter((R) => handOk(riseOf(k, R)) && farFrom(riseOf(k, R), riseErrors(k, R))).map((R) => ({ k, R })),
);

export const riseHeight: Template<NumericQuestion> = {
  ...meta('rise-height', 'escape-speed', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { k, R } = rng.pick(RISES);
    const h = riseOf(k, R);
    const [constant, centre, share] = riseErrors(k, R);
    const earth = R === RE_KM;
    return numeric({
      prompt: `A body is fired straight up from the surface of ${earth ? 'the Earth' : `a planet of radius ${R} km`} at ${k} times the escape speed from there. What is the greatest height it reaches above the surface, in km?`,
      conventions: [...(earth ? [R_NOTE] : []), NO_AIR, sig3],
      hints: ['At the greatest height the body is at rest for an instant. Use the conservation of energy with U = −GMm/r.', `The kinetic energy at the start is ${k}² of GMm/R.`],
      working: [
        { title: 'Conserve energy', text: `$${nt(k * k, 4)}\\dfrac{GMm}{R} - \\dfrac{GMm}{R} = -\\dfrac{GMm}{R + h}$` },
        { title: 'Distance from the centre', text: `$R + h = \\dfrac{R}{1 - ${nt(k * k, 4)}} = \\dfrac{${R}}{${nt(1 - k * k, 4)}}$` },
        { title: 'Answer', text: `$h = \\dfrac{${nt(k * k, 4)}}{${nt(1 - k * k, 4)}}\\times${R} = ${t3(h)}$ km` },
      ],
      explanation: 'As the launch speed gets close to the escape speed, the greatest height grows without limit.',
      exact: h,
      unit: 'km',
      errors: [
        { value: constant!, mistake: 'Used v²/(2g)', why: 'That takes g as constant; on a climb of thousands of kilometres the pull gets weaker and the body goes higher.', key: true, misconceptionId: 'constant-g-rise' },
        { value: centre!, mistake: 'Gave the distance from the centre', why: 'R/(1 − k²) is R + h; subtract the radius.', misconceptionId: 'centre-for-surface' },
        { value: share!, mistake: 'Took the height as the same fraction of the radius', why: 'The height follows from the energy, which goes as the square of the speed, and from U = −GMm/r.', misconceptionId: 'rise-proportional' },
      ],
    });
  },
  verify: (q) => {
    const all = readNumbers(q.prompt);
    const [R, k] = q.prompt.includes('the Earth') ? [rOf(q), all[0]!] : [all[0]! * 1000, all[1]!];
    const share = workAgainst(1, R, R + (q.exact ?? NaN) * 1000) / workAgainst(1, R, FAR * R);
    return near(share, k! * k!, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

export const potentialTemplates: Template[] = [peRaise, peSystem, potentialTwo, potentialHeight, nullPoint];
export const escapeTemplates: Template[] = [escapePlanet, escapeRatio, leftoverSpeed, riseHeight];
