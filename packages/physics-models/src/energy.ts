// Ported from Lumen physics-engine@83050d8 (energy.ts). Centum:
// - The helper is exported as energyAccelerationAt (Lumen: accelerationAt), so it does not read as another model's in
//   the shared package index; the default g is fact g (9.8 m/s², @centum/facts) and snapZero is local.
// - A journey remembers where it began (s0) and the velocity it began with (u), in place of Lumen's stored
//   startEnergy. Work is then charged over the displacement s − s0, so the work–energy theorem holds for a block placed
//   by hand and let go, as well as for one launched from the start; Lumen charged work from s = 0, which broke the
//   theorem after a drag. Giving the block a velocity by hand also starts a fresh journey (Lumen kept the old path).
// - New outputs: displacement (s − s0), rise (the height gained on this journey), deltaKinetic (K − K₀), normal, frictionForce (μk N) and mechanicalLost (E₀ + W_F − E, worked from K and
//   U alone, so it can be checked against heat = f × path).
import { fact } from "@centum/facts";
import type { SimulationModel } from "@centum/lab";

const snapZero = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);

/**
 * Energy accounting for a block on a slope — the same block as the forces
 * lab, now with the books kept.
 *
 * Kinetic energy is what it has; potential energy is what the height owes it;
 * friction turns the difference into heat that never comes back. Every
 * quantity here is derived from the same state, so the ledger always balances
 * and the work–energy theorem can be checked rather than asserted.
 */

export type EnergyParams = {
  mass: number;
  /** Steady push along the slope, N. Positive points up the slope. */
  applied: number;
  /** Slope above the horizontal, in radians. */
  incline: number;
  /** Coefficient of kinetic friction. */
  muKinetic: number;
  g: number;
  /** Speed it starts with, up the slope, m/s. */
  v0: number;
};

export interface EnergyState {
  /** Distance along the slope from the start line, m. */
  readonly s: number;
  /** Velocity along the slope, m/s. */
  readonly v: number;
  /** Path length actually covered on this journey, m — what friction charges for. */
  readonly path: number;
  /** Where this journey began, m along the slope. A launch begins at 0; a block placed by hand, where it was put. */
  readonly s0: number;
  /** Velocity this journey began with, m/s: v₀ for a launch, 0 for a block placed by hand. */
  readonly u: number;
  readonly time: number;
}

export type EnergyResults = {
  s: number;
  v: number;
  speed: number;
  time: number;
  path: number;
  mass: number;
  incline: number;
  g: number;
  applied: number;
  /** Height above the start line, m. */
  height: number;
  /** Displacement along the slope since this journey began, s − s0, m. */
  displacement: number;
  /** Height gained since this journey began, m (negative going down). */
  rise: number;
  /** ½mv² now. */
  kinetic: number;
  /** ½mu² at the start of this journey. */
  kineticStart: number;
  /** Change in kinetic energy since the journey began, K − K₀. */
  deltaKinetic: number;
  /** mgh, measured from the start line. */
  potential: number;
  /** Kinetic + potential. */
  mechanical: number;
  /** Mechanical energy this journey began with. */
  mechanicalStart: number;
  /** Mechanical energy that has gone, worked out from K and U alone: E₀ + W_F − E. */
  mechanicalLost: number;
  /** Normal force, mg cos θ. */
  normal: number;
  /** Size of the kinetic friction while it slides, μk N. */
  frictionForce: number;
  /** Work done by the push: F × displacement. */
  workApplied: number;
  /** Work done by gravity: −mg × (rise in height). */
  workGravity: number;
  /** Work done by friction — always negative, and it becomes heat. */
  workFriction: number;
  /** Energy turned into heat, which never comes back: μk N × path. */
  heat: number;
  /** Total work done on the block by every force. */
  netWork: number;
  /** Instantaneous power of the push, F·v. */
  power: number;
  /** How far the books are from balancing; it should stay at zero. */
  balance: number;
};

/** Length of the track either side of the start, m. */
export const ENERGY_TRACK_LIMIT = 8;

const EPS = 1e-9;

export function energyNormalForce(p: EnergyParams): number {
  return p.mass * p.g * Math.cos(p.incline);
}

/** Acceleration along the slope, with friction opposing the motion. */
export function energyAccelerationAt(p: EnergyParams, v: number): number {
  const along = p.applied - p.mass * p.g * Math.sin(p.incline);
  const friction = Math.abs(v) < 1e-4 ? 0 : -Math.sign(v) * p.muKinetic * energyNormalForce(p);
  if (Math.abs(v) < 1e-4) {
    // At rest: friction holds as much as it can before anything moves.
    const grip = p.muKinetic * energyNormalForce(p);
    if (Math.abs(along) <= grip + EPS) return 0;
    return (along - Math.sign(along) * grip) / p.mass;
  }
  return (along + friction) / p.mass;
}

const OUTPUTS = [
  "s",
  "v",
  "speed",
  "time",
  "path",
  "mass",
  "incline",
  "g",
  "applied",
  "height",
  "displacement",
  "rise",
  "kinetic",
  "kineticStart",
  "deltaKinetic",
  "potential",
  "mechanical",
  "mechanicalStart",
  "mechanicalLost",
  "normal",
  "frictionForce",
  "workApplied",
  "workGravity",
  "workFriction",
  "heat",
  "netWork",
  "power",
  "balance",
] as const satisfies readonly (keyof EnergyResults)[];

const clampTrack = (s: number) => Math.max(-ENERGY_TRACK_LIMIT, Math.min(ENERGY_TRACK_LIMIT, s));

export const energyModel: SimulationModel<EnergyState, EnergyParams, EnergyResults> = {
  id: "energy-track",
  defaultParams: { mass: 2, applied: 0, incline: Math.PI / 9, muKinetic: 0, g: fact("g").value, v0: 6 },
  outputs: OUTPUTS,
  stateVariables: ["s", "v"],

  initialize(params) {
    return { s: 0, v: params.v0, path: 0, s0: 0, u: params.v0, time: 0 };
  },

  advance(state, dt, params) {
    const a = energyAccelerationAt(params, state.v);
    let v = state.v + a * dt;
    // Friction can bring a block to rest, but never drag it backwards.
    if (Math.abs(state.v) > 1e-4 && Math.sign(v) !== Math.sign(state.v) && energyAccelerationAt(params, 0) === 0) v = 0;
    // s += vt + ½at² — exact while the acceleration holds steady, so the
    // energy ledger does not drift over a long run.
    const advanced = state.s + state.v * dt + 0.5 * a * dt * dt;
    const s = clampTrack(advanced);
    const moved = Math.abs(s - state.s);
    const atEnd = Math.abs(s) >= ENERGY_TRACK_LIMIT - EPS;
    return { ...state, s, v: atEnd ? 0 : v, path: state.path + moved, time: state.time + dt };
  },

  step(state, params, sign) {
    return energyModel.setVariable(state, "s", state.s + sign * 0.5, params);
  },

  derive(state, params) {
    const { mass, g, incline, applied, muKinetic } = params;
    const sin = Math.sin(incline);
    const height = state.s * sin;
    const displacement = state.s - state.s0;
    const kinetic = 0.5 * mass * state.v * state.v;
    const kineticStart = 0.5 * mass * state.u * state.u;
    const potential = mass * g * height;
    const mechanicalStart = kineticStart + mass * g * state.s0 * sin;
    const normal = energyNormalForce(params);
    const frictionForce = muKinetic * normal;
    const heat = frictionForce * state.path;
    const workApplied = applied * displacement;
    const workGravity = -mass * g * displacement * sin;
    const mechanical = kinetic + potential;
    return {
      s: state.s,
      v: snapZero(state.v),
      speed: Math.abs(snapZero(state.v)),
      time: state.time,
      path: state.path,
      mass,
      incline,
      g,
      applied,
      height: snapZero(height),
      displacement: snapZero(displacement),
      rise: snapZero(displacement * sin),
      kinetic,
      kineticStart,
      deltaKinetic: snapZero(kinetic - kineticStart),
      potential: snapZero(potential),
      mechanical,
      mechanicalStart: snapZero(mechanicalStart),
      mechanicalLost: snapZero(mechanicalStart + workApplied - mechanical),
      normal,
      frictionForce,
      workApplied: snapZero(workApplied),
      workGravity: snapZero(workGravity),
      workFriction: -heat,
      heat,
      netWork: snapZero(workApplied + workGravity - heat),
      power: snapZero(applied * state.v),
      // Conservation: everything it has now, plus what friction took, should
      // equal what it started with plus the work the push has put in.
      balance: snapZero(mechanical + heat - (mechanicalStart + workApplied)),
    };
  },

  getVariable(state, id) {
    return id === "s" ? state.s : id === "v" ? state.v : undefined;
  },

  setVariable(state, id, value) {
    // Placing the block by hand starts a fresh journey: it is set down at
    // rest, the old path is spent, and the ledger restarts from its height.
    if (id === "s") {
      const s = clampTrack(value);
      return { s, v: 0, path: 0, s0: s, u: 0, time: 0 };
    }
    // Setting it moving by hand starts a fresh journey from where it is, with that velocity.
    if (id === "v") return { s: state.s, v: value, path: 0, s0: state.s, u: value, time: 0 };
    return state;
  },
};
