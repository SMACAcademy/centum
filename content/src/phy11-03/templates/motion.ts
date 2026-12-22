import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, farFrom, meta, n, numeric, readVectors, t3, texVector } from './kit';

/**
 * Motion in a plane (concepts `plane-kinematics`, `constant-acceleration`; reprint 3.7, 3.8). `verify` reads the
 * motion back from the prompt and re-solves it numerically: a velocity as the slope of the position over a tiny
 * interval either side of the instant, and a displacement by stepping the velocity through time.
 */

const COEFF = [0.5, 1.5, 2, 2.5, 3, 4] as const;

/** The position laws printed as “x = 1.5t² and y = 4t”: each axis, its coefficient and its power of t. */
const laws = (prompt: string) => {
  const out: Record<string, { c: number; p: number }> = {};
  for (const m of prompt.matchAll(/([xy]) = (\d+(?:\.\d+)?)t(²?)/g)) out[m[1]!] = { c: Number(m[2]), p: m[3] ? 2 : 1 };
  return out;
};

const whole = (x: number) => x > 0 && Math.abs(x - Math.round(x)) < 1e-9;

/** Laws x = pt², y = qt (or swapped) and an instant t whose speed √((2pt)² + q²) is a whole number (Ruling 3). */
const DRONE = COEFF.flatMap((p) =>
  [1, 2, 3, 4].flatMap((t) =>
    [3, 4, 5, 6, 8, 9, 12, 15]
      .filter((q) => whole(Math.hypot(2 * p * t, q)) && farFrom(Math.hypot(2 * p * t, q), [Math.hypot(p * t, q), 2 * p * t + q, Math.hypot(p * t * t, q * t)]))
      .map((q) => ({ p, q, t })),
  ),
);

export const velocityFromPosition: Template<NumericQuestion> = {
  ...meta('velocity-from-position', 'plane-kinematics', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { p, q, t } = rng.pick(DRONE);
    const squareOnX = rng.bool();
    const vSq = 2 * p * t;
    const speed = Math.hypot(vSq, q);
    const [xLaw, yLaw] = squareOnX ? [`${n(p)}t²`, `${q}t`] : [`${q}t`, `${n(p)}t²`];
    const [vxTex, vyTex] = squareOnX ? [`2(${n(p)})(${t})`, `${q}`] : [`${q}`, `2(${n(p)})(${t})`];
    return numeric({
      prompt: `The position of a drone flying over a field is given by x = ${xLaw} and y = ${yLaw}, with x and y in metres and t in seconds. What is the drone’s speed at t = ${t} s, in m/s?`,
      hints: ['Differentiate each coordinate: v_x = dx/dt and v_y = dy/dt.', 'The speed is the magnitude √(v_x² + v_y²).'],
      working: [
        { title: 'Components', text: `$v_x = \\dfrac{dx}{dt} = ${vxTex} = ${squareOnX ? n(vSq) : q}\\ \\text{m/s},\\quad v_y = \\dfrac{dy}{dt} = ${vyTex} = ${squareOnX ? q : n(vSq)}\\ \\text{m/s}$` },
        { title: 'Magnitude', text: `$v = \\sqrt{v_x^2 + v_y^2} = \\sqrt{${n(vSq)}^2 + ${q}^2}$` },
        { title: 'Answer', text: `$v = ${t3(speed)}\\ \\text{m/s}$` },
      ],
      explanation: 'The velocity at an instant is the rate of change of position at that instant, found coordinate by coordinate.',
      exact: speed,
      unit: 'm/s',
      errors: [
        { value: Math.hypot(p * t, q), mistake: 'Differentiated t² as t', why: 'd(t²)/dt = 2t, so the squared coordinate’s velocity is 2pt.', key: true, misconceptionId: 'derivative-slip' },
        { value: vSq + q, mistake: 'Added the two velocity components', why: 'v_x and v_y are at right angles: combine them with Pythagoras.', misconceptionId: 'components-added' },
        { value: Math.hypot(p * t * t, q * t), mistake: 'Gave the distance from the origin', why: 'That is the size of the position vector, not of the velocity.', misconceptionId: 'position-for-velocity' },
      ],
    });
  },
  verify: (q) => {
    const law = laws(q.prompt);
    const t = Number(q.prompt.match(/at t = (\d+(?:\.\d+)?) s/)![1]);
    const pos = (axis: string, time: number) => law[axis]!.c * time ** law[axis]!.p;
    const h = 1e-5;
    const vx = (pos('x', t + h) - pos('x', t - h)) / (2 * h);
    const vy = (pos('y', t + h) - pos('y', t - h)) / (2 * h);
    return agrees(q, Math.hypot(vx, vy), 1e-6);
  },
};

const U = [-4, -3, -2, 2, 3, 4, 5, 6] as const;
const ACC = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2] as const;

type Plane = { i: number; j: number };
/** Every u, a and t whose result (v = u + at, or r = ut + ½at²) has two non-zero components and a whole-number size (Ruling 3). */
const motions = (result: (u: Plane, a: Plane, t: number) => Plane, mistakes: (u: Plane, a: Plane, t: number) => number[]) => {
  const out: { u: Plane; a: Plane; t: number }[] = [];
  for (const ui of U) for (const uj of U) for (const ai of ACC) for (const aj of ACC) for (const t of [2, 3, 4, 5, 6]) {
    const u = { i: ui, j: uj };
    const a = { i: ai, j: aj };
    const r = result(u, a, t);
    const size = Math.hypot(r.i, r.j);
    // Ruling 6: u and a along one line make |u| + |a|t the right answer too, so such a set is left out.
    if (r.i !== 0 && r.j !== 0 && whole(size) && farFrom(size, mistakes(u, a, t))) out.push({ u, a, t });
  }
  return out;
};
const WHOLE_SPEED = motions(
  (u, a, t) => ({ i: u.i + a.i * t, j: u.j + a.j * t }),
  (u, a, t) => [Math.hypot(u.i, u.j) + Math.hypot(a.i, a.j) * t, Math.abs(u.i + a.i * t) + Math.abs(u.j + a.j * t), Math.hypot(u.i + a.j * t, u.j + a.i * t)],
);
const WHOLE_DISTANCE = motions(
  (u, a, t) => ({ i: u.i * t + 0.5 * a.i * t * t, j: u.j * t + 0.5 * a.j * t * t }),
  (u, a, t) => [Math.hypot(u.i * t + a.i * t * t, u.j * t + a.j * t * t), Math.hypot(u.i, u.j) * t + 0.5 * Math.hypot(a.i, a.j) * t * t],
);

/** Steps v = u + a t forward from 0 to t and returns the velocity and the displacement (trapezium rule, exact here). */
const step = (u: { i: number; j: number }, a: { i: number; j: number }, time: number) => {
  const N = 2000;
  const dt = time / N;
  let vx = u.i;
  let vy = u.j;
  let x = 0;
  let y = 0;
  for (let k = 0; k < N; k++) {
    const nx = vx + a.i * dt;
    const ny = vy + a.j * dt;
    x += ((vx + nx) / 2) * dt;
    y += ((vy + ny) / 2) * dt;
    vx = nx;
    vy = ny;
  }
  return { vx, vy, x, y };
};

export const constantAccelVelocity: Template<NumericQuestion> = {
  ...meta('accel-velocity', 'constant-acceleration', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { u, a, t } = rng.pick(WHOLE_SPEED);
    const v = { i: u.i + a.i * t, j: u.j + a.j * t };
    const speed = Math.hypot(v.i, v.j);
    return numeric({
      prompt: `A puck on a smooth, flat ice rink has velocity $\\vec{u} = ${texVector(u)}$ (in m/s) at t = 0, and a steady push gives it a constant acceleration $\\vec{a} = ${texVector(a)}$ (in m/s²). What is its speed after ${t} s, in m/s?`,
      hints: ['Use v = u + a t for each component separately.', 'Then find the magnitude of v.'],
      working: [
        { title: 'Components', text: `$v_x = ${u.i} + (${a.i})(${t}) = ${n(v.i)},\\quad v_y = ${u.j} + (${a.j})(${t}) = ${n(v.j)}$ (m/s)` },
        { title: 'Magnitude', text: `$v = \\sqrt{(${n(v.i)})^2 + (${n(v.j)})^2}$` },
        { title: 'Answer', text: `$v = ${t3(speed)}\\ \\text{m/s}$` },
      ],
      explanation: 'With constant acceleration each component changes on its own, like a straight-line motion; the shared clock joins them.',
      exact: speed,
      unit: 'm/s',
      errors: [
        { value: Math.hypot(u.i, u.j) + Math.hypot(a.i, a.j) * t, mistake: 'Added |u| and |a|t as numbers', why: 'u and a point different ways: add them as vectors, component by component.', key: true, misconceptionId: 'added-magnitudes' },
        { value: Math.abs(v.i) + Math.abs(v.j), mistake: 'Added the two components of v', why: 'The components are at right angles: use Pythagoras.', misconceptionId: 'components-added' },
        { value: Math.hypot(u.i + a.j * t, u.j + a.i * t), mistake: 'Paired each velocity component with the other acceleration component', why: 'The x-acceleration changes only v_x, and the y-acceleration only v_y.', misconceptionId: 'components-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [u, a] = readVectors(q.prompt);
    const t = Number(q.prompt.match(/after (\d+(?:\.\d+)?) s/)![1]);
    const s = step(u!, a!, t);
    return agrees(q, Math.hypot(s.vx, s.vy), 1e-6);
  },
};

export const constantAccelDisplacement: Template<NumericQuestion> = {
  ...meta('accel-displacement', 'constant-acceleration', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { u, a, t } = rng.pick(WHOLE_DISTANCE);
    const r = { i: u.i * t + 0.5 * a.i * t * t, j: u.j * t + 0.5 * a.j * t * t };
    const d = Math.hypot(r.i, r.j);
    return numeric({
      prompt: `A model boat on a still pond starts from a buoy with velocity $\\vec{u} = ${texVector(u)}$ (in m/s), and its motor gives it a constant acceleration $\\vec{a} = ${texVector(a)}$ (in m/s²). How far is it from the buoy after ${t} s, in m?`,
      hints: ['Use r = u t + ½ a t² for each component.', 'The distance is the magnitude of r.'],
      working: [
        { title: 'Formula', text: '$\\vec{r} = \\vec{u}t + \\tfrac{1}{2}\\vec{a}t^2$, component by component' },
        { title: 'Components', text: `$x = (${u.i})(${t}) + \\tfrac{1}{2}(${a.i})(${t})^2 = ${n(r.i)},\\quad y = (${u.j})(${t}) + \\tfrac{1}{2}(${a.j})(${t})^2 = ${n(r.j)}$ (m)` },
        { title: 'Answer', text: `$r = \\sqrt{(${n(r.i)})^2 + (${n(r.j)})^2} = ${t3(d)}\\ \\text{m}$` },
      ],
      explanation: 'The displacement is found as a vector first; only then is its size taken.',
      exact: d,
      unit: 'm',
      errors: [
        { value: Math.hypot(u.i * t + a.i * t * t, u.j * t + a.j * t * t), mistake: 'Left out the ½ in ½ a t²', why: 'The displacement under constant acceleration is u t + ½ a t².', key: true, misconceptionId: 'half-slip' },
        { value: Math.hypot(u.i, u.j) * t + 0.5 * Math.hypot(a.i, a.j) * t * t, mistake: 'Added |u|t and ½|a|t² as numbers', why: 'u t and ½ a t² point different ways: add them as vectors.', misconceptionId: 'added-magnitudes' },
      ],
    });
  },
  verify: (q) => {
    const [u, a] = readVectors(q.prompt);
    const t = Number(q.prompt.match(/after (\d+(?:\.\d+)?) s/)![1]);
    const s = step(u!, a!, t);
    return agrees(q, Math.hypot(s.x, s.y), 1e-6);
  },
};

export const motionTemplates: Template[] = [velocityFromPosition, constantAccelVelocity, constantAccelDisplacement] as Template[];
