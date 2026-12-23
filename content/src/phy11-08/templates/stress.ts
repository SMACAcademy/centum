import type { GraphFigure, McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, chosen, ENTRANCE, farFrom, g, g_NOTE, gOf, handOk, lead, LIGHT, LINEAR, mcq, meta, n, near, nt, numeric, PA_NOTE, PI_HAND, PI_NOTE, readNumbers, sig3, t3, tidy } from './kit';

/**
 * Stress, strain, Hooke's law and the stress–strain curve (reprint 8.2 to 8.4). Every wire gives its diameter (never "the
 * thickness"), and every item on a hanging load says that the weight of the wire is ignored. No table holds a case, or the
 * ratio of a case, that a lesson, a check, a card or a hand-written question works: a 12 kg load on 0.6 cm² (20 kg on each cm²), a wire of
 * diameter 3 mm or a stress of 20 MPa from a diameter, half the diameter with the same load, a strain of 0.05%, edges changed by 0.1% or a volume changed by
 * 0.3%, loads in the ratio 7 : 3 or 4 : 1, a safety factor of 6, the hoist of the case study (500 kg on 0.7 cm²).
 */

// ---------------------------------------------------------------- stress

const RODS: { m: number; A: number }[] = [];
for (const m of [40, 50, 60, 80, 100, 150, 200, 250, 300, 400, 600, 800])
  for (const A of [0.4, 0.5, 0.8, 1.6, 2, 2.5, 4, 5]) {
    const s = (m * g) / (A * 1e-4);
    if (s >= 2e6 && s <= 1.6e8 && !near(m / A, 20, 1e-9) && handOk(s)) RODS.push({ m, A });
  }

export const stressArea: Template<NumericQuestion> = {
  ...meta('stress-area', 'stress', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { m, A } = rng.pick(RODS);
    const s = (m * g) / (A * 1e-4);
    return numeric({
      prompt: `A machine part of mass ${m} kg hangs at rest from the lower end of a vertical steel rod. The area of cross-section of the rod is ${A} cm². What is the tensile stress in the rod, in Pa?`,
      conventions: [g_NOTE, 'Ignore the weight of the rod itself.', PA_NOTE, sig3],
      hints: ['Stress = force/area. The force is the weight of the load.', '1 cm² = 10⁻⁴ m².'],
      working: [
        { title: 'Force', text: `$F = mg = ${m}\\times${g} = ${nt(m * g, 1)}$ N; this is the tension at every section of the rod.` },
        { title: 'Stress', text: `$\\dfrac{F}{A} = \\dfrac{${nt(m * g, 1)}}{${A}\\times10^{-4}}$` },
        { title: 'Answer', text: `$${t3(s)}$ Pa` },
      ],
      explanation: 'The support pulls up as hard as the load pulls down, but the tension at a section is only one of these pulls.',
      exact: s,
      unit: 'Pa',
      errors: [
        { value: s / g, mistake: 'Used the mass as the force', why: 'The force is the weight mg, in newtons; the mass is in kilograms.', key: true, misconceptionId: 'mass-for-weight' },
        { value: 2 * s, mistake: 'Added the pull of the support to the weight', why: 'The two pulls act on the two ends. The tension at any section is F, not 2F.', misconceptionId: 'tension-doubled' },
        { value: s / 100, mistake: 'Changed cm² to m² with 10⁻²', why: '1 cm = 10⁻² m, so 1 cm² = 10⁻⁴ m².', misconceptionId: 'area-conversion' },
      ],
    });
  },
  verify: (q) => {
    const [m, A] = readNumbers(q.prompt);
    // The rod cut in 1000 thin fibres, each with the same stress: their pulls must hold the load up.
    let pull = 0;
    for (let k = 0; k < 1000; k++) pull += (q.exact ?? NaN) * ((A! / 1000) * 1e-4);
    return near(pull, m! * gOf(q), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const PULLS: { k: number; d: number }[] = [];
for (const k of [5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60])
  for (const d of [0.8, 1, 2, 4, 5]) {
    const s = k / (d / 2) ** 2;
    if (s >= 5 && s <= 160 && s !== 20 && handOk(s)) PULLS.push({ k, d });
  }

export const stressDiameter: Template<NumericQuestion> = {
  ...meta('stress-diameter', 'stress', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { k, d } = rng.pick(PULLS);
    const F = PI_HAND * k;
    const r = d / 2;
    const s = (k / (r * r)) * 1e6;
    return numeric({
      prompt: `A steel wire of diameter ${d} mm is stretched by a pull of ${nt(F, 2)} N at each end. What is the stress in the wire, in Pa?`,
      conventions: [PI_NOTE, PA_NOTE, LIGHT, sig3],
      hints: ['The radius is half the diameter.', 'Stress = F/(πr²), with r in metres.'],
      working: [
        { title: 'Area', text: `$r = ${nt(r, 2)}$ mm, so $A = \\pi r^2 = ${PI_HAND}\\times(${nt(r, 2)}\\times10^{-3})^2 = ${nt(PI_HAND * r * r, 4)}\\times10^{-6}\\ \\text{m}^2$` },
        { title: 'Stress', text: `$\\dfrac{F}{A} = \\dfrac{${nt(F, 2)}}{${nt(PI_HAND * r * r, 4)}\\times10^{-6}}$` },
        { title: 'Answer', text: `$${t3(s)}$ Pa` },
      ],
      explanation: 'The wire is pulled with the same force at both ends; the tension in it is that force once.',
      exact: s,
      unit: 'Pa',
      errors: [
        { value: s / 4, mistake: 'Used the diameter as the radius', why: 'This makes the area 4 times too large. Halve the diameter first.', key: true, misconceptionId: 'diameter-as-radius' },
        { value: 2 * s, mistake: 'Added the pulls at the two ends', why: 'The tension at any section balances one of the pulls, so it is F, not 2F.', misconceptionId: 'tension-doubled' },
        { value: F / (2 * PI_HAND * r * 1e-3), mistake: 'Used the circumference 2πr as the area', why: 'The force is spread over the whole section, whose area is πr².', misconceptionId: 'circumference-for-area' },
      ],
    });
  },
  verify: (q) => {
    const [d, F] = readNumbers(q.prompt);
    // The section as 2000 thin rings: the stress on all of them must give the pull (with the exact π, within 0.1%).
    let pull = 0;
    const R = d! / 2000;
    for (let k = 0; k < 2000; k++) pull += (q.exact ?? NaN) * 2 * Math.PI * ((k + 0.5) / 2000) * R * (R / 2000);
    return near(pull, F!, 1e-3) && agrees(q, q.exact ?? NaN);
  },
};

const SWAPS: { p: number; s: number }[] = [];
for (const p of [2, 3, 4, 5, 6, 8, 9])
  for (const s of [0.5, 1.5, 2, 2.5, 3, 4]) {
    const f = p / (s * s);
    if (tidy(f, 4) && Math.abs(f - 1) > 0.01 && apart([f, p / s, p * s * s, 1 / (s * s)])) SWAPS.push({ p, s });
  }
const timesS = (x: number) => `${n(x, 4)}S`;

export const stressRatio: Template<McqQuestion> = {
  ...meta('stress-ratio', 'stress', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { p, s } = rng.pick(SWAPS);
    const f = p / (s * s);
    return mcq(
      rng,
      {
        prompt: `A load hung from a wire sets up a stress S in it. The wire is replaced by another of ${s} times the diameter, and the load is made ${p} times as large. What is the stress in the new wire?`,
        conventions: ['Ignore the weight of the wires.'],
        hints: ['Stress = F/A, and the area goes as the square of the diameter.'],
        working: [
          { title: 'Ratio', text: `$\\dfrac{S'}{S} = \\dfrac{F'/F}{(d'/d)^2} = \\dfrac{${p}}{${s}^2}$` },
          { title: 'Answer', text: `$S' = ${nt(f, 4)}S$` },
        ],
        explanation: 'The load counts once; the diameter counts squared, because A = πd²/4.',
        correct: timesS(f),
        errors: [
          { value: timesS(p / s), mistake: 'Did not square the change of the diameter', why: 'The area is πd²/4, so it changes as the square of the diameter.', key: true, misconceptionId: 'area-not-squared' },
          { value: timesS(p * s * s), mistake: 'Multiplied by the area instead of dividing', why: 'The same force on a larger area gives a smaller stress.', misconceptionId: 'area-direct' },
          { value: timesS(1 / (s * s)), mistake: 'Forgot the change of the load', why: 'Stress is also proportional to the force, which has changed.', misconceptionId: 'load-ignored' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const [s, p] = readNumbers(q.prompt);
    const area = (d: number) => {
      let sum = 0;
      for (let k = 0; k < 400; k++) sum += (((k + 0.5) / 400) * d) / 400;
      return sum * d;
    };
    return near(p! / area(s!) / (1 / area(1)), lead(chosen(q)), 1e-3);
  },
};

// ---------------------------------------------------------------- strain

const STRETCHES: { L: number; x: number }[] = [];
for (const L of [1.2, 1.5, 1.6, 2.4, 2.5, 3.2, 4, 5, 8])
  for (const x of [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.4, 3, 3.6]) {
    const e = x / (L * 1000);
    if (e >= 1e-4 && e <= 1.25e-3 && !near(e, 5e-4, 1e-9) && handOk(e)) STRETCHES.push({ L, x });
  }
const BY_PERCENT = STRETCHES.filter(({ L, x }) => tidy(x / (L * 10), 3));

export const strainLength: Template<NumericQuestion> = {
  ...meta('strain-length', 'strain', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    if (rng.bool()) {
      const { L, x } = rng.pick(STRETCHES);
      const e = x / (L * 1000);
      return numeric({
        prompt: `A metal wire ${L} m long becomes ${x} mm longer when a load is hung from it. What is the longitudinal strain of the wire?`,
        conventions: ['Strain has no unit.', sig3],
        hints: ['Strain = change in length/original length.', 'Put both lengths in the same unit.'],
        working: [
          { title: 'Same unit', text: `$L = ${L}\\ \\text{m} = ${nt(L * 1000)}\\ \\text{mm}$` },
          { title: 'Strain', text: `$\\dfrac{\\Delta L}{L} = \\dfrac{${x}}{${nt(L * 1000)}} = ${t3(e)}$` },
        ],
        explanation: 'The strain is the extension of each metre of the wire, in metres.',
        exact: e,
        unit: '1',
        errors: [
          { value: x / L, mistake: 'Divided millimetres by metres', why: 'Both lengths must be in the same unit, so that the ratio has none.', key: true, misconceptionId: 'units-not-matched' },
          { value: 1 / e, mistake: 'Divided the length by the extension', why: 'Strain is the change divided by the original length: a very small number for a metal.', misconceptionId: 'strain-inverted' },
        ],
      });
    }
    const { L, x } = rng.pick(BY_PERCENT);
    const p = x / (L * 10);
    return numeric({
      prompt: `A metal wire ${L} m long is stretched until its longitudinal strain is ${nt(p, 3)}%. By how many millimetres does it become longer?`,
      conventions: [sig3],
      hints: ['A strain of 1% is 1/100.', 'Extension = strain × original length.'],
      working: [
        { title: 'Strain as a fraction', text: `$${nt(p, 3)}\\% = ${t3(p / 100)}$` },
        { title: 'Extension', text: `$\\Delta L = ${t3(p / 100)}\\times${nt(L * 1000)}\\ \\text{mm} = ${t3(x)}$ mm` },
      ],
      explanation: 'Even close to its limit, a metal wire stretches by very little.',
      exact: x,
      unit: 'mm',
      errors: [
        { value: 100 * x, mistake: 'Used the percentage as the fraction', why: 'Divide the percentage by 100 before you multiply.', key: true, misconceptionId: 'percent-as-fraction' },
        { value: x / 1000, mistake: 'Gave the extension in metres', why: 'Strain × length in metres gives metres; change the result to millimetres.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const [L, v] = readNumbers(q.prompt);
    // Add up the extensions of 1000 equal pieces of the wire.
    const strain = q.unit === '1' ? (q.exact ?? NaN) : v! / 100;
    let mm = 0;
    for (let k = 0; k < 1000; k++) mm += strain * L!;
    return near(mm, q.unit === '1' ? v! : (q.exact ?? NaN), 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const EDGES = [0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.11, 0.12, 0.13, 0.14, 0.16, 0.17, 0.18, 0.21] as const;

export const volumeStrain: Template<NumericQuestion> = {
  ...meta('volume-strain', 'strain', 'medium'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const x = rng.pick(EDGES);
    const y = 3 * x;
    const note = 'The changes are very small, so leave out products of small changes.';
    if (rng.bool())
      return numeric({
        prompt: `A metal cube is pressed equally on all sides, and each of its edges becomes ${x}% shorter. By what percentage does its volume become smaller?`,
        conventions: [note, sig3],
        hints: ['V = a³. How does a small change of a change V?'],
        working: [
          { title: 'Three directions', text: `$V = a^3$, so $\\dfrac{\\Delta V}{V} = 3\\,\\dfrac{\\Delta a}{a}$` },
          { title: 'Answer', text: `$3\\times${x}\\% = ${t3(y)}\\%$` },
        ],
        explanation: 'Length, breadth and height each make the volume smaller by the same fraction.',
        exact: y,
        unit: '%',
        errors: [
          { value: x, mistake: 'Took the volume strain as the strain of an edge', why: 'All three directions become shorter, so the three fractions add.', key: true, misconceptionId: 'volume-strain-as-edge' },
          { value: 2 * x, mistake: 'Counted only two directions', why: '2 × the strain of an edge is right for the area of a face; a volume has three directions.', misconceptionId: 'volume-strain-as-area' },
        ],
      });
    return numeric({
      prompt: `A solid metal ball is pressed equally on all sides, and its volume becomes ${nt(y)}% smaller. By what percentage does its radius become smaller?`,
      conventions: [note, sig3],
      hints: ['V goes as r³. How is a small change of V shared out?'],
      working: [
        { title: 'Three directions', text: '$V\\propto r^3$, so $\\dfrac{\\Delta V}{V} = 3\\,\\dfrac{\\Delta r}{r}$' },
        { title: 'Answer', text: `$\\dfrac{${nt(y)}\\%}{3} = ${t3(x)}\\%$` },
      ],
      explanation: 'The radius shrinks by one third of the fraction by which the volume shrinks.',
      exact: x,
      unit: '%',
      errors: [
        { value: y, mistake: 'Took the strain of the radius as the volume strain', why: 'The volume strain comes from three equal changes, so each is one third of it.', key: true, misconceptionId: 'volume-strain-as-edge' },
        { value: y / 2, mistake: 'Divided by 2, as for an area', why: 'An area goes as r², but a volume goes as r³.', misconceptionId: 'volume-strain-as-area' },
        { value: 3 * y, mistake: 'Multiplied by 3 instead of dividing', why: 'The volume changes by the larger fraction, the radius by one third of it.', misconceptionId: 'edge-strain-tripled' },
      ],
    });
  },
  verify: (q) => {
    const [v] = readNumbers(q.prompt);
    const edge = q.prompt.includes('cube') ? v! : (q.exact ?? NaN);
    const volume = q.prompt.includes('cube') ? (q.exact ?? NaN) : v!;
    return near((1 - (1 - edge / 100) ** 3) * 100, volume, 0.005) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- hookes-law

const LOADS: { F1: number; F2: number; e1: number }[] = [];
for (const F1 of [20, 40, 50, 60, 80])
  for (const r of [1.25, 1.5, 1.75, 2.5, 3.5])
    for (const e1 of [0.4, 0.6, 0.8, 1.2, 1.6]) {
      const [F2, e2] = [F1 * r, e1 * r];
      if (tidy(F2, 0) && e2 <= 4 && tidy(e2, 3) && handOk(e2) && farFrom(e2, [e1 / r, e2 * r, e2 - e1])) LOADS.push({ F1, F2, e1 });
    }

export const hookeScale: Template<NumericQuestion> = {
  ...meta('hooke-scale', 'hookes-law', 'easy'),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { F1, F2, e1 } = rng.pick(LOADS);
    const r = F2 / F1;
    const e2 = e1 * r;
    return numeric({
      prompt: `A load of ${F1} N makes a long wire ${e1} mm longer. By how many millimetres is the wire longer than its unloaded length when the load is ${F2} N?`,
      conventions: [LINEAR, LIGHT, sig3],
      hints: ['Within the proportional limit the extension is proportional to the load.'],
      working: [
        { title: 'Proportion', text: `$\\dfrac{e_2}{e_1} = \\dfrac{F_2}{F_1} = \\dfrac{${F2}}{${F1}} = ${nt(r)}$` },
        { title: 'Answer', text: `$e_2 = ${nt(r)}\\times${e1} = ${t3(e2)}$ mm` },
      ],
      explanation: 'The same wire has the same length and area, so stress ∝ strain becomes load ∝ extension.',
      exact: e2,
      unit: 'mm',
      errors: [
        { value: e1 / r, mistake: 'Used an inverse proportion', why: 'A larger load stretches the wire more, not less.', key: true, misconceptionId: 'inverse-proportion' },
        { value: e1 * r * r, mistake: 'Used the square of the ratio of the loads', why: 'The extension is proportional to the load itself; it is the stored energy that goes as the square.', misconceptionId: 'extension-squared' },
        { value: e2 - e1, mistake: 'Gave only the extra extension', why: 'The question asks for the whole extension from the unloaded length.', misconceptionId: 'extra-only' },
      ],
    });
  },
  verify: (q) => {
    const [F1, e1, F2] = readNumbers(q.prompt);
    // Add the load newton by newton; each newton stretches the wire by the same amount.
    let e = 0;
    for (let k = 0; k < F2!; k++) e += e1! / F1!;
    return near(e, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const CORDS: { L0: number; c: number; F1: number; F2: number }[] = [];
for (const L0 of [40, 45, 50, 60, 80, 90])
  for (const c of [0.5, 1, 1.5, 2])
    for (const [F1, F2] of [[4, 10], [5, 8], [6, 10], [4, 6], [3, 8], [5, 15]] as const) {
      const [L1, L2] = [L0 + c * F1, L0 + c * F2];
      if (L2 <= 1.35 * L0 && tidy(L1, 1) && tidy(L2, 1) && handOk(L0) && farFrom(L0, [L1, 2 * L1 - L2, (L1 * F2 + L2 * F1) / (F1 + F2)])) CORDS.push({ L0, c, F1, F2 });
    }

export const naturalLength: Template<NumericQuestion> = {
  ...meta('natural-length', 'hookes-law', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { L0, c, F1, F2 } = rng.pick(CORDS);
    const [L1, L2] = [L0 + c * F1, L0 + c * F2];
    return numeric({
      prompt: `A light elastic cord is ${nt(L1, 1)} cm long when it is pulled with a force of ${F1} N, and ${nt(L2, 1)} cm long when it is pulled with ${F2} N. What is its length without any pull, in cm?`,
      conventions: ['The cord obeys Hooke’s law over this range.', sig3],
      hints: ['Extension = length − natural length, and it is proportional to the force.', 'Find first by how much the cord stretches for each newton.'],
      working: [
        { title: 'Stretch for each newton', text: `$\\dfrac{${nt(L2, 1)} - ${nt(L1, 1)}}{${F2} - ${F1}} = ${nt(c, 2)}$ cm/N` },
        { title: 'Take the first stretch away', text: `$L_0 = ${nt(L1, 1)} - ${F1}\\times${nt(c, 2)} = ${t3(L0)}$ cm` },
        { title: 'As a formula', text: '$L_0 = \\dfrac{L_1F_2 - L_2F_1}{F_2 - F_1}$' },
      ],
      explanation: 'The length is not proportional to the force; only the extension is.',
      exact: L0,
      unit: 'cm',
      errors: [
        { value: L1, mistake: 'Took the shorter length as the natural length', why: `The cord is already stretched by the pull of ${F1} N.`, key: true, misconceptionId: 'shorter-is-natural' },
        { value: 2 * L1 - L2, mistake: 'Took the difference of the lengths away from the shorter one', why: `The difference belongs to the extra pull of ${F2 - F1} N, not to the first pull of ${F1} N.`, misconceptionId: 'difference-subtracted' },
        { value: (L1 * F2 + L2 * F1) / (F1 + F2), mistake: 'Used plus signs in the formula, which averages the lengths', why: 'An average lies between the two lengths; the natural length is shorter than both.', misconceptionId: 'lengths-averaged' },
      ],
    });
  },
  verify: (q) => {
    const [L1, F1, L2, F2] = readNumbers(q.prompt);
    // The natural length is the one for which extension/force comes out the same for both pulls.
    let [lo, hi] = [0, L1! - 1e-9];
    for (let k = 0; k < 200; k++) {
      const mid = (lo + hi) / 2;
      if ((L1! - mid) / F1! > (L2! - mid) / F2!) lo = mid;
      else hi = mid;
    }
    return near((lo + hi) / 2, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- stress-strain-curve

const LIMITS: { S: number; A: number; f: number }[] = [];
for (const S of [196, 245, 294, 392, 490])
  for (const A of [0.5, 1, 2, 2.5, 4, 5, 8])
    for (const f of [2, 4, 5, 8]) {
      const m = (S * A) / (g * f);
      if (m >= 2 && handOk(m)) LIMITS.push({ S, A, f });
    }

export const breakingLoad: Template<NumericQuestion> = {
  ...meta('breaking-load', 'stress-strain-curve', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { S, A, f } = rng.pick(LIMITS);
    const m = (S * A) / (g * f);
    return numeric({
      prompt: `A metal wire with an area of cross-section of ${A} mm² breaks at a stress of ${S} MPa. To be safe, the stress must not be more than 1/${f} of this. What is the largest mass that may hang at rest from the wire, in kg?`,
      conventions: [g_NOTE, LIGHT, '1 MPa = 10⁶ N/m² = 1 N/mm².', sig3],
      hints: ['Find the largest safe stress first.', 'Force = stress × area; then divide by g.'],
      working: [
        { title: 'Safe stress', text: `$\\dfrac{${S}}{${f}} = ${nt(S / f, 3)}$ MPa $= ${nt(S / f, 3)}\\ \\text{N/mm}^2$` },
        { title: 'Largest weight', text: `$mg = ${nt(S / f, 3)}\\times${A} = ${nt((S * A) / f, 3)}$ N` },
        { title: 'Answer', text: `$m = \\dfrac{${nt((S * A) / f, 3)}}{${g}} = ${t3(m)}$ kg` },
      ],
      explanation: `The number ${f} is the safety factor. It allows for jerks, wear and flaws in the metal.`,
      exact: m,
      unit: 'kg',
      errors: [
        { value: m * f, mistake: 'Loaded the wire up to its breaking stress', why: 'The safe stress is only a fraction of the breaking stress.', key: true, misconceptionId: 'factor-forgotten' },
        { value: m * g, mistake: 'Gave the weight in newtons', why: 'Stress × area is a force. Divide by g to get the mass.', misconceptionId: 'force-for-mass' },
        { value: m * f * f, mistake: 'Multiplied by the safety factor', why: 'The safe stress is smaller than the breaking stress, so divide by the factor.', misconceptionId: 'factor-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [A, S, , f] = readNumbers(q.prompt);
    // Hang the mass: the stress must come out as the f-th part of the breaking stress.
    return near(((q.exact ?? NaN) * gOf(q)) / (A! * 1e-6), (S! * 1e6) / f!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

interface Line {
  x: number;
  y: number;
}
const LINES: { P: Line; Q: Line }[] = [];
const slope = ({ x, y }: Line) => y / x;
const xs = [1, 1.5, 2, 2.5, 3];
const ys = [50, 100, 150, 200, 250];
for (const xp of xs)
  for (const yp of ys)
    for (const xq of xs)
      for (const yq of ys) {
        const [P, Q] = [{ x: xp, y: yp }, { x: xq, y: yq }];
        if (Math.min(slope(P), slope(Q)) < 40 || Math.max(slope(P), slope(Q)) > 210) continue;
        const r = slope(P) / slope(Q);
        if (tidy(r, 2) && r !== 1 && apart([r, 1 / r, yp / yq, xp / xq])) LINES.push({ P, Q });
      }
const linesFigure = (P: Line, Q: Line): GraphFigure => ({
  type: 'graph',
  xLabel: 'strain',
  yLabel: 'stress',
  xUnit: '× 10⁻³',
  yUnit: 'MPa',
  x: [0, 3.5],
  y: [0, 300],
  gridStep: [0.5, 50],
  series: [
    { label: 'P', points: [[0, 0], [P.x, P.y]], style: 'solid' },
    { label: 'Q', points: [[0, 0], [Q.x, Q.y]], style: 'dashed' },
  ],
  ariaSummary: `Stress against strain for two wires, two straight lines from the origin. The line P ends at a strain of ${P.x} times ten to the minus three and a stress of ${P.y} MPa. The line Q ends at a strain of ${Q.x} times ten to the minus three and a stress of ${Q.y} MPa.`,
});
const times = (x: number) => `${n(x, 3)} times`;

export const twoLines: Template<McqQuestion> = {
  ...meta('two-lines', 'stress-strain-curve', 'medium'),
  kind: 'mcq',
  marks: 2,
  generate(rng) {
    const { P, Q } = rng.pick(LINES);
    const r = slope(P) / slope(Q);
    return mcq(
      rng,
      {
        prompt: 'The graph shows stress against strain for two wires, P (solid line) and Q (dashed line), made of different metals. Each line ends at the proportional limit of its wire. How many times the Young’s modulus of Q is that of P?',
        conventions: ['Read the points at the ends of the lines from the grid.'],
        hints: ['Young’s modulus is the slope of the straight part of the stress–strain graph.', 'Find the slope of each line, stress/strain, from its end point.'],
        working: [
          { title: 'Slope of P', text: `$\\dfrac{${P.y}\\times10^6}{${P.x}\\times10^{-3}} = ${t3(slope(P) * 1e9)}$ Pa` },
          { title: 'Slope of Q', text: `$\\dfrac{${Q.y}\\times10^6}{${Q.x}\\times10^{-3}} = ${t3(slope(Q) * 1e9)}$ Pa` },
          { title: 'Ratio', text: `$\\dfrac{Y_P}{Y_Q} = ${nt(r, 3)}$` },
        ],
        explanation: 'The steeper line belongs to the stiffer metal. How far a line goes tells about strength, not about stiffness.',
        correct: times(r),
        errors: [
          { value: times(1 / r), mistake: 'Compared Q with P, or strain/stress instead of stress/strain', why: 'The modulus is stress/strain, and the question asks for the modulus of P divided by that of Q.', key: true, misconceptionId: 'slope-inverted' },
          { value: times(P.y / Q.y), mistake: 'Compared only the stresses at the ends of the lines', why: 'The strains there differ too. The modulus is the slope, stress/strain.', misconceptionId: 'stress-ratio-only' },
          { value: times(P.x / Q.x), mistake: 'Compared only the strains at the ends of the lines', why: 'The modulus is the slope of a line, stress/strain, not how far the line goes.', misconceptionId: 'strain-ratio-only' },
        ],
        figure: linesFigure(P, Q),
      },
      { correct: r, of: lead },
    );
  },
  verify: (q) => {
    const figure = q.figure as GraphFigure;
    // Read both lines at the same strain: there the stresses are in the ratio of the moduli.
    const at = (k: number) => (figure.series[k]!.points[1]![1] / figure.series[k]!.points[1]![0]) * 0.8;
    return near(at(0) / at(1), lead(chosen(q)), 1e-3);
  },
};

export const stressTemplates = [stressArea, stressDiameter, stressRatio];
export const strainTemplates = [strainLength, volumeStrain];
export const hookeTemplates = [hookeScale, naturalLength];
export const curveTemplates = [breakingLoad, twoLines];
