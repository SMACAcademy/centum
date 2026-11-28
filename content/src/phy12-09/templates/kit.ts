import type { CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';

/**
 * Authoring kit for the XII-9 generators, copied from XII-3's (plan 2A Task 4) and extended for optics: number
 * display in the house style, reading numbers back from a printed prompt (so `verify` works from what the learner
 * sees), builders that reject a seed instead of shipping a doubtful question, and exact ray tracers (Snell's law and
 * the law of reflection at real surfaces) that `verify` uses where @centum/optics-sim has no element for the job.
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
  // Test the boundary on the value cleared of float noise: 1.5e-4/0.12 is 0.0012500000000000002, which is 1.25e-3 on
  // the page and must be rejected (house rules §4; rulings-1 R1-09).
  if (!Number.isFinite(o.exact) || isRoundingBoundary(Number(o.exact.toPrecision(12)), o.sig)) return null;
  const shown = show(o.exact, o.sig);
  const seen: number[] = [];
  const errors = o.errors.filter((e) => {
    if (!Number.isFinite(e.value) || Math.abs(e.value - o.exact) <= 0.02 * Math.abs(o.exact)) return false;
    if (seen.some((v) => Math.abs(v - e.value) <= 1e-9 * Math.max(1, Math.abs(v)))) return false;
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
 * A numeric question agrees with an independent result x: its exact value is x (to 1e-8, which absorbs float noise and
 * the MNA solver's 1 pS leak), and its shown answer is its exact value rounded to its figures.
 */
export const agrees = (q: NumericQuestion, x: number) => q.exact !== undefined && near(q.exact, x, 1e-8) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** Exam tags. CBSE-stage templates carry cbse12; entrance extras (E) never do (content-plan §3.3). */
export const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
export const CBSE_ADV: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

export const CHAPTER = 'phy12-09';

/** Instruments are CBSE, JEE Main and NEET only (content-plan §3.2 row 9); the telescope at the near point is Entrance. */
export const INSTRUMENTS: ExamTag[] = ['cbse12', 'jee-main', 'neet'];
export const ENTRANCE_NO_ADV: ExamTag[] = ['jee-main', 'neet'];

/** The convention every mirror and lens question states (house rules §9, plan 2A Review Focus 1). */
export const CARTESIAN = 'Use the Cartesian sign convention: distances are measured from the pole or optical centre, positive in the direction of the incident light; heights are positive above the axis.';

/** The conventions of a signed numeric answer: the sign convention, the form of the answer, and its precision. */
export const signedConventions = (sig: number, what = 'Give the answer with its sign') => [CARTESIAN, `${what}, to ${sig} significant figures.`];

/** A signed length for a prompt, with a true minus sign: “−30 cm”. */
export const signed = (x: number, digits = 2) => (x < 0 ? `−${n(-x, digits)}` : n(x, digits));

/** A signed number for TeX working, bracketed when negative: “(-30)”. */
export const tx = (x: number, digits = 2) => (x < 0 ? `(-${n(-x, digits)})` : n(x, digits));

/** A tidy number: twice it is a whole number (so it works out by hand to one decimal place at most). */
export const tidy = (x: number) => Number.isFinite(x) && Math.abs(2 * x - Math.round(2 * x)) < 1e-9;

/** True when |x| is within 1% of the size of any number in the list (a figure label would give the answer away). */
export const clashes = (x: number, given: number[]) => given.some((g) => Math.abs(Math.abs(x) - Math.abs(g)) <= 0.01 * Math.max(Math.abs(x), 1e-9));

/** Agreement with a traced value, where the trace carries paraxial error of order 1e-9. */
export const agreesTraced = (q: NumericQuestion, x: number) => q.exact !== undefined && near(q.exact, x, 1e-6) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

// ── Exact ray tracing (verify only) ─────────────────────────────────────────────────────────────────────────────
// A ray is a point and a unit direction in the (x, y) plane, x along the axis in the direction of the incident
// light. Surfaces are spheres with their vertex on the axis at x0 and a signed radius R (centre at x0 + R), or the
// plane x = x0 when R is infinite. Rays are launched a millionth of the scale from the axis, so the paraxial limit
// is reproduced to about 1e-10: an independent check of every 1/v ± 1/u formula, since no formula is used here.

type Vec = readonly [number, number];
export interface Ray {
  p: Vec;
  d: Vec;
}

const unit = (v: Vec): Vec => {
  const l = Math.hypot(v[0], v[1]);
  return [v[0] / l, v[1] / l];
};

/** Where the ray meets the surface (vertex x0, signed radius R), and the unit normal there facing the incoming ray. */
function hit(ray: Ray, x0: number, R: number): { at: Vec; normal: Vec } {
  if (!Number.isFinite(R)) {
    const s = (x0 - ray.p[0]) / ray.d[0];
    const at: Vec = [x0, ray.p[1] + s * ray.d[1]];
    return { at, normal: ray.d[0] > 0 ? [-1, 0] : [1, 0] };
  }
  const c: Vec = [x0 + R, 0];
  const ox = ray.p[0] - c[0];
  const oy = ray.p[1] - c[1];
  const b = ox * ray.d[0] + oy * ray.d[1];
  const disc = b * b - (ox * ox + oy * oy - R * R);
  const root = Math.sqrt(Math.max(0, disc));
  // The intersection nearer the vertex (the cap the paraxial ray actually meets).
  const candidates = [-b - root, -b + root].map((s) => [ray.p[0] + s * ray.d[0], ray.p[1] + s * ray.d[1]] as Vec);
  const at = Math.abs(candidates[0]![0] - x0) <= Math.abs(candidates[1]![0] - x0) ? candidates[0]! : candidates[1]!;
  let normal = unit([at[0] - c[0], at[1] - c[1]]);
  if (normal[0] * ray.d[0] + normal[1] * ray.d[1] > 0) normal = [-normal[0], -normal[1]];
  return { at, normal };
}

/** Refraction by Snell's law in vector form from index n1 into n2; null on total internal reflection. */
export function refract(ray: Ray, x0: number, R: number, n1: number, n2: number): Ray | null {
  const { at, normal } = hit(ray, x0, R);
  const eta = n1 / n2;
  const cosi = -(normal[0] * ray.d[0] + normal[1] * ray.d[1]);
  const k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) return null;
  const f = eta * cosi - Math.sqrt(k);
  return { p: at, d: unit([eta * ray.d[0] + f * normal[0], eta * ray.d[1] + f * normal[1]]) };
}

/** Reflection by the law of reflection at the surface. */
export function reflect(ray: Ray, x0: number, R: number): Ray {
  const { at, normal } = hit(ray, x0, R);
  const dn = ray.d[0] * normal[0] + ray.d[1] * normal[1];
  return { p: at, d: [ray.d[0] - 2 * dn * normal[0], ray.d[1] - 2 * dn * normal[1]] };
}

/** Where a ray (or its backward extension) crosses the axis. */
export const axisCrossing = (ray: Ray) => ray.p[0] - (ray.p[1] * ray.d[0]) / ray.d[1];

/** A ray from the axis point x towards the vertex plane at a tiny height (scale sets "tiny"); x = −Infinity is a ray parallel to the axis. */
export function launch(x: number, scale: number): Ray {
  const h = 1e-6 * scale;
  if (!Number.isFinite(x)) return { p: [-10 * scale, h], d: [1, 0] };
  return { p: [x, 0], d: unit([-x, h]) };
}

/** The image of an axial point (at x, with x = −Infinity for a parallel beam) after a row of refracting surfaces. */
export function traceSurfaces(x: number, surfaces: { x0: number; R: number; n1: number; n2: number }[], scale: number): number {
  let ray: Ray | null = launch(x, scale);
  for (const s of surfaces) {
    if (!ray) return Number.NaN;
    ray = refract(ray, s.x0, s.R, s.n1, s.n2);
  }
  return ray ? axisCrossing(ray) : Number.NaN;
}

/** The focal point of a mirror of signed radius R (vertex at 0), from a reflected ray parallel to the axis. */
export const mirrorFocusByReflection = (R: number) => axisCrossing(reflect(launch(-Infinity, Math.abs(R)), 0, R));

/** Snell's law in degrees: the angle of refraction, or null on total internal reflection. */
export function snellDeg(n1: number, n2: number, iDeg: number): number | null {
  const s = (n1 * Math.sin((iDeg * Math.PI) / 180)) / n2;
  return Math.abs(s) > 1 ? null : (Math.asin(s) * 180) / Math.PI;
}

/** The deviation of a ray through a prism (angle A, index n) at incidence i, by Snell's law at both faces; null if it does not emerge. */
export function prismDeviation(A: number, n: number, i: number): number | null {
  const r1 = snellDeg(1, n, i)!;
  const e = snellDeg(n, 1, A - r1);
  return e === null ? null : i + e - A;
}

/** The least deviation of a prism, by scanning the incidence and refining (no minimum-deviation formula used). */
export function minDeviationByScan(A: number, n: number): number {
  let lo = 0;
  let hi = 90;
  for (let round = 0; round < 6; round++) {
    let best = { i: lo, d: Infinity };
    const step = (hi - lo) / 200;
    for (let i = lo; i <= hi; i += step) {
      const d = prismDeviation(A, n, i);
      if (d !== null && d < best.d) best = { i, d };
    }
    lo = Math.max(0, best.i - step);
    hi = Math.min(90, best.i + step);
  }
  return prismDeviation(A, n, (lo + hi) / 2)!;
}

/** The root of a continuous f on [a, b] where it changes sign, by bisection. */
export function bisect(f: (x: number) => number, a: number, b: number): number {
  let fa = f(a);
  let lo = a;
  let hi = b;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    const fm = f(mid);
    if (Math.sign(fm) === Math.sign(fa)) {
      lo = mid;
      fa = fm;
    } else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;
