import type { CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fieldOfLoop, fieldOfSolenoid } from '@centum/em-sim';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { sameValue } from '../../kit/repeats';

/**
 * Authoring kit for the XII-6 generators, copied from XII-9's (plan 2B Task 5) and adapted for induction: number
 * display in the house style, reading numbers back from a printed prompt (so `verify` works from what the learner
 * sees), builders that reject a seed instead of shipping a doubtful question, and the independent routes `verify`
 * uses beside @centum/em-sim (a Biot–Savart solenoid field, a numerical dipole flux, Simpson's rule and RK4).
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

/**
 * The answer line of a working, in SI and then in the unit asked for: "$L = 0.120\,\text{H} = 120\,\text{mH}$". When the
 * unit asked for is the SI unit the second half is left out, so the line never reads "1.20 H = 1.20 H".
 */
export const answerLine = (symbol: string, si: number, siUnit: string, value: number, unit: string) =>
  `$${symbol} = ${show(si, 3).tex}\\,\\text{${siUnit}}${unit === siUnit ? '' : ` = ${show(value, 3).tex}\\,\\text{${unit}}`}$`;

/** A tidy number for a prompt: up to `digits` decimals, trailing zeros dropped. */
export const n = (x: number, digits = 3) => String(Number(x.toFixed(digits)));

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
  if (!Number.isFinite(o.exact) || o.exact === 0 || isRoundingBoundary(Number(o.exact.toPrecision(12)), o.sig)) return null;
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

/** The text of the correct option of an MCQ. */
export const chosen = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)!.text;

/** Relative closeness for verify: the shown answer against an independent computation. */
export const near = (a: number, b: number, rel = 0.011) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/**
 * A numeric question agrees with an independent result x: its exact value is x (to `rel`, 1e-8 by default, which
 * absorbs float noise and the numerical derivative), and its shown answer is its exact value rounded to its figures.
 */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-8) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/**
 * Exam tags. CBSE-stage templates carry cbse12; entrance extras never do (content-plan §3.3). As in XII-3, easy and
 * medium CBSE items are not tagged JEE Advanced, so its mocks draw only complex items (rulings-2-phy12-06 R2-09).
 */
export const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
export const ALL: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
export const ADV: ExamTag[] = ['jee-adv'];

export const CHAPTER = 'phy12-06';

/** μ₀ from the facts module (house rules §7), and the line every item that uses it prints. */
export const MU0 = fact('mu0').value;
export const MU0_LINE = 'Take μ₀ = 4π × 10⁻⁷ T m A⁻¹.';

/** The precision line of a numeric answer, naming its unit. */
export const giveIn = (unit: string, sig = 3) => `Give the answer in ${unit}, to ${sig} significant figures.`;
export const CALC = 'A calculator may be used.';

/** cos and sin of a whole number of degrees, exact (0) at the right angles so a stand-in 6 × 10⁻¹⁷ never prints. */
export const cosDeg = (d: number) => (d % 180 === 90 ? 0 : Math.cos((d * Math.PI) / 180));
export const sinDeg = (d: number) => (d % 180 === 0 ? 0 : Math.sin((d * Math.PI) / 180));

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;

// ── Independent routes for verify ────────────────────────────────────────────────────────────────────────────────

let solenoidB: number | undefined;
/**
 * The field at the centre of a long solenoid per (turns per metre × ampere), by Biot–Savart integration over its
 * turns (@centum/em-sim fieldOfSolenoid): a 2 m solenoid of radius 1 cm, 400 turns per metre, so the ends and the
 * spacing of the turns change it by less than 1 part in 10⁴. It stands in for the textbook μ₀ in B = μ₀nI, which
 * verify never uses. Computed once.
 */
export function solenoidFieldPerNI(): number {
  if (solenoidB === undefined) solenoidB = fieldOfSolenoid({ n: 400, I: 1, length: 2, radius: 0.01, x: 0 })[0] / 400;
  return solenoidB;
}

/** The field at the centre of a single circular turn of radius R carrying I, by Biot–Savart (@centum/em-sim). */
export const loopCentreField = (I: number, R: number) => fieldOfLoop({ I, R, x: 0 })[0];

/** Simpson's rule for ∫ f from a to b with an even number of panels. */
export function simpson(f: (x: number) => number, a: number, b: number, panels = 200): number {
  const h = (b - a) / panels;
  let sum = f(a) + f(b);
  for (let k = 1; k < panels; k++) sum += (k % 2 ? 4 : 2) * f(a + k * h);
  return (sum * h) / 3;
}

/** RK4 for dy/dt = f(t, y) from y0 at t = 0 to t, in `steps` steps. */
export function rk4(f: (t: number, y: number) => number, y0: number, t: number, steps = 2000): number {
  const h = t / steps;
  let y = y0;
  for (let k = 0; k < steps; k++) {
    const s = k * h;
    const k1 = f(s, y);
    const k2 = f(s + h / 2, y + (h * k1) / 2);
    const k3 = f(s + h / 2, y + (h * k2) / 2);
    const k4 = f(s + h, y + h * k3);
    y += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
  }
  return y;
}

/**
 * The flux of a small magnetic dipole (moment m along the axis) through a coaxial disc of radius a at distance d, by
 * integrating the dipole's axial field component over the disc in rings (no closed form). Positive when the moment
 * points through the disc the way the area vector does.
 */
export function dipoleFluxThroughDisc(m: number, a: number, d: number): number {
  const k = (MU0 * m) / (4 * Math.PI);
  return simpson((rho) => {
    const r2 = rho * rho + d * d;
    const cos = d / Math.sqrt(r2);
    // The component of the dipole field along the axis at (rho, d): (k / r³)(3 cos²θ − 1).
    return ((k * (3 * cos * cos - 1)) / r2 ** 1.5) * 2 * Math.PI * rho;
  }, 0, a, 400);
}
