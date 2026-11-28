import type { NumericQuestion } from '@centum/content-schema';
import { capacitorNetwork, chargeSharing, insertDielectric, parallelPlate } from '@centum/em-sim';
import type { Template } from '@centum/generators';
import {
  CALCULATOR_NOTE,
  CBSE,
  CHAPTER,
  ENTRANCE,
  EPS0,
  EPS0_NOTE,
  EPS0_TEX,
  NAMES,
  agrees,
  an,
  circuit,
  energyUnit,
  figureClashes,
  n,
  numeric,
  precision,
  readNumbers,
  show,
  unitTex,
} from './kit';

/**
 * Capacitors (concepts `capacitance`, `combinations` and `capacitor-energy`; reprint 2.11–2.15). Every answer is
 * re-found in @centum/em-sim: plate capacitances from the field σ/ε₀ region by region (parallelPlate, with the
 * constant ε₀ that the prompt states), networks and single capacitors by a nodal solve (capacitorNetwork), charge
 * sharing as two networks (chargeSharing), and a dielectric slid in with the battery on or off (insertDielectric).
 * No series or parallel formula is used in a `verify`. The energy stored is used as a formula only (CBSE); the work
 * done by the battery, a metal slab and two dielectrics side by side are Entrance extras.
 */

const uF = 1e-6;
/** A battery of V across capacitors in series (µF), as a network. */
function series(cs: number[], V: number) {
  const nodes = cs.map((_, i) => `n${i}`).concat(`n${cs.length}`);
  return capacitorNetwork({ nodes, capacitors: cs.map((C, i) => ({ a: `n${i}`, b: `n${i + 1}`, C: C * uF })), sources: [{ a: 'n0', b: `n${cs.length}`, V }] });
}
/** A battery of V across capacitors in parallel (µF). */
function parallel(cs: number[], V: number) {
  return capacitorNetwork({ nodes: ['top', 'bottom'], capacitors: cs.map((C) => ({ a: 'top', b: 'bottom', C: C * uF })), sources: [{ a: 'top', b: 'bottom', V }] });
}
/** C₁ from A to P in series with C₂ ∥ C₃ from P to B, on a battery of V from A to B (µF). */
function mixed(C1: number, C2: number, C3: number, V: number) {
  return capacitorNetwork({
    nodes: ['A', 'P', 'B'],
    capacitors: [
      { a: 'A', b: 'P', C: C1 * uF },
      { a: 'P', b: 'B', C: C2 * uF },
      { a: 'P', b: 'B', C: C3 * uF },
    ],
    sources: [{ a: 'A', b: 'B', V }],
  });
}
/** The plates of an air capacitor C₀ (pF) with gap d (mm): the area that gives it, for parallelPlate. */
const plates = (C0pF: number, dmm: number) => ({ A: (C0pF * 1e-12 * (dmm / 1000)) / EPS0, d: dmm / 1000 });
const scaleOf = (unit: string) => (unit === 'J' ? 1 : unit === 'mJ' ? 1e3 : 1e6);

/** C = ε₀A/d from the plates' area and gap. */
export const parallelPlateC: Template<NumericQuestion> = {
  id: `${CHAPTER}.parallel-plate`,
  chapterId: CHAPTER,
  conceptId: 'capacitance',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const inCm2 = rng.bool();
    const A = inCm2 ? rng.pick([50, 100, 200, 250, 400, 500]) : rng.pick([0.01, 0.02, 0.04, 0.05, 0.1, 0.2]);
    const d = rng.pick([0.5, 1, 2, 4, 5]);
    const Am2 = inCm2 ? A * 1e-4 : A;
    const C = (EPS0 * Am2) / (d / 1000);
    return numeric({
      prompt: `A parallel-plate capacitor has two plates, each of area ${n(A)} ${inCm2 ? 'cm²' : 'm²'}, ${n(d)} mm apart with air between them. Find its capacitance.`,
      conventions: [EPS0_NOTE, 'Ignore the bending of the field at the edges of the plates.', precision(3, 'pF')],
      hints: ['C = ε₀A/d.', 'A in m² and d in m: 1 cm² = 10⁻⁴ m², 1 mm = 10⁻³ m.'],
      working: [
        { title: 'Formula', text: '$C = \\dfrac{\\varepsilon_0A}{d}$' },
        { title: 'Substitute', text: `$C = \\dfrac{${EPS0_TEX}\\times${inCm2 ? `${n(A)}\\times10^{-4}` : n(A)}}{${n(d)}\\times10^{-3}}$` },
        { title: 'Answer', text: `$C = ${show(C * 1e12, 3).tex}\\,\\text{pF}$` },
      ],
      explanation: 'A farad is huge: plates the size of a desk, a millimetre apart, make only a few hundred picofarads.',
      exact: C * 1e12,
      sig: 3,
      unit: 'pF',
      errors: [
        { value: ((EPS0 * Am2) / d) * 1e12, mistake: 'Left the gap in millimetres', why: 'd must be in metres: 1 mm = 10⁻³ m.', misconceptionId: 'area-cm2-as-m2' },
        { value: EPS0 * Am2 * (d / 1000) * 1e12, mistake: 'Multiplied by d', why: 'C = ε₀A/d: a wider gap gives less capacitance.', misconceptionId: 'c-times-d' },
        ...(inCm2 ? [{ value: ((EPS0 * A) / (d / 1000)) * 1e12, mistake: 'Used the area in cm² as if in m²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'area-cm2-as-m2' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [A, d] = readNumbers(q.prompt);
    const Am2 = q.prompt.includes('cm²') ? A! * 1e-4 : A!;
    return agrees(q, parallelPlate({ A: Am2, d: d! / 1000 }).C * 1e12);
  },
};

/** Q = CV on a battery, or C from Q and V. */
export const plateCharge: Template<NumericQuestion> = {
  id: `${CHAPTER}.plate-charge`,
  chapterId: CHAPTER,
  conceptId: 'capacitance',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const C = rng.pick([0.5, 1, 2, 2.5, 4, 5, 8, 10, 20, 47]);
    const V = rng.pick([6, 9, 12, 24, 50, 100, 200]);
    const Q = C * V;
    if (rng.bool()) {
      const figure = circuit('cap-battery', { C: `${n(C)} µF`, E: `${V} V`, S: 'S' }, `A ${V} V battery, a closed switch S and ${an(C)} ${n(C)} µF capacitor in one loop.`, { closed: 1 });
      return numeric({
        prompt: `${an(C) === 'an' ? 'An' : 'A'} ${n(C)} µF capacitor is connected to a ${V} V battery through a switch, as shown. The switch is closed and the capacitor charges fully. What charge does it hold?`,
        figure,
        conventions: [precision(3, 'µC')],
        hints: ['Q = CV.', 'With C in µF and V in volts, Q comes out in µC.'],
        working: [
          { title: 'Formula', text: '$Q = CV$' },
          { title: 'Substitute', text: `$Q = ${n(C)}\\,\\mu\\text{F}\\times${V}\\,\\text{V}$` },
          { title: 'Answer', text: `$Q = ${show(Q, 3).tex}\\,\\mu\\text{C}$ (+Q on one plate, −Q on the other)` },
        ],
        explanation: 'The charge of a capacitor means the charge on one plate; the two plates hold equal and opposite charges.',
        exact: Q,
        sig: 3,
        unit: 'µC',
        errors: [
          { value: C / V, mistake: 'Divided C by V', why: 'C = Q/V, so Q = CV.', misconceptionId: 'q-is-c-over-v' },
          { value: V / C, mistake: 'Divided V by C', why: 'Q = CV.', misconceptionId: 'q-is-c-over-v' },
          { value: 2 * Q, mistake: 'Added the charges on both plates', why: 'The plates hold +Q and −Q; the capacitor’s charge is Q.', misconceptionId: 'c-depends-on-q' },
        ],
      });
    }
    return numeric({
      prompt: `When a capacitor is connected to a ${V} V supply, each of its plates takes a charge of ${n(Q)} µC (one positive, one negative). What is its capacitance?`,
      conventions: [precision(3, 'µF')],
      hints: ['C = Q/V, with Q the charge on one plate.'],
      working: [
        { title: 'Formula', text: '$C = \\dfrac{Q}{V}$' },
        { title: 'Substitute', text: `$C = \\dfrac{${n(Q)}\\,\\mu\\text{C}}{${V}\\,\\text{V}}$` },
        { title: 'Answer', text: `$C = ${show(C, 3).tex}\\,\\mu\\text{F}$` },
      ],
      explanation: 'The capacitance is fixed by the capacitor itself: doubling V would double Q and leave C unchanged.',
      exact: C,
      sig: 3,
      unit: 'µF',
      errors: [
        { value: Q * V, mistake: 'Multiplied Q by V', why: 'C = Q/V.', misconceptionId: 'q-is-c-over-v' },
        { value: V / Q, mistake: 'Divided V by Q', why: 'C = Q/V, charge per volt.', misconceptionId: 'q-is-c-over-v' },
        { value: (2 * Q) / V, mistake: 'Added the charges on both plates', why: 'Q is the charge on one plate.', misconceptionId: 'c-depends-on-q' },
      ],
    });
  },
  verify: (q) => {
    if (q.unit === 'µC') {
      const [C, V] = readNumbers(q.prompt);
      return agrees(q, series([C!], V!).charges[0]! / uF);
    }
    const [V, Q] = readNumbers(q.prompt);
    // A trial 1 µF on V volts holds V µC; the capacitor's C is in proportion to its charge.
    return agrees(q, Q! / (series([1], V!).charges[0]! / uF));
  },
};

/** The same plates with the gap or area changed and a dielectric filling the gap: C = KC₀ × (A′/A)/(d′/d). */
export const dielectricFill: Template<NumericQuestion> = {
  id: `${CHAPTER}.dielectric-fill`,
  chapterId: CHAPTER,
  conceptId: 'capacitance',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const C0 = rng.pick([5, 10, 12, 15, 20, 25, 40, 50]);
    const K = rng.pick([2, 3, 4, 5, 7, 8]);
    const change = rng.pick(['none', 'gap2', 'gap3', 'area2'] as const);
    const factor = change === 'gap2' ? 1 / 2 : change === 'gap3' ? 1 / 3 : change === 'area2' ? 1 / 2 : 1;
    const C = K * C0 * factor;
    const words = change === 'none' ? '' : change === 'gap2' ? 'The plates are moved to twice their distance apart, and the' : change === 'gap3' ? 'The plates are moved to three times their distance apart, and the' : 'One plate is replaced by one of half the area, and the';
    return numeric({
      prompt: `A parallel-plate capacitor with air between its plates has a capacitance of ${C0} pF. ${change === 'none' ? 'The' : words} gap between the plates is then filled completely with a dielectric of dielectric constant ${K}. What is the new capacitance?`,
      conventions: [precision(3, 'pF')],
      hints: ['C = Kε₀A/d: K multiplies it, A in proportion, d in inverse proportion.', change === 'area2' ? 'Only the area facing both plates counts: it is halved.' : 'Start from C₀ and apply each change in turn.'],
      working: [
        { title: 'Formula', text: '$C = \\dfrac{K\\varepsilon_0A\'}{d\'} = K\\,\\dfrac{A\'/A}{d\'/d}\\,C_0$' },
        { title: 'Substitute', text: `$C = ${K}\\times${change === 'none' ? '1' : n(factor, 4)}\\times${C0}\\,\\text{pF}$` },
        { title: 'Answer', text: `$C = ${show(C, 3).tex}\\,\\text{pF}$` },
      ],
      explanation: 'A dielectric filling the gap multiplies the capacitance by K, whatever the plates’ size and spacing.',
      exact: C,
      sig: 3,
      unit: 'pF',
      errors: [
        { value: (C0 * factor) / K, mistake: 'Divided by K', why: 'A dielectric increases the capacitance: C = KC₀.', misconceptionId: 'k-divides-c' },
        ...(change === 'none' ? [] : [{ value: K * C0, mistake: 'Ignored the change to the plates', why: 'C depends on A/d as well as on K.', misconceptionId: 'c-times-d' }]),
        ...(change === 'gap2' || change === 'gap3' ? [{ value: (K * C0) / factor, mistake: 'Multiplied by the new spacing', why: 'C ∝ 1/d: moving the plates apart lowers C.', misconceptionId: 'c-times-d' }] : []),
      ],
    });
  },
  verify: (q) => {
    const [C0, K] = readNumbers(q.prompt).filter((x) => x !== 0);
    const base = plates(C0!, 1);
    const A = q.prompt.includes('half the area') ? base.A / 2 : base.A;
    const d = q.prompt.includes('twice their distance') ? base.d * 2 : q.prompt.includes('three times their distance') ? base.d * 3 : base.d;
    return agrees(q, parallelPlate({ A, d, K: K! }).C * 1e12);
  },
};

/** An air capacitor C₀ on V; a slab of K filling the gap goes in with the battery connected (new Q) or not (new V). */
export const dielectricBattery: Template<NumericQuestion> = {
  id: `${CHAPTER}.dielectric-battery`,
  chapterId: CHAPTER,
  conceptId: 'capacitance',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const C0 = rng.pick([10, 20, 25, 40, 50, 100, 200]);
    const V = rng.pick([12, 24, 50, 60, 100, 120, 200]);
    const K = rng.pick([2, 3, 4, 5, 6, 8]);
    const connected = rng.bool();
    const Q0 = C0 * V; // pC
    const figure = circuit('cap-battery', { C: `${C0} pF`, E: `${V} V`, S: 'S', K: `K = ${K}` }, connected ? `A ${V} V battery, a closed switch S and a ${C0} pF capacitor with a dielectric slab between its plates.` : `A ${V} V battery, an open switch S and a ${C0} pF capacitor with a dielectric slab between its plates.`, { closed: connected ? 1 : 0 });
    const lead = `A ${C0} pF air-filled parallel-plate capacitor is charged by a ${V} V battery.`;
    if (connected) {
      const Q = K * Q0;
      if (figureClashes(figure, Q / 1000)) return null;
      return numeric({
        prompt: `${lead} With the battery still connected, a slab of dielectric constant ${K} is slid in to fill the gap completely, as shown. What is the charge on the capacitor now?`,
        figure,
        conventions: [precision(3, 'nC')],
        hints: ['With the battery connected, the voltage across the plates stays at the battery’s.', 'C becomes KC₀, so Q = KC₀V.'],
        working: [
          { title: 'What stays', text: `V stays ${V} V; $C = KC_0 = ${K}\\times${C0} = ${K * C0}\\,\\text{pF}$` },
          { title: 'Charge', text: `$Q = CV = ${K * C0}\\,\\text{pF}\\times${V}\\,\\text{V} = ${n(Q)}\\,\\text{pC}$` },
          { title: 'Answer', text: `$Q = ${show(Q / 1000, 3).tex}\\,\\text{nC}$, ${K} times the charge before` },
        ],
        explanation: 'The battery pumps extra charge on to the plates to keep V fixed as C rises.',
        exact: Q / 1000,
        sig: 3,
        unit: 'nC',
        errors: [
          { value: Q0 / 1000, mistake: 'Kept the charge fixed', why: 'Q stays fixed only when the battery is disconnected first.', misconceptionId: 'battery-q-fixed' },
          { value: Q0 / K / 1000, mistake: 'Divided by K', why: 'The capacitance rises K times, and so does Q at fixed V.', misconceptionId: 'k-divides-c' },
        ],
      });
    }
    const Vnew = V / K;
    if (figureClashes(figure, Vnew)) return null;
    return numeric({
      prompt: `${lead} The battery is then disconnected, and a slab of dielectric constant ${K} is slid in to fill the gap completely, as shown. What is the potential difference across the plates now?`,
      figure,
      conventions: [precision(3, 'V')],
      hints: ['With the battery disconnected, the charge has nowhere to go: Q stays fixed.', 'C becomes KC₀, so V = Q/(KC₀).'],
      working: [
        { title: 'What stays', text: `$Q = C_0V = ${C0}\\,\\text{pF}\\times${V}\\,\\text{V} = ${n(Q0)}\\,\\text{pC}$, fixed` },
        { title: 'Voltage', text: `$V' = \\dfrac{Q}{KC_0} = \\dfrac{${n(Q0)}}{${K}\\times${C0}}$` },
        { title: 'Answer', text: `$V' = ${show(Vnew, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The bound charges on the slab’s faces cut the field between the plates K times, so the voltage falls K times.',
      exact: Vnew,
      sig: 3,
      unit: 'V',
      errors: [
        { value: V, mistake: 'Kept the voltage fixed', why: 'V stays fixed only while the battery is connected.', misconceptionId: 'disconnected-v-fixed' },
        { value: V * K, mistake: 'Multiplied by K', why: 'With Q fixed and C up K times, V = Q/C falls K times.', misconceptionId: 'k-divides-c' },
      ],
    });
  },
  verify: (q) => {
    const [C0, V, K] = readNumbers(q.prompt);
    const { A, d } = plates(C0!, 1);
    const connected = q.prompt.includes('still connected');
    const after = insertDielectric({ A, d, V: V!, K: K!, battery: connected ? 'connected' : 'disconnected' }).after;
    return agrees(q, connected ? after.Q * 1e9 : after.V);
  },
};

/** A slab of thickness t and constant K in a gap d: C = C₀d/(d − t + t/K). */
export const partialSlab: Template<NumericQuestion> = {
  id: `${CHAPTER}.partial-slab`,
  chapterId: CHAPTER,
  conceptId: 'capacitance',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const d = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const t = rng.pick([1, 2, 3, 4, 5, 6].filter((x) => x < d));
    const K = rng.pick([2, 3, 4, 5, 6, 8]);
    const C0 = rng.pick([10, 12, 15, 20, 24, 30, 40, 60]);
    const C = (C0 * d) / (d - t + t / K);
    return numeric({
      prompt: `A parallel-plate capacitor has its plates ${d} mm apart, and with air between them its capacitance is ${C0} pF. A slab of dielectric constant ${K} and thickness ${t} mm, with the same area as the plates, is placed between them parallel to the plates. Find the new capacitance.`,
      conventions: ['Ignore the bending of the field at the edges of the plates.', precision(3, 'pF')],
      hints: ['With charge ±Q on the plates, the field is E₀ in the air and E₀/K in the slab.', 'V = E₀(d − t) + (E₀/K)t, so C = ε₀A/(d − t + t/K) = C₀d/(d − t + t/K).'],
      working: [
        { title: 'Formula', text: '$C = \\dfrac{\\varepsilon_0A}{d - t + t/K} = \\dfrac{C_0\\,d}{d - t + t/K}$' },
        { title: 'Substitute', text: `$C = \\dfrac{${C0}\\times${d}}{${d} - ${t} + ${t}/${K}} = \\dfrac{${C0 * d}}{${n(d - t + t / K, 4)}}$` },
        { title: 'Answer', text: `$C = ${show(C, 3).tex}\\,\\text{pF}$` },
      ],
      explanation: 'A slab thinner than the gap raises C, but by less than K: only the part of the gap it fills has its field reduced.',
      exact: C,
      sig: 3,
      unit: 'pF',
      errors: [
        { value: K * C0, mistake: 'Treated the slab as filling the gap', why: 'Air is left in a width d − t, where the field is not reduced.', misconceptionId: 'slab-fills-gap' },
        { value: (C0 * d) / (d - t + t * K), mistake: 'Wrote d − t + tK', why: 'The slab’s field is E₀/K, so its width counts as t/K.', misconceptionId: 'slab-t-over-k-wrong' },
        { value: (C0 * d) / (d + t / K), mistake: 'Added t/K without taking t off the air gap', why: 'The air now fills only d − t.', misconceptionId: 'slab-t-over-k-wrong' },
      ],
    });
  },
  verify: (q) => {
    const [d, C0, K, t] = readNumbers(q.prompt);
    const { A } = plates(C0!, d!);
    return agrees(q, parallelPlate({ A, d: d! / 1000, slab: { t: t! / 1000, K: K! } }).C * 1e12);
  },
};

/** Sets of capacitors (µF) whose series value works out by hand. */
const SERIES_SETS: number[][] = [[3, 6], [4, 12], [6, 12], [10, 15], [20, 30], [12, 24], [8, 8], [5, 20], [2, 3, 6], [4, 4, 2], [12, 6, 4], [6, 6, 3], [10, 10, 5], [3, 3, 3], [4, 6, 12], [10, 15, 30], [8, 8, 4]];

/** The equivalent capacitance of two or three in series. */
export const seriesCombo: Template<NumericQuestion> = {
  id: `${CHAPTER}.series-combo`,
  chapterId: CHAPTER,
  conceptId: 'combinations',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const cs = rng.shuffle(rng.pick(SERIES_SETS));
    const ceq = 1 / cs.reduce((s, c) => s + 1 / c, 0);
    const labels: Record<string, string> = Object.fromEntries(cs.map((c, i) => [`C${i + 1}`, `${c} µF`]));
    const figure = circuit('cap-series', labels, `Capacitors in series across a battery: ${cs.map((c) => `${c} µF`).join(', ')}.`, { n: cs.length });
    if (figureClashes(figure, ceq)) return null;
    return numeric({
      prompt: `Capacitors of ${cs.slice(0, -1).map((c) => `${c} µF`).join(', ')} and ${cs[cs.length - 1]} µF are joined in series, as shown. What is their equivalent capacitance?`,
      figure,
      conventions: [precision(3, 'µF')],
      hints: ['In series, 1/C = 1/C₁ + 1/C₂ + …', 'Invert the sum at the end.'],
      working: [
        { title: 'Formula', text: `$\\dfrac{1}{C} = ${cs.map((c) => `\\dfrac{1}{${c}}`).join(' + ')}$` },
        { title: 'Sum', text: `$\\dfrac{1}{C} = ${n(1 / ceq, 4)}\\,\\mu\\text{F}^{-1}$` },
        { title: 'Answer', text: `$C = ${show(ceq, 3).tex}\\,\\mu\\text{F}$` },
      ],
      explanation: 'A series combination is smaller than its smallest member, like plates moved further apart.',
      exact: ceq,
      sig: 3,
      unit: 'µF',
      errors: [
        { value: cs.reduce((s, c) => s + c, 0), mistake: 'Added the capacitances', why: 'Capacitances add in parallel; in series their reciprocals add.', misconceptionId: 'series-adds' },
        { value: 1 / ceq, mistake: 'Gave 1/C instead of C', why: 'The sum of reciprocals is 1/C: invert it.', misconceptionId: 'series-reciprocal-not-inverted' },
      ],
    });
  },
  verify: (q) => {
    const cs = readNumbers(q.prompt);
    const net = series(cs, 1);
    return agrees(q, Math.abs(net.sourceCharges[0]!) / uF);
  },
};

/** Two or three in parallel on a battery: the total charge drawn. */
export const parallelCombo: Template<NumericQuestion> = {
  id: `${CHAPTER}.parallel-combo`,
  chapterId: CHAPTER,
  conceptId: 'combinations',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const count = rng.pick([2, 3]);
    const cs = Array.from({ length: count }, () => rng.pick([1, 2, 3, 4, 5, 6, 8, 10]));
    const V = rng.pick([5, 6, 10, 12, 20, 25, 50]);
    const total = cs.reduce((s, c) => s + c, 0);
    const Q = total * V;
    const labels: Record<string, string> = Object.fromEntries(cs.map((c, i) => [`C${i + 1}`, `${c} µF`]));
    const figure = circuit('cap-parallel', { ...labels, E: `${V} V` }, `Capacitors in parallel across a ${V} V battery: ${cs.map((c) => `${c} µF`).join(', ')}.`, { n: count });
    return numeric({
      prompt: `Capacitors of ${cs.slice(0, -1).map((c) => `${c} µF`).join(', ')} and ${cs[cs.length - 1]} µF are joined in parallel across a ${V} V battery, as shown. What total charge does the battery supply?`,
      figure,
      conventions: [precision(3, 'µC')],
      hints: ['In parallel every capacitor has the full battery voltage.', 'Q = (C₁ + C₂ + …)V.'],
      working: [
        { title: 'Equivalent', text: `$C = ${cs.join(' + ')} = ${total}\\,\\mu\\text{F}$` },
        { title: 'Charge', text: `$Q = CV = ${total}\\times${V}$` },
        { title: 'Answer', text: `$Q = ${show(Q, 3).tex}\\,\\mu\\text{C}$` },
      ],
      explanation: 'Each capacitor takes its own C × V; the battery supplies the sum.',
      exact: Q,
      sig: 3,
      unit: 'µC',
      errors: [
        { value: V / cs.reduce((s, c) => s + 1 / c, 0), mistake: 'Combined them as if in series', why: 'In parallel the capacitances add directly.', misconceptionId: 'parallel-reciprocal' },
        { value: cs[0]! * V, mistake: 'Gave only the first capacitor’s charge', why: 'Every capacitor in parallel takes charge from the battery.', misconceptionId: 'parallel-same-charge' },
        { value: (Q / count) * 1, mistake: 'Shared the charge equally between them', why: 'Each holds CᵢV, so the larger capacitor holds more.', misconceptionId: 'parallel-same-charge' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const V = nums[nums.length - 1]!;
    const net = parallel(nums.slice(0, -1), V);
    return agrees(q, Math.abs(net.sourceCharges[0]!) / uF);
  },
};

/** Sets (µF) for series voltage shares that work out by hand. */
const SHARE_SETS: number[][] = [[2, 8], [3, 6], [4, 12], [1, 4], [2, 3], [5, 20], [6, 12], [10, 40], [2, 3, 6], [3, 6, 6], [4, 4, 2]];

/** The voltage across (or the charge on) one capacitor of a series chain on a battery. */
export const seriesVoltage: Template<NumericQuestion> = {
  id: `${CHAPTER}.series-voltage`,
  chapterId: CHAPTER,
  conceptId: 'combinations',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const cs = rng.shuffle(rng.pick(SHARE_SETS));
    const V = rng.pick([6, 10, 12, 15, 20, 24, 30, 60]);
    const ceq = 1 / cs.reduce((s, c) => s + 1 / c, 0);
    const Q = ceq * V;
    const i = rng.int(0, cs.length - 1);
    const Vi = Q / cs[i]!;
    const askCharge = rng.bool(0.3);
    const labels: Record<string, string> = Object.fromEntries(cs.map((c, k) => [`C${k + 1}`, `${c} µF`]));
    const figure = circuit('cap-series', { ...labels, E: `${V} V` }, `Capacitors in series across a ${V} V battery: ${cs.map((c) => `${c} µF`).join(', ')}.`, { n: cs.length });
    const exact = askCharge ? Q : Vi;
    if (figureClashes(figure, exact)) return null;
    const name = `C${'₁₂₃'[i]}`;
    return numeric({
      prompt: askCharge
        ? `Capacitors of ${cs.slice(0, -1).map((c) => `${c} µF`).join(', ')} and ${cs[cs.length - 1]} µF are joined in series across a ${V} V battery, as shown. What charge does each capacitor hold?`
        : `Capacitors C₁ = ${cs[0]} µF, C₂ = ${cs[1]} µF${cs.length === 3 ? ` and C₃ = ${cs[2]} µF` : ''} are joined in series across a ${V} V battery, as shown. What is the potential difference across ${name}?`,
      figure,
      conventions: [precision(3, askCharge ? 'µC' : 'V')],
      hints: ['In series every capacitor carries the same charge Q = C_eq V.', askCharge ? 'Find C_eq first.' : `Then V across ${name} is Q/${name}: the smallest capacitor takes the largest share.`],
      working: [
        { title: 'Equivalent', text: `$\\dfrac{1}{C_{eq}} = ${cs.map((c) => `\\dfrac{1}{${c}}`).join(' + ')} \\Rightarrow C_{eq} = ${show(ceq, 4).tex}\\,\\mu\\text{F}$` },
        { title: 'Charge', text: `$Q = C_{eq}V = ${show(ceq, 4).tex}\\times${V} = ${show(Q, 4).tex}\\,\\mu\\text{C}$` },
        askCharge ? { title: 'Answer', text: `$Q = ${show(Q, 3).tex}\\,\\mu\\text{C}$ on every capacitor` } : { title: 'Answer', text: `$V_{${i + 1}} = \\dfrac{Q}{C_{${i + 1}}} = ${show(Vi, 3).tex}\\,\\text{V}$` },
      ],
      explanation: 'The voltages across capacitors in series are in inverse proportion to their capacitances, and add up to the battery voltage.',
      exact,
      sig: 3,
      unit: askCharge ? 'µC' : 'V',
      errors: askCharge
        ? [
            { value: cs.reduce((s, c) => s + c, 0) * V, mistake: 'Added the capacitances', why: 'In series 1/C_eq = Σ 1/Cᵢ.', misconceptionId: 'series-adds' },
            { value: cs[0]! * V, mistake: 'Gave one capacitor the whole battery voltage', why: 'In series the battery voltage is shared.', misconceptionId: 'series-same-voltage' },
          ]
        : [
            { value: V, mistake: 'Gave it the whole battery voltage', why: 'In series the voltages add up to the battery’s.', misconceptionId: 'series-same-voltage' },
            { value: (V * cs[i]!) / cs.reduce((s, c) => s + c, 0), mistake: 'Shared the voltage in proportion to the capacitances', why: 'With the same Q on each, V = Q/C: the smaller capacitor takes more.', misconceptionId: 'series-voltage-larger-c' },
            { value: V / cs.length, mistake: 'Shared the voltage equally', why: 'Equal shares need equal capacitances.', misconceptionId: 'series-same-voltage' },
          ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    const askCharge = q.unit === 'µC';
    const V = nums[nums.length - 1]!;
    const cs = nums.slice(0, -1);
    const net = series(cs, V);
    if (askCharge) return net.charges.every((c) => Math.abs(c - net.charges[0]!) < 1e-15) && agrees(q, net.charges[0]! / uF);
    const which = q.prompt.includes('across C₃') ? 2 : q.prompt.includes('across C₂') ? 1 : 0;
    return agrees(q, net.voltages[which]!);
  },
};

type MixedAsk = 'ceq' | 'q1' | 'v1' | 'q2' | 'v2';

/** C₁ in series with C₂ ∥ C₃ across a battery: C_eq, or the charge or voltage of one capacitor (sample paper Q31 style). */
export const mixedNetwork: Template<NumericQuestion> = {
  id: `${CHAPTER}.mixed-network`,
  chapterId: CHAPTER,
  conceptId: 'combinations',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const C2 = rng.pick([1, 2, 3, 4, 5, 6, 8, 10]);
    const C3 = rng.pick([1, 2, 3, 4, 5, 6, 8, 10]);
    const P = C2 + C3;
    const C1 = P * rng.pick([0.5, 1, 2, 3].filter((m) => Number.isInteger(P * m) && P * m <= 30));
    const E = rng.pick([6, 9, 12, 18, 24, 30, 36]);
    const ceq = (C1 * P) / (C1 + P);
    const Q = ceq * E;
    const V1 = Q / C1;
    const V23 = Q / P;
    const Q2 = C2 * V23;
    const ask = rng.pick(['ceq', 'q1', 'v1', 'q2', 'v2'] as MixedAsk[]);
    const exact = { ceq, q1: Q, v1: V1, q2: Q2, v2: V23 }[ask];
    const unit = ask === 'ceq' ? 'µF' : ask.startsWith('q') ? 'µC' : 'V';
    const figure = circuit('cap-mixed', { C1: `${C1} µF`, C2: `${C2} µF`, C3: `${C3} µF`, E: `${E} V` }, `Capacitor C₁ of ${C1} µF in series with ${C2} µF (C₂) and ${C3} µF (C₃) in parallel, across ${an(E)} ${E} V battery.`);
    if (figureClashes(figure, exact)) return null;
    const question = { ceq: 'What is the equivalent capacitance of the network?', q1: 'What charge does C₁ hold?', v1: 'What is the potential difference across C₁?', q2: 'What charge does C₂ hold?', v2: 'What is the potential difference across C₂?' }[ask];
    const wrongPair = ((C1 + C2) * C3) / (C1 + C2 + C3);
    const allSeries = 1 / (1 / C1 + 1 / C2 + 1 / C3);
    const errors = {
      ceq: [
        { value: wrongPair, mistake: 'Put C₁ in parallel with C₂ instead', why: 'C₂ and C₃ are the parallel pair; that pair is in series with C₁.', misconceptionId: 'mixed-wrong-pair' },
        { value: allSeries, mistake: 'Treated all three as in series', why: 'C₂ and C₃ share the same two nodes, so they are in parallel.', misconceptionId: 'parallel-reciprocal' },
        { value: C1 + C2 + C3, mistake: 'Added all three', why: 'C₁ is in series with the pair, so reciprocals add there.', misconceptionId: 'series-adds' },
      ],
      q1: [
        { value: C1 * E, mistake: 'Gave C₁ the whole battery voltage', why: 'C₁ shares the battery voltage with the pair in series with it.', misconceptionId: 'series-same-voltage' },
        { value: wrongPair * E, mistake: 'Combined the wrong pair first', why: 'C₂ ∥ C₃ is the pair; then it is in series with C₁.', misconceptionId: 'mixed-wrong-pair' },
        { value: allSeries * E, mistake: 'Treated all three as in series', why: 'C₂ and C₃ are in parallel.', misconceptionId: 'parallel-reciprocal' },
      ],
      v1: [
        { value: E, mistake: 'Gave C₁ the whole battery voltage', why: 'The voltages of C₁ and of the pair add up to E.', misconceptionId: 'series-same-voltage' },
        { value: V23, mistake: 'Gave the voltage across the pair instead', why: 'The larger capacitance (the pair) takes the smaller voltage.', misconceptionId: 'series-voltage-larger-c' },
        { value: E / 2, mistake: 'Split the battery voltage equally', why: 'Series voltages are in inverse proportion to the capacitances.', misconceptionId: 'series-same-voltage' },
      ],
      q2: [
        { value: Q, mistake: 'Gave C₂ the whole charge through C₁', why: 'That charge splits between C₂ and C₃ in proportion to their capacitances.', misconceptionId: 'mixed-charge-not-split' },
        { value: C2 * E, mistake: 'Gave C₂ the whole battery voltage', why: 'The pair has only E − V₁ across it.', misconceptionId: 'series-same-voltage' },
        { value: C3 * V23, mistake: 'Gave the charge on C₃', why: 'Q₂ = C₂ × V across the pair.', misconceptionId: 'mixed-charge-not-split' },
      ],
      v2: [
        { value: E, mistake: 'Gave the pair the whole battery voltage', why: 'C₁ in series takes its share first.', misconceptionId: 'series-same-voltage' },
        { value: V1, mistake: 'Gave the voltage across C₁ instead', why: 'V₂ = Q/(C₂ + C₃).', misconceptionId: 'series-voltage-larger-c' },
        { value: Q / C2, mistake: 'Put the whole charge on C₂', why: 'The charge Q splits between C₂ and C₃.', misconceptionId: 'mixed-charge-not-split' },
      ],
    }[ask];
    return numeric({
      prompt: `In the network shown, C₁ = ${C1} µF is in series with C₂ = ${C2} µF and C₃ = ${C3} µF, which are in parallel with each other, and the network is connected across ${an(E)} ${E} V battery. ${question}`,
      figure,
      conventions: [precision(3, unit)],
      hints: ['Combine C₂ ∥ C₃ first: C₂ + C₃. Then that pair in series with C₁.', 'The charge through C₁ equals the total charge on the pair; the pair shares one voltage.'],
      working: [
        { title: 'Pair', text: `$C_{23} = C_2 + C_3 = ${P}\\,\\mu\\text{F}$` },
        { title: 'Network', text: `$C_{eq} = \\dfrac{C_1C_{23}}{C_1 + C_{23}} = \\dfrac{${C1}\\times${P}}{${C1 + P}} = ${show(ceq, 4).tex}\\,\\mu\\text{F}$` },
        { title: 'Charge and voltages', text: `$Q_1 = C_{eq}E = ${show(Q, 4).tex}\\,\\mu\\text{C}, \\quad V_1 = Q_1/C_1 = ${show(V1, 4).tex}\\,\\text{V}, \\quad V_2 = Q_1/C_{23} = ${show(V23, 4).tex}\\,\\text{V}, \\quad Q_2 = C_2V_2 = ${show(Q2, 4).tex}\\,\\mu\\text{C}$` },
        { title: 'Answer', text: `$${{ ceq: 'C_{eq}', q1: 'Q_1', v1: 'V_1', q2: 'Q_2', v2: 'V_2' }[ask]} = ${show(exact, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: 'Check: V₁ + V₂ = E, and Q₂ + Q₃ = Q₁.',
      exact,
      sig: 3,
      unit,
      errors,
    });
  },
  verify: (q) => {
    const [C1, C2, C3, E] = readNumbers(q.prompt);
    const net = mixed(C1!, C2!, C3!, E!);
    const value = q.prompt.endsWith('equivalent capacitance of the network?')
      ? Math.abs(net.sourceCharges[0]!) / E! / uF
      : q.prompt.endsWith('C₁ hold?')
        ? net.charges[0]! / uF
        : q.prompt.endsWith('across C₁?')
          ? net.voltages[0]!
          : q.prompt.endsWith('C₂ hold?')
            ? net.charges[1]! / uF
            : net.voltages[1]!;
    return agrees(q, value);
  },
};

/** U = ½CV², Q²/2C or ½QV (CBSE: the formula, used, not derived). */
export const storedEnergy: Template<NumericQuestion> = {
  id: `${CHAPTER}.stored-energy`,
  chapterId: CHAPTER,
  conceptId: 'capacitor-energy',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const C = rng.pick([1, 2, 4, 5, 8, 10, 20, 25, 50, 100]);
    const V = rng.pick([10, 12, 20, 40, 50, 100, 200, 300]);
    const Q = C * V; // µC
    const U = 0.5 * C * uF * V * V;
    const { unit, scale } = energyUnit(U);
    const form = rng.pick(['CV', 'QC', 'QV'] as const);
    const article = an(C) === 'an' ? 'An' : 'A';
    const given = form === 'CV' ? `${article} ${C} µF capacitor is charged to ${V} V.` : form === 'QC' ? `${article} ${C} µF capacitor holds a charge of ${n(Q)} µC.` : `A capacitor holds a charge of ${n(Q)} µC with a potential difference of ${V} V across its plates.`;
    const tex = form === 'CV' ? `U = \\tfrac12CV^2 = \\tfrac12\\times${C}\\times10^{-6}\\times${V}^2` : form === 'QC' ? `U = \\dfrac{Q^2}{2C} = \\dfrac{(${n(Q)}\\times10^{-6})^2}{2\\times${C}\\times10^{-6}}` : `U = \\tfrac12QV = \\tfrac12\\times${n(Q)}\\times10^{-6}\\times${V}`;
    return numeric({
      prompt: `${given} How much energy is stored in it?`,
      conventions: [precision(3, unit)],
      hints: ['U = Q²/2C = ½CV² = ½QV: pick the form that fits the data.'],
      working: [
        { title: 'Formula', text: `$${tex}$` },
        { title: 'Answer', text: `$U = ${show(U * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: 'The energy is stored in the electric field between the plates and is released when the capacitor discharges.',
      exact: U * scale,
      sig: 3,
      unit,
      errors: [
        { value: 2 * U * scale, mistake: 'Left out the ½', why: 'The energy stored is half of QV.', misconceptionId: 'energy-no-half' },
        { value: form === 'QC' ? ((Q * uF) ** 2 * C * uF) / 2 * scale : 0.5 * C * uF * V * scale, mistake: form === 'QC' ? 'Wrote Q²C/2' : 'Did not square V', why: form === 'QC' ? 'U = Q²/2C: C is below.' : 'U = ½CV², with V squared.', misconceptionId: form === 'QC' ? 'energy-q2c-inverted' : 'energy-cv-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const nums = readNumbers(q.prompt);
    let C: number;
    let V: number;
    if (q.prompt.includes('is charged to')) [C, V] = nums as [number, number];
    else if (q.prompt.includes('µF capacitor holds')) {
      C = nums[0]!;
      V = nums[1]! / C;
    } else {
      V = nums[1]!;
      C = nums[0]! / V;
    }
    return agrees(q, series([C], V).energy * scaleOf(q.unit));
  },
};

/** A charged C₁ joined to an uncharged C₂: the common voltage, or the energy lost. */
export const shareCharge: Template<NumericQuestion> = {
  id: `${CHAPTER}.share-charge`,
  chapterId: CHAPTER,
  conceptId: 'capacitor-energy',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'board',
  exams: CBSE,
  version: 1,
  marks: 3,
  generate(rng) {
    const C1 = rng.pick([2, 3, 4, 5, 6, 8, 10, 12]);
    const C2 = rng.pick([1, 2, 3, 4, 6, 8, 12]);
    if (C1 === C2) return null;
    const V1 = rng.pick([10, 12, 20, 30, 50, 60, 100]);
    const Vc = (C1 * V1) / (C1 + C2);
    const before = 0.5 * C1 * uF * V1 * V1;
    const after = 0.5 * (C1 + C2) * uF * Vc * Vc;
    const lost = before - after;
    const askLoss = rng.bool();
    const who = rng.pick(NAMES);
    const lead = `${who} charges ${an(C1)} ${C1} µF capacitor to ${V1} V, disconnects it from the battery, and then connects it in parallel with an uncharged ${C2} µF capacitor.`;
    if (!askLoss) {
      return numeric({
        prompt: `${lead} What is the common potential difference across the two once the charge stops moving?`,
        conventions: [precision(3, 'V')],
        hints: ['The charge C₁V₁ is conserved; afterwards both capacitors have one voltage.', 'V = C₁V₁/(C₁ + C₂).'],
        working: [
          { title: 'Charge', text: `$Q = C_1V_1 = ${C1}\\times${V1} = ${C1 * V1}\\,\\mu\\text{C}$, conserved` },
          { title: 'Common voltage', text: `$V = \\dfrac{Q}{C_1 + C_2} = \\dfrac{${C1 * V1}}{${C1 + C2}}$` },
          { title: 'Answer', text: `$V = ${show(Vc, 3).tex}\\,\\text{V}$` },
        ],
        explanation: 'Joined plate to plate, the two act as capacitors in parallel sharing the one charge.',
        exact: Vc,
        sig: 3,
        unit: 'V',
        errors: [
          { value: V1, mistake: 'Kept the voltage at V₁', why: 'The same charge now sits on a larger capacitance, so V falls.', misconceptionId: 'sharing-v-unchanged' },
          { value: V1 / 2, mistake: 'Halved the voltage', why: 'The charge splits in the ratio of the capacitances, not equally.', misconceptionId: 'sharing-charge-halved' },
          { value: (C2 * V1) / (C1 + C2), mistake: 'Put C₂ on top of the fraction', why: 'The charge came from C₁: V = C₁V₁/(C₁ + C₂).', misconceptionId: 'sharing-charge-halved' },
        ],
      });
    }
    const { unit, scale } = energyUnit(lost);
    return numeric({
      prompt: `${lead} How much electrostatic energy is lost in the process?`,
      conventions: [precision(3, unit)],
      hints: ['Find the common voltage from charge conservation.', 'Energy lost = ½C₁V₁² − ½(C₁ + C₂)V².'],
      working: [
        { title: 'Common voltage', text: `$V = \\dfrac{C_1V_1}{C_1 + C_2} = \\dfrac{${C1 * V1}}{${C1 + C2}} = ${show(Vc, 4).tex}\\,\\text{V}$` },
        { title: 'Energies', text: `$U_1 = \\tfrac12\\times${C1}\\times10^{-6}\\times${V1}^2 = ${show(before, 4).tex}\\,\\text{J}, \\quad U_2 = \\tfrac12\\times${C1 + C2}\\times10^{-6}\\times(${show(Vc, 4).tex})^2 = ${show(after, 4).tex}\\,\\text{J}$` },
        { title: 'Answer', text: `$\\Delta U = U_1 - U_2 = ${show(lost * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: 'While the charge rushes across, the joining wires get warm and some energy is radiated: charge is conserved, energy is not.',
      exact: lost * scale,
      sig: 3,
      unit,
      errors: [
        { value: after * scale, mistake: 'Gave the energy left instead of the energy lost', why: 'The loss is U₁ − U₂.', misconceptionId: 'sharing-energy-conserved' },
        { value: 2 * lost * scale, mistake: 'Left out the ½ in both energies', why: 'U = ½CV².', misconceptionId: 'energy-no-half' },
        { value: before * scale, mistake: 'Gave the starting energy', why: 'Part of it remains stored; only the difference is lost.', misconceptionId: 'sharing-energy-conserved' },
      ],
    });
  },
  verify: (q) => {
    const [C1, V1, C2] = readNumbers(q.prompt);
    const shared = chargeSharing({ C1: C1! * uF, V1: V1!, C2: C2! * uF, V2: 0 });
    return agrees(q, q.unit === 'V' ? shared.V : shared.energyLost * scaleOf(q.unit));
  },
};

/** The stored energy after a slab fills the gap, with the battery connected (×K) or disconnected (÷K). */
export const energyDielectric: Template<NumericQuestion> = {
  id: `${CHAPTER}.energy-dielectric`,
  chapterId: CHAPTER,
  conceptId: 'capacitor-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 2,
  generate(rng) {
    const C0 = rng.pick([10, 20, 40, 50, 100, 200]);
    const V = rng.pick([10, 20, 50, 100, 200]);
    const K = rng.pick([2, 3, 4, 5]);
    const connected = rng.bool();
    const U0 = 0.5 * C0 * 1e-12 * V * V;
    const U = connected ? K * U0 : U0 / K;
    const { unit, scale } = energyUnit(U);
    return numeric({
      prompt: `A ${C0} pF air-filled parallel-plate capacitor is charged by a ${V} V battery. ${connected ? 'With the battery still connected, a' : 'The battery is then disconnected, and a'} slab of dielectric constant ${K} is slid in to fill the gap completely. What energy is stored in the capacitor now?`,
      conventions: [precision(3, unit)],
      hints: [connected ? 'The battery keeps V fixed; C becomes KC₀.' : 'With the battery gone, Q stays fixed; C becomes KC₀.', connected ? 'Use U = ½CV².' : 'Use U = Q²/2C.'],
      working: [
        { title: 'Before', text: `$U_0 = \\tfrac12C_0V^2 = \\tfrac12\\times${C0}\\times10^{-12}\\times${V}^2 = ${show(U0, 4).tex}\\,\\text{J}$` },
        { title: 'After', text: connected ? `$U = \\tfrac12(KC_0)V^2 = KU_0 = ${K}\\times${show(U0, 4).tex}$` : `$U = \\dfrac{Q^2}{2KC_0} = \\dfrac{U_0}{K} = \\dfrac{${show(U0, 4).tex}}{${K}}$` },
        { title: 'Answer', text: `$U = ${show(U * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: connected ? 'The battery adds charge and does extra work, so the stored energy rises K times.' : 'With Q fixed, the slab is pulled in by the field and the stored energy falls K times.',
      exact: U * scale,
      sig: 3,
      unit,
      errors: [
        { value: (connected ? U0 / K : K * U0) * scale, mistake: connected ? 'Treated the charge as fixed' : 'Treated the voltage as fixed', why: connected ? 'With the battery connected V is fixed, so U = ½KC₀V² rises.' : 'With the battery disconnected Q is fixed, so U = Q²/2KC₀ falls.', misconceptionId: connected ? 'energy-dielectric-connected-falls' : 'energy-dielectric-disconnected-rises' },
        { value: U0 * scale, mistake: 'Left the energy unchanged', why: 'C changes K times, so the energy changes too.', misconceptionId: 'energy-dielectric-unchanged' },
        { value: 2 * U * scale, mistake: 'Left out the ½', why: 'U = ½CV².', misconceptionId: 'energy-no-half' },
      ],
    });
  },
  verify: (q) => {
    const [C0, V, K] = readNumbers(q.prompt);
    const { A, d } = plates(C0!, 1);
    const after = insertDielectric({ A, d, V: V!, K: K!, battery: q.prompt.includes('still connected') ? 'connected' : 'disconnected' }).after;
    return agrees(q, after.U * scaleOf(q.unit));
  },
};

/** The energy per unit volume between the plates: u = ½ε₀E², with E = V/d. */
export const energyDensity: Template<NumericQuestion> = {
  id: `${CHAPTER}.energy-density`,
  chapterId: CHAPTER,
  conceptId: 'capacitor-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 2,
  generate(rng) {
    const V = rng.pick([50, 100, 200, 300, 500, 1000]);
    const d = rng.pick([1, 2, 5, 10]);
    const E = V / (d / 1000);
    const u = 0.5 * EPS0 * E * E;
    return numeric({
      prompt: `A potential difference of ${V} V is kept across an air-filled parallel-plate capacitor whose plates are ${d} mm apart. What is the energy stored per unit volume in the field between the plates?`,
      conventions: [EPS0_NOTE, 'Ignore the bending of the field at the edges of the plates.', precision(3, 'J/m³')],
      hints: ['The field between the plates is uniform: E = V/d.', 'Energy density u = ½ε₀E².'],
      working: [
        { title: 'Field', text: `$E = \\dfrac{V}{d} = \\dfrac{${V}}{${n(d / 1000)}} = ${show(E, 3).tex}\\,\\text{V/m}$` },
        { title: 'Formula', text: `$u = \\tfrac12\\varepsilon_0E^2 = \\tfrac12\\times${EPS0_TEX}\\times(${show(E, 3).tex})^2$` },
        { title: 'Answer', text: `$u = ${show(u, 3).tex}\\,\\text{J/m}^3$` },
      ],
      explanation: 'The same ½ε₀E² holds for the energy in any electric field, not only a capacitor’s.',
      exact: u,
      sig: 3,
      unit: 'J/m³',
      errors: [
        { value: EPS0 * E * E, mistake: 'Left out the ½', why: 'u = ½ε₀E².', misconceptionId: 'energy-density-no-half' },
        { value: 0.5 * EPS0 * E, mistake: 'Did not square E', why: 'u = ½ε₀E², with E squared.', misconceptionId: 'energy-density-no-half' },
        { value: 0.5 * EPS0 * (V / d) ** 2, mistake: 'Left d in millimetres', why: 'E = V/d needs d in metres.', misconceptionId: 'energy-density-no-half' },
      ],
    });
  },
  verify: (q) => {
    const [V, d] = readNumbers(q.prompt);
    // A 1 m² capacitor of this gap: the energy of the nodal solve spread over the volume between its plates.
    const gap = d! / 1000;
    const C = parallelPlate({ A: 1, d: gap }).C;
    const net = capacitorNetwork({ nodes: ['+', '-'], capacitors: [{ a: '+', b: '-', C }], sources: [{ a: '+', b: '-', V: V! }] });
    return agrees(q, net.energy / (1 * gap));
  },
};

// ── Entrance extras (never cbse12) ──────────────────────────────────────────────────────────────────────────────

/** A metal slab of thickness t in a gap d: C = C₀d/(d − t). */
export const metalSlab: Template<NumericQuestion> = {
  id: `${CHAPTER}.metal-slab`,
  chapterId: CHAPTER,
  conceptId: 'capacitance',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const d = rng.pick([3, 4, 5, 6, 8, 10]);
    const t = rng.pick([1, 2, 3, 4, 5].filter((x) => x < d));
    const C0 = rng.pick([6, 9, 10, 12, 15, 20, 24, 30]);
    const C = (C0 * d) / (d - t);
    return numeric({
      prompt: `An air-filled parallel-plate capacitor of ${C0} pF has its plates ${d} mm apart. A metal plate ${t} mm thick, with the same area as the plates, is slipped in between them, parallel to them and touching neither. Find the new capacitance.`,
      conventions: ['Ignore the bending of the field at the edges of the plates.', CALCULATOR_NOTE, precision(3, 'pF')],
      hints: ['There is no field inside the metal.', 'The air gaps add up to d − t, wherever the metal sits: C = ε₀A/(d − t).'],
      working: [
        { title: 'Formula', text: '$C = \\dfrac{\\varepsilon_0A}{d - t} = C_0\\,\\dfrac{d}{d - t}$' },
        { title: 'Substitute', text: `$C = ${C0}\\times\\dfrac{${d}}{${d - t}}$` },
        { title: 'Answer', text: `$C = ${show(C, 3).tex}\\,\\text{pF}$` },
      ],
      explanation: 'A metal slab acts as K → ∞ in d − t + t/K: it simply shortens the gap.',
      exact: C,
      sig: 3,
      unit: 'pF',
      errors: [
        { value: C0, mistake: 'Thought a conductor between the plates changes nothing', why: 'The field is zero inside the metal, so only d − t of the gap has a field.', misconceptionId: 'metal-slab-as-dielectric' },
        { value: (C0 * d) / (d + t), mistake: 'Added the thickness to the gap', why: 'The metal removes t from the gap.', misconceptionId: 'slab-t-over-k-wrong' },
      ],
    });
  },
  verify: (q) => {
    const [C0, d, t] = readNumbers(q.prompt);
    const { A } = plates(C0!, d!);
    return agrees(q, parallelPlate({ A, d: d! / 1000, slab: { t: t! / 1000, K: Infinity } }).C * 1e12);
  },
};

/** Charging from a battery: the battery does QV, the capacitor stores ½QV, the rest is heat. */
export const batteryWork: Template<NumericQuestion> = {
  id: `${CHAPTER}.battery-work`,
  chapterId: CHAPTER,
  conceptId: 'capacitor-energy',
  kind: 'numeric',
  difficulty: 'medium',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const C = rng.pick([2, 5, 10, 20, 50, 100]);
    const V = rng.pick([10, 12, 20, 50, 100, 200]);
    const askHeat = rng.bool();
    const W = C * uF * V * V;
    const exact = askHeat ? W / 2 : W;
    const { unit, scale } = energyUnit(exact);
    return numeric({
      prompt: `An uncharged ${C} µF capacitor is connected through a resistor to a ${V} V battery and left until it is fully charged. ${askHeat ? 'How much energy is turned into heat in the resistor and wires?' : 'How much work does the battery do?'}`,
      conventions: [CALCULATOR_NOTE, precision(3, unit)],
      hints: ['The battery moves charge Q = CV through its own emf V: it does work QV.', 'The capacitor stores ½QV; the rest is dissipated, whatever the resistance.'],
      working: [
        { title: 'Battery', text: `$W = QV = CV^2 = ${C}\\times10^{-6}\\times${V}^2 = ${show(W, 4).tex}\\,\\text{J}$` },
        { title: 'Stored', text: `$U = \\tfrac12CV^2 = ${show(W / 2, 4).tex}\\,\\text{J}$` },
        { title: 'Answer', text: askHeat ? `$H = W - U = ${show((W / 2) * scale, 3).tex}\\,${unitTex(unit)}$` : `$W = ${show(W * scale, 3).tex}\\,${unitTex(unit)}$` },
      ],
      explanation: 'Exactly half the battery’s work is stored and half is lost as heat, for any resistance in the circuit.',
      exact: exact * scale,
      sig: 3,
      unit,
      errors: askHeat
        ? [
            { value: 0, mistake: 'Thought no energy is lost', why: 'The battery does QV but only ½QV is stored.', misconceptionId: 'battery-work-equals-stored' },
            { value: W * scale, mistake: 'Gave the battery’s whole work as heat', why: 'Half of QV stays stored in the capacitor.', misconceptionId: 'battery-work-equals-stored' },
          ]
        : [
            { value: (W / 2) * scale, mistake: 'Took the battery’s work as the energy stored', why: 'The battery does QV; the capacitor keeps only ½QV.', misconceptionId: 'battery-work-equals-stored' },
            { value: C * uF * V * scale, mistake: 'Did not square V', why: 'W = QV = CV².', misconceptionId: 'energy-cv-not-squared' },
          ],
    });
  },
  verify: (q) => {
    const [C, V] = readNumbers(q.prompt);
    const net = series([C!], V!);
    const battery = Math.abs(net.sourceCharges[0]!) * V!;
    return agrees(q, (q.prompt.includes('heat') ? battery - net.energy : battery) * scaleOf(q.unit));
  },
};

/** Two dielectrics side by side, each filling half the area across the whole gap: C = C₀(K₁ + K₂)/2. */
export const sideBySide: Template<NumericQuestion> = {
  id: `${CHAPTER}.side-by-side`,
  chapterId: CHAPTER,
  conceptId: 'capacitance',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const C0 = rng.pick([8, 10, 12, 15, 20, 25, 40]);
    const K1 = rng.pick([2, 3, 4, 5, 6]);
    const K2 = rng.pick([2, 3, 4, 5, 6, 8].filter((x) => x !== K1));
    const C = (C0 * (K1 + K2)) / 2;
    return numeric({
      prompt: `An air-filled parallel-plate capacitor has a capacitance of ${C0} pF. The space between its plates is filled with two slabs side by side: one half of the plate area has a slab of dielectric constant ${K1} and the other half a slab of dielectric constant ${K2}, each slab as thick as the gap. Find the new capacitance.`,
      conventions: ['Ignore the bending of the field at the edges and at the boundary between the slabs.', CALCULATOR_NOTE, precision(3, 'pF')],
      hints: ['Each half has the full voltage across it: the two halves are in parallel.', 'Each half alone is K × (C₀/2).'],
      working: [
        { title: 'Halves', text: `$C_1 = K_1\\dfrac{C_0}{2} = ${n((K1 * C0) / 2)}\\,\\text{pF}, \\quad C_2 = K_2\\dfrac{C_0}{2} = ${n((K2 * C0) / 2)}\\,\\text{pF}$` },
        { title: 'Parallel', text: '$C = C_1 + C_2 = \\dfrac{C_0(K_1 + K_2)}{2}$' },
        { title: 'Answer', text: `$C = ${show(C, 3).tex}\\,\\text{pF}$` },
      ],
      explanation: 'Slabs side by side across the gap are in parallel; slabs stacked one on the other are in series.',
      exact: C,
      sig: 3,
      unit: 'pF',
      errors: [
        { value: (2 * C0 * K1 * K2) / (K1 + K2), mistake: 'Treated the two slabs as in series', why: 'Side by side, both halves span the whole gap and share one voltage: parallel.', misconceptionId: 'side-by-side-series' },
        { value: C0 * (K1 + K2), mistake: 'Gave each slab the whole plate area', why: 'Each fills half the area, so each half is K × C₀/2.', misconceptionId: 'side-by-side-series' },
      ],
    });
  },
  verify: (q) => {
    const [C0, K1, K2] = readNumbers(q.prompt).filter((x) => x !== 0);
    const { A, d } = plates(C0!, 1);
    const half = (K: number) => parallelPlate({ A: A / 2, d, K }).C;
    const net = capacitorNetwork({ nodes: ['+', '-'], capacitors: [{ a: '+', b: '-', C: half(K1!) }, { a: '+', b: '-', C: half(K2!) }], sources: [{ a: '+', b: '-', V: 1 }] });
    return agrees(q, (Math.abs(net.sourceCharges[0]!) / 1) * 1e12);
  },
};

export const capacitorTemplates = [parallelPlateC, plateCharge, dielectricFill, dielectricBattery, partialSlab, seriesCombo, parallelCombo, seriesVoltage, mixedNetwork, storedEnergy, shareCharge, energyDielectric, energyDensity, metalSlab, batteryWork, sideBySide];
