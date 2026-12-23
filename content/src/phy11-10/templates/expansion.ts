import type { McqQuestion, NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, apart, chosen, ENTRANCE, given, lead, mcq, meta, n, near, nt, numeric, ok, printable, readNumbers, sci, sciTex, sig3, SQ_CM, t3, tidy, ZERO } from './kit';

/**
 * Expansion of solids and liquids, and thermal stress (reprint 10.5). Every item prints the coefficient it needs, since
 * printed tables differ. No table holds a case, or the ratio of a case, that a lesson, a check, a card or a hand-written
 * question works: 4 m of aluminium or 40 K for a rod (nor 280 m K, the pipe of the case study, 400 m K, the bar of the labs,
 * or 10 m and 20 K, its preset), a copper sheet, a ring 75 cm wide, a clock 30 K too hot, rods of brass and glass, a flask of
 * 600 cm³, a bulb of 250 mm³, a vessel whose mercury fills 1/20 of it, a clamped copper rod, an aluminium rod with a gap.
 */

const E5 = 1e-5;
/** A coefficient printed as 1.2 × 10⁻⁵ per K; `a` is in units of 10⁻⁵. */
const alphaNote = (what: string, a: number) => `Coefficient of linear expansion of ${what} = ${sci(a * E5)} per K.`;

// ---------------------------------------------------------------- solid-expansion

const RODS = [
  { what: 'A steel rail', metal: 'steel', a: 1.2, lengths: [6, 10, 12, 15, 20, 25] },
  { what: 'A copper water pipe', metal: 'copper', a: 1.7, lengths: [2.5, 3, 5, 6, 8] },
  { what: 'A brass curtain rod', metal: 'brass', a: 1.8, lengths: [1.5, 2, 2.5, 3] },
  { what: 'An aluminium window strip', metal: 'aluminium', a: 2.5, lengths: [1.2, 1.6, 2, 3] },
] as const;
const ROD_CASES: { rod: (typeof RODS)[number]; L: number; t1: number; dT: number }[] = [];
const rodErrors = (a: number, L: number, t1: number, dT: number) => [t1 + dT, dT + ZERO].map((x) => 1000 * a * E5 * L * x).concat(3000 * a * E5 * L * dT);
for (const rod of RODS)
  for (const L of rod.lengths)
    for (const t1 of [5, 10, 15, 20])
      for (const dT of [15, 20, 25, 30, 35, 45]) if (L * dT !== 280 && L * dT !== 400 && !(L === 10 && dT === 20) && ok(1000 * rod.a * E5 * L * dT, rodErrors(rod.a, L, t1, dT))) ROD_CASES.push({ rod, L, t1, dT });

export const rodExpansion: Template<NumericQuestion> = {
  ...meta('rod-expansion', 'solid-expansion', 'easy'),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { rod, L, t1, dT } = rng.pick(ROD_CASES);
    const mm = 1000 * rod.a * E5 * L * dT;
    const [final, kelvin, cubic] = rodErrors(rod.a, L, t1, dT);
    return numeric({
      prompt: `${rod.what} is ${L} m long at ${t1} °C. The sun warms it to ${t1 + dT} °C. By how much does its length grow, in mm?`,
      conventions: [alphaNote(rod.metal, rod.a), 'Its ends are free to move.', sig3],
      hints: ['ΔL = αLΔT.', 'ΔT is the change of the temperature. It is the same number in °C and in K.'],
      working: [
        { title: 'Change of temperature', text: `$\\Delta T = ${t1 + dT} - ${t1} = ${dT}$ K` },
        { title: 'Expansion', text: `$\\Delta L = \\alpha L\\,\\Delta T = ${nt(rod.a)}\\times10^{-5}\\times${L}\\times${dT} = ${sciTex(mm / 1000)}$ m $= ${t3(mm)}$ mm` },
      ],
      explanation: 'The change is less than a thousandth of the length, but it is enough to bend a rail that has no gap.',
      exact: mm,
      unit: 'mm',
      errors: [
        { value: final!, mistake: 'Used the final temperature instead of the change', why: `The rod was already ${t1} °C warm: only the rise by ${dT} K makes it longer.`, key: true, misconceptionId: 'final-for-change' },
        { value: kelvin!, mistake: 'Added 273 to the change of temperature', why: 'A rise of 1 °C is a rise of 1 K. The 273 cancels in a difference.', misconceptionId: 'offset-in-difference' },
        { value: cubic!, mistake: 'Used the coefficient of volume expansion, 3α', why: 'A length grows by αLΔT; 3α belongs to a volume.', misconceptionId: 'wrong-dimension' },
      ],
    });
  },
  verify: (q) => {
    const [L, t1, t2] = readNumbers(q.prompt);
    const a = given(q, 'Coefficient');
    // Degree by degree, always from the length at the start (the definition of α).
    let grown = 0;
    for (let k = 0; k < 100; k++) grown += a * L! * ((t2! - t1!) / 100);
    return agrees(q, grown * 1000);
  },
};

const SHEETS = [
  { metal: 'steel', a: 1.2 },
  { metal: 'brass', a: 1.8 },
  { metal: 'aluminium', a: 2.5 },
] as const;
const AREAS: { A: number; size: string }[] = [
  { A: 200, size: '20 cm by 10 cm' },
  { A: 250, size: '25 cm by 10 cm' },
  { A: 300, size: '20 cm by 15 cm' },
  { A: 400, size: '20 cm by 20 cm' },
  { A: 500, size: '25 cm by 20 cm' },
  { A: 600, size: '30 cm by 20 cm' },
  { A: 800, size: '40 cm by 20 cm' },
];
const SHEET_CASES: { s: (typeof SHEETS)[number]; A: number; size: string; hole: boolean; dT: number }[] = [];
const growth = (a: number, A: number, dT: number, k: number) => k * a * E5 * A * 100 * dT; // mm², A in cm²
for (const s of SHEETS)
  for (const { A, size } of AREAS)
    for (const hole of [false, true])
      for (const dT of [20, 25, 40, 60, 75, 80, 120, 150]) if (ok(growth(s.a, A, dT, 2))) SHEET_CASES.push({ s, A, size, hole, dT });

export const areaExpansion: Template<NumericQuestion> = {
  ...meta('area-expansion', 'solid-expansion', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { s, A, size, hole, dT } = rng.pick(SHEET_CASES);
    const dA = growth(s.a, A, dT, 2);
    const metal = s.metal;
    const article = metal === 'aluminium' ? 'An' : 'A';
    return numeric({
      prompt: hole
        ? `A round hole with an area of ${A} cm² is cut in a large ${metal} plate. The plate is then heated evenly by ${dT} K. By how much does the area of the hole grow, in mm²?`
        : `${article} ${metal} sheet of ${size} is heated evenly by ${dT} K. By how much does its area grow, in mm²?`,
      conventions: [alphaNote(metal, s.a), '1 cm² = 100 mm².', sig3],
      hints: ['An area grows in two directions: ΔA = 2αAΔT.', ...(hole ? ['The hole grows as if it were filled with the metal.'] : [])],
      working: [
        { title: 'Area', text: `$A = ${A}\\ \\text{cm}^2 = ${sciTex(A * 100)}\\ \\text{mm}^2$` },
        { title: 'Growth', text: `$\\Delta A = 2\\alpha A\\,\\Delta T = 2\\times${nt(s.a)}\\times10^{-5}\\times${sciTex(A * 100)}\\times${dT} = ${t3(dA)}\\ \\text{mm}^2$` },
      ],
      explanation: hole ? 'Every distance in the plate grows in the same ratio, also the distance across the hole.' : 'Both sides grow by the fraction αΔT, so the area grows by twice this fraction.',
      exact: dA,
      unit: 'mm²',
      errors: [
        { value: dA / 2, mistake: 'Used α instead of 2α', why: 'α gives the growth of one side. An area has two.', key: true, misconceptionId: 'wrong-dimension' },
        { value: 1.5 * dA, mistake: 'Used 3α, the coefficient for a volume', why: 'Three directions count for a volume, two for an area.', misconceptionId: 'wrong-dimension' },
        { value: dA / 100, mistake: 'Gave the answer in cm²', why: '1 cm² = 100 mm², so the number in mm² is 100 times as large.', misconceptionId: 'units-not-matched' },
      ],
    });
  },
  verify: (q) => {
    const numbers = readNumbers(q.prompt);
    const a = given(q, 'Coefficient');
    const A = (q.prompt.includes('hole') ? numbers[0]! : numbers[0]! * numbers[1]!) * 100;
    // The slope of the area A(1 + αT)² at the start: a very small step of the temperature, scaled up.
    const step = 1e-3;
    const grown = (A * ((1 + a * step) ** 2 - 1) * numbers[numbers.length - 1]!) / step;
    return agrees(q, grown, 1e-5);
  },
};

const RINGS = [
  { what: 'A steel tyre', metal: 'steel', a: 1.2, d: [60, 80, 90, 100], over: 'the iron wheel of a coach' },
  { what: 'A brass ring', metal: 'brass', a: 1.8, d: [20, 25, 40, 50], over: 'a wooden pole' },
  { what: 'An aluminium ring', metal: 'aluminium', a: 2.5, d: [20, 30, 40, 60], over: 'a steel drum' },
] as const;
const FITS: { ring: (typeof RINGS)[number]; d: number; t0: number; dT: number; gap: number }[] = [];
for (const ring of RINGS)
  for (const d of ring.d)
    for (const t0 of [20, 25, 30])
      for (const dT of [60, 75, 80, 100, 120, 125, 150, 160, 175, 200]) {
        const gap = d * 10 * ring.a * E5 * dT;
        if (tidy(gap, 2) && ok(t0 + dT, [dT, t0 + dT / 3, t0 + dT / 2])) FITS.push({ ring, d, t0, dT, gap });
      }

export const ringFit: Template<NumericQuestion> = {
  ...meta('ring-fit', 'solid-expansion', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { ring, d, t0, dT, gap } = rng.pick(FITS);
    return numeric({
      prompt: `${ring.what} has an inner diameter of ${d} cm at ${t0} °C. It must be fitted over ${ring.over}, whose diameter is ${n(gap)} mm larger. To what temperature must the ring be heated so that it just slips on? Answer in °C.`,
      conventions: [alphaNote(ring.metal, ring.a), `Only the ring is heated. The part inside it stays at ${t0} °C.`, sig3],
      hints: ['The inner diameter grows like a rod of the same length: Δd = αdΔT.', 'ΔT is the rise. Add it to the first temperature.'],
      working: [
        { title: 'Rise of temperature', text: `$\\Delta T = \\dfrac{\\Delta d}{\\alpha d} = \\dfrac{${nt(gap)}\\times10^{-3}}{${nt(ring.a)}\\times10^{-5}\\times${nt(d / 100)}} = ${nt(dT)}$ K` },
        { title: 'Temperature', text: `$t = ${t0} + ${nt(dT)} = ${nt(t0 + dT)}\\ ^\\circ\\text{C}$` },
      ],
      explanation: 'When the ring cools, it shrinks and grips the part inside it very firmly.',
      exact: t0 + dT,
      unit: '°C',
      errors: [
        { value: dT, mistake: 'Gave the rise as the temperature', why: `The ring starts at ${t0} °C, so add the rise to this.`, key: true, misconceptionId: 'rise-as-temperature' },
        { value: t0 + dT / 2, mistake: 'Used 2α', why: 'A diameter is a length: it grows with α.', misconceptionId: 'wrong-dimension' },
        { value: t0 + dT / 3, mistake: 'Used 3α', why: 'A diameter is a length: it grows with α, not with the coefficient of a volume.', misconceptionId: 'wrong-dimension' },
      ],
    });
  },
  verify: (q) => {
    const [d, t0, gap] = readNumbers(q.prompt);
    const a = given(q, 'Coefficient');
    // The whole circumference must grow by π × gap.
    const around = Math.PI * d! * 10;
    return agrees(q, t0! + (Math.PI * gap!) / (a * around));
  },
};

const RATIOS: { a: number; b: number; c: number }[] = [];
for (const a of [2, 3, 4, 5, 0.5, 1.5, 2.5])
  for (const b of [2, 3, 4, 0.5, 1.5, 2.5])
    for (const c of [2, 3, 0.5]) {
      const f = a * b;
      if (printable(f, a, b, f * c, f / c) && apart([f, a, b, f * c, f / c])) RATIOS.push({ a, b, c });
    }
const timesX = (x: number) => `${n(x, 4)}x`;

export const expansionRatio: Template<McqQuestion> = {
  ...meta('expansion-ratio', 'solid-expansion', 'easy'),
  kind: 'mcq',
  marks: 1,
  generate(rng) {
    const { a, b, c } = rng.pick(RATIOS);
    return mcq(
      rng,
      {
        prompt: `A metal rod grows by x when it is warmed a little. A second rod of the same metal is ${a} times as long and ${c} times as thick. Its temperature rises by ${b} times as many kelvin. By how much does it grow?`,
        conventions: ['Both rods are free to expand.'],
        hints: ['ΔL = αLΔT. Which quantity does not appear in it?'],
        working: [{ title: 'Ratio', text: `$\\dfrac{\\Delta L'}{\\Delta L} = \\dfrac{L'}{L}\\cdot\\dfrac{\\Delta T'}{\\Delta T} = ${a}\\times${b} = ${nt(a * b, 4)}$, so it grows by $${nt(a * b, 4)}x$.` }],
        explanation: 'Every metre of the rod grows by itself, so the thickness plays no part.',
        correct: timesX(a * b),
        errors: [
          { value: timesX(a * b * c), mistake: 'Let the thickness make the growth larger', why: 'The length of a thick rod grows just as much as that of a thin one.', key: true, misconceptionId: 'thickness-counts' },
          { value: timesX(a), mistake: 'Left out the change of the temperature', why: 'The growth is proportional to ΔT as well as to L.', misconceptionId: 'one-factor-only' },
          { value: timesX(b), mistake: 'Left out the change of the length', why: 'The growth is proportional to L as well as to ΔT.', misconceptionId: 'one-factor-only' },
          { value: timesX((a * b) / c), mistake: 'Let a thicker rod grow less', why: 'No force is needed for free expansion, so there is nothing that a thicker rod could hold back.', misconceptionId: 'thickness-counts' },
        ],
      },
      { correct: a * b, of: lead },
    );
  },
  verify: (q) => {
    const [a, , b] = readNumbers(q.prompt);
    const grow = (L: number, dT: number) => L * (1 + 1e-5 * dT) - L;
    return near(grow(a!, 10 * b!) / grow(1, 10), lead(chosen(q)), 1e-6);
  },
};

const PAIRS = [
  { long: 'steel', short: 'brass', al: 1.2, as: 1.8 },
  { long: 'steel', short: 'copper', al: 1.2, as: 1.7 },
  { long: 'copper', short: 'aluminium', al: 1.7, as: 2.5 },
] as const;
const GAPS: { p: (typeof PAIRS)[number]; d: number; ask: 'long' | 'short' }[] = [];
for (const p of PAIRS)
  for (const d of [4, 5, 6, 8, 10, 12, 15, 20])
    for (const ask of ['long', 'short'] as const) if (ok((d * (ask === 'long' ? p.as : p.al)) / (p.as - p.al))) GAPS.push({ p, d, ask });

export const constantGap: Template<NumericQuestion> = {
  ...meta('constant-gap', 'solid-expansion', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { p, d, ask } = rng.pick(GAPS);
    const diff = p.as - p.al;
    const [long, short] = [(d * p.as) / diff, (d * p.al) / diff];
    const [answer, other] = ask === 'long' ? [long, short] : [short, long];
    const mine = ask === 'long' ? p.as : p.al;
    const name = ask === 'long' ? p.long : p.short;
    return numeric({
      prompt: `Two rods, one of ${p.long} and one of ${p.short}, lie side by side. The ${p.long} rod is ${d} cm longer than the ${p.short} rod, and this difference stays the same at every temperature. How long is the ${name} rod, in cm?`,
      conventions: [alphaNote(p.long, p.al), alphaNote(p.short, p.as), sig3],
      hints: ['The difference stays the same only if both rods grow by the same amount.', `α₁L₁ = α₂L₂, and the lengths differ by ${d} cm.`],
      working: [
        { title: 'Equal growth', text: `$${nt(p.al)}\\,L_1 = ${nt(p.as)}\\,L_2$, with 1 the ${p.long} rod and 2 the ${p.short} rod` },
        { title: 'Difference', text: `$L_1 - L_2 = ${d}$ cm, so $L_2 = \\dfrac{${nt(p.al)}\\times${d}}{${nt(p.as)} - ${nt(p.al)}} = ${t3(short)}$ cm and $L_1 = ${t3(long)}$ cm` },
      ],
      explanation: 'The metal that expands less needs the longer rod. Such pairs keep the length of a pendulum constant.',
      exact: answer,
      unit: 'cm',
      errors: [
        { value: other, mistake: 'Gave the length of the other rod', why: 'αL is the same for both, so the rod with the smaller α is the longer one.', key: true, misconceptionId: 'lengths-swapped' },
        { value: (d * mine) / (p.as + p.al), mistake: 'Added the coefficients', why: `${d} cm is the difference of the lengths, not their sum, so α₂ − α₁ stands below.`, misconceptionId: 'sum-for-difference' },
      ],
    });
  },
  verify: (q) => {
    const d = readNumbers(q.prompt)[0]!;
    const [al, as] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    // Try lengths of the shorter rod until both rods grow equally.
    let [lo, hi] = [0, 1e4];
    for (let k = 0; k < 80; k++) {
      const mid = (lo + hi) / 2;
      if (al * (mid + d) > as * mid) lo = mid;
      else hi = mid;
    }
    const long = q.prompt.match(/one of (\w+) and/)![1]!;
    return agrees(q, q.prompt.includes(`How long is the ${long} rod`) ? lo + d : lo);
  },
};

const DAY = 86400;
const CLOCKS: { metal: string; a: number; t: number }[] = [];
for (const { metal, a } of [{ metal: 'steel', a: 1.2 }, { metal: 'brass', a: 1.8 }, { metal: 'aluminium', a: 2.5 }])
  for (const t of [5, 8, 10, 12, 15, 28, 30, 32, 35, 40]) {
    const loss = 0.5 * a * E5 * Math.abs(t - 20) * DAY;
    if (ok(loss, [2 * loss, (loss * t) / Math.abs(t - 20), 3 * loss])) CLOCKS.push({ metal, a, t });
  }

export const clockLoss: Template<NumericQuestion> = {
  ...meta('clock-loss', 'solid-expansion', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { metal, a, t } = rng.pick(CLOCKS);
    const dT = Math.abs(t - 20);
    const loss = 0.5 * a * E5 * dT * DAY;
    const hot = t > 20;
    return numeric({
      prompt: `A clock with a pendulum of ${metal} keeps correct time at 20 °C. It is moved to a room at ${t} °C. How many seconds does it ${hot ? 'lose' : 'gain'} in one day?`,
      conventions: [alphaNote(metal, a), 'The period of a pendulum is proportional to the square root of its length.', '1 day = 86 400 s.', sig3],
      hints: ['For a small change the period changes by half the fraction by which the length changes.', 'Δτ = ½αΔT × 86 400 s.'],
      working: [
        { title: 'Fraction', text: `$\\dfrac{\\Delta T_p}{T_p} = \\tfrac{1}{2}\\,\\alpha\\,\\Delta T = \\tfrac{1}{2}\\times${nt(a)}\\times10^{-5}\\times${dT} = ${sciTex(0.5 * a * E5 * dT)}$` },
        { title: 'In a day', text: `$${sciTex(0.5 * a * E5 * dT)}\\times86400 = ${t3(loss)}$ s` },
      ],
      explanation: hot ? 'A longer pendulum swings more slowly, so the clock runs slow in the heat.' : 'A shorter pendulum swings faster, so the clock runs fast in the cold.',
      exact: loss,
      unit: 's',
      errors: [
        { value: 2 * loss, mistake: 'Left out the ½', why: 'The period goes as the square root of the length, so it changes by only half the fraction.', key: true, misconceptionId: 'half-forgotten' },
        { value: (loss * t) / dT, mistake: 'Used the new temperature instead of the change', why: `The clock is correct at 20 °C, so only the change by ${dT} K counts.`, misconceptionId: 'final-for-change' },
        { value: 3 * loss, mistake: 'Used 3α for the pendulum', why: 'The length of the pendulum counts, not its volume: use α.', misconceptionId: 'wrong-dimension' },
      ],
    });
  },
  verify: (q) => {
    const [, t] = readNumbers(q.prompt);
    const a = given(q, 'Coefficient');
    // The slope of √(1 + αΔT) at the start, from two small steps, times the change and the day.
    const step = 1;
    const slope = (Math.sqrt(1 + a * step) - Math.sqrt(1 - a * step)) / (2 * step);
    return agrees(q, slope * Math.abs(t! - 20) * 86400, 1e-6);
  },
};

// ---------------------------------------------------------------- liquid-expansion

const LIQUIDS = [
  { name: 'mercury', g: 18.2 },
  { name: 'glycerine', g: 49 },
  { name: 'petrol', g: 95 },
  { name: 'alcohol', g: 110 },
] as const;
const VESSELS = [
  { what: 'A glass flask', name: 'the glass', kind: 'linear', c: 0.9, vol: 2.7 },
  { what: 'A glass flask', name: 'the glass', kind: 'volume', c: 2.5, vol: 2.5 },
  { what: 'A steel can', name: 'steel', kind: 'linear', c: 1.2, vol: 3.6 },
] as const;
const SPILLS: { l: (typeof LIQUIDS)[number]; v: (typeof VESSELS)[number]; V: number; t1: number; dT: number }[] = [];
const spill = (g: number, V: number, dT: number) => g * E5 * V * dT;
const spillErrors = (g: number, v: (typeof VESSELS)[number], V: number, dT: number) => [spill(g, V, dT), spill(g - (v.kind === 'linear' ? v.c : 3 * v.c), V, dT), spill(g + v.vol, V, dT)];
for (const l of LIQUIDS)
  for (const v of VESSELS)
    for (const V of [200, 250, 400, 500, 800, 1000])
      for (const t1 of [15, 20])
        for (const dT of [15, 20, 25, 30]) if (V * dT !== 10_000 && ok(spill(l.g - v.vol, V, dT), spillErrors(l.g, v, V, dT))) SPILLS.push({ l, v, V, t1, dT });

export const overflow: Template<NumericQuestion> = {
  ...meta('overflow', 'liquid-expansion', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { l, v, V, t1, dT } = rng.pick(SPILLS);
    const out = spill(l.g - v.vol, V, dT);
    const [real, mixed, added] = spillErrors(l.g, v, V, dT);
    const linear = v.kind === 'linear';
    return numeric({
      prompt: `${v.what} of ${V} cm³ is filled to the brim with ${l.name} at ${t1} °C. Both are warmed to ${t1 + dT} °C. How much ${l.name} runs over, in cm³?`,
      conventions: [`Coefficient of volume expansion of ${l.name} = ${sci(l.g * E5)} per K.`, `Coefficient of ${v.kind} expansion of ${v.name} = ${sci(v.c * E5)} per K.`, 'None of the liquid turns into vapour.', sig3],
      hints: ['The liquid expands, and so does the space inside the vessel.', ...(linear ? ['For a solid the coefficient of volume expansion is 3α.'] : ['The volume that runs over is the difference of the two expansions.'])],
      working: [
        ...(linear ? [{ title: 'Vessel', text: `$\\gamma_v = 3\\alpha = 3\\times${nt(v.c)}\\times10^{-5} = ${nt(v.vol)}\\times10^{-5}$ per K` }] : []),
        { title: 'Difference', text: `$\\gamma_l - \\gamma_v = (${nt(l.g)} - ${nt(v.vol)})\\times10^{-5} = ${nt(l.g - v.vol)}\\times10^{-5}$ per K` },
        { title: 'Volume that runs over', text: `$V(\\gamma_l - \\gamma_v)\\Delta T = ${V}\\times${nt(l.g - v.vol)}\\times10^{-5}\\times${dT} = ${t3(out)}\\ \\text{cm}^3$` },
      ],
      explanation: 'The space inside a vessel grows as if it were filled with the material of the vessel.',
      exact: out,
      unit: 'cm³',
      errors: [
        { value: real!, mistake: 'Left out the expansion of the vessel', why: 'The vessel becomes larger too, and it takes up a part of the extra liquid.', key: true, misconceptionId: 'vessel-ignored' },
        { value: mixed!, mistake: linear ? 'Used α for the volume of the vessel' : 'Multiplied a volume coefficient by 3', why: linear ? 'A volume grows in three directions: use 3α.' : 'The factor 3 changes a linear coefficient into a volume coefficient. Here the volume coefficient is given.', misconceptionId: 'coefficient-mixed' },
        { value: added!, mistake: 'Added the expansion of the vessel', why: 'A larger vessel holds more, so less runs over: subtract.', misconceptionId: 'vessel-added' },
      ],
    });
  },
  verify: (q) => {
    const [V, t1, t2] = readNumbers(q.prompt);
    const [g, c] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    const linear = q.conventions[1]!.includes('linear');
    // Liquid and vessel followed degree by degree from their first volumes.
    let [liquid, space] = [V!, V!];
    for (let k = 0; k < 50; k++) {
      liquid += (g * V! * (t2! - t1!)) / 50;
      for (let axis = 0; axis < (linear ? 3 : 1); axis++) space += (c * V! * (t2! - t1!)) / 50;
    }
    return agrees(q, liquid - space);
  },
};

const THREADS: { V: number; A: number; dT: number }[] = [];
/** Mercury 18.2 and glass 3 × 0.9 = 2.7 (× 10⁻⁵ per K) leave 15.5. */
const thread = (g: number, V: number, A: number, dT: number) => (g * E5 * V * dT) / A;
for (const V of [150, 180, 200, 240, 300, 400])
  for (const A of [0.02, 0.025, 0.03, 0.04, 0.05])
    for (const dT of [10, 15, 20, 25, 30, 40, 50]) {
      const x = thread(15.5, V, A, dT);
      if (V * dT !== 10_000 && x >= 10 && x <= 150 && ok(x, [thread(18.2, V, A, dT), thread(17.3, V, A, dT), thread(20.9, V, A, dT)])) THREADS.push({ V, A, dT });
    }

export const thermometerThread: Template<NumericQuestion> = {
  ...meta('thermometer-thread', 'liquid-expansion', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { V, A, dT } = rng.pick(THREADS);
    const x = thread(15.5, V, A, dT);
    return numeric({
      prompt: `The glass bulb of a thermometer holds ${V} mm³ of mercury. The fine tube above it has a cross-section of ${A} mm². How far does the mercury climb in the tube when the bulb gets warmer by ${dT} K? Answer in mm.`,
      conventions: ['Coefficient of volume expansion of mercury = 1.82 × 10⁻⁴ per K.', 'Coefficient of linear expansion of the glass = 9 × 10⁻⁶ per K.', 'Ignore the mercury that is already in the tube, and the change of the width of the tube.', sig3],
      hints: ['First find how much more the mercury expands than the space in the bulb.', 'This extra volume stands in the tube: volume = cross-section × length.'],
      working: [
        { title: 'Difference of the coefficients', text: '$\\gamma - 3\\alpha = (18.2 - 2.7)\\times10^{-5} = 15.5\\times10^{-5}$ per K' },
        { title: 'Volume pushed out', text: `$${V}\\times15.5\\times10^{-5}\\times${dT} = ${nt(15.5 * E5 * V * dT, 6)}\\ \\text{mm}^3$` },
        { title: 'Length', text: `$\\dfrac{${nt(15.5 * E5 * V * dT, 6)}}{${A}} = ${t3(x)}$ mm` },
      ],
      explanation: 'A large bulb and a fine tube make a small change of the temperature easy to see.',
      exact: x,
      unit: 'mm',
      errors: [
        { value: thread(18.2, V, A, dT), mistake: 'Left out the expansion of the glass', why: 'The bulb grows too and holds back a part of the mercury.', key: true, misconceptionId: 'vessel-ignored' },
        { value: thread(17.3, V, A, dT), mistake: 'Used α for the volume of the bulb', why: 'The space in the bulb grows in three directions: use 3α.', misconceptionId: 'coefficient-mixed' },
        { value: thread(20.9, V, A, dT), mistake: 'Added the expansion of the glass', why: 'A larger bulb holds more mercury, so less of it is pushed into the tube.', misconceptionId: 'vessel-added' },
      ],
    });
  },
  verify: (q) => {
    const [V, A, dT] = readNumbers(q.prompt);
    const [g, a] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    const [mercury, bulb] = [V! + V! * g * dT!, V! + 3 * V! * a * dT!];
    return agrees(q, (mercury - bulb) / A!, 1e-6);
  },
};

const SPACES: { what: string; name: string; a: number; V: number }[] = [];
for (const s of [{ what: 'A glass bulb', name: 'the glass', a: 0.9 }, { what: 'A glass bulb', name: 'the glass', a: 0.8 }, { what: 'A steel vessel', name: 'steel', a: 1.2 }])
  for (const V of [150, 180, 200, 240, 300, 360, 450, 500, 600, 750, 900]) {
    const x = (V * 3 * s.a) / 18;
    if (ok(x, [x / 3, (2 * x) / 3, V - x])) SPACES.push({ ...s, V });
  }

export const constantSpace: Template<NumericQuestion> = {
  ...meta('constant-space', 'liquid-expansion', 'medium', ENTRANCE),
  kind: 'numeric',
  marks: 4,
  generate(rng) {
    const { what, name, a, V } = rng.pick(SPACES);
    const x = (V * 3 * a) / 18;
    return numeric({
      prompt: `${what} has a volume of ${V} cm³. How many cm³ of mercury must be poured into it so that the volume of the empty space above the mercury is the same at every temperature?`,
      conventions: ['Coefficient of volume expansion of mercury = 1.8 × 10⁻⁴ per K.', `Coefficient of linear expansion of ${name} = ${sci(a * E5)} per K.`, sig3],
      hints: ['The empty space stays the same if the mercury and the whole vessel gain equal volumes.', 'V(Hg) × γ(Hg) = V(vessel) × 3α.'],
      working: [
        { title: 'Equal gains', text: `$V_m\\gamma_m\\Delta T = V\\cdot3\\alpha\\,\\Delta T$` },
        { title: 'Volume of mercury', text: `$V_m = ${V}\\times\\dfrac{3\\times${nt(a)}\\times10^{-5}}{18\\times10^{-5}} = ${t3(x)}\\ \\text{cm}^3$` },
      ],
      explanation: 'Mercury expands much more than the vessel, so a small part of the volume is enough.',
      exact: x,
      unit: 'cm³',
      errors: [
        { value: x / 3, mistake: 'Used α for the volume of the vessel', why: 'The volume of a solid grows with 3α.', key: true, misconceptionId: 'coefficient-mixed' },
        { value: V - x, mistake: 'Gave the volume of the empty space', why: 'The question asks for the mercury, the smaller part here.', misconceptionId: 'empty-part-given' },
        { value: (2 * x) / 3, mistake: 'Used 2α, the coefficient for an area', why: 'A volume grows in three directions: 3α.', misconceptionId: 'coefficient-mixed' },
      ],
    });
  },
  verify: (q) => {
    const V = readNumbers(q.prompt)[0]!;
    const [g, a] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    const x = q.exact ?? NaN;
    // The empty space at two temperatures 50 K apart.
    const space = (dT: number) => V + 3 * V * a * dT - (x + x * g * dT);
    return near(space(50), space(0), 1e-9) && agrees(q, x);
  },
};

// ---------------------------------------------------------------- thermal-stress

const CLAMPED = [
  { metal: 'steel', a: 1.2, Y: 2.0e11 },
  { metal: 'brass', a: 1.8, Y: 0.9e11 },
  { metal: 'aluminium', a: 2.5, Y: 0.7e11 },
] as const;
const youngNote = (m: { metal: string; Y: number }) => `Young’s modulus of ${m.metal} = ${sci(m.Y)} N/m².`;
const HOLDS: { m: (typeof CLAMPED)[number]; A: number; L: number; t1: number; t2: number }[] = [];
const hold = (m: { a: number; Y: number }, A: number, dT: number) => (m.Y * m.a * E5 * dT * A * 1e-4) / 1000; // kN, A in cm²
for (const m of CLAMPED)
  for (const A of [3, 5, 6, 8, 12, 15])
    for (const L of [1.5, 2, 2.5, 3])
      for (const [t1, t2] of [[20, 35], [20, 40], [15, 40], [25, 60], [30, 15], [35, 10], [40, 20]] as const) {
        const F = hold(m, A, Math.abs(t2 - t1));
        if (ok(F, [F * L, 100 * F, hold(m, A, t2)])) HOLDS.push({ m, A, L, t1, t2 });
      }

export const clampedForce: Template<NumericQuestion> = {
  ...meta('clamped-force', 'thermal-stress', 'medium'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, A, L, t1, t2 } = rng.pick(HOLDS);
    const dT = Math.abs(t2 - t1);
    const F = hold(m, A, dT);
    const stress = m.Y * m.a * E5 * dT;
    const hot = t2 > t1;
    return numeric({
      prompt: `${m.metal === 'aluminium' ? 'An' : 'A'} ${m.metal} rod, ${L} m long and with a cross-section of ${A} cm², is fixed without strain between two rigid walls at ${t1} °C. The rod then ${hot ? 'warms' : 'cools'} to ${t2} °C. With what force does it ${hot ? 'push against' : 'pull on'} each wall, in kN?`,
      conventions: [youngNote(m), alphaNote(m.metal, m.a), 'The rod does not bend, and the walls do not give way.', SQ_CM, sig3],
      hints: ['The walls keep the length the same, so the strain has the size αΔT.', 'Stress = Y × strain, and force = stress × area.'],
      working: [
        { title: 'Strain', text: `$\\alpha\\,\\Delta T = ${nt(m.a)}\\times10^{-5}\\times${dT} = ${sciTex(m.a * E5 * dT)}$` },
        { title: 'Stress', text: `$Y\\alpha\\,\\Delta T = ${sciTex(m.Y)}\\times${sciTex(m.a * E5 * dT)} = ${sciTex(stress)}\\ \\text{N/m}^2$` },
        { title: 'Force', text: `$F = ${sciTex(stress)}\\times${A}\\times10^{-4} = ${sciTex(F * 1000)}$ N $= ${t3(F)}$ kN` },
      ],
      explanation: 'The length of the rod plays no part: a longer rod would grow more, but the strain is the same.',
      exact: F,
      unit: 'kN',
      errors: [
        { value: F * L, mistake: 'Multiplied by the length', why: 'The strain is ΔL/L = αΔT. The length has already cancelled.', key: true, misconceptionId: 'length-counts' },
        { value: 100 * F, mistake: 'Changed cm² to m² with 10⁻²', why: '1 cm² = 10⁻⁴ m².', misconceptionId: 'area-conversion' },
        { value: hold(m, A, t2), mistake: 'Used the final temperature instead of the change', why: `The rod was free of strain at ${t1} °C, so only the change by ${dT} K counts.`, misconceptionId: 'final-for-change' },
      ],
    });
  },
  verify: (q) => {
    const [L, A, t1, t2] = readNumbers(q.prompt);
    const [Y, a] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    // Let the rod expand freely, then press it back like a spring of constant YA/L.
    const free = a * L! * Math.abs(t2! - t1!);
    return agrees(q, (((Y * A! * 1e-4) / L!) * free) / 1000);
  },
};

const LOOSE: { m: (typeof CLAMPED)[number]; L: number; gap: number; dT: number }[] = [];
const press = (m: { a: number; Y: number }, strain: number) => (m.Y * strain) / 1e6; // MPa
for (const m of CLAMPED.slice(0, 2))
  for (const L of [1.6, 2, 2.5, 4, 5])
    for (const gap of [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1])
      for (const dT of [20, 25, 30, 35, 40, 45, 50]) {
        const [free, g] = [m.a * E5 * dT, gap / 1000 / L];
        const s = press(m, free - g);
        // Not the lesson's gap of 1 mm for 4 m and 30 K, with any metal.
        if (s >= 10 && s <= 100 && !(L === 4 && gap === 1 && dT === 30) && tidy(g * 1e5, 2) && ok(s, [press(m, free), press(m, g), press(m, free + g)])) LOOSE.push({ m, L, gap, dT });
      }

export const gapStress: Template<NumericQuestion> = {
  ...meta('gap-stress', 'thermal-stress', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { m, L, gap, dT } = rng.pick(LOOSE);
    const [free, g] = [m.a * E5 * dT, gap / 1000 / L];
    const s = press(m, free - g);
    return numeric({
      prompt: `A ${m.metal} rod ${L} m long is fixed to a rigid wall at one end. At the other end there is a gap of ${gap} mm between the rod and a second rigid wall. The rod gets warmer by ${dT} K. What is the stress in it then, in MPa?`,
      conventions: [youngNote(m), alphaNote(m.metal, m.a), 'The rod does not bend. 1 MPa = 10⁶ N/m².', sig3],
      hints: ['How much would the rod grow if it were free? Is this more than the gap?', 'Only the part of the growth that the wall prevents makes a stress.'],
      working: [
        { title: 'Free growth', text: `$\\alpha L\\,\\Delta T = ${nt(m.a)}\\times10^{-5}\\times${L}\\times${dT} = ${sciTex(free * L)}$ m $= ${nt(free * L * 1000)}$ mm` },
        { title: 'Prevented', text: `$${nt(free * L * 1000)} - ${gap} = ${nt((free - g) * L * 1000)}$ mm, so the strain is $\\dfrac{${nt((free - g) * L * 1000)}\\times10^{-3}}{${L}} = ${sciTex(free - g)}$` },
        { title: 'Stress', text: `$${sciTex(m.Y)}\\times${sciTex(free - g)} = ${sciTex(s * 1e6)}\\ \\text{N/m}^2 = ${t3(s)}$ MPa` },
      ],
      explanation: 'This is why rails and bridges get gaps: a gap that is wide enough keeps the stress at zero.',
      exact: s,
      unit: 'MPa',
      errors: [
        { value: press(m, free), mistake: 'Left out the gap', why: 'Until the rod meets the wall it grows freely, without any stress.', key: true, misconceptionId: 'gap-ignored' },
        { value: press(m, g), mistake: 'Took the gap as the growth that is prevented', why: 'The gap is the part that the rod may grow freely. The rest is prevented.', misconceptionId: 'gap-as-strain' },
        { value: press(m, free + g), mistake: 'Added the gap', why: 'The gap gives room to the rod, so it makes the stress smaller.', misconceptionId: 'gap-added' },
      ],
    });
  },
  verify: (q) => {
    const [L, gap, dT] = readNumbers(q.prompt);
    const [Y, a] = [readNumbers(q.conventions[0]!)[0]!, readNumbers(q.conventions[1]!)[0]!];
    // Heat only until the rod touches the wall; the rest of the rise works against the wall.
    const touching = gap! / 1000 / (a * L!);
    return agrees(q, (Y * a * (dT! - touching)) / 1e6);
  },
};

export const solidTemplates = [rodExpansion, areaExpansion, ringFit, expansionRatio, constantGap, clockLoss];
export const liquidTemplates = [overflow, thermometerThread, constantSpace];
export const stressTemplates = [clampedForce, gapStress];
