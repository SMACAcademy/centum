import type { CommonError, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, BODY, bodyIn, type BodyId, chosen, ENTRANCE, farFrom, handOk, inertiaBySlices, mcq, meta, near, nt, numeric, PI_HAND, PI_NOTE, printed, readNumbers, sig3, t3, tidy, trigNote } from './kit';

/**
 * Angular velocity, torque, angular momentum and its conservation (concepts `angular-velocity`, `torque`,
 * `angular-momentum`, `angular-momentum-conservation`; reprint 6.5 to 6.7 and 6.12). Every torque and angular momentum
 * names its axis or point, and vector items give their directions with k̂. CBSE items work by hand: sines, cosines and
 * π are printed. No table holds a lab's opening disc (4 kg, 0.5 m, 5 N at 0.4 m; 3 kg, 0.2 m).
 */

// ---------------------------------------------------------------- angular-velocity

const WHEELS = [
  { what: 'A ceiling fan', point: 'a point on a blade', Ns: [150, 180, 240, 300, 360], rs: [0.4, 0.5, 0.6] },
  { what: 'A potter’s wheel', point: 'a speck of clay on the wheel', Ns: [90, 120, 150, 180], rs: [0.1, 0.15, 0.2] },
  { what: 'A grinding wheel', point: 'a point on its rim', Ns: [900, 1200, 1500], rs: [0.08, 0.1, 0.12] },
  { what: 'A merry-go-round', point: 'a wooden horse', Ns: [4, 5, 6, 8], rs: [2.5, 3, 4] },
] as const;
const RIMS: { w: number; N: number; r: number }[] = [];
const rimErrors = (N: number, r: number) => [N * r, (N * r) / 60, (2 * Math.PI * N) / 60];
WHEELS.forEach((wheel, w) => {
  for (const N of wheel.Ns)
    for (const r of wheel.rs) {
      const v = (2 * Math.PI * N * r) / 60;
      // The answer also survives rounding ω to 3 figures on the way, as the working prints it.
      const viaOmega = Number(((2 * PI_HAND * N) / 60).toPrecision(3)) * r;
      if (handOk(v, (2 * PI_HAND * N * r) / 60) && handOk(v, viaOmega) && farFrom(v, rimErrors(N, r))) RIMS.push({ w, N, r });
    }
});

export const rimSpeed: Template<NumericQuestion> = {
  ...meta('rim-speed', 'angular-velocity', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { w, N, r } = rng.pick(RIMS);
    const wheel = WHEELS[w]!;
    const v = (2 * Math.PI * N * r) / 60;
    const [asRad, noTwoPi, omega] = rimErrors(N, r);
    return numeric({
      prompt: `${wheel.what} turns steadily at ${N} revolutions per minute. What is the linear speed of ${wheel.point} ${r} m from the axis, in m/s?`,
      conventions: [PI_NOTE, sig3],
      hand: (2 * PI_HAND * N * r) / 60,
      hints: ['First change revolutions per minute to radians per second: one revolution is 2π rad, one minute is 60 s.', 'Then v = ωr, with r the distance from the axis.'],
      working: [
        { title: 'Angular speed', text: `$\\omega = \\dfrac{2\\pi\\times${N}}{60} = ${t3((2 * PI_HAND * N) / 60)}\\ \\text{rad/s}$` },
        { title: 'Linear speed', text: `$v = \\omega r = ${t3((2 * PI_HAND * N) / 60)}\\times${r}$` },
        { title: 'Answer', text: `$v = ${t3(v)}\\ \\text{m/s}$` },
      ],
      explanation: 'Every point of the body has the same angular speed, but the linear speed grows with the distance from the axis.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: asRad!, mistake: 'Used revolutions per minute as if they were radians per second', why: 'v = ωr needs ω in rad/s: multiply by 2π and divide by 60 first.', key: true, misconceptionId: 'rpm-as-rad' },
        { value: noTwoPi!, mistake: 'Left out the 2π', why: 'N/60 is in revolutions per second; each revolution is 2π radians.', misconceptionId: 'two-pi-dropped' },
        { value: omega!, mistake: 'Gave the angular speed', why: 'That is ω in rad/s; the linear speed is ω times the distance from the axis.', misconceptionId: 'omega-for-v' },
      ],
    });
  },
  verify: (q) => {
    const [N, r] = readNumbers(q.prompt);
    // Circumference covered in one minute, over 60 s; the circle's length is summed from 100 000 short chords.
    const sides = 100000;
    const chord = 2 * r! * Math.sin(Math.PI / sides);
    return near((N! * sides * chord) / 60, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

/** An î, ĵ vector as TeX: -8\hat{i} + 12\hat{j}. */
const texIJ = (x: number, y: number) => {
  const part = (c: number, h: string) => `${Math.abs(c) === 1 ? '' : Math.abs(c)}\\hat{${h}}`;
  return `${x < 0 ? '-' : ''}${part(x, 'i')} ${y < 0 ? '-' : '+'} ${part(y, 'j')}`;
};
/** Reads such a vector back. */
const readIJ = (tex: string): [number, number] => {
  const at = (h: string) => {
    const m = tex.match(new RegExp(`([+-]?)\\s*(\\d*)\\\\hat\\{${h}\\}`));
    return m ? (m[1] === '-' ? -1 : 1) * (m[2] ? Number(m[2]) : 1) : 0;
  };
  return [at('i'), at('j')];
};
const PLACES = [-5, -4, -3, -2, 2, 3, 4, 5] as const;

export const omegaCross: Template<McqQuestion> = {
  ...meta('omega-cross', 'angular-velocity', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const w = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    const x = rng.pick(PLACES);
    const y = rng.pick(PLACES.filter((p) => Math.abs(p) !== Math.abs(x)));
    const option = (a: number, b: number) => `$(${texIJ(a, b)})$ m/s`;
    return mcq(rng, {
      prompt: `A rigid plate turns about the z-axis with angular velocity $\\vec{\\omega} = ${w}\\hat{k}$ rad/s. What is the velocity of the point of the plate whose position vector from the origin is $\\vec{r} = (${texIJ(x, y)})$ m at that instant?`,
      hints: ['v = ω × r, in that order.', 'k̂ × î = ĵ and k̂ × ĵ = −î.'],
      working: [
        { title: 'Formula', text: '$\\vec{v} = \\vec{\\omega}\\times\\vec{r}$' },
        { title: 'Multiply', text: `$(${w}\\hat{k})\\times(${x}\\hat{i}) = ${w * x}\\hat{j}$ and $(${w}\\hat{k})\\times(${y}\\hat{j}) = ${-w * y}\\hat{i}$` },
        { title: 'Answer', text: `$\\vec{v} = (${texIJ(-w * y, w * x)})$ m/s, at right angles to $\\vec{r}$` },
      ],
      explanation: 'The velocity is tangential: its scalar product with the position vector is zero.',
      correct: option(-w * y, w * x),
      errors: [
        { value: option(w * y, -w * x), mistake: 'Multiplied in the wrong order, r × ω', why: 'The vector product changes sign when the order changes: v = ω × r.', key: true, misconceptionId: 'cross-reversed' },
        { value: option(w * x, w * y), mistake: 'Took v along r', why: 'ω times r with no change of direction points along the radius; the velocity must be along the tangent.', misconceptionId: 'v-along-r' },
        { value: option(w * y, w * x), mistake: 'Lost the minus sign of k̂ × ĵ', why: 'k̂ × ĵ = −î, since k̂, ĵ, î is not in cyclic order.', misconceptionId: 'unit-vector-sign' },
      ],
    });
  },
  verify: (q) => {
    const w = Number(q.prompt.match(/omega\} = (-?\d+)\\hat/)![1]);
    const [x, y] = readIJ(q.prompt.match(/\\vec\{r\} = \(([^)]*)\)/)![1]!);
    const [vx, vy] = readIJ(chosen(q));
    // Turn the point through the small angle ω dt and compare with the displacement v dt.
    const dt = 1e-7;
    const a = w * dt;
    const dx = x * Math.cos(a) - y * Math.sin(a) - x;
    const dy = x * Math.sin(a) + y * Math.cos(a) - y;
    return near(dx / dt, vx, 1e-4) && near(dy / dt, vy, 1e-4);
  },
};

// ---------------------------------------------------------------- torque

const SPANNERS: { cm: number; F: number; th: number }[] = [];
for (const cm of [15, 20, 25, 30, 40])
  for (const F of [40, 50, 60, 80, 90, 120, 150])
    for (const th of [30, 35, 40, 50, 60]) {
      const tau = (cm / 100) * F * Math.sin((th * Math.PI) / 180);
      const s = printed('sin', th);
      const c = printed('cos', th);
      if (handOk(tau, (cm / 100) * F * s) && farFrom(tau, [(cm / 100) * F, (cm / 100) * F * c])) SPANNERS.push({ cm, F, th });
    }

export const torqueSpanner: Template<NumericQuestion> = {
  ...meta('torque-spanner', 'torque', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { cm, F, th } = rng.pick(SPANNERS);
    const r = cm / 100;
    const s = printed('sin', th);
    const tau = r * F * Math.sin((th * Math.PI) / 180);
    return numeric({
      prompt: `A mechanic pulls with a force of ${F} N on the end of a spanner, ${cm} cm from the centre of a nut. The pull makes an angle of ${th}° with the length of the spanner. What is the magnitude of the torque about the axis of the nut, in N m?`,
      conventions: [trigNote([['sin', th], ['cos', th]]), sig3],
      hand: r * F * s,
      hints: ['Change the length to metres.', 'τ = rF sin θ, with θ the angle between the spanner and the pull.'],
      working: [
        { title: 'Formula', text: '$\\tau = rF\\sin\\theta$' },
        { title: 'Substitute', text: `$\\tau = ${r}\\times${F}\\times${nt(s)}$` },
        { title: 'Answer', text: `$\\tau = ${t3(tau)}\\ \\text{N m}$` },
      ],
      explanation: 'Only F sin θ, the part of the pull at right angles to the spanner, turns the nut; the part along the spanner points at the axis.',
      exact: tau,
      unit: 'N m',
      errors: [
        { value: r * F, mistake: 'Left out the angle', why: 'rF is the torque only when the pull is at right angles to the spanner; here only F sin θ turns it.', key: true, misconceptionId: 'angle-ignored' },
        { value: r * F * printed('cos', th), mistake: 'Used cos θ instead of sin θ', why: 'F cos θ acts along the spanner, straight through the axis, and has no turning effect.', misconceptionId: 'cos-for-sin' },
      ],
    });
  },
  verify: (q) => {
    const [F, cm, th] = readNumbers(q.prompt);
    // Force times the perpendicular distance of its line of action from the axis, found from two points on that line.
    const P = { x: cm! / 100, y: 0 };
    const Q = { x: P.x + Math.cos((th! * Math.PI) / 180), y: Math.sin((th! * Math.PI) / 180) };
    const arm = Math.abs(P.x * Q.y - Q.x * P.y) / Math.hypot(Q.x - P.x, Q.y - P.y);
    return agrees(q, F! * arm, 1e-9);
  },
};

const PARTS = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] as const;

export const torqueVector: Template<McqQuestion> = {
  ...meta('torque-vector', 'torque', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    for (let tries = 0; tries < 80; tries++) {
      const [x, y, fx, fy] = [rng.pick(PARTS), rng.pick(PARTS), rng.pick(PARTS), rng.pick(PARTS)];
      const tau = x * fy - y * fx;
      const plus = x * fy + y * fx;
      const dot = x * fx + y * fy;
      if (Math.abs(tau) < 3 || [plus, dot].some((v) => Math.abs(v) < 2) || !apart([tau, -tau, plus, dot])) continue;
      const option = (v: number) => `$${v}\\hat{k}$ N m`;
      return mcq(rng, {
        prompt: `A force $\\vec{F} = (${texIJ(fx, fy)})$ N acts on a particle whose position vector from the origin is $\\vec{r} = (${texIJ(x, y)})$ m. What is the torque of the force about the origin?`,
        hints: ['τ = r × F, in that order.', 'For vectors in the xy-plane, τ = (xF_y − yFₓ) k̂.'],
        working: [
          { title: 'Formula', text: '$\\vec{\\tau} = \\vec{r}\\times\\vec{F} = (xF_y - yF_x)\\,\\hat{k}$' },
          { title: 'Substitute', text: `$\\vec{\\tau} = [(${x})(${fy}) - (${y})(${fx})]\\,\\hat{k} = [${x * fy} - (${y * fx})]\\,\\hat{k}$` },
          { title: 'Answer', text: `$\\vec{\\tau} = ${tau}\\hat{k}\\ \\text{N m}$` },
        ],
        explanation: tau > 0 ? 'The torque is along +z: the force tends to turn the particle anticlockwise as seen from the +z side.' : 'The torque is along −z: the force tends to turn the particle clockwise as seen from the +z side.',
        correct: option(tau),
        errors: [
          { value: option(-tau), mistake: 'Multiplied in the wrong order, F × r', why: 'Torque is r × F; changing the order changes the sign.', key: true, misconceptionId: 'torque-reversed' },
          { value: option(plus), mistake: 'Added the two products', why: 'ĵ × î = −k̂, so the second product is subtracted: xF_y − yFₓ.', misconceptionId: 'cross-sign' },
          { value: option(dot), mistake: 'Used the scalar product', why: 'xFₓ + yF_y is r·F, a scalar; torque is the vector product.', misconceptionId: 'dot-for-cross' },
        ],
      });
    }
    return null;
  },
  verify: (q) => {
    const [x, y] = readIJ(q.prompt.match(/\\vec\{r\} = \(([^)]*)\)/)![1]!);
    const [fx, fy] = readIJ(q.prompt.match(/\\vec\{F\} = \(([^)]*)\)/)![1]!);
    // rF sin(φ_F − φ_r), with the two directions as polar angles.
    const tau = Math.hypot(x, y) * Math.hypot(fx, fy) * Math.sin(Math.atan2(fy, fx) - Math.atan2(y, x));
    return near(tau, Number(chosen(q).match(/-?\d+/)![0]), 1e-9);
  },
};

// ---------------------------------------------------------------- angular-momentum

const RIDES: { m: number; v: number; r: number; th: number }[] = [];
for (const m of [60, 70, 75, 80, 90])
  for (const v of [4, 5, 6, 8])
    for (const r of [8, 10, 12, 15, 20])
      for (const th of [25, 30, 35, 40, 50, 60]) {
        const L = m * v * r * Math.sin((th * Math.PI) / 180);
        if (m * v * r >= 9900) continue;
        if (handOk(L, m * v * r * printed('sin', th)) && farFrom(L, [m * v * r, m * v * r * printed('cos', th), m * v])) RIDES.push({ m, v, r, th });
      }

export const lParticle: Template<NumericQuestion> = {
  ...meta('l-particle', 'angular-momentum', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, v, r, th } = rng.pick(RIDES);
    const s = printed('sin', th);
    const L = m * v * r * Math.sin((th * Math.PI) / 180);
    return numeric({
      prompt: `A cyclist and cycle, of total mass ${m} kg, move along a straight road at a steady ${v} m/s. A post stands beside the road. At one instant the line from the post to the cyclist is ${r} m long and makes an angle of ${th}° with the road. Treating the cyclist and cycle as a particle, what is the magnitude of their angular momentum about the post, in kg m²/s?`,
      conventions: [trigNote([['sin', th], ['cos', th]]), sig3],
      hand: m * v * r * s,
      hints: ['l = r × p, so its size is rp sin θ, with θ the angle between r and the velocity.', 'r sin θ is the perpendicular distance of the road from the post.'],
      working: [
        { title: 'Formula', text: '$l = rp\\sin\\theta = mvr\\sin\\theta$' },
        { title: 'Substitute', text: `$l = ${m}\\times${v}\\times${r}\\times${nt(s)}$` },
        { title: 'Answer', text: `$l = ${t3(L)}\\ \\text{kg m}^2\\text{/s}$` },
      ],
      explanation: 'As the cyclist moves on, r and θ both change, but r sin θ, the distance of the road from the post, does not: the angular momentum stays the same.',
      exact: L,
      unit: 'kg m²/s',
      errors: [
        { value: m * v * r, mistake: 'Left out the angle', why: 'mvr holds only when the velocity is at right angles to r; here only r sin θ counts.', key: true, misconceptionId: 'distance-not-perpendicular' },
        { value: m * v * r * printed('cos', th), mistake: 'Used cos θ instead of sin θ', why: 'r cos θ is the distance along the road; the perpendicular distance is r sin θ.', misconceptionId: 'cos-for-sin' },
        { value: m * v, mistake: 'Gave the linear momentum', why: 'mv is p; the angular momentum about the post is p times the perpendicular distance.', misconceptionId: 'p-for-l' },
      ],
    });
  },
  verify: (q) => {
    const [m, v, r, th] = readNumbers(q.prompt);
    // Twice the mass times the rate at which the line from the post sweeps out area (shoelace over a short time).
    const a = { x: r! * Math.cos((th! * Math.PI) / 180), y: r! * Math.sin((th! * Math.PI) / 180) };
    const dt = 1e-3;
    const b = { x: a.x + v! * dt, y: a.y };
    const area = Math.abs(a.x * b.y - b.x * a.y) / 2;
    return near((2 * m! * area) / dt, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const SPINNERS: { body: BodyId; M: number; R: number; w: number }[] = [];
const spinErrors = (f: number, M: number, R: number, w: number) => [0.5 * f * M * R * R * w * w, M * R * R * w, f * M * R * w];
for (const body of ['disc', 'solid-cylinder', 'sphere'] as const)
  for (const M of [3, 4, 5, 6, 8])
    for (const R of [0.1, 0.2, 0.3, 0.4])
      for (const w of [5, 8, 12, 15, 20, 30]) {
        const f = BODY[body].factor;
        const L = f * M * R * R * w;
        // The axes lab opens on a 3 kg disc of radius 0.2 m and shows its moment of inertia.
        if (body === 'disc' && M === 3 && R === 0.2) continue;
        if (L >= 0.1 && tidy(L, 4) && handOk(L) && farFrom(L, spinErrors(f, M, R, w))) SPINNERS.push({ body, M, R, w });
      }

export const lSpin: Template<NumericQuestion> = {
  ...meta('l-spin', 'angular-momentum-conservation', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { body, M, R, w } = rng.pick(SPINNERS);
    const b = BODY[body];
    const I = b.factor * M * R * R;
    const L = I * w;
    const [energy, noFactor, noSquare] = spinErrors(b.factor, M, R, w);
    return numeric({
      prompt: `A ${b.name} of mass ${M} kg and radius ${R} m turns at ${w} rad/s about ${b.axis}. What is the magnitude of its angular momentum about this axis, in kg m²/s?`,
      conventions: [`About this axis the moment of inertia is I = ${b.text}.`, sig3],
      hints: ['Find the moment of inertia about the axis first.', 'For a body turning about an axis of symmetry, L = Iω.'],
      working: [
        { title: 'Moment of inertia', text: `$I = ${b.tex} = ${nt(b.factor, 2)}\\times${M}\\times${R}^2 = ${nt(I, 5)}\\ \\text{kg m}^2$` },
        { title: 'Angular momentum', text: `$L = I\\omega = ${nt(I, 5)}\\times${w}$` },
        { title: 'Answer', text: `$L = ${t3(L)}\\ \\text{kg m}^2\\text{/s}$` },
      ],
      explanation: 'L = Iω is the rotational partner of p = mv.',
      exact: L,
      unit: 'kg m²/s',
      errors: [
        { value: energy!, mistake: 'Worked out the kinetic energy', why: '½Iω² is the kinetic energy of rotation, in joules; the angular momentum is Iω.', key: true, misconceptionId: 'energy-for-l' },
        { value: noFactor!, mistake: 'Left out the number in front of MR²', why: `MR² holds for a ring; for this body I = ${b.text}, because much of its mass is nearer the axis.`, misconceptionId: 'factor-dropped' },
        { value: noSquare!, mistake: 'Did not square the radius', why: 'The moment of inertia depends on the square of the distance from the axis.', misconceptionId: 'radius-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [M, R, w] = readNumbers(q.prompt);
    // Σ r (v dm) over thin slices, with v = ωr.
    return near(w! * inertiaBySlices(bodyIn(q.prompt), M!, R!), q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- angular-momentum-conservation

type Arms = { I1: number; I2: number; n1: number };
const ARMS: Arms[] = [];
const armErrors = ({ I1, I2, n1 }: Arms) => [(n1 * I2) / I1, n1 * Math.sqrt(I1 / I2), n1];
for (const I1 of [1.2, 1.5, 2, 2.4, 2.5, 3, 3.6, 4, 4.5, 5])
  for (const I2 of [1.2, 1.5, 2, 2.4, 2.5, 3, 3.6, 4, 4.5, 5])
    for (const n1 of [0.6, 0.8, 1, 1.2, 1.8, 2, 2.5]) {
      const n2 = (I1 * n1) / I2;
      if (I1 === I2 || I1 / I2 > 3.5 || I2 / I1 > 3.5) continue;
      if (tidy(n2, 3) && handOk(n2) && farFrom(n2, armErrors({ I1, I2, n1 }))) ARMS.push({ I1, I2, n1 });
    }

export const armsIn: Template<NumericQuestion> = {
  ...meta('arms-in', 'angular-momentum-conservation', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const c = rng.pick(ARMS);
    const { I1, I2, n1 } = c;
    const n2 = (I1 * n1) / I2;
    const pulls = I2 < I1;
    const [inverted, energy, same] = armErrors(c);
    return numeric({
      prompt: `A skater spins on smooth ice at ${n1} ${n1 === 1 ? 'revolution' : 'revolutions'} per second about a vertical axis, with a moment of inertia of ${I1} kg m² about it. The skater then ${pulls ? 'pulls both arms in' : 'stretches both arms out'}, changing the moment of inertia to ${I2} kg m². At how many revolutions per second does the skater now spin?`,
      hints: ['No external torque acts about the vertical axis, so Iω does not change.', 'I₁ω₁ = I₂ω₂; revolutions per second may be used on both sides.'],
      working: [
        { title: 'Conserve L', text: '$I_1\\omega_1 = I_2\\omega_2$' },
        { title: 'Substitute', text: `$\\omega_2 = \\dfrac{${I1}\\times${n1}}{${I2}}$` },
        { title: 'Answer', text: `$\\omega_2 = ${t3(n2)}\\ \\text{rev/s}$` },
      ],
      explanation: pulls ? 'With the arms in, the moment of inertia is smaller, so the skater spins faster.' : 'With the arms out, the moment of inertia is larger, so the skater spins more slowly.',
      exact: n2,
      unit: 'rev/s',
      errors: [
        { value: inverted!, mistake: 'Turned the ratio of the moments of inertia upside down', why: 'With Iω fixed, a smaller I goes with a larger ω: ω₂ = ω₁ × I₁/I₂.', key: true, misconceptionId: 'inertia-inverted' },
        { value: energy!, mistake: 'Kept the kinetic energy the same', why: 'Moving the arms takes or gives work, so ½Iω² changes; it is Iω that stays the same.', misconceptionId: 'ke-conserved' },
        { value: same!, mistake: 'Kept the angular speed the same', why: 'With no external torque it is Iω, not ω, that stays the same.', misconceptionId: 'omega-unchanged' },
      ],
    });
  },
  verify: (q) => {
    const [n1, I1, I2] = readNumbers(q.prompt);
    // Change I in 20 000 small steps; at each step dω = −ω dI/I (from d(Iω) = 0), by the midpoint rule.
    const steps = 20000;
    const dI = (I2! - I1!) / steps;
    let w = n1!;
    for (let k = 0; k < steps; k++) {
      const I = I1! + (k + 0.5) * dI;
      w = (w * (1 - dI / (2 * I))) / (1 + dI / (2 * I));
    }
    return near(w, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

type Drop = { I1: number; I2: number; w: number };
const DROPS: Drop[] = [];
const dropErrors = ({ I1, I2, w }: Drop) => [w * Math.sqrt(I1 / (I1 + I2)), (I1 * w) / I2, w / 2];
for (const I1 of [0.03, 0.04, 0.05, 0.06, 0.08, 0.12])
  for (const I2 of [0.02, 0.03, 0.04, 0.06, 0.12])
    for (const w of [12, 14, 15, 18, 20, 24, 36, 40]) {
      const x = (I1 * w) / (I1 + I2);
      if (tidy(x, 3) && handOk(x) && farFrom(x, dropErrors({ I1, I2, w }))) DROPS.push({ I1, I2, w });
    }

export const discDrop: Template<NumericQuestion> = {
  ...meta('disc-drop', 'angular-momentum-conservation', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const c = rng.pick(DROPS);
    const { I1, I2, w } = c;
    const x = (I1 * w) / (I1 + I2);
    const [energy, second, half] = dropErrors(c);
    return numeric({
      prompt: `A disc turns freely at ${w} rad/s about a smooth vertical axle through its centre; its moment of inertia about the axle is ${I1} kg m². A second disc, at rest and of moment of inertia ${I2} kg m² about the same axle, is lowered gently onto it. Rubbing soon makes the two turn together. What is their common angular speed, in rad/s?`,
      hints: ['The rubbing torques are internal to the pair, so the total angular momentum about the axle does not change.', 'I₁ω = (I₁ + I₂)ω′.'],
      working: [
        { title: 'Conserve L', text: `$I_1\\omega = (I_1 + I_2)\\,\\omega'$` },
        { title: 'Substitute', text: `$\\omega' = \\dfrac{${I1}\\times${w}}{${I1} + ${I2}} = \\dfrac{${nt(I1 * w, 4)}}{${nt(I1 + I2, 3)}}$` },
        { title: 'Answer', text: `$\\omega' = ${t3(x)}\\ \\text{rad/s}$` },
      ],
      explanation: 'This is the turning version of two bodies that stick together in a collision: some kinetic energy becomes heat while they rub.',
      exact: x,
      unit: 'rad/s',
      errors: [
        { value: energy!, mistake: 'Kept the kinetic energy the same', why: 'The discs rub until they turn together, so some kinetic energy becomes heat; only Iω is conserved.', key: true, misconceptionId: 'ke-conserved' },
        { value: second!, mistake: 'Gave all the angular momentum to the second disc', why: 'Both discs turn afterwards, so divide by I₁ + I₂.', misconceptionId: 'one-body-only' },
        { value: half!, mistake: 'Shared the angular speed equally', why: 'Half the speed would be right only for two discs with equal moments of inertia.', misconceptionId: 'speed-shared' },
      ],
    });
  },
  verify: (q) => {
    const [w, I1, I2] = readNumbers(q.prompt);
    // Let a constant rubbing torque act both ways until the two angular speeds meet.
    const tau = 1e-3;
    const t = w! / (tau / I1! + tau / I2!);
    const first = w! - (tau / I1!) * t;
    const second = (tau / I2!) * t;
    return near(first, second, 1e-9) && near(second, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

type Pull = { I1: number; I2: number; w: number };
const PULLS: Pull[] = [];
const pullErrors = ({ I1, I2, w }: Pull) => {
  const w2 = (I1 * w) / I2;
  return [0, 0.5 * I2 * w2 * w2, 0.5 * I1 * (w2 * w2 - w * w)];
};
for (const I1 of [2, 2.5, 3, 3.6, 4, 4.5, 5])
  for (const I2 of [1, 1.2, 1.5, 1.8, 2, 2.5])
    for (const w of [2, 3, 4, 5, 6]) {
      if (I2 >= I1 || I1 / I2 > 3) continue;
      const w2 = (I1 * w) / I2;
      const gain = 0.5 * I2 * w2 * w2 - 0.5 * I1 * w * w;
      if (tidy(w2, 2) && tidy(gain, 2) && handOk(gain) && farFrom(gain, pullErrors({ I1, I2, w }))) PULLS.push({ I1, I2, w });
    }

export const armsWork: Template<NumericQuestion> = {
  ...meta('arms-work', 'angular-momentum-conservation', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const c = rng.pick(PULLS);
    const { I1, I2, w } = c;
    const w2 = (I1 * w) / I2;
    const K1 = 0.5 * I1 * w * w;
    const K2 = 0.5 * I2 * w2 * w2;
    const [zero, final, fixed] = pullErrors(c);
    return numeric({
      prompt: `A student sits on a swivel chair that turns without friction about a vertical axis at ${w} rad/s, holding a dumb-bell in each outstretched hand. The moment of inertia of everything that turns is ${I1} kg m² about this axis. When the dumb-bells are pulled in, it falls to ${I2} kg m². By how much does the kinetic energy of rotation increase, in J?`,
      hints: ['Find the new angular speed from I₁ω₁ = I₂ω₂.', 'Then compare ½I₁ω₁² with ½I₂ω₂².'],
      working: [
        { title: 'New angular speed', text: `$\\omega_2 = \\dfrac{I_1\\omega_1}{I_2} = \\dfrac{${I1}\\times${w}}{${I2}} = ${nt(w2, 3)}\\ \\text{rad/s}$` },
        { title: 'Energies', text: `$K_1 = \\tfrac{1}{2}\\times${I1}\\times${w}^2 = ${nt(K1, 3)}$ J; $\\;K_2 = \\tfrac{1}{2}\\times${I2}\\times${nt(w2, 3)}^2 = ${nt(K2, 3)}$ J` },
        { title: 'Answer', text: `$K_2 - K_1 = ${t3(K2 - K1)}\\ \\text{J}$` },
      ],
      explanation: 'The extra energy is the work the student’s arms do in pulling the dumb-bells inwards.',
      exact: K2 - K1,
      unit: 'J',
      errors: [
        { value: zero!, mistake: 'Thought the kinetic energy is conserved too', why: 'Only the angular momentum is conserved; the arms do work as they pull the dumb-bells in.', key: true, misconceptionId: 'ke-conserved' },
        { value: final!, mistake: 'Gave the final kinetic energy', why: 'That is ½I₂ω₂²; the increase is what is left after taking away the kinetic energy at the start.', misconceptionId: 'final-for-gain' },
        { value: fixed!, mistake: 'Used the old moment of inertia with the new angular speed', why: 'After the pull the moment of inertia is I₂, so the final energy is ½I₂ω₂².', misconceptionId: 'inertia-unchanged' },
      ],
    });
  },
  verify: (q) => {
    const [w, I1, I2] = readNumbers(q.prompt);
    // With L fixed, the work done in shrinking I is −∫ ½(L/I)² dI, summed over small steps.
    const L = I1! * w!;
    const steps = 20000;
    const dI = (I2! - I1!) / steps;
    let W = 0;
    for (let k = 0; k < steps; k++) W -= 0.5 * (L / (I1! + (k + 0.5) * dI)) ** 2 * dI;
    return near(W, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

type Jump = { m: number; v: number; R: number; I: number };
const JUMPS: Jump[] = [];
const jumpErrors = ({ m, v, R, I }: Jump) => [(m * v * R) / I, (m * v) / (I + m * R * R), Math.sqrt((m * v * v) / (I + m * R * R))];
for (const m of [30, 35, 40, 45, 50])
  for (const v of [2, 2.5, 3, 4])
    for (const R of [1.5, 2, 2.5])
      for (const I of [150, 180, 200, 240, 250, 300, 340, 400, 450]) {
        const w = (m * v * R) / (I + m * R * R);
        if (tidy(w, 3) && handOk(w) && farFrom(w, jumpErrors({ m, v, R, I }))) JUMPS.push({ m, v, R, I });
      }

export const childJump: Template<NumericQuestion> = {
  ...meta('child-jump', 'angular-momentum-conservation', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const c = rng.pick(JUMPS) as Jump;
    const { m, v, R, I } = c;
    const w = (m * v * R) / (I + m * R * R);
    const [noRider, noRadius, energy] = jumpErrors(c);
    const errors: CommonError<number>[] = [
      { value: noRider!, mistake: 'Left the child out of the final moment of inertia', why: 'The child turns with the platform at its rim and adds mR² to its moment of inertia.', key: true, misconceptionId: 'rider-inertia-ignored' },
      { value: noRadius!, mistake: 'Used the child’s linear momentum', why: 'About the axis the running child has angular momentum mvR, not mv.', misconceptionId: 'linear-momentum-used' },
      { value: energy!, mistake: 'Kept the kinetic energy the same', why: 'The child and the platform end up moving together, as in a perfectly inelastic collision: kinetic energy is lost.', misconceptionId: 'ke-conserved' },
    ];
    return numeric({
      prompt: `A merry-go-round platform of radius ${R} m, at rest, can turn freely about a vertical axle through its centre; its moment of inertia about the axle is ${I} kg m². A child of mass ${m} kg runs at ${v} m/s along a tangent to the rim and jumps on at the rim. Treating the child as a particle, at what angular speed do they turn together, in rad/s?`,
      hints: ['About the axle no external torque acts, so the angular momentum of child and platform is conserved.', 'Before: mvR. After: (I + mR²)ω.'],
      working: [
        { title: 'Conserve L about the axle', text: '$mvR = (I + mR^2)\\,\\omega$' },
        { title: 'Substitute', text: `$\\omega = \\dfrac{${m}\\times${v}\\times${R}}{${I} + ${m}\\times${R}^2} = \\dfrac{${nt(m * v * R)}}{${nt(I + m * R * R)}}$` },
        { title: 'Answer', text: `$\\omega = ${t3(w)}\\ \\text{rad/s}$` },
      ],
      explanation: 'The axle pushes on the platform during the jump, so linear momentum is not conserved, but that push has no torque about the axle.',
      exact: w,
      unit: 'rad/s',
      errors,
    });
  },
  verify: (q) => {
    const [R, I, m, v] = readNumbers(q.prompt);
    // A constant push at the rim slows the child and spins the platform up until the rim keeps pace with the child.
    const F = 100;
    const t = v! / (F / m! + (F * R! * R!) / I!);
    const w = ((F * R!) / I!) * t;
    return near(v! - (F / m!) * t, w * R!, 1e-9) && near(w, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const torqueTemplates: Template[] = [rimSpeed, omegaCross, torqueSpanner, torqueVector, lParticle] as Template[];
export const conservationTemplates: Template[] = [lSpin, armsIn, discDrop, armsWork, childJump] as Template[];
