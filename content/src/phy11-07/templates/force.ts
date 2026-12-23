import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, bigGOf, chosen, EARTH_NOTE, ENTRANCE, farFrom, g, g_NOTE, GN, GN_NOTE, gOf, handOk, lead, mcq, meta, n, near, nt, numeric, R_NOTE, RE_KM, readNumbers, rOf, sciTex, shellPull, sig3, t3, tidy } from './kit';

/**
 * The law of gravitation, shells, weighing a planet, and g at, above and below the surface (reprint 7.3 to 7.6). Every
 * distance says whether it is from the centre or from the surface. The ratios (R + h)/R are chosen so that squares and
 * roots work by hand. No table holds a case that a lesson, a check, a card, a lab or a hand-written question works: two
 * bodies 1 m apart, forces in the ratio 5 : 12, a planet with twice the Earth's mass and twice its radius, one of the
 * Earth's density, heights of 32 km, 1792 km, R/2, R, 2R, 3R (the lab's table) and 4R, g at 81% or one fifth, depths of
 * 800 km, R/2 and 2R/3.
 */

// ---------------------------------------------------------------- universal-law

const SPHERES: { m1: number; m2: number; r: number }[] = [];
const pullErrors = (m1: number, m2: number, r: number) => [(GN * m1 * m2) / r, (GN * (m1 + m2)) / (r * r), GN * m1 * m2 * r * r];
for (const m1 of [20, 40, 50, 80, 100, 200])
  for (const m2 of [5, 10, 25, 30, 60, 150])
    for (const r of [0.2, 0.4, 0.5, 0.8, 2, 2.5]) {
      const F = (GN * m1 * m2) / (r * r);
      if (tidy((m1 * m2) / (r * r), 1) && handOk(F) && farFrom(F, pullErrors(m1, m2, r))) SPHERES.push({ m1, m2, r });
    }

export const forceSpheres: Template<NumericQuestion> = {
  ...meta('force-spheres', 'universal-law', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { m1, m2, r } = rng.pick(SPHERES);
    const F = (GN * m1 * m2) / (r * r);
    const [once, added, direct] = pullErrors(m1, m2, r);
    return numeric({
      prompt: `Two uniform lead spheres have masses of ${m1} kg and ${m2} kg. Their centres are ${r} m apart. With what gravitational force does each attract the other, in N?`,
      conventions: [GN_NOTE, sig3],
      hints: ['F = Gm₁m₂/r², with r the distance between the centres.', 'Square the distance before you divide.'],
      working: [
        { title: 'Formula', text: '$F = \\dfrac{Gm_1m_2}{r^2}$' },
        { title: 'Substitute', text: `$F = \\dfrac{${sciTex(GN)}\\times${m1}\\times${m2}}{${r}^2} = ${sciTex(GN)}\\times${nt((m1 * m2) / (r * r), 1)}$` },
        { title: 'Answer', text: `$F = ${t3(F)}$ N` },
      ],
      explanation: 'Each sphere feels this force. It is far too small to notice, because G is so small.',
      exact: F,
      unit: 'N',
      errors: [
        { value: once!, mistake: 'Did not square the distance', why: 'The force falls as 1/r², not as 1/r.', key: true, misconceptionId: 'distance-not-squared' },
        { value: added!, mistake: 'Added the masses', why: 'The force is proportional to each mass, so to their product.', misconceptionId: 'masses-added' },
        { value: direct!, mistake: 'Multiplied by the square of the distance', why: 'The farther apart, the weaker the pull: r² is in the denominator.', misconceptionId: 'distance-direct' },
      ],
    });
  },
  verify: (q) => {
    const [m1, m2, r] = readNumbers(q.prompt);
    // The first sphere as a thin shell of the same mass, ring by ring: outside, a shell pulls like the solid sphere.
    return near(bigGOf(q) * m2! * shellPull(m1!, r! / 10, r!), q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const CHANGES: { p: number; k: number; s: number }[] = [];
for (const p of [2, 3, 4, 5, 6])
  for (const k of [1, 2, 3, 4, 5])
    for (const s of [0.2, 0.5, 2, 4, 5]) {
      const f = (p * k) / (s * s);
      if (tidy(f, 3) && Math.abs(f - 1) > 0.01 && apart([f, (p * k) / s, 1 / (s * s), p * k * s * s])) CHANGES.push({ p, k, s });
    }
const times = (x: number) => `${n(x, 4)}F`;

export const forceChange: Template<McqQuestion> = {
  ...meta('force-change', 'universal-law', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { p, k, s } = rng.pick(CHANGES);
    const f = (p * k) / (s * s);
    const masses = k === 1 ? `One of the masses is made ${p} times as large, the other is not changed,` : `One mass is made ${p} times as large, the other ${k} times as large,`;
    return mcq(
      rng,
      {
        prompt: `Two particles attract each other with a gravitational force F. ${masses} and the distance between them is made ${s} times as large. What is the force between them now?`,
        hints: ['F is proportional to the product of the masses and to 1/r².'],
        working: [
          { title: 'Formula', text: '$F\\propto\\dfrac{m_1m_2}{r^2}$' },
          { title: 'Answer', text: `$\\dfrac{F'}{F} = \\dfrac{${p}\\times${k}}{${s}^2} = ${nt(f, 4)}$` },
        ],
        explanation: 'The masses count once each; the distance counts squared.',
        correct: times(f),
        errors: [
          { value: times((p * k) / s), mistake: 'Did not square the change in the distance', why: 'The force depends on 1/r², so the change in the distance must be squared.', key: true, misconceptionId: 'distance-not-squared' },
          { value: times(1 / (s * s)), mistake: 'Forgot the change in the masses', why: 'The force is also proportional to the product of the masses, which has changed.', misconceptionId: 'masses-ignored' },
          { value: times(p * k * s * s), mistake: 'Multiplied by the square of the distance', why: 'r² is in the denominator: a larger distance makes the force smaller.', misconceptionId: 'distance-direct' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const all = readNumbers(q.prompt);
    const [p, k, s] = all.length === 3 ? all : [all[0]!, 1, all[1]!];
    return near(shellPull(p!, 0.05 * s!, s!) * k!, lead(chosen(q)) * shellPull(1, 0.05, 1), 1e-6);
  },
};

const CORNERS: { m: number; M1: number; a: number; M2: number; b: number }[] = [];
for (const m of [2, 5, 8])
  for (const M1 of [30, 40, 60, 80, 120, 150, 160])
    for (const a of [0.5, 2])
      for (const M2 of [30, 40, 60, 80, 120, 150, 160])
        for (const b of [0.5, 1, 2]) {
          const [x, y] = [M1 / (a * a), M2 / (b * b)];
          const ratio = Math.min(x, y) / Math.max(x, y);
          if ((Math.abs(ratio - 3 / 4) < 1e-9 || Math.abs(ratio - 8 / 15) < 1e-9) && handOk(GN * m * Math.hypot(x, y))) CORNERS.push({ m, M1, a, M2, b });
        }

export const netForce: Template<NumericQuestion> = {
  ...meta('net-force', 'universal-law', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, M1, a, M2, b } = rng.pick(CORNERS);
    const [x, y] = [M1 / (a * a), M2 / (b * b)];
    const c = GN * m;
    const F = c * Math.hypot(x, y);
    return numeric({
      prompt: `A particle of mass ${m} kg is at the corner of a level square floor. A small sphere of mass ${M1} kg lies ${a} m from it along one wall, and another of mass ${M2} kg lies ${b} m from it along the other wall, at right angles to the first. What is the magnitude of the total gravitational force of the two spheres on the particle, in N?`,
      conventions: [GN_NOTE, 'Treat the spheres as particles, and leave out the pull of the Earth and the building.', sig3],
      hints: ['Find the pull of each sphere separately with F = GmM/r².', 'The two pulls are at right angles: add them as vectors.'],
      working: [
        { title: 'Two pulls', text: `$F_1 = Gm\\dfrac{${M1}}{${a}^2} = ${nt(x)}\\,Gm$ and $F_2 = Gm\\dfrac{${M2}}{${b}^2} = ${nt(y)}\\,Gm$` },
        { title: 'Add as vectors', text: `$F = Gm\\sqrt{${nt(x)}^2 + ${nt(y)}^2} = ${nt(Math.hypot(x, y))}\\,Gm$` },
        { title: 'Answer', text: `$F = ${nt(Math.hypot(x, y))}\\times${sciTex(GN)}\\times${m} = ${t3(F)}$ N` },
      ],
      explanation: 'Each pull is what it would be without the other sphere; only their directions decide how they add.',
      exact: F,
      unit: 'N',
      errors: [
        { value: c * (x + y), mistake: 'Added the two pulls as numbers', why: 'They point in different directions, at right angles, so the total is √(F₁² + F₂²).', key: true, misconceptionId: 'forces-added-as-numbers' },
        { value: c * Math.abs(x - y), mistake: 'Subtracted one pull from the other', why: 'That is for forces in opposite directions; these are at right angles.', misconceptionId: 'forces-subtracted' },
        { value: c * Math.max(x, y), mistake: 'Counted only the stronger pull', why: 'Both spheres pull; the weaker pull also counts in the vector sum.', misconceptionId: 'one-force-only' },
      ],
    });
  },
  verify: (q) => {
    const [m, M1, a, M2, b] = readNumbers(q.prompt);
    // The sum along the direction of the total, found by turning the axes until the sum is greatest.
    const G = bigGOf(q);
    const [f1, f2] = [G * m! * shellPull(M1!, a! / 20, a!), G * m! * shellPull(M2!, b! / 20, b!)];
    let best = 0;
    for (let k = 0; k <= 9000; k++) best = Math.max(best, f1 * Math.cos((k * Math.PI) / 18000) + f2 * Math.sin((k * Math.PI) / 18000));
    return near(best, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- shell-results

interface Core {
  M1: number;
  R1: number;
  M2: number;
  R2: number;
  m: number;
  r: number;
}
const CORES: Core[] = [];
const coreForce = ({ M1, M2, R2, m, r }: Core) => (GN * m * (r > R2 ? M1 + M2 : M1)) / (r * r);
const coreErrors = (c: Core) => {
  const { M1, R1, M2, R2, m, r } = c;
  const outside = r > R2;
  const M = outside ? M1 + M2 : M1;
  return [(GN * m * (outside ? M1 : M1 + M2)) / (r * r), (GN * m * M) / (r - (outside ? R2 : R1)) ** 2, (GN * m * M) / r];
};
for (const M1 of [200, 300, 400, 500])
  for (const M2 of [100, 200, 500])
    for (const [R1, R2, rs] of [
      [0.5, 2.5, [1.5, 2, 4, 5]],
      [0.4, 1.5, [0.8, 1.2, 2, 2.5]],
      [0.6, 3, [1.6, 2, 2.5, 4, 5]],
    ] as const)
      for (const r of rs)
        for (const m of [2, 3, 5]) {
          const c = { M1, R1, M2, R2, m, r };
          if (handOk(coreForce(c)) && farFrom(coreForce(c), coreErrors(c))) CORES.push(c);
        }

export const shellCore: Template<NumericQuestion> = {
  ...meta('shell-core', 'shell-results', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const outside = rng.bool();
    const c = rng.pick(CORES.filter((x) => x.r > x.R2 === outside));
    const { M1, R1, M2, R2, m, r } = c;
    const M = outside ? M1 + M2 : M1;
    const F = coreForce(c);
    const [wrongMass, surface, once] = coreErrors(c);
    return numeric({
      prompt: `A uniform solid sphere of mass ${M1} kg and radius ${R1} m is inside a thin uniform spherical shell of mass ${M2} kg and radius ${R2} m, with the same centre. A particle of mass ${m} kg is ${r} m from this centre. What gravitational force do the sphere and the shell together exert on it, in N?`,
      conventions: [GN_NOTE, sig3],
      hints: [`Is the particle inside the shell or outside it? Compare ${r} m with ${R2} m.`, 'A shell pulls an outside particle as if its mass were at the centre, and does not pull an inside one.'],
      working: [
        outside
          ? { title: 'What pulls', text: `The particle is outside both bodies ($${r} > ${R2}$), so both count as point masses at the centre: $M = ${M1} + ${M2} = ${M}$ kg.` }
          : { title: 'What pulls', text: `The particle is inside the shell ($${r} < ${R2}$), so the shell exerts no force; only the sphere counts: $M = ${M}$ kg.` },
        { title: 'Substitute', text: `$F = \\dfrac{GMm}{r^2} = \\dfrac{${sciTex(GN)}\\times${M}\\times${m}}{${r}^2}$` },
        { title: 'Answer', text: `$F = ${t3(F)}$ N` },
      ],
      explanation: 'Only the mass nearer the centre than the particle counts, and it counts as if it were at the centre.',
      exact: F,
      unit: 'N',
      errors: [
        outside
          ? { value: wrongMass!, mistake: 'Left out the shell', why: 'The particle is outside the shell, so the shell pulls it too, as if its mass were at the centre.', key: true, misconceptionId: 'outer-shell-left-out' }
          : { value: wrongMass!, mistake: 'Counted the shell as well', why: 'A uniform shell exerts no force on a particle inside it.', key: true, misconceptionId: 'shell-pulls-inside' },
        { value: surface!, mistake: `Measured the distance from the surface of the ${outside ? 'shell' : 'sphere'}`, why: 'The mass acts as if it were at the centre, so r is measured from the centre.', misconceptionId: 'distance-from-surface' },
        { value: once!, mistake: 'Did not square the distance', why: 'The force outside a sphere falls as 1/r².', misconceptionId: 'distance-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [M1, R1, M2, R2, m, r] = readNumbers(q.prompt);
    // The sphere as 40 thin shells and the outer shell, each summed ring by ring at the particle.
    let pull = shellPull(M2!, R2!, r!);
    const layers = 40;
    for (let i = 0; i < layers; i++) pull += shellPull(M1! * (((i + 1) / layers) ** 3 - (i / layers) ** 3), (R1! * (i + 0.5)) / layers, r!);
    return near(bigGOf(q) * m! * pull, q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- gravitational-constant

const PLANETS: { gp: number; R: number }[] = [];
const weighErrors = (gp: number, R: number) => [(gp * R * 1000) / GN, (gp * (2 * R * 1000) ** 2) / GN, (gp * R * R) / GN];
for (const gp of [2.5, 3, 4, 5, 6, 8, 12, 15])
  for (const R of [2000, 2500, 3000, 4000, 5000, 6000, 8000]) {
    const M = (gp * (R * 1000) ** 2) / GN;
    if (handOk(M) && farFrom(M, weighErrors(gp, R))) PLANETS.push({ gp, R });
  }

export const planetMass: Template<NumericQuestion> = {
  ...meta('planet-mass', 'gravitational-constant', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { gp, R } = rng.pick(PLANETS);
    const M = (gp * (R * 1000) ** 2) / GN;
    const [once, diameter, km] = weighErrors(gp, R);
    return numeric({
      prompt: `A planet has a radius of ${R} km. A lander on its surface finds that a dropped stone falls with an acceleration of ${gp} m/s². What is the mass of the planet, in kg?`,
      conventions: [GN_NOTE, 'Treat the planet as a uniform sphere, and ignore its rotation and any air.', sig3],
      hints: ['The weight of the stone is the planet’s pull on it: mg = GMm/R².', 'Change the radius to metres, and solve for M.'],
      working: [
        { title: 'Formula', text: '$mg = \\dfrac{GMm}{R^2}$, so $M = \\dfrac{gR^2}{G}$' },
        { title: 'Substitute', text: `$M = \\dfrac{${gp}\\times(${sciTex(R * 1000)})^2}{${sciTex(GN)}}$` },
        { title: 'Answer', text: `$M = ${t3(M)}$ kg` },
      ],
      explanation: 'The Earth was weighed in the same way once G had been measured.',
      exact: M,
      unit: 'kg',
      errors: [
        { value: once!, mistake: 'Did not square the radius', why: 'From g = GM/R², M = gR²/G.', key: true, misconceptionId: 'radius-not-squared' },
        { value: diameter!, mistake: 'Used the diameter as the radius', why: 'R is the distance from the centre to the surface; doubling it makes the mass four times too large.', misconceptionId: 'diameter-used' },
        { value: km!, mistake: 'Left the radius in kilometres', why: 'G is in SI units, so R must be in metres.', misconceptionId: 'km-not-converted' },
      ],
    });
  },
  verify: (q) => {
    const [R, gp] = readNumbers(q.prompt);
    // The planet as a stack of thin shells: their pulls at the surface must add up to g.
    const layers = 50;
    let pull = 0;
    const [M, a] = [q.exact ?? NaN, R! * 1000];
    for (let i = 0; i < layers; i++) pull += shellPull(M * (((i + 1) / layers) ** 3 - (i / layers) ** 3), (a * (i + 0.5)) / layers, a);
    return near(bigGOf(q) * pull, gp!, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- g-surface

const WORLDS: { a: number; b: number }[] = [];
const worldErrors = (a: number, b: number) => [(g * a) / b, g * a * b * b, g * a];
for (const a of [0.1, 0.2, 0.4, 0.5, 2, 3, 5, 6, 8, 10])
  for (const b of [0.4, 0.5, 0.8, 1.25, 1.5, 2, 2.5]) {
    const x = (g * a) / (b * b);
    if (a === b || x < 1 || x > 60) continue;
    if (tidy(x, 3) && handOk(x) && farFrom(x, [...worldErrors(a, b), g])) WORLDS.push({ a, b });
  }

export const planetG: Template<NumericQuestion> = {
  ...meta('planet-g', 'g-surface', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { a, b } = rng.pick(WORLDS);
    const x = (g * a) / (b * b);
    const [once, inverted, massOnly] = worldErrors(a, b);
    return numeric({
      prompt: `A planet has ${a} times the mass of the Earth and ${b} times its radius. What is the acceleration due to gravity at the surface of this planet, in m/s²?`,
      conventions: [g_NOTE, 'Treat both bodies as uniform spheres and ignore their rotation.', sig3],
      hints: ['g = GM/R². Compare the planet with the Earth: G cancels.', 'Square the ratio of the radii.'],
      working: [
        { title: 'Formula', text: '$\\dfrac{g_p}{g} = \\dfrac{M_p}{M_E}\\left(\\dfrac{R_E}{R_p}\\right)^2$' },
        { title: 'Substitute', text: `$g_p = ${g}\\times\\dfrac{${a}}{${b}^2} = ${g}\\times\\dfrac{${a}}{${nt(b * b, 4)}}$` },
        { title: 'Answer', text: `$g_p = ${t3(x)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'More mass makes g larger; a larger radius puts the surface farther from the centre and makes g smaller.',
      exact: x,
      unit: 'm/s²',
      errors: [
        { value: once!, mistake: 'Did not square the ratio of the radii', why: 'g = GM/R²: the radius counts squared.', key: true, misconceptionId: 'radius-not-squared' },
        { value: inverted!, mistake: 'Multiplied by the square of the radius ratio', why: 'R² is in the denominator, so a larger radius makes g smaller.', misconceptionId: 'radius-ratio-inverted' },
        { value: massOnly!, mistake: 'Used only the ratio of the masses', why: 'The surface of this planet is at a different distance from its centre, so the radius counts too.', misconceptionId: 'only-mass' },
      ],
    });
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    return near((gOf(q) * shellPull(a!, b! / 2, b!)) / shellPull(1, 0.5, 1), q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const DENSITIES: { c: number; b: number }[] = [];
const densityErrors = (c: number, b: number) => [(g * c) / (b * b), g * c * b ** 3, g * c];
for (const c of [0.5, 0.6, 0.75, 0.8, 1.2, 1.5])
  for (const b of [0.4, 0.5, 0.8, 1.5, 2, 2.5]) {
    const x = g * c * b;
    if (Math.abs(c * b - 1) > 0.05 && tidy(x, 3) && handOk(x) && farFrom(x, densityErrors(c, b))) DENSITIES.push({ c, b });
  }

export const densityG: Template<NumericQuestion> = {
  ...meta('density-g', 'g-surface', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { c, b } = rng.pick(DENSITIES);
    const x = g * c * b;
    const [asMass, volume, densityOnly] = densityErrors(c, b);
    return numeric({
      prompt: `A planet has a mean density ${c} times that of the Earth and a radius ${b} times that of the Earth. What is the acceleration due to gravity at its surface, in m/s²?`,
      conventions: [g_NOTE, 'Treat both bodies as uniform spheres and ignore their rotation.', sig3],
      hints: ['Write the mass as density × volume: M = (4/3)πR³ρ.', 'Put it into g = GM/R² and see which power of R is left.'],
      working: [
        { title: 'Formula', text: '$g = \\dfrac{GM}{R^2} = \\dfrac{G}{R^2}\\cdot\\tfrac{4}{3}\\pi R^3\\rho = \\tfrac{4}{3}\\pi G\\rho R$' },
        { title: 'Compare', text: `$\\dfrac{g_p}{g} = \\dfrac{\\rho_pR_p}{\\rho_ER_E} = ${c}\\times${b} = ${nt(c * b, 4)}$` },
        { title: 'Answer', text: `$g_p = ${g}\\times${nt(c * b, 4)} = ${t3(x)}\\ \\text{m/s}^2$` },
      ],
      explanation: 'For a given density the mass grows as R³ and 1/R² takes two of the powers away, so g grows with R.',
      exact: x,
      unit: 'm/s²',
      errors: [
        { value: asMass!, mistake: 'Used the ratio of the densities as the ratio of the masses', why: 'The mass also depends on the volume, which goes as R³.', key: true, misconceptionId: 'same-mass-assumed' },
        { value: volume!, mistake: 'Changed the mass but forgot the distance to the centre', why: 'M goes as ρR³, but g = GM/R² divides by R² as well.', misconceptionId: 'volume-only' },
        { value: densityOnly!, mistake: 'Used only the ratio of the densities', why: 'g = (4/3)πGρR: the radius counts too.', misconceptionId: 'only-mass' },
      ],
    });
  },
  verify: (q) => {
    const [c, b] = readNumbers(q.prompt);
    // The planet and the Earth as stacks of thin shells of thickness R/20, each with mass density × volume.
    const pull = (rho: number, R: number) => {
      let sum = 0;
      for (let i = 0; i < 20; i++) {
        const [r0, r1] = [(R * i) / 20, (R * (i + 1)) / 20];
        sum += shellPull(rho * (r1 ** 3 - r0 ** 3), (r0 + r1) / 2, R);
      }
      return sum;
    };
    return near((gOf(q) * pull(c!, b!)) / pull(1, 1), q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- g-height

const HEIGHTS: { h: number; m: number | null }[] = [];
const heightErrors = (h: number) => [RE_KM / (RE_KM + h), (RE_KM / h) ** 2, h < 0.45 * RE_KM ? 1 - (2 * h) / RE_KM : NaN];
for (const h of [640, 1280, 2560, 3840, 4800, 5120, 9600, 11200, 16000])
  for (const m of [null, 20, 40, 60, 100, 200]) {
    const f = (RE_KM / (RE_KM + h)) ** 2;
    if (handOk(g * f * (m ?? 1)) && farFrom(f, heightErrors(h))) HEIGHTS.push({ h, m });
  }

export const gHeight: Template<NumericQuestion> = {
  ...meta('g-height', 'g-height', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { h, m } = rng.pick(HEIGHTS);
    const s = (RE_KM + h) / RE_KM;
    const x = (g * (m ?? 1)) / (s * s);
    const top = m === null ? `${g}` : `${m}\\times${g}`;
    const [once, asDistance, small] = heightErrors(h);
    const c = g * (m ?? 1);
    return numeric({
      prompt: m === null ? `What is the acceleration due to gravity at a height of ${h} km above the surface of the Earth, in m/s²?` : `An instrument box has a mass of ${m} kg. What is its weight (the Earth’s pull on it) at a height of ${h} km above the surface of the Earth, in N?`,
      conventions: [g_NOTE, R_NOTE, EARTH_NOTE, sig3],
      hints: ['The distance from the centre is R + h.', 'g falls as the square of this distance: g(h) = gR²/(R + h)².'],
      working: [
        { title: 'Ratio of the distances', text: `$\\dfrac{R + h}{R} = \\dfrac{${RE_KM} + ${h}}{${RE_KM}} = ${nt(s, 4)}$` },
        { title: 'Formula', text: m === null ? '$g(h) = \\dfrac{g}{(1 + h/R)^2}$' : '$W = mg(h) = \\dfrac{mg}{(1 + h/R)^2}$' },
        { title: 'Answer', text: `$\\dfrac{${top}}{${nt(s, 4)}^2} = ${t3(x)}$ ${m === null ? 'm/s²' : 'N'}` },
      ],
      explanation: 'The approximate rule g(1 − 2h/R) is only for heights that are small compared with 6400 km.',
      exact: x,
      unit: m === null ? 'm/s²' : 'N',
      errors: [
        { value: c * once!, mistake: 'Did not square R/(R + h)', why: 'The pull falls as the square of the distance from the centre.', key: true, misconceptionId: 'height-not-squared' },
        { value: c * asDistance!, mistake: 'Used the height as the distance from the centre', why: 'The distance from the centre is R + h, not h.', misconceptionId: 'height-for-distance' },
        { value: c * small!, mistake: 'Used g(1 − 2h/R)', why: 'That approximation is only for heights very small compared with the radius of the Earth.', misconceptionId: 'small-h-formula' },
      ],
    });
  },
  verify: (q) => {
    const all = readNumbers(q.prompt);
    const [m, h] = q.prompt.includes('mass') ? all : [1, all[0]!];
    const R = rOf(q);
    // The Earth as a thin shell of the same mass: outside it the pull is the same as that of the whole Earth.
    const ratio = shellPull(1, R / 2, R + h! * 1000) / shellPull(1, R / 2, R);
    return near(gOf(q) * m! * ratio, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const DROPS = [0.5, 0.75, 0.8, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3] as const;

export const smallHeight: Template<NumericQuestion> = {
  ...meta('small-height', 'g-height', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const p = rng.pick(DROPS);
    const h = (p / 100 / 2) * RE_KM;
    const note = 'Use the approximation for a height that is small compared with the radius of the Earth.';
    if (rng.bool())
      return numeric({
        prompt: `A rocket carries an instrument to a height of ${n(h)} km above the surface of the Earth. By what percentage is g less there than at the surface?`,
        conventions: [R_NOTE, note, EARTH_NOTE, sig3],
        hints: ['For small h, g(h) = g(1 − 2h/R).', 'The fraction lost is 2h/R; multiply it by 100.'],
        working: [
          { title: 'Formula', text: '$\\dfrac{g - g(h)}{g} = \\dfrac{2h}{R}$' },
          { title: 'Substitute', text: `$\\dfrac{2\\times${nt(h)}}{${RE_KM}}\\times100\\%$` },
          { title: 'Answer', text: `$${t3(p)}\\%$` },
        ],
        explanation: 'Even so high up, g is almost as large as on the ground.',
        exact: p,
        unit: '%',
        errors: [
          { value: p / 2, mistake: 'Left out the 2', why: 'g goes as 1/(R + h)², and the square doubles the small fraction: 2h/R. A loss of d/R is for a depth.', key: true, misconceptionId: 'two-dropped' },
          { value: 2 * p, mistake: 'Doubled the fraction twice', why: 'The square doubles h/R once: the loss is 2h/R, not 4h/R.', misconceptionId: 'two-squared' },
        ],
      });
    return numeric({
      prompt: `At what height above the surface of the Earth is g less than at the surface by ${p}%? Give the height in km.`,
      conventions: [R_NOTE, note, EARTH_NOTE, sig3],
      hints: ['For small h, g(h) = g(1 − 2h/R).', `Put 2h/R equal to ${p}/100.`],
      working: [
        { title: 'Formula', text: `$\\dfrac{2h}{R} = \\dfrac{${p}}{100}$` },
        { title: 'Substitute', text: `$h = \\dfrac{${p}}{200}\\times${RE_KM}$` },
        { title: 'Answer', text: `$h = ${t3(h)}$ km` },
      ],
      explanation: 'To lose even a few per cent of g you must go up tens of kilometres.',
      exact: h,
      unit: 'km',
      errors: [
        { value: 2 * h, mistake: 'Left out the 2', why: 'The fraction lost is 2h/R; h/R is the rule for a depth.', key: true, misconceptionId: 'two-dropped' },
        { value: h / 2, mistake: 'Doubled the fraction twice', why: 'The square doubles h/R once: the loss is 2h/R, not 4h/R.', misconceptionId: 'two-squared' },
      ],
    });
  },
  verify: (q) => {
    const [x] = readNumbers(q.prompt);
    const R = rOf(q);
    // The rate at which 1/r² falls at the surface, from a step of one metre, carried on in a straight line.
    const perMetre = (1 - (R / (R + 1)) ** 2) * 100;
    const answer = q.unit === '%' ? perMetre * x! * 1000 : x! / perMetre / 1000;
    return near(answer, q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

/** g(h)/g as a fraction (p/s)², so that h = R(s/p − 1) needs one easy root. */
const SQUARES = [[2, 5], [3, 4], [4, 5], [4, 7], [5, 6], [5, 7], [5, 8], [8, 9], [3, 5], [5, 9], [7, 8], [3, 7], [3, 8], [4, 9], [6, 7], [7, 9], [7, 10], [10, 11]] as const;
const backErrors = (p: number, s: number) => {
  const f = (p / s) ** 2;
  return [(RE_KM * s) / p, RE_KM * (1 / f - 1), (RE_KM * (1 - f)) / 2];
};
const FRACTIONS = SQUARES.filter(([p, s]) => handOk(RE_KM * (s / p - 1)) && farFrom(RE_KM * (s / p - 1), backErrors(p, s)));

export const heightForG: Template<NumericQuestion> = {
  ...meta('height-for-g', 'g-height', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const [p, s] = rng.pick(FRACTIONS);
    const h = RE_KM * (s / p - 1);
    const [centre, noRoot, small] = backErrors(p, s);
    return numeric({
      prompt: `At what height above the surface of the Earth is the acceleration due to gravity ${p * p}/${s * s} of its value at the surface? Give the height in km.`,
      conventions: [R_NOTE, EARTH_NOTE, sig3],
      hints: ['g(h)/g = R²/(R + h)². Take the square root of both sides.', 'You get R + h, the distance from the centre. Then find h.'],
      working: [
        { title: 'Formula', text: `$\\left(\\dfrac{R}{R + h}\\right)^2 = \\dfrac{${p * p}}{${s * s}}$, so $\\dfrac{R}{R + h} = \\dfrac{${p}}{${s}}$` },
        { title: 'Distance from the centre', text: `$R + h = \\dfrac{${s}}{${p}}R$, so $h = \\dfrac{${s - p}}{${p}}R$` },
        { title: 'Answer', text: `$h = \\dfrac{${s - p}}{${p}}\\times${RE_KM} = ${t3(h)}$ km` },
      ],
      explanation: 'Always take the root first; then subtract the radius of the Earth.',
      exact: h,
      unit: 'km',
      errors: [
        { value: centre!, mistake: 'Gave the distance from the centre', why: 'R + h is measured from the centre; subtract R for the height above the surface.', key: true, misconceptionId: 'centre-for-surface' },
        { value: noRoot!, mistake: 'Forgot the square root', why: 'The fraction equals [R/(R + h)]², so take its root before finding h.', misconceptionId: 'root-forgotten' },
        { value: small!, mistake: 'Used g(1 − 2h/R)', why: 'That approximation fails here: the height is not small compared with the radius of the Earth.', misconceptionId: 'small-h-formula' },
      ],
    });
  },
  verify: (q) => {
    const [top, bottom] = readNumbers(q.prompt);
    const R = rOf(q);
    const ratio = shellPull(1, R / 2, R + (q.exact ?? NaN) * 1000) / shellPull(1, R / 2, R);
    return near(ratio, top! / bottom!, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- g-depth

const DEPTHS: { d: number; m: number | null }[] = [];
const depthErrors = (d: number) => {
  const x = d / RE_KM;
  return [x < 0.45 ? 1 - 2 * x : NaN, 1 / (1 + x) ** 2, x, (1 - x) ** 2];
};
for (const d of [640, 960, 1280, 1600, 1920, 2560, 3840, 4480, 5120])
  for (const m of [null, 10, 25, 50, 80]) if (handOk(g * (m ?? 1) * (1 - d / RE_KM)) && farFrom(1 - d / RE_KM, depthErrors(d))) DEPTHS.push({ d, m });

export const gDepth: Template<NumericQuestion> = {
  ...meta('g-depth', 'g-depth', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { d, m } = rng.pick(DEPTHS);
    const x = 1 - d / RE_KM;
    const c = g * (m ?? 1);
    const top = m === null ? `${g}` : `${m}\\times${g}`;
    const [doubled, height, part, squared] = depthErrors(d);
    return numeric({
      prompt:
        m === null
          ? `What would the acceleration due to gravity be at a depth of ${d} km below the surface of the Earth, in m/s²?`
          : `What would a body of mass ${m} kg weigh at a depth of ${d} km below the surface of the Earth, in N?`,
      conventions: [g_NOTE, R_NOTE, EARTH_NOTE, sig3],
      hints: ['Only the sphere of radius R − d below that point pulls.', 'g(d) = g(1 − d/R).'],
      working: [
        { title: 'Formula', text: m === null ? '$g(d) = g\\left(1 - \\dfrac{d}{R}\\right)$' : '$W = mg(d) = mg\\left(1 - \\dfrac{d}{R}\\right)$' },
        { title: 'Substitute', text: `$${top}\\times\\left(1 - \\dfrac{${d}}{${RE_KM}}\\right) = ${top}\\times${nt(x, 4)}$` },
        { title: 'Answer', text: `$${m === null ? 'g(d)' : 'W'} = ${t3(c * x)}$ ${m === null ? 'm/s²' : 'N'}` },
      ],
      explanation: 'In a uniform Earth g falls in a straight line from the surface to zero at the centre.',
      exact: c * x,
      unit: m === null ? 'm/s²' : 'N',
      errors: [
        { value: c * doubled!, mistake: 'Used 1 − 2d/R', why: 'The 2 belongs to a small height above the surface; below it g falls as 1 − d/R.', key: true, misconceptionId: 'height-rule-for-depth' },
        { value: c * height!, mistake: 'Used the formula for a height', why: 'g/(1 + h/R)² is for a point above the surface, with the whole Earth below it; at a depth only the inner sphere pulls.', misconceptionId: 'height-formula-for-depth' },
        { value: c * part!, mistake: 'Gave the loss instead of the value', why: 'd/R is the fraction that is lost; the fraction left is 1 − d/R.', misconceptionId: 'depth-fraction-only' },
        { value: c * squared!, mistake: 'Squared 1 − d/R', why: 'The inner mass goes as (R − d)³ and is divided by (R − d)², so only the first power is left.', misconceptionId: 'depth-squared' },
      ],
    });
  },
  verify: (q) => {
    const all = readNumbers(q.prompt);
    const [m, d] = q.prompt.includes('mass') ? all : [1, all[0]!];
    const R = rOf(q);
    // The Earth as 40 thin shells of equal thickness; the point lies between two of them, and the outer ones cancel.
    const pull = (r: number) => {
      let sum = 0;
      for (let i = 0; i < 40; i++) sum += shellPull(((i + 1) / 40) ** 3 - (i / 40) ** 3, (R * (i + 0.5)) / 40, r);
      return sum;
    };
    return near((gOf(q) * m! * pull(R - d! * 1000)) / shellPull(1, R / 2, R), q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

const TWINS: number[] = [];
const twinErrors = (h: number) => [2 * h, h, RE_KM / (1 + h / RE_KM) ** 2];
const twinDepth = (h: number) => RE_KM * (1 - 1 / (1 + h / RE_KM) ** 2);
for (const h of [640, 1280, 1600, 1920, 2560, 4480, 4800, 5120, 5760, 8000, 8960, 9600, 11200, 14400, 16000]) if (handOk(twinDepth(h)) && farFrom(twinDepth(h), twinErrors(h))) TWINS.push(h);

export const depthHeight: Template<NumericQuestion> = {
  ...meta('depth-height', 'g-depth', 'complex', ENTRANCE),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const h = rng.pick(TWINS);
    const s = 1 + h / RE_KM;
    const d = twinDepth(h);
    const [doubled, same, centre] = twinErrors(h);
    return numeric({
      prompt: `At what depth below the surface of the Earth is the acceleration due to gravity the same as at a height of ${h} km above the surface? Give the depth in km.`,
      conventions: [R_NOTE, EARTH_NOTE, sig3],
      hints: ['Put g(1 − d/R) equal to g/(1 + h/R)².', 'The height is not small, so do not use the approximate rule for it.'],
      working: [
        { title: 'Formula', text: '$1 - \\dfrac{d}{R} = \\dfrac{1}{(1 + h/R)^2}$' },
        { title: 'Substitute', text: `$1 - \\dfrac{d}{R} = \\dfrac{1}{${nt(s, 4)}^2} = ${nt(1 / (s * s), 4)}$` },
        { title: 'Answer', text: `$d = ${RE_KM}\\times${nt(1 - 1 / (s * s), 4)} = ${t3(d)}$ km` },
      ],
      explanation: 'Only for heights very small compared with R does this become d = 2h.',
      exact: d,
      unit: 'km',
      errors: [
        { value: doubled!, mistake: 'Used d = 2h', why: 'That comes from g(1 − 2h/R), which holds only for heights very small compared with R.', key: true, misconceptionId: 'small-rule-far' },
        { value: same!, mistake: 'Took the depth equal to the height', why: 'g changes in different ways above and below the surface: as 1/(R + h)² and as R − d.', misconceptionId: 'same-distance-same-g' },
        { value: centre!, mistake: 'Gave the distance from the centre', why: 'R/(1 + h/R)² is R − d, the distance of the point from the centre; subtract it from R.', misconceptionId: 'centre-for-surface' },
      ],
    });
  },
  verify: (q) => {
    const [h] = readNumbers(q.prompt);
    const R = rOf(q);
    const inside = (R - (q.exact ?? NaN) * 1000) / R;
    const above = shellPull(1, R / 2, R + h! * 1000) / shellPull(1, R / 2, R);
    return near(inside, above, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

export const forceTemplates: Template[] = [forceSpheres, forceChange, netForce, shellCore, planetMass];
export const fieldTemplates: Template[] = [planetG, densityG, gHeight, smallHeight, heightForG, gDepth, depthHeight];
