// Ported from Lumen physics-engine (heatflow.ts). Centum:
// - Every scene has controls of its own (Lumen shared the rod's ends, length and area with the slabs).
// - The bar and the strip start at 20 °C and stay between 0 and 100 °C, where the table's coefficients hold (Lumen warmed a bar
//   by 200 K). The strip bends by the true amount. Lead, whose coefficient the textbook misprints.
// - Rod and slabs stay between 0 and 100 °C (Lumen held wood at 300 °C) and carry heat either way. The slabs are walls, with
//   concrete, insulating brick and glass wool; Lumen's "side by side" heat for slabs of unequal thickness is gone.
// - Radiation on absolute scales; Lumen scaled each spectrum to its own peak, so a hot and a cold body looked equally bright.
// - The cup stands in the wind of a fan, where Newton's law of cooling holds for large differences too, and the lab says when
//   it would not hold in still air. Lumen used the law for any difference and said nothing.
// - After an hour of cooling the clock waits and starts again.
import type { SimulationModel } from "@centum/lab";
import { HEAT_BAR_ORDER, HEAT_BARS, HEAT_CONDUCTOR_ORDER, HEAT_CONDUCTORS, HEAT_SIGMA, HEAT_WIEN, HEAT_ZERO_CELSIUS, heatWaterDensity, type HeatBarId, type HeatConductorId } from "./heat-constants";

/**
 * Scales: F = 9C/5 + 32, K = C + 273.15.
 *
 * Bar: ΔL = αLΔT; the area grows by 2α and the volume by 3α for each kelvin. Strip: brass on steel, equally thick and taken as
 * equally stiff, so its curvature is 3(α₁ − α₂)ΔT/2h for a total thickness h.
 *
 * Water: density from a fit to measurements; volume of 1 kg = 1/ρ.
 *
 * Rod: H = kA(T₁ − T₂)/L in the steady state, with no loss from the sides; R = L/kA. Slabs in series carry the same H; their
 * resistances add, and the joint is at T₁ − HR_A.
 *
 * Breeze: the warmer side has the rising air, and the wind near the ground blows towards it.
 *
 * Radiation: a grey body radiates eσT⁴ from each square metre, and its spectrum is highest at b/T.
 *
 * Cooling: −dT/dt = k(T − T_s), so the excess falls as e^(−kt).
 */

/** Temperature of the bar and the strip at the start, °C. */
export const HEATFLOW_BAR_START = 20;
/** The brass and steel strip: length and total thickness, m. */
export const HEATFLOW_STRIP = { length: 0.2, thickness: 0.0005 } as const;
/** Where water is densest, °C. */
export const HEATFLOW_DENSEST = 3.98;
/** K. */
export const HEATFLOW_SURROUNDINGS = 300;
/** The visible band, µm. */
export const HEATFLOW_VISIBLE: readonly [number, number] = [0.38, 0.75];
/** Minutes that the cup is followed; one minute passes in one second of Play. */
export const HEATFLOW_COOL_END = 60;
/** In still air Newton's law is fair up to about this excess, K. */
export const HEATFLOW_STILL_LIMIT = 30;
const PAUSE = 3;
const CLOCK = 3600;

export const HEATFLOW_LIMITS = {
  celsius: [-273, 300],
  barLength: [1, 100],
  deltaT: [-20, 80],
  waterTemp: [0, 20],
  rodLeft: [0, 100],
  rodRight: [0, 100],
  rodLength: [0.1, 1],
  rodArea: [1, 20],
  thickA: [1, 30],
  thickB: [1, 30],
  slabLeft: [0, 100],
  slabRight: [0, 100],
  slabArea: [0.01, 1],
  bodyTemp: [300, 10000],
  emissivity: [0.05, 1],
  startTemp: [45, 80],
  roomTemp: [10, 40],
  coolingConstant: [0.01, 0.1],
} as const satisfies Record<string, readonly [number, number]>;

export type HeatflowParams = { [K in keyof typeof HEATFLOW_LIMITS]: number } & {
  barMaterial: HeatBarId;
  rodMaterial: HeatConductorId;
  slabA: HeatConductorId;
  slabB: HeatConductorId;
  daytime: "day" | "night";
};

export interface HeatflowState {
  /** Seconds of Play; it only moves the picture. */
  readonly t: number;
  /** Minutes since the cup was put in the wind; it runs on a little past the hour while the picture rests. */
  readonly coolTime: number;
}

export type HeatflowResults = {
  t: number;

  celsius: number;
  fahrenheit: number;
  kelvin: number;

  barMaterial: number;
  /** Per K, and in 10⁻⁵ per K. */
  alpha: number;
  alphaShown: number;
  barLength: number;
  deltaT: number;
  /** °C. */
  barTemp: number;
  /** m and mm. */
  growth: number;
  growthMm: number;
  newLength: number;
  lengthPercent: number;
  areaPercent: number;
  volumePercent: number;
  /** How much more a metre of brass grows than a metre of steel, mm. */
  mismatch: number;
  /** Angle that the strip turns through, rad; positive towards the steel. */
  stripTurn: number;
  /** Sideways movement of its free end, mm. */
  tipShift: number;
  /** 1 towards the steel, −1 towards the brass, 0 straight. */
  curl: number;

  waterTemp: number;
  /** kg/m³. */
  waterDensity: number;
  /** cm³ in 1 kg, and how much more than at the densest. */
  waterVolume: number;
  extraVolume: number;
  /** What warming does: −1 shrinks, 0 at the densest, 1 expands. */
  waterTrend: number;

  rodMaterial: number;
  rodK: number;
  rodLeft: number;
  rodRight: number;
  /** K. */
  rodDrop: number;
  rodLength: number;
  /** cm² and m². */
  rodArea: number;
  rodAreaM2: number;
  /** W, positive from left to right. */
  rodHeat: number;
  /** K/m. */
  gradient: number;
  /** K/W. */
  rodResistance: number;
  rodMiddle: number;

  slabA: number;
  slabB: number;
  kA: number;
  kB: number;
  /** cm. */
  thickA: number;
  thickB: number;
  slabLeft: number;
  slabRight: number;
  slabDrop: number;
  slabArea: number;
  resistanceA: number;
  resistanceB: number;
  resistance: number;
  slabHeat: number;
  jointTemp: number;
  dropA: number;
  dropB: number;
  /** W through slab A with no slab B. */
  aloneHeat: number;
  /** How much of that slab B keeps back, %. */
  cut: number;

  daytime: number;
  /** 1 land, 0 sea. */
  warmerLand: number;
  /** 1 sea breeze, −1 land breeze. */
  breeze: number;

  bodyTemp: number;
  emissivity: number;
  /** W/m². */
  radiated: number;
  netRadiated: number;
  /** Compared with the same body at 300 K. */
  timesRoom: number;
  /** µm. */
  peakWavelength: number;
  /** 0 infrared, 1 visible, 2 ultraviolet. */
  peakBand: number;
  glow: number;

  startTemp: number;
  roomTemp: number;
  /** Per minute. */
  coolingConstant: number;
  coolTime: number;
  coolTemp: number;
  /** K. */
  excess: number;
  lnExcess: number;
  /** K per minute. */
  coolingRate: number;
  halfTime: number;
  /** 1 when the law would be fair without the fan as well. */
  stillAir: number;
};

const OUTPUTS = [
  "t",
  "celsius", "fahrenheit", "kelvin",
  "barMaterial", "alpha", "alphaShown", "barLength", "deltaT", "barTemp", "growth", "growthMm", "newLength", "lengthPercent", "areaPercent", "volumePercent", "mismatch", "stripTurn", "tipShift", "curl",
  "waterTemp", "waterDensity", "waterVolume", "extraVolume", "waterTrend",
  "rodMaterial", "rodK", "rodLeft", "rodRight", "rodDrop", "rodLength", "rodArea", "rodAreaM2", "rodHeat", "gradient", "rodResistance", "rodMiddle",
  "slabA", "slabB", "kA", "kB", "thickA", "thickB", "slabLeft", "slabRight", "slabDrop", "slabArea", "resistanceA", "resistanceB", "resistance", "slabHeat", "jointTemp", "dropA", "dropB", "aloneHeat", "cut",
  "daytime", "warmerLand", "breeze",
  "bodyTemp", "emissivity", "radiated", "netRadiated", "timesRoom", "peakWavelength", "peakBand", "glow",
  "startTemp", "roomTemp", "coolingConstant", "coolTime", "coolTemp", "excess", "lnExcess", "coolingRate", "halfTime", "stillAir",
] as const satisfies readonly (keyof HeatflowResults)[];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
/** Whole results come out whole, and −0 as 0. */
const tidy = (v: number) => (Math.abs(v) < 1e-12 ? 0 : Number(v.toPrecision(13)));
const pickOf = <T extends string>(order: readonly T[], id: T): T => (order.includes(id) ? id : order[0]!);

/**
 * What a black body gives out per square metre and per µm of wavelength, W/(m² µm): Planck's law, 2πhc²/λ⁵(e^(hc/λk_BT) − 1).
 */
export function heatflowSpectrum(um: number, kelvin: number): number {
  const c1 = 3.7418e8; // 2πhc², W µm⁴/m²
  const c2 = 14387.8; // hc/k_B, µm K
  const x = c2 / (um * kelvin);
  return x > 600 ? 0 : c1 / (um ** 5 * Math.expm1(x));
}

/** 0 no visible glow, 1 dull red, 2 orange, 3 yellow-white, 4 white, 5 bluish white. */
export function heatflowGlow(kelvin: number): number {
  return [800, 1100, 1500, 3500, 7000].filter((limit) => kelvin >= limit).length;
}

/** Temperature after `minutes`. */
export const heatflowCooling = (start: number, room: number, k: number, minutes: number) => room + (start - room) * Math.exp(-k * minutes);

export const heatflowModel: SimulationModel<HeatflowState, HeatflowParams, HeatflowResults> = {
  id: "heatflow",
  defaultParams: {
    celsius: 37,
    barMaterial: "steel",
    barLength: 10,
    deltaT: 40,
    waterTemp: 10,
    rodMaterial: "copper",
    rodLeft: 100,
    rodRight: 0,
    rodLength: 0.5,
    rodArea: 4,
    slabA: "concrete",
    slabB: "wool",
    thickA: 15,
    thickB: 5,
    slabLeft: 45,
    slabRight: 25,
    slabArea: 1,
    daytime: "day",
    bodyTemp: 2900,
    emissivity: 1,
    startTemp: 80,
    roomTemp: 25,
    coolingConstant: 0.05,
  },
  outputs: OUTPUTS,
  stateVariables: ["coolTime"],

  initialize() {
    return { t: 0, coolTime: 10 };
  },

  advance(state, dt) {
    const end = HEATFLOW_COOL_END + PAUSE;
    return { t: (state.t + dt) % CLOCK, coolTime: state.coolTime >= end ? 0 : Math.min(end, state.coolTime + dt) };
  },

  step(state, _params, sign) {
    return { t: Math.max(0, Math.round(state.t * 4) / 4 + sign * 0.25), coolTime: clamp(Math.round(state.coolTime) + sign, 0, HEATFLOW_COOL_END) };
  },

  derive(state, params) {
    const p = (key: keyof typeof HEATFLOW_LIMITS) => clamp(params[key], HEATFLOW_LIMITS[key][0], HEATFLOW_LIMITS[key][1]);
    const celsius = p("celsius");

    // Bar and strip.
    const barId = pickOf(HEAT_BAR_ORDER, params.barMaterial);
    const { alpha } = HEAT_BARS[barId];
    const [barLength, deltaT] = [p("barLength"), p("deltaT")];
    const strain = alpha * deltaT;
    const mismatch = (HEAT_BARS.brass.alpha - HEAT_BARS.steel.alpha) * deltaT;
    const curvature = (1.5 * mismatch) / HEATFLOW_STRIP.thickness;
    const turn = curvature * HEATFLOW_STRIP.length;

    // Water.
    const waterTemp = p("waterTemp");
    const density = heatWaterDensity(waterTemp);
    const past = waterTemp - HEATFLOW_DENSEST;

    // Rod.
    const rodId = pickOf(HEAT_CONDUCTOR_ORDER, params.rodMaterial);
    const rodK = HEAT_CONDUCTORS[rodId].k;
    const [rodLeft, rodRight, rodLength, rodArea] = [p("rodLeft"), p("rodRight"), p("rodLength"), p("rodArea")];
    const rodAreaM2 = tidy(rodArea * 1e-4);
    const rodDrop = rodLeft - rodRight;

    // Slabs.
    const [idA, idB] = [pickOf(HEAT_CONDUCTOR_ORDER, params.slabA), pickOf(HEAT_CONDUCTOR_ORDER, params.slabB)];
    const [kA, kB] = [HEAT_CONDUCTORS[idA].k, HEAT_CONDUCTORS[idB].k];
    const [thickA, thickB, slabLeft, slabRight, slabArea] = [p("thickA"), p("thickB"), p("slabLeft"), p("slabRight"), p("slabArea")];
    const resistanceA = tidy(thickA / 100 / (kA * slabArea));
    const resistanceB = tidy(thickB / 100 / (kB * slabArea));
    const slabDrop = slabLeft - slabRight;
    const slabHeat = slabDrop / (resistanceA + resistanceB);

    const day = params.daytime !== "night";

    // Radiation.
    const [bodyTemp, emissivity] = [p("bodyTemp"), p("emissivity")];
    const peak = (HEAT_WIEN / bodyTemp) * 1e6;

    // Cooling.
    const [startTemp, roomTemp, k] = [p("startTemp"), p("roomTemp"), p("coolingConstant")];
    const coolTime = clamp(state.coolTime, 0, HEATFLOW_COOL_END);
    const coolTemp = heatflowCooling(startTemp, roomTemp, k, coolTime);
    const excess = coolTemp - roomTemp;

    return {
      t: Math.max(0, state.t),

      celsius,
      fahrenheit: tidy((9 * celsius) / 5 + 32),
      kelvin: tidy(celsius + HEAT_ZERO_CELSIUS),

      barMaterial: HEAT_BAR_ORDER.indexOf(barId),
      alpha,
      alphaShown: tidy(alpha * 1e5),
      barLength,
      deltaT,
      barTemp: HEATFLOW_BAR_START + deltaT,
      growth: tidy(barLength * strain),
      growthMm: tidy(barLength * strain * 1000),
      newLength: barLength * (1 + strain),
      lengthPercent: tidy(strain * 100),
      areaPercent: tidy(strain * 200),
      volumePercent: tidy(strain * 300),
      mismatch: tidy(mismatch * 1000),
      stripTurn: tidy(turn),
      tipShift: turn === 0 ? 0 : tidy(((1 - Math.cos(turn)) / Math.abs(curvature)) * 1000),
      curl: Math.sign(deltaT) || 0,

      waterTemp,
      waterDensity: density,
      waterVolume: 1e6 / density,
      extraVolume: tidy(1e6 / density - 1e6 / heatWaterDensity(HEATFLOW_DENSEST)),
      waterTrend: Math.abs(past) < 0.1 ? 0 : Math.sign(past),

      rodMaterial: HEAT_CONDUCTOR_ORDER.indexOf(rodId),
      rodK,
      rodLeft,
      rodRight,
      rodDrop: tidy(rodDrop),
      rodLength,
      rodArea,
      rodAreaM2,
      rodHeat: tidy((rodK * rodAreaM2 * rodDrop) / rodLength),
      gradient: tidy(rodDrop / rodLength),
      rodResistance: tidy(rodLength / (rodK * rodAreaM2)),
      rodMiddle: (rodLeft + rodRight) / 2,

      slabA: HEAT_CONDUCTOR_ORDER.indexOf(idA),
      slabB: HEAT_CONDUCTOR_ORDER.indexOf(idB),
      kA,
      kB,
      thickA,
      thickB,
      slabLeft,
      slabRight,
      slabDrop: tidy(slabDrop),
      slabArea,
      resistanceA,
      resistanceB,
      resistance: tidy(resistanceA + resistanceB),
      slabHeat: tidy(slabHeat),
      jointTemp: tidy(slabLeft - slabHeat * resistanceA),
      dropA: tidy(slabHeat * resistanceA),
      dropB: tidy(slabHeat * resistanceB),
      aloneHeat: tidy(slabDrop / resistanceA),
      cut: tidy((100 * resistanceB) / (resistanceA + resistanceB)),

      daytime: day ? 0 : 1,
      warmerLand: day ? 1 : 0,
      breeze: day ? 1 : -1,

      bodyTemp,
      emissivity,
      radiated: tidy(HEAT_SIGMA * emissivity * bodyTemp ** 4),
      netRadiated: tidy(HEAT_SIGMA * emissivity * (bodyTemp ** 4 - HEATFLOW_SURROUNDINGS ** 4)),
      timesRoom: tidy((bodyTemp / HEATFLOW_SURROUNDINGS) ** 4),
      peakWavelength: tidy(peak),
      peakBand: peak > HEATFLOW_VISIBLE[1] ? 0 : peak >= HEATFLOW_VISIBLE[0] ? 1 : 2,
      glow: heatflowGlow(bodyTemp),

      startTemp,
      roomTemp,
      coolingConstant: k,
      coolTime,
      coolTemp,
      excess,
      lnExcess: Math.log(excess),
      coolingRate: k * excess,
      halfTime: Math.LN2 / k,
      stillAir: excess <= HEATFLOW_STILL_LIMIT ? 1 : 0,
    };
  },

  getVariable(state, id) {
    return id === "coolTime" ? Math.min(state.coolTime, HEATFLOW_COOL_END) : undefined;
  },

  setVariable(state, id, value) {
    return id === "coolTime" ? { ...state, coolTime: clamp(value, 0, HEATFLOW_COOL_END) } : state;
  },
};
