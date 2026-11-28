/**
 * Optics checks: an independent second method for Centum's mirror, lens, interference and diffraction answers
 * (plan 2A Task 2), the counterpart of `@centum/circuit-sim`. Mirrors and lenses are traced ray by ray; fringes come
 * from path differences. Generators' `verify` functions call these, never the formulas the generator used.
 */
export { traceSystem, traceThinElement, type SystemElement, type SystemImage, type ThinImage, type ThinInput, type ThinKind } from './thin';
export { singleSlit, ydse, type SingleSlit, type Ydse } from './waves';
