import type { CommonError, ExamTag, McqQuestion, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import { mcqFromErrors, type Rng, type StaticKeys } from '@centum/generators';
import { nuclearRadius } from '@centum/modern-sim';
import { isRoundingBoundary, roundSig } from '@centum/units';
import { readNumbers } from '../../kit/numbers';

/**
 * Authoring kit for the XII-13 generators (plan 2D Task 4), after XII-11's: number display in the house style, reading
 * numbers back from a printed prompt (the shared reader, so `verify` works from what the learner sees), builders that
 * reject a seed instead of shipping a doubtful question, the constants read from @centum/facts and the sentence that
 * states them in every prompt (modern-authoring: “a prompt states each constant it expects the learner to use”).
 * `verify` re-solves each answer with @centum/modern-sim (masses in kg and E = mc² in joules, never 931.5 MeV/u;
 * Q-values from the two sides’ masses; nuclear volumes by integration), never with the formula the generator used.
 */

export { readNumbers };

/** The first number printed after `label` in a prompt (for verify): `valueAfter(p, 'R₀ = ')`. NaN when absent. */
export function valueAfter(text: string, label: string): number {
  const at = text.indexOf(label);
  return at < 0 ? Number.NaN : (readNumbers(text.slice(at + label.length))[0] ?? Number.NaN);
}

/** The mass numbers of the nuclides printed in a prompt, in order (`$^{A}_{Z}\text{X}$`). */
export const massNumbers = (text: string) => [...text.matchAll(/\^\{(\d+)\}_\{(\d+)\}/g)].map((m) => Number(m[1]));

/** 1 u = 931.5 MeV/c² (the generators' shortcut; the checker never uses it). */
export const U_MEV = fact('u_MeV').value;
export const M_H = fact('mH_u').value;
export const M_N = fact('mn_u').value;
export const M_P = fact('mp_u').value;
export const C = fact('c').value;
export const E = fact('e').value;
export const NA = fact('NA').value;
/** 1 u in kg as the reprint gives it (1.660539 × 10⁻²⁷), used by the checker. */
export const U = fact('u').value;
/** 1 u in kg as a prompt states it for hand working: 1.66 × 10⁻²⁷ kg (the fact rounded to 3 figures). */
export const U_STATED = roundSig(U, 3);
/** 1 MeV in J with e = 1.6 × 10⁻¹⁹ C. */
export const MEV_J = E * 1e6;
/** The electron's mass in u, from @centum/facts (mₑ / 1 u), used only to turn an atomic mass into a nuclear one. */
export const ME_U = fact('me').value / U;
/** R₀ in fm: the modern-sim checker's own default (the reprint's 1.2 fm), so prompt and checker share one value. */
export const R0_FM = Number((nuclearRadius({ A: 1 }) * 1e15).toFixed(6));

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
export const n = (x: number, digits = 6) => String(Number(x.toFixed(digits)));

/** A number in powers of ten for a prompt, “3.8 × 10²⁶”, with the mantissa to `digits` places. */
export function sci(x: number, digits = 1): string {
  const exp = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  const mantissa = Number((x / 10 ** exp).toFixed(digits));
  return `${mantissa.toFixed(digits)} × 10${superscript(exp)}`;
}

/** The same, as TeX for working: `3.8\times10^{26}`. */
export function sciTex(x: number, digits = 1): string {
  const exp = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  const mantissa = Number((x / 10 ** exp).toFixed(digits));
  return `${mantissa.toFixed(digits)}\\times10^{${exp}}`;
}

/** The constants a prompt may state, each built from @centum/facts (never a literal). */
export const GIVEN = {
  uMeV: `1 u = ${n(U_MEV, 1)} MeV/c²`,
  mH: `m(¹H) = ${n(M_H)} u`,
  mn: `mₙ = ${n(M_N)} u`,
  mp: `mₚ = ${n(M_P)} u`,
  c: `c = ${sci(C, 0)} m/s`,
  u: `1 u = ${sci(U_STATED, 2)} kg`,
  MeV: `1 MeV = ${sci(MEV_J, 1)} J`,
  R0: `R₀ = ${n(R0_FM, 2)} fm`,
  NA: `N_A = ${sci(NA, 3)} per mole`,
} as const;
export type GivenId = keyof typeof GIVEN;

/** TeX forms of the constants for working lines. */
export const TEX = { uMeV: n(U_MEV, 1), mH: n(M_H), mn: n(M_N), mp: n(M_P), c: sciTex(C, 0), u: sciTex(U_STATED, 2), MeV: sciTex(MEV_J, 1), R0: n(R0_FM, 2), NA: sciTex(NA, 3) } as const;

/** “Take m(¹H) = 1.007825 u, mₙ = 1.008665 u and 1 u = 931.5 MeV/c².” — the sentence that ends a prompt. */
export function given(...ids: GivenId[]): string {
  const parts = ids.map((id) => GIVEN[id]);
  const list = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  return `Take ${list}.`;
}

/**
 * A nuclide in TeX, mass number over atomic number: `$^{235}_{92}\text{U}$`. readNumbers skips TeX scripts. Helium is
 * `\text{He}` like any other symbol: the harness's pronoun rule reads prose only (examiner ruling R2-01).
 */
export const nuc = (symbol: string, A: number, Z: number) => `$^{${A}}_{${Z}}\\text{${symbol}}$`;
/** The free neutron, $^{1}_{0}\text{n}$. */
export const NEUTRON = nuc('n', 1, 0);

export interface Nuclide {
  /** “Ca-40”: a key for code; prompts print `nuc(symbol, A, Z)`. */
  name: string;
  symbol: string;
  Z: number;
  A: number;
  /** Atomic mass, u (standard mass tables, rounded to 6 decimals). */
  mass: number;
}

const nuclide = (symbol: string, Z: number, A: number, mass: number): Nuclide => ({ name: `${symbol}-${A}`, symbol, Z, A, mass });

/**
 * Atomic masses (u) of the nuclides the generators use, from standard mass tables rounded to 6 decimals. Measured
 * data, not constants: a prompt always prints the masses it uses. The reprint's own worked nuclides (¹⁶O, ¹⁴N, ⁵⁶Fe,
 * ²⁰⁹Bi, ⁶³Cu) are left out of the binding-energy pools so no question repeats one.
 */
export const NUCLIDES: readonly Nuclide[] = [
  nuclide('H', 1, 1, M_H),
  nuclide('H', 1, 2, 2.014102),
  nuclide('H', 1, 3, 3.016049),
  nuclide('He', 2, 3, 3.016029),
  nuclide('He', 2, 4, 4.002603),
  nuclide('Li', 3, 6, 6.015123),
  nuclide('Li', 3, 7, 7.016003),
  nuclide('Be', 4, 7, 7.016929),
  nuclide('Be', 4, 9, 9.012183),
  nuclide('B', 5, 11, 11.009305),
  nuclide('C', 6, 12, 12),
  nuclide('C', 6, 13, 13.003355),
  nuclide('N', 7, 14, 14.003074),
  nuclide('O', 8, 16, 15.994915),
  nuclide('O', 8, 17, 16.999132),
  nuclide('F', 9, 19, 18.998403),
  nuclide('Na', 11, 23, 22.989769),
  nuclide('Al', 13, 27, 26.981538),
  nuclide('Si', 14, 28, 27.976927),
  nuclide('S', 16, 32, 31.972071),
  nuclide('Ca', 20, 40, 39.962591),
  nuclide('Co', 27, 59, 58.933194),
  nuclide('Ni', 28, 62, 61.928345),
  nuclide('Zr', 40, 90, 89.904699),
  nuclide('Sn', 50, 120, 119.902202),
  nuclide('Kr', 36, 92, 91.926173),
  nuclide('Ba', 56, 141, 140.914403),
  nuclide('U', 92, 235, 235.04393),
  nuclide('U', 92, 238, 238.050788),
];

/** A nuclide from the table by its name, “Ca-40”. */
export function N(name: string): Nuclide {
  const found = NUCLIDES.find((x) => x.name === name);
  if (!found) throw new Error(`no nuclide ${name}`);
  return found;
}

/** The neutron as a reaction particle (Z 0, A 1, mₙ). */
export const NEUTRON_PARTICLE = { Z: 0, A: 1, mass: M_N } as const;

/**
 * The atomic mass (u) a nuclide of Z protons and A nucleons would have if its binding energy per nucleon were
 * `perNucleon` MeV (with 1 u = 931.5 MeV/c²): Z m(¹H) + (A − Z) mₙ − A·perNucleon/931.5. The verify of an item that
 * states binding energies per nucleon builds these masses and hands them to the checker's E = mc² route.
 */
export function massFromPerNucleon(Z: number, A: number, perNucleon: number): number {
  return Z * M_H + (A - Z) * M_N - (A * perNucleon) / U_MEV;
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
    // Relative only: an absolute floor would take every energy in J and mass in kg for a repeat (examiner R2-02).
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
 * A numeric question agrees with an independent result x: its exact value is x to `rel`, and its shown answer is its
 * exact value rounded to its figures. With 931.5 MeV/u stated, the checker's SI route gives 931.494 MeV/u, so items
 * that use it pass `rel` = 1e-4 (they agree to 1 part in 10⁵).
 */
export const agrees = (q: NumericQuestion, x: number, rel = 1e-8) => q.exact !== undefined && near(q.exact, x, rel) && q.answer === roundSig(q.exact, q.sigFigs ?? 3);

/**
 * A factor as an MCQ option: “It stays the same”, “It becomes 2 times as large”, “It falls to 1/3 of its value”.
 * Factors within 10⁻⁶ of a whole number (or of one over a whole number) are taken as that number.
 */
export function change(f: number): string {
  const clean = (x: number) => (Math.abs(x - Math.round(x)) < 1e-6 ? Math.round(x) : Number(x.toFixed(3)));
  if (Math.abs(f - 1) < 1e-6) return 'It stays the same';
  if (f > 1) return `It becomes ${clean(f)} times as large`;
  return `It falls to 1/${clean(1 / f)} of its value`;
}

/** Exam tags. CBSE-stage templates carry cbse12; NCERT-only sections and entrance extras never do (content-plan §3.3). */
export const CBSE_ADV: ExamTag[] = ['cbse12', 'jee-main', 'jee-adv', 'neet'];
export const ENTRANCE: ExamTag[] = ['jee-main', 'jee-adv'];
export const ENTRANCE_ALL: ExamTag[] = ['jee-main', 'jee-adv', 'neet'];

export const CHAPTER = 'phy12-13';
