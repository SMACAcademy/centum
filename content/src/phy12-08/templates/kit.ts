import type { CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { sameValue } from '../../kit/repeats';

/**
 * Authoring kit for the XII-8 generators, adapted from XII-3's (plan 2A Task 4): number display in the house style,
 * reading numbers back from a printed prompt (so `verify` works from what the learner sees), builders that reject a
 * seed instead of shipping a doubtful question, the printed constants, and the spectrum bands.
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

/**
 * A given value in TeX, exactly as printed: plain when 0.01 ≤ |x| < 10⁴, otherwise `a\times10^{b}` with the fewest
 * mantissa digits that keep it exact (readNumbers reads it back to the same number).
 */
export function tex(x: number): string {
  if (x !== 0 && (Math.abs(x) < 0.01 || Math.abs(x) >= 1e4)) {
    let e = Math.floor(Math.log10(Math.abs(x)));
    let m = Number((x / 10 ** e).toPrecision(10));
    if (Math.abs(m) >= 10) {
      e += 1;
      m = Number((x / 10 ** e).toPrecision(10));
    }
    return `${m}\\times10^{${e}}`;
  }
  return String(Number(x.toPrecision(10)));
}

/** Every number in printed text, in order: plain, decimal, negative (− or -), and TeX `a\times10^{b}`. Subscripts and powers are skipped. */
export function readNumbers(text: string): number[] {
  const marked = text
    // `${a}e${b}` parses exactly: 5 × 10⁻¹⁵ is 5e-15, where 5 * 10 ** -15 would carry float noise.
    .replace(/(\d+(?:\.\d+)?)\s*\\times\s*10\^\{(-?\d+)\}/g, (_m, a: string, b: string) => ` ${Number(`${a}e${b}`)} `)
    .replace(/_\{[^}]*\}|_\w/g, ' ')
    .replace(/\^\{[^}]*\}|\^\w/g, ' ')
    .replace(/−/g, '-');
  return [...marked.matchAll(/(?<![\w.])-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/g)].map((m) => Number(m[0]));
}

/** Every `a\pi\times10^{b}` (or `\pi\times10^{b}`) in printed TeX, as a × 10^b without the π, in order. */
export function readPiTerms(text: string): number[] {
  return [...text.matchAll(/(\d+(?:\.\d+)?)?\\pi\\times10\^\{(-?\d+)\}/g)].map((m) => Number(m[1] ?? '1') * 10 ** Number(m[2]));
}

/** Text with every `a\pi\times10^{b}` taken out, so readNumbers does not read the a and the 10 of a π term. */
export const withoutPi = (text: string) => text.replace(/(\d+(?:\.\d+)?)?\\pi\\times10\^\{-?\d+\}/g, ' ');

/** A multiple of π in TeX: a × 10^b written as `a\pi\times10^{b}`, with a = 1 left out. */
export function piTex(a: number, b: number): string {
  return `${a === 1 ? '' : n(a, 4)}\\pi\\times10^{${b}}`;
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

/** A numeric question agrees with an independent result x: its exact value is x (to 1e-8), and its shown answer is its exact value rounded to its figures. */
export const agrees = (q: NumericQuestion, x: number) => q.exact !== undefined && near(q.exact, x, 1e-8) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** The text of the option a question marks as right. */
export const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text;

/** Exam tags. CBSE-stage templates carry cbse12; entrance extras never do (content-plan §3.3). */
export const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
export const CBSE_ADV: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

export const CHAPTER = 'phy12-08';

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;

/** The printed constants, from @centum/facts (never literals). `cTex` is c as the prompt prints it. */
export const C = fact('c').value;
export const EPS0 = fact('eps0').value;
export const MU0 = fact('mu0').value;
export const cTex = `${tex(C)}\\,\\text{m s}^{-1}`;
export const eps0Tex = `${tex(EPS0)}\\,\\text{C}^2\\,\\text{N}^{-1}\\,\\text{m}^{-2}`;
/** μ₀ is printed as 4π × 10⁻⁷ (its exact form in the facts module); readPiTerms reads it back. */
export const mu0NumTex = piTex(Number((MU0 / Math.PI / 1e-7).toPrecision(10)), -7);
export const mu0Tex = `${mu0NumTex}\\,\\text{T m A}^{-1}`;

/**
 * The spectrum bands in order of increasing wavelength, with the rough ranges of the usual classification (metres).
 * The bands overlap, so a generator only uses wavelengths well inside one band (see `inside`).
 */
export const BANDS = [
  { id: 'gamma', name: 'gamma rays', max: 1e-12 },
  { id: 'xray', name: 'X-rays', max: 1e-9 },
  { id: 'uv', name: 'ultraviolet rays', max: 4e-7 },
  { id: 'visible', name: 'visible light', max: 7e-7 },
  { id: 'ir', name: 'infrared waves', max: 1e-3 },
  { id: 'micro', name: 'microwaves', max: 0.1 },
  { id: 'radio', name: 'radio waves', max: Infinity },
] as const;
export type BandId = (typeof BANDS)[number]['id'];

/** The band index of a wavelength in metres, by the usual ranges (gamma below 10⁻¹² m, …, radio above 0.1 m). */
export function bandIndex(lambda: number): number {
  return BANDS.findIndex((b) => lambda < b.max);
}

/**
 * Wavelengths (in metres) well inside each band, clear of the overlaps the quoted ranges have: radio from 1 m,
 * microwaves 1–6 cm, infrared 2–100 µm, visible 450–650 nm, ultraviolet 50–250 nm, X-rays 0.15–0.3 nm, gamma rays
 * at 2 × 10⁻¹⁴ m and below.
 */
export const inside: Record<BandId, number[]> = {
  gamma: [5e-15, 1e-14, 2e-14],
  xray: [1.5e-10, 2e-10, 3e-10],
  uv: [5e-8, 1e-7, 1.5e-7, 2e-7, 2.5e-7],
  visible: [4.5e-7, 5e-7, 6e-7, 6.5e-7],
  ir: [2e-6, 5e-6, 1e-5, 3e-5, 1e-4],
  micro: [0.01, 0.015, 0.03, 0.05, 0.06],
  radio: [1, 2, 3, 5, 10, 50, 200, 500],
};

/**
 * The named mistakes for “which band?”: each neighbour, the band read from the wrong end (ordering by frequency
 * instead of wavelength), and, where those give fewer than three, the band two along (a skipped band). Each is a
 * band index; the first neighbour is the key mistake.
 */
export function bandMistakes(i: number): { index: number; mistake: string; why: string; misconceptionId: string; key?: true }[] {
  const last = BANDS.length - 1;
  const out: { index: number; mistake: string; why: string; misconceptionId: string; key?: true }[] = [];
  const shorter = BANDS[i - 1];
  const longer = BANDS[i + 1];
  // “Visible light” is singular; every other band name is plural (rulings-2-phy12-08 R2-08).
  const have = (b: (typeof BANDS)[number]) => (b.id === 'visible' ? 'has' : 'have');
  if (shorter) out.push({ index: i - 1, mistake: 'Took the neighbouring band on the short-wavelength side', why: `${cap(shorter.name)} ${have(shorter)} shorter wavelengths than this; the value lies in the next band along.`, misconceptionId: 'band-neighbour', key: true });
  if (longer) out.push({ index: i + 1, mistake: 'Took the neighbouring band on the long-wavelength side', why: `${cap(longer.name)} ${have(longer)} longer wavelengths than this; the value lies in the next band along.`, misconceptionId: 'band-neighbour', ...(shorter ? {} : { key: true as const }) });
  if (last - i !== i) out.push({ index: last - i, mistake: 'Read the spectrum from the wrong end', why: 'Ordered by wavelength, gamma rays are shortest and radio waves longest; ordering by frequency reverses the list.', misconceptionId: 'order-by-frequency' });
  const skip = (j: number) => {
    const between = BANDS[(i + j) / 2]!;
    out.push({ index: j, mistake: 'Skipped a band', why: `Between ${BANDS[Math.min(i, j)]!.name} and ${BANDS[Math.max(i, j)]!.name} come ${between.name}.`, misconceptionId: 'band-skipped' });
  };
  if (out.length < 3 && i - 2 >= 0) skip(i - 2);
  if (out.length < 3 && i + 2 <= last) skip(i + 2);
  return out;
}

/** The capitalised name of a band, for option text. */
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A wavelength in metres as a prompt prints it: in m, cm, µm or nm as suits its size, with the TeX value. */
export function lambdaText(lambda: number): { tex: string; unit: string; value: number; factor: number } {
  if (lambda >= 1) return { tex: n(lambda, 3), unit: 'm', value: lambda, factor: 1 };
  if (lambda >= 0.01) return { tex: n(lambda * 100, 3), unit: 'cm', value: Number((lambda * 100).toPrecision(10)), factor: 0.01 };
  if (lambda >= 1e-6) return { tex: n(lambda * 1e6, 3), unit: 'µm', value: Number((lambda * 1e6).toPrecision(10)), factor: 1e-6 };
  if (lambda >= 1e-10) return { tex: n(lambda * 1e9, 3), unit: 'nm', value: Number((lambda * 1e9).toPrecision(10)), factor: 1e-9 };
  return { tex: tex(lambda), unit: 'm', value: lambda, factor: 1 };
}
