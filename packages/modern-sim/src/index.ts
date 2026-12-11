/**
 * Modern-physics and semiconductor checks: an independent second method for Centum's XII-11 to XII-14 answers (plan
 * 2D Task 2), the counterpart of `@centum/em-sim` and `@centum/optics-sim`. Every route is numerical and never the
 * closed-form formula a generator uses:
 * - photoelectric: photon energy from hc/λ or hν; the stopping potential by bisection on a decelerating electron;
 *   thresholds by bisection on the photon energy; below threshold, no emission (reported as such, never as 0);
 * - de Broglie: λ = h/p with p from a particle stepped from rest across a potential difference, or from a kinetic
 *   energy by bisection;
 * - Bohr: the orbit radius by root finding on the force balance with mvr = nh/2π, the energy as KE + PE, photons
 *   from level differences;
 * - nuclei: masses in u converted to kg, E = mc² in joules, then MeV with e (never 931.5 MeV/u); Q-values from mass
 *   differences; nuclear volume by integration;
 * - diodes: ideal or offset diodes in DC circuits by case analysis through @centum/circuit-sim; rectifiers sampled
 *   over a cycle.
 *
 * Units are SI throughout: J (not eV), m (not nm), kg (not u) except where a name says otherwise (nuclear masses in
 * u, results also in MeV). Constants come from @centum/facts unless a function documents its own.
 */
export { fitStoppingLine, photoemission, photonEnergy, photonMomentum, photonRate, photonWavelength, reachesCollector, speedFromEnergy, threshold, toElectronVolts, toJoules, workFunctionFromStopping, type Carrier, type Light, type Photoemission } from './photoelectric';
export { accelerateThrough, deBroglieWavelength, type Accelerated } from './debroglie';
export { BOHR_FACTS, BOHR_PRECISE, bohrOrbit, bohrTransition, ionisationEnergy, levelTransition, transitionsFrom, type BohrConstants, type BohrOrbit, type Transition } from './bohr';
export { bindingEnergy, MASS_ENERGY_ROUNDED, MASS_ENERGY_SI, massToEnergy, nuclearDensity, nuclearRadius, reactionQ, type BindingEnergy, type MassEnergyConstants, type Particle } from './nuclei';
export { diodeCircuit, diodeSeries, rectifier, type Diode, type DiodeCircuitResult, type DiodeModel, type RectifierKind, type RectifierResult, type RectifierSample } from './diodes';
