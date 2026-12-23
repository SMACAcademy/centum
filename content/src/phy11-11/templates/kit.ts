import type { CommonError, Difficulty, ExamTag, GraphFigure, LearningStage, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XI-11 generators, copied from XI-10's (examiner rulings of XI-2 to XI-10 built in): number display
 * in the house style, reading numbers back from a printed prompt (so `verify` works from what the learner sees), builders
 * that reject a seed instead of shipping a doubtful question, and `ok`, the test every value table is filtered with.
 * Added for thermodynamics: R, the logarithms and powers that a question prints, and three ways to find a work or an
 * adiabatic change without the closed formula (`strips`, `adiabaticSteps`, `loopArea`).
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
export const IDEAL = 'The gas behaves as an ideal gas, and none of it escapes.';
export const SLOW = 'The change is so slow that the gas is always in equilibrium.';
export const LITRE = '1 litre = 10⁻³ m³.';
export const KPA_LITRE = '1 kPa × 1 litre = 1 J.';
export const SIGNS = 'ΔQ = ΔU + ΔW, where ΔW is the work done by the gas.';
/** The molar gas constant as numericals by hand use it (XI-10 prints 8.31 too); the fact has four figures, as in the labs. */
export const R = roundSig(fact('R_gas').value, 3);
export const R_NOTE = `R = ${R} J/(mol K).`;
export const sig3 = 'Give the answer to 3 significant figures.';

export const CHAPTER = 'phy11-11';
/**
 * Exam tags, each only where the syllabus names the topic (docs/research). JEE Advanced does not name thermal equilibrium or
 * the zeroth law. Isobaric and isochoric processes are in no CBSE theory line; they join the first law and the heat
 * capacities of gases, which the three entrance syllabuses name. Engines, refrigerators and Carnot: JEE Advanced alone.
 */
export const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
export const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
export const ADVANCED: ExamTag[] = ['jee-adv'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

/** Natural logarithms as the questions print them. */
export const LN: Record<string, number> = { '1.5': 0.405, '2': 0.693, '2.5': 0.916, '3': 1.1, '4': 1.39, '5': 1.61, '8': 2.08, '10': 2.3 };
export const lnText = (r: number) => LN[String(r)]!.toFixed(LN[String(r)]! < 1 ? 3 : 2);
export const lnNote = (r: number) => `Take ln ${r} = ${lnText(r)}.`;

/** Ideal gases by γ. `less` is γ − 1 as the working prints it. */
export const KINDS = {
  mono: { gamma: 5 / 3, text: '5/3', less: '\\tfrac{2}{3}', lessText: '2/3' },
  di: { gamma: 1.4, text: '1.4', less: '0.4', lessText: '0.4' },
} as const;
export type Kind = keyof typeof KINDS;
/** r^(γ − 1), as the questions print it: 3 significant figures, or exact (8^(2/3) = 4, 32^0.4 = 4). */
export const POWERS: { kind: Kind; r: number; x: number }[] = [
  { kind: 'di', r: 2, x: 1.32 },
  { kind: 'di', r: 3, x: 1.55 },
  { kind: 'di', r: 4, x: 1.74 },
  { kind: 'di', r: 5, x: 1.9 },
  { kind: 'di', r: 10, x: 2.51 },
  { kind: 'di', r: 32, x: 4 },
  { kind: 'mono', r: 2, x: 1.59 },
  { kind: 'mono', r: 3, x: 2.08 },
  { kind: 'mono', r: 4, x: 2.52 },
  { kind: 'mono', r: 5, x: 2.92 },
  { kind: 'mono', r: 8, x: 4 },
];
const decimals = (p: { x: number }) => (p.x === 4 ? '4' : p.x.toFixed(2));
export const powerNote = (p: (typeof POWERS)[number]) => `Take ${p.r}${p.kind === 'di' ? '^0.4' : '^(2/3)'} = ${decimals(p)}.`;
export const powerTex = (p: (typeof POWERS)[number]) => `${p.r}^{${p.kind === 'di' ? '0.4' : '2/3'}}`;

/** The work under a P–V curve from V1 to V2 as a sum of thin strips: how `verify` finds a work without its formula. */
export function strips(P: (V: number) => number, V1: number, V2: number, count = 2000): number {
  const dV = (V2 - V1) / count;
  let W = 0;
  for (let k = 0; k < count; k++) W += P(V1 + (k + 0.5) * dV) * dV;
  return W;
}
/**
 * An adiabatic change followed in small steps with the first law alone: each step takes PΔV out of U = PV/(γ − 1), and the
 * gas law gives the next pressure. No use of PV^γ. Pressures and volumes in any units; T comes out as a ratio.
 */
export function adiabaticSteps(P1: number, V1: number, V2: number, gamma: number, count = 2000): { P: number; W: number; T: number } {
  const factor = (V2 / V1) ** (1 / count);
  let [V, U, W] = [V1, (P1 * V1) / (gamma - 1), 0];
  for (let k = 0; k < count; k++) {
    const dV = V * (factor - 1);
    const P = ((gamma - 1) * U) / V;
    const middle = ((gamma - 1) * (U - (P * dV) / 2)) / (V + dV / 2);
    W += middle * dV;
    U -= middle * dV;
    V += dV;
  }
  return { P: ((gamma - 1) * U) / V, W, T: ((gamma - 1) * U) / (P1 * V1) };
}
/** The area inside a closed curve, or under an open one, from its corners (positive for a clockwise round in P–V). */
export const loopArea = (points: readonly (readonly [number, number])[]) =>
  points.slice(1).reduce((sum, [V, P], i) => sum + ((P + points[i]![1]) / 2) * (V - points[i]![0]), 0);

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
