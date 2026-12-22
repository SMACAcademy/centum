import type { CommonError, Difficulty, ExamTag, GraphFigure, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XI-5 generators, copied from XI-4's (examiner rulings of XI-2, XI-3 and XI-4 built in): number
 * display in the house style, reading numbers back from a printed prompt (so `verify` works from what the learner
 * sees), builders that reject a seed instead of shipping a doubtful question, the printed trigonometric values with
 * the `hand` check, and the sentences that state g and the zero of potential energy. `verify` re-solves every answer
 * a second way: works by summing F·Δr along the path, areas by fine trapezia, motions by stepping Newton's second law
 * through time (`motion`), and circular paths by stepping the energy round the circle (`roundCircle`), never by the
 * closed formula the generator used.
 */

export { readNumbers };

/** g from @centum/facts (author brief rule 3): 9.8 m/s², the reprint's value. */
export const G = fact('g').value;
/** The convention every prompt with a weight in it states (house rules §2). */
export const G_NOTE = `Take g = ${G} m/s².`;
export const sig3 = 'Give the answer to 3 significant figures.';
/** The zero of gravitational potential energy, stated wherever an answer uses potential energy (XI-5 rule). */
export const zeroAt = (where: string) => `Take ${where} as the zero of gravitational potential energy.`;

export const CHAPTER = 'phy11-05';
/**
 * Exam tags. Every line of this chapter is in all four syllabuses, so board items carry cbse11 with the entrance tags;
 * entrance-form generators (the hanging chain, the slack string, the spring on a rough floor) carry no cbse11.
 */
export const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

const STAGE: Record<Difficulty, LearningStage> = { easy: 'foundation', medium: 'practice', complex: 'board' };
/** The fixed fields of a template. */
export const meta = (name: string, conceptId: string, difficulty: Difficulty, entrance = false) => ({
  id: `${CHAPTER}.${name}`,
  chapterId: CHAPTER,
  conceptId,
  difficulty,
  learningStage: entrance ? ('entrance' as const) : STAGE[difficulty],
  exams: entrance ? ENTRANCE : CBSE,
  version: 1,
});

/** A value rounded to `sig` significant figures, as plain text (display) and as TeX. */
export function show(x: number, sig: number): { value: number; display: string; tex: string } {
  const value = roundSig(x, sig);
  // House style, as the shared numberText writes it (a content test pins the two): powers of ten below 0.01 or from 10⁴.
  if (value !== 0 && (Math.abs(value) < 0.01 || Math.abs(value) >= 1e4)) {
    let e = Math.floor(Math.log10(Math.abs(value)));
    let mantissa = (value / 10 ** e).toFixed(sig - 1);
    if (Math.abs(Number(mantissa)) >= 10) {
      e += 1;
      mantissa = (value / 10 ** e).toFixed(sig - 1);
    }
    const sup = String(e).replace(/[-0-9]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]!);
    return { value, display: `${mantissa} × 10${sup}`, tex: `${mantissa}\\times10^{${e}}` };
  }
  const digits = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(value) || 1)));
  const text = value.toFixed(digits);
  return { value, display: text, tex: text };
}

/** A tidy number for a prompt: up to `digits` decimals, trailing zeros dropped, a minus sign as −. */
export const n = (x: number, digits = 3) => String(Number(x.toFixed(digits))).replace('-', '−');
/** The same for TeX, with an ASCII minus. */
export const nt = (x: number, digits = 3) => String(Number(x.toFixed(digits)));
/** 3 significant figures, as TeX, for working lines. */
export const t3 = (x: number) => show(x, 3).tex;

export const DEG = Math.PI / 180;
export const sinD = (deg: number) => Math.sin(deg * DEG);
export const cosD = (deg: number) => Math.cos(deg * DEG);

/**
 * CBSE items work by hand (content-plan §4, XI-3 Ruling 3): the trigonometric values a question needs are printed in
 * its conventions to 3 decimal places, and the generator rejects a seed whose answer from those printed values rounds
 * differently from the exact one (`hand` in `numeric`).
 */
type Trig = 'sin' | 'cos';
const TRIG: Record<Trig, (deg: number) => number> = { sin: sinD, cos: cosD };
/** A trigonometric value as the question prints it: 3 decimal places. */
export const printed = (fn: Trig, deg: number) => Number(TRIG[fn](deg).toFixed(3));
/** The convention that prints them, such as “Take sin 40° = 0.643 and cos 40° = 0.766.” */
export function trigNote(parts: [Trig, number][]): string {
  const items = parts.map(([fn, deg]) => `${fn} ${deg}° = ${n(printed(fn, deg), 3)}`);
  const list = items.length <= 2 ? items.join(' and ') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
  return `Take ${list}.`;
}

/** "an" before a number said with a vowel sound (8, 11, 18, 80, 800, 11 000 …), else "a". */
export const art = (x: number) => {
  const whole = String(Math.trunc(Math.abs(x)));
  const lead = whole.slice(0, ((whole.length - 1) % 3) + 1);
  return x >= 1 && (lead.startsWith('8') || lead === '11' || lead === '18') ? 'an' : 'a';
};
export const Art = (x: number) => (art(x) === 'an' ? 'An' : 'A');

/** The entrance note (content-plan §4): only entrance-stage items may say it. */
export const CALCULATOR_NOTE = 'A calculator may be used.';

export type NumericBody = Omit<NumericQuestion, StaticKeys>;

/** No named mistake within 1.5% of the answer (the test `numeric` applies), for filtering value tables up front. */
export const farFrom = (answer: number, mistakes: number[]) => mistakes.every((m) => !Number.isFinite(m) || Math.abs(m - answer) > 0.015 * Math.abs(answer));

/** True when every pair of the values is more than 4% apart (so all of them can stand as options together). */
export const apart = (values: number[]) => values.every((a, i) => values.every((b, j) => i === j || Math.abs(a - b) > 0.04 * Math.max(Math.abs(a), Math.abs(b))));

/** True when x has at most `places` decimals (hand-friendly numbers, Ruling 3). */
export const tidy = (x: number, places = 2) => Math.abs(x * 10 ** places - Math.round(x * 10 ** places)) < 1e-7;

/** True when x is the square of a number with at most `places` decimals (so a root works by hand). */
export const square = (x: number, places = 1) => x > 0 && tidy(Math.sqrt(x), places) && Math.abs(Number(Math.sqrt(x).toFixed(places)) ** 2 - x) < 1e-7;

/**
 * A numeric question to 3 significant figures (unless `sig` says otherwise). Rejects the seed (null) when the exact
 * answer sits on a rounding boundary, when `hand` (the answer worked from the printed values) rounds differently, or
 * when a named mistake lands within 1.5% of the answer (XI-3 Ruling 6). Errors repeating an earlier error are dropped.
 */
export function numeric(o: {
  prompt: string;
  conventions?: string[];
  hints: string[];
  working: NumericQuestion['working'];
  explanation: string;
  exact: number;
  hand?: number;
  sig?: number;
  unit: string;
  errors: CommonError<number>[];
  figure?: GraphFigure;
}): NumericBody | null {
  const sig = o.sig ?? 3;
  if (!Number.isFinite(o.exact) || o.exact === 0 || isRoundingBoundary(Number(o.exact.toPrecision(12)), sig)) return null;
  if (o.hand !== undefined && roundSig(o.hand, sig) !== roundSig(o.exact, sig)) return null;
  if (!farFrom(o.exact, o.errors.map((e) => e.value))) return null;
  const shown = show(o.exact, sig);
  const seen: number[] = [];
  const errors = o.errors.filter((e) => {
    if (!Number.isFinite(e.value)) return false;
    if (seen.some((v) => Math.abs(v - e.value) <= 1e-9 * Math.max(Math.abs(v), Math.abs(e.value), 1e-12))) return false;
    seen.push(e.value);
    return true;
  });
  return {
    prompt: o.prompt,
    conventions: o.conventions ?? [sig3],
    hints: o.hints,
    working: o.working,
    explanation: o.explanation,
    answer: shown.value,
    exact: o.exact,
    display: shown.display,
    unit: o.unit,
    sigFigs: sig,
    errors,
    ...(o.figure ? { figure: o.figure } : {}),
  };
}

export type McqBody = Omit<McqQuestion, StaticKeys>;

/**
 * An MCQ whose wrong options are named mistakes. Numeric options closer than 4% to the answer or to each other are
 * dropped first; with fewer than three left the seed is rejected (null).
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
      if (!Number.isFinite(v)) return true;
      if (kept.some((k) => Math.abs(v - k) <= 0.04 * Math.max(Math.abs(v), Math.abs(k)))) return false;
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

/**
 * True when a value table entry will pass `numeric`'s own rounding checks: the exact answer is not on a rounding
 * boundary, and the answer worked from the printed values rounds the same way. Used to filter tables up front.
 */
export const handOk = (exact: number, hand: number = exact, sig = 3) => !isRoundingBoundary(Number(exact.toPrecision(12)), sig) && roundSig(hand, sig) === roundSig(exact, sig);

/** The number an option such as “−14 J” or “4.9 m” starts with. */
export const lead = (text: string) => Number(text.replace('−', '-').match(/-?\d+(?:\.\d+)?/)?.[0] ?? NaN);

/** The value of an option written as a fraction such as “3/2”, or as a whole number such as “2”. */
export const fraction = (text: string) => {
  const m = text.match(/^(\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/);
  return m ? Number(m[1]) / (m[2] ? Number(m[2]) : 1) : NaN;
};

/** Relative closeness for verify. */
export const near = (a: number, b: number, rel = 0.011) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/** A numeric question agrees with an independent result x: exact value x (to `rel`), shown answer its rounding. */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-6) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** The text of an MCQ's chosen option. */
export const chosen = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

/** g as the question states it, read back from its conventions. */
export const gOf = (q: { conventions: string[] }) => readNumbers(q.conventions.find((c) => c.includes('g ='))!)[0]!;

/** The value of a piecewise-straight graph at x, read between its points. */
export const graphAt = (points: [number, number][]) => (x: number) => {
  for (let i = 1; i < points.length; i++) {
    const [xa, ya] = points[i - 1]!;
    const [xb, yb] = points[i]!;
    if (x <= xb) return xb === xa ? yb : ya + ((yb - ya) * (x - xa)) / (xb - xa);
  }
  return points[points.length - 1]![1];
};

/** The area under a piecewise-straight graph from its first point to its last, by 20 000 thin trapezia. */
export function areaUnder(points: [number, number][], steps = 20000): number {
  const x0 = points[0]![0];
  const x1 = points[points.length - 1]![0];
  const at = graphAt(points);
  const h = (x1 - x0) / steps;
  let s = 0;
  for (let k = 0; k < steps; k++) s += ((at(x0 + k * h) + at(x0 + (k + 1) * h)) / 2) * h;
  return s;
}

/**
 * Steps a body of mass m along a line with Newton's second law, a = F(x, v)/m, by fourth-order Runge–Kutta in time,
 * from x = 0 at speed v0, until `stop` says so. Returns the state there. The independent solver `verify` uses for
 * speeds after a push, compressions of springs and stopping distances.
 */
export function motion(m: number, v0: number, force: (x: number, v: number) => number, stop: (x: number, v: number) => boolean, dt = 1e-5, maxT = 200): { x: number; v: number; t: number } {
  let x = 0;
  let v = v0;
  let t = 0;
  const acc = (xx: number, vv: number) => force(xx, vv) / m;
  while (t < maxT) {
    const k1x = v;
    const k1v = acc(x, v);
    const k2x = v + (dt / 2) * k1v;
    const k2v = acc(x + (dt / 2) * k1x, v + (dt / 2) * k1v);
    const k3x = v + (dt / 2) * k2v;
    const k3v = acc(x + (dt / 2) * k2x, v + (dt / 2) * k2v);
    const k4x = v + dt * k3v;
    const k4v = acc(x + dt * k3x, v + dt * k3v);
    const nx = x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    const nv = v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    if (stop(nx, nv)) {
      // Finish the last step in proportion, so the stopping point is not off by a whole step.
      const f = stopFraction(x, v, nx, nv, stop);
      return { x: x + f * (nx - x), v: v + f * (nv - v), t: t + f * dt };
    }
    x = nx;
    v = nv;
    t += dt;
  }
  return { x, v, t };
}

function stopFraction(x: number, v: number, nx: number, nv: number, stop: (x: number, v: number) => boolean): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (stop(x + mid * (nx - x), v + mid * (nv - v))) hi = mid;
    else lo = mid;
  }
  return hi;
}

/**
 * Carries a bob round a vertical circle of radius r on a string, starting at the lowest point with speed u: steps
 * d(v²)/dφ = −2 g r sin φ in the angle φ turned from the lowest point, and reports v² and the tension per kilogram,
 * T/m = v²/r + g cos φ, at every step until `stop` says so (or the top). The independent solver for vertical circles.
 */
export function roundCircle(r: number, u: number, g: number, stop: (phi: number, v2: number, tPerKg: number) => boolean = () => false, steps = 200000): { phi: number; v2: number; tPerKg: number } {
  let phi = 0;
  let v2 = u * u;
  const dphi = Math.PI / steps;
  for (let k = 0; k < steps; k++) {
    // Midpoint rule in φ for v².
    const next = v2 - 2 * g * r * Math.sin(phi + dphi / 2) * dphi;
    const nphi = phi + dphi;
    const tension = next / r + g * Math.cos(nphi);
    if (stop(nphi, next, tension)) return { phi: nphi, v2: next, tPerKg: tension };
    phi = nphi;
    v2 = next;
  }
  return { phi, v2, tPerKg: v2 / r + g * Math.cos(phi) };
}

/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet', 'Anjali', 'Joseph'] as const;
