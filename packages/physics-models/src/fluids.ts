// Ported from Lumen physics-engine@83050d8 (fluids.ts). Centum:
// - Two scenes with their own liquid, so nothing done in one moves the other: a deep tank for the pressure (12 m, where the
//   liquid adds more than an atmosphere; Lumen had 1.5 m) and a bath for the block.
// - g is 9.8 m/s² and the atmosphere 1.01 × 10⁵ Pa, as in the chapter (Lumen: 9.81 and 101 325).
// - A block exactly as dense as the liquid stays wherever it is put; Lumen called it sunk. A block on the floor is held up by
//   the floor too, and that force is given.
// - The volume under the liquid is given in litres. The shape of the tank can change: the pressure does not.
// - Play only moves the picture (an air bubble rising from the probe, a block bobbing).
import type { SimulationModel } from "@centum/lab";
import { FLUID_ATMOSPHERE, FLUID_G, FLUID_TANK, FLUID_TANK_ORDER, type FluidTankId } from "./fluid-constants";

/**
 * Pressure: P = Pₐ + ρgh; the gauge pressure is the part ρgh, above the atmosphere's.
 *
 * Floating: the bottom of a block is deeper than its top, so the liquid pushes it up with the weight of the liquid it
 * displaces, F_B = ρ_l V_under g. A block less dense than the liquid floats with the fraction ρ_b/ρ_l of it under.
 */

/** Depth of the tank and of the bath, m. */
export const FLUIDS_TANK_DEPTH = 12;
export const FLUIDS_BATH_DEPTH = 1;
/** The window in the wall: 30 cm × 30 cm, m². */
export const FLUIDS_WINDOW_AREA = 0.09;
const CLOCK = 3600;

export type FluidsVessel = "straight" | "narrow" | "wide";
export const FLUIDS_VESSEL_ORDER: readonly FluidsVessel[] = ["straight", "narrow", "wide"];

/** What the block does. */
export const FLUIDS_BLOCK = { sinks: 0, floats: 1, hangs: 2 } as const;

export type FluidsParams = {
  /** Pressure: the liquid in the tank and the shape of the tank. */
  fluid: FluidTankId;
  vessel: FluidsVessel;
  /** Floating: the liquid in the bath, the block's density in kg/m³ and its volume in litres. */
  bath: FluidTankId;
  blockDensity: number;
  blockVolume: number;
};

export interface FluidsState {
  /** Seconds of Play; it only moves the picture. */
  readonly t: number;
  /** Depth of the probe, m. */
  readonly depth: number;
}

export type FluidsResults = {
  t: number;
  fluid: number;
  vessel: number;
  depth: number;
  fluidDensity: number;
  /** kPa. */
  gaugePressure: number;
  absolutePressure: number;
  atmosphere: number;
  floorPressure: number;
  /** Absolute pressure in atmospheres of 1.01 × 10⁵ Pa. */
  atmospheres: number;
  /** Net push on the window with air at atmospheric pressure behind it, N. */
  windowForce: number;

  bath: number;
  bathDensity: number;
  blockDensity: number;
  /** Litres. */
  blockVolume: number;
  volumeUnder: number;
  /** cm. */
  blockSide: number;
  /** kg. */
  blockMass: number;
  displacedMass: number;
  /** N. */
  weight: number;
  buoyantForce: number;
  apparentWeight: number;
  /** Share of the block under the liquid, and in %. */
  fractionUnder: number;
  percentUnder: number;
  /** 0 sinks, 1 floats, 2 stays at any depth. */
  outcome: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
export const FLUIDS_LIMITS = { depth: [0, FLUIDS_TANK_DEPTH], blockDensity: [100, 8000], blockVolume: [5, 50] } as const;
const within = (v: number, key: keyof typeof FLUIDS_LIMITS) => clamp(v, FLUIDS_LIMITS[key][0], FLUIDS_LIMITS[key][1]);
const known = (id: string): FluidTankId => (id in FLUID_TANK ? (id as FluidTankId) : "water");

/** ρgh, Pa. */
export const fluidsGauge = (density: number, depth: number) => density * FLUID_G * Math.max(0, depth);

const OUTPUTS = [
  "t", "fluid", "vessel", "depth", "fluidDensity", "gaugePressure", "absolutePressure", "atmosphere", "floorPressure", "atmospheres", "windowForce",
  "bath", "bathDensity", "blockDensity", "blockVolume", "volumeUnder", "blockSide", "blockMass", "displacedMass", "weight", "buoyantForce", "apparentWeight", "fractionUnder", "percentUnder", "outcome",
] as const satisfies readonly (keyof FluidsResults)[];

export const fluidsModel: SimulationModel<FluidsState, FluidsParams, FluidsResults> = {
  id: "fluids",
  defaultParams: { fluid: "water", vessel: "straight", bath: "water", blockDensity: 600, blockVolume: 20 },
  outputs: OUTPUTS,
  stateVariables: ["t", "depth"],

  initialize() {
    return { t: 0, depth: 5 };
  },

  advance(state, dt) {
    return { ...state, t: (state.t + dt) % CLOCK };
  },

  step(state, _params, sign) {
    return { ...state, t: Math.max(0, Math.round(state.t * 4) / 4 + sign * 0.25) };
  },

  derive(state, params) {
    const fluid = known(params.fluid);
    const vessel = Math.max(0, FLUIDS_VESSEL_ORDER.indexOf(params.vessel));
    const depth = within(state.depth, "depth");
    const { density } = FLUID_TANK[fluid];
    const gauge = fluidsGauge(density, depth);

    const bath = known(params.bath);
    const bathDensity = FLUID_TANK[bath].density;
    const blockDensity = within(params.blockDensity, "blockDensity");
    const litres = within(params.blockVolume, "blockVolume");
    const volume = litres / 1000;
    const outcome = blockDensity < bathDensity ? FLUIDS_BLOCK.floats : blockDensity > bathDensity ? FLUIDS_BLOCK.sinks : FLUIDS_BLOCK.hangs;
    const fraction = Math.min(1, blockDensity / bathDensity);
    const weight = blockDensity * volume * FLUID_G;
    const buoyant = outcome === FLUIDS_BLOCK.sinks ? bathDensity * volume * FLUID_G : weight;

    return {
      t: Math.max(0, state.t),
      fluid: FLUID_TANK_ORDER.indexOf(fluid),
      vessel,
      depth,
      fluidDensity: density,
      gaugePressure: gauge / 1000,
      absolutePressure: (FLUID_ATMOSPHERE + gauge) / 1000,
      atmosphere: FLUID_ATMOSPHERE / 1000,
      floorPressure: fluidsGauge(density, FLUIDS_TANK_DEPTH) / 1000,
      atmospheres: (FLUID_ATMOSPHERE + gauge) / FLUID_ATMOSPHERE,
      windowForce: gauge * FLUIDS_WINDOW_AREA,

      bath: FLUID_TANK_ORDER.indexOf(bath),
      bathDensity,
      blockDensity,
      blockVolume: litres,
      volumeUnder: fraction * litres,
      blockSide: Math.cbrt(volume) * 100,
      blockMass: blockDensity * volume,
      displacedMass: bathDensity * fraction * volume,
      weight,
      buoyantForce: buoyant,
      // The floor holds up what is left of the weight of a sunken block; so would a spring balance.
      apparentWeight: weight - buoyant,
      fractionUnder: fraction,
      percentUnder: fraction * 100,
      outcome,
    };
  },

  getVariable(state, id) {
    return id === "depth" || id === "t" ? state[id] : undefined;
  },

  setVariable(state, id, value) {
    if (id === "depth") return { ...state, depth: within(value, "depth") };
    return id === "t" ? { ...state, t: clamp(value, 0, CLOCK) } : state;
  },
};
