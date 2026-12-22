import type { CommonError, Difficulty, ExamTag, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XI-4 generators, copied from XI-2's and XI-3's (examiner Rulings 3 and 6 of XI-3 built in):
 * number display in the house style, reading numbers back from a printed prompt (so `verify` works from what the
 * learner sees), builders that reject a seed instead of shipping a doubtful question, the printed trigonometric values
 * with the `hand` check, and the sentence that states g. `verify` re-solves every answer a second way: forces are
 * added as vectors and projected (never by the component formula the generator used), simultaneous equations for
 * connected bodies and banked roads are solved by Cramer's rule, and motions are stepped through time (`march`,
 * `untilStop`).
 */

export { readNumbers };

/** g from @centum/facts (author brief rule 3): 9.8 m/s², the reprint's value. */
export const G = fact('g').value;
/** The convention every prompt with a weight in it states (house rules §2). */
export const G_NOTE = `Take g = ${G} m/s².`;
export const sig3 = 'Give the answer to 3 significant figures.';

export const CHAPTER = 'phy11-04';
/** Exam tags. Class XI board items carry cbse11; the pseudo-force extra is JEE Advanced only (content-plan §3.1 row 4). */
export const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-adv'];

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

export const DEG = Math.PI / 180;
export const sinD = (deg: number) => Math.sin(deg * DEG);
export const cosD = (deg: number) => Math.cos(deg * DEG);
export const tanD = (deg: number) => Math.tan(deg * DEG);

/**
 * CBSE items work by hand (content-plan §4, XI-3 Ruling 3): the trigonometric values a question needs are printed in
 * its conventions to 3 decimal places, and the generator rejects a seed whose answer from those printed values rounds
 * differently from the exact one (`hand` in `numeric`).
 */
type Trig = 'sin' | 'cos' | 'tan';
const TRIG: Record<Trig, (deg: number) => number> = { sin: sinD, cos: cosD, tan: tanD };
/** A trigonometric value as the question prints it: 3 decimal places. */
export const printed = (fn: Trig, deg: number) => Number(TRIG[fn](deg).toFixed(3));
/** The convention that prints them, such as “Take sin 40° = 0.643 and cos 40° = 0.766.” */
export function trigNote(parts: [Trig, number][]): string {
  const items = parts.map(([fn, deg]) => `${fn} ${deg}° = ${n(printed(fn, deg), 3)}`);
  const list = items.length <= 2 ? items.join(' and ') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
  return `Take ${list}.`;
}

/** The entrance note (content-plan §4): only entrance-stage items may say it. */
/** "an" before a number said with a vowel sound (8, 11, 18, 80, 800, 11 000 …), else "a". */
export const art = (x: number) => {
  const whole = String(Math.trunc(Math.abs(x)));
  const lead = whole.slice(0, ((whole.length - 1) % 3) + 1);
  return x >= 1 && (lead.startsWith('8') || lead === '11' || lead === '18') ? 'an' : 'a';
};
export const Art = (x: number) => (art(x) === 'an' ? 'An' : 'A');

export const CALCULATOR_NOTE = 'A calculator may be used.';

export type NumericBody = Omit<NumericQuestion, StaticKeys>;

/** No named mistake within 1.5% of the answer (the test `numeric` applies), for filtering value tables up front. */
export const farFrom = (answer: number, mistakes: number[]) => mistakes.every((m) => !Number.isFinite(m) || Math.abs(m - answer) > 0.015 * Math.abs(answer));

/** True when x has at most `places` decimals (hand-friendly numbers, Ruling 3). */
export const tidy = (x: number, places = 2) => Math.abs(x * 10 ** places - Math.round(x * 10 ** places)) < 1e-7;

/** True when x is the square of a whole number (so a root works by hand). */
export const square = (x: number) => Math.abs(Math.sqrt(x) - Math.round(Math.sqrt(x))) < 1e-9;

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

/** A printed trigonometric value read back from the conventions, such as the 0.866 of “cos 30° = 0.866”. */
export const trigOf = (q: { conventions: string[] }, fn: Trig, deg: number) => {
  const note = q.conventions.find((c) => c.includes(`${fn} ${deg}°`));
  const m = note?.match(new RegExp(`${fn} ${deg}° = (−?\\d+(?:\\.\\d+)?)`));
  return m ? Number(m[1]!.replace('−', '-')) : NaN;
};

/** A plane vector. */
export type Vec = { x: number; y: number };
export const vec = (x: number, y: number): Vec => ({ x, y });
export const add = (...vs: Vec[]): Vec => vs.reduce((s, v) => ({ x: s.x + v.x, y: s.y + v.y }), { x: 0, y: 0 });
export const scale = (k: number, v: Vec): Vec => ({ x: k * v.x, y: k * v.y });
export const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
/** The unit vector at `deg` degrees from +x, anticlockwise. */
export const unit = (deg: number): Vec => ({ x: Math.cos(deg * DEG), y: Math.sin(deg * DEG) });

/**
 * Two linear equations a₁x + b₁y = c₁ and a₂x + b₂y = c₂, solved by Cramer's rule: the independent solver `verify`
 * uses for tensions, accelerations and the forces on a banked road.
 */
export function solve2(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): { x: number; y: number } {
  const det = a1 * b2 - a2 * b1;
  return { x: (c1 * b2 - c2 * b1) / det, y: (a1 * c2 - a2 * c1) / det };
}

/**
 * Steps a body along a line from velocity v0 under a constant acceleration a for time T (trapezium rule): the
 * independent solver `verify` uses to check that a force gives the printed change of speed.
 */
export function march(v0: number, a: number, T: number, steps = 20000): { x: number; v: number } {
  const dt = T / steps;
  let x = 0;
  let v = v0;
  for (let k = 0; k < steps; k++) {
    const vNext = v + a * dt;
    x += ((v + vNext) / 2) * dt;
    v = vNext;
  }
  return { x, v };
}

/**
 * How far a body goes before it stops, starting at speed u (> 0) against a steady deceleration d: steps the motion
 * until the velocity reaches zero, then finishes the last part step exactly. Used for sliding distances, never
 * u²/(2d).
 */
export function untilStop(u: number, d: number, dt = 1e-4): { x: number; t: number } {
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

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet', 'Anjali', 'Joseph'] as const;
