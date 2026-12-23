import type { CommonError, Difficulty, ExamTag, GraphFigure, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XI-6 generators, copied from XI-5's (examiner rulings of XI-2 to XI-5 built in): number display
 * in the house style, reading numbers back from a printed prompt (so `verify` works from what the learner sees),
 * builders that reject a seed instead of shipping a doubtful question, printed trigonometric values and π with the
 * `hand` check, and the sentences that state g, π and a zero of potential energy. Added for rotation: the standard
 * bodies with their moments of inertia, `inertiaBySlices` (the same moments summed over thin slices) and `spin`
 * (angular motion stepped through time), so that `verify` never repeats the closed formula the generator used.
 */

export { readNumbers };

/** g from @centum/facts (author brief rule 3): 9.8 m/s², the reprint's value. */
export const G = fact('g').value;
/** The convention every prompt with a weight in it states (house rules §2). */
export const G_NOTE = `Take g = ${G} m/s².`;
export const sig3 = 'Give the answer to 3 significant figures.';
/** The zero of gravitational potential energy, stated wherever an answer uses potential energy (XI-5 rule). */
export const zeroAt = (where: string) => `Take ${where} as the zero of gravitational potential energy.`;

/** π as CBSE items print it, so that a numerical works by hand (`hand` checks the rounding against the exact π). */
export const PI_HAND = 3.14;
export const PI_NOTE = `Take π = ${PI_HAND}.`;

export const CHAPTER = 'phy11-06';
/**
 * Exam tags. The CBSE lines of this chapter are in all four syllabuses, so board items carry cbse11 with the entrance
 * tags. The axes theorems (and the entrance forms of CBSE ideas) carry jee-main, jee-adv and neet; rolling is named
 * only by JEE Advanced (content-plan §3.1 row 6; docs/research), so its items carry jee-adv alone.
 */
export const CBSE: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];
export const JEE_ADV: ExamTag[] = ['jee-adv'];

const STAGE: Record<Difficulty, LearningStage> = { easy: 'foundation', medium: 'practice', complex: 'board' };
/** The fixed fields of a template; `entrance` gives the entrance tags of an item that is not a board one. */
export const meta = (name: string, conceptId: string, difficulty: Difficulty, entrance?: ExamTag[]) => ({
  id: `${CHAPTER}.${name}`,
  chapterId: CHAPTER,
  conceptId,
  difficulty,
  learningStage: entrance ? ('entrance' as const) : STAGE[difficulty],
  exams: entrance ?? CBSE,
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

/** Relative closeness for verify. */
export const near = (a: number, b: number, rel = 0.011) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);

/** A numeric question agrees with an independent result x: exact value x (to `rel`), shown answer its rounding. */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-6) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/** The text of an MCQ's chosen option. */
export const chosen = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

/** g as the question states it, read back from its conventions. */
export const gOf = (q: { conventions: string[] }) => readNumbers(q.conventions.find((c) => c.includes('g ='))!)[0]!;

/** The standard bodies whose moments of inertia CBSE gives without derivation: I = factor × MR² about the axis named. */
export type BodyId = 'ring' | 'disc' | 'solid-cylinder' | 'hollow-cylinder' | 'sphere';
export const BODY: Record<BodyId, { name: string; axis: string; factor: number; tex: string; text: string }> = {
  ring: { name: 'thin uniform ring', axis: 'the axis through its centre at right angles to its plane', factor: 1, tex: 'MR^2', text: 'MR²' },
  disc: { name: 'uniform circular disc', axis: 'the axis through its centre at right angles to its plane', factor: 1 / 2, tex: '\\tfrac{1}{2}MR^2', text: '½MR²' },
  'solid-cylinder': { name: 'uniform solid cylinder', axis: 'its own axis', factor: 1 / 2, tex: '\\tfrac{1}{2}MR^2', text: '½MR²' },
  'hollow-cylinder': { name: 'thin-walled hollow cylinder', axis: 'its own axis', factor: 1, tex: 'MR^2', text: 'MR²' },
  sphere: { name: 'uniform solid sphere', axis: 'a diameter', factor: 2 / 5, tex: '\\tfrac{2}{5}MR^2', text: '(2/5)MR²' },
};

/** A body's moment of inertia about its axis in BODY, summed over thin slices of the body (Σ r² dm), not read from the table. */
export function inertiaBySlices(id: BodyId, M: number, R: number, slices = 20000): number {
  if (id === 'ring' || id === 'hollow-cylinder') return M * R * R;
  let mass = 0;
  let sum = 0;
  for (let k = 0; k < slices; k++) {
    if (id === 'sphere') {
      // Thin discs at right angles to the axis; each disc is itself summed as rings in the 'disc' branch (½ r² dm).
      const z = -R + ((k + 0.5) * 2 * R) / slices;
      const r2 = R * R - z * z;
      mass += r2;
      sum += r2 * (r2 / 2);
    } else {
      // Thin rings (or cylindrical shells) of radius r: dm ∝ r.
      const r = ((k + 0.5) * R) / slices;
      mass += r;
      sum += r * r * r;
    }
  }
  return (M * sum) / mass;
}

/** The body a printed prompt names. */
export const bodyIn = (text: string): BodyId => (Object.keys(BODY) as BodyId[]).find((id) => text.includes(BODY[id].name))!;

/**
 * Turns a body from angular speed w0 under the angular acceleration `alpha(w)`, step by step in time (midpoint rule),
 * until `stop(θ, ω, t)` says so; the last step is finished in proportion by halving. The independent solver `verify` uses.
 */
export function spin(w0: number, alpha: (w: number) => number, stop: (theta: number, w: number, t: number) => boolean, dt = 1e-3, maxSteps = 2_000_000): { theta: number; w: number; t: number } {
  let theta = 0;
  let w = w0;
  let t = 0;
  const step = (h: number) => {
    const mid = w + (h / 2) * alpha(w);
    return { theta: theta + h * mid, w: w + h * alpha(mid), t: t + h };
  };
  for (let k = 0; k < maxSteps; k++) {
    let next = step(dt);
    if (stop(next.theta, next.w, next.t)) {
      let lo = 0;
      let hi = dt;
      for (let i = 0; i < 40; i++) {
        const h = (lo + hi) / 2;
        const s = step(h);
        if (stop(s.theta, s.w, s.t)) hi = h;
        else lo = h;
      }
      next = step(hi);
      return next;
    }
    ({ theta, w, t } = next);
  }
  return { theta, w, t };
}


/** Indian names, varied, used without pronouns (house rules §15). */
export const NAMES = ['Aarav', 'Diya', 'Kavya', 'Rohan', 'Meera', 'Arjun', 'Ishita', 'Vikram', 'Sana', 'Tenzin', 'Lakshmi', 'Farhan', 'Nandini', 'Karthik', 'Priya', 'Harpreet', 'Anjali', 'Joseph'] as const;
