import type { CommonError, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, Art, chosen, farFrom, G, G_NOTE, gOf, lead, mcq, meta, n, near, nt, numeric, readNumbers, sig3, solve2, square, t3, tidy } from './kit';

/**
 * Dynamics of uniform circular motion (concepts `circular-dynamics`, `banked-road`; reprint 4.10). Every prompt with
 * g states 9.8 m/s² (house rules §2). Roads and banks are chosen so that every square root is a whole number (XI-3
 * Ruling 3): μ r g and R g tan θ are perfect squares, and the bank is given by tan θ, so no table is needed. `verify`
 * solves the two force equations on the car (along the radius and vertically) by Cramer's rule at the answer's speed
 * and checks that the friction they need is zero (the optimum speed) or exactly μs N (the greatest speed), or finds the
 * greatest level-road speed by bisection.
 */

// ---------------------------------------------------------------- circular-dynamics

const RIDES = [
  { what: 'cart of a fairground ride, with its riders,', masses: [150, 200, 250, 300], speeds: [4, 5, 6, 8], radii: [8, 10, 12, 16, 20] },
  { what: 'cyclist with the bicycle', masses: [60, 70, 75, 80], speeds: [3, 4, 5, 6, 8], radii: [10, 12, 16, 20, 25] },
  { what: 'toy train', masses: [0.5, 0.8, 1.2], speeds: [0.5, 0.8, 1, 1.2], radii: [0.4, 0.5, 0.8, 1] },
] as const;
/** Every ride, mass, speed and radius whose force has at most two decimals and whose named mistakes stay apart. */
const CIRCLES = RIDES.flatMap((ride) =>
  ride.masses.flatMap((m) =>
    ride.speeds.flatMap((v) =>
      ride.radii.flatMap((r) => {
        const F = (m * v * v) / r;
        return tidy(F, 2) && farFrom(F, [(m * v) / r, m * v * v * r, (v * v) / r]) ? [{ what: ride.what, m, v, r }] : [];
      }),
    ),
  ),
);

export const centripetalForce: Template<NumericQuestion> = {
  ...meta('centripetal-force', 'circular-dynamics', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { what, m, v, r } = rng.pick(CIRCLES);
    const ride = { what };
    const F = (m * v * v) / r;
    return numeric({
      prompt: `${Art(m)} ${m} kg ${ride.what} moves round a horizontal circle of radius ${r} m at a steady ${v} m/s. What net force on it points towards the centre, in N?`,
      hints: ['The centripetal acceleration is v²/r.', 'F = mv²/r.'],
      working: [
        { title: 'Formula', text: '$F = \\dfrac{mv^2}{r}$' },
        { title: 'Substitute', text: `$F = \\dfrac{${m}\\times${v}^2}{${r}}$` },
        { title: 'Answer', text: `$F = ${t3(F)}\\ \\text{N}$` },
      ],
      explanation: 'A steady speed in a circle still needs a net force, because the direction of the velocity keeps changing.',
      exact: F,
      unit: 'N',
      errors: [
        { value: (m * v) / r, mistake: 'Left out the square of the speed', why: 'The centripetal acceleration is v²/r, so F = mv²/r.', key: true, misconceptionId: 'square-dropped' },
        { value: m * v * v * r, mistake: 'Multiplied by the radius', why: 'For the same speed, a tighter circle (smaller r) needs a larger force: divide by r.', misconceptionId: 'radius-multiplied' },
        { value: (v * v) / r, mistake: 'Gave the acceleration', why: 'v²/r is the acceleration in m/s²; multiply by the mass for the force.', misconceptionId: 'mass-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [m, r, v] = readNumbers(q.prompt);
    // Through the angular speed: ω = v/r and F = m ω² r.
    const w = v! / r!;
    return agrees(q, m! * w * w * r!);
  },
};

const RATIOS: { F1: number; v1: number; v2: number; r1: number; r2: number }[] = [];
for (const F1 of [1200, 1500, 1800, 2000, 2400, 3000])
  for (const [v1, v2] of [[10, 20], [20, 10], [10, 15], [15, 30], [12, 24], [20, 30], [30, 15]] as const)
    for (const [r1, r2] of [[40, 80], [80, 40], [50, 100], [100, 50], [60, 20], [30, 90], [100, 25]] as const) {
      const k = v2 / v1;
      const s = r2 / r1;
      const F2 = (F1 * k * k) / s;
      const wrong = [(F1 * k) / s, F1 * k * k * s, F1 * k * k];
      const all = [F2, ...wrong];
      // Believable curves: no more than 8 m/s² towards the centre, which dry tyres can give.
      if ((v1 * v1) / r1 > 8 || (v2 * v2) / r2 > 8) continue;
      // Every option a whole number of newtons, at least 4% from every other.
      if (all.every((x) => tidy(x, 0)) && all.every((a, i) => all.every((b, j) => i === j || Math.abs(a - b) > 0.04 * Math.max(a, b)))) RATIOS.push({ F1, v1, v2, r1, r2 });
    }

export const forceRatio: Template<McqQuestion> = {
  ...meta('force-ratio', 'circular-dynamics', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { F1, v1, v2, r1, r2 } = rng.pick(RATIOS);
    const k = v2 / v1;
    const s = r2 / r1;
    const F2 = (F1 * k * k) / s;
    const N = (x: number) => `${n(x, 0)} N`;
    return mcq(
      rng,
      {
        prompt: `A car going round a level curve of radius ${r1} m at ${v1} m/s needs a centripetal force of ${F1} N. What centripetal force would the same car need going round a level curve of radius ${r2} m at ${v2} m/s?`,
        hints: ['F = mv²/r: the force goes as v² and as 1/r.', 'Multiply by (v₂/v₁)² and by r₁/r₂.'],
        working: [
          { title: 'Ratio', text: `$\\dfrac{F_2}{F_1} = \\left(\\dfrac{v_2}{v_1}\\right)^2\\dfrac{r_1}{r_2} = \\left(\\dfrac{${v2}}{${v1}}\\right)^2\\times\\dfrac{${r1}}{${r2}} = ${nt((k * k) / s, 4)}$` },
          { title: 'Answer', text: `$F_2 = ${nt((k * k) / s, 4)}\\times${F1} = ${nt(F2, 0)}$ N` },
        ],
        explanation: 'Doubling the speed needs four times the force; halving the radius needs twice the force.',
        correct: N(F2),
        errors: [
          { value: N((F1 * k) / s), mistake: 'Scaled the force with the speed, not its square', why: 'F = mv²/r, so the speed ratio is squared.', key: true, misconceptionId: 'square-dropped' },
          { value: N(F1 * k * k * s), mistake: 'Scaled the force up with the radius', why: 'At the same speed a wider curve needs less force: F goes as 1/r.', misconceptionId: 'radius-direct' },
          { value: N(F1 * k * k), mistake: 'Left out the change of radius', why: `The radius changes from ${r1} m to ${r2} m, which changes the force by ${r1}/${r2}.`, misconceptionId: 'radius-ignored' },
        ],
      },
      { correct: F2, of: lead },
    );
  },
  verify: (q) => {
    const [r1, v1, F1, r2, v2] = readNumbers(q.prompt);
    // The car's mass from the first case (F = m a with a = v²/r), then the force for the second.
    const m = F1! / ((v1! * v1!) / r1!);
    return near(lead(chosen(q)), (m * v2! * v2!) / r2!, 1e-9);
  },
};

/** Level curves whose μs r g is a perfect square with g = 9.8 m/s², so the root works by hand. */
const LEVEL: { mu: number; r: number }[] = [];
for (const mu of [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8])
  for (let r = 10; r <= 400; r += 5) {
    const v2 = mu * r * G;
    const v = Math.sqrt(v2);
    if (square(v2) && v >= 5 && farFrom(v, [v2, Math.sqrt(r * G), mu * Math.sqrt(r * G)])) LEVEL.push({ mu, r });
  }

export const levelRoadSpeed: Template<NumericQuestion> = {
  ...meta('level-road-speed', 'circular-dynamics', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { mu, r } = rng.pick(LEVEL);
    const v = Math.sqrt(mu * r * G);
    const vehicle = rng.pick(['car', 'motorcycle', 'delivery van'] as const);
    return numeric({
      prompt: `A ${vehicle} takes a level, unbanked curve of radius ${r} m. The coefficient of static friction between the tyres and the road is ${mu}. What is the greatest speed at which it can take the curve without skidding, in m/s?`,
      conventions: [G_NOTE, sig3],
      hints: ['On a level road only static friction pulls the vehicle towards the centre: mv²/r = f.', 'Friction can be at most μs mg, so v² ≤ μs r g.'],
      working: [
        { title: 'Condition', text: '$\\dfrac{mv^2}{r} \\le \\mu_s mg$, so $v_{\\max} = \\sqrt{\\mu_s r g}$' },
        { title: 'Substitute', text: `$v_{\\max} = \\sqrt{${mu}\\times${r}\\times${G}} = \\sqrt{${nt(mu * r * G, 2)}}$` },
        { title: 'Answer', text: `$v_{\\max} = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'The mass cancels, so a loaded truck and a small car have the same safe speed on the same curve.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: mu * r * G, mistake: 'Forgot the square root', why: `μs r g = ${n(mu * r * G, 2)} is v², in m²/s².`, key: true, misconceptionId: 'root-forgotten' },
        { value: Math.sqrt(r * G), mistake: 'Left out the coefficient of friction', why: 'Friction can supply at most μs mg, not mg.', misconceptionId: 'mu-dropped' },
        { value: mu * Math.sqrt(r * G), mistake: 'Took μs outside the square root', why: 'v² = μs r g, so μs is under the root too.', misconceptionId: 'root-misplaced' },
      ],
    });
  },
  verify: (q) => {
    const [r, mu] = readNumbers(q.prompt);
    const g = gOf(q);
    // Bisect for the greatest speed whose needed friction per kilogram, v²/r, stays within μs g.
    let lo = 0;
    let hi = 1000;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if ((mid * mid) / r! <= mu! * g) lo = mid;
      else hi = mid;
    }
    return agrees(q, lo, 1e-9);
  },
};

// ---------------------------------------------------------------- banked-road

/**
 * The friction a 1 kg car needs on a curve of radius R banked at θ (tan θ = t) at speed v, from the two force
 * equations solved together: along the radius N sin θ + f cos θ = v²/R, vertically N cos θ − f sin θ = g, with f
 * measured down the slope. Returns N and f.
 */
export function bankForces(R: number, t: number, v: number, g: number): { N: number; f: number } {
  const th = Math.atan(t);
  const { x: N, y: f } = solve2(Math.sin(th), Math.cos(th), (v * v) / R, Math.cos(th), -Math.sin(th), g);
  return { N, f };
}

const OPTIMUM: { R: number; t: number }[] = [];
for (const t of [0.1, 0.2, 0.25, 0.4, 0.5])
  for (let R = 20; R <= 500; R += 5) {
    const v2 = R * G * t;
    const v = Math.sqrt(v2);
    if (R !== 300 && square(v2) && farFrom(v, [v2, Math.sqrt(R * G), Math.sqrt((R * G) / t)])) OPTIMUM.push({ R, t });
  }

export const bankingSpeed: Template<NumericQuestion> = {
  ...meta('banking-speed', 'banked-road', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { R, t } = rng.pick(OPTIMUM);
    const v = Math.sqrt(R * G * t);
    return numeric({
      prompt: `A curve on a highway has a radius of ${R} m and is banked at an angle θ to the horizontal, where tan θ = ${t}. At what speed can a car take the curve with no need for friction at all, in m/s?`,
      conventions: [G_NOTE, sig3],
      hints: ['With no friction, the horizontal part of the normal force supplies mv²/R and its vertical part balances mg.', 'Dividing the two: tan θ = v²/(R g).'],
      working: [
        { title: 'Formula', text: '$N\\sin\\theta = \\dfrac{mv^2}{R}$, $N\\cos\\theta = mg$, so $v_0 = \\sqrt{R g\\tan\\theta}$' },
        { title: 'Substitute', text: `$v_0 = \\sqrt{${R}\\times${G}\\times${t}} = \\sqrt{${nt(R * G * t, 2)}}$` },
        { title: 'Answer', text: `$v_0 = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'At this optimum speed the tilted normal force alone turns the car, so the tyres wear least.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: R * G * t, mistake: 'Forgot the square root', why: `R g tan θ = ${n(R * G * t, 2)} is v², in m²/s².`, key: true, misconceptionId: 'root-forgotten' },
        { value: Math.sqrt(R * G), mistake: 'Left out tan θ', why: 'Only the horizontal part of the normal force turns the car: v² = R g tan θ.', misconceptionId: 'tan-dropped' },
        { value: Math.sqrt((R * G) / t), mistake: 'Divided by tan θ', why: 'tan θ = v²/(R g), so v² = R g tan θ.', misconceptionId: 'tan-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [R, t] = readNumbers(q.prompt);
    const { N, f } = bankForces(R!, t!, q.exact ?? NaN, gOf(q));
    return Math.abs(f) < 1e-9 * N && agrees(q, q.exact ?? NaN);
  },
};

const DESIGNS: { v: number; R: number }[] = [];
for (const v of [7, 14, 21, 28])
  for (const R of [20, 25, 40, 50, 80, 100, 125, 160, 200, 250, 400, 500]) {
    const t = (v * v) / (R * G);
    if (t >= 0.05 && t <= 0.8 && tidy(t, 3) && farFrom(t, [v / (R * G), (v * v) / R, (R * G) / (v * v)])) DESIGNS.push({ v, R });
  }

export const bankingAngle: Template<NumericQuestion> = {
  ...meta('banking-angle', 'banked-road', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { v, R } = rng.pick(DESIGNS);
    const t = (v * v) / (R * G);
    return numeric({
      prompt: `Engineers are designing a curve of radius ${R} m on a hill road so that vehicles moving at ${v} m/s need no friction to take it. The road is to be banked at an angle θ to the horizontal. What should tan θ be?`,
      conventions: [G_NOTE, sig3],
      hints: ['With no friction, N sin θ = mv²/R and N cos θ = mg.', 'Divide one by the other.'],
      working: [
        { title: 'Formula', text: '$\\tan\\theta = \\dfrac{v^2}{R g}$' },
        { title: 'Substitute', text: `$\\tan\\theta = \\dfrac{${v}^2}{${R}\\times${G}} = \\dfrac{${v * v}}{${nt(R * G, 1)}}$` },
        { title: 'Answer', text: `$\\tan\\theta = ${t3(t)}$` },
      ],
      explanation: 'Faster traffic or a tighter curve needs a steeper bank.',
      exact: t,
      unit: '1',
      errors: [
        { value: v / (R * G), mistake: 'Used v instead of v²', why: 'The centripetal force is mv²/R, so tan θ = v²/(R g).', key: true, misconceptionId: 'square-dropped' },
        { value: (v * v) / R, mistake: 'Left out g', why: 'Dividing N sin θ = mv²/R by N cos θ = mg leaves g in the denominator.', misconceptionId: 'g-dropped' },
        { value: (R * G) / (v * v), mistake: 'Inverted the ratio', why: 'tan θ = (horizontal force)/(vertical force) = v²/(R g).', misconceptionId: 'tan-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [R, v] = readNumbers(q.prompt);
    const { N, f } = bankForces(R!, q.exact ?? NaN, v!, gOf(q));
    return Math.abs(f) < 1e-9 * N && agrees(q, q.exact ?? NaN);
  },
};

const MAX_BANK: { R: number; mu: number; t: number }[] = [];
for (let R = 10; R <= 500; R += 5)
  for (const mu of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6])
    for (const t of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75]) {
      if (R === 300 || mu * t >= 1) continue;
      const v2 = (R * G * (mu + t)) / (1 - mu * t);
      const v = Math.sqrt(v2);
      const wrong = [Math.sqrt(R * G * (mu + t)), Math.sqrt(R * G * t), v2, t > mu ? Math.sqrt((R * G * (t - mu)) / (1 + mu * t)) : NaN];
      if (square(v2) && v >= 10 && v <= 45 && farFrom(v, wrong)) MAX_BANK.push({ R, mu, t });
    }

export const bankedMaxSpeed: Template<NumericQuestion> = {
  ...meta('banked-max-speed', 'banked-road', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { R, mu, t } = rng.pick(MAX_BANK);
    const v2 = (R * G * (mu + t)) / (1 - mu * t);
    const v = Math.sqrt(v2);
    const errors: CommonError<number>[] = [
      { value: Math.sqrt(R * G * (mu + t)), mistake: 'Left out the factor 1 − μs tan θ', why: 'Dividing the two force equations by cos θ gives (μs + tan θ)/(1 − μs tan θ), not μs + tan θ alone.', key: true, misconceptionId: 'denominator-dropped' },
      { value: Math.sqrt(R * G * t), mistake: 'Gave the optimum speed', why: 'That is the speed needing no friction; with friction down the slope the car can go faster.', misconceptionId: 'friction-ignored' },
      { value: v2, mistake: 'Forgot the square root', why: `The formula gives v² = ${n(v2, 2)} m²/s².`, misconceptionId: 'root-forgotten' },
    ];
    if (t > mu)
      errors.push({ value: Math.sqrt((R * G * (t - mu)) / (1 + mu * t)), mistake: 'Used the least-speed formula', why: 'At the greatest speed the car tends to slide up, so friction acts down the slope: (μs + tan θ)/(1 − μs tan θ).', misconceptionId: 'minimum-for-maximum' });
    return numeric({
      prompt: `A curve of radius ${R} m is banked at an angle θ to the horizontal, where tan θ = ${t}. The coefficient of static friction between the tyres and the road is ${mu}. What is the greatest speed at which a car can take the curve without skidding, in m/s?`,
      conventions: [G_NOTE, sig3],
      hints: ['At the greatest speed the car tends to slide up the bank, so friction μs N acts down the slope.', 'Vertically: N cos θ = mg + f sin θ. Along the radius: N sin θ + f cos θ = mv²/R.'],
      working: [
        { title: 'Formula', text: '$v_{\\max} = \\sqrt{\\dfrac{R g(\\mu_s + \\tan\\theta)}{1 - \\mu_s\\tan\\theta}}$' },
        { title: 'Substitute', text: `$v_{\\max} = \\sqrt{\\dfrac{${R}\\times${G}\\times(${mu} + ${t})}{1 - ${mu}\\times${t}}} = \\sqrt{\\dfrac{${nt(R * G * (mu + t), 3)}}{${nt(1 - mu * t, 3)}}} = \\sqrt{${nt(v2, 2)}}$` },
        { title: 'Answer', text: `$v_{\\max} = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'Banking and friction together allow a higher safe speed than either alone.',
      exact: v,
      unit: 'm/s',
      errors,
    });
  },
  verify: (q) => {
    const [R, t, mu] = readNumbers(q.prompt);
    const { N, f } = bankForces(R!, t!, q.exact ?? NaN, gOf(q));
    // At the greatest speed the friction needed down the slope is exactly μs N.
    return near(f, mu! * N, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const circularTemplates: Template[] = [centripetalForce, forceRatio, levelRoadSpeed, bankingSpeed, bankingAngle, bankedMaxSpeed] as Template[];
