/** Shared numerics for the modern-physics checks: argument guards, bisection and a golden-section maximum. */

export const finite = (name: string, x: number) => {
  if (!Number.isFinite(x)) throw new RangeError(`${name} must be a finite number (got ${x})`);
};
export const positive = (name: string, x: number) => {
  if (!Number.isFinite(x) || x <= 0) throw new RangeError(`${name} must be positive (got ${x})`);
};
export const nonNegative = (name: string, x: number) => {
  if (!Number.isFinite(x) || x < 0) throw new RangeError(`${name} must be zero or more (got ${x})`);
};
export const whole = (name: string, x: number, min: number) => {
  if (!Number.isInteger(x) || x < min) throw new RangeError(`${name} must be a whole number of at least ${min} (got ${x})`);
};

/**
 * A root of f between lo and hi by bisection, where f(lo) and f(hi) have opposite signs (or one is 0). Stops when
 * the bracket is within `rel` of its size, or after 400 halvings.
 */
export function bisect(f: (x: number) => number, lo: number, hi: number, rel = 1e-15): number {
  let flo = f(lo);
  const fhi = f(hi);
  if (flo === 0) return lo;
  if (fhi === 0) return hi;
  if (Math.sign(flo) === Math.sign(fhi)) throw new RangeError('the root is not bracketed');
  for (let i = 0; i < 400; i++) {
    const mid = (lo + hi) / 2;
    if (mid === lo || mid === hi || Math.abs(hi - lo) <= rel * Math.max(Math.abs(lo), Math.abs(hi))) return mid;
    const fm = f(mid);
    if (fm === 0) return mid;
    if (Math.sign(fm) === Math.sign(flo)) {
      lo = mid;
      flo = fm;
    } else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * A root of a monotonic f on (0, ∞), from a positive `guess`: steps of ×2 up and ÷2 down from the guess (up to 2⁶⁰⁰
 * either way) find a bracket [x, 2x] holding the sign change, then bisect finishes it.
 */
export function bisectPositive(f: (x: number) => number, guess: number, rel = 1e-15): number {
  const s = Math.sign(f(guess));
  if (s === 0) return guess;
  let up = guess;
  let down = guess;
  for (let i = 0; i < 600; i++) {
    if (Math.sign(f(up * 2)) !== s) return bisect(f, up, up * 2, rel);
    if (Math.sign(f(down / 2)) !== s) return bisect(f, down / 2, down, rel);
    up *= 2;
    down /= 2;
  }
  throw new RangeError('no root found');
}

/** The x in [a, b] where f is largest, by golden-section search (f unimodal there). */
export function goldenMax(f: (x: number) => number, a: number, b: number, iterations = 120): number {
  const g = (Math.sqrt(5) - 1) / 2;
  let c = b - g * (b - a);
  let d = a + g * (b - a);
  let fc = f(c);
  let fd = f(d);
  for (let i = 0; i < iterations && Math.abs(b - a) > 1e-15 * Math.max(Math.abs(a), Math.abs(b), 1e-300); i++) {
    if (fc >= fd) {
      b = d;
      d = c;
      fd = fc;
      c = b - g * (b - a);
      fc = f(c);
    } else {
      a = c;
      c = d;
      fc = fd;
      d = a + g * (b - a);
      fd = f(d);
    }
  }
  return (a + b) / 2;
}
