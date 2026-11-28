import type { ChargeFigure, CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';

/**
 * Authoring kit for the XII-1 generators, copied from XII-7's (plan 2C Task 4) and kept to what electrostatics needs:
 * number display in the house style, reading numbers back from a printed prompt (so `verify` works from what the
 * learner sees), builders that reject a seed instead of shipping a doubtful question, the constant notes (k or ε₀,
 * es-authoring) and a charge-figure builder whose signs come from params. `verify` re-solves through @centum/em-sim
 * (superposition of point charges, line, sheet, ring and shell fields summed over point elements, Gauss flux as a
 * surface integral, a dipole's torque from the forces on its two charges), passing the constant the prompt states.
 */

/** The constants, from @centum/facts only (author brief rule 3). */
export const K = fact('k').value;
export const EPS0 = fact('eps0').value;
export const E_CHARGE = fact('e').value;
export const M_ELECTRON = fact('me').value;
export const M_PROTON = fact('mp').value;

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
export const n = (x: number, digits = 3) => String(Number(x.toFixed(digits)));

/** A given value in TeX: a × 10^b for a mantissa and a power (prompts never use Unicode powers, which readNumbers skips). */
export const sci = (mantissa: number, power: number) => (power === 0 ? n(mantissa) : `${n(mantissa)}\\times10^{${power}}`);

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
    if (seen.some((v) => Math.abs(v - e.value) <= 1e-9 * Math.max(1, Math.abs(v)))) return false;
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

/** Relative closeness for verify. */
export const near = (a: number, b: number, rel = 1e-4) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/**
 * A numeric question agrees with an independent result x: its exact value is x to 1e-4 (the agreement em-sim's
 * point-element sums reach), and its shown answer is its exact value rounded to its figures.
 */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-4) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** Exam tags. CBSE-stage templates carry cbse12; entrance extras never do (content-plan §3.3). */
export const CBSE: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

export const CHAPTER = 'phy12-01';

/** The precision line of a numeric answer. */
export const precision = (sig: number) => `Give the answer to ${sig} significant figures.`;

/** The Coulomb constant a question works with (es-authoring: k and 1/4πε₀ differ by 0.13%, so each question says which). */
export const K_NOTE = 'Take 1/(4πε₀) = 9 × 10⁹ N m² C⁻².';
export const EPS0_NOTE = 'Take ε₀ = 8.854 × 10⁻¹² C² N⁻¹ m⁻².';
/** The medium, whenever a force or field depends on it. */
export const VACUUM = 'The charges are in vacuum (air gives the same answer here).';
/** The page axes and angle convention of every direction item. */
export const AXES = 'The page is the x–y plane, with x to the right and y up the page; ⊙ is out of the page and ⊗ into it. Angles are measured anticlockwise from +x.';
/** The note that an entrance item may need a calculator (content-plan §4). */
export const CALCULATOR_NOTE = 'A calculator may be used.';
export const ROOT2_NOTE = 'Take √2 = 1.414.';
export const ROOT3_NOTE = 'Take √3 = 1.732.';

/** The fixed direction answers on the page axes (z out of the page). */
export const DIRECTIONS = {
  right: 'To the right (+x)',
  left: 'To the left (−x)',
  up: 'Up the page (+y)',
  down: 'Down the page (−y)',
  out: 'Out of the page (⊙, +z)',
  into: 'Into the page (⊗, −z)',
} as const;
export type Direction = keyof typeof DIRECTIONS;

/**
 * A charge figure from one of the CHARGE_SCENES. Signs go in params s1…s4 (1 for +, −1 for −); the labels print only
 * sizes and lengths, never the quantity asked for.
 */
export const charges = (scene: 'line' | 'triangle' | 'square' | 'dipole', params: Record<string, number>, labels: Record<string, string>, ariaSummary: string): ChargeFigure => ({
  type: 'charges',
  scene,
  params,
  labels,
  ariaSummary,
});

/** True when a number printed in the figure's labels or summary is within 1% of the answer's size (it would give it away). */
export const figureClashes = (figure: ChargeFigure, answer: number) =>
  readNumbers([...Object.values(figure.labels), figure.ariaSummary].join(' ')).some((x) => Math.abs(Math.abs(x) - Math.abs(answer)) <= 0.01 * Math.abs(answer));

/** A charge's sign as a word and as a symbol. */
export const signWord = (s: number) => (s > 0 ? 'positive' : 'negative');
export const signed = (s: number, size: string) => `${s > 0 ? '+' : '−'}${size}`;

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet'] as const;

/** Gauss–Legendre nodes and weights on [−1, 1], 16 points, for the face integrals verify uses. */
const GL16: readonly (readonly [number, number])[] = (() => {
  const nodes: [number, number][] = [];
  const N = 16;
  for (let i = 1; i <= N; i++) {
    // Newton's method on the Legendre polynomial from a Chebyshev guess.
    let x = Math.cos((Math.PI * (i - 0.25)) / (N + 0.5));
    let dp = 0;
    for (let it = 0; it < 100; it++) {
      let p0 = 1;
      let p1 = x;
      for (let k = 2; k <= N; k++) {
        const p2 = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k;
        p0 = p1;
        p1 = p2;
      }
      dp = (N * (x * p1 - p0)) / (x * x - 1);
      const dx = p1 / dp;
      x -= dx;
      if (Math.abs(dx) < 1e-15) break;
    }
    nodes.push([x, 2 / ((1 - x * x) * dp * dp)]);
  }
  return nodes;
})();

/**
 * The flux ∫ f(u, v) du dv over the square −h ≤ u, v ≤ h, by composite 16-point Gauss–Legendre on `panels` × `panels`
 * cells: verify's second way to the flux through one flat face.
 */
export function faceIntegral(f: (u: number, v: number) => number, h: number, panels = 4): number {
  const cell = (2 * h) / panels;
  let sum = 0;
  for (let i = 0; i < panels; i++) {
    for (let j = 0; j < panels; j++) {
      const u0 = -h + (i + 0.5) * cell;
      const v0 = -h + (j + 0.5) * cell;
      for (const [xu, wu] of GL16) for (const [xv, wv] of GL16) sum += wu * wv * f(u0 + (xu * cell) / 2, v0 + (xv * cell) / 2);
    }
  }
  return (sum * cell * cell) / 4;
}
