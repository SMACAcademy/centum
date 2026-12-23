// Ported from Lumen physics-engine (thermal.ts). Centum:
// - A second scene, the method of mixtures: a hot solid in the water of a copper calorimeter.
// - Values of the textbook's tables, with water, mercury and lead. Ethanol went (no sure value for the solid; Lumen gave the
//   solid and the liquid the same specific heat) and so did iron, whose vapour had the solid's value.
// - An ordinary heater of 200 to 2000 W with the time speeded up 20 times. Lumen's heater gave 10 kW.
// - Heat is in kJ all through, the unit that is shown.
// - When a run is over Play waits three seconds and starts it again. Heat beyond the end of a run is reported as not used.
import type { SimulationModel } from "@centum/lab";
import { HEAT_COPPER, HEAT_SOLID_ORDER, HEAT_SOLIDS, HEAT_SUBSTANCE_ORDER, HEAT_SUBSTANCES, HEAT_WATER, type HeatSolidId, type HeatSubstanceId } from "./heat-constants";

/**
 * Curve: heat goes into a substance at 1 atm. ΔT = Q/ms while it stays in one state; Q = mL at a steady temperature while it
 * melts or boils. The flat parts are what that sum gives.
 *
 * Mix: m₁s₁(T₁ − T) = (m₂s₂ + m₃s₃)(T − T₂). No heat leaves; the solid is at one temperature all through, and so are the water
 * and its cup. Against the heat that has passed both temperatures are straight lines, and they meet at T.
 */

/** Seconds of heating in one second of Play. */
export const THERMAL_FAST = 20;
/** Seconds that a finished run stays on view. */
export const THERMAL_PAUSE = 3;
/** A run starts this far below the melting point and ends this far above the boiling point, K. */
export const THERMAL_BELOW = 20;
export const THERMAL_ABOVE = 100;
/** Seconds of Play for the mixing, and how far it has gone in the first picture. */
export const THERMAL_MIX_PLAY = { run: 8, headStart: 1 } as const;
const CLOCK = 3600;

export const THERMAL_PHASE = { solid: 0, melting: 1, liquid: 2, boiling: 3, gas: 4 } as const;

export const THERMAL_LIMITS = {
  mass: [0.05, 0.2],
  power: [200, 2000],
  solidMass: [0.05, 0.3],
  solidTemp: [50, 100],
  waterMass: [0.1, 0.5],
  waterTemp: [5, 40],
  cupMass: [0, 0.2],
} as const satisfies Record<string, readonly [number, number]>;
/** The heat slider, kJ: a little more than 0.2 kg of water needs. */
export const THERMAL_HEAT_MAX = 660;

export type ThermalParams = {
  substance: HeatSubstanceId;
  /** kg. */
  mass: number;
  /** W. */
  power: number;
  mixSolid: HeatSolidId;
  solidMass: number;
  /** °C. */
  solidTemp: number;
  waterMass: number;
  waterTemp: number;
  /** Mass of the copper calorimeter with its stirrer, kg. */
  cupMass: number;
};

export interface ThermalState {
  /** Seconds of Play. */
  readonly t: number;
  /** Heat put in, kJ. It may be more than the run uses. */
  readonly heat: number;
}

export type ThermalResults = {
  t: number;

  substance: number;
  mass: number;
  power: number;
  /** Heat used so far, kJ. */
  heat: number;
  /** °C. */
  temperature: number;
  phase: number;
  changing: number;
  /** 0 to 100. */
  meltedPercent: number;
  boiledPercent: number;
  /** Minutes at this power. */
  minutes: number;
  meltingPoint: number;
  boilingPoint: number;
  startTemperature: number;
  /** J/(kg K); 0 while the state changes. */
  specificHeat: number;
  /** J/kg. */
  latentFusion: number;
  latentVaporisation: number;
  /** Running totals, kJ. */
  heatToMelting: number;
  heatMelted: number;
  heatToBoiling: number;
  heatBoiled: number;
  totalHeat: number;
  /** kJ. */
  meltingHeat: number;
  warmingHeat: number;
  boilingHeat: number;
  /** 1 when the run is over. */
  done: number;

  mixSolid: number;
  solidHeat: number;
  solidMass: number;
  solidTemp: number;
  waterMass: number;
  waterTemp: number;
  cupMass: number;
  /** J/K. */
  solidCapacity: number;
  waterCapacity: number;
  finalTemp: number;
  /** K. */
  solidFall: number;
  waterRise: number;
  /** kJ. */
  heatLost: number;
  heatToWater: number;
  heatToCup: number;
  /** The mixing now. */
  passedHeat: number;
  solidNow: number;
  waterNow: number;
  settled: number;
};

const OUTPUTS = [
  "t",
  "substance", "mass", "power", "heat", "temperature", "phase", "changing", "meltedPercent", "boiledPercent", "minutes", "meltingPoint", "boilingPoint", "startTemperature",
  "specificHeat", "latentFusion", "latentVaporisation", "heatToMelting", "heatMelted", "heatToBoiling", "heatBoiled", "totalHeat", "meltingHeat", "warmingHeat", "boilingHeat", "done",
  "mixSolid", "solidHeat", "solidMass", "solidTemp", "waterMass", "waterTemp", "cupMass", "solidCapacity", "waterCapacity", "finalTemp", "solidFall", "waterRise",
  "heatLost", "heatToWater", "heatToCup", "passedHeat", "solidNow", "waterNow", "settled",
] as const satisfies readonly (keyof ThermalResults)[];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
const tidy = (v: number) => (Math.abs(v) < 1e-12 ? 0 : Number(v.toPrecision(13)));
const pickOf = <T extends string>(order: readonly T[], id: T): T => (order.includes(id) ? id : order[0]!);

/** The corners of a heating curve as running totals of heat, kJ, for `mass` kg. */
export function thermalMarks(id: HeatSubstanceId, mass: number) {
  const s = HEAT_SUBSTANCES[id];
  const kilo = mass / 1000;
  const toMelting = kilo * s.solid * THERMAL_BELOW;
  const melted = toMelting + kilo * s.fusion;
  const toBoiling = melted + kilo * s.liquid * (s.boils - s.melts);
  const boiled = toBoiling + kilo * s.vaporisation;
  return { toMelting, melted, toBoiling, boiled, total: boiled + kilo * s.gas * THERMAL_ABOVE };
}

/** The same corners as points (heat in kJ, temperature in °C). */
export function thermalCorners(id: HeatSubstanceId, mass: number): [number, number][] {
  const s = HEAT_SUBSTANCES[id];
  const m = thermalMarks(id, mass);
  return [[0, s.melts - THERMAL_BELOW], [m.toMelting, s.melts], [m.melted, s.melts], [m.toBoiling, s.boils], [m.boiled, s.boils], [m.total, s.boils + THERMAL_ABOVE]];
}

/** Temperature, °C, and state after `heat` kJ. */
export function thermalAfter(id: HeatSubstanceId, mass: number, heat: number): { temperature: number; phase: number } {
  const s = HEAT_SUBSTANCES[id];
  const m = thermalMarks(id, mass);
  const rise = (from: number, c: number) => (1000 * (heat - from)) / (mass * c);
  if (heat < m.toMelting) return { temperature: s.melts - THERMAL_BELOW + rise(0, s.solid), phase: THERMAL_PHASE.solid };
  if (heat < m.melted) return { temperature: s.melts, phase: THERMAL_PHASE.melting };
  if (heat < m.toBoiling) return { temperature: s.melts + rise(m.melted, s.liquid), phase: THERMAL_PHASE.liquid };
  if (heat < m.boiled) return { temperature: s.boils, phase: THERMAL_PHASE.boiling };
  return { temperature: s.boils + rise(m.boiled, s.gas), phase: THERMAL_PHASE.gas };
}

/** Share of the heat that has passed after `play` seconds of Play: fast at first, then slowly, then all of it for a while. */
export function thermalShare(play: number): number {
  const { run, headStart } = THERMAL_MIX_PLAY;
  const at = (play + headStart) % (run + THERMAL_PAUSE);
  return at >= run ? 1 : (1 - Math.exp((-4 * at) / run)) / (1 - Math.exp(-4));
}

const runOf = (params: ThermalParams) => {
  const id = pickOf(HEAT_SUBSTANCE_ORDER, params.substance);
  const mass = clamp(params.mass, ...THERMAL_LIMITS.mass);
  return { id, mass, power: clamp(params.power, ...THERMAL_LIMITS.power), marks: thermalMarks(id, mass) };
};

export const thermalModel: SimulationModel<ThermalState, ThermalParams, ThermalResults> = {
  id: "thermal",
  defaultParams: {
    substance: "water",
    mass: 0.15,
    power: 1000,
    mixSolid: "aluminium",
    solidMass: 0.2,
    solidTemp: 100,
    waterMass: 0.2,
    waterTemp: 25,
    cupMass: 0.1,
  },
  outputs: OUTPUTS,
  stateVariables: ["heat"],

  /** Half of the ice has melted in the first picture. */
  initialize() {
    return { t: 0, heat: 31 };
  },

  advance(state, dt, params) {
    const { power, marks } = runOf(params);
    const perSecond = (power * THERMAL_FAST) / 1000;
    const end = marks.total + THERMAL_PAUSE * perSecond;
    return { t: (state.t + dt) % CLOCK, heat: state.heat >= end ? 0 : Math.min(end, state.heat + perSecond * dt) };
  },

  /** A step is a twentieth of the run, and a quarter of a second of the mixing. */
  step(state, params, sign) {
    const { total } = runOf(params).marks;
    return { t: Math.max(0, Math.round(state.t * 4) / 4 + sign * 0.25), heat: clamp(Math.min(total, state.heat) + (sign * total) / 20, 0, total) };
  },

  derive(state, params) {
    const { id, mass, power, marks } = runOf(params);
    const s = HEAT_SUBSTANCES[id];
    const heat = clamp(state.heat, 0, marks.total);
    const { temperature, phase } = thermalAfter(id, mass, heat);
    const percent = (from: number, to: number) => tidy(100 * clamp((heat - from) / (to - from), 0, 1));

    const solidId = pickOf(HEAT_SOLID_ORDER, params.mixSolid);
    const p = (key: keyof typeof THERMAL_LIMITS) => clamp(params[key], THERMAL_LIMITS[key][0], THERMAL_LIMITS[key][1]);
    const [solidMass, solidTemp, waterMass, waterTemp, cupMass] = [p("solidMass"), p("solidTemp"), p("waterMass"), p("waterTemp"), p("cupMass")];
    const solidCapacity = tidy(solidMass * HEAT_SOLIDS[solidId].heat);
    const waterCapacity = tidy(waterMass * HEAT_WATER + cupMass * HEAT_COPPER);
    const finalTemp = (solidCapacity * solidTemp + waterCapacity * waterTemp) / (solidCapacity + waterCapacity);
    const heatLost = (solidCapacity * (solidTemp - finalTemp)) / 1000;
    const passedHeat = heatLost * thermalShare(Math.max(0, state.t));

    return {
      t: state.t,

      substance: HEAT_SUBSTANCE_ORDER.indexOf(id),
      mass,
      power,
      heat,
      temperature: tidy(temperature),
      phase,
      changing: phase === THERMAL_PHASE.melting || phase === THERMAL_PHASE.boiling ? 1 : 0,
      meltedPercent: percent(marks.toMelting, marks.melted),
      boiledPercent: percent(marks.toBoiling, marks.boiled),
      minutes: (1000 * heat) / power / 60,
      meltingPoint: s.melts,
      boilingPoint: s.boils,
      startTemperature: s.melts - THERMAL_BELOW,
      specificHeat: phase === THERMAL_PHASE.solid ? s.solid : phase === THERMAL_PHASE.liquid ? s.liquid : phase === THERMAL_PHASE.gas ? s.gas : 0,
      latentFusion: s.fusion,
      latentVaporisation: s.vaporisation,
      heatToMelting: marks.toMelting,
      heatMelted: marks.melted,
      heatToBoiling: marks.toBoiling,
      heatBoiled: marks.boiled,
      totalHeat: marks.total,
      meltingHeat: tidy(marks.melted - marks.toMelting),
      warmingHeat: tidy(marks.toBoiling - marks.melted),
      boilingHeat: tidy(marks.boiled - marks.toBoiling),
      done: heat >= marks.total ? 1 : 0,

      mixSolid: HEAT_SOLID_ORDER.indexOf(solidId),
      solidHeat: HEAT_SOLIDS[solidId].heat,
      solidMass,
      solidTemp,
      waterMass,
      waterTemp,
      cupMass,
      solidCapacity,
      waterCapacity,
      finalTemp,
      solidFall: solidTemp - finalTemp,
      waterRise: finalTemp - waterTemp,
      heatLost,
      heatToWater: (waterMass * HEAT_WATER * (finalTemp - waterTemp)) / 1000,
      heatToCup: (cupMass * HEAT_COPPER * (finalTemp - waterTemp)) / 1000,
      passedHeat,
      solidNow: solidTemp - (1000 * passedHeat) / solidCapacity,
      waterNow: waterTemp + (1000 * passedHeat) / waterCapacity,
      settled: passedHeat >= heatLost ? 1 : 0,
    };
  },

  getVariable(state, id) {
    return id === "heat" ? Math.min(state.heat, THERMAL_HEAT_MAX) : undefined;
  },

  setVariable(state, id, value) {
    return id === "heat" ? { ...state, heat: clamp(value, 0, THERMAL_HEAT_MAX) } : state;
  },
};
