import type { ChargeFigure, CircuitFigure, CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';

/**
 * Authoring kit for the XII-2 generators, after XII-4's and XII-7's (plan 2C Task 4): number display in the house
 * style, reading numbers back from a printed prompt (so `verify` works from what the learner sees), builders that
 * reject a seed instead of shipping a doubtful question, the constants read from @centum/facts and the lines that
 * state them, and the figure helpers. `verify` re-solves each answer with @centum/em-sim (superposition of point
 * charges, the dipole from its two charges, nodal solves of capacitor networks, the parallel-plate capacitor from
 * its field region by region), never with the formula the generator used, and passes the `constant` the prompt
 * states ('k' for 9 × 10⁹, 'eps0' for 8.854 × 10⁻¹²).
 */

export const K = fact('k').value;
export const EPS0 = fact('eps0').value;
export const E_CHARGE = fact('e').value;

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

/** The article for a number read aloud: “an 8 µF”, “an 11 V”, “an 18 V”, otherwise “a”. */
export const an = (x: number) => (/^(8|1[18])(\.\d+)?$/.test(n(x)) ? 'an' : 'a');

/** A number in powers of ten for a prompt, “3.0 × 10⁵”, with the mantissa to `digits` places. */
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

/** A signed charge for a prompt: “+4 nC”, “−3 µC”. */
export const signed = (q: number, unit: string) => `${q < 0 ? '−' : '+'}${n(Math.abs(q))} ${unit}`;
/** The same in TeX working: `(+4\times10^{-9})`. */
export const qTex = (q: number, power: number) => `(${q < 0 ? '-' : '+'}${n(Math.abs(q))}\\times10^{${power}})`;

/**
 * Every number in printed text, in order: plain, decimal, signed (+, − or -), “a × 10ⁿ” with superscripts, and TeX
 * `a\times10^{b}`. TeX subscripts and powers, and unicode superscripts left over (cm², m²), are skipped.
 */
export function readNumbers(text: string): number[] {
  const marked = text
    .replace(/(\d+(?:\.\d+)?)\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_m, a: string, b: string) => ` ${Number(a) * 10 ** Number([...b].map((c) => UNSUPER[c] ?? c).join(''))} `)
    .replace(/(\d+(?:\.\d+)?)\s*\\times\s*10\^\{(-?\d+)\}/g, (_m, a: string, b: string) => ` ${Number(a) * 10 ** Number(b)} `)
    .replace(/_\{[^}]*\}|_\w/g, ' ')
    .replace(/\^\{[^}]*\}|\^\w/g, ' ')
    .replace(/−/g, '-')
    .replace(/\+(?=\d)/g, '');
  return [...marked.matchAll(/(?<![\w.])-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/g)].map((m) => Number(m[0]));
}

export type NumericBody = Omit<NumericQuestion, StaticKeys>;

/**
 * A numeric question (signed answers allowed: work and potential energy can be negative). Rejects the seed (null)
 * when the exact answer is zero or sits on a rounding boundary. Errors are matched against what a student types,
 * so any error within 2% of the answer, or of another error, is dropped (it could not be told apart).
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
  unitChoices?: string[];
  errors: CommonError<number>[];
  figure?: NumericQuestion['figure'];
}): NumericBody | null {
  if (!Number.isFinite(o.exact) || o.exact === 0 || isRoundingBoundary(Number(o.exact.toPrecision(12)), o.sig)) return null;
  const shown = show(o.exact, o.sig);
  const seen: number[] = [];
  const errors = o.errors.filter((e) => {
    if (!Number.isFinite(e.value) || Math.abs(e.value - o.exact) <= 0.02 * Math.abs(o.exact)) return false;
    if (seen.some((v) => Math.abs(v - e.value) <= 0.02 * Math.max(Math.abs(v), Math.abs(e.value)))) return false;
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
    ...(o.unitChoices ? { unitChoices: o.unitChoices } : {}),
    sigFigs: o.sig,
    errors,
  };
}

export type McqBody = Omit<McqQuestion, StaticKeys>;

/**
 * An MCQ whose wrong options are named mistakes. With `numbers`, options closer than 4% to the answer or to each
 * other are dropped first; with fewer than three wrong options left the seed is rejected (null).
 */
export function mcq(
  rng: Rng,
  o: { prompt: string; conventions: string[]; hints: string[]; working: McqQuestion['working']; explanation: string; correct: string; errors: CommonError<string>[]; figure?: McqQuestion['figure'] },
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
    return { prompt: o.prompt, ...(o.figure ? { figure: o.figure } : {}), conventions: o.conventions, hints: o.hints, working: o.working, explanation: o.explanation, ...built };
  } catch {
    return null;
  }
}

/** Relative closeness. */
export const near = (a: number, b: number, rel: number) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/**
 * A numeric question agrees with an independent em-sim result x: its exact value is x to `rel` (1e-6 by default;
 * the nodal solves and sums are good to about 1e-12), and its shown answer is its exact value rounded.
 */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-6) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** The text of the option the question marks right. */
export const chosen = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)!.text;

/** Exam tags. CBSE-stage templates carry cbse12; entrance extras never do (content-plan §3.3). */
export const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

export const CHAPTER = 'phy12-02';

/** The constants, stated as every question that uses one prints them (es-authoring: k against ε₀). */
export const K_NOTE = `Take 1/(4πε₀) = ${sci(K, 0)} N m² C⁻².`;
export const EPS0_NOTE = `Take ε₀ = ${sci(EPS0, 3)} C² N⁻¹ m⁻².`;
export const E_NOTE = `Take e = ${sci(E_CHARGE, 1)} C.`;
/** The same values for working, in TeX. */
export const K_TEX = sciTex(K, 0);
export const EPS0_TEX = sciTex(EPS0, 3);
export const E_TEX = sciTex(E_CHARGE, 1);

/** The precision line of a numeric answer. */
export const precision = (sig: number, unit?: string) => (unit ? `Give the answer in ${unit}, to ${sig} significant figures.` : `Give the answer to ${sig} significant figures.`);
/** A signed answer: say that the sign is part of it. */
export const SIGN_NOTE = 'Give the sign with the answer.';
/** The note that an entrance item may need a calculator (content-plan §4). */
export const CALCULATOR_NOTE = 'A calculator may be used.';
/** The medium, where it matters. */
export const VACUUM = 'The charges are in vacuum (or air).';

/** An energy in J from 1 J up, in mJ from 0.1 mJ, otherwise in µJ (so a CBSE answer reads as a plain number). */
export const energyUnit = (U: number): { unit: 'J' | 'mJ' | 'µJ'; scale: number } => (Math.abs(U) >= 1 ? { unit: 'J', scale: 1 } : Math.abs(U) >= 1e-4 ? { unit: 'mJ', scale: 1e3 } : { unit: 'µJ', scale: 1e6 });
export const UNIT_SCALE: Record<string, number> = { J: 1, mJ: 1e3, 'µJ': 1e6, V: 1, kV: 1e-3, pF: 1e12, nF: 1e9, 'µF': 1e6, 'µC': 1e6, nC: 1e9, pC: 1e12, 'V/m': 1, 'kV/m': 1e-3, 'N/C': 1, eV: 1 / E_CHARGE };
export const unitTex = (unit: string) => (unit.startsWith('µ') ? `\\mu\\text{${unit.slice(1)}}` : `\\text{${unit}}`);

/** A capacitor network figure from one of the capacitor scenes, printing only the labels given (never the asked quantity). */
export const circuit = (scene: 'cap-series' | 'cap-parallel' | 'cap-mixed' | 'cap-battery', labels: Record<string, string>, ariaSummary: string, params: Record<string, number> = {}): CircuitFigure => ({
  type: 'circuit',
  scene,
  params,
  labels,
  ariaSummary,
});

/** A point-charge figure; signs come from params s1…s4 (1 for +, −1 for −), never from the label text. */
export const charges = (scene: 'line' | 'triangle' | 'square' | 'dipole', labels: Record<string, string>, ariaSummary: string, params: Record<string, number> = {}): ChargeFigure => ({
  type: 'charges',
  scene,
  params,
  labels,
  ariaSummary,
});

/** The sign param of a charge figure. */
export const sign = (q: number) => (q > 0 ? 1 : q < 0 ? -1 : 0);

/** True when a number printed in the figure's labels or summary is within 1% of the answer's size (it would give it away). */
export const figureClashes = (figure: CircuitFigure | ChargeFigure, answer: number) =>
  readNumbers([...Object.values(figure.labels), figure.ariaSummary].join(' ')).some((x) => Math.abs(Math.abs(x) - Math.abs(answer)) <= 0.01 * Math.abs(answer));

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;
