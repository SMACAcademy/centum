import type { CommonError, Difficulty, ExamTag, GraphFigure, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XI-2 generators, copied from XI-3's (examiner Rulings 3 and 6 built in): number display in the
 * house style, reading numbers back from a printed prompt (so `verify` works from what the learner sees), builders
 * that reject a seed instead of shipping a doubtful question, and the sentence that states g and air resistance.
 * `verify` re-solves every answer a second way: the motion is stepped through time from the printed velocity and
 * acceleration (`march`), or a printed x(t) is differentiated numerically, never by the closed formula the generator
 * used.
 */

export { readNumbers };

/** g from @centum/facts (author brief rule 3): 9.8 m/s², the reprint's value. */
export const G = fact('g').value;
/** The convention every free-fall prompt states (house rules §2). */
export const G_NOTE = `Take g = ${G} m/s² and ignore air resistance.`;
export const sig3 = 'Give the answer to 3 significant figures.';
/** Every motion prompt fixes its frame (CBSE "frame of reference"). */
export const LINE_NOTE = 'The motion is along a straight line; positions and velocities are measured along it.';

export const CHAPTER = 'phy11-02';
/** Exam tags. Class XI board items carry cbse11; entrance extras never do (content-plan §3.1 row 2). */
export const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

const STAGE: Record<Difficulty, LearningStage> = { easy: 'foundation', medium: 'practice', complex: 'board' };
/** The fixed fields of a template. */
export const meta = (name: string, conceptId: string, difficulty: Difficulty, entrance = false) => ({
  id: `${CHAPTER}.${name}`,
  chapterId: CHAPTER,
  conceptId,
  difficulty,
  learningStage: entrance ? ('entrance' as const) : STAGE[difficulty],
  exams: entrance ? ENTRANCE : CBSE,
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

/** The entrance note (content-plan §4): only entrance-stage items may say it. */
export const CALCULATOR_NOTE = 'A calculator may be used.';

export type NumericBody = Omit<NumericQuestion, StaticKeys>;

/** No named mistake within 1.5% of the answer (the test `numeric` applies), for filtering value tables up front. */
export const farFrom = (answer: number, mistakes: number[]) => mistakes.every((m) => !Number.isFinite(m) || Math.abs(m - answer) > 0.015 * Math.abs(answer));

/** True when x has at most `places` decimals (hand-friendly numbers, Ruling 3). */
export const tidy = (x: number, places = 2) => Math.abs(x * 10 ** places - Math.round(x * 10 ** places)) < 1e-7;

/**
 * A numeric question to 3 significant figures (unless `sig` says otherwise). Rejects the seed (null) when the exact
 * answer sits on a rounding boundary or when a named mistake lands within 1.5% of the answer (XI-3 Ruling 6). Errors
 * repeating an earlier error are dropped.
 */
export function numeric(o: {
  prompt: string;
  conventions?: string[];
  hints: string[];
  working: NumericQuestion['working'];
  explanation: string;
  exact: number;
  sig?: number;
  unit: string;
  errors: CommonError<number>[];
  figure?: GraphFigure;
}): NumericBody | null {
  const sig = o.sig ?? 3;
  if (!Number.isFinite(o.exact) || o.exact === 0 || isRoundingBoundary(Number(o.exact.toPrecision(12)), sig)) return null;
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
  o: { prompt: string; conventions?: string[]; hints: string[]; working: McqQuestion['working']; explanation: string; correct: string; errors: CommonError<string>[]; figure?: GraphFigure },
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
    return { prompt: o.prompt, conventions: o.conventions ?? [], hints: o.hints, working: o.working, explanation: o.explanation, ...built, ...(o.figure ? { figure: o.figure } : {}) };
  } catch {
    return null;
  }
}

/** The number an option such as “−14 m” or “4.9 m” starts with. */
export const lead = (text: string) => Number(text.replace('−', '-').match(/-?\d+(?:\.\d+)?/)?.[0] ?? NaN);

/** Relative closeness for verify. */
export const near = (a: number, b: number, rel = 0.011) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/** A numeric question agrees with an independent result x: exact value x (to `rel`), shown answer its rounding. */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-6) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** The text of an MCQ's chosen option. */
export const chosen = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

/** g as the question states it, read back from its conventions. */
export const gOf = (q: { conventions: string[] }) => readNumbers(q.conventions.find((c) => c.includes('g ='))!)[0]!;

/** Speeds in km/h that are whole multiples of 18 become whole multiples of 5 m/s (× 5/18). */
export const kmh = (x: number) => (x * 5) / 18;

/**
 * The independent solver for `verify`: steps a body along a line from position x0 with velocity v0 under an
 * acceleration a(t), by the trapezium rule on small steps (exact for constant and linear a), until time T. Returns the
 * final position, velocity and path length. It never uses the closed constant-acceleration equations.
 */
export function march(v0: number, a: (t: number) => number, T: number, x0 = 0, steps = 20000): { x: number; v: number; path: number } {
  const dt = T / steps;
  let x = x0;
  let v = v0;
  let path = 0;
  for (let k = 0; k < steps; k++) {
    const t = k * dt;
    const a0 = a(t);
    const a1 = a(t + dt);
    const vNext = v + ((a0 + a1) / 2) * dt;
    // Position by Simpson's rule on the velocity, which is quadratic over a step when a is linear.
    const vMid = v + ((3 * a0 + a1) / 8) * dt;
    const dx = ((v + 4 * vMid + vNext) / 6) * dt;
    x += dx;
    path += Math.abs(dx);
    v = vNext;
  }
  return { x, v, path };
}

/** The first time a marched body reaches position `target` (bisection on one step), or NaN within `limit` s. */
export function timeToReach(v0: number, a: number, target: number, x0 = 0, limit = 100, dt = 1e-3): number {
  let t = 0;
  let x = x0;
  let v = v0;
  const side = Math.sign(x0 - target) || 1;
  while (t < limit) {
    const xNext = x + v * dt + 0.5 * a * dt * dt;
    if (Math.sign(xNext - target) !== side && t > 0) {
      let lo = 0;
      let hi = dt;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (Math.sign(x + v * mid + 0.5 * a * mid * mid - target) === side) lo = mid;
        else hi = mid;
      }
      return t + lo;
    }
    x = xNext;
    v += a * dt;
    t += dt;
  }
  return NaN;
}

/**
 * How far a body goes before it stops, starting at speed u (> 0) against a steady deceleration d: steps the motion
 * until the velocity reaches zero, then bisects the last step. Used for greatest heights and braking distances, never
 * u²/(2d).
 */
export function untilStop(u: number, d: number, dt = 1e-3): { x: number; t: number } {
  let t = 0;
  let x = 0;
  let v = u;
  while (v - d * dt > 0) {
    x += v * dt - 0.5 * d * dt * dt;
    v -= d * dt;
    t += dt;
  }
  const rest = v / d;
  return { x: x + v * rest - 0.5 * d * rest * rest, t: t + rest };
}

/** An ordinal such as 1st, 2nd, 3rd, 7th. */
export const ord = (k: number) => `${k}${k % 100 >= 11 && k % 100 <= 13 ? 'th' : k % 10 === 1 ? 'st' : k % 10 === 2 ? 'nd' : k % 10 === 3 ? 'rd' : 'th'}`;

/** A polynomial in t as coefficients by power, written in TeX such as 6 + 4t - 2t^{2}. */
export type Poly = Record<number, number>;
export function texPoly(p: Poly): string {
  const parts: string[] = [];
  for (const power of Object.keys(p).map(Number).sort((a, b) => a - b)) {
    const c = p[power]!;
    if (c === 0) continue;
    const size = Math.abs(c);
    const body = power === 0 ? nt(size) : `${size === 1 ? '' : nt(size)}t${power === 1 ? '' : `^{${power}}`}`;
    parts.push(parts.length === 0 ? `${c < 0 ? '-' : ''}${body}` : `${c < 0 ? ' - ' : ' + '}${body}`);
  }
  return parts.join('');
}
/** The polynomial printed after `name =` inside $…$ in a prompt, read back term by term. */
export function readPoly(text: string, name: string): Poly {
  const m = text.match(new RegExp(`\\$${name} = ([^$]+)\\$`));
  const out: Poly = {};
  if (!m) return out;
  for (const t of m[1]!.replace(/\s+/g, '').matchAll(/([+-]?)(\d*(?:\.\d+)?)(t(?:\^\{(\d+)\})?)?/g)) {
    if (t[0] === '' || t[0] === '+' || t[0] === '-') continue;
    const power = t[3] ? (t[4] ? Number(t[4]) : 1) : 0;
    const size = t[2] === '' ? 1 : Number(t[2]);
    out[power] = (out[power] ?? 0) + (t[1] === '-' ? -size : size);
  }
  return out;
}
export const evalPoly = (p: Poly, t: number) => Object.entries(p).reduce((s, [k, c]) => s + c * t ** Number(k), 0);

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet', 'Anjali', 'Joseph'] as const;
