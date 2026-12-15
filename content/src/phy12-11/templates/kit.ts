import type { CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { reachesCollector } from '@centum/modern-sim';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XII-11 generators (plan 2D Task 4), after XII-2's: number display in the house style,
 * reading numbers back from a printed prompt (the shared reader, so `verify` works from what the learner sees),
 * builders that reject a seed instead of shipping a doubtful question, the constants read from @centum/facts and the
 * sentence that states them in every prompt (modern-authoring: “a prompt states each constant it expects the learner
 * to use”). `verify` re-solves each answer with @centum/modern-sim (photon energies from hc/λ, stopping potentials by
 * bisection on a decelerating electron, λ from an electron stepped across a potential difference), never with the
 * formula the generator used.
 */

export { readNumbers };

export const H = fact('h').value;
export const C = fact('c').value;
export const E = fact('e').value;
export const ME = fact('me').value;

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

/** A number in powers of ten for a prompt, “6.0 × 10¹⁴”, with the mantissa to `digits` places. */
export function sci(x: number, digits = 1): string {
  const exp = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  const mantissa = Number((x / 10 ** exp).toFixed(digits));
  return `${mantissa.toFixed(digits)} × 10${superscript(exp)}`;
}

/** The same, as TeX for working: `6.0\times10^{14}`. */
export function sciTex(x: number, digits = 1): string {
  const exp = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  const mantissa = Number((x / 10 ** exp).toFixed(digits));
  return `${mantissa.toFixed(digits)}\\times10^{${exp}}`;
}

/** The constants a prompt may state, each built from @centum/facts (never a literal). */
export const GIVEN = {
  h: `h = ${sci(H, 2)} J s`,
  c: `c = ${sci(C, 0)} m/s`,
  eV: `1 eV = ${sci(E, 1)} J`,
  e: `e = ${sci(E, 1)} C`,
  me: `mₑ = ${sci(ME, 1)} kg`,
} as const;
export type GivenId = keyof typeof GIVEN;

/** TeX forms of the constants for working lines. */
export const TEX = { h: sciTex(H, 2), c: sciTex(C, 0), e: sciTex(E, 1), me: sciTex(ME, 1) } as const;

/** “Take h = 6.63 × 10⁻³⁴ J s, c = 3 × 10⁸ m/s and 1 eV = 1.6 × 10⁻¹⁹ J.” — the sentence that ends a prompt. */
export function given(...ids: GivenId[]): string {
  const parts = ids.map((id) => GIVEN[id]);
  const list = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  return `Take ${list}.`;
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
  if (!Number.isFinite(o.exact) || isRoundingBoundary(Number(o.exact.toPrecision(12)), o.sig)) return null;
  const shown = show(o.exact, o.sig);
  const seen: number[] = [];
  const errors = o.errors.filter((e) => {
    if (!Number.isFinite(e.value) || Math.abs(e.value - o.exact) <= 0.02 * Math.abs(o.exact)) return false;
    // Relative, never absolute: this chapter's values run from 10⁻³⁷ to 10²⁵, so a floor of 1 would make every value
    // below 10⁻⁹ a repeat of every other (rulings-2-phy12-11 R2-06).
    if (seen.some((v) => Math.abs(v - e.value) <= 1e-9 * Math.max(Math.abs(v), Math.abs(e.value)))) return false;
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
      if (!Number.isFinite(v)) return true;
      if (kept.some((k) => Math.abs(v - k) <= 0.04 * Math.max(Math.abs(v), Math.abs(k)))) return false;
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
 * A numeric question agrees with an independent result x: its exact value is x (to 1e-8, which absorbs float noise
 * and the checker's bisection), and its shown answer is its exact value rounded to its figures.
 */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-8) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/**
 * Whether a retarding potential V (volts) just stops an electron of kinetic energy K (J): the electron, stepped
 * across the gap by @centum/modern-sim, still reaches the collector against V(1 − rel) and no longer does against
 * V(1 + rel). A check on the motion, not on K = eV₀.
 */
export const stopsAt = (K: number, V: number, rel = 1e-6) => V > 0 && reachesCollector({ kineticEnergy: K, retardingPotential: V * (1 - rel) }) && !reachesCollector({ kineticEnergy: K, retardingPotential: V * (1 + rel) });

/**
 * A factor as an MCQ option: “It stays the same”, “It becomes 2 times as large”, “It falls to 1/3 of its value”.
 * Factors within 10⁻⁶ of a whole number (or of one over a whole number) are taken as that number, so a factor worked
 * out from two simulated values reads the same as the one the generator wrote.
 */
export function change(f: number): string {
  const clean = (x: number) => (Math.abs(x - Math.round(x)) < 1e-6 ? Math.round(x) : Number(x.toFixed(3)));
  if (Math.abs(f - 1) < 1e-6) return 'It stays the same';
  if (f > 1) return `It becomes ${clean(f)} times as large`;
  return `It falls to 1/${clean(1 / f)} of its value`;
}

/** Exam tags. CBSE-stage templates carry cbse12; entrance extras never do (content-plan §3.3). */
export const CBSE_ADV: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv'];
export const ENTRANCE_ALL: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

export const CHAPTER = 'phy12-11';

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;
