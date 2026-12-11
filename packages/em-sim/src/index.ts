/**
 * Electrostatics, magnetism, induction and AC checks: an independent second method for Centum's XII-1, XII-2 and
 * XII-4 to XII-7 answers (plans 2B Task 3 and 2C Task 2), the counterpart of `@centum/circuit-sim` and
 * `@centum/optics-sim`. Electric fields come from superposition over point charges and point elements, Gauss flux
 * from a surface integral, capacitor networks from a nodal solve; magnetic fields from numerical Biot–Savart
 * integration, charge motion from RK4, emf from a numerical derivative of flux, meters from DC solves and AC from
 * complex impedance with sampled rms values. Generators' `verify` functions call these, never the closed-form
 * formula the generator used.
 *
 * Units are SI throughout (angles in radians) and axes are right-handed (x × y = z); with x to the right and y up
 * the page, +z is out of the page (⊙) and −z into it (⊗). Each function documents its own geometry and signs.
 * Constants (k, ε0, μ0) come from @centum/facts.
 */
export { norm, type Vec3 } from './vec';
export {
  coulombConstant,
  coulombForce,
  dipole,
  fieldOfCharges,
  fieldOfLine,
  fieldOfRing,
  fieldOfSheet,
  fieldOfShell,
  gaussFlux,
  potentialOfCharges,
  surfaceFlux,
  type CoulombConstant,
  type FlatSurfaces,
  type GaussSurfaces,
  type PointCharge,
} from './electrostatics';
export { capacitorNetwork, chargeSharing, insertDielectric, parallelPlate, type CapacitorNetworkResult, type CapacitorState, type ParallelPlate } from './capacitors';
export { fieldOfLoop, fieldOfSolenoid, fieldOfWire } from './field';
export { forceBetweenWires, forceOnCharge, measureOrbit, torqueOnLoop, traceCharge, type ChargeTrace, type Orbit } from './motion';
export { galvanometer, type Galvanometer } from './meters';
export { emfFromFlux, motionalEmf } from './induction';
export { acSeries, resonance, transformer, type AcSeries, type Resonance } from './ac';
