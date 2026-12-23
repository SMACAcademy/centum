// Ported from Lumen physics-engine (heatengine.ts: the two cycles). Centum:
// - Cycle, Carnot engine and refrigerator each have controls of their own; in Lumen the last two were one cycle, so a kitchen
//   refrigerator had an inside at 300 K and a room at 500 K.
// - The rectangle is run by 0.40 mol, so that its coldest corner is at 301 K. Lumen's one mole started at 120 K.
// - The two temperatures of a scene have ranges that cannot cross; Lumen held the cold body 10 K below the hot one in silence.
// - The stroke of the Carnot engine has its own heat, work and change of internal energy.
// - The Carnot scenes always have a monatomic gas: γ changes the shape of the loop, never the efficiency.
import type { SimulationModel } from "@centum/lab";
import { GAS_ORDER, GAS_R, GASES, gasClamp, type GasKind, gasPick, gasTidy } from "./gas-constants";

/**
 * Cycles of an ideal gas. Round a cycle ΔU = 0, so W = Q₁ − Q₂, the area inside the loop; η = W/Q₁.
 *
 * Rectangle A(V₁, P₁) → B(V₁, P₂) → C(V₂, P₂) → D(V₂, P₁) → A. Heat goes in along AB and BC and out along CD and DA:
 * Q₁ = C_vV₁(P₂ − P₁)/R + C_pP₂(V₂ − V₁)/R.
 *
 * Carnot: isotherm at T₁ (A → B), adiabat (B → C), isotherm at T₂ (C → D), adiabat (D → A). Q₁ = nRT₁ ln(V_B/V_A),
 * Q₂ = nRT₂ ln(V_B/V_A), so η = 1 − T₂/T₁.
 *
 * Refrigerator: the Carnot cycle run backwards, A → D → C → B → A. It takes Q₂ from the cold inside and gives Q₁ = Q₂ + W to the
 * room; Q₂/W = T₂/(T₁ − T₂).
 */

/** The rectangle: moles, smaller volume (L) and lower pressure (kPa). */
export const HEATENGINE_BOX = { moles: 0.4, volume: 10, pressure: 100 } as const;
/** Both Carnot cycles: one mole of a monatomic gas from this volume, L. */
export const HEATENGINE_START = 5;
/** How many times the gas of the refrigerator grows while it takes heat from the inside. */
export const HEATENGINE_FRIDGE_RATIO = 2;
/** Sides of a cycle in one second of Play. */
export const HEATENGINE_PACE = 0.4;
/** From here steel glows in the dark, K. */
export const HEATENGINE_GLOW = 800;
const CLOCK = 3600;

export const HEATENGINE_LIMITS = {
  highPressure: [110, 200],
  largeVolume: [12, 20],
  hotTemp: [400, 600],
  coldTemp: [250, 390],
  expansion: [1.2, 2],
  insideTemp: [250, 285],
  roomTemp: [290, 320],
  leak: [20, 200],
} as const satisfies Record<string, readonly [number, number]>;

export type HeatengineParams = { [K in keyof typeof HEATENGINE_LIMITS]: number } & { cycleGas: GasKind };

export interface HeatengineState {
  /** Seconds of Play; it only moves the picture. */
  readonly t: number;
  /** Where the Carnot engine is: 0 at A, 1 at B, 2 at C, 3 at D, 4 at A again. */
  readonly stroke: number;
}

/** Corners A to D: litres and kPa. */
export interface EngineLoop {
  v: readonly [number, number, number, number];
  p: readonly [number, number, number, number];
  /** The exponent of each side: PV^x is constant. Null for the straight sides of the rectangle. */
  curves: readonly [number, number, number, number] | null;
}

export type HeatengineResults = {
  t: number;

  cycleGas: number;
  highPressure: number;
  largeVolume: number;
  /** J. */
  cycleWork: number;
  cycleIn: number;
  cycleOut: number;
  workOut: number;
  workBack: number;
  /** %. */
  cycleEta: number;
  cycleLimit: number;
  /** K. */
  cornerA: number;
  cornerB: number;
  cornerC: number;
  cornerD: number;
  glowing: number;

  hotTemp: number;
  coldTemp: number;
  expansion: number;
  carnotIn: number;
  carnotOut: number;
  carnotWork: number;
  carnotEta: number;
  stroke: number;
  /** 0 to 3. */
  strokeNow: number;
  /** For the whole of the present stroke, J. */
  strokeHeat: number;
  strokeWork: number;
  strokeEnergy: number;
  gasTemp: number;
  gasVolume: number;
  gasPressure: number;

  insideTemp: number;
  roomTemp: number;
  gap: number;
  pumped: number;
  fridgeWork: number;
  dumped: number;
  cop: number;
  leak: number;
  /** The least power of the motor, W. */
  motor: number;
};

const OUTPUTS = [
  "t",
  "cycleGas", "highPressure", "largeVolume", "cycleWork", "cycleIn", "cycleOut", "workOut", "workBack", "cycleEta", "cycleLimit", "cornerA", "cornerB", "cornerC", "cornerD", "glowing",
  "hotTemp", "coldTemp", "expansion", "carnotIn", "carnotOut", "carnotWork", "carnotEta", "stroke", "strokeNow", "strokeHeat", "strokeWork", "strokeEnergy", "gasTemp", "gasVolume", "gasPressure",
  "insideTemp", "roomTemp", "gap", "pumped", "fridgeWork", "dumped", "cop", "leak", "motor",
] as const satisfies readonly (keyof HeatengineResults)[];

const MONO = GASES.mono;

export function engineBox(highPressure: number, largeVolume: number): EngineLoop {
  const { volume, pressure } = HEATENGINE_BOX;
  return { v: [volume, volume, largeVolume, largeVolume], p: [pressure, highPressure, highPressure, pressure], curves: null };
}

/** The Carnot loop of one mole of a monatomic gas between two temperatures, with `ratio` = V_B/V_A. */
export function engineCarnot(hot: number, cold: number, ratio: number): EngineLoop {
  const stretch = (hot / cold) ** (1 / (MONO.gamma - 1));
  const [a, b] = [HEATENGINE_START, HEATENGINE_START * ratio];
  const [c, d] = [b * stretch, a * stretch];
  return { v: [a, b, c, d], p: [(GAS_R * hot) / a, (GAS_R * hot) / b, (GAS_R * cold) / c, (GAS_R * cold) / d], curves: [1, MONO.gamma, 1, MONO.gamma] };
}

/** The point at `place` round a loop: 0 at A, 1 at B, 2 at C, 3 at D. */
export function enginePoint(loop: EngineLoop, place: number): { v: number; p: number; side: number } {
  const at = ((place % 4) + 4) % 4;
  const side = Math.min(3, Math.floor(at));
  const next = (side + 1) % 4;
  const f = at - side;
  const [v1, v2, p1, p2] = [loop.v[side]!, loop.v[next]!, loop.p[side]!, loop.p[next]!];
  if (!loop.curves) return { v: v1 + (v2 - v1) * f, p: p1 + (p2 - p1) * f, side };
  const v = v1 * (v2 / v1) ** f;
  return { v, p: p1 * (v1 / v) ** loop.curves[side]!, side };
}

export const heatengineModel: SimulationModel<HeatengineState, HeatengineParams, HeatengineResults> = {
  id: "heatengine",
  defaultParams: {
    cycleGas: "mono",
    highPressure: 160,
    largeVolume: 18,
    hotTemp: 500,
    coldTemp: 320,
    expansion: 2,
    insideTemp: 275,
    roomTemp: 305,
    leak: 90,
  },
  outputs: OUTPUTS,
  stateVariables: ["stroke"],

  initialize() {
    return { t: 0, stroke: 0.5 };
  },

  advance(state, dt) {
    return { t: (state.t + dt) % CLOCK, stroke: (state.stroke + HEATENGINE_PACE * dt) % 4 };
  },

  /** A step is a quarter of a side. */
  step(state, _params, sign) {
    return { t: Math.max(0, state.t + (sign * 0.25) / HEATENGINE_PACE), stroke: (((Math.round(state.stroke * 4) / 4 + sign * 0.25) % 4) + 4) % 4 };
  },

  derive(state, params) {
    const p = (key: keyof typeof HEATENGINE_LIMITS) => gasClamp(params[key], HEATENGINE_LIMITS[key]);

    // The rectangle.
    const cycleGas = gasPick(GAS_ORDER, params.cycleGas);
    const { cv } = GASES[cycleGas];
    const { volume, pressure, moles } = HEATENGINE_BOX;
    const [high, large] = [p("highPressure"), p("largeVolume")];
    const [rise, growth] = [high - pressure, large - volume];
    const cycleIn = cv * volume * rise + (cv + 1) * high * growth;
    const cycleOut = cv * large * rise + (cv + 1) * pressure * growth;
    const cycleWork = rise * growth;
    const kelvin = (kpa: number, litres: number) => (kpa * litres) / (moles * GAS_R);
    const [cornerA, cornerC] = [kelvin(pressure, volume), kelvin(high, large)];

    // The Carnot engine.
    const [hot, cold, expansion] = [p("hotTemp"), p("coldTemp"), p("expansion")];
    const loop = engineCarnot(hot, cold, expansion);
    const carnotIn = GAS_R * hot * Math.log(expansion);
    const carnotOut = GAS_R * cold * Math.log(expansion);
    const stroke = gasClamp(state.stroke, [0, 4]);
    const now = enginePoint(loop, stroke);
    const fall = MONO.cv * GAS_R * (hot - cold);
    const [strokeHeat, strokeWork, strokeEnergy] = ([[carnotIn, carnotIn, 0], [0, fall, -fall], [-carnotOut, -carnotOut, 0], [0, -fall, fall]] as const)[now.side]!;

    // The refrigerator.
    const [inside, room, leak] = [p("insideTemp"), p("roomTemp"), p("leak")];
    const log = Math.log(HEATENGINE_FRIDGE_RATIO);
    const cop = inside / (room - inside);

    return {
      t: Math.max(0, state.t),

      cycleGas: GAS_ORDER.indexOf(cycleGas),
      highPressure: high,
      largeVolume: large,
      cycleWork: gasTidy(cycleWork),
      cycleIn: gasTidy(cycleIn),
      cycleOut: gasTidy(cycleOut),
      workOut: gasTidy(high * growth),
      workBack: gasTidy(-pressure * growth),
      cycleEta: gasTidy((100 * cycleWork) / cycleIn),
      cycleLimit: gasTidy(100 * (1 - cornerA / cornerC)),
      cornerA,
      cornerB: kelvin(high, volume),
      cornerC,
      cornerD: kelvin(pressure, large),
      glowing: cornerC >= HEATENGINE_GLOW ? 1 : 0,

      hotTemp: hot,
      coldTemp: cold,
      expansion,
      carnotIn: gasTidy(carnotIn),
      carnotOut: gasTidy(carnotOut),
      carnotWork: gasTidy(carnotIn - carnotOut),
      carnotEta: gasTidy(100 * (1 - cold / hot)),
      stroke,
      strokeNow: now.side,
      strokeHeat: gasTidy(strokeHeat),
      strokeWork: gasTidy(strokeWork),
      strokeEnergy: gasTidy(strokeEnergy),
      gasTemp: gasTidy((now.p * now.v) / GAS_R),
      gasVolume: now.v,
      gasPressure: now.p,

      insideTemp: inside,
      roomTemp: room,
      gap: gasTidy(room - inside),
      pumped: gasTidy(GAS_R * inside * log),
      fridgeWork: gasTidy(GAS_R * (room - inside) * log),
      dumped: gasTidy(GAS_R * room * log),
      cop: gasTidy(cop),
      leak,
      motor: gasTidy(leak / cop),
    };
  },

  getVariable(state, id) {
    return id === "stroke" ? state.stroke : undefined;
  },

  setVariable(state, id, value) {
    return id === "stroke" ? { ...state, stroke: gasClamp(value, [0, 4]) } : state;
  },
};
