// Ported from Lumen physics-engine (shm.ts: pendulum, damped and driven motion, torsion and rod). Centum:
// - Every scene has controls and a clock of its own. In Lumen the length of the pendulum was also that of the rod, and one mass,
//   one spring and one damping served the damped and the driven block.
// - The driven block always has some damping, so its amplitude is finite. Lumen allowed b = 0 and cut the amplitude at 0.3 m.
// - The school experiment has several lengths, a stopwatch read by hand, and g from the slope. Lumen worked g out from one length.
import type { SimulationModel } from "@centum/lab";
import { GRAV_SURFACE_G } from "./gravity-constants";
import { SHM_TURN, SHM_WORLD_ORDER, SHM_WORLDS, shmClamp, shmClock, shmPick, shmPendulumAngle, shmTidy, shmWideFactor, type ShmWorld } from "./shm";

/**
 * - swing: a simple pendulum. θ″ = −(g/L) sin θ is solved exactly, so a wide swing really is slower than 2π√(L/g).
 * - measure: 20 oscillations timed for several lengths; T² = (4π²/g)L is a line through the origin.
 * - damp: a block on a spring in a liquid with the drag −bv: x = A e^(−bt/2m) cos ω′t, ω′ = √(k/m − b²/4m²).
 * - driven: the same with a force F₀ cos ωt, long after the start: amplitude F₀/√(m²(ω₀² − ω²)² + ω²b²).
 * - angular: a disc on a twisted wire, T = 2π√(I/κ), and a uniform rod about its end, T = 2π√(I/mgd) = 2π√(2L/3g).
 * Angles that a slider sets are in degrees; results are in radians.
 */

export const PENDULUM_LIMITS = {
  swingLength: [0.3, 2],
  swingMass: [0.1, 1],
  swingStart: [2, 60],
  measureLength: [0.3, 1.2],
  dampAmp: [0.04, 0.1],
  dampB: [0, 2],
  dampMass: [0.5, 2],
  dampK: [10, 40],
  drivenForce: [0.05, 0.25],
  drivenRate: [0.2, 1.6],
  drivenB: [0.5, 3],
  drivenK: [16, 36],
  angularKappa: [0.04, 0.2],
  angularMass: [0.5, 2],
  angularRadius: [0.05, 0.15],
  angularTwist: [10, 90],
  rodLength: [0.3, 1.5],
} as const satisfies Record<string, readonly [number, number]>;

/** Where the time axis of each scene ends, s. */
export const PENDULUM_ENDS = { swingT: 8, dampT: 10 } as const;
type Clock = keyof typeof PENDULUM_ENDS;

/** Mass of the driven block, kg. */
export const DRIVEN_MASS = 1;
/** Swing of the rod and of the pendulum beside it, and of the pendulum that is timed, degrees: small, so the formulas hold. */
export const ROD_SWING = 8;
export const MEASURE_SWING = 5;

export type MeasureWatch = "hand" | "exact";
export const MEASURE_WATCH_ORDER: readonly MeasureWatch[] = ["hand", "exact"];
export const MEASURE_LENGTHS: readonly number[] = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2];
/** Errors of a hand on the stopwatch, s, one for each length. Made up, not measured: a hand is up to about 0.2 s off, more often late. */
export const MEASURE_SLIPS: readonly number[] = [0.16, 0.05, 0.18, -0.06, 0.12, -0.1, 0.14, 0.08, 0.19, 0.1];

export type PendulumParams = { [K in keyof typeof PENDULUM_LIMITS]: number } & { swingWorld: ShmWorld; measureCount: number; measureWatch: MeasureWatch };

export interface PendulumState {
  readonly t: number;
  readonly swingT: number;
  readonly dampT: number;
  /** Seconds since the stopwatch was started. */
  readonly watch: number;
  /** Oscillations done by the driving force, the disc, the rod, and the simple pendulum beside the rod. */
  readonly turnsForce: number;
  readonly turnsDisc: number;
  readonly turnsRod: number;
  readonly turnsBob: number;
}

export type PendulumResults = Record<(typeof OUTPUTS)[number], number>;

const OUTPUTS = [
  "t",
  "swingT", "swingLength", "swingMass", "swingStart", "swingWorld", "swingG", "swingFormula", "swingTrue", "swingExcess", "swingAngle", "swingPull", "swingLinear", "swingFrequency",
  "measureLength", "measureCount", "measureWatch", "measureRow", "measureTotal", "measurePeriod", "measureSquare", "measureSlope", "measureG", "measureOff", "measureSingle", "watch",
  "dampT", "dampAmp", "dampB", "dampMass", "dampK", "dampX", "dampNow", "dampShare", "dampEnergy", "dampHalf", "dampPeriod", "dampFree",
  "drivenForce", "drivenRate", "drivenB", "drivenK", "drivenAmp", "drivenNatural", "drivenBest", "drivenPeak", "drivenLag", "drivenGain", "turnsForce",
  "angularKappa", "angularMass", "angularRadius", "angularTwist", "angularInertia", "angularPeriod", "angularOmega", "angularTorque", "rodLength", "rodPeriod", "rodSimple", "rodEqual", "turnsDisc", "turnsRod", "turnsBob",
] as const;

const DEG = Math.PI / 180;
/** 2π√(L/g), s. */
export const pendulumPeriod = (length: number, g: number = GRAV_SURFACE_G) => SHM_TURN * Math.sqrt(length / g);

/** What the stopwatch shows for `count` oscillations of the row-th length, to 0.01 s. */
export const measureTotal = (row: number, count: number, watch: MeasureWatch) =>
  Math.round((count * pendulumPeriod(MEASURE_LENGTHS[row]!) + (watch === "hand" ? MEASURE_SLIPS[row]! : 0)) * 100) / 100;

/** L and T² for the lengths timed so far, shortest first. */
export const measurePoints = (rows: number, count: number, watch: MeasureWatch): (readonly [length: number, square: number])[] =>
  MEASURE_LENGTHS.slice(0, rows + 1).map((length, row) => [length, (measureTotal(row, count, watch) / count) ** 2]);

/** Slope of the line through the origin that fits the points best, s²/m. */
export const measureSlope = (points: readonly (readonly [number, number])[]) => points.reduce((s, [x, y]) => s + x * y, 0) / points.reduce((s, [x]) => s + x * x, 0);

/** x = A e^(−bt/2m) cos ω′t, m. */
export function dampedPlace(amp: number, b: number, mass: number, k: number, t: number): number {
  const gamma = b / (2 * mass);
  return amp * Math.exp(-gamma * t) * Math.cos(Math.sqrt(k / mass - gamma ** 2) * t);
}

/** Steady amplitude under F₀ cos 2πft, m. */
export function drivenAmplitude(force: number, rate: number, b: number, k: number): number {
  const w = SHM_TURN * rate;
  return force / Math.hypot(k - DRIVEN_MASS * w * w, w * b);
}

const START: PendulumState = { t: 0, swingT: 0, dampT: 0, watch: 0, turnsForce: 0, turnsDisc: 0, turnsRod: 0, turnsBob: 0 };
const isClock = (id: string): id is Clock => id in PENDULUM_ENDS;
const limited = (params: PendulumParams) => (key: keyof typeof PENDULUM_LIMITS) => shmClamp(params[key], PENDULUM_LIMITS[key]);

function angularParts(params: PendulumParams) {
  const p = limited(params);
  const inertia = 0.5 * p("angularMass") * p("angularRadius") ** 2;
  const simple = pendulumPeriod(p("rodLength"));
  return { inertia, disc: SHM_TURN * Math.sqrt(inertia / p("angularKappa")), rod: simple * Math.sqrt(2 / 3), simple };
}

/** The stopwatch runs through the longest timing and a pause, then starts again. */
export const WATCH_END = 50;

function move(state: PendulumState, dt: number, params: PendulumParams): PendulumState {
  const { disc, rod, simple } = angularParts(params);
  return {
    t: Math.max(0, state.t + dt),
    swingT: shmClock(state.swingT, dt, PENDULUM_ENDS.swingT),
    dampT: shmClock(state.dampT, dt, PENDULUM_ENDS.dampT),
    watch: shmClock(state.watch, dt, WATCH_END),
    turnsForce: Math.max(0, state.turnsForce + dt * limited(params)("drivenRate")),
    turnsDisc: Math.max(0, state.turnsDisc + dt / disc),
    turnsRod: Math.max(0, state.turnsRod + dt / rod),
    turnsBob: Math.max(0, state.turnsBob + dt / simple),
  };
}

export const pendulumModel: SimulationModel<PendulumState, PendulumParams, PendulumResults> = {
  id: "pendulum",
  defaultParams: {
    swingLength: 0.8,
    swingMass: 0.2,
    swingStart: 12,
    swingWorld: "earth",
    measureLength: 0.9,
    measureCount: 20,
    measureWatch: "hand",
    dampAmp: 0.1,
    dampB: 0.4,
    dampMass: 1,
    dampK: 25,
    drivenForce: 0.2,
    drivenRate: 0.6,
    drivenB: 0.5,
    drivenK: 25,
    angularKappa: 0.08,
    angularMass: 1,
    angularRadius: 0.1,
    angularTwist: 60,
    rodLength: 0.6,
  },
  outputs: OUTPUTS,
  stateVariables: Object.keys(PENDULUM_ENDS),

  initialize: () => START,
  advance: (state, dt, params) => move(state, dt, params),
  step: (state, params, sign) => move(state, sign * 0.05, params),

  derive(state, params) {
    const p = limited(params);

    const [swingLength, swingMass, swingStart] = [p("swingLength"), p("swingMass"), p("swingStart")];
    const world = shmPick(SHM_WORLD_ORDER, params.swingWorld);
    const { g } = SHM_WORLDS[world];
    const swingFormula = pendulumPeriod(swingLength, g);
    const factor = shmWideFactor(swingStart * DEG);
    const swingAngle = shmPendulumAngle(swingStart * DEG, Math.sqrt(g / swingLength), state.swingT);

    const row = Math.min(MEASURE_LENGTHS.length - 1, Math.max(0, Math.round((p("measureLength") - 0.3) * 10)));
    const count = [1, 5, 20].includes(params.measureCount) ? params.measureCount : 20;
    const watch = shmPick(MEASURE_WATCH_ORDER, params.measureWatch);
    const total = measureTotal(row, count, watch);
    const slope = measureSlope(measurePoints(row, count, watch));
    const measureG = SHM_TURN ** 2 / slope;

    const [dampAmp, dampB, dampMass, dampK] = [p("dampAmp"), p("dampB"), p("dampMass"), p("dampK")];
    const gamma = dampB / (2 * dampMass);
    const share = Math.exp(-gamma * state.dampT);

    const [drivenForce, drivenRate, drivenB, drivenK] = [p("drivenForce"), p("drivenRate"), p("drivenB"), p("drivenK")];
    const natural = Math.sqrt(drivenK / DRIVEN_MASS) / SHM_TURN;
    const best = Math.sqrt(drivenK / DRIVEN_MASS - drivenB ** 2 / (2 * DRIVEN_MASS ** 2)) / SHM_TURN;
    const drivenAmp = drivenAmplitude(drivenForce, drivenRate, drivenB, drivenK);
    const w = SHM_TURN * drivenRate;

    const angular = angularParts(params);

    return {
      t: state.t,

      swingT: state.swingT,
      swingLength,
      swingMass,
      swingStart,
      swingWorld: SHM_WORLD_ORDER.indexOf(world),
      swingG: g,
      swingFormula,
      swingTrue: swingFormula * factor,
      swingExcess: 100 * (factor - 1),
      swingAngle,
      swingPull: shmTidy(swingMass * g * Math.sin(Math.abs(swingAngle))),
      swingLinear: shmTidy(swingMass * g * Math.abs(swingAngle)),
      swingFrequency: 1 / (swingFormula * factor),

      measureLength: MEASURE_LENGTHS[row]!,
      measureCount: count,
      measureWatch: MEASURE_WATCH_ORDER.indexOf(watch),
      measureRow: row,
      measureTotal: total,
      measurePeriod: total / count,
      measureSquare: (total / count) ** 2,
      measureSlope: slope,
      measureG,
      measureOff: 100 * (measureG / GRAV_SURFACE_G - 1),
      measureSingle: (SHM_TURN ** 2 * MEASURE_LENGTHS[row]!) / (total / count) ** 2,
      watch: state.watch,

      dampT: state.dampT,
      dampAmp,
      dampB,
      dampMass,
      dampK,
      dampX: shmTidy(dampedPlace(dampAmp, dampB, dampMass, dampK, state.dampT)),
      dampNow: dampAmp * share,
      dampShare: 100 * share,
      dampEnergy: 100 * share ** 2,
      dampHalf: dampB > 0 ? Math.LN2 / gamma : 0,
      dampPeriod: SHM_TURN / Math.sqrt(dampK / dampMass - gamma ** 2),
      dampFree: SHM_TURN * Math.sqrt(dampMass / dampK),

      drivenForce,
      drivenRate,
      drivenB,
      drivenK,
      drivenAmp,
      drivenNatural: natural,
      drivenBest: best,
      drivenPeak: drivenAmplitude(drivenForce, best, drivenB, drivenK),
      drivenLag: Math.atan2(w * drivenB, drivenK - DRIVEN_MASS * w * w),
      drivenGain: (drivenAmp * drivenK) / drivenForce,
      turnsForce: state.turnsForce,

      angularKappa: p("angularKappa"),
      angularMass: p("angularMass"),
      angularRadius: p("angularRadius"),
      angularTwist: p("angularTwist"),
      angularInertia: angular.inertia,
      angularPeriod: angular.disc,
      angularOmega: SHM_TURN / angular.disc,
      angularTorque: p("angularKappa") * p("angularTwist") * DEG,
      rodLength: p("rodLength"),
      rodPeriod: angular.rod,
      rodSimple: angular.simple,
      rodEqual: (2 / 3) * p("rodLength"),
      turnsDisc: state.turnsDisc,
      turnsRod: state.turnsRod,
      turnsBob: state.turnsBob,
    };
  },

  getVariable: (state, id) => (isClock(id) ? state[id] : undefined),
  setVariable: (state, id, value) => (isClock(id) ? { ...state, [id]: shmClamp(value, [0, PENDULUM_ENDS[id]]) } : state),
};
