import type { CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { sameValue } from '../../kit/repeats';

/**
 * Authoring kit for the XII-5 generators, copied from XII-9's (plan 2B Task 5): number display in the house style,
 * reading numbers back from a printed prompt (so `verify` works from what the learner sees), and builders that reject
 * a seed instead of shipping a doubtful question. For magnetism it adds independent checks that `verify` uses beside
 * @centum/em-sim: the field of a tiny current loop by Biot–Savart summation at any point (em-sim's loop gives only
 * its axis), the flux through a surface by numerical integration, and a two-state paramagnet for Curie's law. None
 * of them uses the textbook formula the generator used.
 */

const SUPER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const superscript = (k: number) => String(k).split('').map((c) => SUPER[c] ?? c).join('');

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

/** A number for a prompt in TeX, as a power of ten when it is very small or large: `2.5\times10^{-4}`. */
export const tex = (x: number, sig = 3) => {
  if (x !== 0 && (Math.abs(x) < 0.01 || Math.abs(x) >= 1e4)) {
    const exp = Math.floor(Math.log10(Math.abs(x)));
    const mantissa = Number((x / 10 ** exp).toPrecision(sig));
    return `${mantissa}\\times10^{${exp}}`;
  }
  return n(x, 6);
};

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
  errors: CommonError<number>[];
}): NumericBody | null {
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
    conventions: o.conventions ?? [`Give the answer to ${o.sig} significant figures.`],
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
 * dropped first; with fewer than three left, or no key mistake, the seed is rejected (null).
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
      if (!Number.isFinite(v) || kept.some((k) => Math.abs(v - k) <= 0.04 * Math.max(Math.abs(v), Math.abs(k)))) return false;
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

/** The text of an MCQ's right option. */
export const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

/** Relative closeness for verify: the shown answer against an independent computation. */
export const near = (a: number, b: number, rel = 0.011) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/**
 * A numeric question agrees with an independent result x: its exact value is x to `rel` (1e-6 by default, which
 * absorbs the numerical integrations' error), and its shown answer is its exact value rounded to its figures.
 */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-6) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/**
 * Exam tags (content-plan §3.2 row 5). CBSE-stage items carry cbse12 with JEE Main and NEET. Entrance items (the
 * dipole and torque numericals, H and susceptibility, Curie's law) carry JEE Main and NEET only. JEE Advanced lists
 * neither bar magnets nor the magnetic properties of matter, so nothing here carries it.
 */
export const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'neet'];

export const CHAPTER = 'phy12-05';

/** μ₀ from @centum/facts, and μ₀/4π (10⁻⁷ T m A⁻¹), which the dipole questions print. */
export const MU0 = fact('mu0').value;
export const K = MU0 / (4 * Math.PI);
export const K_NOTE = 'Take $\\dfrac{\\mu_0}{4\\pi} = 10^{-7}$ T m A⁻¹.';
export const MU0_NOTE = 'Take $\\mu_0 = 4\\pi\\times10^{-7}$ T m A⁻¹.';

/** Angles whose sines and cosines a question may print to one or two figures. */
export const TRIG: Record<number, { sin: string; cos: string }> = {
  37: { sin: '0.6', cos: '0.8' },
  53: { sin: '0.8', cos: '0.6' },
  60: { sin: '0.866', cos: '0.5' },
  90: { sin: '1', cos: '0' },
  120: { sin: '0.866', cos: '−0.5' },
  180: { sin: '0', cos: '−1' },
};
/** The printed value of a sine or cosine, as a number. */
export const trig = (deg: number, fn: 'sin' | 'cos') => Number(TRIG[deg]![fn].replace('−', '-'));
export const rad = (deg: number) => (deg * Math.PI) / 180;

// ── Independent checks (verify only) ─────────────────────────────────────────────────────────────────────────────

export type Vec3 = [number, number, number];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * The field at `point` (metres) of a magnetic dipole of moment m (A m²) along +x, modelled as a tiny circular current
 * loop in the plane x = 0 (radius 10⁻⁴ of the distance, current m/πR²) and summed by Biot–Savart over 720 elements.
 * The periodic midpoint rule is spectrally accurate for a loop, so this matches the point-dipole field to about 1e-8.
 */
export function dipoleByLoop(m: number, point: Vec3): Vec3 {
  const R = 1e-4 * Math.hypot(...point);
  const I = m / (Math.PI * R * R);
  const N = 720;
  const k = (MU0 * I) / (4 * Math.PI);
  let B: Vec3 = [0, 0, 0];
  for (let j = 0; j < N; j++) {
    const p = (2 * Math.PI * (j + 0.5)) / N;
    const dl: Vec3 = [0, (-R * Math.sin(p) * 2 * Math.PI) / N, (R * Math.cos(p) * 2 * Math.PI) / N];
    const s: Vec3 = [point[0], point[1] - R * Math.cos(p), point[2] - R * Math.sin(p)];
    const d = Math.hypot(...s);
    const c = cross(dl, s);
    B = [B[0] + (k * c[0]) / d ** 3, B[1] + (k * c[1]) / d ** 3, B[2] + (k * c[2]) / d ** 3];
  }
  return B;
}

const GL_X = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GL_W = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];

/**
 * ∫∫ B · (∂P/∂u × ∂P/∂v) du dv for a parametric surface P(u, v) in a uniform field B: Gauss–Legendre in u, the
 * periodic midpoint rule in v, and the tangents by central differences. The orientation is the parametrisation's.
 */
export function surfaceFlux(P: (u: number, v: number) => Vec3, [u0, u1]: [number, number], [v0, v1]: [number, number], B: Vec3, panels = 10, nv = 64): number {
  const hu = (u1 - u0) / panels;
  const hv = (v1 - v0) / nv;
  const du = 1e-6 * (u1 - u0);
  const dv = 1e-6 * (v1 - v0);
  let sum = 0;
  for (let a = 0; a < panels; a++) {
    for (let g = 0; g < 4; g++) {
      const u = u0 + (a + 0.5) * hu + (GL_X[g]! * hu) / 2;
      const w = (GL_W[g]! * hu) / 2;
      for (let b = 0; b < nv; b++) {
        const v = v0 + (b + 0.5) * hv;
        const [a1, a0, b1, b0] = [P(u + du, v), P(u - du, v), P(u, v + dv), P(u, v - dv)];
        const Pu: Vec3 = [(a1[0] - a0[0]) / (2 * du), (a1[1] - a0[1]) / (2 * du), (a1[2] - a0[2]) / (2 * du)];
        const Pv: Vec3 = [(b1[0] - b0[0]) / (2 * dv), (b1[1] - b0[1]) / (2 * dv), (b1[2] - b0[2]) / (2 * dv)];
        sum += dot(B, cross(Pu, Pv)) * w * hv;
      }
    }
  }
  return sum;
}

/**
 * The outward flux of a uniform field B through the curved part of a closed surface whose flat circular face (radius
 * r) lies in the plane z = 0, with the curved part above it: a hemisphere of radius r, or a cone of height h.
 */
export function curvedFlux(shape: 'hemisphere' | 'cone', r: number, h: number, B: Vec3): number {
  if (shape === 'hemisphere') {
    return surfaceFlux((t, p) => [r * Math.sin(t) * Math.cos(p), r * Math.sin(t) * Math.sin(p), r * Math.cos(t)], [0, Math.PI / 2], [0, 2 * Math.PI], B);
  }
  return surfaceFlux((s, p) => [s * r * Math.cos(p), s * r * Math.sin(p), h * (1 - s)], [0, 1], [0, 2 * Math.PI], B);
}

/**
 * A paramagnet of independent two-state atomic moments: M ∝ tanh(μB/kT). In a weak field (μB/kT of 10⁻⁶ here) the
 * ratio M₂/M₁ of the magnetisations at (T₂, B₂) and (T₁, B₁) follows from statistics alone, with no 1/T law put in.
 */
export function paramagnetRatio(T1: number, T2: number, B1 = 1, B2 = 1): number {
  const eps = 1e-6;
  return Math.tanh((eps * B2) / T2) / Math.tanh((eps * B1) / T1);
}

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;
