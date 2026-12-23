import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, chosen, ENTRANCE, farFrom, g, g_NOTE, given, gOf, handOk, lead, mcq, meta, n, near, NO_ADVANCED, nt, numeric, readNumbers, sci, sciTex, sig3, SLOW, SQ_CM, t3, tidy } from './kit';

/**
 * Viscosity, Stokes' law and critical velocity (reprint 9.5; critical velocity and the Reynolds number have no section
 * there). Every ball in a Stokes item is so slow that its own Reynolds number is below 0.5; every Reynolds item says that
 * the inner diameter of the pipe is used and gives the critical value it needs. No table holds a case, or the ratio of a
 * case, that a lesson, a check, a card or a hand-written question works: a film 1.5 mm thick, 2 kg on 1000 cm² of an oil of
 * 0.7 Pa s, a glass ball of diameter 3 mm in an oil of 900 kg/m³ and 0.49 Pa s, terminal speeds as 4 : 1 or 9 : 1, a
 * Reynolds number of 1500, a critical speed of 4 cm/s in a pipe of 5 cm. Nor does one hold a case of the labs: a steel
 * ball in glycerine, a glass ball in castor oil, water with the critical value 1000 or at a Reynolds number of 1000, and
 * the speeds for 2000 that the lab shows for water in pipes of 1, 2, 2.5 and 4 cm.
 */

// ---------------------------------------------------------------- viscosity

const FILMS: { eta: number; A: number; l: number; v: number }[] = [];
for (const eta of [0.2, 0.25, 0.4, 0.5, 0.8, 1.2])
  for (const A of [150, 200, 250, 400, 500])
    for (const l of [0.5, 0.8, 1, 2, 2.5])
      for (const v of [0.1, 0.2, 0.3, 0.4, 0.5]) {
        const F = (eta * A * 1e-4 * v) / (l * 1e-3);
        if (F >= 0.8 && F <= 40 && tidy(F, 2) && handOk(F)) FILMS.push({ eta, A, l, v });
      }

export const plateDrag: Template<NumericQuestion> = {
  ...meta('plate-drag', 'viscosity', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { eta, A, l, v } = rng.pick(FILMS);
    const F = (eta * A * 1e-4 * v) / (l * 1e-3);
    return numeric({
      prompt: `A layer of oil ${l} mm thick covers a flat table. A glass plate with an area of ${A} cm² lies on the oil and is pulled along at a steady ${v} m/s. What horizontal force does this need, in N?`,
      conventions: [`Coefficient of viscosity of the oil = ${eta} Pa s.`, 'The flow in the oil is laminar, and the oil touching a surface moves with it.', SQ_CM, sig3],
      hints: ['F = ηAv/l.', 'Put the thickness in metres and the area in m².'],
      working: [
        { title: 'Velocity gradient', text: `$\\dfrac{v}{l} = \\dfrac{${v}}{${l}\\times10^{-3}} = ${nt(v / (l * 1e-3))}\\ \\text{s}^{-1}$` },
        { title: 'Force', text: `$F = \\eta A\\,\\dfrac{v}{l} = ${eta}\\times${A}\\times10^{-4}\\times${nt(v / (l * 1e-3))} = ${t3(F)}$ N` },
      ],
      explanation: 'At a steady speed the pull only balances the viscous force of the oil.',
      exact: F,
      unit: 'N',
      errors: [
        { value: F / 1000, mistake: 'Left the thickness in millimetres', why: 'Change it to metres: 1 mm = 10⁻³ m.', key: true, misconceptionId: 'units-not-matched' },
        { value: 100 * F, mistake: 'Changed cm² to m² with 10⁻²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'area-conversion' },
        { value: eta * A * 1e-4 * v * l * 1e-3, mistake: 'Multiplied by the thickness', why: 'A thicker layer shears less quickly, so the force is smaller: divide by l.', misconceptionId: 'thickness-direct' },
      ],
    });
  },
  verify: (q) => {
    const [l, A, v] = readNumbers(q.prompt);
    // The oil as 400 thin sheets, each a little faster than the one below: every sheet passes on the same force.
    const dv = v! / 400;
    const dl = (l! * 1e-3) / 400;
    return near(given(q, 'viscosity') * A! * 1e-4 * (dv / dl), q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const SLOPES: { m: number; A: number; l: number; v: number }[] = [];
for (const m of [1, 2, 3, 4, 5])
  for (const A of [500, 700, 800, 1000, 1400, 2000])
    for (const l of [0.4, 0.5, 0.8, 1, 2])
      for (const v of [0.05, 0.07, 0.1, 0.14, 0.2, 0.28, 0.35]) {
        const eta = (0.5 * m * g * l * 1e-3) / (A * 1e-4 * v);
        if (eta >= 0.1 && eta <= 1.6 && !near(eta, 0.7, 1e-9) && tidy(eta, 3) && handOk(eta)) SLOPES.push({ m, A, l, v });
      }

export const plateSlope: Template<NumericQuestion> = {
  ...meta('plate-slope', 'viscosity', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { m, A, l, v } = rng.pick(SLOPES);
    const eta = (0.5 * m * g * l * 1e-3) / (A * 1e-4 * v);
    return numeric({
      prompt: `A flat block of mass ${m} kg slides down a slope of 30° on a film of oil ${l} mm thick. The face of the block on the oil has an area of ${A} cm². The block moves at a steady ${v} m/s. What is the coefficient of viscosity of the oil, in Pa s?`,
      conventions: [g_NOTE, 'sin 30° = 0.5 and cos 30° = 0.866.', 'The flow in the oil is laminar. Ignore the resistance of the air.', SQ_CM, sig3],
      hints: ['The speed is steady, so the net force along the slope is zero.', 'mg sin θ = ηAv/l.'],
      working: [
        { title: 'Force along the slope', text: `$mg\\sin30^\\circ = ${m}\\times${g}\\times0.5 = ${nt(0.5 * m * g)}$ N` },
        { title: 'Balance', text: `$\\eta = \\dfrac{(mg\\sin30^\\circ)\\,l}{Av} = \\dfrac{${nt(0.5 * m * g)}\\times${l}\\times10^{-3}}{${A}\\times10^{-4}\\times${v}}$` },
        { title: 'Answer', text: `$\\eta = ${t3(eta)}$ Pa s` },
      ],
      explanation: 'The viscous force grows with the speed, until it balances the pull along the slope.',
      exact: eta,
      unit: 'Pa s',
      errors: [
        { value: 2 * eta, mistake: 'Used the whole weight', why: 'Only the part of the weight along the slope, mg sin 30°, drives the block.', key: true, misconceptionId: 'whole-weight-along' },
        { value: 2 * 0.866 * eta, mistake: 'Used mg cos 30°', why: 'mg cos θ is the part that presses the block on the film, at right angles to the motion.', misconceptionId: 'cos-for-sin' },
      ],
    });
  },
  verify: (q) => {
    const [m, , l, A, v] = readNumbers(q.prompt);
    // Let the block start from rest on this film: its speed must settle at the given value.
    const drag = ((q.exact ?? NaN) * A! * 1e-4) / (l! * 1e-3);
    let speed = 0;
    const dt = (0.01 * m!) / drag;
    const gravity = gOf(q);
    for (let k = 0; k < 3000; k++) speed += (gravity * 0.5 - (drag * speed) / m!) * dt;
    return near(speed, v!, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- stokes-law

const BALLS = [
  { name: 'steel', rho: 7800 },
  { name: 'glass', rho: 2500 },
  { name: 'aluminium', rho: 2700 },
  { name: 'brass', rho: 8400 },
] as const;
/** Thick liquids near room temperature, with typical viscosities that keep the working short. */
const THICK = [
  { name: 'gear oil', rho: 920, eta: 0.98 },
  { name: 'syrup', rho: 1320, eta: 1.4 },
  { name: 'heavy machine oil', rho: 900, eta: 0.49 },
] as const;
const terminal = (r: number, rho: number, sigma: number, eta: number) => (2 * (r * 1e-3) ** 2 * (rho - sigma) * g) / (9 * eta); // r in mm
const FALLS: { ball: (typeof BALLS)[number]; oil: (typeof THICK)[number]; r: number }[] = [];
const fallErrors = (r: number, rho: number, sigma: number, eta: number) => [4 * terminal(r, rho, sigma, eta), terminal(r, rho, 0, eta), terminal(r, rho, -sigma, eta)];
for (const ball of BALLS)
  for (const oil of THICK)
    for (const r of [0.6, 0.9, 1.2, 1.5, 1.8, 2.1]) {
      const v = terminal(r, ball.rho, oil.rho, oil.eta);
      const own = (oil.rho * v * 2 * r * 1e-3) / oil.eta; // Reynolds number of the ball
      if (own < 0.5 && !(ball.name === 'glass' && oil.rho === 900 && r === 1.5) && handOk(100 * v) && farFrom(v, fallErrors(r, ball.rho, oil.rho, oil.eta))) FALLS.push({ ball, oil, r });
    }

export const terminalSpeed: Template<NumericQuestion> = {
  ...meta('terminal-speed', 'stokes-law', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { ball, oil, r } = rng.pick(FALLS);
    const v = 100 * terminal(r, ball.rho, oil.rho, oil.eta); // cm/s
    const [diameter, noUpthrust, added] = fallErrors(r, ball.rho, oil.rho, oil.eta).map((x) => 100 * x);
    const d = ball.rho - oil.rho;
    return numeric({
      prompt: `${ball.name === 'aluminium' ? 'An' : 'A'} ${ball.name} ball of diameter ${nt(2 * r)} mm falls through a wide jar of ${oil.name}. What is its terminal velocity, in cm/s?`,
      conventions: [`Density of ${ball.name} = ${ball.rho} kg/m³.`, `Density of ${oil.name} = ${oil.rho} kg/m³.`, `Viscosity of ${oil.name} = ${oil.eta} Pa s.`, g_NOTE, SLOW, sig3],
      hints: ['At the terminal velocity: weight = upthrust + 6πηrv.', 'v = 2r²(ρ − σ)g/(9η), with r the radius.'],
      working: [
        { title: 'Radius and densities', text: `$r = ${nt(r)}\\times10^{-3}$ m, $\\ \\rho - \\sigma = ${ball.rho} - ${oil.rho} = ${d}\\ \\text{kg/m}^3$` },
        { title: 'Formula', text: `$v = \\dfrac{2r^2(\\rho - \\sigma)g}{9\\eta} = \\dfrac{2\\times(${nt(r)}\\times10^{-3})^2\\times${d}\\times${g}}{9\\times${oil.eta}}$` },
        { title: 'Answer', text: `$v = ${sciTex(v / 100)}$ m/s $= ${t3(v)}$ cm/s` },
      ],
      explanation: 'The ball reaches this speed after a very short fall and then keeps it.',
      exact: v,
      unit: 'cm/s',
      errors: [
        { value: diameter!, mistake: 'Used the diameter as the radius', why: 'v goes as r², so this makes the speed 4 times too large.', key: true, misconceptionId: 'diameter-as-radius' },
        { value: noUpthrust!, mistake: 'Left out the upthrust', why: 'The liquid also pushes the ball up with the weight of the liquid it displaces: use ρ − σ.', misconceptionId: 'upthrust-ignored' },
        { value: added!, mistake: 'Added the two densities', why: 'The upthrust acts against the weight, so subtract the density of the liquid.', misconceptionId: 'upthrust-sign' },
      ],
    });
  },
  verify: (q) => {
    const r = (readNumbers(q.prompt)[0]! / 2) * 1e-3;
    const [rho, sigma, eta] = [0, 1, 2].map((i) => readNumbers(q.conventions[i]!)[0]!);
    // Let the ball go from rest and follow it until the net force is gone.
    const V = (4 / 3) * Math.PI * r ** 3;
    const k = 6 * Math.PI * eta! * r;
    let v = 0;
    const dt = (0.01 * rho! * V) / k;
    const gravity = gOf(q);
    for (let i = 0; i < 3000; i++) v += ((V * (rho! - sigma!) * gravity - k * v) / (rho! * V)) * dt;
    return near(100 * v, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const SPEEDS: { a: number; b: number }[] = [];
/** No radius is doubled or halved: the labs’ prediction does that. */
for (const a of [0.4, 0.6, 1.5, 2.5, 4, 5])
  for (const b of [0.4, 0.5, 0.8, 1.5, 2, 2.5, 5, 8]) {
    const f = (a * a) / b;
    if (tidy(f, 4) && ![1, 4, 9, 0.25].some((x) => near(f, x, 1e-9)) && apart([f, a / b, a * a * b, a * a])) SPEEDS.push({ a, b });
  }
const timesV = (x: number) => `${n(x, 4)}v`;

export const terminalRatio: Template<McqQuestion> = {
  ...meta('terminal-ratio', 'stokes-law', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, b } = rng.pick(SPEEDS);
    const f = (a * a) / b;
    return mcq(
      rng,
      {
        prompt: `A small metal ball falls through an oil with the terminal velocity v. A second ball of the same metal has ${a} times the radius. It falls through another oil of the same density, but with ${b} times the viscosity. What is the terminal velocity of the second ball?`,
        conventions: ['Stokes’ law holds for both balls.'],
        hints: ['v = 2r²(ρ − σ)g/(9η). Which quantities are the same for both balls?'],
        working: [
          { title: 'Ratio', text: `$\\dfrac{v'}{v} = \\dfrac{(r'/r)^2}{\\eta'/\\eta} = \\dfrac{${a}^2}{${b}}$` },
          { title: 'Answer', text: `$v' = ${nt(f, 4)}v$` },
        ],
        explanation: 'The radius counts squared: the driving force grows as r³, but the drag only as r.',
        correct: timesV(f),
        errors: [
          { value: timesV(a / b), mistake: 'Took the terminal velocity as proportional to the radius', why: 'It is proportional to the square of the radius.', key: true, misconceptionId: 'radius-not-squared' },
          { value: timesV(a * a * b), mistake: 'Multiplied by the viscosity', why: 'A thicker liquid slows the ball down: η is in the denominator.', misconceptionId: 'viscosity-direct' },
          { value: timesV(a * a), mistake: 'Forgot the change of the liquid', why: 'The second oil has another viscosity, which also changes the speed.', misconceptionId: 'viscosity-ignored' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    // Balance of forces for two sample balls: driving force as r³, drag as ηrv.
    const speed = (r: number, eta: number) => {
      let [lo, hi] = [0, 1e4];
      for (let k = 0; k < 100; k++) {
        const mid = (lo + hi) / 2;
        if (eta * r * mid < r ** 3) lo = mid;
        else hi = mid;
      }
      return lo;
    };
    return near(speed(a!, b!) / speed(1, 1), lead(chosen(q)), 1e-3);
  },
};

const TIMED: { ball: (typeof BALLS)[number]; sigma: number; r: number; s: number; t: number }[] = [];
for (const ball of BALLS)
  for (const sigma of [900, 950])
    for (const r of [0.6, 0.9, 1.2, 1.5])
      for (const s of [10, 15, 20, 25, 30, 40])
        for (const t of [5, 8, 10, 12, 15, 16, 20, 25]) {
          const v = s / 100 / t;
          const eta = (2 * (r * 1e-3) ** 2 * (ball.rho - sigma) * g) / (9 * v);
          const own = (sigma * v * 2 * r * 1e-3) / eta;
          if (eta >= 0.3 && eta <= 1.6 && own < 0.5 && !(ball.name === 'glass' && sigma === 900 && r === 1.5 && near(eta, 0.49, 0.01)) && handOk(eta) && farFrom(eta, [4 * eta, (eta * ball.rho) / (ball.rho - sigma)])) TIMED.push({ ball, sigma, r, s, t });
        }

export const viscosityFromFall: Template<NumericQuestion> = {
  ...meta('viscosity-from-fall', 'stokes-law', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { ball, sigma, r, s, t } = rng.pick(TIMED);
    const v = s / 100 / t;
    const d = ball.rho - sigma;
    const eta = (2 * (r * 1e-3) ** 2 * d * g) / (9 * v);
    return numeric({
      prompt: `In a laboratory ${ball.name === 'aluminium' ? 'an' : 'a'} ${ball.name} ball of diameter ${nt(2 * r)} mm is dropped into a tall, wide jar of oil. After it has reached a steady speed, it falls from one mark to another, ${s} cm lower, in ${t} s. What is the viscosity of the oil, in Pa s?`,
      conventions: [`Density of ${ball.name} = ${ball.rho} kg/m³.`, `Density of the oil = ${sigma} kg/m³.`, g_NOTE, SLOW, sig3],
      hints: ['The steady speed is the terminal velocity: distance between the marks/time.', 'From v = 2r²(ρ − σ)g/(9η): η = 2r²(ρ − σ)g/(9v).'],
      working: [
        { title: 'Terminal velocity', text: `$v = \\dfrac{${nt(s / 100)}}{${t}}$ m/s` },
        { title: 'Formula', text: `$\\eta = \\dfrac{2r^2(\\rho - \\sigma)g}{9v} = \\dfrac{2\\times(${nt(r)}\\times10^{-3})^2\\times${d}\\times${g}\\times${t}}{9\\times${nt(s / 100)}}$` },
        { title: 'Answer', text: `$\\eta = ${t3(eta)}$ Pa s` },
      ],
      explanation: 'The marks are placed well below the surface, so that the ball is already falling steadily.',
      exact: eta,
      unit: 'Pa s',
      errors: [
        { value: 4 * eta, mistake: 'Used the diameter as the radius', why: 'η goes as r², so this makes the answer 4 times too large.', key: true, misconceptionId: 'diameter-as-radius' },
        { value: (eta * ball.rho) / d, mistake: 'Left out the upthrust', why: 'The oil pushes the ball up with the weight of the oil it displaces: use ρ − σ.', misconceptionId: 'upthrust-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [D, s, t] = readNumbers(q.prompt);
    const r = (D! / 2) * 1e-3;
    const [rho, sigma] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    // With this viscosity the drag at the measured speed must balance weight − upthrust.
    const drag = 6 * Math.PI * (q.exact ?? NaN) * r * (s! / 100 / t!);
    return near(drag, (4 / 3) * Math.PI * r ** 3 * (rho - sigma) * gOf(q), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- critical-velocity (no JEE Advanced)

/** CBSE, JEE Main and NEET name the critical velocity but not the Reynolds number, so an item that uses it defines it. */
const RE_NOTE = 'The Reynolds number of the flow in a pipe is Rₑ = ρvd/η, with v the average speed and d the inner diameter.';
const FLUIDS = [
  { name: 'water', rho: 1000, eta: 1e-3 },
  { name: 'milk', rho: 1030, eta: 2e-3 },
  { name: 'kerosene', rho: 800, eta: 1.6e-3 },
  { name: 'olive oil', rho: 900, eta: 0.08 },
] as const;
const STREAMS: { f: (typeof FLUIDS)[number]; v: number; d: number }[] = [];
for (const f of FLUIDS)
  for (const v of [0.04, 0.05, 0.1, 0.2, 0.4, 0.5, 0.8, 1, 2])
    for (const d of [0.5, 0.8, 1, 1.5, 2, 2.5, 4, 5]) {
      const R = (f.rho * v * d) / 100 / f.eta;
      if (R >= 100 && R <= 20000 && !near(R, 1500, 1e-9) && !(f.name === 'water' && (near(R, 1000, 1e-9) || (d === 2.5 && v === 0.2))) && tidy(R, 1) && handOk(R)) STREAMS.push({ f, v, d });
    }

export const reynoldsNumber: Template<NumericQuestion> = {
  ...meta('reynolds-number', 'critical-velocity', 'easy', NO_ADVANCED),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const f = rng.pick(FLUIDS);
    const { v, d } = rng.pick(STREAMS.filter((s) => s.f.name === f.name));
    const R = (f.rho * v * d) / 100 / f.eta;
    return numeric({
      prompt: `${f.name.replace(/^./, (c) => c.toUpperCase())} flows with an average speed of ${v} m/s through a pipe of inner diameter ${d} cm. What is the Reynolds number of the flow?`,
      conventions: [`Density of ${f.name} = ${f.rho} kg/m³.`, `Viscosity of ${f.name} = ${sci(f.eta)} Pa s.`, RE_NOTE, sig3],
      hints: ['Put every quantity in SI units first, the diameter too.'],
      working: [
        { title: 'Formula', text: `$R_e = \\dfrac{\\rho vd}{\\eta} = \\dfrac{${f.rho}\\times${v}\\times${nt(d / 100, 4)}}{${sciTex(f.eta)}}$` },
        { title: 'Answer', text: `$R_e = ${t3(R)}$, a number without a unit` },
      ],
      explanation: 'A small Reynolds number means that viscosity keeps the flow in order; a large one, that it cannot.',
      exact: R,
      unit: '1',
      errors: [
        { value: R / 2, mistake: 'Used the radius', why: 'The length in the Reynolds number of a pipe is its inner diameter.', key: true, misconceptionId: 'radius-for-diameter' },
        { value: 100 * R, mistake: 'Left the diameter in centimetres', why: 'Change it to metres; only then do all the units cancel.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [v, d] = readNumbers(q.prompt);
    // Inertial stress ρv² against viscous stress ηv/d.
    const [rho, eta] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    return near((rho * v! * v!) / ((eta * v!) / (d! / 100)), q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const LIMITS: { f: (typeof FLUIDS)[number]; d: number; R: number }[] = [];
for (const f of FLUIDS)
  for (const d of [0.5, 0.8, 1, 1.25, 1.6, 2, 2.5, 4, 5, 8, 10])
    for (const R of f.name === 'water' ? [2000] : [1000, 2000]) {
      const v = (100 * R * f.eta) / (f.rho * (d / 100)); // cm/s
      if (f.name !== 'milk' && v >= 1 && v <= 500 && !(f.name === 'water' && [1, 2, 2.5, 4, 5].includes(d)) && handOk(v)) LIMITS.push({ f, d, R });
    }

export const criticalSpeed: Template<NumericQuestion> = {
  ...meta('critical-speed', 'critical-velocity', 'medium', NO_ADVANCED),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { f, d, R } = rng.pick(LIMITS);
    const v = (100 * R * f.eta) / (f.rho * (d / 100));
    return numeric({
      prompt: `${f.name.replace(/^./, (c) => c.toUpperCase())} is pumped through a straight pipe of inner diameter ${d} cm. Above what average speed is the flow no longer streamline, in cm/s?`,
      conventions: [`The flow in this pipe stays streamline up to a Reynolds number of ${R}.`, `Density of ${f.name} = ${f.rho} kg/m³.`, `Viscosity of ${f.name} = ${sci(f.eta)} Pa s.`, RE_NOTE, sig3],
      hints: ['Put the critical value into Rₑ = ρvd/η.', 'v_c = Rₑη/(ρd), in m/s when all the values are in SI units.'],
      working: [
        { title: 'Formula', text: `$v_c = \\dfrac{R_e\\,\\eta}{\\rho d} = \\dfrac{${R}\\times${sciTex(f.eta)}}{${f.rho}\\times${nt(d / 100, 4)}}$` },
        { title: 'Answer', text: `$v_c = ${nt(v / 100, 6)}$ m/s $= ${t3(v)}$ cm/s` },
      ],
      explanation: 'The wider the pipe, the lower this speed; the thicker the liquid, the higher it is.',
      exact: v,
      unit: 'cm/s',
      errors: [
        { value: 2 * v, mistake: 'Used the radius of the pipe', why: 'The given Reynolds number belongs to the inner diameter.', key: true, misconceptionId: 'radius-for-diameter' },
        { value: v / 100, mistake: 'Gave the speed in m/s', why: 'The formula gives m/s; multiply by 100 for cm/s.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const d = readNumbers(q.prompt)[0]! / 100;
    const [R, rho, eta] = [0, 1, 2].map((i) => readNumbers(q.conventions[i]!)[0]!);
    return near((rho! * ((q.exact ?? NaN) / 100) * d) / eta!, R!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const viscosityTemplates = [plateDrag, plateSlope];
export const stokesTemplates = [terminalSpeed, terminalRatio, viscosityFromFall];
export const criticalTemplates = [reynoldsNumber, criticalSpeed];
