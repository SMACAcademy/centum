/**
 * Reading numbers back from printed text, shared by the chapter kits that adopt it (XII-1 and XII-2, plan 2C
 * follow-up 4), so a generator's `verify` works from what the learner sees.
 */

const UNSUPER: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
const fromSuper = (s: string) => [...s].map((c) => UNSUPER[c] ?? c).join('');

/** `${sign}${a}e${b}` parses exactly: 1.6 × 10⁻¹⁹ is 1.6e-19, where 1.6 * 10 ** -19 carries float noise. */
const power = (sign: string, a: string | undefined, b: string) => ` ${Number(`${sign === '-' || sign === '−' ? '-' : ''}${a ?? '1'}e${b}`)} `;

/**
 * Every number in printed text, in order:
 * - plain and decimal numbers, signed with +, − (U+2212) or -;
 * - powers of ten in Unicode, `a × 10⁻⁶` (with or without spaces round ×) or a bare `10⁻¹²`;
 * - powers of ten in TeX, `a\times10^{-6}` or a bare `10^{-12}`;
 * - a sign written against the mantissa (−3.2 × 10⁻¹⁹, $-1.6\times10^{-6}$) stays with the number.
 * TeX subscripts and other powers (`q_{1}`, `x^{2}`) are skipped, as are Unicode subscripts and superscripts left
 * over after letters (q₁, cm², C⁻²).
 */
export function readNumbers(text: string): number[] {
  const marked = text
    .replace(/(?<![\w.])([-−+]?)(?:(\d+(?:\.\d+)?)\s*×\s*)?10([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_m, s: string, a: string | undefined, b: string) => power(s, a, fromSuper(b)))
    .replace(/(?<![\w.])([-−+]?)(?:(\d+(?:\.\d+)?)\s*\\times\s*)?10\^\{(-?\d+)\}/g, (_m, s: string, a: string | undefined, b: string) => power(s, a, b))
    .replace(/_\{[^}]*\}|_\w/g, ' ')
    .replace(/\^\{[^}]*\}|\^\w/g, ' ')
    .replace(/−/g, '-');
  return [...marked.matchAll(/(?<![\w.])-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/g)].map((m) => Number(m[0]));
}
