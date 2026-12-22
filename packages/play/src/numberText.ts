import { roundSig } from '@centum/units';

/**
 * A number in the house style, shared so that screens and the exam engine write a value exactly as the chapter kits'
 * `show()` does (moved here from content/src/phy12-xx/templates/kit.ts for Phase B, plan W1 Task 1). A content test
 * pins the two together.
 */

const SUPER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const superscript = (n: number) =>
  String(n)
    .split('')
    .map((c) => SUPER[c] ?? c)
    .join('');

/** A value rounded to `sig` significant figures, as plain text (display) and as TeX. Powers of ten below 0.01 or from 10⁴. */
export function numberText(x: number, sig: number): { value: number; display: string; tex: string } {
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
 * A stored number's text as the screen writes it: a leading hyphen becomes a minus sign (−). Stored answers keep the
 * hyphen, so released questions and their pinned hashes do not change.
 */
export function minusSign(text: string): string {
  return text.replace(/^-(?=\d)/, '−');
}
