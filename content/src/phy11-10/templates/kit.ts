import type { CommonError, Difficulty, ExamTag, GraphFigure, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XI-10 generators, copied from XI-9's (examiner rulings of XI-2 to XI-9 built in): number display
 * in the house style, reading numbers back from a printed prompt (so `verify` works from what the learner sees),
 * builders that reject a seed instead of shipping a doubtful question, and powers of ten for prompts (`sci`, `sciTex`).
 * Added for heat: the sentences that state a temperature in kelvin, an exchange without losses, a lagged rod in the steady
 * state and Newton's law of cooling, and `ok`, the test every value table is filtered with.
 */
export { readNumbers };

/** An exponent in superscript digits. */
function raised(e: number): string {
  return String(e).replace(/[-0-9]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]!);
}
function mantissa(x: number): { a: number; e: number } {
  const e = Math.floor(Math.log10(Math.abs(x)));
  const a = Number((x / 10 ** e).toPrecision(6));
  return Math.abs(a) >= 10 ? { a: a / 10, e: e + 1 } : { a, e };
}
/** A given value as a power of ten with no idle zeros, 6.4 × 10⁶, for prompts … */
export function sci(x: number): string {
  const { a, e } = mantissa(x);
  return `${a} × 10${raised(e)}`.replace('-', '−');
}
/** … and as TeX, for working lines. */
export function sciTex(x: number): string {
  const { a, e } = mantissa(x);
  return `${a}\\times10^{${e}}`;
}

/** The kelvin scale as the questions use it: 273, not 273.15, which every item says. */
export const ZERO = 273;
export const K_NOTE = `T (in K) = t (in °C) + ${ZERO}.`;
export const NO_LOSS = 'No heat is lost to the surroundings.';
export const LAGGED = 'The rod is lagged, so no heat leaves through its sides, and the steady state has been reached.';
export const SQ_CM = '1 cm² = 10⁻⁴ m².';
/** Rounded values that numericals by hand use; the lessons say why printed tables differ (4186, 3.33 or 3.36 × 10⁵). */
export const S_WATER = 4200;
export const S_NOTE = `Specific heat capacity of water = ${S_WATER} J/(kg K).`;
export const L_ICE = 3.33e5;
export const L_ICE_NOTE = `Latent heat of fusion of ice = ${sci(L_ICE)} J/kg.`;
export const L_STEAM = 22.6e5;
export const L_STEAM_NOTE = `Latent heat of vaporisation of water = 22.6 × 10⁵ J/kg.`;
/** σ of the Stefan–Boltzmann law, from @centum/facts. */
export const SIGMA = fact('sigma_SB').value;
export const SIGMA_NOTE = `Stefan–Boltzmann constant σ = ${sci(SIGMA)} W/(m² K⁴).`;
export const sig3 = 'Give the answer to 3 significant figures.';

export const CHAPTER = 'phy11-10';
/**
 * Exam tags, each only where the syllabus names the topic (docs/research). JEE Advanced does not name temperature scales.
 * Only JEE Advanced names Wien's and Stefan's laws in full, Kirchhoff's law of radiation and Newton's law of cooling (CBSE
 * wants the first two in words only; JEE Main and NEET say just "radiation").
 */
export const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
export const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
export const ADVANCED: ExamTag[] = ['jee-adv'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

const STAGE: Record<Difficulty, LearningStage> = { easy: 'foundation', medium: 'practice', complex: 'board' };
/** The fixed fields of a template; one without the board tag is an entrance form. */
export const meta = (name: string, conceptId: string, difficulty: Difficulty, exams: ExamTag[] = ALL) => ({
  id: `${CHAPTER}.${name}`,
  chapterId: CHAPTER,
  conceptId,
  difficulty,
  learningStage: exams.includes('cbse11') ? STAGE[difficulty] : ('entrance' as const),
  exams,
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
  o: { prompt: string; conventions?: string[]; hints: string[]; working: McqQuestion['working']; explanation: string; correct: string; errors: CommonError<string>[]; figure?: GraphFigure },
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
    return { prompt: o.prompt, conventions: o.conventions ?? [], hints: o.hints, working: o.working, explanation: o.explanation, ...built, ...(o.figure ? { figure: o.figure } : {}) };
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

/** The first number of the convention that contains `key`: a value as the question prints it. */
export const given = (q: { conventions: string[] }, key: string) => readNumbers(q.conventions.find((c) => c.includes(key)) ?? '')[0] ?? NaN;
/** A value table entry may stand: its answer passes `numeric`'s rounding checks and no named mistake is near it. */
export const ok = (answer: number, mistakes: number[] = []) => handOk(answer) && farFrom(answer, mistakes);
/** A number for a working line, in brackets if it is negative. */
export const br = (x: number) => (x < 0 ? `(${nt(x)})` : nt(x));
/** All options of a ratio question print exactly, and none of them is a bare 1. */
export const printable = (...xs: number[]) => xs.every((x) => x !== 1 && tidy(x, 3));
