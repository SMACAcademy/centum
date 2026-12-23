import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, bigGOf, CALCULATOR_NOTE, chosen, circleSpeed, farFrom, g, g_NOTE, GN, GN_NOTE, gOf, handOk, JEE_ADV, lead, mcq, meta, n, near, nt, numeric, orbitPeriod, PI_HAND, PI_NOTE, R_NOTE, RE_KM, readNumbers, rOf, sci, sciTex, sig3, swing, t3, tidy } from './kit';

/**
 * Kepler's laws and satellites (concepts `kepler` and `satellites`; reprint 7.2 and 7.9). Heights are from the surface
 * and radii from the centre, and every prompt says which. CBSE items work by hand: the ratios of orbits are perfect
 * squares and the orbital speeds are whole. No table holds a case that a lesson, a check, a card or a hand-written
 * question works: orbits 4 and 25 times as large, a farthest distance 3 or 10 times the nearest, heights of 1792 km and of one
 * radius, an orbit of 10⁸ m with a period of 10⁵ s. Nor a lab's opening case: a height of 1600 km, distances 1 : 4.
 */

// ---------------------------------------------------------------- kepler

const PERIODS: { k: number; T: number; moon: boolean }[] = [];
for (const k of [1.44, 1.96, 2.25, 2.56, 3.24, 6.25, 12.25, 16])
  for (const [moon, Ts] of [
    [false, [16, 20, 40, 50, 80, 120]],
    [true, [5, 8, 10, 12, 20, 30]],
  ] as const)
    for (const T of Ts) {
      const answer = T * k ** 1.5;
      if (answer < 9900 && handOk(answer) && farFrom(answer, [k * T, k * k * T, k ** 3 * T])) PERIODS.push({ k, T, moon });
    }

export const keplerPeriod: Template<NumericQuestion> = {
  ...meta('kepler-period', 'kepler', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { k, T, moon } = rng.pick(PERIODS);
    const root = Math.sqrt(k);
    const unit = moon ? 'hours' : 'days';
    const [bodies, body, centre] = moon ? ['moons', 'moon', 'planet'] : ['planets', 'planet', 'star'];
    return numeric({
      prompt: `Two ${bodies} go round the same ${centre} in circular orbits. The inner ${body} goes round once in ${T} ${unit}. The radius of the outer ${body}’s orbit is ${k} times that of the inner one. How long does the outer ${body} take to go round once, in ${unit}?`,
      conventions: [`Ignore the pulls of the ${bodies} on each other.`, sig3],
      hints: ['Kepler’s third law: T² is proportional to r³.', `So T changes by the factor $k^{3/2}$: take the square root of ${k} first, then cube it.`],
      working: [
        { title: 'Formula', text: '$\\left(\\dfrac{T_2}{T_1}\\right)^2 = \\left(\\dfrac{r_2}{r_1}\\right)^3$' },
        { title: 'Substitute', text: `$\\dfrac{T_2}{T_1} = (${k})^{3/2} = (${nt(root)})^3 = ${nt(root ** 3, 4)}$` },
        { title: 'Answer', text: `$T_2 = ${T}\\times${nt(root ** 3, 4)} = ${t3(T * root ** 3)}$ ${unit}` },
      ],
      explanation: 'The outer body has a longer path and also moves more slowly, so its period grows faster than the size of its orbit.',
      exact: T * root ** 3,
      unit: moon ? 'h' : 'days',
      errors: [
        { value: k * T, mistake: 'Took the period as proportional to the radius', why: 'T² ∝ r³, so T ∝ r^(3/2): the outer body also moves more slowly.', key: true, misconceptionId: 'period-proportional' },
        { value: k * k * T, mistake: 'Took the period as proportional to the square of the radius', why: 'It is T² that is proportional to r³; the power of r in T is 3/2, not 2.', misconceptionId: 'period-squared' },
        { value: k ** 3 * T, mistake: 'Left out the square root', why: 'r³ is proportional to T², not to T: take the square root at the end.', misconceptionId: 'cube-without-root' },
      ],
    });
  },
  verify: (q) => {
    const [T, k] = readNumbers(q.prompt);
    // Two circular orbits under the same pull, stepped through time; the pull is set so that the inner one takes T.
    const GM = (4 * Math.PI ** 2) / (T! * T!);
    return near(orbitPeriod(GM, k!, circleSpeed(GM, k!)), q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

/** Nearest and farthest distances (million km) and the speed at the nearest (km/s), close to real values for the Sun. */
const ELLIPSES = (
  [
    [60, 90, 51],
    [60, 150, 56],
    [60, 300, 61],
    [80, 100, 43],
    [80, 160, 47],
    [100, 150, 39],
    [100, 250, 44],
    [100, 500, 47],
    [120, 150, 35],
    [120, 240, 38],
    [120, 300, 40],
    [200, 250, 27],
    [200, 300, 28.5],
  ] as const
).map(([rp, ra, vp]) => ({ rp, ra, vp, va: (vp * rp) / ra }));

export const ellipseSpeed: Template<NumericQuestion> = {
  ...meta('ellipse-speed', 'kepler', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { rp, ra, vp, va } = rng.pick(ELLIPSES);
    const far = !tidy(va, 1) || rng.bool();
    const [r1, v1, r2] = far ? [rp, vp, ra] : [ra, Number(va.toFixed(1)), rp];
    const v2 = (v1 * r1) / r2;
    const at = (r: number) => (r === rp ? 'nearest to' : 'farthest from');
    return numeric({
      prompt: `An asteroid goes round the Sun in an ellipse. At its point ${at(r1)} the Sun it is ${r1} million km from the Sun and moves at ${v1} km/s. At its point ${at(r2)} the Sun it is ${r2} million km from the Sun. How fast does it move there, in km/s?`,
      conventions: ['The distances are measured from the centre of the Sun.', sig3],
      hints: ['The Sun’s pull has no torque about the Sun, so the angular momentum of the asteroid is constant.', 'At the nearest and farthest points the velocity is at right angles to the line from the Sun, so L = mvr.'],
      working: [
        { title: 'Conserve angular momentum', text: '$mv_1r_1 = mv_2r_2$' },
        { title: 'Substitute', text: `$v_2 = \\dfrac{v_1r_1}{r_2} = \\dfrac{${v1}\\times${r1}}{${r2}}$` },
        { title: 'Answer', text: `$v_2 = ${t3(v2)}$ km/s` },
      ],
      explanation: 'This is the law of areas at the two ends of the long axis: the farther the asteroid, the more slowly it moves.',
      exact: v2,
      unit: 'km/s',
      errors: [
        { value: v1, mistake: 'Kept the speed the same', why: 'Only in a circular orbit is the speed steady; in an ellipse equal areas in equal times need a larger speed nearer the Sun.', key: true, misconceptionId: 'constant-orbit-speed' },
        { value: (v1 * r2) / r1, mistake: 'Turned the ratio of the distances upside down', why: 'vr is constant, so the larger distance goes with the smaller speed.', misconceptionId: 'speed-ratio-inverted' },
        { value: v1 * (r1 / r2) ** 2, mistake: 'Squared the ratio of the distances', why: 'The pull falls as 1/r², but the angular momentum mvr is constant, so v falls as 1/r.', misconceptionId: 'speed-inverse-square' },
        { value: v1 * Math.sqrt(r1 / r2), mistake: 'Used v ∝ 1/√r', why: 'That rule compares different circular orbits; these are two points of one ellipse.', misconceptionId: 'circular-speed-used' },
      ],
    });
  },
  verify: (q) => {
    const [r1, v1, r2] = readNumbers(q.prompt);
    // The orbit stepped through time from one end of its long axis to the other. The pull that makes it end at r₂ comes
    // from the speed at r₁ and the two distances.
    const GM = (v1! * v1! * r1! * (r1! + r2!)) / (2 * r2!);
    return near(swing(GM, r1!, v1!), q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- satellites

/** Circular orbits with a whole speed (m/s): the Earth (radius 6400 km) and other planets, given by g and R. */
interface Orbit {
  earth: boolean;
  gp: number;
  R: number;
  h: number;
}
const speedOf = ({ gp, R, h }: Orbit) => R * 1000 * Math.sqrt(gp / ((R + h) * 1000));
const ORBITS: Orbit[] = [
  ...[3400, 13600, 18688, 32800, 44800].map((h) => ({ earth: true, gp: g, R: RE_KM, h })),
  ...(
    [
      [4, 3000, 1000],
      [4, 3000, 2760],
      [4, 3000, 6000],
      [5, 4000, 1000],
      [5, 4000, 8800],
      [5, 4000, 16000],
      [10, 6000, 4000],
      [10, 6000, 8400],
      [10, 6000, 16500],
      [9, 5000, 1250],
      [9, 5000, 4000],
      [9, 5000, 11000],
      [9, 5000, 20000],
      [2, 2000, 1125],
      [2, 2000, 6000],
      [2.5, 4000, 2400],
      [2.5, 4000, 6000],
      [4, 3000, 13000],
      [8, 5000, 3000],
      [8, 5000, 7500],
      [8, 5000, 27000],
      [10, 6000, 34000],
    ] as const
  ).map(([gp, R, h]) => ({ earth: false, gp, R, h })),
];
const orbitPrompt = (o: Orbit) =>
  o.earth
    ? `A satellite goes round the Earth in a circular orbit at a height of ${o.h} km above the surface.`
    : `A space probe goes round a planet in a circular orbit at a height of ${o.h} km above its surface. The planet has a radius of ${o.R} km, and the acceleration due to gravity at its surface is ${o.gp} m/s².`;
const orbitNotes = (o: Orbit) => (o.earth ? [g_NOTE, R_NOTE, 'Treat the Earth as a uniform sphere.'] : ['Treat the planet as a uniform sphere.']);
/** g, R (m) and h (m) of the orbit as the question prints them. */
const readOrbit = (q: { prompt: string; conventions: string[] }) => {
  const [h, R, gp] = readNumbers(q.prompt);
  return q.prompt.includes('the Earth') ? { gp: gOf(q), R: rOf(q), h: h! * 1000 } : { gp: gp!, R: R! * 1000, h: h! * 1000 };
};

const speedErrors = (o: Orbit) => {
  const [R, h] = [o.R * 1000, o.h * 1000];
  return [Math.sqrt((o.gp * R * R) / h), Math.sqrt(o.gp * R), Math.sqrt(o.gp * (R + h)), Math.SQRT2 * speedOf(o)];
};
const SPEED_ORBITS = ORBITS.filter((o) => tidy(speedOf(o), 0) && handOk(speedOf(o)) && farFrom(speedOf(o), speedErrors(o)));

export const orbitSpeed: Template<NumericQuestion> = {
  ...meta('orbit-speed', 'satellites', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const o = rng.pick(rng.bool(0.4) ? SPEED_ORBITS.filter((x) => x.earth) : SPEED_ORBITS.filter((x) => !x.earth));
    const r = (o.R + o.h) * 1000;
    const v = speedOf(o);
    const [asHeight, surface, product, escape] = speedErrors(o);
    return numeric({
      prompt: `${orbitPrompt(o)} What is its speed in this orbit, in m/s?`,
      conventions: [...orbitNotes(o), sig3],
      hints: ['The pull is the centripetal force: GMm/r² = mv²/r, with r measured from the centre.', 'You do not need G or the mass: GM = gR², with g and R at the surface.'],
      working: [
        { title: 'Radius of the orbit', text: `$r = R + h = ${o.R} + ${o.h} = ${o.R + o.h}$ km $= ${sciTex(r)}$ m` },
        { title: 'Formula', text: '$\\dfrac{GMm}{r^2} = \\dfrac{mv^2}{r}$ and $GM = gR^2$, so $v = \\sqrt{\\dfrac{gR^2}{r}}$' },
        { title: 'Substitute', text: `$v = \\sqrt{\\dfrac{${o.gp}\\times(${sciTex(o.R * 1000)})^2}{${sciTex(r)}}} = \\sqrt{${sciTex(v * v)}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}$ m/s` },
      ],
      explanation: 'The higher the orbit, the slower the satellite. Its mass does not matter.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: asHeight!, mistake: 'Used the height as the radius of the orbit', why: 'The orbit is a circle about the centre of the planet, so r = R + h.', key: true, misconceptionId: 'height-for-distance' },
        { value: surface!, mistake: 'Used √(gR), the speed close to the surface', why: 'That holds only for a height that is very small compared with R; here R + h is clearly larger than R.', misconceptionId: 'surface-orbit-speed' },
        { value: product!, mistake: 'Used √(gr) with the surface value of g', why: 'v² = g′r needs the value of g at the orbit, gR²/r², which is smaller.', misconceptionId: 'g-r-product' },
        { value: escape!, mistake: 'Used the escape speed at that height', why: '√(2GM/r) lets the satellite leave for good; a circular orbit needs √(GM/r).', misconceptionId: 'escape-for-orbit' },
      ],
    });
  },
  verify: (q) => {
    const { gp, R, h } = readOrbit(q);
    return near(circleSpeed(gp * R * R, R + h), q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

/** The height as the radius; and 2πR/v, which always equals 2π√(r/g) with the surface g, so one entry names both slips. */
const periodErrors = (o: Orbit) => [(2 * Math.PI * o.h * 1000) / speedErrors(o)[0]!, (2 * Math.PI * o.R * 1000) / speedOf(o)].map((s) => s / 3600);
const periodOf = (o: Orbit, pi = Math.PI) => (2 * pi * (o.R + o.h) * 1000) / speedOf(o) / 3600;
const PERIOD_ORBITS = ORBITS.filter((o) => tidy(speedOf(o), 0) && handOk(periodOf(o), periodOf(o, PI_HAND)) && farFrom(periodOf(o), periodErrors(o)));

export const orbitPeriodTemplate: Template<NumericQuestion> = {
  ...meta('orbit-period', 'satellites', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const o = rng.pick(rng.bool(0.4) ? PERIOD_ORBITS.filter((x) => x.earth) : PERIOD_ORBITS.filter((x) => !x.earth));
    const r = (o.R + o.h) * 1000;
    const v = speedOf(o);
    const T = periodOf(o);
    const [asHeight, short] = periodErrors(o);
    return numeric({
      prompt: `${orbitPrompt(o)} How long does it take to go round once, in hours?`,
      conventions: [...orbitNotes(o), PI_NOTE, sig3],
      hand: periodOf(o, PI_HAND),
      hints: ['First find the speed from GMm/r² = mv²/r, with GM = gR² and r measured from the centre.', 'Then the period is the length of the orbit divided by the speed: T = 2πr/v.'],
      working: [
        { title: 'Radius of the orbit', text: `$r = R + h = ${o.R} + ${o.h} = ${o.R + o.h}$ km $= ${sciTex(r)}$ m` },
        { title: 'Speed', text: `$v = \\sqrt{\\dfrac{gR^2}{r}} = \\sqrt{\\dfrac{${o.gp}\\times(${sciTex(o.R * 1000)})^2}{${sciTex(r)}}} = ${nt(v, 0)}$ m/s` },
        { title: 'Period', text: `$T = \\dfrac{2\\pi r}{v} = \\dfrac{2\\times${PI_HAND}\\times${sciTex(r)}}{${nt(v, 0)}} = ${sciTex(Number((T * 3600).toPrecision(4)))}$ s` },
        { title: 'Answer', text: `$T = \\dfrac{${sciTex(Number((T * 3600).toPrecision(4)))}}{3600} = ${t3(T)}$ hours` },
      ],
      explanation: 'T² = 4π²r³/(GM), Kepler’s third law, gives the same value in one step.',
      exact: T,
      unit: 'h',
      errors: [
        { value: asHeight!, mistake: 'Used the height as the radius of the orbit', why: 'Both the speed and the length of the orbit need r = R + h, measured from the centre.', key: true, misconceptionId: 'height-for-distance' },
        { value: short!, mistake: 'Used the surface value of g in T = 2π√(r/g), or 2πR as the length of the orbit', why: 'Both slips give this value. At the orbit g is only gR²/r², and the length of the orbit is 2π(R + h).', misconceptionId: 'orbit-from-surface' },
      ],
    });
  },
  verify: (q) => {
    const { gp, R, h } = readOrbit(q);
    const GM = gp * R * R;
    return near(orbitPeriod(GM, R + h, circleSpeed(GM, R + h)) / 3600, q.exact ?? NaN, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

const RATIOS: { k: number; v: number }[] = [];
for (const k of [2.25, 4, 6.25, 9, 16])
  for (const v of [3, 3.6, 4.5, 5.4, 6, 6.6, 7.2, 7.5]) if (tidy(v / Math.sqrt(k), 2) && apart([v / Math.sqrt(k), v / k, v * Math.sqrt(k), v / (k * k)])) RATIOS.push({ k, v });
const kms = (x: number) => `${n(Number(x.toPrecision(3)), 5)} km/s`;

export const orbitRatio: Template<McqQuestion> = {
  ...meta('orbit-ratio', 'satellites', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { k, v } = rng.pick(RATIOS);
    const s = Math.sqrt(k);
    return mcq(
      rng,
      {
        prompt: `Two satellites, P and Q, go round the Earth in circular orbits. P moves at ${v} km/s. The radius of Q’s orbit is ${k} times that of P’s. How fast does Q move?`,
        conventions: ['The radii are measured from the centre of the Earth.'],
        hints: ['Put the pull equal to the centripetal force. Which power of r is left in v?'],
        working: [
          { title: 'Formula', text: '$\\dfrac{GMm}{r^2} = \\dfrac{mv^2}{r}$, so $v = \\sqrt{\\dfrac{GM}{r}}$ and $v\\propto\\dfrac{1}{\\sqrt{r}}$' },
          { title: 'Answer', text: `$v_Q = \\dfrac{${v}}{\\sqrt{${k}}} = \\dfrac{${v}}{${nt(s)}} = ${nt(v / s)}$ km/s` },
        ],
        explanation: 'A larger orbit has a smaller speed, but only as the square root of the radius.',
        correct: kms(v / s),
        errors: [
          { value: kms(v / k), mistake: 'Took the speed as proportional to 1/r', why: 'It is v² that is proportional to 1/r, so v falls only as 1/√r.', key: true, misconceptionId: 'speed-not-rooted' },
          { value: kms(v * s), mistake: 'Made the higher satellite faster', why: 'Farther out the pull is weaker, and a smaller speed keeps the satellite on its circle.', misconceptionId: 'higher-is-faster' },
          { value: kms(v / (k * k)), mistake: 'Used the inverse square, as for g', why: 'g falls as 1/r², but v² = g′r, so v falls as 1/√r.', misconceptionId: 'speed-inverse-square' },
        ],
      },
      { correct: v / s, of: lead },
    );
  },
  verify: (q) => {
    const [v, k] = readNumbers(q.prompt);
    // The pull that keeps P at speed v on a circle of radius 1, then the speed for a circle of radius k.
    return near(circleSpeed(v! * v!, k!), lead(chosen(q)), 1e-3);
  },
};

const PI2 = 9.87;
const MOON_ORBITS: { r: number; T: number }[] = [];
const planetMass = (r: number, T: number, pi2 = Math.PI ** 2) => (4 * pi2 * r ** 3) / (GN * T * T);
const massErrors = (r: number, T: number) => [(4 * Math.PI ** 2 * r * r) / (GN * T * T), (4 * Math.PI ** 2 * r ** 3) / (GN * T), r ** 3 / (GN * T * T), (4 * Math.PI * r ** 3) / (GN * T * T)];
for (const r of [2e8, 3e8, 4e8, 5e8, 6e8])
  for (const T of [2e5, 3e5, 4e5, 5e5, 6e5]) {
    const M = planetMass(r, T);
    if (M > 5e24 && M < 2e27 && handOk(M, planetMass(r, T, PI2)) && Math.abs(r ** 3 / (T * T) - 1e14) > 1e12) MOON_ORBITS.push({ r, T });
  }

export const massFromOrbit: Template<NumericQuestion> = {
  ...meta('mass-from-orbit', 'satellites', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { r, T } = rng.pick(MOON_ORBITS);
    const M = planetMass(r, T);
    const [square, once, bare, onePi] = massErrors(r, T);
    return numeric({
      prompt: `A moon goes round a planet in a circular orbit of radius ${sci(r)} m, measured from the centre of the planet. It goes round once in ${sci(T)} s. What is the mass of the planet, in kg?`,
      conventions: [GN_NOTE, `Take π² = ${PI2}.`, 'The moon’s mass is very small compared with the planet’s.', sig3],
      hand: planetMass(r, T, PI2),
      hints: ['The planet’s pull is the centripetal force on the moon, and v = 2πr/T.', 'Together they give T² = 4π²r³/(GM). Solve it for M.'],
      working: [
        { title: 'Formula', text: '$\\dfrac{GMm}{r^2} = \\dfrac{mv^2}{r}$ with $v = \\dfrac{2\\pi r}{T}$ gives $M = \\dfrac{4\\pi^2r^3}{GT^2}$' },
        { title: 'Substitute', text: `$M = \\dfrac{4\\times${PI2}\\times(${sciTex(r)})^3}{${sciTex(GN)}\\times(${sciTex(T)})^2}$` },
        { title: 'Answer', text: `$M = ${t3(M)}$ kg` },
      ],
      explanation: 'The moon’s own mass cancels, so its orbit weighs the planet, not the moon.',
      exact: M,
      unit: 'kg',
      errors: [
        { value: square!, mistake: 'Used r² instead of r³', why: 'v² = 4π²r²/T² is multiplied by one more r in M = v²r/G.', misconceptionId: 'cube-not-used' },
        { value: once!, mistake: 'Did not square the period', why: 'v = 2πr/T is squared in the centripetal force, so T is squared as well.', key: true, misconceptionId: 'period-not-squared' },
        { value: bare!, mistake: 'Left out 4π²', why: 'The speed is 2πr/T, not r/T; squaring it brings in 4π².', misconceptionId: 'pi-not-squared' },
        { value: onePi!, mistake: 'Used 4π instead of 4π²', why: '(2π)² = 4π²: square the π as well as the 2.', misconceptionId: 'pi-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [r, T] = readNumbers(q.prompt);
    const GM = bigGOf(q) * (q.exact ?? NaN);
    return near(orbitPeriod(GM, r!, circleSpeed(GM, r!)), T!, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

const SPINS: { gp: number; R: number; P: number }[] = [];
const syncRadius = (gp: number, R: number, P: number) => Math.cbrt((gp * (R * 1000) ** 2 * (P * 3600) ** 2) / (4 * Math.PI ** 2)) / 1000;
const syncErrors = (gp: number, R: number, P: number) => [syncRadius(gp, R, P), (gp * (P * 3600) ** 2) / (4 * Math.PI ** 2) / 1000 - R];
for (const [gp, R] of [[3.7, 3400], [5, 4000], [6, 5000], [8, 5500], [10, 7000], [12, 9000]] as const)
  for (const P of [10, 14, 16, 18, 20, 30, 36]) {
    const h = syncRadius(gp, R, P) - R;
    if (h > 0.5 * R && handOk(h) && farFrom(h, syncErrors(gp, R, P))) SPINS.push({ gp, R, P });
  }

export const synchronous: Template<NumericQuestion> = {
  ...meta('synchronous', 'satellites', 'complex', JEE_ADV),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { gp, R, P } = rng.pick(SPINS);
    const r = syncRadius(gp, R, P);
    const h = r - R;
    const [centre, constantG] = syncErrors(gp, R, P);
    return numeric({
      prompt: `A planet of radius ${R} km turns once on its axis in ${P} hours. The acceleration due to gravity at its surface is ${gp} m/s². At what height above its equator, in km, must a satellite go round in a circular orbit so that it always stays above the same point of the planet?`,
      conventions: ['Treat the planet as a uniform sphere, and take g at the surface as GM/R².', CALCULATOR_NOTE, sig3],
      hints: ['The satellite’s period must equal the planet’s period of rotation, and it must go round the same way.', 'T² = 4π²r³/(GM) with GM = gR² gives r from the centre. Then find the height.'],
      working: [
        { title: 'Condition', text: `$T = ${P}\\times3600 = ${P * 3600}$ s, the same as the planet’s rotation` },
        { title: 'Formula', text: '$T^2 = \\dfrac{4\\pi^2r^3}{gR^2}$, so $r = \\left(\\dfrac{gR^2T^2}{4\\pi^2}\\right)^{1/3}$' },
        { title: 'Substitute', text: `$r = \\left(\\dfrac{${gp}\\times(${sciTex(R * 1000)})^2\\times${P * 3600}^2}{4\\pi^2}\\right)^{1/3} = ${t3(r * 1000)}$ m` },
        { title: 'Answer', text: `$h = r - R = ${t3(h)}$ km` },
      ],
      explanation: 'For the Earth the same steps give about 36 000 km, the height of the geostationary orbit.',
      exact: h,
      unit: 'km',
      errors: [
        { value: centre!, mistake: 'Gave the radius of the orbit', why: 'r is measured from the centre of the planet; the height above the surface is r − R.', key: true, misconceptionId: 'centre-for-surface' },
        { value: constantG!, mistake: 'Kept g at its surface value in the orbit', why: 'mg = mv²/r needs the g of the orbit, gR²/r², which is much smaller than at the surface.', misconceptionId: 'g-constant-orbit' },
      ],
    });
  },
  verify: (q) => {
    const [R, P, gp] = readNumbers(q.prompt);
    const GM = gp! * (R! * 1000) ** 2;
    const r = (R! + (q.exact ?? NaN)) * 1000;
    return near(orbitPeriod(GM, r, circleSpeed(GM, r)), P! * 3600, 1e-5) && agrees(q, q.exact ?? NaN);
  },
};

export const keplerTemplates: Template[] = [keplerPeriod, ellipseSpeed];
export const satelliteTemplates: Template[] = [orbitSpeed, orbitRatio, orbitPeriodTemplate, massFromOrbit, synchronous];
