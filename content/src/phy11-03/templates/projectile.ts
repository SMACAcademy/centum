import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { G, G_NOTE, NAMES, agrees, chosen, cosD, farFrom, fly, gOf, lead, mcq, meta, n, numeric, printed, readNumbers, sig3, sinD, stateAt, t3, tanD, trigNote } from './kit';

/**
 * Projectiles (concepts `projectile`, `projectile-range`; reprint 3.9). Every prompt states g = 9.8 m/s² and that air
 * resistance is ignored (house rules §2). `verify` flies each projectile again with the kit's time-stepping solver
 * (`fly`, `stateAt`) from the printed speed, angle and height, using the g the question states; it never uses the
 * closed formulas for T, H or R that the generator used.
 */

const SPEEDS = [8, 10, 12, 14, 15, 18, 20, 24, 25, 30] as const;
const LAUNCH = [15, 20, 30, 40, 50, 60, 70, 75] as const;
const conventions = [G_NOTE, sig3];

/** Speed and angle back from a prompt that prints them in that order (u, then θ). */
const launchOf = (q: { prompt: string }) => {
  const [u, th] = readNumbers(q.prompt);
  return { ux: u! * cosD(th!), uy: u! * sinD(th!) };
};

export const timeOfFlight: Template<NumericQuestion> = {
  ...meta('time-of-flight', 'projectile', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const u = rng.pick(SPEEDS);
    const th = rng.pick(LAUNCH);
    const T = (2 * u * sinD(th)) / G;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} kicks a football from the ground at ${u} m/s, ${th}° above the horizontal. How long is the ball in the air before it lands on the level ground, in s?`,
      conventions: [G_NOTE, trigNote([['sin', th], ['cos', th]]), sig3],
      hand: (2 * u * printed('sin', th)) / G,
      hints: ['Only the vertical motion decides the time: u_y = u sin θ, slowed by g.', 'T = 2u sin θ/g.'],
      working: [
        { title: 'Formula', text: '$T = \\dfrac{2u\\sin\\theta}{g}$' },
        { title: 'Substitute', text: `$T = \\dfrac{2\\times${u}\\times\\sin ${th}^\\circ}{${G}}\\ \\text{s}$` },
        { title: 'Answer', text: `$T = ${t3(T)}\\ \\text{s}$` },
      ],
      explanation: 'The ball takes as long to come down as to go up, so the time of flight is twice the time to the top.',
      exact: T,
      unit: 's',
      errors: [
        { value: T / 2, mistake: 'Gave the time to the highest point', why: 'u sin θ/g is only the way up; the way down takes as long again.', key: true, misconceptionId: 'time-to-top' },
        { value: (2 * u * cosD(th)) / G, mistake: 'Used cos θ for the vertical velocity', why: 'The angle is above the horizontal, so the vertical component is u sin θ.', misconceptionId: 'sin-cos-swap' },
        { value: (2 * u) / G, mistake: 'Used the whole speed upwards', why: 'Only the vertical component u sin θ is slowed by gravity.', misconceptionId: 'ignored-angle' },
      ],
    });
  },
  verify: (q) => {
    const { ux, uy } = launchOf(q);
    return agrees(q, fly(ux, uy, gOf(q)).t, 1e-6);
  },
};

export const maxHeight: Template<NumericQuestion> = {
  ...meta('max-height', 'projectile', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const u = rng.pick(SPEEDS);
    const th = rng.pick(LAUNCH);
    const H = (u * u * sinD(th) ** 2) / (2 * G);
    return numeric({
      prompt: `A footballer chips the ball off the ground at ${u} m/s, ${th}° above the horizontal. How high above the ground does the ball rise, in m?`,
      conventions: [G_NOTE, trigNote([['sin', th], ['cos', th]]), sig3],
      hand: (u * u * printed('sin', th) ** 2) / (2 * G),
      hints: ['At the top the vertical velocity is zero: u_y² = 2gH.', 'H = u² sin² θ/(2g).'],
      working: [
        { title: 'Formula', text: '$H = \\dfrac{u^2\\sin^2\\theta}{2g}$' },
        { title: 'Substitute', text: `$H = \\dfrac{${u}^2\\sin^2 ${th}^\\circ}{2\\times${G}}\\ \\text{m}$` },
        { title: 'Answer', text: `$H = ${t3(H)}\\ \\text{m}$` },
      ],
      explanation: 'Only the vertical component rises against gravity; the horizontal component carries the ball sideways.',
      exact: H,
      unit: 'm',
      errors: [
        { value: (u * u * sinD(th)) / (2 * G), mistake: 'Wrote sin θ instead of sin² θ', why: 'H uses the square of the vertical component, (u sin θ)².', key: true, misconceptionId: 'forgot-square-sin' },
        { value: (u * u * sinD(th) ** 2) / G, mistake: 'Left out the 2 in 2g', why: 'From u_y² = 2gH, H = u_y²/(2g).', misconceptionId: 'forgot-two' },
        { value: (u * u) / (2 * G), mistake: 'Used the whole speed upwards', why: 'That is the height of a throw straight up; at an angle only u sin θ rises.', misconceptionId: 'ignored-angle' },
      ],
    });
  },
  verify: (q) => {
    const { ux, uy } = launchOf(q);
    return agrees(q, fly(ux, uy, gOf(q), 0, 1e-4).top, 1e-6);
  },
};

export const range: Template<NumericQuestion> = {
  ...meta('range', 'projectile-range', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const u = rng.pick(SPEEDS);
    const th = rng.pick([15, 20, 30, 40, 50, 60, 70, 75] as const);
    const R = (u * u * sinD(2 * th)) / G;
    const who = rng.pick(NAMES);
    return numeric({
      prompt: `${who} throws a ball at ${u} m/s, ${th}° above the horizontal, on a flat ground. How far away does it land, in m, taking it to be thrown from ground level?`,
      conventions: [G_NOTE, trigNote([['sin', th], ['sin', 2 * th]]), sig3],
      hand: (u * u * printed('sin', 2 * th)) / G,
      hints: ['Horizontal range R = u² sin 2θ/g.', 'Check: it is the horizontal speed times the time of flight.'],
      working: [
        { title: 'Formula', text: '$R = \\dfrac{u^2\\sin 2\\theta}{g}$' },
        { title: 'Substitute', text: `$R = \\dfrac{${u}^2\\sin ${2 * th}^\\circ}{${G}}\\ \\text{m}$` },
        { title: 'Answer', text: `$R = ${t3(R)}\\ \\text{m}$` },
      ],
      explanation: 'R is the steady horizontal speed u cos θ times the time of flight 2u sin θ/g, which gives u² sin 2θ/g.',
      exact: R,
      unit: 'm',
      errors: [
        { value: (u * u * sinD(th)) / G, mistake: 'Used sin θ instead of sin 2θ', why: 'R = (u cos θ)(2u sin θ/g) = u²(2 sin θ cos θ)/g = u² sin 2θ/g.', key: true, misconceptionId: 'single-angle' },
        { value: (u * u) / G, mistake: 'Used the greatest range u²/g', why: `That is the range only at 45°; here θ = ${th}°.`, misconceptionId: 'range-ignores-angle' },
        { value: (u * u * sinD(2 * th)) / (2 * G), mistake: 'Divided by 2g', why: '2g belongs to the greatest height; the range has g alone.', misconceptionId: 'range-half' },
      ],
    });
  },
  verify: (q) => {
    const { ux, uy } = launchOf(q);
    return agrees(q, fly(ux, uy, gOf(q)).x, 1e-6);
  },
};

export const maxRange: Template<NumericQuestion> = {
  ...meta('max-range', 'projectile-range', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const findSpeed = rng.bool();
    if (findSpeed) {
      // g R is a perfect square (9.8 × 20 = 14²), so the root comes out by hand (Ruling 3).
      const R = rng.pick([20, 45, 80] as const);
      const u = Math.sqrt(G * R);
      const who = rng.pick(NAMES);
      return numeric({
        prompt: `The farthest ${who} can throw a cricket ball on level ground is ${R} m. Taking the ball to leave the hand at ground level, with what speed is it thrown, in m/s?`,
        conventions,
        hints: ['The greatest range comes at 45°, and is R_max = u²/g.', 'So u = √(g R_max).'],
        working: [
          { title: 'Formula', text: '$R_{max} = \\dfrac{u^2}{g}$, so $u = \\sqrt{gR_{max}}$' },
          { title: 'Substitute', text: `$u = \\sqrt{${G}\\times${R}}\\ \\text{m/s}$` },
          { title: 'Answer', text: `$u = ${t3(u)}\\ \\text{m/s}$` },
        ],
        explanation: 'The farthest throw is at 45°, where sin 2θ = 1, so the greatest range is u²/g.',
        exact: u,
        unit: 'm/s',
        errors: [
          { value: G * R, mistake: 'Left out the square root', why: 'g R_max is u², not u.', key: true, misconceptionId: 'forgot-root' },
          { value: Math.sqrt(2 * G * R), mistake: 'Used R_max = u²/(2g)', why: 'u²/(2g) is how high a vertical throw goes; the greatest range is u²/g.', misconceptionId: 'max-height-for-range' },
        ],
      });
    }
    const u = rng.pick(SPEEDS);
    const R = (u * u) / G;
    return numeric({
      prompt: `A cannon at a fair fires a soft ball at ${u} m/s, from ground level, on flat ground. What is the greatest horizontal distance it can reach by changing the angle, in m?`,
      conventions,
      hints: ['The range u² sin 2θ/g is greatest when sin 2θ = 1.'],
      working: [
        { title: 'Formula', text: '$R_{max} = \\dfrac{u^2}{g}$ at $\\theta = 45^\\circ$' },
        { title: 'Substitute', text: `$R_{max} = \\dfrac{${u}^2}{${G}}\\ \\text{m}$` },
        { title: 'Answer', text: `$R_{max} = ${t3(R)}\\ \\text{m}$` },
      ],
      explanation: 'At 45°, sin 2θ = 1, so the greatest range is u²/g.',
      exact: R,
      unit: 'm',
      errors: [
        { value: (u * u) / (2 * G), mistake: 'Used u²/(2g)', why: 'u²/(2g) is how high a vertical throw goes; the greatest range is u²/g.', key: true, misconceptionId: 'max-height-for-range' },
        { value: (u * u * sinD(45)) / G, mistake: 'Used sin 45° instead of sin 90°', why: 'The range has sin 2θ, and 2θ = 90° at the best angle.', misconceptionId: 'single-angle' },
      ],
    });
  },
  verify: (q) => {
    const g = gOf(q);
    const [x] = readNumbers(q.prompt);
    // Search the launch angles in fine steps with the flying solver; the greatest range found must match.
    const best = (u: number) => {
      let top = 0;
      for (let deg = 44; deg <= 46; deg += 0.5) top = Math.max(top, fly(u * cosD(deg), u * sinD(deg), g).x);
      return top;
    };
    if (/with what speed/i.test(q.prompt)) return agrees(q, q.exact!, 1e-9) && Math.abs(best(q.exact!) - x!) <= 1e-6 * x!;
    return agrees(q, best(x!), 1e-6);
  },
};

export const complementaryAngle: Template<McqQuestion> = {
  ...meta('complementary-angle', 'projectile-range', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const th = rng.pick([10, 15, 20, 25, 35, 40] as const);
    const u = rng.pick(SPEEDS);
    const R = (u * u * sinD(2 * th)) / G;
    const deg = (x: number) => `${x}°`;
    return mcq(
      rng,
      {
        prompt: `A ball launched at ${u} m/s and ${th}° above the horizontal lands ${n(R, 1)} m away on level ground. At what other launch angle, with the same speed, would it land at the same place?`,
        conventions: [G_NOTE],
        hints: ['The range depends on sin 2θ.', 'sin 2θ = sin(180° − 2θ).'],
        working: [
          { title: 'Same range', text: `$\\sin 2\\theta$ is the same for $2\\theta$ and $180^\\circ - 2\\theta$, so the angles $\\theta$ and $90^\\circ - \\theta$ give the same range.` },
          { title: 'Answer', text: `$90^\\circ - ${th}^\\circ = ${90 - th}^\\circ$` },
        ],
        explanation: 'Angles the same amount above and below 45° give equal ranges; the steeper throw flies higher and longer.',
        correct: deg(90 - th),
        errors: [
          { value: deg(180 - th), mistake: 'Used 180° − θ', why: 'That would point the throw backwards; the pair is θ and 90° − θ.', key: true, misconceptionId: 'complement-supplement' },
          { value: deg(2 * th), mistake: 'Doubled the angle', why: 'Doubling θ changes sin 2θ, so the range changes.', misconceptionId: 'double-angle' },
          { value: deg(45 + th), mistake: 'Added θ to 45°', why: `The partner angle is as far above 45° as θ is below it: 45° + (45° − ${th}°).`, misconceptionId: 'mirror-slip' },
        ],
      },
      { correct: 90 - th, of: lead },
    );
  },
  verify: (q) => {
    const [u, th] = readNumbers(q.prompt);
    const g = gOf(q);
    const other = lead(chosen(q));
    return other !== th && other < 90 && Math.abs(fly(u! * cosD(other), u! * sinD(other), g).x - fly(u! * cosD(th!), u! * sinD(th!), g).x) < 1e-6;
  },
};

export const horizontalDistance: Template<NumericQuestion> = {
  ...meta('horizontal-distance', 'projectile', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    // h = ½ g t² for a whole number of seconds (4.9 m, 19.6 m, ...), so √(2h/g) comes out by hand (Ruling 3).
    const h = Number(((G * rng.pick([1, 2, 3, 4] as const) ** 2) / 2).toFixed(2));
    const u = rng.pick([2, 3, 4, 5, 6, 8, 10, 12] as const);
    const t = Math.sqrt((2 * h) / G);
    const x = u * t;
    return numeric({
      prompt: `A parcel slides off a flat rooftop ${h} m above the street, leaving the edge horizontally at ${u} m/s. How far from the foot of the building does it land, in m?`,
      conventions,
      hints: ['The parcel starts with no vertical velocity, so h = ½ g t².', 'Then the horizontal distance is u t.'],
      working: [
        { title: 'Time to fall', text: `$t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\times${h}}{${G}}} = ${t3(t)}\\ \\text{s}$` },
        { title: 'Distance', text: `$x = ut = ${u}\\times${t3(t)}\\ \\text{m}$` },
        { title: 'Answer', text: `$x = ${t3(x)}\\ \\text{m}$` },
      ],
      explanation: 'The fall takes the same time as a parcel dropped from rest; meanwhile it moves steadily sideways.',
      exact: x,
      unit: 'm',
      errors: [
        { value: u * Math.sqrt(h / G), mistake: 'Used t = √(h/g)', why: 'From h = ½ g t², t² = 2h/g.', key: true, misconceptionId: 'forgot-two' },
        { value: u * ((2 * h) / G), mistake: 'Left out the square root in the time', why: '2h/g is t², not t.', misconceptionId: 'forgot-root' },
      ],
    });
  },
  verify: (q) => {
    const [h, u] = readNumbers(q.prompt);
    return agrees(q, fly(u!, 0, gOf(q), h!).x, 1e-6);
  },
};

export const impactSpeed: Template<NumericQuestion> = {
  ...meta('impact-speed', 'projectile', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    // Heights and speeds for which 2gh and u² + 2gh are perfect squares (2 × 9.8 × 22.5 = 21², 20² + 21² = 29²), so
    // both roots come out by hand (Ruling 3), and no named mistake lands near the answer (Ruling 6).
    const [h, u] = rng.pick([[2.5, 24], [3.6, 6.3], [10, 10.5], [14.4, 12.6], [22.5, 20], [22.5, 28], [40, 21], [62.5, 12]] as const);
    const vy = Math.sqrt(2 * G * h);
    const v = Math.sqrt(u * u + vy * vy);
    return numeric({
      prompt: `A pebble is thrown horizontally at ${u} m/s from the top of a cliff ${h} m above the sea. At what speed does it hit the water, in m/s?`,
      conventions,
      hints: ['The horizontal velocity stays u; the vertical velocity grows to v_y = √(2gh).', 'Combine the two perpendicular components.'],
      working: [
        { title: 'Vertical velocity', text: `$v_y = \\sqrt{2gh} = \\sqrt{2\\times${G}\\times${h}} = \\sqrt{${n(2 * G * h, 2)}} = ${t3(vy)}\\ \\text{m/s}$` },
        { title: 'Combine', text: `$v = \\sqrt{u^2 + v_y^2} = \\sqrt{${u}^2 + ${n(vy, 2)}^2} = \\sqrt{${n(u * u + 2 * G * h, 2)}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'The two components are at right angles, so they combine by Pythagoras, not by adding.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: u + vy, mistake: 'Added the two speeds', why: 'The horizontal and vertical velocities are at right angles: v = √(u² + v_y²).', key: true, misconceptionId: 'speeds-added' },
        { value: vy, mistake: 'Left out the horizontal velocity', why: 'The stone still moves sideways at u when it lands.', misconceptionId: 'horizontal-dropped' },
        { value: u, mistake: 'Left out the vertical velocity', why: 'Gravity has given it a downward velocity √(2gh) by the time it lands.', misconceptionId: 'vertical-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [u, h] = readNumbers(q.prompt);
    const end = fly(u!, 0, gOf(q), h!);
    return agrees(q, Math.hypot(end.vxEnd, end.vyEnd), 1e-6);
  },
};

/**
 * Launches for speed-at-time: v_x and v_y at time t make a Pythagorean pair, with v_y(0) = v_y(t) + g t upwards, the
 * arrow still in the air at t, u − g t still positive (a negative "speed" is no one's answer), and no named mistake within 1.5% of the answer (Rulings 3 and 6).
 */
const ARROWS = [[12, 5], [8, 6], [9, 12], [15, 8], [16, 12], [12, 9], [6, 8], [20, 15], [24, 7], [5, 12]].flatMap(([vx, vyAbs]) =>
  [0.5, 1, 1.5, 2, 2.5, 3].flatMap((t) =>
    [vyAbs!, -vyAbs!]
      .map((vy) => ({ vx: vx!, vy, t, uy: Number((vy + G * t).toFixed(2)) }))
      .filter(({ vx, vy, t, uy }) => uy > 0 && uy <= 40 && (2 * uy) / G > 1.1 * t && Math.hypot(vx, uy) - G * t > 1 && farFrom(Math.hypot(vx, vy), [Math.hypot(vx, uy) - G * t, Math.abs(vy), vx])),
  ),
);

export const speedAtTime: Template<NumericQuestion> = {
  ...meta('speed-at-time', 'projectile', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    // Ruling 3: the launch is given by its components, chosen so that v_x and v_y at time t make a Pythagorean pair
    // (12 and 5 give 13): no table and no root beyond a perfect square. v_y(0) = v_y(t) + g t.
    const { vx, vy, t, uy } = rng.pick(ARROWS);
    const v = Math.hypot(vx, vy);
    const u = Math.hypot(vx, uy);
    return numeric({
      prompt: `An arrow is shot from the ground with a horizontal velocity of ${vx} m/s and an upward velocity of ${n(uy, 2)} m/s. What is its speed ${t} s later, while it is still in the air, in m/s?`,
      conventions,
      hints: ['v_x stays the same; v_y = u_y − g t.', 'The speed is √(v_x² + v_y²).'],
      working: [
        { title: 'Components', text: `$v_x = ${vx}\\ \\text{m/s},\\quad v_y = ${n(uy, 2)} - ${G}\\times${t} = ${vy}\\ \\text{m/s}$` },
        { title: 'Combine', text: `$v = \\sqrt{${vx}^2 + (${vy})^2} = \\sqrt{${vx * vx + vy * vy}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: vy < 0 ? 'The arrow is already coming down (v_y < 0), but its speed is still more than its steady horizontal speed.' : 'Gravity changes only the vertical component; the horizontal one stays the same.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: u - G * t, mistake: 'Took the speed as u − g t', why: `Gravity slows only the vertical component. The launch speed u = √(${vx}² + ${n(uy, 2)}²) is not reduced by g t as a whole; the horizontal ${vx} m/s is unchanged.`, key: true, misconceptionId: 'scalar-subtraction' },
        { value: Math.abs(vy), mistake: 'Gave only the vertical component', why: `The arrow still moves sideways at ${vx} m/s.`, misconceptionId: 'horizontal-dropped' },
        { value: vx, mistake: 'Gave only the horizontal component', why: 'At this moment the arrow also has a vertical velocity.', misconceptionId: 'vertical-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [ux, uy, t] = readNumbers(q.prompt);
    const s = stateAt(ux!, uy!, gOf(q), t!);
    return s.y > 0 && agrees(q, Math.hypot(s.vx, s.vy), 1e-6);
  },
};

export const heightAtDistance: Template<NumericQuestion> = {
  ...meta('height-at-distance', 'projectile', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const u = rng.pick([14, 15, 18, 20, 24, 25] as const);
    const th = rng.pick([30, 40, 45, 50, 60] as const);
    const R = (u * u * sinD(2 * th)) / G;
    const c = cosD(th);
    const path = (d: number) => d * tanD(th) - (G * d * d) / (2 * u * u * c * c);
    const x = rng.pick([4, 5, 6, 8, 10, 12, 15, 20].filter((d) => d < 0.9 * R && path(d) >= 0.5));
    const y = path(x);
    const tp = printed('tan', th);
    const cp = printed('cos', th);
    return numeric({
      prompt: `A javelin leaves the thrower’s hand at ${u} m/s, ${th}° above the horizontal. How high above the point of release is it when it has moved ${x} m horizontally, in m?`,
      conventions: [G_NOTE, trigNote([['tan', th], ['cos', th]]), sig3],
      hand: x * tp - (G * x * x) / (2 * u * u * cp * cp),
      hints: ['Use the equation of the path: y = x tan θ − g x²/(2u² cos² θ).', 'Or find the time from x = (u cos θ)t first.'],
      working: [
        { title: 'Formula', text: '$y = x\\tan\\theta - \\dfrac{gx^2}{2u^2\\cos^2\\theta}$' },
        { title: 'Substitute', text: `$y = ${x}\\tan ${th}^\\circ - \\dfrac{${G}\\times${x}^2}{2\\times${u}^2\\cos^2 ${th}^\\circ}$` },
        { title: 'Answer', text: `$y = ${t3(y)}\\ \\text{m}$` },
      ],
      explanation: 'Treated as a point, the javelin follows a parabola: the first term is the straight-line rise, and the second is the drop due to gravity.',
      exact: y,
      unit: 'm',
      errors: [
        { value: x * tanD(th) - (G * x * x) / (2 * u * u), mistake: 'Left out cos² θ', why: 'The time to reach x is x/(u cos θ), so the drop is g x²/(2u² cos² θ).', key: true, misconceptionId: 'trajectory-cos' },
        { value: x * tanD(th), mistake: 'Left out the drop due to gravity', why: 'y = x tan θ is the straight line of the throw; gravity pulls the ball below it.', misconceptionId: 'gravity-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [u, th, x] = readNumbers(q.prompt);
    const ux = u! * cosD(th!);
    return agrees(q, stateAt(ux, u! * sinD(th!), gOf(q), x! / ux).y, 1e-6);
  },
};

export const projectileTemplates: Template[] = [timeOfFlight, maxHeight, range, maxRange, complementaryAngle, horizontalDistance, impactSpeed, speedAtTime, heightAtDistance] as Template[];
