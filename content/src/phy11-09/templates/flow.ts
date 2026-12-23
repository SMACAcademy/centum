import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, ENTRANCE, farFrom, g, g_NOTE, given, gOf, handOk, IDEAL, meta, near, nt, numeric, readNumbers, sci, sciTex, sig3, t3, tidy, WATER, WATER_NOTE } from './kit';

/**
 * Fluids in motion (reprint 9.3 and 9.4): the equation of continuity, Bernoulli's equation and its uses. Every item says
 * that the flow is steady and the viscosity ignored, whether a pressure is absolute, and that a hole is small in a wide
 * tank. The Venturi tube and the range of a jet are entrance forms. No table holds a case, or the ratio of a case, that a
 * lesson, a check, a card or a hand-written question works: diameters as 3 : 2, a shower that makes the water 5 times as
 * fast, speeds of 2 and 4 m/s in a level pipe, a hole 22.5 cm or 8.1 m below the surface, a jet from 0.9 m below the
 * surface and 1.6 m above the floor, a Venturi tube with areas as 4 : 1, air at 80 and 70 m/s round a wing. Nor
 * does one hold a default or preset case of the labs: water at 0.8 or 1 m/s before a throat of a half or a third of the
 * area, and water 1 m deep in a tank on the ground.
 */

// ---------------------------------------------------------------- continuity

const PIPES: { D: number; d: number; v: number }[] = [];
for (const [D, d] of [[4, 2], [5, 2], [5, 2.5], [6, 2], [6, 3], [8, 4], [10, 4], [10, 5], [3, 1], [2.5, 1], [2, 4], [2, 5], [4, 8], [3, 6], [4, 5], [5, 4]] as const)
  for (const v of [0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 3, 4, 5]) {
    const w = v * (D / d) ** 2;
    if (w >= 0.2 && w <= 9 && tidy(w, 3) && handOk(w)) PIPES.push({ D, d, v });
  }

export const pipeSpeed: Template<NumericQuestion> = {
  ...meta('pipe-speed', 'continuity', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { D, d, v } = rng.pick(PIPES);
    const w = v * (D / d) ** 2;
    return numeric({
      prompt: `Water fills a pipe and flows steadily through it. In one part the inner diameter is ${D} cm and the speed of the water is ${v} m/s. In the next part the inner diameter is ${d} cm. What is the speed of the water there, in m/s?`,
      conventions: ['Water cannot be compressed. Use the average speed over a section of the pipe.', sig3],
      hints: ['The same volume passes each section in every second: A₁v₁ = A₂v₂.', 'The area goes as the square of the diameter.'],
      working: [
        { title: 'Continuity', text: `$v_2 = v_1\\dfrac{A_1}{A_2} = v_1\\left(\\dfrac{d_1}{d_2}\\right)^2 = ${v}\\times\\left(\\dfrac{${D}}{${d}}\\right)^2$` },
        { title: 'Answer', text: `$${v}\\times${nt((D / d) ** 2, 4)} = ${t3(w)}$ m/s` },
      ],
      explanation: D > d ? 'In the narrow part the same volume must hurry through.' : 'In the wide part the same volume can take its time.',
      exact: w,
      unit: 'm/s',
      errors: [
        { value: (v * D) / d, mistake: 'Used the ratio of the diameters', why: 'The speed goes as 1/area, and the area goes as the square of the diameter.', key: true, misconceptionId: 'area-not-squared' },
        { value: v * (d / D) ** 2, mistake: 'Turned the ratio of the areas upside down', why: 'The product Av stays the same: the smaller area has the larger speed.', misconceptionId: 'continuity-inverted' },
        { value: v, mistake: 'Kept the same speed', why: 'It is the volume in each second that stays the same, not the speed.', misconceptionId: 'speed-same-everywhere' },
      ],
    });
  },
  verify: (q) => {
    const [D, v, d] = readNumbers(q.prompt);
    // Volume in one second through each section, the section added up from 500 rings.
    const volume = (diameter: number, speed: number) => {
      let sum = 0;
      const R = diameter / 200;
      for (let k = 0; k < 500; k++) sum += 2 * Math.PI * ((k + 0.5) / 500) * R * (R / 500) * speed;
      return sum;
    };
    return near(volume(D!, v!), volume(d!, q.exact ?? NaN), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const SHOWERS: { D: number; N: number; d: number; v: number }[] = [];
const showerErrors = (D: number, N: number, d: number, v: number) => [v * ((D * 10) / d) ** 2, (v * D * 10) / (N * d)];
for (const D of [1.5, 1.8, 2, 2.4])
  for (const N of [20, 25, 30, 36, 45, 50, 60, 80, 90, 100])
    for (const d of [0.5, 0.6, 0.8, 1, 1.2, 1.5])
      for (const v of [0.4, 0.5, 0.6, 0.8, 1]) {
        const f = ((D * 10) / d) ** 2 / N;
        const w = v * f;
        if (f > 1.5 && !near(f, 5, 1e-9) && !near(f, 2.5, 1e-9) && w >= 1.5 && w <= 9 && tidy(f, 3) && tidy(w, 2) && handOk(w) && farFrom(w, showerErrors(D, N, d, v))) SHOWERS.push({ D, N, d, v });
      }

export const showerHead: Template<NumericQuestion> = {
  ...meta('shower-head', 'continuity', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { D, N, d, v } = rng.pick(SHOWERS);
    const f = ((D * 10) / d) ** 2 / N;
    const [oneHole, linear] = showerErrors(D, N, d, v);
    return numeric({
      prompt: `A pipe of inner diameter ${D} cm feeds a shower head with ${N} equal round holes, each of diameter ${d} mm. The water in the pipe moves at ${v} m/s. With what speed does the water leave the holes, in m/s?`,
      conventions: ['The flow is steady, and water cannot be compressed.', sig3],
      hints: ['All the holes together let out what the pipe brings in.', 'Total area of the holes = number × area of one hole. Put both diameters in the same unit.'],
      working: [
        { title: 'Continuity', text: `$\\dfrac{\\pi D^2}{4}\\,v = N\\times\\dfrac{\\pi d^2}{4}\\,v'$, so $v' = \\dfrac{D^2}{Nd^2}\\,v$` },
        { title: 'Numbers', text: `$D = ${nt(D * 10)}$ mm: $\\ v' = \\dfrac{${nt(D * 10)}^2}{${N}\\times${d}^2}\\times${v} = ${nt(f)}\\times${v}$` },
        { title: 'Answer', text: `$v' = ${t3(f * v)}$ m/s` },
      ],
      explanation: 'The holes together have a smaller area than the pipe, so the water leaves faster than it comes.',
      exact: f * v,
      unit: 'm/s',
      errors: [
        { value: oneHole!, mistake: 'Used the area of one hole', why: `The water leaves through all ${N} holes, so multiply the area of one hole by ${N}.`, key: true, misconceptionId: 'branches-forgotten' },
        { value: linear!, mistake: 'Did not square the diameters', why: 'Areas go as the squares of the diameters.', misconceptionId: 'area-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [D, N, d, v] = readNumbers(q.prompt);
    let out = 0;
    for (let k = 0; k < N!; k++) out += Math.PI * (d! / 2000) ** 2 * (q.exact ?? NaN);
    return near(out, Math.PI * (D! / 200) ** 2 * v!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- bernoulli

const LEVEL: { v1: number; v2: number; P: number }[] = [];
const levelErrors = (v1: number, v2: number, P: number) => {
  const drop = 500 * (v2 * v2 - v1 * v1);
  return [P + drop, P - 2 * drop, P - 500 * (v2 - v1) ** 2];
};
for (const [v1, v2] of [[1, 4], [1, 5], [2, 5], [2, 6], [3, 5], [3, 6], [3, 7], [1, 6], [4, 6], [4, 8], [2, 7]] as const)
  for (const P of [1.2e5, 1.4e5, 1.5e5, 1.6e5, 1.8e5, 2e5]) {
    const p = P - 500 * (v2 * v2 - v1 * v1);
    if (handOk(p) && farFrom(p, levelErrors(v1, v2, P))) LEVEL.push({ v1, v2, P });
  }

export const levelPipe: Template<NumericQuestion> = {
  ...meta('level-pipe', 'bernoulli', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { v1, v2, P } = rng.pick(LEVEL);
    const drop = 500 * (v2 * v2 - v1 * v1);
    const [higher, noHalf, difference] = levelErrors(v1, v2, P);
    return numeric({
      prompt: `Water flows steadily through a horizontal pipe. In the wide part its speed is ${v1} m/s, and its absolute pressure is ${sci(P)} Pa. In the narrow part its speed is ${v2} m/s. What is the absolute pressure in the narrow part, in Pa?`,
      conventions: [IDEAL, WATER_NOTE, sig3],
      hints: ['The two parts are at the same height, so ρgh is the same.', 'P + ½ρv² is the same in both parts.'],
      working: [
        { title: 'Bernoulli’s equation', text: '$P_1 + \\tfrac{1}{2}\\rho v_1^2 = P_2 + \\tfrac{1}{2}\\rho v_2^2$' },
        { title: 'Fall of pressure', text: `$\\tfrac{1}{2}\\rho(v_2^2 - v_1^2) = \\tfrac{1}{2}\\times${WATER}\\times(${v2 * v2} - ${v1 * v1}) = ${nt(drop)}$ Pa` },
        { title: 'Answer', text: `$P_2 = ${sciTex(P)} - ${nt(drop)} = ${t3(P - drop)}$ Pa` },
      ],
      explanation: 'The water gains kinetic energy in the narrow part, and the fall of pressure pays for it.',
      exact: P - drop,
      unit: 'Pa',
      errors: [
        { value: higher!, mistake: 'Let the pressure rise where the water is faster', why: 'The water speeds up into the narrow part, so the push from behind must be larger: the pressure falls.', key: true, misconceptionId: 'fast-means-high-pressure' },
        { value: noHalf!, mistake: 'Left out the ½', why: 'The kinetic energy of each cubic metre is ½ρv².', misconceptionId: 'half-forgotten' },
        { value: difference!, mistake: 'Squared the difference of the speeds', why: 'v₂² − v₁² is not (v₂ − v₁)²: square each speed first.', misconceptionId: 'squares-of-difference' },
      ],
    });
  },
  verify: (q) => {
    const [v1, P, v2] = readNumbers(q.prompt);
    // Speed the water up in 1000 small steps: each small gain dv of the speed v costs ρv dv of the pressure.
    let p = P!;
    const dv = (v2! - v1!) / 1000;
    for (let k = 0; k < 1000; k++) p -= given(q, 'Density') * (v1! + (k + 0.5) * dv) * dv;
    return near(p, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const RISERS: { k: number; v1: number; h: number; P: number }[] = [];
const riserParts = (k: number, v1: number, h: number) => ({ speed: 500 * v1 * v1 * (k * k - 1), height: WATER * g * h });
const riserErrors = (k: number, v1: number, h: number, P: number) => {
  const { speed, height } = riserParts(k, v1, h);
  return [P - speed, P - height, P - speed + height];
};
for (const [k, v1] of [[2, 1.5], [2, 2], [3, 1], [4, 1], [5, 1], [3, 1.5], [4, 1.5]] as const)
  for (const h of [3, 5, 6, 8, 12])
    for (const P of [2e5, 2.5e5, 3e5]) {
      const { speed, height } = riserParts(k, v1, h);
      const p = P - speed - height;
      if (p >= 1.2e5 && handOk(p) && farFrom(p, riserErrors(k, v1, h, P))) RISERS.push({ k, v1, h, P });
    }

export const risingPipe: Template<NumericQuestion> = {
  ...meta('rising-pipe', 'bernoulli', 'complex'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { k, v1, h, P } = rng.pick(RISERS);
    const { speed, height } = riserParts(k, v1, h);
    const v2 = k * v1;
    const [noHeight, noSpeed, wrongSign] = riserErrors(k, v1, h, P);
    return numeric({
      prompt: `Water enters a building through a pipe at ground level with a speed of ${nt(v1)} m/s and an absolute pressure of ${sci(P)} Pa. The pipe goes up ${h} m to an upper floor, where its area of cross-section is 1/${k} of that at the ground. What is the absolute pressure of the water in the upper part, in Pa?`,
      conventions: [IDEAL, WATER_NOTE, g_NOTE, sig3],
      hints: ['Find the speed in the upper part first, from A₁v₁ = A₂v₂.', 'P + ½ρv² + ρgh is the same in both parts.'],
      working: [
        { title: 'Continuity', text: `$v_2 = ${k}\\times${nt(v1)} = ${nt(v2)}$ m/s` },
        { title: 'Bernoulli’s equation', text: '$P_2 = P_1 - \\tfrac{1}{2}\\rho(v_2^2 - v_1^2) - \\rho gh$' },
        { title: 'The two terms', text: `$\\tfrac{1}{2}\\times${WATER}\\times(${nt(v2 * v2, 4)} - ${nt(v1 * v1, 4)}) = ${nt(speed)}$ Pa and $${WATER}\\times${g}\\times${h} = ${nt(height)}$ Pa` },
        { title: 'Answer', text: `$P_2 = ${sciTex(P)} - ${nt(speed)} - ${nt(height)} = ${t3(P - speed - height)}$ Pa` },
      ],
      explanation: 'Most of the fall in pressure goes into lifting the water, the rest into making it faster.',
      exact: P - speed - height,
      unit: 'Pa',
      errors: [
        { value: noHeight!, mistake: 'Left out the change of height', why: 'Each cubic metre is lifted by h, which takes ρgh.', key: true, misconceptionId: 'height-ignored' },
        { value: noSpeed!, mistake: 'Left out the change of speed', why: 'The pipe is narrower upstairs, so the water moves faster there and has more kinetic energy.', misconceptionId: 'speed-ignored' },
        { value: wrongSign!, mistake: 'Added ρgh instead of subtracting it', why: 'The upper part is higher, so the pressure there is lower.', misconceptionId: 'height-sign' },
      ],
    });
  },
  verify: (q) => {
    const [v1, P, h, , k] = readNumbers(q.prompt);
    // The energy of 1 m³ on its way up: work of the two pressures = gain of kinetic + potential energy.
    const rho = given(q, 'Density');
    const gain = 0.5 * rho * ((k! * v1!) ** 2 - v1! ** 2) + rho * gOf(q) * h!;
    return near(P! - (q.exact ?? NaN), gain, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- bernoulli-uses

const HOLES: { h: number; y: number }[] = [];
const holeErrors = (h: number, y: number) => [Math.sqrt(2 * g * y), Math.sqrt(2 * g * (h + y)), Math.sqrt(g * h)];
for (const h of [0.4, 0.9, 1.6, 2.5, 3.6])
  for (const y of [0.2, 0.3, 0.5, 0.6, 0.8, 1, 1.2, 1.4]) if (!near(h + y, 1, 1e-9) && farFrom(Math.sqrt(2 * g * h), holeErrors(h, y))) HOLES.push({ h, y });

export const effluxSpeed: Template<NumericQuestion> = {
  ...meta('efflux-speed', 'bernoulli-uses', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { h, y } = rng.pick(HOLES);
    const v = Math.sqrt(2 * g * h);
    const H = h + y;
    const [fromBase, whole, noTwo] = holeErrors(h, y);
    return numeric({
      prompt: `A wide water tank, open at the top, is filled to a height of ${nt(H)} m. There is a small hole in its side, ${y} m above the base. With what speed does the water come out of the hole, in m/s?`,
      conventions: [g_NOTE, 'The hole is small and the tank is wide, so the surface of the water is nearly at rest. Ignore viscosity.', sig3],
      hints: ['Torricelli’s law: v = √(2gh). What is h?', 'h is the depth of the hole below the surface.'],
      working: [
        { title: 'Depth of the hole', text: `$h = ${nt(H)} - ${y} = ${h}$ m` },
        { title: 'Torricelli’s law', text: `$v = \\sqrt{2gh} = \\sqrt{2\\times${g}\\times${h}} = \\sqrt{${nt(2 * g * h, 4)}}$` },
        { title: 'Answer', text: `$v = ${t3(v)}$ m/s` },
      ],
      explanation: `A stone dropped from rest reaches the same speed after a fall of ${h} m.`,
      exact: v,
      unit: 'm/s',
      errors: [
        { value: fromBase!, mistake: 'Used the height of the hole above the base', why: 'Only the water above the hole drives it out, so h is measured down from the surface.', key: true, misconceptionId: 'height-from-base' },
        { value: whole!, mistake: 'Used the whole height of the water', why: 'That would be the speed at a hole in the base.', misconceptionId: 'full-height' },
        { value: noTwo!, mistake: 'Left out the 2 under the root', why: '½ρv² = ρgh gives v² = 2gh.', misconceptionId: 'two-forgotten' },
      ],
    });
  },
  verify: (q) => {
    const [H, y] = readNumbers(q.prompt);
    // The same speed as a free fall over the depth, stepped through.
    let [v, s] = [0, 0];
    const dt = 1e-5;
    const gravity = gOf(q); // read once: it is parsed from the question
    while (s < H! - y!) {
      s += (v + (gravity * dt) / 2) * dt;
      v += gravity * dt;
    }
    return near(v, q.exact ?? NaN, 1e-3) && agrees(q, q.exact ?? NaN);
  },
};

const JETS: { h: number; y: number }[] = [];
const jetErrors = (h: number, y: number) => [Math.SQRT2 * Math.sqrt(h * y), 2 * y, 2 * Math.sqrt((h + y) * y)];
for (let i = 1; i <= 25; i++)
  for (let j = 1; j <= 25; j++) {
    const [h, y] = [i / 10, j / 10];
    const x = 2 * Math.sqrt(h * y);
    if (i !== j && i + j !== 10 && x >= 0.6 && tidy(x, 3) && !near(i / j, 9 / 16, 1e-9) && !near(i / j, 16 / 9, 1e-9) && handOk(x) && farFrom(x, jetErrors(h, y))) JETS.push({ h, y });
  }

export const jetRange: Template<NumericQuestion> = {
  ...meta('jet-range', 'bernoulli-uses', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { h, y } = rng.pick(JETS);
    const x = 2 * Math.sqrt(h * y);
    const [shortFall, speedFromBase, speedFromFull] = jetErrors(h, y);
    return numeric({
      prompt: `A wide open tank stands on level ground, filled with water to a height of ${nt(h + y)} m. Water comes out horizontally through a small hole in its side, ${y} m above the ground. How far from the foot of the tank does the jet meet the ground, in m?`,
      conventions: ['The hole is small and the tank is wide. Ignore viscosity, the resistance of the air and the thickness of the wall.', sig3],
      hints: ['The speed comes from the depth of the hole below the surface; the time of fall comes from its height above the ground.', 'x = vt: g cancels.'],
      working: [
        { title: 'Speed', text: `$h = ${nt(h + y)} - ${y} = ${h}$ m, so $v = \\sqrt{2g\\times${h}}$` },
        { title: 'Time of fall', text: `$t = \\sqrt{\\dfrac{2\\times${y}}{g}}$` },
        { title: 'Range', text: `$x = vt = 2\\sqrt{${h}\\times${y}} = 2\\times${nt(Math.sqrt(h * y), 4)} = ${t3(x)}$ m` },
      ],
      explanation: `A hole ${h} m above the ground would give the same range: it is less fast but falls longer, or the other way round.`,
      exact: x,
      unit: 'm',
      errors: [
        { value: shortFall!, mistake: 'Left the 2 out of the time of fall', why: 'y = ½gt² gives t = √(2y/g), not √(y/g).', key: true, misconceptionId: 'two-forgotten' },
        { value: speedFromBase!, mistake: 'Found the speed from the height of the hole above the ground', why: 'The speed comes from the depth of the hole below the surface.', misconceptionId: 'height-from-base' },
        { value: speedFromFull!, mistake: 'Found the speed from the whole height of the water', why: 'Only the water above the hole drives the jet.', misconceptionId: 'full-height' },
      ],
    });
  },
  verify: (q) => {
    const [H, y] = readNumbers(q.prompt);
    // Follow the jet in small steps until it meets the ground.
    const v = Math.sqrt(2 * 9.8 * (H! - y!));
    const t = Math.sqrt(2 / 9.8) * Math.sqrt(y!);
    let [x, fallen] = [0, 0];
    for (let k = 0; k < 2000; k++) {
      x += v * (t / 2000);
      fallen += 9.8 * ((k + 0.5) / 2000) * t * (t / 2000);
    }
    return near(fallen, y!, 1e-6) && near(x, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const THROATS: { A1: number; A2: number; v: number }[] = [];
const throatDrop = (r: number, v: number) => 0.5 * v * v * (r * r - 1); // kPa, for water
const throatErrors = (r: number, v: number) => [r * v, v * Math.sqrt(r * r - 1), v * Math.sqrt((r + 1) / (r - 1))];
for (const [A1, A2] of [[12, 8], [15, 10], [10, 5], [16, 8], [20, 10], [10, 4], [15, 6], [12, 4], [18, 6], [20, 4], [25, 5]] as const)
  for (const v of [0.6, 0.8, 1, 1.2, 1.5, 2, 2.5, 3]) {
    const r = A1 / A2;
    const drop = throatDrop(r, v);
    if (!((v === 0.8 || v === 1) && (r === 2 || r === 3)) && drop >= 0.5 && drop <= 40 && tidy(drop, 2) && r * v <= 9 && farFrom(v, throatErrors(r, v))) THROATS.push({ A1, A2, v });
  }

export const venturi: Template<NumericQuestion> = {
  ...meta('venturi', 'bernoulli-uses', 'medium', ENTRANCE),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { A1, A2, v } = rng.pick(THROATS);
    const r = A1 / A2;
    const drop = throatDrop(r, v);
    const [throat, still, difference] = throatErrors(r, v);
    return numeric({
      prompt: `A horizontal Venturi tube carries water. Its wide part has an area of cross-section of ${A1} cm², and its throat ${A2} cm². The pressure in the wide part is ${nt(drop)} kPa higher than in the throat. What is the speed of the water in the wide part, in m/s?`,
      conventions: [IDEAL, WATER_NOTE, sig3],
      hints: ['Write the speed in the throat in terms of the speed in the wide part.', 'P₁ − P₂ = ½ρ(v₂² − v₁²).'],
      working: [
        { title: 'Continuity', text: `$v_2 = \\dfrac{${A1}}{${A2}}\\,v_1 = ${nt(r)}\\,v_1$` },
        { title: 'Bernoulli’s equation', text: `$${nt(drop * 1000)} = \\tfrac{1}{2}\\times${WATER}\\times(${nt(r * r)} - 1)\\,v_1^2 = ${nt(500 * (r * r - 1))}\\,v_1^2$` },
        { title: 'Answer', text: `$v_1^2 = ${nt(v * v)}$, so $v_1 = ${t3(v)}$ m/s` },
      ],
      explanation: 'A Venturi tube in a pipe is a flow meter without moving parts.',
      exact: v,
      unit: 'm/s',
      errors: [
        { value: still!, mistake: 'Put the difference of pressure equal to ½ρv² for a single speed', why: 'The water already moves in the wide part, so the difference of pressure is ½ρ(v₂² − v₁²).', key: true, misconceptionId: 'wide-part-at-rest' },
        { value: throat!, mistake: 'Gave the speed in the throat', why: 'The question asks for the wide part, where the water is slower.', misconceptionId: 'throat-speed' },
        { value: difference!, mistake: 'Squared the difference of the speeds', why: 'v₂² − v₁² is not (v₂ − v₁)²: square each speed first.', misconceptionId: 'squares-of-difference' },
      ],
    });
  },
  verify: (q) => {
    const [A1, A2, drop] = readNumbers(q.prompt);
    const [v1, rho] = [q.exact ?? NaN, given(q, 'Density')];
    const v2 = (A1! * v1) / A2!;
    let p = 0;
    for (let k = 0; k < 1000; k++) p += rho * (v1 + ((k + 0.5) * (v2 - v1)) / 1000) * ((v2 - v1) / 1000);
    return near(p, drop! * 1000, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const WINGS: { over: number; under: number; S: number }[] = [];
const AIR = 1.2;
for (const [over, under] of [[55, 45], [60, 50], [65, 55], [75, 65], [90, 80], [100, 90], [65, 60], [85, 75]] as const) for (const S of [0.5, 0.6, 0.8, 1.2, 1.5, 1.8, 2, 2.4]) if (handOk(0.5 * AIR * (over ** 2 - under ** 2) * S)) WINGS.push({ over, under, S });

export const wingLift: Template<NumericQuestion> = {
  ...meta('wing-lift', 'bernoulli-uses', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { over, under, S } = rng.pick(WINGS);
    const p = 0.5 * AIR * (over ** 2 - under ** 2);
    return numeric({
      prompt: `In a wind tunnel, air passes over the upper surface of a level model wing at ${over} m/s and along its lower surface at ${under} m/s. The area of the wing is ${S} m². What is the lift on the wing, in N?`,
      conventions: [`Density of air = ${AIR} kg/m³.`, 'Ignore the thickness of the wing, the viscosity of the air and changes of its density.', sig3],
      hints: ['Find the difference of pressure between the two surfaces with Bernoulli’s equation.', 'Lift = difference of pressure × area.'],
      working: [
        { title: 'Difference of pressure', text: `$P_2 - P_1 = \\tfrac{1}{2}\\rho(v_1^2 - v_2^2) = \\tfrac{1}{2}\\times${AIR}\\times(${over ** 2} - ${under ** 2}) = ${nt(p, 1)}$ Pa` },
        { title: 'Lift', text: `$F = ${nt(p, 1)}\\times${S} = ${t3(p * S)}$ N, upwards` },
      ],
      explanation: 'The faster air above has the lower pressure, so the air below pushes the wing up.',
      exact: p * S,
      unit: 'N',
      errors: [
        { value: 0.5 * AIR * (over - under) ** 2 * S, mistake: 'Squared the difference of the speeds', why: 'v₁² − v₂² is not (v₁ − v₂)²: square each speed first.', key: true, misconceptionId: 'squares-of-difference' },
        { value: 2 * p * S, mistake: 'Left out the ½', why: 'The term in Bernoulli’s equation is ½ρv².', misconceptionId: 'half-forgotten' },
        { value: p, mistake: 'Gave the difference of pressure', why: 'The lift is a force: multiply by the area of the wing.', misconceptionId: 'pressure-for-force' },
      ],
    });
  },
  verify: (q) => {
    const [over, under, S] = readNumbers(q.prompt);
    let p = 0;
    for (let k = 0; k < 1000; k++) p += given(q, 'air') * (under! + ((k + 0.5) * (over! - under!)) / 1000) * ((over! - under!) / 1000);
    return near(p * S!, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const flowTemplates = [pipeSpeed, showerHead];
export const bernoulliTemplates = [levelPipe, risingPipe];
export const useTemplates = [effluxSpeed, jetRange, venturi, wingLift];
