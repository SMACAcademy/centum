/** Lab tunables (plan 1C Task 1). */

/** A predicted change smaller than this fraction of the larger value counts as "stays the same". */
export const PREDICTION_TOLERANCE = 0.005;
/** Below this absolute size a value is treated as zero when comparing. */
export const ZERO = 1e-12;
/** Real seconds a single frame may advance at most, so a background tab does not jump the simulation. */
export const MAX_DT = 0.1;
/** Playback speeds offered (master prompt §6.6: 0.5× to 3×, plus a slow 0.25×). */
export const SPEEDS = [0.25, 0.5, 1, 2, 3] as const;
