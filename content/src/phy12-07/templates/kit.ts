import type { CircuitFigure, CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { sameValue } from '../../kit/repeats';

/**
 * Authoring kit for the XII-7 generators, copied from XII-9's (plan 2B Task 5) and kept to what AC needs: number
 * display in the house style, reading numbers back from a printed prompt (so `verify` works from what the learner
 * sees), builders that reject a seed instead of shipping a doubtful question, and the AC wording every question
 * shares. `verify` re-solves through @centum/em-sim (complex impedance with sampled rms values, resonance by
 * bisection, the transformer from its core flux, the generator's emf as a numerical derivative of its flux).
 */

const SUPER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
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
export const n = (x: number, digits = 2) => String(Number(x.toFixed(digits)));

/** The article for a number read aloud: “an 8 Ω”, “an 11 V”, “an 18 Ω”, otherwise “a”. */
export const an = (x: number) => (/^(8|1[18](\.\d+)?$)/.test(n(x)) ? 'an' : 'a');

/** Every number in printed text, in order: plain, decimal, negative (− or -), and TeX `a\times10^{b}`. Subscripts and powers are skipped. */
export function readNumbers(text: string): number[] {
  const marked = text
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
  conventions?: string[];
  hints: string[];
  working: NumericQuestion['working'];
  explanation: string;
  exact: number;
  sig: number;
  unit: string;
  unitChoices?: string[];
  errors: CommonError<number>[];
  figure?: NumericQuestion['figure'];
}): NumericBody | null {
  // Test the boundary on the value cleared of float noise (house rules §4; rulings-1 R1-09).
  if (!Number.isFinite(o.exact) || isRoundingBoundary(Number(o.exact.toPrecision(12)), o.sig)) return null;
  const shown = show(o.exact, o.sig);
  const seen: number[] = [];
  const errors = o.errors.filter((e) => {
    if (!Number.isFinite(e.value) || Math.abs(e.value - o.exact) <= 0.02 * Math.abs(o.exact)) return false;
    if (seen.some((v) => sameValue(v, e.value))) return false;
    seen.push(e.value);
    return true;
  });
  return {
    prompt: o.prompt,
    ...(o.figure ? { figure: o.figure } : {}),
    conventions: o.conventions ?? [`Give the answer to ${o.sig} significant figures.`],
    hints: o.hints,
    working: o.working,
    explanation: o.explanation,
    answer: shown.value,
    exact: o.exact,
    display: shown.display,
    unit: o.unit,
    ...(o.unitChoices ? { unitChoices: o.unitChoices } : {}),
    sigFigs: o.sig,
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
  o: { prompt: string; conventions?: string[]; hints: string[]; working: McqQuestion['working']; explanation: string; correct: string; errors: CommonError<string>[]; figure?: McqQuestion['figure'] },
  numbers?: { correct: number; of: (text: string) => number },
): McqBody | null {
  let errors = o.errors;
  if (numbers) {
    const kept: number[] = [numbers.correct];
    errors = errors.filter((e) => {
      const v = numbers.of(e.value);
      if (!Number.isFinite(v) || kept.some((k) => Math.abs(v - k) <= 0.04 * Math.max(Math.abs(v), Math.abs(k)))) return false;
      kept.push(v);
      return true;
    });
  }
  if (!errors.some((e) => e.key)) return null;
  try {
    const built = mcqFromErrors(rng, o.correct, errors);
    return { prompt: o.prompt, ...(o.figure ? { figure: o.figure } : {}), conventions: o.conventions ?? [], hints: o.hints, working: o.working, explanation: o.explanation, ...built };
  } catch {
    return null;
  }
}

/** Relative closeness for verify: the shown answer against an independent computation. */
export const near = (a: number, b: number, rel = 0.011) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/**
 * A numeric question agrees with an independent result x: its exact value is x (to 1e-6, which absorbs the sampled
 * rms values and numerical derivatives of em-sim), and its shown answer is its exact value rounded to its figures.
 */
export const agrees = (q: NumericQuestion, x: number) => q.exact !== undefined && near(q.exact, x, 1e-6) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** Exam tags. CBSE-stage templates carry cbse12; entrance extras never do (content-plan §3.3). */
export const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
/** LC oscillations are a JEE Advanced extra (content-plan §3.2 row 7). */
export const JEE_ADV: ExamTag[] = ['jee-adv'];

export const CHAPTER = 'phy12-07';

/** The precision line of a numeric answer. */
export const precision = (sig: number) => `Give the answer to ${sig} significant figures.`;

/** What every AC value in a prompt means unless it says peak (house rules §5; plan 2B Review Focus 3). */
export const RMS_NOTE = 'Voltages and currents are rms values unless they are called peak values.';

/** The phase convention, stated whenever a question depends on it. */
export const PHASE_NOTE = 'φ is the angle by which the source voltage leads the current: positive when the current lags.';

/** The working value of √2 for CBSE arithmetic by hand. */
export const ROOT2_NOTE = 'Take √2 = 1.414.';

/** The working value of π, where an answer needs it. */
export const PI_NOTE = 'Take π = 3.14.';

/** The note that an entrance item may need a calculator (content-plan §4). */
export const CALCULATOR_NOTE = 'A calculator may be used.';

/** A circuit figure from one of the AC scenes, which prints only the labels given (never the asked quantity). */
export const circuit = (scene: 'ac-r' | 'ac-l' | 'ac-c' | 'lcr-series' | 'transformer', labels: Record<string, string>, ariaSummary: string): CircuitFigure => ({
  type: 'circuit',
  scene,
  params: {},
  labels,
  ariaSummary,
});

/** True when a number printed in the figure's labels or summary is within 1% of the answer (it would give it away). */
export const figureClashes = (figure: CircuitFigure, answer: number) =>
  readNumbers([...Object.values(figure.labels), figure.ariaSummary].join(' ')).some((x) => Math.abs(Math.abs(x) - Math.abs(answer)) <= 0.01 * Math.abs(answer));

/** A whole-number Pythagorean pair (a, b) with its hypotenuse c, for impedances that work out by hand. */
export const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [8, 15, 17],
  [15, 8, 17],
  [20, 21, 29],
  [21, 20, 29],
  [7, 24, 25],
  [24, 7, 25],
];

/** An inductance written as a multiple of 1/π henry, so that at 50 Hz X_L = 100 × that multiple, in ohms. */
export const henryOverPi = (k: number) => `\\dfrac{${n(k)}}{\\pi}\\,\\text{H}`;

/** A capacitance written as a multiple of 1/π microfarad, so that at 50 Hz X_C = 10⁴ ÷ that multiple, in ohms. */
export const microOverPi = (k: number) => `\\dfrac{${n(k)}}{\\pi}\\,\\mu\\text{F}`;

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;
