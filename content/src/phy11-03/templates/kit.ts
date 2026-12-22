import type { CommonError, Difficulty, ExamTag, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XI-3 generators, after XII-14's: number display in the house style, reading numbers back
 * from a printed prompt (so `verify` works from what the learner sees), builders that reject a seed instead of
 * shipping a doubtful question, and the sentence that states g and air resistance. There is no kinematics simulator
 * package, so `verify` re-solves each answer here a second way: vectors are summed and multiplied component by
 * component (never by the cosine rule or AB sin θ the generator used), and every projectile is flown by stepping its
 * velocity and position through time (`fly`), never by the closed formulas for T, H and R.
 */

export { readNumbers };

/** g from @centum/facts (author brief rule 3): 9.8 m/s², the reprint's value. */
export const G = fact('g').value;
/** The convention every projectile prompt states (house rules §2). */
export const G_NOTE = `Take g = ${G} m/s² and ignore air resistance.`;
export const sig3 = 'Give the answer to 3 significant figures.';

export const CHAPTER = 'phy11-03';
/** Exam tags. Class XI board items carry cbse11; entrance extras never do (content-plan §3.1 row 3). */
export const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

const STAGE: Record<Difficulty, LearningStage> = { easy: 'foundation', medium: 'practice', complex: 'board' };
/** The fixed fields of a CBSE template. */
export const meta = (name: string, conceptId: string, difficulty: Difficulty, entrance = false) => ({
  id: `${CHAPTER}.${name}`,
  chapterId: CHAPTER,
  conceptId,
  difficulty,
  learningStage: entrance ? ('entrance' as const) : STAGE[difficulty],
  exams: entrance ? ENTRANCE : CBSE,
  version: 1,
});

const SUPER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const superscript = (k: number) => String(k).split('').map((ch) => SUPER[ch] ?? ch).join('');

/** A value rounded to `sig` significant figures, as plain text (display) and as TeX. Powers of ten below 0.01 or from 10⁴. */
export function show(x: number, sig: number): { value: number; display: string; tex: string } {
  const value = roundSig(x, sig);
  if (value !== 0 && (Math.abs(value) < 0.01 || Math.abs(value) >= 1e4)) {
    const exp = Math.floor(Math.log10(Math.abs(value)));
    let mantissa = (value / 10 ** exp).toFixed(sig - 1);
    let e = exp;
    if (Math.abs(Number(mantissa)) >= 10) {
      e += 1;
      mantissa = (value / 10 ** e).toFixed(sig - 1);
    }
    return { value, display: `${mantissa} × 10${superscript(e)}`, tex: `${mantissa}\\times10^{${e}}` };
  }
  const digits = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(value) || 1)));
  const text = value.toFixed(digits);
  return { value, display: text, tex: text };
}

/** A tidy number for a prompt: up to `digits` decimals, trailing zeros dropped. */
export const n = (x: number, digits = 3) => String(Number(x.toFixed(digits)));
/** 3 significant figures, as TeX, for working lines. */
export const t3 = (x: number) => show(x, 3).tex;

export const DEG = Math.PI / 180;
export const sinD = (deg: number) => Math.sin(deg * DEG);
export const cosD = (deg: number) => Math.cos(deg * DEG);
export const tanD = (deg: number) => Math.tan(deg * DEG);
export const atanD = (x: number) => Math.atan(x) / DEG;

/**
 * CBSE items work by hand (content-plan §4, examiner Ruling 3): the trigonometric values a question needs are printed
 * in its conventions to 3 decimal places, and the generator rejects a seed whose answer from those printed values
 * rounds differently from the exact one (`hand` in `numeric`).
 */
type Trig = 'sin' | 'cos' | 'tan';
const TRIG: Record<Trig, (deg: number) => number> = { sin: sinD, cos: cosD, tan: tanD };
/** A trigonometric value as the question prints it: 3 decimal places. */
export const printed = (fn: Trig, deg: number) => Number(TRIG[fn](deg).toFixed(3));
/** The convention that prints them, such as “Take sin 40° = 0.643 and cos 40° = 0.766.” */
export function trigNote(parts: [Trig, number][]): string {
  const items = parts.map(([fn, deg]) => `${fn} ${deg}° = ${n(printed(fn, deg), 3).replace('-', '−')}`);
  const list = items.length <= 2 ? items.join(' and ') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
  return `Take ${list}.`;
}
/** The entrance note (content-plan §4): only entrance-stage items may say it. */
export const CALCULATOR_NOTE = 'A calculator may be used.';

export type NumericBody = Omit<NumericQuestion, StaticKeys>;

/** No named mistake within 1.5% of the answer (the test `numeric` applies), for filtering value tables up front. */
export const farFrom = (answer: number, mistakes: number[]) => mistakes.every((m) => !Number.isFinite(m) || Math.abs(m - answer) > 0.015 * Math.abs(answer));

/**
 * A numeric question to 3 significant figures (unless `sig` says otherwise). Rejects the seed (null) when the exact
 * answer sits on a rounding boundary, when `hand` (the answer worked from the printed values) rounds differently, or
 * when a named mistake lands within 1.5% of the answer: inside the 1% marking tolerance, once rounded, a wrong method
 * would be marked right (examiner Ruling 6). Errors within 2% of the answer, or repeating an earlier error, are dropped.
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
  unitChoices?: string[];
  errors: CommonError<number>[];
}): NumericBody | null {
  const sig = o.sig ?? 3;
  if (!Number.isFinite(o.exact) || o.exact === 0 || isRoundingBoundary(Number(o.exact.toPrecision(12)), sig)) return null;
  if (o.hand !== undefined && roundSig(o.hand, sig) !== roundSig(o.exact, sig)) return null;
  if (!farFrom(o.exact, o.errors.map((e) => e.value))) return null;
  const shown = show(o.exact, sig);
  const seen: number[] = [];
  const errors = o.errors.filter((e) => {
    if (!Number.isFinite(e.value) || Math.abs(e.value - o.exact) <= 0.02 * Math.abs(o.exact)) return false;
    if (seen.some((v) => Math.abs(v - e.value) <= 1e-9 * Math.max(Math.abs(v), Math.abs(e.value)))) return false;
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
    ...(o.unitChoices ? { unitChoices: o.unitChoices } : {}),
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

/** The number an option such as “−14 k̂” or “60°” starts with. */
export const lead = (text: string) => Number(text.replace('−', '-').match(/-?\d+(?:\.\d+)?/)?.[0] ?? NaN);

/** Relative closeness for verify. */
export const near = (a: number, b: number, rel = 0.011) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/** A numeric question agrees with an independent result x: exact value x (to `rel`), shown answer its rounding. */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-6) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** The text of an MCQ's chosen option. */
export const chosen = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

/** g as the question states it, read back from its conventions. */
export const gOf = (q: { conventions: string[] }) => readNumbers(q.conventions.find((c) => c.includes('g ='))!)[0]!;

/** A vector written in TeX, such as 3\hat{i} - 4\hat{j}, with its sign. */
export function texVector(c: { i: number; j: number; k?: number }): string {
  const parts: string[] = [];
  for (const [axis, v] of [['i', c.i], ['j', c.j], ['k', c.k ?? 0]] as const) {
    if (v === 0) continue;
    const size = `${Math.abs(v) === 1 ? '' : n(Math.abs(v))}\\hat{${axis}}`;
    parts.push(parts.length === 0 ? `${v < 0 ? '-' : ''}${size}` : `${v < 0 ? ' - ' : ' + '}${size}`);
  }
  return parts.join('');
}

/** Every vector printed in TeX in a text, in order: its î, ĵ and k̂ components (missing ones are 0). */
export function readVectors(text: string): { i: number; j: number; k: number }[] {
  const out: { i: number; j: number; k: number }[] = [];
  for (const m of text.matchAll(/=\s*((?:\s*[-+]?\s*\d*(?:\.\d+)?\\hat\{[ijk]\})+)/g)) {
    const v = { i: 0, j: 0, k: 0 };
    for (const t of m[1]!.matchAll(/([-+]?)\s*(\d*(?:\.\d+)?)\\hat\{([ijk])\}/g)) {
      const size = t[2] === '' ? 1 : Number(t[2]);
      v[t[3] as 'i' | 'j' | 'k'] = t[1] === '-' ? -size : size;
    }
    out.push(v);
  }
  return out;
}

/**
 * The independent projectile solver for `verify`: steps a body launched with velocity (vx, vy) from height h through
 * time with constant downward acceleration g (velocity-Verlet, exact for constant acceleration) until it comes back
 * down to y = 0, then refines the landing instant by bisection on the last step. Returns the landing time, the range,
 * the greatest height above the ground, and the velocity at landing. It never uses the closed formulas for T, H or R.
 */
export function fly(vx: number, vy: number, g: number, h = 0, dt = 1e-3): { t: number; x: number; top: number; vxEnd: number; vyEnd: number } {
  let t = 0;
  let y = h;
  let v = vy;
  let top = h;
  for (let step = 0; step < 1e7; step++) {
    const yNext = y + v * dt - 0.5 * g * dt * dt;
    const vNext = v - g * dt;
    top = Math.max(top, yNext);
    if (t > 0 && yNext <= 0) {
      // Bisect the last step for the instant y = 0.
      let lo = 0;
      let hi = dt;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (y + v * mid - 0.5 * g * mid * mid > 0) lo = mid;
        else hi = mid;
      }
      const tl = t + lo;
      return { t: tl, x: vx * tl, top, vxEnd: vx, vyEnd: v - g * lo };
    }
    t += dt;
    y = yNext;
    v = vNext;
  }
  return { t: NaN, x: NaN, top: NaN, vxEnd: NaN, vyEnd: NaN };
}

/** The position of a projectile at time t, by the same stepping (for heights at a distance and speeds at a time). */
export function stateAt(vx: number, vy: number, g: number, time: number, dt = 1e-3): { x: number; y: number; vx: number; vy: number } {
  let t = 0;
  let y = 0;
  let v = vy;
  while (t + dt <= time) {
    y += v * dt - 0.5 * g * dt * dt;
    v -= g * dt;
    t += dt;
  }
  const rest = time - t;
  y += v * rest - 0.5 * g * rest * rest;
  v -= g * rest;
  return { x: vx * time, y, vx, vy: v };
}

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet', 'Anjali', 'Joseph'] as const;
