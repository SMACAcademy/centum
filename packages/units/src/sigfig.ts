/**
 * Significant figures as the textbook teaches them (house rules §3-4), worked on decimal digits rather than
 * on binary floats, so 2.745 is treated as exactly 2.745.
 */

export type RoundingRule = 'ncert' | 'half-up';

interface Decimal {
  negative: boolean;
  /** Significant digits with no leading zeros, e.g. "2745" for 0.02745. */
  digits: string;
  /** Power of ten of the first digit: 0.02745 → -2. */
  exponent: number;
}

/** The shortest decimal string that round-trips (what JavaScript prints), split into digits and exponent. */
function toDecimal(value: number): Decimal {
  if (!Number.isFinite(value)) throw new RangeError(`not a finite number: ${value}`);
  const negative = value < 0;
  const [mantissa = '0', exp = '0'] = Math.abs(value).toString().toLowerCase().split('e');
  const [whole = '0', frac = ''] = mantissa.split('.');
  const all = whole + frac;
  const lead = all.search(/[1-9]/);
  if (lead === -1) return { negative, digits: '0', exponent: 0 };
  const digits = all.slice(lead).replace(/0+$/, '') || '0';
  return { negative, digits, exponent: whole.length - 1 - lead + Number(exp) };
}

function fromDecimal({ negative, digits, exponent }: Decimal): number {
  return Number(`${negative ? '-' : ''}${digits[0]}.${digits.slice(1) || '0'}e${exponent}`);
}

/** Counts significant figures in a written value: "0.06900" → 4, "123" → 3, "6.023e23" or "6.023 × 10^23" → 4. */
export function countSigFigs(text: string): number {
  const mantissa = text
    .trim()
    .replace(/\s*[×x*]\s*10\s*\^?\s*[-+−]?\d+$/i, '')
    .replace(/e[-+]?\d+$/i, '')
    .replace(/^[-+−]/, '');
  if (!/^\d*\.?\d*$/.test(mantissa) || !/\d/.test(mantissa)) throw new Error(`not a number: "${text}"`);
  if (mantissa.includes('.')) {
    // With a decimal point, every digit after the first non-zero counts, trailing zeros included.
    const digits = mantissa.replace('.', '').replace(/^0+/, '');
    return Math.max(digits.length, 1);
  }
  // Without one, leading and trailing zeros do not count (123 m = 12300 cm has three).
  const digits = mantissa.replace(/^0+/, '').replace(/0+$/, '');
  return Math.max(digits.length, 1);
}

/** Rounds to `figures` significant figures. An exact 5 follows the textbook's parity rule unless 'half-up'. */
export function roundSig(value: number, figures: number, rule: RoundingRule = 'ncert'): number {
  if (!Number.isInteger(figures) || figures < 1) throw new RangeError(`figures must be a positive integer, not ${figures}`);
  const d = toDecimal(value);
  if (d.digits === '0' || d.digits.length <= figures) return value;
  const kept = d.digits.slice(0, figures);
  const first = Number(d.digits[figures]);
  const restNonZero = /[1-9]/.test(d.digits.slice(figures + 1));
  const lastKept = Number(kept[kept.length - 1]);
  const up = first > 5 || (first === 5 && (restNonZero || rule === 'half-up' || lastKept % 2 === 1));
  if (!up) return fromDecimal({ ...d, digits: kept });
  const raised = (BigInt(kept) + 1n).toString();
  // 999 → 1000 moves the leading digit up one power of ten.
  const exponent = raised.length > kept.length ? d.exponent + 1 : d.exponent;
  return fromDecimal({ negative: d.negative, digits: raised.slice(0, figures), exponent });
}

/** True when rounding to `figures` drops exactly a 5 (so the two rounding rules disagree). */
export function isRoundingBoundary(value: number, figures: number): boolean {
  const { digits } = toDecimal(value);
  return digits.length === figures + 1 && digits[figures] === '5';
}
