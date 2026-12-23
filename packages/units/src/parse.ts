import { countSigFigs } from './sigfig';

/**
 * Reads a number the way students type it (plan 1B Review Focus 1): plain or with a thousands separator, a leading
 * decimal point, a Unicode minus, scientific notation as 3.2e-4, 3.2 E -4, 3.2 × 10^-4, 3.2x10^-4, 3.2*10^-4,
 * 3.2·10^-4, 3.2 × 10^{-4} or 3.2×10⁻⁴, and an optional unit after it.
 *
 * Returns null when the text is not clearly one number ("3,2"), or when what follows the number looks like a
 * mis-typed exponent ("3.2 x 10^", "10²"; a power on a unit, as in "3 m/s²", is fine), so the caller asks again instead of marking the mantissa alone.
 * `lastPlace` is the place value of the last digit written (3.2 × 10⁻⁴ → 1e-5; 250 → 1), used for tolerances.
 */
export function parseNumber(text: string): { value: number; digits: number; unitText: string; lastPlace: number } | null {
  const normal = text
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, sup: string) => `10^${[...sup].map((c) => SUPERSCRIPT[c] ?? c).join('')}`);
  const m = NUMBER.exec(normal);
  if (!m) return null;
  const [, sign = '', mantissaRaw = '', eSign = '', eDigits, tSign = '', tDigits, rest = ''] = m;
  const unitText = rest.trim();
  if (/^[\d.,]/.test(unitText) || EXPONENT_LEFTOVER.test(unitText.replace(UNIT_POWER, ''))) return null;
  const mantissa = mantissaRaw.replace(/,/g, '');
  const exponent = Number(eDigits !== undefined ? `${eSign}${eDigits}` : tDigits !== undefined ? `${tSign}${tDigits}` : '0');
  const value = Number(`${sign}${mantissa}e${exponent}`);
  if (!Number.isFinite(value)) return null;
  const decimals = mantissa.includes('.') ? (mantissa.split('.')[1]?.length ?? 0) : 0;
  return { value, digits: countSigFigs(mantissa), unitText, lastPlace: 10 ** (exponent - decimals) };
}

const SUPERSCRIPT: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁺': '+',
};

/**
 * sign, mantissa (grouped thousands or plain decimal), then either an e-exponent (spaces allowed around the sign)
 * or a ×10^ exponent (×, x, X, *, · ; braces or brackets allowed), then whatever follows.
 */
const NUMBER =
  /^([+-]?)(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d*\.\d+|\d+\.?)(?:\s*[eE]\s*([+-]?)\s*(\d+)(?![\d.])|\s*[×xX*·]\s*10\s*\^?\s*[({]?\s*([+-]?)\s*(\d+)\s*[)}]?)?(.*)$/;

/** A power written straight after a letter belongs to a unit: m², s^2, s⁻², s^-2, s^{-2}. */
const UNIT_POWER = /(?<=\p{L})(?:\^[({]?[+-]?\d+[)}]?|[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/gu;

/** Text after a number that is really a broken exponent, not a unit. */
const EXPONENT_LEFTOVER = /^[×xX*·^{(]|10\s*\^|\^|[{}]|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]|^[eE]\s*[+-]?\s*\d*$/;

const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** A unit with its powers written plainly, so m/s², m/s^2, m/s^{2} and m/s2 compare equal. */
export function plainUnit(unit: string): string {
  return unit
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => String(RAISED.indexOf(c)))
    .replace(/[⁻−–]/g, '-')
    .replace(/[\s^{}()⁺]/g, '');
}
