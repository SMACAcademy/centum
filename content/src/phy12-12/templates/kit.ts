import type { CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { potentialOfCharges } from '@centum/em-sim';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { BOHR_PRECISE, bohrOrbit } from '@centum/modern-sim';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XII-12 generators (plan 2D Task 4), after XII-11's: number display in the house style,
 * reading numbers back from a printed prompt (so `verify` works from what the learner sees), builders that reject a
 * seed instead of shipping a doubtful question, the constants read from @centum/facts, and the sentence that states
 * them in every prompt. `verify` re-solves each answer with @centum/modern-sim (Bohr orbits by root finding on the
 * force balance, energies as KE + PE, photons from level differences) or, for the alpha particle's closest approach,
 * with @centum/em-sim's potential of a point charge; never with the formula the generator used.
 */

export { readNumbers };

export const H = fact('h').value;
export const C = fact('c').value;
export const E = fact('e').value;
export const ME = fact('me').value;
export const EPS0 = fact('eps0').value;
export const K = fact('k').value;

/**
 * Values the reprint states rather than constants, so not in @centum/facts: each prompt that uses one states it, and
 * kit.test.ts checks each against modern-sim's precise orbit.
 * - E1_STATED: the ground-state energy in Eₙ = −13.6/n² eV (reprint Eq. 12.10).
 * - A0_STATED, V1_STATED: the ground-state orbit radius 5.3 × 10⁻¹¹ m and speed 2.2 × 10⁶ m/s (reprint 12.2.2).
 * - RH_STATED: the Rydberg constant 1.097 × 10⁷ m⁻¹, for the Entrance series items only (not in the reprint).
 */
export const E1_STATED = 13.6;
export const A0_STATED = 5.3e-11;
export const V1_STATED = 2.2e6;
export const RH_STATED = 1.097e7;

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

/** A number in powers of ten for a prompt, “5.3 × 10⁻¹¹”, with the mantissa to `digits` places. */
export function sci(x: number, digits = 1): string {
  const exp = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  const mantissa = Number((x / 10 ** exp).toFixed(digits));
  return `${mantissa.toFixed(digits)} × 10${superscript(exp)}`;
}

/** The same, as TeX for working: `5.3\times10^{-11}`. */
export function sciTex(x: number, digits = 1): string {
  const exp = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  const mantissa = Number((x / 10 ** exp).toFixed(digits));
  return `${mantissa.toFixed(digits)}\\times10^{${exp}}`;
}

/** The constants and stated values a prompt may give, constants built from @centum/facts (never a literal). */
export const GIVEN = {
  h: `h = ${sci(H, 2)} J s`,
  c: `c = ${sci(C, 0)} m/s`,
  eV: `1 eV = ${sci(E, 1)} J`,
  e: `e = ${sci(E, 1)} C`,
  me: `mₑ = ${sci(ME, 1)} kg`,
  eps0: `ε₀ = ${sci(EPS0, 3)} C² N⁻¹ m⁻²`,
  k: `1/(4πε₀) = ${sci(K, 0)} N m² C⁻²`,
  MeV: `1 MeV = ${sci(E * 1e6, 1)} J`,
  En: `Eₙ = −${E1_STATED}/n² eV`,
  EnZ: `Eₙ = −${E1_STATED}Z²/n² eV`,
  r1: `r₁ = ${sci(A0_STATED, 1)} m`,
  v1: `v₁ = ${sci(V1_STATED, 1)} m/s`,
  R: `R = ${sci(RH_STATED, 3)} m⁻¹`,
} as const;
export type GivenId = keyof typeof GIVEN;

/** TeX forms of the constants for working lines. */
export const TEX = { h: sciTex(H, 2), c: sciTex(C, 0), e: sciTex(E, 1), me: sciTex(ME, 1), eps0: sciTex(EPS0, 3), k: sciTex(K, 0), r1: sciTex(A0_STATED, 1), v1: sciTex(V1_STATED, 1), R: sciTex(RH_STATED, 3) } as const;

/** “Take Eₙ = −13.6/n² eV and h = 6.63 × 10⁻³⁴ J s.” — the sentence that ends a prompt. */
export function given(...ids: GivenId[]): string {
  const parts = ids.map((id) => GIVEN[id]);
  const list = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  return `Take ${list}.`;
}

export type NumericBody = Omit<NumericQuestion, StaticKeys>;

/**
 * A numeric question. Rejects the seed (null) when the exact answer sits on a rounding boundary. Errors are matched
 * against what a student types, so any error within 2% of the answer is dropped (it could not be told apart), and a
 * repeat of an earlier error, judged relative to its size (rulings-2-phy12-12 R2-08: an absolute floor of 10⁻⁹ made
 * every wrong radius, angular momentum or energy in joules a repeat of the first), is dropped too.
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
 * A numeric question agrees with an independent result x: its exact value is x (to `rel`, 1e-8 by default, which
 * absorbs float noise and the checker's root finding), and its shown answer is its exact value rounded to its figures.
 */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-8) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/**
 * The same for a question built on a stated value (Eₙ = −13.6/n² eV, r₁ = 5.3 × 10⁻¹¹ m): x comes from modern-sim's
 * precise constants, which agree with the stated value to 1 part in 10³ (modern-authoring, Rounding).
 */
export const agreesStated = (q: NumericQuestion, x: number, rel = 2e-3) => agrees(q, x, rel);

/** A hydrogen level's energy in eV from modern-sim's orbit with the precise constants (−13.6057/n²). */
export const levelEV = (level: number, Z = 1) => bohrOrbit({ n: level, Z, constants: BOHR_PRECISE }).energy / BOHR_PRECISE.e;

/** An energy in joules as eV with the precise e, to match levelEV. */
export const preciseEV = (joules: number) => joules / BOHR_PRECISE.e;

/**
 * Where an alpha particle (charge 2e) aimed straight at a nucleus of charge Ze stops: the distance d at which its
 * potential energy 2e·V(d), with V from @centum/em-sim's point-charge potential (k from @centum/facts), equals its
 * kinetic energy (J). Found by bisection on log d; a check on the energy balance, not on d = 2Zke²/K.
 */
export function turningPoint({ Z, kineticEnergy }: { Z: number; kineticEnergy: number }): number {
  const nucleus = [{ q: Z * E, at: [0, 0, 0] as [number, number, number] }];
  const excess = (logd: number) => 2 * E * potentialOfCharges(nucleus, [Math.exp(logd), 0, 0]) - kineticEnergy;
  let lo = Math.log(1e-18);
  let hi = Math.log(1e-8);
  if (!(excess(lo) > 0 && excess(hi) < 0)) throw new RangeError('the turning point is not bracketed');
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (excess(mid) > 0) lo = mid;
    else hi = mid;
  }
  return Math.exp((lo + hi) / 2);
}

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
export const ENTRANCE_ALL: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

export const CHAPTER = 'phy12-12';

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;
