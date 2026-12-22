// Ported from Lumen physics-engine@83050d8 (rotation.ts). Centum:
// - Helpers carry a `rotation` prefix (Lumen: SHAPE_FACTOR, MAX_OMEGA, momentOfInertia, torqueOf), so they do not read as
//   another model's in the shared package index; snapZero is local.
// - The force acts at a distance r from the axle given in metres (Lumen: a fraction of the radius), at most the least
//   radius, so changing the body's shape or size leaves the torque alone: the same torque on every body.
// - The force may make any angle φ with the arm (`forceAngle`; Lumen: always a right angle), so τ = rF sin φ and the lever
//   arm r sin φ can be seen. New outputs: forceAngle, lever = r sin φ, atLimit.
// - The axle has no friction (Lumen's axleFriction is left out: Class 11 uses τ = Iα on a free axle), so the torque of the
//   force is the net torque.
// - Positive is anticlockwise, the way the drawing turns.
import type { SimulationModel } from "@centum/lab";

const snapZero = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);

/**
 * A rigid body on an axle: push it off-centre and it spins up.
 *
 * Every linear idea has a twin here — force becomes torque, mass becomes
 * moment of inertia, momentum becomes angular momentum — and the point of the
 * model is that the twin depends on *where* the mass sits, not just how much
 * of it there is.
 */

export type RotationShape = "disc" | "ring" | "rod" | "sphere" | "shell";

/** Moment of inertia as a fraction of mR², about the axis through the centre. */
export const ROTATION_SHAPE_FACTOR: Readonly<Record<RotationShape, number>> = {
  /** Solid disc or cylinder: ½mR². */
  disc: 0.5,
  /** Ring or hoop, all the mass at the rim: mR². */
  ring: 1,
  /** Rod of length 2R about its centre: ⅓mR². */
  rod: 1 / 3,
  /** Solid sphere: ⅖mR². */
  sphere: 0.4,
  /** Thin spherical shell: ⅔mR². */
  shell: 2 / 3,
};

export type RotationParams = {
  shape: RotationShape;
  /** Mass of the body, kg. */
  mass: number;
  /** Outer radius, m (half the length of the rod). */
  radius: number;
  /** Force on the body, N. Positive turns it anticlockwise. */
  force: number;
  /** Distance from the axle to where the force acts, m. */
  distance: number;
  /** Angle between the arm and the force, rad. */
  forceAngle: number;
};

export interface RotationState {
  /** Angle turned, rad — unwrapped, so revolutions can be counted. */
  readonly theta: number;
  /** Angular velocity, rad/s. */
  readonly omega: number;
  readonly time: number;
}

export type RotationResults = {
  theta: number;
  omega: number;
  alpha: number;
  time: number;
  shape: string;
  mass: number;
  radius: number;
  force: number;
  /** Distance from the axle to where the force acts, m. */
  distance: number;
  forceAngle: number;
  /** Lever arm: the perpendicular distance from the axle to the line of the force, r sin φ, m. */
  lever: number;
  /** Torque of the force, N m. */
  torque: number;
  /** Moment of inertia about the axle, kg m². */
  inertia: number;
  /** Radius of gyration: where a single point mass would have to sit. */
  gyration: number;
  /** Angular momentum, kg m²/s. */
  angularMomentum: number;
  /** Rotational kinetic energy, J. */
  kinetic: number;
  /** Speed of a point on the rim, m/s. */
  rimSpeed: number;
  /** Turns completed since the start. */
  revolutions: number;
  /** 1 when the spin is held at ROTATION_MAX_OMEGA. */
  atLimit: number;
};

const EPS = 1e-9;
/** Fastest the body is allowed to spin, rad/s, so the drawing stays readable. */
export const ROTATION_MAX_OMEGA = 40;

export function rotationInertia(p: { shape: RotationShape; mass: number; radius: number }): number {
  return ROTATION_SHAPE_FACTOR[p.shape] * p.mass * p.radius * p.radius;
}

export function rotationTorque(p: RotationParams): number {
  return snapZero(p.force * p.distance * Math.sin(p.forceAngle));
}

export function rotationAcceleration(p: RotationParams): number {
  const inertia = rotationInertia(p);
  return inertia < EPS ? 0 : rotationTorque(p) / inertia;
}

const limit = (omega: number) => Math.max(-ROTATION_MAX_OMEGA, Math.min(ROTATION_MAX_OMEGA, omega));

const OUTPUTS = [
  "theta",
  "omega",
  "alpha",
  "time",
  "shape",
  "mass",
  "radius",
  "force",
  "distance",
  "forceAngle",
  "lever",
  "torque",
  "inertia",
  "gyration",
  "angularMomentum",
  "kinetic",
  "rimSpeed",
  "revolutions",
  "atLimit",
] as const satisfies readonly (keyof RotationResults)[];

export const rotationModel: SimulationModel<RotationState, RotationParams, RotationResults> = {
  id: "rotation",
  defaultParams: { shape: "disc", mass: 4, radius: 0.5, force: 5, distance: 0.4, forceAngle: Math.PI / 2 },
  outputs: OUTPUTS,
  stateVariables: ["theta", "omega"],

  initialize() {
    return { theta: 0, omega: 0, time: 0 };
  },

  advance(state, dt, params) {
    const alpha = rotationAcceleration(params);
    const omega = limit(state.omega + alpha * dt);
    // The mean of the two speeds: exact under a steady torque, and right at the speed limit too.
    return { theta: state.theta + ((state.omega + omega) / 2) * dt, omega, time: state.time + dt };
  },

  /** A step turns the body by a tenth of a revolution, without spinning it up. */
  step(state, _params, sign) {
    return { ...state, theta: state.theta + (sign * Math.PI) / 5, omega: 0 };
  },

  derive(state, params) {
    const inertia = rotationInertia(params);
    const omega = snapZero(state.omega);
    return {
      theta: state.theta,
      omega,
      alpha: snapZero(rotationAcceleration(params)),
      time: state.time,
      shape: params.shape,
      mass: params.mass,
      radius: params.radius,
      force: params.force,
      distance: params.distance,
      forceAngle: params.forceAngle,
      lever: snapZero(params.distance * Math.sin(params.forceAngle)),
      torque: rotationTorque(params),
      inertia,
      gyration: params.mass > EPS ? Math.sqrt(inertia / params.mass) : 0,
      angularMomentum: snapZero(inertia * omega),
      kinetic: 0.5 * inertia * omega * omega,
      rimSpeed: Math.abs(omega) * params.radius,
      revolutions: state.theta / (2 * Math.PI),
      atLimit: Math.abs(omega) >= ROTATION_MAX_OMEGA - EPS ? 1 : 0,
    };
  },

  getVariable(state, id) {
    return id === "theta" ? state.theta : id === "omega" ? state.omega : undefined;
  },

  setVariable(state, id, value) {
    if (id === "theta") return { ...state, theta: value };
    if (id === "omega") return { ...state, omega: limit(value) };
    return state;
  },
};
