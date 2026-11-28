import type { CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';

/**
 * Authoring kit for the XII-4 generators, after XII-9's (plan 2B Task 5): number display in the house style, reading
 * numbers back from a printed prompt (so `verify` works from what the learner sees), builders that reject a seed
 * instead of shipping a doubtful question, the direction words every direction question uses, and the constants,
 * read from @centum/facts. `verify` re-solves each answer with @centum/em-sim (numerical Biot–Savart, RK4 motion,
 * r × F torques, DC solves of meters), never with the formula the generator used.
 */

export const MU0 = fact('mu0').value;
export const E_CHARGE = fact('e').value;
export const M_PROTON = fact('mp').value;
export const M_ELECTRON = fact('me').value;
export const G = fact('g').value;

const SUPER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const UNSUPER: Record<string, string> = Object.fromEntries(Object.entries(SUPER).map(([k, v]) => [v, k]));
const superscript = (n: number) => String(n).split('').map((c) => SUPER[c] ?? c).join('');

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

/** A number for a prompt in powers of ten, “3.0 × 10⁵”, with the mantissa to `digits` places (trailing zeros kept only to `keep`). */
export function sci(x: number, digits = 1): string {
  const exp = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  const mantissa = Number((x / 10 ** exp).toFixed(digits));
  return `${mantissa.toFixed(digits)} × 10${superscript(exp)}`;
}

/** The same, as TeX for working: `3.0\times10^{5}`. */
export function sciTex(x: number, digits = 1): string {
  const exp = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  const mantissa = Number((x / 10 ** exp).toFixed(digits));
  return `${mantissa.toFixed(digits)}\\times10^{${exp}}`;
}

/**
 * Every number in printed text, in order: plain, decimal, negative (− or -), “a × 10ⁿ” with superscripts, and TeX
 * `a\times10^{b}`. TeX subscripts and powers, and unicode superscripts left over (cm², m²), are skipped.
 */
export function readNumbers(text: string): number[] {
  const marked = text
    .replace(/(\d+(?:\.\d+)?)\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_m, a: string, b: string) => ` ${Number(a) * 10 ** Number([...b].map((c) => UNSUPER[c] ?? c).join(''))} `)
    .replace(/(\d+(?:\.\d+)?)\s*\\times\s*10\^\{(-?\d+)\}/g, (_m, a: string, b: string) => ` ${Number(a) * 10 ** Number(b)} `)
    .replace(/_\{[^}]*\}|_\w/g, ' ')
    .replace(/\^\{[^}]*\}|\^\w/g, ' ')
    .replace(/−/g, '-');
  return [...marked.matchAll(/(?<![\w.])-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/g)].map((m) => Number(m[0]));
}

export type NumericBody = Omit<NumericQuestion, StaticKeys>;

/**
 * A numeric question. Rejects the seed (null) when the exact answer sits on a rounding boundary. Errors are matched
 * against what a student types, so any error within 2% of the answer is dropped (it could not be told apart).
 */
export function numeric(o: {
  prompt: string;
  conventions: string[];
  hints: string[];
  working: NumericQuestion['working'];
  explanation: string;
  exact: number;
  sig: number;
  unit: string;
  errors: CommonError<number>[];
  figure?: NumericQuestion['figure'];
}): NumericBody | null {
  if (!Number.isFinite(o.exact) || o.exact <= 0 || isRoundingBoundary(Number(o.exact.toPrecision(12)), o.sig)) return null;
  const shown = show(o.exact, o.sig);
  const seen: number[] = [];
  const errors = o.errors.filter((e) => {
    if (!Number.isFinite(e.value) || Math.abs(e.value - o.exact) <= 0.02 * Math.abs(o.exact)) return false;
    // Relative, not absolute: forces and fields here are as small as 10⁻¹⁴, so an absolute 10⁻⁹ would merge them all.
    if (seen.some((v) => Math.abs(v - e.value) <= 1e-9 * Math.max(Math.abs(v), Math.abs(e.value)))) return false;
    seen.push(e.value);
    return true;
  });
  return {
    prompt: o.prompt,
    ...(o.figure ? { figure: o.figure } : {}),
    conventions: o.conventions,
    hints: o.hints,
    working: o.working,
    explanation: o.explanation,
    answer: shown.value,
    exact: o.exact,
    display: shown.display,
    unit: o.unit,
    sigFigs: o.sig,
    errors,
  };
}

export type McqBody = Omit<McqQuestion, StaticKeys>;

/** An MCQ whose wrong options are named mistakes; null (a rejected seed) when three distinct wrong options cannot be made. */
export function mcq(
  rng: Rng,
  o: { prompt: string; conventions: string[]; hints: string[]; working: McqQuestion['working']; explanation: string; correct: string; errors: CommonError<string>[] },
): McqBody | null {
  if (!o.errors.some((e) => e.key)) return null;
  try {
    const built = mcqFromErrors(rng, o.correct, o.errors);
    return { prompt: o.prompt, conventions: o.conventions, hints: o.hints, working: o.working, explanation: o.explanation, ...built };
  } catch {
    return null;
  }
}

/** Relative closeness. */
export const near = (a: number, b: number, rel: number) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/**
 * A numeric question agrees with an independent em-sim result x: its exact value is x to `rel` (1e-5 by default;
 * the quadrature and RK4 solvers are good to about 1e-6), and its shown answer is its exact value rounded.
 */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-5) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** Exam tags. CBSE-stage templates carry cbse12; entrance extras never do (content-plan §3.3). */
export const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

export const CHAPTER = 'phy12-04';

/** The convention every direction item states (em-authoring: x to the right, y up the page, ⊙ out of it). */
export const AXES = 'The page is the x–y plane, with x to the right and y up the page; ⊙ means out of the page and ⊗ into it. Current is conventional current.';

export const sig3 = (unit: string) => [`Give the answer in ${unit}, to 3 significant figures.`];

/** The six fixed direction answers, and their unit vectors on the page axes (z out of the page). */
export const DIRECTIONS = {
  right: { text: 'To the right (+x)', v: [1, 0, 0] },
  left: { text: 'To the left (−x)', v: [-1, 0, 0] },
  up: { text: 'Up the page (+y)', v: [0, 1, 0] },
  down: { text: 'Down the page (−y)', v: [0, -1, 0] },
  out: { text: 'Out of the page (⊙, +z)', v: [0, 0, 1] },
  into: { text: 'Into the page (⊗, −z)', v: [0, 0, -1] },
} as const;
export type Direction = keyof typeof DIRECTIONS;
export const IN_PLANE: Direction[] = ['right', 'left', 'up', 'down'];
export const PLAIN: Record<Direction, string> = { right: 'to the right', left: 'to the left', up: 'up the page', down: 'down the page', out: 'out of the page (⊙)', into: 'into the page (⊗)' };

/** The direction word of a vector that lies along one axis (largest component), or null for a zero vector. */
export function directionOf(v: readonly number[]): Direction | null {
  const size = Math.hypot(v[0]!, v[1]!, v[2]!);
  if (!(size > 0)) return null;
  for (const [name, d] of Object.entries(DIRECTIONS) as [Direction, (typeof DIRECTIONS)[Direction]][]) {
    if (d.v[0] * v[0]! + d.v[1] * v[1]! + d.v[2] * v[2]! > 0.999 * size) return name;
  }
  return null;
}

export const OPPOSITE: Record<Direction, Direction> = { right: 'left', left: 'right', up: 'down', down: 'up', out: 'into', into: 'out' };

/** The cross product a × b of two axis directions (the generator's own route; verify uses em-sim). */
export function crossDir(a: Direction, b: Direction): Direction | null {
  const [x, y] = [DIRECTIONS[a].v, DIRECTIONS[b].v];
  return directionOf([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]);
}

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;
