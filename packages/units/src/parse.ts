import { countSigFigs } from './sigfig';

/**
 * Reads a number the way students type it (plan 1B Review Focus 1): plain or with a thousands separator, a leading
 * decimal point, a Unicode minus, scientific notation as 3.2e-4, 3.2 × 10^-4, 3.2x10^-4, 3.2*10^-4 or 3.2×10⁻⁴,
 * and an optional unit after it. Returns null when the text is not clearly one number (for example "3,2"), so the
 * caller can ask again instead of marking it wrong.
 */
export function parseNumber(text: string): { value: number; digits: number; unitText: string } | null {
  const normal = text
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, sup: string) => `10^${[...sup].map((c) => SUPERSCRIPT[c] ?? c).join('')}`);
  const m = NUMBER.exec(normal);
  if (!m) return null;
  const [, sign = '', mantissaRaw = '', eExp, timesExp, rest = ''] = m;
  const unitText = rest.trim();
  if (/^[\d.,]/.test(unitText)) return null;
  const mantissa = mantissaRaw.replace(/,/g, '');
  const exponent = eExp ?? timesExp ?? '0';
  const value = Number(`${sign}${mantissa}e${exponent}`);
  if (!Number.isFinite(value)) return null;
  return { value, digits: countSigFigs(mantissa), unitText };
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

/** sign, mantissa (grouped thousands or plain decimal), e-exponent or ×10^ exponent, then whatever follows. */
const NUMBER =
  /^([+-]?)(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d*\.\d+|\d+\.?)(?:\s*[eE]([+-]?\d+)|\s*[×xX*]\s*10\s*\^?\s*\(?\s*([+-]?\d+)\s*\)?)?(.*)$/;
