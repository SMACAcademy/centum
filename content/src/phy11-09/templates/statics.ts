import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { ADVANCED, agrees, farFrom, g, g_NOTE, given, gOf, handOk, layers, meta, near, nt, numeric, P0, P0_NOTE, PA_NOTE, readNumbers, sci, sciTex, sig3, SQ_CM, t3, tidy, WATER, WATER_NOTE } from './kit';

/**
 * Fluids at rest (reprint 9.2): pressure and depth, Pascal's law, and buoyancy, which JEE Advanced alone names. Every
 * item says whether a pressure is absolute or gauge, and prints the pressure of the atmosphere when it is needed. No
 * table holds a case, or the ratio of a case, that a lesson, a check, a card or a hand-written question works: 12 kg on
 * each cm² of the feet, a depth of 10 or 15 m of water, 3 m of a liquid of 800 kg/m³, an oil of 850 kg/m³ in a U-tube, a
 * mercury difference of 5 cm, pistons with diameters as 7 : 1 (or areas as 49 : 1), brake pistons with areas as 2, 2.5 or
 * 5 to 1, a liquid of 800 kg/m³ found by weighing, a block that floats half in each liquid. Nor does one hold a case of
 * the labs' defaults, presets, predictions or challenges: water 5, 10 or 12 m deep, a lift with areas as 50 : 1 or
 * 100 : 1, the lab's car of 1000 kg on areas as 25 : 1, a stroke of 20 cm with areas as 25 : 1.
 */

// ---------------------------------------------------------------- fluid-pressure

const TABLES: { m: number; a: number }[] = [];
for (const m of [12, 16, 20, 24, 28, 30, 32, 36, 40, 48])
  for (const a of [2, 2.5, 4, 5, 8, 10]) if (!near(m / a, 12, 1e-9) && handOk((m * g) / (4 * a * 1e-4))) TABLES.push({ m, a });

export const tableLegs: Template<NumericQuestion> = {
  ...meta('table-legs', 'fluid-pressure', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, a } = rng.pick(TABLES);
    const p = (m * g) / (4 * a * 1e-4);
    return numeric({
      prompt: `A wooden table of mass ${m} kg stands level on four equal legs. The foot of each leg has an area of ${a} cm². What pressure do the feet exert on the floor because of the weight of the table, in Pa?`,
      conventions: [g_NOTE, 'The weight is shared equally by the four legs.', SQ_CM, PA_NOTE, sig3],
      hints: ['Pressure = force/area. The force is the weight of the table.', 'On how much area does the whole weight rest?'],
      working: [
        { title: 'Force', text: `$F = mg = ${m}\\times${g} = ${nt(m * g, 1)}$ N` },
        { title: 'Area', text: `$A = 4\\times${a}\\ \\text{cm}^2 = ${nt(4 * a)}\\times10^{-4}\\ \\text{m}^2$` },
        { title: 'Pressure', text: `$P = \\dfrac{F}{A} = \\dfrac{${nt(m * g, 1)}}{${nt(4 * a)}\\times10^{-4}} = ${t3(p)}$ Pa` },
      ],
      explanation: 'Thin legs make a large pressure out of a small weight; that is why they mark a soft floor.',
      exact: p,
      unit: 'Pa',
      errors: [
        { value: 4 * p, mistake: 'Let the whole weight rest on one foot', why: 'Each foot carries only a quarter of the weight, so divide the weight by the area of all four.', key: true, misconceptionId: 'one-support' },
        { value: p / g, mistake: 'Used the mass as the force', why: 'The force is the weight mg, in newtons.', misconceptionId: 'mass-for-weight' },
        { value: p / 100, mistake: 'Changed cm² to m² with 10⁻²', why: '1 cm = 10⁻² m, so 1 cm² = 10⁻⁴ m².', misconceptionId: 'area-conversion' },
      ],
    });
  },
  verify: (q) => {
    const [m, a] = readNumbers(q.prompt);
    // The pushes of the four feet together must hold the table up.
    let push = 0;
    for (let k = 0; k < 4; k++) push += (q.exact ?? NaN) * a! * 1e-4;
    return near(push, m! * gOf(q), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const LAKES: { H: number; d: number }[] = [];
const lakeErrors = (H: number, d: number) => [WATER * g * (H - d), P0 + WATER * g * d, P0 + WATER * g * H, P0 + WATER * (H - d)];
for (const H of [16, 18, 20, 24, 25, 28, 30, 32, 36, 40, 45, 50])
  for (const d of [2, 4, 5, 6, 8, 10, 12]) {
    const h = H - d;
    const p = P0 + WATER * g * h;
    if (h > 10 && h !== 12 && h !== 15 && handOk(p) && farFrom(p, lakeErrors(H, d))) LAKES.push({ H, d });
  }

export const depthPressure: Template<NumericQuestion> = {
  ...meta('depth-pressure', 'fluid-pressure', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { H, d } = rng.pick(LAKES);
    const h = H - d;
    const gauge = WATER * g * h;
    const [onlyGauge, fromBed, whole, noG] = lakeErrors(H, d);
    return numeric({
      prompt: `A lake is ${H} m deep. A camera is fixed to a post ${d} m above the bed of the lake. What is the absolute pressure of the water at the camera, in Pa?`,
      conventions: [P0_NOTE, WATER_NOTE, g_NOTE, sig3],
      hints: ['In P = P₀ + ρgh, h is measured down from the free surface.', 'The absolute pressure includes the pressure of the air above the lake.'],
      working: [
        { title: 'Depth', text: `$h = ${H} - ${d} = ${h}$ m below the surface` },
        { title: 'Pressure of the water', text: `$\\rho gh = ${WATER}\\times${g}\\times${h} = ${sciTex(gauge)}$ Pa` },
        { title: 'Absolute pressure', text: `$P = P_0 + \\rho gh = ${sciTex(P0)} + ${sciTex(gauge)} = ${t3(P0 + gauge)}$ Pa` },
      ],
      explanation: 'About every 10 m of water adds one more atmosphere.',
      exact: P0 + gauge,
      unit: 'Pa',
      errors: [
        { value: onlyGauge!, mistake: 'Gave the gauge pressure', why: 'ρgh is only the excess over the atmosphere. The absolute pressure also has the P₀ of the air.', key: true, misconceptionId: 'gauge-as-absolute' },
        { value: fromBed!, mistake: 'Used the height above the bed as the depth', why: 'The weight of the water above the camera counts, so measure h from the surface.', misconceptionId: 'height-from-bottom' },
        { value: whole!, mistake: 'Used the whole depth of the lake', why: 'That is the pressure at the bed. The camera is higher up.', misconceptionId: 'whole-depth' },
        { value: noG!, mistake: 'Left out g', why: 'ρh is a mass on each square metre; multiply by g to get its weight.', misconceptionId: 'g-left-out' },
      ],
    });
  },
  verify: (q) => {
    const [H, d] = readNumbers(q.prompt);
    return near(given(q, 'Atmospheric') + layers(given(q, 'Density'), H! - d!, gOf(q)), q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const LIQUIDS = [
  { name: 'water', rho: 1000 },
  { name: 'kerosene', rho: 800 },
  { name: 'petrol', rho: 750 },
  { name: 'brine', rho: 1200 },
  { name: 'glycerine', rho: 1260 },
] as const;
const TANKS: { name: string; rho: number; h: number }[] = [];
for (const { name, rho } of LIQUIDS)
  for (const h of [1.5, 2, 2.5, 3, 3.5, 4, 5, 6]) if (!(rho === 800 && h === 3) && !(rho === 1000 && h === 5) && tidy((rho * g * h) / 1000, 2)) TANKS.push({ name, rho, h });

export const gaugeDepth: Template<NumericQuestion> = {
  ...meta('gauge-depth', 'fluid-pressure', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { name, rho, h } = rng.pick(TANKS);
    const gauge = (rho * g * h) / 1000; // kPa
    const absolute = gauge + P0 / 1000;
    const rg = nt(rho * g, 1);
    const density = `Density of ${name} = ${rho} kg/m³.`;
    if (rng.bool())
      return numeric({
        prompt: `A pressure gauge reads zero in the open air. It is let down to the bottom of an open tank of ${name}, and it now reads ${nt(gauge, 2)} kPa. How deep is the ${name}, in m?`,
        conventions: ['The gauge shows the gauge pressure.', density, g_NOTE, P0_NOTE, sig3],
        hints: ['Is the reading P or P − P₀?', 'P − P₀ = ρgh.'],
        working: [
          { title: 'What the gauge shows', text: `$P - P_0 = \\rho gh = ${nt(gauge, 2)}$ kPa: the air is already left out.` },
          { title: 'Depth', text: `$h = \\dfrac{${nt(gauge * 1000)}}{${rho}\\times${g}} = \\dfrac{${nt(gauge * 1000)}}{${rg}} = ${t3(h)}$ m` },
        ],
        explanation: 'A gauge that reads zero in open air shows only what the liquid adds.',
        exact: h,
        unit: 'm',
        errors: [
          { value: (absolute * 1000) / (rho * g), mistake: 'Added the pressure of the air to the reading', why: 'ρgh is the excess over the atmosphere, and the gauge shows just that.', key: true, misconceptionId: 'atmosphere-added' },
          { value: (gauge * 1000) / rho, mistake: 'Left out g', why: 'The pressure of a liquid column is ρgh, not ρh.', misconceptionId: 'g-left-out' },
        ],
      });
    return numeric({
      prompt: `A sensor at the bottom of an open tank of ${name} shows an absolute pressure of ${nt(absolute, 2)} kPa. How deep is the ${name}, in m?`,
      conventions: [density, g_NOTE, P0_NOTE, sig3],
      hints: ['How much of this pressure comes from the air above the tank?', 'P = P₀ + ρgh.'],
      working: [
        { title: 'Pressure of the liquid', text: `$\\rho gh = P - P_0 = ${nt(absolute, 2)} - ${nt(P0 / 1000)} = ${nt(gauge, 2)}$ kPa` },
        { title: 'Depth', text: `$h = \\dfrac{${nt(gauge * 1000)}}{${rho}\\times${g}} = \\dfrac{${nt(gauge * 1000)}}{${rg}} = ${t3(h)}$ m` },
      ],
      explanation: 'Most of the reading is the pressure of the air: even an empty tank would show 101 kPa.',
      exact: h,
      unit: 'm',
      errors: [
        { value: (absolute * 1000) / (rho * g), mistake: 'Used the absolute pressure as ρgh', why: 'Take the pressure of the air away first; only the rest comes from the liquid.', key: true, misconceptionId: 'absolute-as-gauge' },
        { value: (gauge * 1000) / rho, mistake: 'Left out g', why: 'The pressure of a liquid column is ρgh, not ρh.', misconceptionId: 'g-left-out' },
      ],
    });
  },
  verify: (q) => {
    const reading = readNumbers(q.prompt)[0]! * 1000;
    const p = layers(given(q, 'Density'), q.exact ?? NaN, gOf(q)) + (q.prompt.includes('absolute') ? given(q, 'Atmospheric') : 0);
    return near(p, reading, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const ARMS: { L: number; d: number }[] = [];
const oilErrors = (L: number, d: number) => [(WATER * d) / L, (WATER * L) / (L - d), (WATER * (L + d)) / L];
for (const L of [10, 12, 12.5, 15, 16, 20, 24, 25, 30, 32, 40, 50])
  for (const d of [1, 1.5, 2, 2.4, 2.5, 3, 3.2, 4, 4.5, 5, 6, 7.5, 8, 9, 10, 12]) {
    const rho = (WATER * (L - d)) / L;
    if (rho >= 700 && rho <= 920 && !near(rho, 850, 1e-9) && tidy(rho, 0) && farFrom(rho, oilErrors(L, d))) ARMS.push({ L, d });
  }

export const uTube: Template<NumericQuestion> = {
  ...meta('u-tube', 'fluid-pressure', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { L, d } = rng.pick(ARMS);
    const w = L - d;
    const rho = (WATER * w) / L;
    const [asColumn, inverted, wrongSide] = oilErrors(L, d);
    return numeric({
      prompt: `A U-tube, open at both ends, holds some water. An oil that does not mix with water is poured into the left arm, until the column of oil is ${L} cm long. The top of the oil now stands ${d} cm higher than the top of the water in the right arm. What is the density of the oil, in kg/m³?`,
      conventions: [WATER_NOTE, 'Both liquids are at rest.', sig3],
      hints: ['Look at the level where the oil meets the water. The pressure at this level is the same in both arms.', 'How high does the water in the right arm stand above this level?'],
      working: [
        { title: 'Same level, same pressure', text: `At the level where the oil ends, the left arm has ${L} cm of oil above it. The right arm has ${L} − ${d} = ${nt(w)} cm of water above it.` },
        { title: 'Equal pressures', text: `$P_0 + \\rho_{oil}\\,g\\times${L} = P_0 + ${WATER}\\,g\\times${nt(w)}$` },
        { title: 'Answer', text: `$\\rho_{oil} = ${WATER}\\times\\dfrac{${nt(w)}}{${L}} = ${t3(rho)}\\ \\text{kg/m}^3$` },
      ],
      explanation: 'The lighter liquid needs the longer column for the same pressure. The width of the tube does not matter.',
      exact: rho,
      unit: 'kg/m³',
      errors: [
        { value: asColumn!, mistake: 'Took the difference of the levels as the column of water', why: `The water that balances the oil reaches from the lower end of the oil up to its own top: ${nt(w)} cm.`, key: true, misconceptionId: 'difference-as-column' },
        { value: inverted!, mistake: 'Turned the ratio of the columns upside down', why: 'The longer column belongs to the lighter liquid, so the oil must be less dense than water.', misconceptionId: 'column-inverted' },
        { value: wrongSide!, mistake: 'Added the difference of the levels to the oil column', why: 'The oil stands higher than the water, so the water column is the shorter one.', misconceptionId: 'level-wrong-side' },
      ],
    });
  },
  verify: (q) => {
    const [L, d] = readNumbers(q.prompt);
    // The two columns above the common level must press equally hard.
    return near(layers(q.exact ?? NaN, L! / 100, 9.8), layers(given(q, 'Density'), (L! - d!) / 100, 9.8), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const MERCURY = 13600;
const COLUMNS: { x: number; up: boolean }[] = [];
for (const x of [4, 6, 8, 10, 12, 15, 18, 20, 24, 25, 30, 35, 40])
  for (const up of [true, false]) {
    const c = (MERCURY * g * x) / 100;
    const p = up ? P0 + c : P0 - c;
    if (p > 4e4 && handOk(p) && farFrom(p, [c, up ? P0 - c : P0 + c])) COLUMNS.push({ x, up });
  }

export const manometer: Template<NumericQuestion> = {
  ...meta('manometer', 'fluid-pressure', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { x, up } = rng.pick(COLUMNS);
    const c = (MERCURY * g * x) / 100;
    const p = up ? P0 + c : P0 - c;
    return numeric({
      prompt: `One arm of a U-tube that holds mercury is joined to a vessel of gas. The other arm is open to the air. The mercury in the open arm stands ${x} cm ${up ? 'higher' : 'lower'} than in the arm joined to the gas. What is the absolute pressure of the gas, in Pa?`,
      conventions: [`Density of mercury = ${sci(MERCURY)} kg/m³.`, g_NOTE, P0_NOTE, sig3],
      hints: ['Which side pushes harder, the gas or the air?', 'Compare the pressures at the lower of the two mercury surfaces.'],
      working: [
        { title: 'Pressure of the mercury column', text: `$\\rho gh = ${sciTex(MERCURY)}\\times${g}\\times${nt(x / 100)} = ${nt(c, 1)}$ Pa` },
        {
          title: 'Which side is stronger',
          text: up ? 'The gas pushes the mercury up in the open arm, so its pressure is larger than that of the air.' : 'The air pushes the mercury up on the side of the gas, so the pressure of the gas is smaller than that of the air.',
        },
        { title: 'Answer', text: `$P = P_0 ${up ? '+' : '-'} \\rho gh = ${sciTex(P0)} ${up ? '+' : '-'} ${nt(c, 1)} = ${t3(p)}$ Pa` },
      ],
      explanation: 'The difference of the levels shows only by how much the pressure of the gas differs from that of the air.',
      exact: p,
      unit: 'Pa',
      errors: [
        { value: c, mistake: 'Gave only the difference from the pressure of the air', why: 'ρgh compares the gas with the air. The absolute pressure also needs P₀.', key: true, misconceptionId: 'gauge-as-absolute' },
        { value: up ? P0 - c : P0 + c, mistake: 'Used the wrong sign for the mercury column', why: up ? 'The mercury stands higher on the side of the air, so the gas pushes harder: add ρgh.' : 'The mercury stands lower on the side of the air, so the air pushes harder: subtract ρgh.', misconceptionId: 'manometer-sign' },
      ],
    });
  },
  verify: (q) => {
    const x = readNumbers(q.prompt)[0]! / 100;
    const column = layers(given(q, 'mercury'), x, gOf(q));
    // At the lower mercury surface the two sides press equally.
    const higher = q.prompt.includes('higher');
    return near((q.exact ?? NaN) + (higher ? 0 : column), given(q, 'Atmospheric') + (higher ? column : 0), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- pascals-law

const JACKS: { m: number; d1: number; r: number }[] = [];
for (const m of [800, 900, 1000, 1200, 1500, 1600, 1800, 2000, 2400])
  for (const d1 of [2, 2.5, 3, 4])
    for (const r of [4, 5, 6, 8]) {
      const F = (m * g) / (r * r);
      if (!(m === 1000 && r === 5) && d1 * r <= 30 && F >= 60 && F <= 500 && tidy(F, 1) && handOk(F)) JACKS.push({ m, d1, r });
    }

export const hydraulicLift: Template<NumericQuestion> = {
  ...meta('hydraulic-lift', 'pascals-law', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, d1, r } = rng.pick(JACKS);
    const W = m * g;
    const F = W / (r * r);
    return numeric({
      prompt: `The two pistons of a hydraulic lift have diameters of ${d1} cm and ${nt(d1 * r)} cm. A car of mass ${m} kg stands on the large piston. What force on the small piston holds the car at rest, in N?`,
      conventions: [g_NOTE, 'Ignore the weights of the pistons and friction. The two pistons are at the same level.', sig3],
      hints: ['The extra pressure under both pistons is the same.', 'Pressure = force/area, and the area goes as the square of the diameter.'],
      working: [
        { title: 'Weight of the car', text: `$F_2 = ${m}\\times${g} = ${nt(W, 1)}$ N` },
        { title: 'Ratio of the areas', text: `$\\dfrac{A_1}{A_2} = \\left(\\dfrac{${d1}}{${nt(d1 * r)}}\\right)^2 = \\dfrac{1}{${r * r}}$` },
        { title: 'Pascal’s law', text: `$\\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}$, so $F_1 = \\dfrac{${nt(W, 1)}}{${r * r}} = ${t3(F)}$ N` },
      ],
      explanation: 'The force is small, but the small piston must move much farther than the car.',
      exact: F,
      unit: 'N',
      errors: [
        { value: W / r, mistake: 'Used the ratio of the diameters', why: 'The force goes with the area, and the area goes as the square of the diameter.', key: true, misconceptionId: 'area-not-squared' },
        { value: m / (r * r), mistake: 'Used the mass of the car as its weight', why: 'The car presses with its weight mg, in newtons.', misconceptionId: 'mass-for-weight' },
        { value: W, mistake: 'Took the two forces as equal', why: 'The pressures are equal. The smaller piston needs the smaller force.', misconceptionId: 'same-force' },
      ],
    });
  },
  verify: (q) => {
    const [d1, d2, m] = readNumbers(q.prompt);
    // Push the small piston in by 1 m in thought: the liquid moves over, the car rises, and the two works are equal.
    const rise = (Math.PI * (d1! / 2) ** 2) / (Math.PI * (d2! / 2) ** 2);
    return near(q.exact ?? NaN, m! * gOf(q) * rise, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const TRAVELS: { A1: number; k: number; y: number }[] = [];
for (const A1 of [2, 3, 4, 5, 6, 8]) for (const k of [10, 15, 20, 25, 30, 40]) for (const y of [0.5, 0.8, 1.2, 1.5, 2, 2.5, 3]) if (!(k === 25 && y === 0.8) && k * y <= 60 && handOk(k * y) && handOk(y)) TRAVELS.push({ A1, k, y });

export const pistonTravel: Template<NumericQuestion> = {
  ...meta('piston-travel', 'pascals-law', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { A1, k, y } = rng.pick(TRAVELS);
    const [A2, x] = [A1 * k, k * y];
    const conventions = ['The liquid cannot be compressed, and none of it leaks.', sig3];
    const hints = ['The liquid that leaves one cylinder enters the other.', 'Volume moved = area × distance.'];
    if (rng.bool())
      return numeric({
        prompt: `The pistons of a hydraulic press have areas of ${A1} cm² and ${A2} cm². The small piston is pushed in by ${nt(x)} cm. By how many centimetres does the large piston rise?`,
        conventions,
        hints,
        working: [
          { title: 'Equal volumes', text: `$A_1x_1 = A_2x_2$: $\\ ${A1}\\times${nt(x)} = ${A2}\\times x_2$` },
          { title: 'Answer', text: `$x_2 = \\dfrac{${nt(A1 * x)}}{${A2}} = ${t3(y)}$ cm` },
        ],
        explanation: 'What the press gains in force, it loses in distance.',
        exact: y,
        unit: 'cm',
        errors: [
          { value: x * k, mistake: 'Let the larger piston move farther', why: 'The same volume in a wider cylinder makes a shorter column.', key: true, misconceptionId: 'travel-inverted' },
          { value: x, mistake: 'Let both pistons move equally far', why: 'The volumes are equal, not the distances.', misconceptionId: 'same-travel' },
        ],
      });
    return numeric({
      prompt: `The pistons of a hydraulic press have areas of ${A1} cm² and ${A2} cm². The large piston must rise by ${nt(y)} cm. How far must the small piston be pushed in altogether, in cm?`,
      conventions,
      hints,
      working: [
        { title: 'Equal volumes', text: `$A_1x_1 = A_2x_2$: $\\ ${A1}\\times x_1 = ${A2}\\times${nt(y)}$` },
        { title: 'Answer', text: `$x_1 = \\dfrac{${nt(A2 * y)}}{${A1}} = ${t3(x)}$ cm` },
      ],
      explanation: 'In practice this is done in several strokes with a valve.',
      exact: x,
      unit: 'cm',
      errors: [
        { value: y / k, mistake: 'Let the smaller piston move less', why: 'The small cylinder is narrow, so its piston must move far to push the same volume over.', key: true, misconceptionId: 'travel-inverted' },
        { value: y, mistake: 'Let both pistons move equally far', why: 'The volumes are equal, not the distances.', misconceptionId: 'same-travel' },
      ],
    });
  },
  verify: (q) => {
    const [A1, A2, v] = readNumbers(q.prompt);
    const [small, large] = q.prompt.includes('altogether') ? [q.exact ?? NaN, v!] : [v!, q.exact ?? NaN];
    // Count the liquid in slices of 1/1000 of each stroke: as much must come in as goes out.
    let balance = 0;
    for (let k = 0; k < 1000; k++) balance += (A1! * small) / 1000 - (A2! * large) / 1000;
    return Math.abs(balance) < 1e-6 * A1! * small && agrees(q, q.exact ?? NaN);
  },
};

const BRAKES: { F: number; A1: number; f: number }[] = [];
for (const F of [80, 100, 120, 150, 180, 200, 240, 250])
  for (const A1 of [2, 4, 5])
    for (const f of [1.2, 1.5, 1.6, 1.8, 2.4, 3, 3.5, 4.5]) if (tidy(A1 * f, 1) && tidy(F * f, 1) && handOk(F * f)) BRAKES.push({ F, A1, f });

export const brakeForce: Template<NumericQuestion> = {
  ...meta('brake-force', 'pascals-law', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { F, A1, f } = rng.pick(BRAKES);
    const A2 = A1 * f;
    return numeric({
      prompt: `In the hydraulic brakes of a car, the pedal pushes the master piston, of area ${A1} cm², with a force of ${F} N. The brake liquid leads to one piston of area ${nt(A2)} cm² at each of the four wheels. With what force does the liquid push each wheel piston, in N?`,
      conventions: ['Count only the extra pressure that the pedal makes. All pistons are at about the same level. Ignore friction.', sig3],
      hints: ['What does Pascal’s law say about the extra pressure at the four wheels?', 'Force = pressure × area of the piston.'],
      working: [
        { title: 'Extra pressure', text: `$P = \\dfrac{F}{A_1} = \\dfrac{${F}}{${A1}\\times10^{-4}} = ${nt(F / A1)}\\times10^4$ Pa, the same at every wheel` },
        { title: 'Force on one wheel piston', text: `$P\\times A_2 = ${nt(F / A1)}\\times10^4\\times${nt(A2)}\\times10^{-4} = ${t3(F * f)}$ N` },
      ],
      explanation: 'A pressure is not used up by one piston: a fifth wheel would be pushed just as hard.',
      exact: F * f,
      unit: 'N',
      errors: [
        { value: (F * f) / 4, mistake: 'Shared the pressure among the four wheels', why: 'The pressure is passed on undiminished to every part of the liquid, so each wheel gets all of it.', key: true, misconceptionId: 'pressure-shared' },
        { value: F, mistake: 'Took the force on each wheel piston as equal to the push of the pedal', why: 'It is the pressure that is equal; the force also depends on the area.', misconceptionId: 'same-force' },
        { value: F / f, mistake: 'Gave the larger piston the smaller force', why: 'With the same pressure, the larger area gets the larger force.', misconceptionId: 'force-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [A1, F, A2] = readNumbers(q.prompt);
    // The force on the wheel piston, spread over its area, must give the pressure under the master piston.
    return near((q.exact ?? NaN) / (A2! * 1e-4), F! / (A1! * 1e-4), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- buoyancy (JEE Advanced)

const LAYERED: { o: number; s: number; w: number }[] = [];
const layerErrors = (o: number, s: number, w: number) => [(100 * s) / w, 100 * (1 - (s - o) / (w - o))];
for (const w of [1000, 1200])
  for (const o of [700, 750, 800, 850, 900])
    for (let s = o + 20; s < w; s += 10) {
      const f = (100 * (s - o)) / (w - o);
      if (f >= 10 && f <= 90 && f !== 50 && tidy(f, 1) && handOk(f) && farFrom(f, layerErrors(o, s, w))) LAYERED.push({ o, s, w });
    }

export const interfaceFloat: Template<NumericQuestion> = {
  ...meta('interface-float', 'buoyancy', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { o, s, w } = rng.pick(LAYERED);
    const lower = w === 1000 ? 'water' : 'brine';
    const f = (100 * (s - o)) / (w - o);
    const [ignored, upper] = layerErrors(o, s, w);
    return numeric({
      prompt: `A layer of oil floats on ${lower} in a tall jar. A solid block, dropped in, comes to rest at the boundary: part of it is in the ${lower}, and the rest is completely covered by the oil. What percentage of the volume of the block is in the ${lower}?`,
      conventions: [`Density of the oil = ${o} kg/m³.`, `Density of the block = ${s} kg/m³.`, `Density of the ${lower} = ${w} kg/m³.`, sig3],
      hints: ['Both liquids push the block up. How large is each upthrust?', 'Weight of the block = weight of the oil it displaces + weight of the other liquid it displaces.'],
      working: [
        { title: 'Balance', text: `Let the fraction f of the volume V be in the ${lower}: $\\ ${s}Vg = ${w}fVg + ${o}(1 - f)Vg$` },
        { title: 'Solve', text: `$f = \\dfrac{${s} - ${o}}{${w} - ${o}} = \\dfrac{${s - o}}{${w - o}}$` },
        { title: 'Answer', text: `$${t3(f)}\\%$` },
      ],
      explanation: 'The oil also holds the block up, so less of it is in the lower liquid than if there were only air above.',
      exact: f,
      unit: '%',
      errors: [
        { value: ignored!, mistake: 'Left out the upthrust of the oil', why: 'The part in the oil displaces oil, and this helps to hold the block up.', key: true, misconceptionId: 'one-liquid-only' },
        { value: upper!, mistake: 'Gave the part that is in the oil', why: `The question asks for the part in the ${lower}, below the boundary.`, misconceptionId: 'other-part' },
      ],
    });
  },
  verify: (q) => {
    const [o, s, w] = [given(q, 'the oil ='), given(q, 'the block ='), readNumbers(q.conventions[2]!)[0]!];
    // Lower the block in small steps until the upthrusts hold it.
    let [lo, hi] = [0, 1];
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      if (w * mid + o * (1 - mid) < s) lo = mid;
      else hi = mid;
    }
    return near(100 * lo, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const WEIGHINGS: { body: string; Wa: number; B: number; r: number }[] = [];
for (const [body, Wa, B] of [['glass stopper', 5, 2], ['glass stopper', 7.5, 3], ['glass block', 10, 4], ['piece of aluminium', 5.4, 2], ['piece of aluminium', 8.1, 3], ['piece of aluminium', 10.8, 4], ['iron bolt', 7.8, 1], ['iron block', 15.6, 2]] as const)
  for (const r of [0.7, 0.75, 0.9, 1.1, 1.2, 1.25, 1.3]) {
    const Wl = Wa - r * B;
    const x = WATER * r;
    if (tidy(Wl, 2) && farFrom(x, [(WATER * Wl) / (Wa - B), (WATER * (Wa - B)) / Wl, (WATER * Wa) / B])) WEIGHINGS.push({ body, Wa, B, r });
  }

export const liquidDensity: Template<NumericQuestion> = {
  ...meta('liquid-density', 'buoyancy', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { body, Wa, B, r } = rng.pick(WEIGHINGS);
    const [Ww, Wl] = [Wa - B, Wa - r * B];
    return numeric({
      prompt: `${body.startsWith('a') || body.startsWith('i') ? 'An' : 'A'} ${body} hangs from a spring balance. The balance reads ${nt(Wa, 2)} N in air, ${nt(Ww, 2)} N when the body is completely under water, and ${nt(Wl, 2)} N when it is completely under another liquid. What is the density of this liquid, in kg/m³?`,
      conventions: [WATER_NOTE, 'Ignore the upthrust of the air.', sig3],
      hints: ['The loss of weight is the upthrust, ρVg.', 'V and g are the same in both liquids.'],
      working: [
        { title: 'Upthrust in water', text: `$${nt(Wa, 2)} - ${nt(Ww, 2)} = ${nt(B, 2)}$ N $= ${WATER}\\,Vg$` },
        { title: 'Upthrust in the liquid', text: `$${nt(Wa, 2)} - ${nt(Wl, 2)} = ${nt(r * B, 2)}$ N $= \\rho Vg$` },
        { title: 'Divide', text: `$\\rho = ${WATER}\\times\\dfrac{${nt(r * B, 2)}}{${nt(B, 2)}} = ${t3(WATER * r)}\\ \\text{kg/m}^3$` },
      ],
      explanation: 'The upthrusts, not the readings, are in the ratio of the densities.',
      exact: WATER * r,
      unit: 'kg/m³',
      errors: [
        { value: (WATER * Wl) / Ww, mistake: 'Compared the readings in the two liquids', why: 'The readings are what is left of the weight. The densities go with the losses of weight.', key: true, misconceptionId: 'readings-compared' },
        { value: (WATER * Wa) / B, mistake: 'Found the density of the body', why: 'Weight/upthrust in water gives the relative density of the solid, not that of the liquid.', misconceptionId: 'solid-density' },
      ],
    });
  },
  verify: (q) => {
    const [Wa, Ww, Wl] = readNumbers(q.prompt);
    const V = (Wa! - Ww!) / (given(q, 'Density') * 9.8);
    return near(Wa! - (q.exact ?? NaN) * V * 9.8, Wl!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const pressureTemplates = [tableLegs, depthPressure, gaugeDepth, uTube, manometer];
export const pascalTemplates = [hydraulicLift, pistonTravel, brakeForce];
export const buoyancyTemplates = [interfaceFloat, liquidDensity];
