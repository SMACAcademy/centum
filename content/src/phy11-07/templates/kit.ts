import type { CommonError, Difficulty, ExamTag, GraphFigure, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XI-7 generators, copied from XI-6's (examiner rulings of XI-2 to XI-6 built in): number display
 * in the house style, reading numbers back from a printed prompt (so `verify` works from what the learner sees),
 * builders that reject a seed instead of shipping a doubtful question, and π with the `hand` check. Added for
 * gravitation: G, the Earth's mass and radius with the sentences that print them, powers of ten for prompts (`sci`,
 * `sciTex`), and three independent solvers for `verify`: `workAgainst` (the pull summed step by step along the way),
 * `shellPull` (the pulls of the rings of a shell added up) and `orbitPeriod` (an orbit stepped through time).
 */

export { readNumbers };

/** An exponent in superscript digits. */
function raised(e: number): string {
  return String(e).replace(/[-0-9]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]!);
}
function mantissa(x: number): { a: number; e: number } {
  const e = Math.floor(Math.log10(Math.abs(x)));
  const a = Number((x / 10 ** e).toPrecision(6));
  return Math.abs(a) >= 10 ? { a: a / 10, e: e + 1 } : { a, e };
}
/** A given value as a power of ten with no idle zeros, 6.4 × 10⁶, for prompts … */
export function sci(x: number): string {
  const { a, e } = mantissa(x);
  return `${a} × 10${raised(e)}`.replace('-', '−');
}
/** … and as TeX, for working lines. */
export function sciTex(x: number): string {
  const { a, e } = mantissa(x);
  return `${a}\\times10^{${e}}`;
}

/** g at the Earth's surface from @centum/facts (author brief rule 3): 9.8 m/s², the reprint's value. */
export const g = fact('g').value;
/** The constant of gravitation, N m²/kg². */
export const GN = fact('G').value;
/** The Earth's mean radius, in metres and in kilometres. */
export const RE = fact('R_earth').value;
export const RE_KM = RE / 1000;

/**
 * What a question prints (house rules §2, §7). With the facts module's values GM/R² = 9.77 m/s², not 9.8: so a question
 * about the Earth gives g and R and never the Earth's mass, and one about another body gives G and its data. The gap is
 * inside the 1% marking tolerance for a learner who uses a remembered mass.
 */
export const g_NOTE = `Take g = ${g} m/s² at the surface of the Earth.`;
export const R_NOTE = `Take the radius of the Earth as ${RE_KM} km (${sci(RE)} m).`;
export const GN_NOTE = `Take G = ${sci(GN)} N m²/kg².`;
export const EARTH_NOTE = 'Treat the Earth as a uniform sphere and ignore its rotation.';
export const INF_NOTE = 'Take the potential energy as zero at infinity.';
export const VINF_NOTE = 'Take the potential as zero at infinity.';
export const NO_AIR = 'Ignore air resistance and the rotation of the planet.';
export const sig3 = 'Give the answer to 3 significant figures.';

/** π as CBSE items print it, so that a numerical works by hand (`hand` checks the rounding against the exact π). */
export const PI_HAND = 3.14;
export const PI_NOTE = `Take π = ${PI_HAND}.`;

export const CHAPTER = 'phy11-07';
/**
 * Exam tags. The CBSE lines of this chapter are in all four syllabuses, so board items carry cbse11 with the entrance
 * tags. Entrance forms of those lines carry jee-main, jee-adv and neet; geostationary (synchronous) orbits are named only
 * by JEE Advanced (content-plan §3.1 row 7; docs/research), so their items carry jee-adv alone.
 */
export const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
export const JEE_ADV: ExamTag[] = ['jee-adv'];

const STAGE: Record<Difficulty, LearningStage> = { easy: 'foundation', medium: 'practice', complex: 'board' };
/** The fixed fields of a template; `entrance` gives the entrance tags of an item that is not a board one. */
export const meta = (name: string, conceptId: string, difficulty: Difficulty, entrance?: ExamTag[]) => ({
  id: `${CHAPTER}.${name}`,
  chapterId: CHAPTER,
  conceptId,
  difficulty,
  learningStage: entrance ? ('entrance' as const) : STAGE[difficulty],
  exams: entrance ?? CBSE,
  version: 1,
});

/** A value rounded to `sig` significant figures, as plain text (display) and as TeX. */
export function show(x: number, sig: number): { value: number; display: string; tex: string } {
  const value = roundSig(x, sig);
  // House style, as the shared numberText writes it (a content test pins the two): powers of ten below 0.01 or from 10⁴.
  if (value !== 0 && (Math.abs(value) < 0.01 || Math.abs(value) >= 1e4)) {
    let e = Math.floor(Math.log10(Math.abs(value)));
    let mantissa = (value / 10 ** e).toFixed(sig - 1);
    if (Math.abs(Number(mantissa)) >= 10) {
      e += 1;
      mantissa = (value / 10 ** e).toFixed(sig - 1);
    }
    const sup = String(e).replace(/[-0-9]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]!);
    return { value, display: `${mantissa} × 10${sup}`, tex: `${mantissa}\\times10^{${e}}` };
  }
  const digits = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(value) || 1)));
  const text = value.toFixed(digits);
  return { value, display: text, tex: text };
}

/** A tidy number for a prompt: up to `digits` decimals, trailing zeros dropped, a minus sign as −. */
export const n = (x: number, digits = 3) => String(Number(x.toFixed(digits))).replace('-', '−');
/** The same for TeX, with an ASCII minus. */
export const nt = (x: number, digits = 3) => String(Number(x.toFixed(digits)));
/** 3 significant figures, as TeX, for working lines. */
export const t3 = (x: number) => show(x, 3).tex;

/** "an" before a number said with a vowel sound (8, 11, 18, 80, 800, 11 000 …), else "a". */
export const art = (x: number) => {
  const whole = String(Math.trunc(Math.abs(x)));
  const lead = whole.slice(0, ((whole.length - 1) % 3) + 1);
  return x >= 1 && (lead.startsWith('8') || lead === '11' || lead === '18') ? 'an' : 'a';
};
export const Art = (x: number) => (art(x) === 'an' ? 'An' : 'A');

/** The entrance note (content-plan §4): only entrance-stage items may say it. */
export const CALCULATOR_NOTE = 'A calculator may be used.';

export type NumericBody = Omit<NumericQuestion, StaticKeys>;

/** No named mistake within 1.5% of the answer (the test `numeric` applies), for filtering value tables up front. */
export const farFrom = (answer: number, mistakes: number[]) => mistakes.every((m) => !Number.isFinite(m) || Math.abs(m - answer) > 0.015 * Math.abs(answer));

/** True when every pair of the values is more than 4% apart (so all of them can stand as options together). */
export const apart = (values: number[]) => values.every((a, i) => values.every((b, j) => i === j || Math.abs(a - b) > 0.04 * Math.max(Math.abs(a), Math.abs(b))));

/** True when x has at most `places` decimals (hand-friendly numbers, Ruling 3). */
export const tidy = (x: number, places = 2) => Math.abs(x * 10 ** places - Math.round(x * 10 ** places)) < 1e-7;

/** True when x is the square of a number with at most `places` decimals (so a root works by hand). */
export const square = (x: number, places = 1) => x > 0 && tidy(Math.sqrt(x), places) && Math.abs(Number(Math.sqrt(x).toFixed(places)) ** 2 - x) < 1e-7;

/**
 * A numeric question to 3 significant figures (unless `sig` says otherwise). Rejects the seed (null) when the exact
 * answer sits on a rounding boundary, when `hand` (the answer worked from the printed values) rounds differently, or
 * when a named mistake lands within 1.5% of the answer (XI-3 Ruling 6). Errors repeating an earlier error are dropped.
 */
export function numeric(o: {
  prompt: string;
  conventions?: string[];
  hints: string[];
  working: NumericQuestion['working'];
  explanation: string;
  exact: number;
  hand?: number;
  sig?: number;
  unit: string;
  errors: CommonError<number>[];
  figure?: GraphFigure;
}): NumericBody | null {
  const sig = o.sig ?? 3;
  if (!Number.isFinite(o.exact) || o.exact === 0 || isRoundingBoundary(Number(o.exact.toPrecision(12)), sig)) return null;
  if (o.hand !== undefined && roundSig(o.hand, sig) !== roundSig(o.exact, sig)) return null;
  if (!farFrom(o.exact, o.errors.map((e) => e.value))) return null;
  const shown = show(o.exact, sig);
  const seen: number[] = [];
  const errors = o.errors.filter((e) => {
    if (!Number.isFinite(e.value)) return false;
    if (seen.some((v) => Math.abs(v - e.value) <= 1e-9 * Math.max(Math.abs(v), Math.abs(e.value), 1e-12))) return false;
    seen.push(e.value);
    return true;
  });
  return {
    prompt: o.prompt,
    conventions: o.conventions ?? [sig3],
    hints: o.hints,
    working: o.working,
    explanation: o.explanation,
    answer: shown.value,
    exact: o.exact,
    display: shown.display,
    unit: o.unit,
    sigFigs: sig,
    errors,
    ...(o.figure ? { figure: o.figure } : {}),
  };
}

export type McqBody = Omit<McqQuestion, StaticKeys>;

/**
 * An MCQ whose wrong options are named mistakes. Numeric options closer than 4% to the answer or to each other are
 * dropped first; with fewer than three left the seed is rejected (null).
 */
export function mcq(
  rng: Rng,
  o: { prompt: string; conventions?: string[]; hints: string[]; working: McqQuestion['working']; explanation: string; correct: string; errors: CommonError<string>[] },
  numbers?: { correct: number; of: (text: string) => number },
): McqBody | null {
  let errors = o.errors;
  if (numbers) {
    const kept: number[] = [numbers.correct];
    errors = errors.filter((e) => {
      const v = numbers.of(e.value);
      if (!Number.isFinite(v)) return true;
      if (kept.some((k) => Math.abs(v - k) <= 0.04 * Math.max(Math.abs(v), Math.abs(k)))) return false;
      kept.push(v);
      return true;
    });
  }
  if (!errors.some((e) => e.key)) return null;
  try {
    const built = mcqFromErrors(rng, o.correct, errors);
    return { prompt: o.prompt, conventions: o.conventions ?? [], hints: o.hints, working: o.working, explanation: o.explanation, ...built };
  } catch {
    return null;
  }
}

/**
 * True when a value table entry will pass `numeric`'s own rounding checks: the exact answer is not on a rounding
 * boundary, and the answer worked from the printed values rounds the same way. Used to filter tables up front.
 */
export const handOk = (exact: number, hand: number = exact, sig = 3) => !isRoundingBoundary(Number(exact.toPrecision(12)), sig) && roundSig(hand, sig) === roundSig(exact, sig);

/** The number an option such as “−14 J” or “4.9 m” starts with. */
export const lead = (text: string) => Number(text.replace('−', '-').match(/-?\d+(?:\.\d+)?/)?.[0] ?? NaN);

/** Relative closeness for verify. */
export const near = (a: number, b: number, rel = 0.011) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/** A numeric question agrees with an independent result x: exact value x (to `rel`), shown answer its rounding. */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-6) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** The text of an MCQ's chosen option. */
export const chosen = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

/** g as the question states it, read back from its conventions. */
export const gOf = (q: { conventions: string[] }) => readNumbers(q.conventions.find((c) => c.includes('g ='))!)[0]!;

/** The Earth's radius in metres as the question's conventions print it. */
export const rOf = (q: { conventions: string[] }) => readNumbers(q.conventions.find((c) => c.includes('radius of the Earth'))!)[1]!;
/** G as the question's conventions print it. */
export const bigGOf = (q: { conventions: string[] }) => readNumbers(q.conventions.find((c) => c.includes('G ='))!)[0]!;

/**
 * The work done against the pull GMm/r² from r₁ to r₂ (GM and m given), summed over steps in equal ratios of r with the
 * midpoint rule: independent of the formula GMm(1/r₁ − 1/r₂). For infinity pass r₂ = 1e7 r₁.
 */
export function workAgainst(GMm: number, r1: number, r2: number, steps = 40000): number {
  const ratio = (r2 / r1) ** (1 / steps);
  let sum = 0;
  let r = r1;
  for (let k = 0; k < steps; k++) {
    const next = r * ratio;
    const mid = (r + next) / 2;
    sum += (GMm / (mid * mid)) * (next - r);
    r = next;
  }
  return sum;
}

/**
 * The pull per unit G and unit mass of a uniform thin shell (M, R) on a particle at r from its centre. The shell is cut into
 * rings, each at one distance s from the particle: such a ring has mass M s ds/(2Rr), and only the part of its pull along
 * the line to the centre counts.
 */
export function shellPull(M: number, R: number, r: number, rings = 6000): number {
  const near = Math.abs(r - R);
  const ratio = ((r + R) / near) ** (1 / rings);
  let sum = 0;
  let s = near;
  for (let k = 0; k < rings; k++) {
    const next = s * ratio;
    const mid = (s + next) / 2;
    const mass = (M * mid * (next - s)) / (2 * R * r);
    sum += (mass * (r * r + mid * mid - R * R)) / (2 * r * mid ** 3);
    s = next;
  }
  return sum;
}

/** The speed at the other end of the long axis of an ellipse: from r at v (at right angles to r) under GM/r², stepped in time. */
export function swing(GM: number, r: number, v: number, steps = 40000): number {
  const dt = (2 * Math.PI * r) / v / steps;
  let x = r;
  let y = 0;
  let vx = 0;
  let vy = v;
  for (let k = 0; k < 100 * steps; k++) {
    const h = dt / 2;
    let d3 = Math.hypot(x, y) ** 3;
    vx -= (GM * x * h) / d3;
    vy -= (GM * y * h) / d3;
    x += vx * dt;
    y += vy * dt;
    d3 = Math.hypot(x, y) ** 3;
    vx -= (GM * x * h) / d3;
    vy -= (GM * y * h) / d3;
    if (k > 10 && y <= 0) return Math.hypot(vx, vy);
  }
  return NaN;
}

/** The time a body takes to go once round at r with the given speed under GM/r², stepped through time (leapfrog). */
export function orbitPeriod(GM: number, r: number, v: number, steps = 20000): number {
  const dt = (2 * Math.PI * r) / v / steps;
  let x = r;
  let y = 0;
  let vx = 0;
  let vy = v;
  const kick = (h: number) => {
    const d3 = Math.hypot(x, y) ** 3;
    vx -= (GM * x * h) / d3;
    vy -= (GM * y * h) / d3;
  };
  for (let k = 1; k < 2 * steps; k++) {
    const before = y;
    kick(dt / 2);
    x += vx * dt;
    y += vy * dt;
    kick(dt / 2);
    if (k > 10 && before < 0 && y >= 0) return (k - 1 + before / (before - y)) * dt;
  }
  return NaN;
}

/** The speed at which the pull GM/r² bends a path into a circle of radius r, found by halving the interval. */
export function circleSpeed(GM: number, r: number): number {
  let lo = 0;
  let hi = Math.sqrt((10 * GM) / r);
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if ((mid * mid) / r < GM / (r * r)) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet', 'Anjali', 'Joseph'] as const;
