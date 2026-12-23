import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { ADVANCED, agrees, apart, CALCULATOR_NOTE, chosen, ENTRANCE, given, K_NOTE, L_ICE, L_ICE_NOTE, LAGGED, lead, mcq, meta, n, near, nt, numeric, ok, printable, readNumbers, sciTex, SIGMA, SIGMA_NOTE, sig3, SQ_CM, t3, tidy, ZERO } from './kit';

/**
 * Conduction, radiation and Newton's law of cooling (reprint 10.9 and 10.10). Numericals on Wien's, Stefan's and Kirchhoff's
 * laws and on Newton's law of cooling carry jee-adv alone: CBSE wants the first two in words, and JEE Main and NEET name only
 * "radiation". No table holds a case, or the ratio of a case, that a lesson, a check, a card or a hand-written question works:
 * a brass rod, aluminium joined to brass with equal lengths, an icebox of 0.8 m² or 4 cm, conductivities 205 and 109, a star
 * at 10 000 K, a body at 400 K among walls at 300 K, a sphere 10 times as wide, a surface that reflects 35%, a room at 25 °C,
 * an excess that falls to 3/4 or to 1/2 in the first step; nor a default, preset, challenge or exam example of the labs (a
 * copper rod of 0.5 m, a room at 26 °C, absolute temperatures in the ratio 2 or 1.5 for Wien's law,
 * nor a peak asked at 1000 K or 2000 K).
 */

// ---------------------------------------------------------------- conduction

type Slab = { rod: boolean; what: string; name: string; K: number; A: number; d: number; hot: number; cold: number };
const SLABS: Slab[] = [];
const slabErrors = ({ rod, K, A, d, hot, cold }: Slab) => {
  const H = (K * A * (rod ? 1e-4 : 1) * (hot - cold)) / (d / 100);
  return [H / 100, (H * hot) / (hot - cold), H * (d / 100) ** 2];
};
const flow = ({ rod, K, A, d, hot, cold }: Slab) => (K * A * (rod ? 1e-4 : 1) * (hot - cold) * 100) / d;
for (const s of [
  { rod: false, what: 'glass window pane', name: 'glass', K: 0.8, A: [0.5, 1.2, 1.5, 2], d: [0.4, 0.5, 0.8], pairs: [[16, 13], [18, 14], [15, 13], [32, 30]] },
  { rod: false, what: 'concrete wall', name: 'concrete', K: 0.8, A: [8, 12, 15], d: [10, 15, 20], pairs: [[35, 25], [38, 26], [24, 8]] },
  { rod: false, what: 'wooden door', name: 'wood', K: 0.12, A: [1.6, 1.8, 2], d: [3, 4], pairs: [[35, 25], [38, 26], [24, 8]] },
  { rod: true, what: 'copper rod', name: 'copper', K: 385, A: [2, 3, 5], d: [25, 40, 80], pairs: [[90, 30], [100, 20], [80, 30]] },
  { rod: true, what: 'aluminium rod', name: 'aluminium', K: 205, A: [2, 3, 6], d: [25, 40, 80], pairs: [[90, 30], [100, 20], [80, 30]] },
] as const)
  for (const A of s.A)
    for (const d of s.d)
      for (const [hot, cold] of s.pairs) {
        const slab: Slab = { rod: s.rod, what: s.what, name: s.name, K: s.K, A, d, hot, cold };
        // Not the 576 W of the labs' wall.
        if (!near(flow(slab), 576, 0.01) && ok(flow(slab), slabErrors(slab))) SLABS.push(slab);
      }

export const heatCurrent: Template<NumericQuestion> = {
  ...meta('heat-current', 'conduction', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const s = rng.pick(SLABS);
    const H = flow(s);
    const [cm, one, times] = slabErrors(s);
    const dT = s.hot - s.cold;
    const word = s.rod ? 'length' : 'thickness';
    return numeric({
      prompt: s.rod
        ? `${s.name === 'copper' ? 'A' : 'An'} ${s.what} is ${s.d} cm long and has a cross-section of ${s.A} cm². One end is kept at ${s.hot} °C, the other end at ${s.cold} °C. How much heat flows through it per second, in W?`
        : `A ${s.what} is ${s.d} cm thick and has an area of ${s.A} m². Its two faces are at ${s.hot} °C and ${s.cold} °C. How much heat flows through it per second, in W?`,
      conventions: [`Thermal conductivity of ${s.name} = ${n(s.K)} W/(m K).`, s.rod ? LAGGED : 'The steady state has been reached.', ...(s.rod ? [SQ_CM] : []), sig3],
      hints: ['H = KA(T₁ − T₂)/L.', `Change the ${word} to metres. A difference of 1 °C is a difference of 1 K.`],
      working: [
        { title: 'In metres', text: `$L = ${s.d}$ cm $= ${nt(s.d / 100)}$ m, $\\ T_1 - T_2 = ${dT}$ K` },
        { title: 'Heat current', text: `$H = \\dfrac{${nt(s.K)}\\times${s.rod ? `${s.A}\\times10^{-4}` : s.A}\\times${dT}}{${nt(s.d / 100)}} = ${t3(H)}$ W` },
      ],
      explanation: s.rod ? 'In the steady state the same heat current passes through every cross-section of the rod.' : 'A larger area and a thinner layer let more heat through.',
      exact: H,
      unit: 'W',
      errors: [
        { value: cm!, mistake: `Left the ${word} in cm`, why: `K is given per metre, so the ${word} must be in metres.`, key: true, misconceptionId: 'units-not-matched' },
        { value: one!, mistake: 'Used only the higher temperature', why: 'The difference of the temperatures drives the heat, not the temperature itself.', misconceptionId: 'difference-ignored' },
        { value: times!, mistake: `Multiplied by the ${word}`, why: `Heat passes more slowly through a ${s.rod ? 'longer rod' : 'thicker layer'}: divide by the ${word}.`, misconceptionId: 'length-inverted' },
      ],
    });
  },
  verify: (q) => {
    const [d, A, hot, cold] = readNumbers(q.prompt);
    const K = given(q, 'Thermal conductivity');
    // Difference of temperature over thermal resistance.
    const area = q.prompt.includes('cm²') ? A! / 1e4 : A!;
    return agrees(q, (hot! - cold!) / (d! / 100 / (K * area)));
  },
};

const RESHAPED: { a: number; b: number }[] = [];
for (const a of [2, 2.5, 4, 5, 0.5, 0.8, 1.25])
  for (const b of [2, 3, 4, 0.5, 1.5]) {
    const f = (b * b) / a;
    if (printable(f, b / a, b * b * a, 1 / a, b * b) && apart([f, b / a, b * b * a, 1 / a, b * b])) RESHAPED.push({ a, b });
  }
const times = (x: number, symbol: string) => `${n(x, 4)}${symbol}`;

export const rodRatio: Template<McqQuestion> = {
  ...meta('rod-ratio', 'conduction', 'medium'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, b } = rng.pick(RESHAPED);
    const f = (b * b) / a;
    return mcq(
      rng,
      {
        prompt: `A heat current H flows through a round metal rod in the steady state. It is replaced by a rod of the same metal that is ${a} times as long and has ${b} times the diameter. The ends are kept at the same temperatures as before. What is the new heat current?`,
        conventions: ['Both rods are lagged, so no heat leaves through the sides.'],
        hints: ['H = KA(T₁ − T₂)/L.', 'The cross-section grows with the square of the diameter.'],
        working: [
          { title: 'Cross-section', text: `$A' = ${b}^2\\,A = ${nt(b * b, 4)}\\,A$` },
          { title: 'Ratio', text: `$\\dfrac{H'}{H} = \\dfrac{A'}{A}\\cdot\\dfrac{L}{L'} = \\dfrac{${nt(b * b, 4)}}{${a}} = ${nt(f, 4)}$` },
        ],
        explanation: 'H is proportional to the cross-section and inversely proportional to the length.',
        correct: times(f, 'H'),
        errors: [
          { value: times(b / a, 'H'), mistake: 'Took the area as proportional to the diameter', why: 'The area of a circle grows with the square of its diameter.', key: true, misconceptionId: 'area-as-diameter' },
          { value: times(b * b * a, 'H'), mistake: 'Multiplied by the length instead of dividing', why: 'In a longer rod the temperature falls less steeply, so the heat current is smaller.', misconceptionId: 'length-inverted' },
          { value: times(1 / a, 'H'), mistake: 'Left out the change of the cross-section', why: 'A thicker rod carries more heat, a thinner one less.', misconceptionId: 'one-factor-only' },
          { value: times(b * b, 'H'), mistake: 'Left out the change of the length', why: 'The length changes how steeply the temperature falls along the rod.', misconceptionId: 'one-factor-only' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    const H = (L: number, d: number) => (200 * (Math.PI / 4) * d * d * 50) / L;
    return near(H(0.4 * a!, 0.02 * b!) / H(0.4, 0.02), lead(chosen(q)), 1e-6);
  },
};

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** The ratios of the two resistances in the labs' slabs, either way round. */
const LAB_SLABS = [3 / 4, 4 / 3, 3 / 20, 20 / 3];
const JOINTS: { k: number; L1: number; L2: number; hot: number; cold: number }[] = [];
const joint = (k1: number, k2: number, L1: number, L2: number, hot: number, cold: number) => ((k1 * hot) / L1 + (k2 * cold) / L2) / (k1 / L1 + k2 / L2);
for (const k of [2, 3, 4, 5, 8])
  for (const [L1, L2] of [[10, 20], [20, 10], [30, 20], [20, 30], [40, 10], [10, 30], [30, 10], [15, 20], [10, 40], [40, 20]] as const)
    for (const [hot, cold] of [[100, 0], [100, 20], [90, 10], [120, 20], [110, 0], [100, 30], [80, 20]] as const) {
      const t = joint(k, 1, L1, L2, hot, cold);
      if (tidy(t, 1) && !LAB_SLABS.some((r) => near(L1 / (k * L2), r, 1e-9)) && ok(t, [joint(1, k, L1, L2, hot, cold), joint(k, 1, 1, 1, hot, cold), joint(1, 1, L1, L2, hot, cold), hot + cold - t])) JOINTS.push({ k, L1, L2, hot, cold });
    }

export const junctionTemperature: Template<NumericQuestion> = {
  ...meta('junction-temperature', 'conduction', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { k, L1, L2, hot, cold } = rng.pick(JOINTS);
    const t = joint(k, 1, L1, L2, hot, cold);
    // k/L1 : 1/L2 as whole numbers.
    const common = gcd(k * L2, L1);
    const [p, r] = [(k * L2) / common, L1 / common];
    return numeric({
      prompt: `Two metal rods P and Q with equal cross-sections are joined end to end. P is ${L1} cm long, Q is ${L2} cm long, and the thermal conductivity of P is ${k} times that of Q. The free end of P is kept at ${hot} °C and the free end of Q at ${cold} °C. What is the temperature of the junction in the steady state, in °C?`,
      conventions: ['The rods are lagged, so no heat leaves through their sides.', sig3],
      hints: ['In the steady state the same heat current flows through both rods.', 'KA(T₁ − T)/L₁ = K′A(T − T₂)/L₂.'],
      working: [
        { title: 'Equal heat currents', text: `$\\dfrac{${k}\\,(${hot} - T)}{${L1}} = \\dfrac{T - ${cold}}{${L2}}$` },
        { title: 'Without fractions', text: `$${p}\\,(${hot} - T) = ${r}\\,(T - ${cold})$` },
        { title: 'Answer', text: `$T = \\dfrac{${p}\\times${hot} + ${r}\\times${cold}}{${p + r}} = ${nt(t)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'The larger drop of temperature lies across the rod with the larger L/K.',
      exact: t,
      unit: '°C',
      errors: [
        { value: joint(1, k, L1, L2, hot, cold), mistake: 'Gave the larger conductivity to the other rod', why: `P is the better conductor, by a factor of ${k}. Write K = ${k} for P and K = 1 for Q.`, key: true, misconceptionId: 'conductivities-swapped' },
        { value: joint(k, 1, 1, 1, hot, cold), mistake: 'Left out the lengths', why: 'The heat current depends on the temperature gradient (T₁ − T)/L, so each length counts.', misconceptionId: 'one-factor-only' },
        { value: joint(1, 1, L1, L2, hot, cold), mistake: 'Left out the conductivities', why: 'That would be right for one metal. Here the temperature falls more steeply in the poorer conductor.', misconceptionId: 'one-factor-only' },
        { value: hot + cold - t, mistake: 'Gave the hot end the temperature of the cold end', why: `P has its free end at ${hot} °C, Q at ${cold} °C.`, misconceptionId: 'ends-swapped' },
      ],
    });
  },
  verify: (q) => {
    const [L1, L2, k, hot, cold] = readNumbers(q.prompt);
    // Thermal resistances in series share the difference of temperature.
    const [R1, R2] = [L1! / k!, L2!];
    return agrees(q, hot! - ((hot! - cold!) * R1) / (R1 + R2));
  },
};

const BOXES: { K: number; A: number; d: number; T: number; h: number }[] = [];
const iceLost = (K: number, A: number, d: number, dT: number, h: number) => (K * A * dT * h * 3600 * 100) / (d * L_ICE);
for (const K of [0.02, 0.03, 0.04])
  for (const A of [0.5, 0.6, 1, 1.2, 1.5])
    for (const d of [2, 3, 5, 6])
      for (const T of [25, 30, 32, 35, 37])
        for (const h of [4, 6, 8, 10, 12]) {
          const x = iceLost(K, A, d, T, h);
          if (tidy((K * A * T * 100) / d, 2) && x >= 0.2 && x <= 9 && !near(x, 0.973, 0.005) && ok(x, [x / 60, x / 100, iceLost(K, A, d, T + ZERO, h)])) BOXES.push({ K, A, d, T, h });
        }

export const iceBox: Template<NumericQuestion> = {
  ...meta('ice-box', 'conduction', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { K, A, d, T, h } = rng.pick(BOXES);
    const Q = (K * A * T * h * 3600 * 100) / d;
    const x = iceLost(K, A, d, T, h);
    return numeric({
      prompt: `The foam walls of a fish box have a total area of ${A} m² and are ${d} cm thick. The box is full of ice at 0 °C, and its outer surface is at ${T} °C. How much ice melts in ${h} hours, in kg?`,
      conventions: [`Thermal conductivity of the foam = ${K} W/(m K).`, L_ICE_NOTE, 'The inner surface stays at 0 °C, and the steady state has been reached.', sig3],
      hints: ['First find the heat that comes in: Q = KAΔT × time/thickness.', 'All this heat melts ice: m = Q/L.'],
      working: [
        { title: 'Heat current', text: `$H = \\dfrac{KA\\,\\Delta T}{d} = \\dfrac{${K}\\times${A}\\times${T}}{${nt(d / 100)}} = ${nt((K * A * T * 100) / d, 6)}$ W` },
        { title: 'Heat', text: `$Q = Ht = ${nt((K * A * T * 100) / d, 6)}\\times${h}\\times3600 = ${sciTex(Q)}$ J` },
        { title: 'Ice', text: `$m = \\dfrac{${sciTex(Q)}}{${sciTex(L_ICE)}} = ${t3(x)}$ kg` },
      ],
      explanation: 'Thicker walls or a smaller surface keep the ice longer.',
      exact: x,
      unit: 'kg',
      errors: [
        { value: x / 100, mistake: 'Left the thickness in cm', why: 'K is given per metre, so the thickness must be in metres.', key: true, misconceptionId: 'units-not-matched' },
        { value: x / 60, mistake: 'Took 60 s for an hour', why: 'One watt is one joule per second, and an hour has 3600 seconds.', misconceptionId: 'units-not-matched' },
        { value: iceLost(K, A, d, T + ZERO, h), mistake: 'Used the outer temperature in kelvin as the difference', why: `From 0 °C to ${T} °C the difference is ${T} K. The 273 cancels.`, misconceptionId: 'offset-in-difference' },
      ],
    });
  },
  verify: (q) => {
    const [A, d, , T, h] = readNumbers(q.prompt);
    const [K, L] = [given(q, 'Thermal conductivity'), given(q, 'Latent heat')];
    // Ice per second, times the seconds.
    const perSecond = (T! / (d! / 100 / (K * A!))) / L;
    return agrees(q, perSecond * h! * 60 * 60);
  },
};

const WALLS: { K1: number; K2: number; series: boolean }[] = [];
const equivalent = (K1: number, K2: number, series: boolean) => (series ? (2 * K1 * K2) / (K1 + K2) : (K1 + K2) / 2);
for (const [K1, K2] of [[40, 60], [50, 200], [50, 75], [100, 400], [60, 120], [50, 110], [30, 60], [100, 300], [50, 400], [80, 120], [40, 200], [35, 105], [110, 390], [60, 300]] as const)
  for (const series of [true, false]) {
    const K = equivalent(K1, K2, series);
    const wrong = series ? [equivalent(K1, K2, false), K / 2] : [equivalent(K1, K2, true), 2 * K];
    if (ok(K, wrong)) WALLS.push({ K1, K2, series });
  }

export const equivalentConductivity: Template<NumericQuestion> = {
  ...meta('equivalent-conductivity', 'conduction', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { K1, K2, series } = rng.pick(WALLS);
    const K = equivalent(K1, K2, series);
    return numeric({
      prompt: `Two metal plates of the same size and the same thickness have thermal conductivities of ${K1} and ${K2} W/(m K). They are ${series ? 'pressed face to face, so that the heat passes first through one plate and then through the other' : 'laid edge to edge, so that a part of the heat passes through one plate and the rest through the other'}. A single metal in place of both, with the same total size, would carry the same heat current. What is its thermal conductivity, in W/(m K)?`,
      conventions: ['The outer faces have the same temperatures in both cases, the steady state has been reached, and no heat leaves at the sides.', sig3],
      hints: [series ? 'The same heat current passes through both plates, and the temperature drops add up.' : 'Both plates have the same drop of temperature, and the heat currents add up.', series ? 'The total thickness is 2d: 2d/K = d/K₁ + d/K₂.' : 'The total area is 2A: K × 2A = K₁A + K₂A.'],
      working: series
        ? [
            { title: 'Resistances add', text: '$\\dfrac{2d}{KA} = \\dfrac{d}{K_1A} + \\dfrac{d}{K_2A}$, so $K = \\dfrac{2K_1K_2}{K_1 + K_2}$' },
            { title: 'Answer', text: `$K = \\dfrac{2\\times${K1}\\times${K2}}{${K1 + K2}} = ${t3(K)}\\ \\text{W m}^{-1}\\,\\text{K}^{-1}$` },
          ]
        : [
            { title: 'Heat currents add', text: '$\\dfrac{K\\cdot2A\\,\\Delta T}{d} = \\dfrac{K_1A\\,\\Delta T}{d} + \\dfrac{K_2A\\,\\Delta T}{d}$, so $K = \\dfrac{K_1 + K_2}{2}$' },
            { title: 'Answer', text: `$K = \\dfrac{${K1} + ${K2}}{2} = ${t3(K)}\\ \\text{W m}^{-1}\\,\\text{K}^{-1}$` },
          ],
      explanation: series ? 'One behind the other, the poorer conductor decides: the result lies nearer to the smaller value.' : 'Side by side with equal areas, the result is the plain average.',
      exact: K,
      unit: 'W/(m K)',
      errors: series
        ? [
            { value: equivalent(K1, K2, false), mistake: 'Took the average, as for plates side by side', why: 'Here the heat must pass through both plates one after the other, so the resistances add, not the conductivities.', key: true, misconceptionId: 'series-parallel-mixed' },
            { value: K / 2, mistake: 'Took the thickness of one plate for the whole', why: 'The single metal is as thick as both plates together, 2d.', misconceptionId: 'total-size-forgotten' },
          ]
        : [
            { value: equivalent(K1, K2, true), mistake: 'Used the formula for plates one behind the other', why: 'Here each plate carries its own part of the heat, so the heat currents add.', key: true, misconceptionId: 'series-parallel-mixed' },
            { value: 2 * K, mistake: 'Added the conductivities', why: 'The single metal has the area of both plates together, 2A, so divide the sum by 2.', misconceptionId: 'total-size-forgotten' },
          ],
    });
  },
  verify: (q) => {
    const [K1, K2] = readNumbers(q.prompt);
    // Plates 1 cm thick and 1 m² large, 10 K across the whole.
    if (q.prompt.includes('face to face')) {
      const H = 10 / (0.01 / K1! + 0.01 / K2!);
      return agrees(q, (H * 0.02) / 10);
    }
    const H = (K1! * 10) / 0.01 + (K2! * 10) / 0.01;
    return agrees(q, (H * 0.01) / (2 * 10));
  },
};

// ---------------------------------------------------------------- radiation

const PEAKS: { t1: number; t2: number; l1: number }[] = [];
const peakErrors = (t1: number, t2: number, l1: number) => {
  const f = (t1 + ZERO) / (t2 + ZERO);
  return [(l1 * t1) / t2, l1 / f, l1 * f ** 4];
};
const HOTS = [
  { T: 500, l: 5.8 },
  { T: 580, l: 5 },
  { T: 725, l: 4 },
  { T: 1000, l: 2.9 },
  { T: 1160, l: 2.5 },
  { T: 1450, l: 2 },
  { T: 2000, l: 1.45 },
];
for (const { T, l } of HOTS)
  // Nor a second temperature of 1000 K or 2000 K: the labs print those peaks, 2.9 and 1.45 μm.
  for (const T2 of [500, 580, 600, 725, 800, 900, 1160, 1200, 1450, 1500, 1800, 2400]) {
    const [t1, t2] = [T - ZERO, T2 - ZERO];
    // Not the ratios 2 and 1.5, up or down: the labs compare 1000 K with 2000 K, and peaks at 0.40 and 0.60 μm.
    if (T !== T2 && ![2, 0.5, 1.5, 2 / 3].some((r) => near(T / T2, r, 1e-9)) && ok((l * T) / T2, peakErrors(t1, t2, l))) PEAKS.push({ t1, t2, l1: l });
  }

export const wienShift: Template<NumericQuestion> = {
  ...meta('wien-shift', 'radiation', 'medium', ADVANCED),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { t1, t2, l1 } = rng.pick(PEAKS);
    const [T1, T2] = [t1 + ZERO, t2 + ZERO];
    const l2 = (l1 * T1) / T2;
    const [celsius, upside, fourth] = peakErrors(t1, t2, l1);
    return numeric({
      prompt: `The inside of a furnace radiates like a blackbody. At ${t1} °C its radiation is strongest at a wavelength of ${n(l1)} μm. At what wavelength is it strongest at ${t2} °C? Answer in μm.`,
      conventions: [K_NOTE, sig3],
      hints: ['Wien’s displacement law: λₘT stays the same.', 'T is the absolute temperature.'],
      working: [
        { title: 'Temperatures', text: `$T_1 = ${t1} + ${ZERO} = ${T1}$ K, $\\ T_2 = ${t2} + ${ZERO} = ${T2}$ K` },
        { title: 'Wien’s law', text: `$\\lambda_2 = \\lambda_1\\,\\dfrac{T_1}{T_2} = ${nt(l1)}\\times\\dfrac{${T1}}{${T2}} = ${t3(l2)}\\ \\mu\\text{m}$` },
      ],
      explanation: 'The hotter the furnace, the shorter the wavelength at which it radiates most.',
      exact: l2,
      unit: 'μm',
      errors: [
        { value: celsius!, mistake: 'Put the temperatures in °C into the ratio', why: 'Wien’s law holds for the absolute temperature, in kelvin.', key: true, misconceptionId: 'celsius-in-radiation' },
        { value: upside!, mistake: 'Took the wavelength as proportional to the temperature', why: 'λₘT is constant: the hotter body has the shorter wavelength.', misconceptionId: 'wien-inverted' },
        { value: fourth!, mistake: 'Used the fourth power', why: 'The fourth power belongs to the total radiated power, Stefan’s law. In Wien’s law T stands to the first power.', misconceptionId: 'wien-stefan-mixed' },
      ],
    });
  },
  verify: (q) => {
    const [t1, l1, t2] = readNumbers(q.prompt);
    const zero = given(q, 'T (in K)');
    const b = l1! * (t1! + zero);
    return agrees(q, b / (t2! + zero));
  },
};

const SPHERES: { a: number; b: number }[] = [];
for (const a of [2, 2.5, 3, 4, 5, 6, 8, 0.5, 1.5])
  for (const b of [2, 3, 0.5, 1.5]) {
    const f = a * a * b ** 4;
    if (f !== 1 && tidy(f, 3) && apart([f, a * b ** 4, a * a * b, b ** 4, a ** 3 * b ** 4])) SPHERES.push({ a, b });
  }

export const stefanRatio: Template<McqQuestion> = {
  ...meta('stefan-ratio', 'radiation', 'medium', ADVANCED),
  version: 2,
  kind: 'mcq',
  marks: 3,
  generate(rng) {
    const { a, b } = rng.pick(SPHERES);
    const f = a * a * b ** 4;
    return mcq(
      rng,
      {
        prompt: `A star radiates a total power P. A second star has ${a} times its radius, and the absolute temperature of its surface is ${b} times as high. What power does the second star radiate?`,
        conventions: ['Both stars radiate like blackbodies.'],
        hints: ['Stefan’s law: P = σAT⁴.', 'The surface of a sphere is 4πR².'],
        working: [{ title: 'Ratio', text: `$\\dfrac{P'}{P} = \\left(\\dfrac{R'}{R}\\right)^2\\left(\\dfrac{T'}{T}\\right)^4 = ${a}^2\\times${b}^4 = ${nt(f, 6)}$` }],
        explanation: 'The power goes with the surface, so with R², and with the fourth power of the absolute temperature.',
        correct: `${n(f, 6)}P`,
        errors: [
          { value: `${n(a * b ** 4, 6)}P`, mistake: 'Took the surface as proportional to the radius', why: 'The surface of a sphere is 4πR², so it grows with the square of the radius.', key: true, misconceptionId: 'surface-as-radius' },
          { value: `${n(a * a * b, 6)}P`, mistake: 'Took the power as proportional to T', why: 'Stefan’s law has the fourth power of the absolute temperature.', misconceptionId: 'fourth-power-forgotten' },
          { value: `${n(b ** 4, 6)}P`, mistake: 'Left out the surface', why: 'σT⁴ is the power per square metre. A star with another radius has another surface.', misconceptionId: 'area-ignored' },
          { value: `${n(a ** 3 * b ** 4, 6)}P`, mistake: 'Used the volume instead of the surface', why: 'A star radiates from its surface, which grows with R², not with R³.', misconceptionId: 'surface-as-radius' },
        ],
      },
      { correct: f, of: lead },
    );
  },
  verify: (q) => {
    const [a, b] = readNumbers(q.prompt);
    const P = (R: number, T: number) => 4 * Math.PI * R * R * SIGMA * T * T * T * T;
    return near(P(7e8 * a!, 6000 * b!) / P(7e8, 6000), lead(chosen(q)), 1e-6);
  },
};

const BODIES: { e: number; A: number; t: number; ts: number }[] = [];
const net = (e: number, A: number, T: number, Ts: number) => e * SIGMA * A * (T ** 4 - Ts ** 4);
const netErrors = (e: number, A: number, t: number, ts: number) => [net(e, A, t + ZERO, 0), net(e, A, t, ts), e * SIGMA * A * (t - ts) ** 4, net(1, A, t + ZERO, ts + ZERO)];
for (const e of [0.6, 0.7, 0.8, 0.9])
  for (const A of [0.2, 0.4, 0.5, 1.2, 1.5])
    for (const t of [77, 127, 177, 227, 327]) for (const ts of [17, 27, 37]) // Not 127 °C among walls at 27 °C, whose fourth powers the lesson works out.
      if (!(t === 127 && ts === 27) && ok(net(e, A, t + ZERO, ts + ZERO), netErrors(e, A, t, ts))) BODIES.push({ e, A, t, ts });

export const netRadiation: Template<NumericQuestion> = {
  ...meta('net-radiation', 'radiation', 'complex', ADVANCED),
  version: 2,
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { e, A, t, ts } = rng.pick(BODIES);
    const [T, Ts] = [t + ZERO, ts + ZERO];
    const P = net(e, A, T, Ts);
    const [out, celsius, fourth, black] = netErrors(e, A, t, ts);
    return numeric({
      prompt: `An oven has an outer surface of ${A} m² with an emissivity of ${e}. The surface is at ${t} °C, and the walls of the large room around it are at ${ts} °C. What is the net power that the oven loses by radiation, in W?`,
      conventions: [SIGMA_NOTE, K_NOTE, CALCULATOR_NOTE, sig3],
      hints: ['The oven also takes in radiation from the walls.', 'P = eσA(T⁴ − Tₛ⁴), with absolute temperatures.'],
      working: [
        { title: 'Temperatures', text: `$T = ${T}$ K, $\\ T_s = ${Ts}$ K` },
        { title: 'Fourth powers', text: `$T^4 - T_s^4 = ${nt(T ** 4 / 1e8, 5)}\\times10^{8} - ${nt(Ts ** 4 / 1e8, 5)}\\times10^{8} = ${nt((T ** 4 - Ts ** 4) / 1e8, 5)}\\times10^{8}\\ \\text{K}^4$` },
        { title: 'Net power', text: `$P = ${e}\\times5.67\\times10^{-8}\\times${A}\\times${nt((T ** 4 - Ts ** 4) / 1e8, 5)}\\times10^{8} = ${t3(P)}$ W` },
      ],
      explanation: 'At the same temperature as the walls the oven would give out just as much as it takes in, and the net power would be zero.',
      exact: P,
      unit: 'W',
      errors: [
        { value: out!, mistake: 'Left out the radiation from the walls', why: `Walls at ${Ts} K radiate as well, and the oven absorbs the fraction ${e} of what falls on it.`, key: true, misconceptionId: 'surroundings-ignored' },
        { value: celsius!, mistake: 'Put the temperatures in °C into the fourth powers', why: 'Stefan’s law holds for the absolute temperature, in kelvin.', misconceptionId: 'celsius-in-radiation' },
        { value: fourth!, mistake: 'Took the fourth power of the difference', why: 'Take the fourth powers first and subtract then: T⁴ − Tₛ⁴ is not (T − Tₛ)⁴.', misconceptionId: 'power-of-difference' },
        { value: black!, mistake: 'Left out the emissivity', why: `The surface radiates only the fraction ${e} of what a blackbody would.`, misconceptionId: 'emissivity-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [A, e, t, ts] = readNumbers(q.prompt);
    const [sigma, zero] = [given(q, 'Stefan'), given(q, 'T (in K)')];
    const [T, Ts] = [t! + zero, ts! + zero];
    // a⁴ − b⁴ = (a² + b²)(a + b)(a − b).
    return agrees(q, e! * sigma * A! * (T * T + Ts * Ts) * (T + Ts) * (T - Ts));
  },
};

const SURFACES: { r: number; tau: number; P: number }[] = [];
const emits = (r: number, tau: number, P: number) => ((100 - r - tau) * P) / 100;
for (const r of [10, 15, 20, 25, 30, 40])
  for (const tau of [10, 15, 20, 30, 45])
    for (const P of [400, 500, 600, 800, 1200, 1500, 2000]) if (ok(emits(r, tau, P), [emits(r, 0, P), emits(0, tau, P), (r * P) / 100, P])) SURFACES.push({ r, tau, P });

export const kirchhoffEmission: Template<NumericQuestion> = {
  ...meta('kirchhoff-emission', 'radiation', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { r, tau, P } = rng.pick(SURFACES);
    const a = 100 - r - tau;
    const E = emits(r, tau, P);
    return numeric({
      prompt: `A hot glass sheet reflects ${r}% of the heat radiation that falls on it and lets ${tau}% pass through. A blackbody at the same temperature radiates ${P} W from every square metre. How much does the sheet radiate from every square metre of its surface, in W/m²?`,
      conventions: ['The percentages are the same for all wavelengths.', sig3],
      hints: ['What is neither reflected nor let through is absorbed.', 'Kirchhoff’s law: at the same temperature the emissivity equals the absorptive power.'],
      working: [
        { title: 'Absorptive power', text: `$a = 1 - ${nt(r / 100)} - ${nt(tau / 100)} = ${nt(a / 100)}$` },
        { title: 'Kirchhoff’s law', text: `$e = a = ${nt(a / 100)}$, so $E = eE_b = ${nt(a / 100)}\\times${P} = ${t3(E)}\\ \\text{W/m}^2$` },
      ],
      explanation: 'A good absorber is a good emitter, and a good reflector is a poor one.',
      exact: E,
      unit: 'W/m²',
      errors: [
        { value: emits(r, 0, P), mistake: 'Left out the part that passes through', why: 'Radiation that passes through is not absorbed: subtract it as well.', key: true, misconceptionId: 'transmitted-ignored' },
        { value: emits(0, tau, P), mistake: 'Left out the part that is reflected', why: 'Reflected radiation is not absorbed: subtract it as well.', misconceptionId: 'reflected-ignored' },
        { value: (r * P) / 100, mistake: 'Took the reflected fraction as the emissivity', why: 'The emissivity equals the fraction that is absorbed, not the fraction that is reflected.', misconceptionId: 'reflector-as-emitter' },
      ],
    });
  },
  verify: (q) => {
    const [r, tau, P] = readNumbers(q.prompt);
    // In a closed space at one temperature the sheet must radiate just what it absorbs.
    const falls = P!;
    return agrees(q, falls - (falls * r!) / 100 - (falls * tau!) / 100);
  },
};

// ---------------------------------------------------------------- newton-cooling

const CUPS: { T0: number; a: number; b: number; t: number; c: number; d: number }[] = [];
const cool = (T0: number, a: number, b: number, t: number, c: number, d: number) => (t * (c - d) * ((a + b) / 2 - T0)) / ((a - b) * ((c + d) / 2 - T0));
const coolErrors = (T0: number, a: number, b: number, t: number, c: number, d: number) => {
  const plain = (t * (c - d)) / (a - b);
  return [plain, (plain * ((c + d) / 2 - T0)) / ((a + b) / 2 - T0), (plain * (a + b)) / (c + d)];
};
for (const T0 of [15, 20, 22, 30])
  for (const [a, b] of [[62, 58], [70, 66], [64, 60], [72, 68], [60, 54], [66, 60], [58, 52], [56, 50]] as const)
    for (const t of [2, 3, 4, 5, 6])
      for (const [c, d] of [[50, 46], [48, 44], [52, 48], [46, 42], [44, 40], [48, 42], [50, 44], [42, 38]] as const) {
        const x = cool(T0, a, b, t, c, d);
        if (d - T0 >= 10 && c < b && tidy(x, 2) && ok(x, coolErrors(T0, a, b, t, c, d))) CUPS.push({ T0, a, b, t, c, d });
      }

export const coolingTime: Template<NumericQuestion> = {
  ...meta('cooling-time', 'newton-cooling', 'medium', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { T0, a, b, t, c, d } = rng.pick(CUPS);
    const x = cool(T0, a, b, t, c, d);
    const [m1, m2] = [(a + b) / 2, (c + d) / 2];
    const [plain, upside, noRoom] = coolErrors(T0, a, b, t, c, d);
    return numeric({
      prompt: `In a room at ${T0} °C a cup of soup cools from ${a} °C to ${b} °C in ${t} minutes. How many minutes does it take to cool from ${c} °C to ${d} °C?`,
      conventions: ['Newton’s law of cooling holds.', 'For each interval use the average temperature: (fall)/(time) = k × (average temperature − room temperature).', sig3],
      hints: [`The average temperatures are ${nt(m1)} °C and ${nt(m2)} °C.`, 'Write the law for both intervals and divide.'],
      working: [
        { title: 'First interval', text: `$\\dfrac{${a - b}}{${t}} = k\\,(${nt(m1)} - ${T0}) = ${nt(m1 - T0)}\\,k$` },
        { title: 'Second interval', text: `$\\dfrac{${c - d}}{t_2} = k\\,(${nt(m2)} - ${T0}) = ${nt(m2 - T0)}\\,k$` },
        { title: 'Divide', text: `$t_2 = ${t}\\times\\dfrac{${c - d}}{${a - b}}\\times\\dfrac{${nt(m1 - T0)}}{${nt(m2 - T0)}} = ${nt(x)}$ min` },
      ],
      explanation: 'Nearer to the temperature of the room the soup cools more slowly.',
      exact: x,
      unit: 'min',
      errors: [
        { value: plain!, mistake: 'Took the same rate of cooling for both intervals', why: 'The rate falls with the difference between the soup and the room.', key: true, misconceptionId: 'constant-rate' },
        { value: upside!, mistake: 'Turned the ratio of the excess temperatures upside down', why: 'A smaller difference from the room means slower cooling and a longer time.', misconceptionId: 'rate-inverted' },
        { value: noRoom!, mistake: 'Left out the temperature of the room', why: 'The rate depends on how much hotter the soup is than the room, not on its own temperature in °C.', misconceptionId: 'room-ignored' },
      ],
    });
  },
  verify: (q) => {
    const [T0, a, b, t, c, d] = readNumbers(q.prompt);
    const k = (a! - b!) / t! / ((a! + b!) / 2 - T0!);
    return agrees(q, (c! - d!) / (k * ((c! + d!) / 2 - T0!)));
  },
};

const STEPS: { T0: number; e0: number; e1: number; t: number; steps: 1 | 2 }[] = [];
for (const T0 of [10, 15, 20, 22, 28, 30])
  for (const [p, r] of [[2, 3], [4, 5], [3, 5], [9, 10]] as const)
    for (const e0 of [25, 27, 30, 36, 40, 45, 50])
      for (const steps of [1, 2] as const) {
        const f = p / r;
        const [e1, last] = [e0 * f, e0 * f ** (steps + 1)];
        if (!tidy(e1, 0) || !tidy(last, 1) || last < 5) continue;
        const T = T0 + last;
        const wrong = [T0 + e1 - steps * (e0 - e1), (T0 + e1) * ((T0 + e1) / (T0 + e0)) ** steps, last];
        if (ok(T, wrong)) for (const t of [5, 10]) STEPS.push({ T0, e0, e1: Math.round(e1), t, steps });
      }

export const coolingSteps: Template<NumericQuestion> = {
  ...meta('cooling-steps', 'newton-cooling', 'complex', ADVANCED),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { T0, e0, e1, t, steps } = rng.pick(STEPS);
    const f = e1 / e0;
    const last = e1 * f ** steps;
    const [a, b] = [T0 + e0, T0 + e1];
    return numeric({
      prompt: `In a room at ${T0} °C a metal ball cools from ${a} °C to ${b} °C in ${t} minutes. What is its temperature after ${steps * t} more minutes, in °C?`,
      conventions: ['Newton’s law of cooling holds at every moment: the excess over the room temperature falls exponentially.', sig3],
      hints: ['Work with the excess over the room temperature.', `In every ${t} minutes the excess falls to the same fraction of its value.`],
      working: [
        { title: 'Excess', text: `At first $${a} - ${T0} = ${e0}$ K, after ${t} minutes $${b} - ${T0} = ${e1}$ K: the factor is $\\dfrac{${e1}}{${e0}}$.` },
        { title: 'Later', text: `$${e1}\\times${steps === 1 ? `\\dfrac{${e1}}{${e0}}` : `\\left(\\dfrac{${e1}}{${e0}}\\right)^2`} = ${nt(last)}$ K` },
        { title: 'Temperature', text: `$${T0} + ${nt(last)} = ${nt(T0 + last)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'The excess shrinks by equal factors in equal times, not by equal amounts.',
      exact: T0 + last,
      unit: '°C',
      errors: [
        { value: b - steps * (e0 - e1), mistake: `Took the same fall of ${e0 - e1} K for every ${t} minutes`, why: 'The ball cools more slowly as it comes nearer to the temperature of the room.', key: true, misconceptionId: 'constant-rate' },
        { value: b * (b / a) ** steps, mistake: 'Used the factor of the Celsius temperatures', why: 'The excess over the room falls by equal factors, not the temperature itself.', misconceptionId: 'room-ignored' },
        { value: last, mistake: 'Gave the excess as the temperature', why: `The excess is counted from the room: add ${T0} °C.`, misconceptionId: 'excess-as-temperature' },
      ],
    });
  },
  verify: (q) => {
    const [T0, a, b, t, more] = readNumbers(q.prompt);
    const k = Math.log((a! - T0!) / (b! - T0!)) / t!;
    return agrees(q, T0! + (b! - T0!) * Math.exp(-k * more!), 1e-6);
  },
};

export const conductionTemplates = [heatCurrent, rodRatio, junctionTemperature, iceBox, equivalentConductivity];
export const radiationTemplates = [wienShift, stefanRatio, netRadiation, kirchhoffEmission];
export const coolingTemplates = [coolingTime, coolingSteps];
