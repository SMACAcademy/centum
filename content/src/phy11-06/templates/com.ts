import type { CommonError, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, ENTRANCE, farFrom, handOk, meta, NAMES, near, nt, numeric, readNumbers, sig3, t3, tidy } from './kit';

/**
 * Centre of mass and its motion (concepts `centre-of-mass`, `cm-motion`; reprint 6.2 to 6.4). Masses, lengths and
 * speeds are chosen so that every CBSE answer comes out in at most three decimals by hand. The two entrance forms (a
 * hole cut from a disc, a shell bursting at the top of its flight) carry no cbse11. `verify` checks the condition the
 * centre of mass must meet (moments about it cancel; the total momentum about it is zero), never the closed formula.
 */

// ---------------------------------------------------------------- centre-of-mass

const BALLS: { m1: number; m2: number; L: number }[] = [];
const ballErrors = ({ m1, m2, L }: { m1: number; m2: number; L: number }) => [L / 2, (m1 * L) / (m1 + m2), (m2 * L) / m1];
for (const m1 of [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 0.9])
  for (const m2 of [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 0.9])
    for (const L of [0.5, 0.6, 0.8, 0.9, 1.2, 1.5, 1.8, 2.4]) {
      const x = (m2 * L) / (m1 + m2);
      if (m1 !== m2 && tidy(x, 3) && handOk(x) && farFrom(x, ballErrors({ m1, m2, L }))) BALLS.push({ m1, m2, L });
    }

export const cmTwo: Template<NumericQuestion> = {
  ...meta('cm-two', 'centre-of-mass', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const c = rng.pick(BALLS);
    const { m1, m2, L } = c;
    const x = (m2 * L) / (m1 + m2);
    const [mid, other, one] = ballErrors(c);
    return numeric({
      prompt: `Two small balls, of masses ${m1} kg and ${m2} kg, are fixed to the two ends of a light rod ${L} m long. How far from the ${m1} kg ball is the centre of mass of the pair, in m?`,
      hints: ['Put the origin at the ball the distance is asked from; that ball then contributes nothing to Σmx.', 'X = (m₁x₁ + m₂x₂)/(m₁ + m₂), with x₁ = 0 and x₂ the length of the rod.'],
      working: [
        { title: 'Formula', text: '$X = \\dfrac{m_1x_1 + m_2x_2}{m_1 + m_2}$, with $x_1 = 0$ and $x_2 = L$' },
        { title: 'Substitute', text: `$X = \\dfrac{${m2}\\times${L}}{${m1} + ${m2}} = \\dfrac{${nt(m2 * L, 4)}}{${nt(m1 + m2, 2)}}$` },
        { title: 'Answer', text: `$X = ${t3(x)}\\ \\text{m}$ from the ${m1} kg ball` },
      ],
      explanation: 'The centre of mass divides the rod in the inverse ratio of the masses, so it lies nearer the heavier ball.',
      exact: x,
      unit: 'm',
      errors: [
        { value: mid!, mistake: 'Took the middle of the rod', why: 'The middle is the centre of mass only when the two masses are equal; here it moves towards the heavier ball.', key: true, misconceptionId: 'cm-midpoint' },
        { value: other!, mistake: 'Gave the distance from the other ball', why: `That is how far the centre of mass is from the ${m2} kg ball; the question asks from the ${m1} kg ball.`, misconceptionId: 'cm-wrong-end' },
        { value: one!, mistake: 'Divided by one mass instead of the total', why: 'The weighted sum Σmx is divided by the total mass, m₁ + m₂.', misconceptionId: 'cm-one-mass' },
      ],
    });
  },
  verify: (q) => {
    const [m1, m2, L] = readNumbers(q.prompt);
    // The moments of the two masses about the centre of mass must cancel.
    const x = q.exact ?? NaN;
    return near(m1! * x, m2! * (L! - x), 1e-9) && agrees(q, x);
  },
};

const RODS: { M: number; m: number; L: number }[] = [];
const rodErrors = ({ M, m, L }: { M: number; m: number; L: number }) => [(m * L) / (M + m), L / 2, (M * L) / 2 / (M + m), (m * L) / 2 / M];
for (const M of [0.4, 0.5, 0.6, 0.8, 1.2, 1.5])
  for (const m of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6])
    for (const L of [0.6, 0.8, 1, 1.2, 1.6]) {
      const x = (m * L) / 2 / (M + m);
      if (tidy(x, 3) && handOk(x) && farFrom(x, rodErrors({ M, m, L }))) RODS.push({ M, m, L });
    }

export const cmRodLoad: Template<NumericQuestion> = {
  ...meta('cm-rod-load', 'centre-of-mass', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const c = rng.pick(RODS);
    const { M, m, L } = c;
    const x = (m * L) / 2 / (M + m);
    const [full, ball, end, one] = rodErrors(c);
    return numeric({
      prompt: `A uniform rod of mass ${M} kg is ${L} m long. A small ball of mass ${m} kg is fixed to one end of it. How far from the middle of the rod is the centre of mass of the rod and the ball together, in m?`,
      hints: ['By symmetry, the rod’s own centre of mass is at its middle: treat the rod as a mass M there.', 'Put the origin at the middle of the rod; the ball is then half the length of the rod away.'],
      working: [
        { title: 'Replace the rod', text: `$M = ${M}$ kg at $x = 0$; the ball, $m = ${m}$ kg, at $x = \\dfrac{L}{2} = ${nt(L / 2, 3)}$ m` },
        { title: 'Substitute', text: `$X = \\dfrac{M\\times0 + m\\,(L/2)}{M + m} = \\dfrac{${m}\\times${nt(L / 2, 3)}}{${M} + ${m}}$` },
        { title: 'Answer', text: `$X = ${t3(x)}\\ \\text{m}$ from the middle, on the ball’s side` },
      ],
      explanation: 'A uniform body can be replaced by a point mass at its geometric centre when the centre of mass of a larger system is wanted.',
      exact: x,
      unit: 'm',
      errors: [
        { value: full!, mistake: 'Put the ball a full length of the rod from the origin', why: 'With the origin at the middle of the rod, the ball at its end is only L/2 away.', key: true, misconceptionId: 'cm-origin-slip' },
        { value: ball!, mistake: 'Left out the mass of the rod', why: 'With no mass in the rod the centre of mass would be at the ball; the rod’s mass at its middle pulls it back.', misconceptionId: 'rod-mass-ignored' },
        { value: end!, mistake: 'Gave the distance from the ball', why: 'M(L/2)/(M + m) is measured from the ball; the question asks from the middle of the rod.', misconceptionId: 'cm-wrong-end' },
        { value: one!, mistake: 'Divided by the mass of the rod alone', why: 'Σmx is divided by the total mass, M + m.', misconceptionId: 'cm-one-mass' },
      ],
    });
  },
  verify: (q) => {
    const [M, L, m] = readNumbers(q.prompt);
    // Cut the rod into 2000 pieces: the moments of all the pieces and of the ball about the answer must cancel.
    const X = q.exact ?? NaN;
    let sum = m! * (L! / 2 - X);
    for (let k = 0; k < 2000; k++) sum += (M! / 2000) * (-L! / 2 + ((k + 0.5) * L!) / 2000 - X);
    return Math.abs(sum) < 1e-9 && agrees(q, X);
  },
};

const HOLES: { R: number; r: number; d: number }[] = [];
const holeErrors = ({ R, r, d }: { R: number; r: number; d: number }) => [(r * d) / (R - r), (r * r * d) / (R * R), (r * r * d) / (R * R + r * r)];
for (const R of [10, 12, 15, 20, 24, 25, 30])
  for (const r of [3, 4, 5, 6, 8, 9, 10, 12])
    for (const d of [4, 5, 6, 8, 10, 12, 15]) {
      const x = (r * r * d) / (R * R - r * r);
      // Not the half-size hole of the reprint's exercise, nor the lesson's (R : r : d = 3 : 1 : 2), at any scale.
      if (d + r > R || (2 * r === R && 2 * d === R) || (3 * r === R && 3 * d === 2 * R) || x < 0.4) continue;
      if (handOk(x) && farFrom(x, holeErrors({ R, r, d }))) HOLES.push({ R, r, d });
    }

export const cmHole: Template<NumericQuestion> = {
  ...meta('cm-hole', 'centre-of-mass', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const c = rng.pick(HOLES);
    const { R, r, d } = c;
    const x = (r * r * d) / (R * R - r * r);
    const [byRadius, whole, added] = holeErrors(c);
    return numeric({
      prompt: `A round hole of radius ${r} cm is cut in a uniform circular metal disc of radius ${R} cm. The centre of the hole is ${d} cm from the centre of the disc. How far from the centre of the disc is the centre of mass of the metal that is left, in cm?`,
      hints: ['The whole disc = the metal left + the piece cut out. Its centre of mass was at the centre.', 'For a uniform sheet, mass is proportional to area, so to the square of the radius.'],
      working: [
        { title: 'Masses', text: `Let the whole disc have mass $kR^2$; the hole’s piece has $kr^2$, and $k(R^2 - r^2)$ is left` },
        { title: 'Moments about the disc’s centre', text: '$0 = kr^2\\,d - k(R^2 - r^2)\\,X$, so $X = \\dfrac{r^2d}{R^2 - r^2}$' },
        { title: 'Answer', text: `$X = \\dfrac{${r}^2\\times${d}}{${R}^2 - ${r}^2} = \\dfrac{${nt(r * r * d)}}{${nt(R * R - r * r)}} = ${t3(x)}\\ \\text{cm}$, on the side away from the hole` },
      ],
      explanation: 'A hole can be treated as a negative mass placed at its own centre.',
      exact: x,
      unit: 'cm',
      errors: [
        { value: byRadius!, mistake: 'Took the masses in proportion to the radii', why: 'The mass of a uniform sheet goes with its area, πr², not with r.', key: true, misconceptionId: 'mass-by-radius' },
        { value: whole!, mistake: 'Divided by the mass of the whole disc', why: 'The metal left has mass proportional to R² − r²: take the hole away from the mass as well.', misconceptionId: 'hole-mass-kept' },
        { value: added!, mistake: 'Added the hole as if it were extra metal', why: 'Cutting a hole removes mass, so its r² is subtracted from R², not added.', misconceptionId: 'hole-added' },
      ],
    });
  },
  verify: (q) => {
    const [r, R, d] = readNumbers(q.prompt);
    // Sum the metal in thin vertical strips: chord of the disc minus chord of the hole (the hole's centre at x = +d).
    const steps = 200000;
    let mass = 0;
    let moment = 0;
    for (let k = 0; k < steps; k++) {
      const x = -R! + ((k + 0.5) * 2 * R!) / steps;
      const hole = Math.abs(x - d!) < r! ? Math.sqrt(r! * r! - (x - d!) ** 2) : 0;
      const w = Math.sqrt(R! * R! - x * x) - hole;
      mass += w;
      moment += w * x;
    }
    return near(-moment / mass, q.exact ?? NaN, 1e-4) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- cm-motion

type Pair = { m1: number; m2: number; v1: number; v2: number };
const PAIRS: Pair[] = [];
/** The named mistakes of one pair, on its own branch: v2 is negative when the second trolley moves west. */
function pairErrors({ m1, m2, v1, v2 }: Pair): CommonError<number>[] {
  const M = m1 + m2;
  const errors: CommonError<number>[] = [
    { value: (v1 + v2) / 2, mistake: 'Took the plain average of the two velocities', why: 'Each velocity counts in proportion to its mass: V = (m₁v₁ + m₂v₂)/(m₁ + m₂).', misconceptionId: 'plain-average', key: true },
    { value: m1 * v1 + m2 * v2, mistake: 'Gave the total momentum', why: 'm₁v₁ + m₂v₂ is the momentum P of the pair; the velocity of the centre of mass is P divided by the total mass.', misconceptionId: 'momentum-for-velocity' },
  ];
  if (v2 < 0) errors.push({ value: (m1 * v1 - m2 * v2) / M, mistake: 'Ignored that the trolleys move in opposite directions', why: 'The second trolley moves west, so with east positive its velocity is negative.', misconceptionId: 'direction-dropped' });
  else errors.push({ value: (m1 * v1 + m2 * v2) / m1, mistake: 'Divided by one mass only', why: 'The momentum of the pair is divided by the mass of the pair, m₁ + m₂.', misconceptionId: 'one-mass-only' });
  return errors;
}
for (const m1 of [0.5, 1, 1.5, 2, 2.5, 3, 5])
  for (const m2 of [0.5, 1, 1.5, 2, 2.5, 3, 5])
    for (const v1 of [1, 2, 3, 4, 6])
      for (const v2 of [-5, -4, -3, -2, -1, 1, 2, 3, 4]) {
        const V = (m1 * v1 + m2 * v2) / (m1 + m2);
        if (m1 === m2 || v1 === v2 || Math.abs(V) < 0.1) continue;
        if (tidy(V, 3) && handOk(V) && farFrom(V, pairErrors({ m1, m2, v1, v2 }).map((e) => e.value))) PAIRS.push({ m1, m2, v1, v2 });
      }

export const cmVelocity: Template<NumericQuestion> = {
  ...meta('cm-velocity', 'cm-motion', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const c = rng.pick(PAIRS);
    const { m1, m2, v1, v2 } = c;
    const V = (m1 * v1 + m2 * v2) / (m1 + m2);
    return numeric({
      prompt: `Two trolleys roll along the same straight track. The first, of mass ${m1} kg, moves east at ${v1} m/s; the second, of mass ${m2} kg, moves ${v2 < 0 ? 'west' : 'east'} at ${Math.abs(v2)} m/s. What is the velocity of the centre of mass of the pair, in m/s?`,
      conventions: ['Take east as positive, and give the velocity with its sign.', sig3],
      hints: ['The total momentum of the pair is its total mass times the velocity of its centre of mass.', 'V = (m₁v₁ + m₂v₂)/(m₁ + m₂), each velocity with its sign.'],
      working: [
        { title: 'Formula', text: '$V = \\dfrac{m_1v_1 + m_2v_2}{m_1 + m_2}$' },
        { title: 'Substitute', text: `$V = \\dfrac{${m1}\\times${v1} + ${m2}\\times${v2 < 0 ? `(${v2})` : v2}}{${m1} + ${m2}} = \\dfrac{${nt(m1 * v1 + m2 * v2, 3)}}{${nt(m1 + m2, 2)}}$` },
        { title: 'Answer', text: `$V = ${t3(V)}\\ \\text{m/s}$` },
      ],
      explanation: 'Whatever forces the trolleys put on each other, this velocity does not change unless an external force acts.',
      exact: V,
      unit: 'm/s',
      errors: pairErrors(c),
    });
  },
  verify: (q) => {
    const [m1, v1, m2, speed2] = readNumbers(q.prompt);
    const v2 = q.prompt.includes('west') ? -speed2! : speed2!;
    // Seen from the centre of mass, the total momentum is zero.
    const V = q.exact ?? NaN;
    return Math.abs(m1! * (v1! - V) + m2! * (v2 - V)) < 1e-9 && agrees(q, V);
  },
};

const RAFTS: { m: number; M: number; L: number }[] = [];
const raftErrors = ({ m, M, L }: { m: number; M: number; L: number }) => [(m * L) / M, (M * L) / (m + M), L];
for (const m of [40, 45, 50, 60, 75])
  for (const M of [90, 100, 110, 140, 150, 180, 200, 225, 240])
    for (const L of [1.5, 2, 2.4, 3, 3.5, 4, 4.5]) {
      const d = (m * L) / (m + M);
      if (tidy(d, 3) && handOk(d) && farFrom(d, raftErrors({ m, M, L }))) RAFTS.push({ m, M, L });
    }

export const boatWalk: Template<NumericQuestion> = {
  ...meta('boat-walk', 'cm-motion', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const c = rng.pick(RAFTS);
    const who = rng.pick(NAMES);
    const { m, M, L } = c;
    const d = (m * L) / (m + M);
    const [ground, person, equal] = raftErrors(c);
    return numeric({
      prompt: `${who}, of mass ${m} kg, stands at rest on a ${M} kg raft that floats at rest on still water. ${who} then walks ${L} m along the raft and stops. Ignoring the resistance of the water, how far does the raft move over the water, in m?`,
      hints: ['No external horizontal force acts, and everything was at rest, so the centre of mass of person and raft does not move.', 'If the raft moves back by d, the walker moves forward over the water by only L − d.'],
      working: [
        { title: 'Centre of mass at rest', text: '$m(L - d) = Md$, with $d$ the raft’s shift over the water' },
        { title: 'Solve', text: `$d = \\dfrac{mL}{m + M} = \\dfrac{${m}\\times${L}}{${m} + ${M}}$` },
        { title: 'Answer', text: `$d = ${t3(d)}\\ \\text{m}$, opposite to the walk` },
      ],
      explanation: 'The push of the feet on the raft is an internal force: it moves both bodies but not their centre of mass.',
      exact: d,
      unit: 'm',
      errors: [
        { value: ground!, mistake: 'Took the walk along the raft as the walk over the water', why: 'The raft slides back during the walk, so over the water the walker covers only L − d.', key: true, misconceptionId: 'walk-over-water' },
        { value: person!, mistake: 'Gave the walker’s own displacement', why: 'ML/(m + M) is how far the walker moves over the water; the raft moves the rest of L the other way.', misconceptionId: 'other-body' },
        { value: equal!, mistake: 'Thought the raft moves back as far as the walk', why: 'That would put the walker at rest over the water while the raft moves, and the centre of mass would shift.', misconceptionId: 'equal-shifts' },
      ],
    });
  },
  verify: (q) => {
    const [m, M, L] = readNumbers(q.prompt);
    // Walk in 1000 small steps, each step keeping the total momentum zero: m(u − V) = M V, with u the speed on the raft.
    let raft = 0;
    for (let k = 0; k < 1000; k++) {
      const u = L! / 1000;
      raft += (m! * u) / (m! + M!);
    }
    return near(raft, q.exact ?? NaN, 1e-9) && near(m! * (L! - raft), M! * raft, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const BURSTS: { R: number; m1: number; m2: number }[] = [];
const burstErrors = ({ R, m1, m2 }: { R: number; m1: number; m2: number }) => [R, 1.5 * R, R / 2 + ((m1 / m2) * R) / 2];
for (const [m1, m2] of [[1, 2], [1, 3], [2, 3], [3, 2], [4, 3], [1, 4], [2, 5], [3, 5]] as const)
  for (const R of [160, 200, 240, 280, 300, 360, 400, 480]) {
    const x = ((m1 + m2) * R - (m1 * R) / 2) / m2;
    if (tidy(x, 2) && handOk(x) && farFrom(x, burstErrors({ R, m1, m2 }))) BURSTS.push({ R, m1, m2 });
  }

export const burstRange: Template<NumericQuestion> = {
  ...meta('burst-range', 'cm-motion', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const c = rng.pick(BURSTS);
    const { R, m1, m2 } = c;
    const M = m1 + m2;
    const x = (M * R - (m1 * R) / 2) / m2;
    const [same, equal, dropped] = burstErrors(c);
    return numeric({
      prompt: `A ${M} kg shell is fired over level ground and would land ${R} m from the gun. At the highest point of its path it bursts into two pieces of masses ${m1} kg and ${m2} kg. The ${m1} kg piece is left with no velocity and falls straight down. How far from the gun does the ${m2} kg piece land, in m?`,
      conventions: ['Ignore air resistance. The burst gives the pieces no vertical velocity, so they land together.', sig3],
      hints: ['The burst is internal, so the centre of mass still lands where the whole shell would have.', 'The highest point is half-way along the range, so the first piece lands at half the range.'],
      working: [
        { title: 'Centre of mass', text: `It lands at $R = ${R}$ m; the ${m1} kg piece lands at $\\dfrac{R}{2} = ${nt(R / 2)}$ m` },
        { title: 'Moments about the gun', text: `$${M}\\times${R} = ${m1}\\times${nt(R / 2)} + ${m2}\\,x$` },
        { title: 'Answer', text: `$x = \\dfrac{${nt(M * R)} - ${nt((m1 * R) / 2)}}{${m2}} = ${t3(x)}\\ \\text{m}$` },
      ],
      explanation: 'Gravity is the only external force before and after the burst, so the centre of mass keeps to the shell’s original parabola.',
      exact: x,
      unit: 'm',
      errors: [
        { value: same!, mistake: 'Thought the second piece still lands where the shell would have', why: 'It is the centre of mass that lands there; with one piece falling short, the other must land farther on.', key: true, misconceptionId: 'burst-no-effect' },
        { value: equal!, mistake: 'Treated the pieces as equal', why: '1.5R is right only for two equal masses; here weigh each landing distance by its mass.', misconceptionId: 'plain-average' },
        { value: dropped!, mistake: 'Gave the second piece only the momentum the first one lost', why: 'The second piece had its own share of the shell’s momentum as well: it carries all of it, MV.', misconceptionId: 'own-momentum-dropped' },
      ],
    });
  },
  verify: (q) => {
    const [M, R, m1, m2] = readNumbers(q.prompt);
    // From the top, any horizontal speed V of the shell and fall time t have Vt = R/2; the pieces share the momentum MV.
    const V = 10;
    const t = R! / 2 / V;
    const v2 = (M! * V - m1! * 0) / m2!;
    return near(R! / 2 + v2 * t, q.exact ?? NaN, 1e-9) && near(m1! + m2!, M!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const comTemplates: Template[] = [cmTwo, cmRodLoad, cmHole, cmVelocity, boatWalk, burstRange] as Template[];
