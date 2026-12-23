// Ported from Lumen physics-engine (heatengine.ts: the bodies in contact and the four processes). Centum:
// - Every scene has controls of its own. In Lumen one gas and one starting temperature served every scene, and the volume slider
//   stayed live, without a word, in the process with a locked piston.
// - No gas goes above 600 K: a heater that stops there also stops the piston, and `stopped` says so. Lumen heated a gas to
//   1800 K with the heat capacity of a cool one.
// - `cold` marks a gas colder than any place on Earth, which an adiabatic expansion reaches easily.
// - Heat passes between the bodies at a rate that a real contact has, over minutes; both heat capacities can be chosen.
// - Two scenes are new: isotherm against adiabat with their slopes, and slow against free expansion.
import type { SimulationModel } from "@centum/lab";
import { GAS_ORDER, GAS_R, GASES, gasClamp, type GasKind, gasPick, gasTidy } from "./gas-constants";

/**
 * One mole of an ideal gas, taken from 10 L. Q is the heat given TO the gas and W the work done BY it: Q = ΔU + W, and
 * ΔU = nC_vΔT on every path.
 *   isothermal  W = nRT ln(V₂/V₁)
 *   adiabatic   PV^γ and TV^(γ−1) constant, Q = 0
 *   isobaric    W = P(V₂ − V₁), Q = nC_pΔT
 *   isochoric   W = 0
 * All four are slow (quasi-static). At the common start an adiabat is γ times as steep as an isotherm: −γP/V against −P/V.
 *
 * Contact: T = (C_A T_A + C_B T_B)/(C_A + C_B); the difference dies away as e^(−Kt(1/C_A + 1/C_B)).
 *
 * Free expansion into a vacuum behind insulation: Q = W = 0, so ΔU = 0, and for an ideal gas T is the same again. The gas is not
 * in equilibrium on the way, so it has no path on a P–V diagram, only two end states.
 */

/** Every gas starts from this volume, L. */
export const GASPROCESS_START = 10;
/** The heater goes no higher, K. */
export const GASPROCESS_HOTTEST = 600;
/** The coldest air measured at the ground on Earth, K (−89.2 °C, Vostok 1983). */
export const GASPROCESS_EARTH_COLD = 184;
/** Heat that crosses the contact each second for each kelvin of difference, W/K. */
export const GASPROCESS_CONTACT = 10;
/** Minutes that the bodies are followed. */
export const GASPROCESS_CONTACT_END = 5;
/** Bodies closer than this have reached one temperature, K. */
export const GASPROCESS_SETTLED = 0.5;
/** One second of Play is a quarter of a minute of contact. */
export const GASPROCESS_CONTACT_FAST = 15;
const PAUSE = 0.5;
const CLOCK = 3600;

export type GasProcess = "isothermal" | "adiabatic" | "isobaric" | "isochoric";
export const GASPROCESS_ORDER: readonly GasProcess[] = ["isothermal", "adiabatic", "isobaric", "isochoric"];

export const GASPROCESS_LIMITS = {
  startTemp: [250, 400],
  finalVolume: [7, 25],
  endTemp: [200, 600],
  compareTemp: [250, 400],
  compareVolume: [7, 25],
  bodyA: [280, 370],
  bodyB: [280, 370],
  capacityA: [200, 1000],
  capacityB: [200, 1000],
  freeTemp: [250, 400],
  freeVolume: [12, 25],
} as const satisfies Record<string, readonly [number, number]>;

export type GasprocessParams = { [K in keyof typeof GASPROCESS_LIMITS]: number } & {
  process: GasProcess;
  gas: GasKind;
  compareGas: GasKind;
};

export interface GasprocessState {
  /** Seconds of Play; it only moves the picture. */
  readonly t: number;
  /** Minutes in contact; it runs on a little past the end while the picture rests. */
  readonly contactTime: number;
}

export type GasprocessResults = {
  t: number;

  process: number;
  gas: number;
  gamma: number;
  /** kPa, L, K. */
  p1: number;
  v1: number;
  t1: number;
  p2: number;
  v2: number;
  t2: number;
  /** J. */
  work: number;
  heat: number;
  energy: number;
  /** 1 into the gas, −1 out of it, 0 none. */
  heatWay: number;
  /** 1 done by the gas, −1 done on it, 0 none. */
  workWay: number;
  /** 1 warmer, −1 cooler, 0 as warm as before. */
  energyWay: number;
  /** 1 when the heater reached its limit before the piston reached the volume asked for. */
  stopped: number;
  /** 1 when the gas ends colder than any place on Earth. */
  cold: number;

  compareGas: number;
  compareGamma: number;
  compareP1: number;
  compareT1: number;
  compareV2: number;
  isoPressure: number;
  adiaPressure: number;
  adiaTemp: number;
  isoWork: number;
  adiaWork: number;
  /** How much more work the gas does along the isotherm; never negative. */
  extraWork: number;
  /** Fall of the pressure for each litre at the start, kPa/L. */
  isoSlope: number;
  adiaSlope: number;

  bodyA: number;
  bodyB: number;
  capacityA: number;
  capacityB: number;
  contactTime: number;
  tempA: number;
  tempB: number;
  commonTemp: number;
  difference: number;
  /** kJ, always positive; `flow` has the direction. */
  passed: number;
  passedInAll: number;
  /** 1 from A to B, −1 from B to A, 0 no heat flows any more. */
  flow: number;
  settled: number;

  freeP1: number;
  freeP2: number;
  freeT: number;
  freeV2: number;
  slowWork: number;
  slowHeat: number;
  freeWork: number;
  freeHeat: number;
  freeEnergy: number;
  /** The least work that brings the gas back, J. */
  backWork: number;
};

const OUTPUTS = [
  "t",
  "process", "gas", "gamma", "p1", "v1", "t1", "p2", "v2", "t2", "work", "heat", "energy", "heatWay", "workWay", "energyWay", "stopped", "cold",
  "compareGas", "compareGamma", "compareP1", "compareT1", "compareV2", "isoPressure", "adiaPressure", "adiaTemp", "isoWork", "adiaWork", "extraWork", "isoSlope", "adiaSlope",
  "bodyA", "bodyB", "capacityA", "capacityB", "contactTime", "tempA", "tempB", "commonTemp", "difference", "passed", "passedInAll", "flow", "settled",
  "freeP1", "freeP2", "freeT", "freeV2", "slowWork", "slowHeat", "freeWork", "freeHeat", "freeEnergy", "backWork",
] as const satisfies readonly (keyof GasprocessResults)[];

/** Pressure of one mole, kPa. */
export const gasPressure = (kelvin: number, litres: number) => (GAS_R * kelvin) / litres;
const isothermalWork = (kelvin: number, v1: number, v2: number) => GAS_R * kelvin * Math.log(v2 / v1);

export interface GasEnd {
  v2: number;
  t2: number;
  p2: number;
  work: number;
  heat: number;
  energy: number;
  stopped: boolean;
}

/** One mole taken from 10 L at `t1` to the volume `wanted`, or with a locked piston to the temperature `endTemp`. */
export function gasProcessEnd(process: GasProcess, gas: GasKind, t1: number, wanted: number, endTemp: number): GasEnd {
  const { gamma, cv } = GASES[gas];
  const v1 = GASPROCESS_START;
  let v2 = wanted;
  let stopped = false;
  if (process === "isobaric") {
    const most = (v1 * GASPROCESS_HOTTEST) / t1;
    stopped = wanted > most + 1e-9;
    v2 = Math.min(wanted, most);
  } else if (process === "isochoric") v2 = v1;
  const t2 = process === "isothermal" ? t1 : process === "adiabatic" ? t1 * (v1 / v2) ** (gamma - 1) : process === "isobaric" ? (t1 * v2) / v1 : endTemp;
  const energy = cv * GAS_R * (t2 - t1);
  const work = process === "isothermal" ? isothermalWork(t1, v1, v2) : process === "adiabatic" ? -energy : process === "isobaric" ? gasPressure(t1, v1) * (v2 - v1) : 0;
  return { v2, t2, p2: gasPressure(t2, v2), work: gasTidy(work), heat: gasTidy(energy + work), energy: gasTidy(energy), stopped };
}

/** Pressure, kPa, at `v` litres on the isotherm (γ = 1) or adiabat through the starting point. */
export const gasCurve = (p1: number, exponent: number, v: number) => p1 * (GASPROCESS_START / v) ** exponent;

/**
 * Share of a process that Play shows: all of it at first and in a still picture; then it starts again, runs for `run` seconds and
 * rests.
 */
export function gasShare(clock: number, run = 4): number {
  const at = clock % (run + 2.5);
  return at < 0.5 ? 1 : Math.min(1, (at - 0.5) / run);
}

/** The two bodies after `minutes` in contact. */
export function gasContact(a: number, b: number, ca: number, cb: number, minutes: number) {
  const common = (ca * a + cb * b) / (ca + cb);
  const left = Math.exp(-GASPROCESS_CONTACT * (1 / ca + 1 / cb) * 60 * minutes);
  return { common, a: common + (a - common) * left, b: common + (b - common) * left };
}

export const gasprocessModel: SimulationModel<GasprocessState, GasprocessParams, GasprocessResults> = {
  id: "gasprocess",
  defaultParams: {
    process: "isothermal",
    gas: "mono",
    startTemp: 300,
    finalVolume: 20,
    endTemp: 450,
    compareGas: "mono",
    compareTemp: 360,
    compareVolume: 20,
    bodyA: 360,
    bodyB: 300,
    capacityA: 500,
    capacityB: 1000,
    freeTemp: 320,
    freeVolume: 25,
  },
  outputs: OUTPUTS,
  stateVariables: ["contactTime"],

  initialize() {
    return { t: 0, contactTime: 0.5 };
  },

  advance(state, dt) {
    const end = GASPROCESS_CONTACT_END + PAUSE;
    return { t: (state.t + dt) % CLOCK, contactTime: state.contactTime >= end ? 0 : Math.min(end, state.contactTime + (dt * GASPROCESS_CONTACT_FAST) / 60) };
  },

  step(state, _params, sign) {
    return { t: Math.max(0, Math.round(state.t * 4) / 4 + sign * 0.25), contactTime: gasClamp(Math.round(state.contactTime * 10) / 10 + sign * 0.1, [0, GASPROCESS_CONTACT_END]) };
  },

  derive(state, params) {
    const p = (key: keyof typeof GASPROCESS_LIMITS) => gasClamp(params[key], GASPROCESS_LIMITS[key]);

    // One process.
    const process = gasPick(GASPROCESS_ORDER, params.process);
    const gas = gasPick(GAS_ORDER, params.gas);
    const t1 = p("startTemp");
    const end = gasProcessEnd(process, gas, t1, p("finalVolume"), p("endTemp"));

    // Isotherm and adiabat.
    const compareGas = gasPick(GAS_ORDER, params.compareGas);
    const { gamma } = GASES[compareGas];
    const [compareT1, compareV2] = [p("compareTemp"), p("compareVolume")];
    const compareP1 = gasPressure(compareT1, GASPROCESS_START);
    const iso = gasProcessEnd("isothermal", compareGas, compareT1, compareV2, 0);
    const adia = gasProcessEnd("adiabatic", compareGas, compareT1, compareV2, 0);

    // Contact.
    const [bodyA, bodyB, capacityA, capacityB] = [p("bodyA"), p("bodyB"), p("capacityA"), p("capacityB")];
    const contactTime = gasClamp(state.contactTime, [0, GASPROCESS_CONTACT_END]);
    const now = gasContact(bodyA, bodyB, capacityA, capacityB, contactTime);
    const difference = gasTidy(Math.abs(now.a - now.b));
    const settled = difference < GASPROCESS_SETTLED;

    // Slow and free expansion.
    const [freeT, freeV2] = [p("freeTemp"), p("freeVolume")];
    const slow = gasTidy(isothermalWork(freeT, GASPROCESS_START, freeV2));

    return {
      t: Math.max(0, state.t),

      process: GASPROCESS_ORDER.indexOf(process),
      gas: GAS_ORDER.indexOf(gas),
      gamma: GASES[gas].gamma,
      p1: gasPressure(t1, GASPROCESS_START),
      v1: GASPROCESS_START,
      t1,
      p2: end.p2,
      v2: end.v2,
      t2: gasTidy(end.t2),
      work: end.work,
      heat: end.heat,
      energy: end.energy,
      heatWay: Math.sign(end.heat) || 0,
      workWay: Math.sign(end.work) || 0,
      energyWay: Math.sign(end.energy) || 0,
      stopped: end.stopped ? 1 : 0,
      cold: end.t2 < GASPROCESS_EARTH_COLD ? 1 : 0,

      compareGas: GAS_ORDER.indexOf(compareGas),
      compareGamma: gamma,
      compareP1,
      compareT1,
      compareV2,
      isoPressure: iso.p2,
      adiaPressure: adia.p2,
      adiaTemp: gasTidy(adia.t2),
      isoWork: iso.work,
      adiaWork: adia.work,
      extraWork: gasTidy(iso.work - adia.work),
      isoSlope: gasTidy(compareP1 / GASPROCESS_START),
      adiaSlope: gasTidy((gamma * compareP1) / GASPROCESS_START),

      bodyA,
      bodyB,
      capacityA,
      capacityB,
      contactTime,
      tempA: now.a,
      tempB: now.b,
      commonTemp: gasTidy(now.common),
      difference,
      passed: gasTidy((capacityA * Math.abs(bodyA - now.a)) / 1000),
      passedInAll: gasTidy((capacityA * Math.abs(bodyA - now.common)) / 1000),
      flow: settled ? 0 : Math.sign(bodyA - bodyB),
      settled: settled ? 1 : 0,

      freeP1: gasPressure(freeT, GASPROCESS_START),
      freeP2: gasPressure(freeT, freeV2),
      freeT,
      freeV2,
      slowWork: slow,
      slowHeat: slow,
      freeWork: 0,
      freeHeat: 0,
      freeEnergy: 0,
      backWork: slow,
    };
  },

  getVariable(state, id) {
    return id === "contactTime" ? Math.min(state.contactTime, GASPROCESS_CONTACT_END) : undefined;
  },

  setVariable(state, id, value) {
    return id === "contactTime" ? { ...state, contactTime: gasClamp(value, [0, GASPROCESS_CONTACT_END]) } : state;
  },
};
