/**
 * Interference and diffraction positions from path differences (plan 2A Task 2), the second method for the YDSE
 * and single-slit answers. Any one length unit throughout (metres is usual).
 *
 * The geometry, made explicit. The slits (or the edges of one slit) are a distance d (or a) apart, the screen is at
 * D, and P is at height y on the screen, measured from O, the foot of the perpendicular from the middle of the slits.
 * - Far field: D ≫ d, so the two rays to P are taken as parallel, at angle θ to the axis, and the path difference
 *   between them is d·sinθ (one leg of the small right triangle at the slits).
 * - Small angles: y ≪ D, so y = D·tanθ ≈ D·sinθ (≈ D·θ). The fringe positions are the solutions of the
 *   path-difference conditions read through y = D·sinθ.
 * These are exactly the two approximations behind the CBSE results β = λD/d and a central maximum 2λD/a wide.
 * `pathDifference` gives the exact S2P − S1P with no approximation, so the size of the error can be checked.
 */

const positive = (name: string, x: number) => {
  if (!Number.isFinite(x) || x <= 0) throw new RangeError(`${name} must be a positive length (got ${x})`);
};

/** The angle (as its sine) at which the path difference d·sinθ equals `difference`; refuses one beyond 90°. */
function sinFor(difference: number, d: number): number {
  const s = difference / d;
  if (Math.abs(s) > 1) throw new RangeError(`a path difference of ${difference} needs sin θ = ${s}, which no angle has`);
  return s;
}

export interface Ydse {
  /** The fringe width: the distance between neighbouring bright (or dark) fringes, yBright(1) − yBright(0). */
  beta: number;
  /** The angular fringe width β / D. */
  angularWidth: number;
  /** The nth bright fringe (n = 0 is the central one at O; negative n below O): path difference nλ. */
  yBright: (n: number) => number;
  /** The nth dark fringe (n = 1 is the first, above O; n = −1 the first below): path difference (n − ½)λ, or (n + ½)λ for n < 0. */
  yDark: (n: number) => number;
  /** The exact path difference S2P − S1P to the point at height y, with S1 the upper slit. */
  pathDifference: (y: number) => number;
}

/** Young's double slit: slits `d` apart, screen at `D`, wavelength `lambda`. */
export function ydse({ d, D, lambda }: { d: number; D: number; lambda: number }): Ydse {
  positive('d', d);
  positive('D', D);
  positive('lambda', lambda);
  // Path difference d·sinθ = Δ, then y = D·sinθ (small angles).
  const yFor = (difference: number) => D * sinFor(difference, d);
  const yBright = (n: number) => {
    if (!Number.isInteger(n)) throw new RangeError(`a fringe number is a whole number (got ${n})`);
    return n === 0 ? 0 : yFor(n * lambda);
  };
  const yDark = (n: number) => {
    if (!Number.isInteger(n) || n === 0) throw new RangeError(`a dark fringe number is a non-zero whole number (got ${n})`);
    return yFor((n > 0 ? n - 0.5 : n + 0.5) * lambda);
  };
  const beta = yBright(1) - yBright(0);
  return {
    beta,
    angularWidth: beta / D,
    yBright,
    yDark,
    pathDifference: (y: number) => Math.hypot(D, y + d / 2) - Math.hypot(D, y - d / 2),
  };
}

export interface SingleSlit {
  /** The width of the central maximum: from the first minimum below O to the first above, yMin(1) − yMin(−1). */
  centralWidth: number;
  /** The angular width of the central maximum, centralWidth / D (2λ/a). */
  angularWidth: number;
  /** The nth minimum (n ≠ 0; negative below O): where the path difference between the slit's edges is nλ. */
  yMin: (n: number) => number;
  /** The nth secondary maximum (n ≥ 1, or ≤ −1), taken where the edge-to-edge path difference is (n + ½)λ (NCERT's approximation). */
  yMax: (n: number) => number;
}

/** Single-slit diffraction: slit width `a`, screen at `D`, wavelength `lambda`. */
export function singleSlit({ a, D, lambda }: { a: number; D: number; lambda: number }): SingleSlit {
  positive('a', a);
  positive('D', D);
  positive('lambda', lambda);
  // The slit splits into halves whose wavelets cancel in pairs when a·sinθ = nλ; then y = D·sinθ (small angles).
  const yFor = (difference: number) => D * sinFor(difference, a);
  const yMin = (n: number) => {
    if (!Number.isInteger(n) || n === 0) throw new RangeError(`a minimum number is a non-zero whole number (got ${n}); the centre is the central maximum`);
    return yFor(n * lambda);
  };
  const yMax = (n: number) => {
    if (!Number.isInteger(n) || n === 0) throw new RangeError(`a secondary maximum number is a non-zero whole number (got ${n})`);
    return yFor((n > 0 ? n + 0.5 : n - 0.5) * lambda);
  };
  const centralWidth = yMin(1) - yMin(-1);
  return { centralWidth, angularWidth: centralWidth / D, yMin, yMax };
}
