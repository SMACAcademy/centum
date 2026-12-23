// Ported from Lumen physics-engine (shm.ts: the block on a spring). Centum:
// - Every scene has controls and a clock of its own. In Lumen one mass, one spring and one amplitude served every scene.
// - One spring, two in series and two in parallel are worked out together, so that their periods can be compared at once.
// - Uniform circular motion is a scene of its own, set by a period and not by a spring.
import type { SimulationModel } from "@centum/lab";
import { GRAV_SURFACE_G } from "./gravity-constants";
import { SHM_TURN, shmClamp, shmClock, shmPick, shmState, shmTidy, shmWithin } from "./shm";

/**
 * Simple harmonic motion of a block on a light spring, on a table without friction. F = −kx gives a = −(k/m)x, so
 *   x = A cos(ωt + φ), ω = √(k/m), v = −ωA sin(ωt + φ), a = −ω²x, and ½mv² + ½kx² = ½kA² at every moment.
 * Two springs in series act as one of k₁k₂/(k₁ + k₂); side by side, or one on each side of the block, as one of k₁ + k₂.
 */

export const SPRING_LIMITS = {
  motionAmp: [0.02, 0.1],
  motionMass: [0.4, 2],
  motionK: [10, 50],
  motionPhase: [-Math.PI, Math.PI],
  circleAmp: [0.04, 0.1],
  circlePeriod: [1.5, 4],
  circlePhase: [-Math.PI, Math.PI],
  energyAmp: [0.04, 0.1],
  energyMass: [0.4, 2],
  energyK: [10, 50],
  springsMass: [0.4, 2],
  springsK1: [10, 60],
  springsK2: [10, 60],
} as const satisfies Record<string, readonly [number, number]>;

/** Where the time axis of each scene ends, s. */
export const SPRING_ENDS = { motionT: 3, circleT: 4, energyT: 3 } as const;
/** Amplitude of all the blocks of the springs scene, m. */
export const SPRINGS_AMP = 0.05;

export type CircleShow = "place" | "velocity" | "acceleration";
export const SPRING_SHOW_ORDER: readonly CircleShow[] = ["place", "velocity", "acceleration"];
/** Two springs that both act on the block: on the same side of it, or one on each side. */
export type SpringsSide = "same" | "both";
export const SPRINGS_SIDE_ORDER: readonly SpringsSide[] = ["same", "both"];

export type SpringParams = { [K in keyof typeof SPRING_LIMITS]: number } & { circleShow: CircleShow; springsSide: SpringsSide };

type Clock = keyof typeof SPRING_ENDS;
export interface SpringState {
  /** Seconds of Play. */
  readonly t: number;
  readonly motionT: number;
  readonly circleT: number;
  readonly energyT: number;
  /** Oscillations done by the block on one spring, on two in series and on two in parallel. */
  readonly turnsOne: number;
  readonly turnsSeries: number;
  readonly turnsParallel: number;
}

export type SpringResults = Record<(typeof OUTPUTS)[number], number>;

const OUTPUTS = [
  "t",
  "motionT", "motionAmp", "motionMass", "motionK", "motionPhase", "motionX", "motionV", "motionA", "motionForce", "motionOmega", "motionPeriod", "motionFrequency", "motionTop", "motionMost", "motionAngle", "motionSag",
  "circleT", "circleAmp", "circlePeriod", "circlePhase", "circleShow", "circleX", "circleV", "circleA", "circleOmega", "circleTurned", "circleAngle", "circleSpeed", "circlePull",
  "energyT", "energyAmp", "energyMass", "energyK", "energyX", "energyV", "energyKe", "energyPe", "energyTotal", "energyPeriod", "energyHalf",
  "springsMass", "springsK1", "springsK2", "springsSide", "springsSeriesK", "springsParallelK", "springsOne", "springsSeries", "springsParallel", "turnsOne", "turnsSeries", "turnsParallel",
] as const;

/** 2π√(m/k), s. */
export const springPeriod = (mass: number, k: number) => SHM_TURN * Math.sqrt(mass / k);
export const springsInSeries = (k1: number, k2: number) => (k1 * k2) / (k1 + k2);

const START: SpringState = { t: 0, motionT: 0, circleT: 0, energyT: 0, turnsOne: 0, turnsSeries: 0, turnsParallel: 0 };
const isClock = (id: string): id is Clock => id in SPRING_ENDS;
const limited = (params: SpringParams) => (key: keyof typeof SPRING_LIMITS) => shmClamp(params[key], SPRING_LIMITS[key]);

function springsPeriods(params: SpringParams) {
  const p = limited(params);
  const [mass, k1, k2] = [p("springsMass"), p("springsK1"), p("springsK2")];
  const [series, parallel] = [springsInSeries(k1, k2), k1 + k2];
  return { mass, k1, k2, series, parallel, periods: [k1, series, parallel].map((k) => springPeriod(mass, k)) as [number, number, number] };
}

function move(state: SpringState, dt: number, params: SpringParams): SpringState {
  const [one, series, parallel] = springsPeriods(params).periods;
  return {
    t: Math.max(0, state.t + dt),
    motionT: shmClock(state.motionT, dt, SPRING_ENDS.motionT),
    circleT: shmClock(state.circleT, dt, SPRING_ENDS.circleT),
    energyT: shmClock(state.energyT, dt, SPRING_ENDS.energyT),
    turnsOne: Math.max(0, state.turnsOne + dt / one),
    turnsSeries: Math.max(0, state.turnsSeries + dt / series),
    turnsParallel: Math.max(0, state.turnsParallel + dt / parallel),
  };
}

export const springModel: SimulationModel<SpringState, SpringParams, SpringResults> = {
  id: "spring",
  defaultParams: {
    motionAmp: 0.08,
    motionMass: 0.5,
    motionK: 32,
    motionPhase: 0,
    circleAmp: 0.08,
    circlePeriod: 2,
    circlePhase: Math.PI / 3,
    circleShow: "place",
    energyAmp: 0.1,
    energyMass: 0.5,
    energyK: 40,
    springsMass: 0.6,
    springsK1: 30,
    springsK2: 20,
    springsSide: "same",
  },
  outputs: OUTPUTS,
  stateVariables: Object.keys(SPRING_ENDS),

  initialize: () => START,
  advance: (state, dt, params) => move(state, dt, params),
  step: (state, params, sign) => move(state, sign * 0.05, params),

  derive(state, params) {
    const p = limited(params);

    const [motionAmp, motionMass, motionK, motionPhase] = [p("motionAmp"), p("motionMass"), p("motionK"), p("motionPhase")];
    const motionOmega = Math.sqrt(motionK / motionMass);
    const motion = shmState(motionAmp, motionOmega, motionPhase, state.motionT);

    const [circleAmp, circlePeriod, circlePhase] = [p("circleAmp"), p("circlePeriod"), p("circlePhase")];
    const circleOmega = SHM_TURN / circlePeriod;
    const circle = shmState(circleAmp, circleOmega, circlePhase, state.circleT);

    const [energyAmp, energyMass, energyK] = [p("energyAmp"), p("energyMass"), p("energyK")];
    const energy = shmState(energyAmp, Math.sqrt(energyK / energyMass), 0, state.energyT);
    const energyPeriod = springPeriod(energyMass, energyK);
    const [energyKe, energyPe] = [0.5 * energyMass * energy.v ** 2, 0.5 * energyK * energy.x ** 2];

    const springs = springsPeriods(params);

    return {
      t: state.t,

      motionT: state.motionT,
      motionAmp,
      motionMass,
      motionK,
      motionPhase,
      motionX: motion.x,
      motionV: motion.v,
      motionA: motion.a,
      motionForce: shmTidy(-motionK * motion.x),
      motionOmega: shmTidy(motionOmega),
      motionPeriod: SHM_TURN / motionOmega,
      motionFrequency: motionOmega / SHM_TURN,
      motionTop: shmTidy(motionOmega * motionAmp),
      motionMost: shmTidy(motionOmega ** 2 * motionAmp),
      motionAngle: motion.angle,
      motionSag: (motionMass * GRAV_SURFACE_G) / motionK,

      circleT: state.circleT,
      circleAmp,
      circlePeriod,
      circlePhase,
      circleShow: SPRING_SHOW_ORDER.indexOf(shmPick(SPRING_SHOW_ORDER, params.circleShow)),
      circleX: circle.x,
      circleV: circle.v,
      circleA: circle.a,
      circleOmega,
      circleTurned: shmWithin(circleOmega * state.circleT),
      circleAngle: circle.angle,
      circleSpeed: circleOmega * circleAmp,
      circlePull: circleOmega ** 2 * circleAmp,

      energyT: state.energyT,
      energyAmp,
      energyMass,
      energyK,
      energyX: energy.x,
      energyV: energy.v,
      energyKe: shmTidy(energyKe),
      energyPe: shmTidy(energyPe),
      energyTotal: shmTidy(energyKe + energyPe),
      energyPeriod,
      energyHalf: energyPeriod / 2,

      springsMass: springs.mass,
      springsK1: springs.k1,
      springsK2: springs.k2,
      springsSide: SPRINGS_SIDE_ORDER.indexOf(shmPick(SPRINGS_SIDE_ORDER, params.springsSide)),
      springsSeriesK: shmTidy(springs.series),
      springsParallelK: springs.parallel,
      springsOne: springs.periods[0],
      springsSeries: springs.periods[1],
      springsParallel: springs.periods[2],
      turnsOne: state.turnsOne,
      turnsSeries: state.turnsSeries,
      turnsParallel: state.turnsParallel,
    };
  },

  getVariable: (state, id) => (isClock(id) ? state[id] : undefined),
  setVariable: (state, id, value) => (isClock(id) ? { ...state, [id]: shmClamp(value, [0, SPRING_ENDS[id]]) } : state),
};
