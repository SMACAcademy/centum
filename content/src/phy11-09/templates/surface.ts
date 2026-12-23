import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, chosen, ENTRANCE, farFrom, g, g_NOTE, given, gOf, handOk, layers, lead, mcq, meta, n, near, nt, numeric, PI_HAND, PI_NOTE, readNumbers, sci, sciTex, sig3, t3, tidy, WATER } from './kit';

/**
 * Surface tension, drops and bubbles, capillary rise (reprint 9.6). Every item says how many surfaces there are (a soap
 * film and a soap bubble have two, a drop and an air bubble in a liquid one) and whether a radius or a diameter is given.
 * No table holds a case, or the ratio of a case, that a lesson, a check, a card or a hand-written question works: a film
 * 8 cm wide, a soap bubble of radius 2 cm, 8, 27 or 64 drops for one, a drop of diameter 1 mm, an air bubble of radius
 * 0.5 mm at a depth of 20 cm, water in a tube of radius 0.3 mm, a U-tube with radii of 0.5 and 1.5 mm. Nor does one hold a case of
 * the labs: soap bubbles of 3, 4 or 6 mm, a drop of mercury or water of radius 1 mm, water in a tube of radius 0.15, 0.2,
 * 0.25, 0.4 or 0.8 mm. Water in a tube of radius 0.5 mm is left out too: the lesson's U-tube gives its rise.
 */

const SOAP = [0.024, 0.025, 0.028, 0.03, 0.032, 0.035] as const;

// ---------------------------------------------------------------- surface-tension

const FRAMES: { S: number; l: number }[] = [];
for (const S of SOAP) for (const l of [4, 5, 6, 10, 12, 15, 20]) if (handOk((2 * S * l) / 100)) FRAMES.push({ S, l });

export const filmPull: Template<NumericQuestion> = {
  ...meta('film-pull', 'surface-tension', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { S, l } = rng.pick(FRAMES);
    const F = (2 * S * l) / 100;
    if (rng.bool())
      return numeric({
        prompt: `A soap film is stretched on a level frame whose fourth side is a light wire, ${l} cm long, that can slide. What force must be applied to the wire to keep it from moving, in N?`,
        conventions: [`Surface tension of the soap solution = ${S} N/m.`, 'Ignore friction between the wire and the frame.', sig3],
        hints: ['Surface tension is force per unit length of a surface.', 'How many surfaces does a film have?'],
        working: [
          { title: 'Two surfaces', text: 'A film has an upper and a lower surface, and both pull on the wire: $F = 2Sl$.' },
          { title: 'Answer', text: `$F = 2\\times${S}\\times${nt(l / 100)} = ${t3(F)}$ N` },
        ],
        explanation: 'The pull does not grow when the film gets larger, unlike the pull of a rubber sheet.',
        exact: F,
        unit: 'N',
        errors: [
          { value: F / 2, mistake: 'Counted one surface of the film', why: 'A thin film has two surfaces, so the pull is 2Sl.', key: true, misconceptionId: 'one-surface' },
          { value: 100 * F, mistake: 'Left the length in centimetres', why: 'S is in N/m, so the length must be in metres.', misconceptionId: 'units-not-matched' },
        ],
      });
    return numeric({
      prompt: `A soap film is stretched on a level frame whose fourth side is a light wire, ${l} cm long, that can slide. A force of ${sci(F)} N is needed to keep the wire from moving. What is the surface tension of the soap solution, in N/m?`,
      conventions: ['Ignore friction between the wire and the frame.', sig3],
      hints: ['Surface tension is force per unit length of a surface.', 'How many surfaces does a film have?'],
      working: [
        { title: 'Two surfaces', text: 'Both surfaces of the film pull on the wire: $F = 2Sl$.' },
        { title: 'Answer', text: `$S = \\dfrac{F}{2l} = \\dfrac{${sciTex(F)}}{2\\times${nt(l / 100)}} = ${t3(S)}$ N/m` },
      ],
      explanation: 'Soap makes the surface tension of water less than half as large.',
      exact: S,
      unit: 'N/m',
      errors: [
        { value: 2 * S, mistake: 'Counted one surface of the film', why: 'A thin film has two surfaces, so divide the force by 2l.', key: true, misconceptionId: 'one-surface' },
        { value: S / 100, mistake: 'Left the length in centimetres', why: 'For N/m the length must be in metres.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [l, F] = readNumbers(q.prompt);
    const [S, pull] = F === undefined ? [given(q, 'Surface tension'), q.exact ?? NaN] : [q.exact ?? NaN, F];
    // Move the wire by 1 mm: the work must equal the energy of the new surface on both sides.
    return near(pull * 1e-3, S * 2 * (l! / 100) * 1e-3, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const BLOWN: { S: number; D: number }[] = [];
for (const S of SOAP)
  for (const D of [2, 3, 5, 6, 8, 10, 12]) {
    const [exact, hand] = [Math.PI, PI_HAND].map((pi) => 8 * pi * (D / 200) ** 2 * S);
    if (handOk(exact!, hand!)) BLOWN.push({ S, D });
  }

export const bubbleWork: Template<NumericQuestion> = {
  ...meta('bubble-work', 'surface-tension', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { S, D } = rng.pick(BLOWN);
    const r = D / 2;
    const W = 8 * Math.PI * (r / 100) ** 2 * S;
    const area = 8 * PI_HAND * (r / 100) ** 2;
    return numeric({
      prompt: `How much work is done against surface tension in blowing a soap bubble of diameter ${D} cm, in J?`,
      conventions: [`Surface tension of the soap solution = ${S} N/m.`, 'The surface of the solution in the blowing ring is too small to count.', PI_NOTE, sig3],
      hints: ['Work = surface tension × increase in the area of the surfaces.', 'A bubble has an inner and an outer surface.'],
      working: [
        { title: 'New surface', text: `$2\\times4\\pi r^2 = 8\\times${PI_HAND}\\times(${nt(r / 100, 4)})^2 = ${sciTex(area)}\\ \\text{m}^2$` },
        { title: 'Work', text: `$W = ${S}\\times${sciTex(area)} = ${t3(area * S)}$ J` },
      ],
      explanation: 'The film is so thin that both surfaces have the same radius.',
      exact: W,
      hand: area * S,
      unit: 'J',
      errors: [
        { value: W / 2, mistake: 'Counted one surface of the bubble', why: 'The film of a soap bubble has air on both sides, so it has two surfaces.', key: true, misconceptionId: 'one-surface' },
        { value: 4 * W, mistake: 'Used the diameter as the radius', why: 'The area of a sphere is 4πr², with r half the diameter.', misconceptionId: 'diameter-as-radius' },
        { value: W / 4, mistake: 'Used the area πr² of a disc for each surface', why: 'A bubble is a sphere: each surface has the area 4πr².', misconceptionId: 'disc-for-sphere' },
      ],
    });
  },
  verify: (q) => {
    const R = readNumbers(q.prompt)[0]! / 200;
    // Blow it up in 2000 small steps: work of the excess pressure 4S/r on each thin shell.
    const S = given(q, 'Surface tension');
    let W = 0;
    for (let k = 0; k < 2000; k++) {
      const r = ((k + 0.5) / 2000) * R;
      W += ((4 * S) / r) * 4 * Math.PI * r * r * (R / 2000);
    }
    return near(W, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const SPLITS: { name: string; S: number; R: number; k: number }[] = [];
for (const [name, S] of [['water', 0.072], ['mercury', 0.465], ['olive oil', 0.032]] as const)
  for (const R of [0.5, 1, 1.5, 2, 2.5, 3])
    for (const k of [5, 6, 8, 10]) {
      const [exact, hand] = [Math.PI, PI_HAND].map((pi) => 4 * pi * (R * 1e-3) ** 2 * S * (k - 1));
      if (handOk(exact!, hand!)) SPLITS.push({ name, S, R, k });
    }

export const dropSplit: Template<NumericQuestion> = {
  ...meta('drop-split', 'surface-tension', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { name, S, R, k } = rng.pick(SPLITS);
    const N = k ** 3;
    const first = 4 * PI_HAND * (R * 1e-3) ** 2;
    const W = 4 * Math.PI * (R * 1e-3) ** 2 * S * (k - 1);
    return numeric({
      prompt: `A spherical drop of ${name} of radius ${R} mm is broken up into ${N} equal droplets. How much work is done against surface tension, in J?`,
      conventions: [`Surface tension of ${name} = ${S} N/m.`, 'The temperature stays the same.', PI_NOTE, sig3],
      hints: ['The volume stays the same. What is the radius of a droplet?', 'Work = surface tension × increase in area.'],
      working: [
        { title: 'Radius of a droplet', text: `$${N}\\,r^3 = R^3$, so $r = \\dfrac{R}{${k}}$` },
        { title: 'Areas', text: `The droplets have $${N}\\times4\\pi\\dfrac{R^2}{${k * k}} = ${k}\\times4\\pi R^2$, so the increase is $${k - 1}\\times4\\pi R^2 = ${sciTex(first * (k - 1))}\\ \\text{m}^2$` },
        { title: 'Work', text: `$W = ${S}\\times${sciTex(first * (k - 1))} = ${t3(first * (k - 1) * S)}$ J` },
      ],
      explanation: 'When the droplets run together again, this energy is set free and warms the liquid a little.',
      exact: W,
      hand: first * (k - 1) * S,
      unit: 'J',
      errors: [
        { value: (W * k) / (k - 1), mistake: 'Took the whole surface energy of the droplets', why: 'The big drop had surface energy already; only the increase is work.', key: true, misconceptionId: 'final-for-change' },
        { value: (W * (N - 1)) / (k - 1), mistake: 'Took the droplets to be as large as the first drop', why: 'The volume stays the same, so each droplet is much smaller.', misconceptionId: 'volume-not-kept' },
      ],
    });
  },
  verify: (q) => {
    const [R, N] = readNumbers(q.prompt);
    const S = given(q, 'Surface tension');
    const r = (((R! * 1e-3) ** 3 / N!) as number) ** (1 / 3);
    let area = -4 * Math.PI * (R! * 1e-3) ** 2;
    for (let k = 0; k < N!; k++) area += 4 * Math.PI * r * r;
    return near(area * S, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- drops-bubbles

const DROPS: { name: string; S: number; D: number }[] = [];
for (const [name, S] of [['water', 0.072], ['mercury', 0.465], ['olive oil', 0.032], ['alcohol', 0.022]] as const) for (const D of [0.2, 0.4, 0.5, 0.8, 1.6, 2, 2.5]) if (!((name === 'mercury' || name === 'water') && D === 2) && handOk((4 * S) / (D * 1e-3))) DROPS.push({ name, S, D });
const BUBBLES: { S: number; r: number }[] = [];
for (const S of SOAP) for (const r of [0.5, 0.8, 1, 1.2, 1.5, 1.6, 2.5, 3, 4, 5]) if (handOk((4 * S) / (r / 100))) BUBBLES.push({ S, r });

export const excessPressure: Template<NumericQuestion> = {
  ...meta('excess-pressure', 'drops-bubbles', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const { name, S, D } = rng.pick(DROPS);
      const p = (4 * S) / (D * 1e-3);
      return numeric({
        prompt: `By how much is the pressure inside a spherical drop of ${name}, ${D} mm in diameter, larger than the pressure of the air around it, in Pa?`,
        conventions: [`Surface tension of ${name} = ${S} N/m.`, sig3],
        hints: ['How many surfaces does a drop have?', 'Excess pressure in a drop = 2S/r, with r the radius.'],
        working: [
          { title: 'Radius', text: `$r = ${nt(D / 2)}$ mm $= ${nt(D / 2)}\\times10^{-3}$ m` },
          { title: 'One surface', text: `$P_i - P_o = \\dfrac{2S}{r} = \\dfrac{2\\times${S}}{${nt(D / 2)}\\times10^{-3}} = ${t3(p)}$ Pa` },
        ],
        explanation: 'The surface pulls together like a skin, and the liquid inside pushes back.',
        exact: p,
        unit: 'Pa',
        errors: [
          { value: 2 * p, mistake: 'Used the formula of a soap bubble, 4S/r', why: 'A drop has one surface only, so the excess pressure is 2S/r.', key: true, misconceptionId: 'surfaces-miscounted' },
          { value: p / 2, mistake: 'Used the diameter as the radius', why: 'The r in 2S/r is the radius, half the diameter.', misconceptionId: 'diameter-as-radius' },
        ],
      });
    }
    const { S, r } = rng.pick(BUBBLES);
    const p = (4 * S) / (r / 100);
    return numeric({
      prompt: `By how much is the pressure inside a soap bubble of radius ${r} cm, floating in air, larger than the pressure outside, in Pa?`,
      conventions: [`Surface tension of the soap solution = ${S} N/m.`, sig3],
      hints: ['How many surfaces does a soap bubble have?', 'Each surface adds 2S/r.'],
      working: [
        { title: 'Two surfaces', text: 'Going in, you cross the outer and the inner surface of the film; each adds $\\dfrac{2S}{r}$.' },
        { title: 'Answer', text: `$P_i - P_o = \\dfrac{4S}{r} = \\dfrac{4\\times${S}}{${nt(r / 100, 4)}} = ${t3(p)}$ Pa` },
      ],
      explanation: 'This is a tiny part of the pressure of the atmosphere, so a gentle breath can blow a bubble.',
      exact: p,
      unit: 'Pa',
      errors: [
        { value: p / 2, mistake: 'Used the formula of a drop, 2S/r', why: 'A soap bubble has two surfaces, inside and outside, so the excess pressure is 4S/r.', key: true, misconceptionId: 'surfaces-miscounted' },
        { value: p / 100, mistake: 'Left the radius in centimetres', why: 'S is in N/m, so the radius must be in metres.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const size = readNumbers(q.prompt)[0]!;
    const soap = q.prompt.includes('soap');
    const r = soap ? size / 100 : (size / 2) * 1e-3;
    const S = given(q, 'Surface tension');
    // Cut in two halves: the pressure on the disc pushes them apart, the edge of each surface holds them together.
    return near((q.exact ?? NaN) * Math.PI * r * r, (soap ? 2 : 1) * S * 2 * Math.PI * r, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const SUNK: { r: number; h: number }[] = [];
const S_WATER = 0.072;
const sunkErrors = (r: number, h: number) => {
  const [deep, curved] = [WATER * g * (h / 100), (2 * S_WATER) / (r * 1e-3)];
  return [deep, curved, deep + 2 * curved];
};
for (const r of [0.1, 0.2, 0.3, 0.4, 0.6, 0.8])
  for (const h of [4, 5, 8, 10, 12, 15, 25, 30]) {
    const p = WATER * g * (h / 100) + (2 * S_WATER) / (r * 1e-3);
    if (handOk(p) && farFrom(p, sunkErrors(r, h))) SUNK.push({ r, h });
  }

export const bubbleDepth: Template<NumericQuestion> = {
  ...meta('bubble-depth', 'drops-bubbles', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { r, h } = rng.pick(SUNK);
    const [deep, curved, two] = sunkErrors(r, h);
    const p = deep! + curved!;
    return numeric({
      prompt: `An air bubble of radius ${r} mm hangs in water, ${h} cm below the open surface. By how much is the pressure of the air in the bubble larger than the pressure of the atmosphere, in Pa?`,
      conventions: [`Surface tension of water = ${S_WATER} N/m.`, `Density of water = ${WATER} kg/m³.`, g_NOTE, sig3],
      hints: ['Go from the open surface down to the bubble, and then through its surface into it.', 'An air bubble in water has one surface.'],
      working: [
        { title: 'Down to the bubble', text: `$\\rho gh = ${WATER}\\times${g}\\times${nt(h / 100)} = ${nt(deep!)}$ Pa` },
        { title: 'Into the bubble', text: `$\\dfrac{2S}{r} = \\dfrac{2\\times${S_WATER}}{${r}\\times10^{-3}} = ${nt(curved!)}$ Pa` },
        { title: 'Answer', text: `$${nt(deep!)} + ${nt(curved!)} = ${t3(p)}$ Pa` },
      ],
      explanation: 'The pressure of the air above the water is the same in both parts of the comparison, so it cancels.',
      exact: p,
      unit: 'Pa',
      errors: [
        { value: deep!, mistake: 'Left out the surface tension', why: 'The curved surface of the bubble presses as well: the air inside has 2S/r more than the water around it.', key: true, misconceptionId: 'surface-forgotten' },
        { value: curved!, mistake: 'Left out the pressure of the water', why: '2S/r compares the bubble with the water around it, which is already at a higher pressure than the atmosphere.', misconceptionId: 'depth-forgotten' },
        { value: two!, mistake: 'Counted two surfaces, as for a soap bubble', why: 'There is only one surface between the air and the water, so use 2S/r.', misconceptionId: 'surfaces-miscounted' },
      ],
    });
  },
  verify: (q) => {
    const [r, h] = readNumbers(q.prompt);
    const R = r! * 1e-3;
    // Cut the bubble in two: inside pressure on the disc = outside pressure on the disc + pull of the edge.
    const outside = layers(given(q, 'Density'), h! / 100, gOf(q));
    return near((q.exact ?? NaN) * Math.PI * R * R, outside * Math.PI * R * R + given(q, 'Surface tension') * 2 * Math.PI * R, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

/** Not 2: the labs’ prediction doubles a radius. */
const MULTIPLES = [1.5, 2.5, 3, 4, 5, 6, 8, 10] as const;
/** The ratio 1 : k^p in whole numbers. */
const oneTo = (k: number, p: number) => (Number.isInteger(k) ? `1 : ${k ** p}` : `${2 ** p} : ${(2 * k) ** p}`);
const toOne = (k: number, p: number) => (Number.isInteger(k) ? `${k ** p} : 1` : `${(2 * k) ** p} : ${2 ** p}`);

export const bubbleRatio: Template<McqQuestion> = {
  ...meta('bubble-ratio', 'drops-bubbles', 'medium', ENTRANCE),
  kind: 'mcq',
  marks: 4,
  generate(rng) {
    const k = rng.pick(MULTIPLES);
    const volume = rng.bool();
    const p = volume ? 3 : 2;
    const what = volume ? 'volumes' : 'surface areas';
    return mcq(rng, {
      prompt: `Two soap bubbles P and Q are blown from the same solution. The excess pressure inside P is ${k} times that inside Q. What is the ratio of their ${what}, P : Q?`,
      conventions: ['Both bubbles float in air of the same pressure.'],
      hints: ['The excess pressure is 4S/r. Which bubble is the smaller one?', volume ? 'The volume goes as r³.' : 'The surface area goes as r².'],
      working: [
        { title: 'Radii', text: `Excess pressure ∝ 1/r, so $r_P : r_Q = ${oneTo(k, 1).replace(' : ', ':')}$.` },
        { title: volume ? 'Volumes' : 'Surface areas', text: `They go as $r^${p}$, so the ratio is $${oneTo(k, p).replace(' : ', ':')}$.` },
      ],
      explanation: 'The bubble with the larger excess pressure is the smaller one.',
      correct: oneTo(k, p),
      errors: [
        { value: toOne(k, p), mistake: 'Took the excess pressure as proportional to the radius', why: 'It is proportional to 1/r: a smaller bubble has the larger excess pressure.', key: true, misconceptionId: 'larger-more-pressure' },
        { value: oneTo(k, 1), mistake: `Gave the ratio of the radii`, why: volume ? 'The volume goes as the cube of the radius.' : 'The surface area goes as the square of the radius.', misconceptionId: 'power-of-radius' },
        { value: oneTo(k, volume ? 2 : 3), mistake: volume ? 'Used r², as for an area' : 'Used r³, as for a volume', why: volume ? 'The volume of a sphere is (4/3)πr³.' : 'The area of a sphere is 4πr².', misconceptionId: 'power-of-radius' },
      ],
    });
  },
  verify: (q) => {
    const k = readNumbers(q.prompt)[0]!;
    const [a, b] = chosen(q).split(' : ').map(Number);
    const [rP, rQ] = [(4 * 0.03) / (20 * k), (4 * 0.03) / 20];
    const size = (r: number) => (q.prompt.includes('volumes') ? (4 / 3) * Math.PI * r ** 3 : 4 * Math.PI * r ** 2);
    return near(size(rP) / size(rQ), a! / b!, 1e-9);
  },
};

// ---------------------------------------------------------------- capillary-rise

const RISING = [
  { name: 'water', S: 0.0735, rho: 1000, cos: 1 },
  { name: 'warm water', S: 0.0686, rho: 1000, cos: 1 },
  { name: 'spirit', S: 0.0245, rho: 800, cos: 1 },
  { name: 'a salt solution', S: 0.0784, rho: 1250, cos: 0.5 },
  { name: 'a sugar solution', S: 0.0735, rho: 1200, cos: 0.5 },
] as const;
const riseOf = (S: number, cos: number, rho: number, a: number) => (100 * 2 * S * cos) / (rho * g * a * 1e-3); // cm, a in mm
const TUBES: { f: (typeof RISING)[number]; D: number }[] = [];
for (const f of RISING)
  for (const D of [0.2, 0.3, 0.4, 0.5, 0.8, 1, 1.2, 1.6, 2]) {
    const h = riseOf(f.S, f.cos, f.rho, D / 2);
    if (!(f.name === 'water' && [0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.6].includes(D)) && h >= 0.5 && h <= 16 && tidy(h, 4) && handOk(h)) TUBES.push({ f, D });
  }

export const capillaryRise: Template<NumericQuestion> = {
  ...meta('capillary-rise', 'capillary-rise', 'medium'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { f, D } = rng.pick(TUBES);
    const h = riseOf(f.S, f.cos, f.rho, D / 2);
    const wets = f.cos === 1;
    const liquid = f.name.replace(/^a /, 'the ');
    return numeric({
      prompt: `A long glass capillary tube of inner diameter ${D} mm stands upright with its lower end in ${f.name}. How high does the liquid rise in the tube above the level outside, in cm?`,
      conventions: [`Surface tension of ${liquid} = ${f.S} N/m.`, `Density of ${liquid} = ${f.rho} kg/m³.`, wets ? 'Angle of contact = 0°.' : 'Angle of contact = 60°; cos 60° = 0.5.', g_NOTE, sig3],
      hints: ['h = 2S cos θ/(ρga), with a the radius of the tube.', 'Change the radius to metres, and the answer to centimetres.'],
      working: [
        { title: 'Radius', text: `$a = ${nt(D / 2)}$ mm $= ${nt(D / 2)}\\times10^{-3}$ m` },
        { title: 'Formula', text: `$h = \\dfrac{2S\\cos\\theta}{\\rho ga} = \\dfrac{2\\times${f.S}\\times${f.cos}}{${f.rho}\\times${g}\\times${nt(D / 2)}\\times10^{-3}}$` },
        { title: 'Answer', text: `$h = ${nt(h / 100, 6)}$ m $= ${t3(h)}$ cm` },
      ],
      explanation: 'The finer the tube, the higher the liquid climbs.',
      exact: h,
      unit: 'cm',
      errors: [
        { value: h / 2, mistake: 'Used the diameter as the radius', why: 'The a in the formula is the radius of the tube, half the diameter.', key: true, misconceptionId: 'diameter-as-radius' },
        wets
          ? { value: 2 * h, mistake: 'Used 4S, as for a soap bubble', why: 'The liquid in the tube has one curved surface, so the excess pressure is 2S/r.', misconceptionId: 'surfaces-miscounted' }
          : { value: 2 * h, mistake: 'Left out cos θ', why: 'Only the vertical part of the pull at the edge holds the liquid up: multiply by cos 60° = 0.5.', misconceptionId: 'angle-ignored' },
        { value: h * g, mistake: 'Left out g', why: 'The pressure of the raised column is ρgh.', misconceptionId: 'g-left-out' },
      ],
    });
  },
  verify: (q) => {
    const a = (readNumbers(q.prompt)[0]! / 2) * 1e-3;
    const cos = q.conventions[2]!.includes('60') ? Math.cos(Math.PI / 3) : 1;
    // The pull round the edge of the liquid must hold up the raised column.
    const pull = 2 * Math.PI * a * given(q, 'Surface tension') * cos;
    const weight = Math.PI * a * a * layers(given(q, 'Density'), (q.exact ?? NaN) / 100, gOf(q));
    return near(pull, weight, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const CHANGES: { a: number; b: number }[] = [];
/** No radius is doubled or halved: the labs’ prediction does that. */
for (const a of [0.4, 0.8, 1.5, 2.5, 4, 5])
  for (const b of [0.3, 0.4, 0.5, 0.6, 0.8]) {
    const f = b / a;
    if (tidy(f, 4) && f !== 0.5 && Math.abs(f - 1) > 0.04 && apart([f, a * b, b / (a * a), 1 / a])) CHANGES.push({ a, b });
  }
/** Five decimals where the value ends there (0.01875h), so that an option is exactly its named mistake; else four. */
const timesH = (x: number) => `${n(x, tidy(x, 5) ? 5 : 4)}h`;

export const capillaryRatio: Template<McqQuestion> = {
  ...meta('capillary-ratio', 'capillary-rise', 'medium'),
  version: 2,
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, b } = rng.pick(CHANGES);
    const f = b / a;
    return mcq(
      rng,
      {
        prompt: `Water rises to a height h in a long glass capillary tube. A second long tube has ${a} times the radius. It stands in a liquid of the same density as water, but with ${b} times its surface tension. To what height does this liquid rise?`,
        conventions: ['Both liquids wet the glass completely: the angle of contact is 0°.'],
        hints: ['h = 2S cos θ/(ρga). Which quantities change?'],
        working: [
          { title: 'Ratio', text: `$\\dfrac{h'}{h} = \\dfrac{S'/S}{a'/a} = \\dfrac{${b}}{${a}}$` },
          { title: 'Answer', text: `$h' = ${nt(f, 4)}h$` },
        ],
        explanation: 'The rise is proportional to the surface tension and inversely proportional to the radius.',
        correct: timesH(f),
        errors: [
          { value: timesH(a * b), mistake: 'Let the liquid rise higher in the wider tube', why: 'The weight of the column grows as a², but the pull at the edge only as a: the wider tube has the lower column.', key: true, misconceptionId: 'wider-higher' },
          { value: timesH(b / (a * a)), mistake: 'Used the square of the radius', why: 'The area of the column goes as a², but the edge that holds it goes as a. One factor a is left.', misconceptionId: 'radius-squared' },
          { value: timesH(1 / a), mistake: 'Forgot the change of the surface tension', why: 'A smaller surface tension holds up a shorter column.', misconceptionId: 'tension-ignored' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    const height = (radius: number, S: number) => (2 * Math.PI * radius * S) / (Math.PI * radius * radius);
    return near(height(a!, b!) / height(1, 1), lead(chosen(q)), 1e-3);
  },
};

const UNEQUAL: { r1: number; r2: number }[] = [];
const armErrors = (r1: number, r2: number) => [1.5 / r1 + 1.5 / r2, 1.5 / r1, 1.5 / (r2 - r1)];
for (const r1 of [0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75])
  for (const r2 of [0.3, 0.4, 0.5, 0.6, 0.75, 1, 1.2, 1.25, 1.5, 2]) {
    const h = 1.5 / r1 - 1.5 / r2;
    if (r2 > 1.2 * r1 && !(r1 === 0.5 && r2 === 1.5) && tidy(h, 3) && handOk(h) && farFrom(h, armErrors(r1, r2))) UNEQUAL.push({ r1, r2 });
  }

export const levelDifference: Template<NumericQuestion> = {
  ...meta('level-difference', 'capillary-rise', 'complex', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { r1, r2 } = rng.pick(UNEQUAL);
    const [sum, narrow, subtracted] = armErrors(r1, r2);
    const h = 1.5 / r1 - 1.5 / r2;
    return numeric({
      prompt: `The two upright arms of a glass U-tube are capillaries with inner radii of ${r1} mm and ${r2} mm. The tube holds some water. What is the difference of the water levels in the two arms, in cm?`,
      conventions: ['Surface tension of water = 0.0735 N/m.', `Density of water = ${WATER} kg/m³.`, 'Angle of contact = 0°.', g_NOTE, sig3],
      hints: ['In each arm the pressure just below the curved surface is P₀ − 2S/r.', 'The difference of these two pressures is ρgh.'],
      working: [
        { title: 'Balance', text: '$\\rho gh = \\dfrac{2S}{r_1} - \\dfrac{2S}{r_2}$, so $h = \\dfrac{2S}{\\rho g}\\left(\\dfrac{1}{r_1} - \\dfrac{1}{r_2}\\right)$' },
        { title: 'The factor in front', text: `$\\dfrac{2\\times0.0735}{${WATER}\\times${g}} = 1.5\\times10^{-5}\\ \\text{m}^2$` },
        { title: 'Answer', text: `$h = 1.5\\times10^{-5}\\times\\left(\\dfrac{1}{${r1}\\times10^{-3}} - \\dfrac{1}{${r2}\\times10^{-3}}\\right) = ${nt(h / 100, 6)}$ m $= ${t3(h)}$ cm` },
      ],
      explanation: 'The water stands higher in the narrower arm.',
      exact: h,
      unit: 'cm',
      errors: [
        { value: sum!, mistake: 'Added the two capillary rises', why: 'Both arms pull the water up; only the difference shows between them.', key: true, misconceptionId: 'rises-added' },
        { value: narrow!, mistake: 'Counted only the narrow arm', why: 'The surface in the wider arm is curved too, and it pulls the water up a little.', misconceptionId: 'one-arm-only' },
        { value: subtracted!, mistake: 'Subtracted the radii first', why: '1/r₁ − 1/r₂ is not 1/(r₂ − r₁).', misconceptionId: 'radii-subtracted' },
      ],
    });
  },
  verify: (q) => {
    const [r1, r2] = readNumbers(q.prompt);
    const S = given(q, 'Surface tension');
    const below = (r: number) => 101000 - (2 * S) / (r * 1e-3);
    return near(below(r1!) + layers(given(q, 'Density'), (q.exact ?? NaN) / 100, gOf(q)), below(r2!), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const tensionTemplates = [filmPull, bubbleWork, dropSplit];
export const dropTemplates = [excessPressure, bubbleDepth, bubbleRatio];
export const capillaryTemplates = [capillaryRise, capillaryRatio, levelDifference];
