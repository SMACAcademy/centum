// Ported from Lumen physics-engine@83050d8 (moduli.ts). Centum:
// - No `setup` parameter: a lab's modes choose the view by their layers, and each view has its own material, size and load,
//   so nothing done in one of them moves another (Lumen shared the material, and a water cube became a water wire).
// - Material values come from elastic-constants.ts, shared with the wire lab.
// - The compressibility is 1/B of the bulk modulus shown. For squeezed air Lumen showed a rising B beside a k that stayed.
// - The wire is held to the proportional limit, where Hooke's law ends, and past it no strain is given (Lumen went on
//   printing strains beside the warning). Air is held to 10 MPa, where Boyle's law still fits it.
// - A depth of water for the pressure, the pair of forces that shear the block, and a view that compares the materials.
// - Play only moves the picture: it takes the load off and puts it on again.
import type { SimulationModel } from "@centum/lab";
import { ELASTIC_BULK_ORDER, ELASTIC_BULKS, ELASTIC_G, ELASTIC_WATER_DENSITY, type ElasticBulkId } from "./elastic-constants";

/**
 * Squeeze: a cube under an extra pressure Δp on every face; B = Δp ÷ (−ΔV/V) and k = 1/B. Air follows Boyle's law from
 * 1.0 × 10⁵ Pa, so −ΔV/V = Δp ÷ (p₀ + Δp) and its B is its own pressure.
 *
 * Shear: equal and opposite forces along the top and the base; θ = Δx/L = (F/A) ÷ G. A fluid flows.
 *
 * Thinning: a stretched wire; σ = (Δd/d) ÷ (ΔL/L), and to first order ΔV/V = (ΔL/L)(1 − 2σ).
 *
 * Compare: Y, G and B of the materials side by side.
 */

export type ModuliWireId = Exclude<ElasticBulkId, "water" | "air">;
export type ModuliShown = "youngs" | "shear" | "bulk";
export const MODULI_SHOWN_ORDER: readonly ModuliShown[] = ["youngs", "shear", "bulk"];

/** The starting pressure of the air, Pa, which is also its bulk modulus then. */
export const MODULI_AIR_PRESSURE = 1.0e5;
/** Extra pressure on air up to which Boyle's law is used, MPa. */
export const MODULI_AIR_LIMIT = 10;
/** Play takes the load off and puts it on again in this many seconds. */
export const MODULI_PULSE = 4;
const CLOCK = 3600;

export const MODULI_LIMITS = {
  pressure: [0, 100],
  cubeSide: [5, 20],
  shearForce: [0, 100],
  blockSide: [5, 20],
  tension: [0, 300],
  wireDiameter: [0.5, 2],
  wireLength: [1, 5],
} as const satisfies Record<string, readonly [number, number]>;

export type ModuliParams = {
  /** Squeeze: the material of the cube and its side, cm. */
  cube: ElasticBulkId;
  cubeSide: number;
  /** Shear: the material of the block and its side, cm. */
  block: ElasticBulkId;
  blockSide: number;
  /** Thinning: the wire, its diameter in mm and its length in m. */
  wire: ModuliWireId;
  wireDiameter: number;
  wireLength: number;
  /** Compare: the material picked out and the modulus on the bars. */
  picked: ElasticBulkId;
  shown: ModuliShown;
};

export interface ModuliState {
  /** Seconds of Play; it only moves the picture. */
  readonly t: number;
  /** Extra pressure on every face of the cube, MPa. */
  readonly pressure: number;
  /** Force along the top of the block, kN. */
  readonly shearForce: number;
  /** Pull on the wire, N. */
  readonly tension: number;
}

export type ModuliResults = {
  /** Share of the load on in the picture, 1 to 0, and seconds of Play, for a fluid that flows. */
  pulse: number;
  flow: number;

  cube: number;
  cubeSide: number;
  pressure: number;
  /** Depth of water that adds this pressure, m. */
  depth: number;
  /** cm³. */
  volume: number;
  newVolume: number;
  volumeDecrease: number;
  /** −ΔV/V, as a fraction and in %. */
  volumeStrain: number;
  volumePercent: number;
  /** GPa; for air it is its pressure. */
  bulkNow: number;
  /** 1/B, Pa⁻¹. */
  compressibility: number;
  isAir: number;
  /** 1 when air is squeezed harder than Boyle's law allows for. */
  beyondBoyle: number;

  block: number;
  blockSide: number;
  shearForce: number;
  /** cm². */
  faceArea: number;
  /** MPa. */
  shearStress: number;
  /** Δx/L, rad. */
  shearStrain: number;
  /** µm. */
  slide: number;
  /** GPa. */
  shearModulus: number;
  flows: number;

  wire: number;
  wireDiameter: number;
  wireLength: number;
  tension: number;
  /** MPa. */
  wireStress: number;
  wireLimit: number;
  wireYoungs: number;
  overLimit: number;
  longStrain: number;
  lateralStrain: number;
  /** mm. */
  wireExtension: number;
  /** µm. */
  thinner: number;
  poisson: number;
  wireVolumeStrain: number;

  picked: number;
  shown: number;
  pickedFluid: number;
  /** GPa, 0 for a fluid that has none. */
  pickedYoungs: number;
  pickedShear: number;
  pickedBulk: number;
  /** Pa⁻¹. */
  pickedCompressibility: number;
  /** The modulus on the bars, as a multiple of steel's. */
  timesSteel: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
const within = (v: number, key: keyof typeof MODULI_LIMITS) => clamp(v, MODULI_LIMITS[key][0], MODULI_LIMITS[key][1]);
const known = (id: string): ElasticBulkId => (id in ELASTIC_BULKS ? (id as ElasticBulkId) : "steel");

/** −ΔV/V under an extra pressure (Pa): Δp/B, or Boyle's law for air. */
export function moduliVolumeStrain(id: ElasticBulkId, extra: number): number {
  if (extra <= 0) return 0;
  return id === "air" ? extra / (MODULI_AIR_PRESSURE + extra) : extra / ELASTIC_BULKS[id].bulk;
}

const OUTPUTS = [
  "pulse", "flow",
  "cube", "cubeSide", "pressure", "depth", "volume", "newVolume", "volumeDecrease", "volumeStrain", "volumePercent", "bulkNow", "compressibility", "isAir", "beyondBoyle",
  "block", "blockSide", "shearForce", "faceArea", "shearStress", "shearStrain", "slide", "shearModulus", "flows",
  "wire", "wireDiameter", "wireLength", "tension", "wireStress", "wireLimit", "wireYoungs", "overLimit", "longStrain", "lateralStrain", "wireExtension", "thinner", "poisson", "wireVolumeStrain",
  "picked", "shown", "pickedFluid", "pickedYoungs", "pickedShear", "pickedBulk", "pickedCompressibility", "timesSteel",
] as const satisfies readonly (keyof ModuliResults)[];

type LoadKey = "pressure" | "shearForce" | "tension";
const isLoad = (id: string): id is LoadKey => id === "pressure" || id === "shearForce" || id === "tension";

export const moduliModel: SimulationModel<ModuliState, ModuliParams, ModuliResults> = {
  id: "moduli",
  defaultParams: {
    cube: "water",
    cubeSide: 10,
    block: "copper",
    blockSide: 10,
    wire: "steel",
    wireDiameter: 1,
    wireLength: 2,
    picked: "steel",
    shown: "youngs",
  },
  outputs: OUTPUTS,
  stateVariables: ["t", "pressure", "shearForce", "tension"],

  initialize() {
    return { t: 0, pressure: 33, shearForce: 42, tension: 110 };
  },

  advance(state, dt) {
    return { ...state, t: (state.t + dt) % CLOCK };
  },

  step(state, _params, sign) {
    return { ...state, t: Math.max(0, Math.round(state.t * 2) / 2 + sign * 0.5) };
  },

  derive(state, params) {
    const t = Math.max(0, state.t);

    // Squeeze.
    const cube = known(params.cube);
    const cubeSide = within(params.cubeSide, "cubeSide");
    const pressure = within(state.pressure, "pressure");
    const beyondBoyle = cube === "air" && pressure > MODULI_AIR_LIMIT + 1e-9;
    const squeezed = beyondBoyle ? MODULI_AIR_LIMIT : pressure;
    const volume = cubeSide ** 3;
    const volumeStrain = moduliVolumeStrain(cube, squeezed * 1e6);
    const bulk = cube === "air" ? MODULI_AIR_PRESSURE + squeezed * 1e6 : ELASTIC_BULKS[cube].bulk;

    // Shear.
    const block = known(params.block);
    const blockSide = within(params.blockSide, "blockSide");
    const shearForce = within(state.shearForce, "shearForce");
    const shear = ELASTIC_BULKS[block].shear;
    const shearStress = (shearForce * 1e3) / (blockSide / 100) ** 2;
    const shearStrain = shear > 0 ? shearStress / shear : 0;

    // Thinning.
    const wireId = ELASTIC_BULKS[known(params.wire)].fluid ? "steel" : known(params.wire);
    const wire = ELASTIC_BULKS[wireId];
    const wireDiameter = within(params.wireDiameter, "wireDiameter");
    const wireLength = within(params.wireLength, "wireLength");
    const tension = within(state.tension, "tension");
    const wireStress = tension / ((Math.PI * (wireDiameter / 1000) ** 2) / 4);
    const overLimit = wireStress > wire.proportional * (1 + 1e-9);
    const longStrain = Math.min(wireStress, wire.proportional) / wire.youngs;
    const lateralStrain = wire.poisson * longStrain;

    // Compare.
    const pickedId = known(params.picked);
    const picked = ELASTIC_BULKS[pickedId];
    const shown = MODULI_SHOWN_ORDER.includes(params.shown) ? params.shown : "youngs";

    return {
      pulse: (1 + Math.cos((2 * Math.PI * t) / MODULI_PULSE)) / 2,
      flow: t,

      cube: ELASTIC_BULK_ORDER.indexOf(cube),
      cubeSide,
      pressure,
      depth: (pressure * 1e6) / (ELASTIC_WATER_DENSITY * ELASTIC_G),
      volume,
      newVolume: volume * (1 - volumeStrain),
      volumeDecrease: volume * volumeStrain,
      volumeStrain,
      volumePercent: volumeStrain * 100,
      bulkNow: bulk / 1e9,
      compressibility: 1 / bulk,
      isAir: cube === "air" ? 1 : 0,
      beyondBoyle: beyondBoyle ? 1 : 0,

      block: ELASTIC_BULK_ORDER.indexOf(block),
      blockSide,
      shearForce,
      faceArea: blockSide ** 2,
      shearStress: shearStress / 1e6,
      shearStrain,
      // cm to µm; rounded so that 10 µm is not 9.999999999999998, which would print a fourth figure.
      slide: Number((shearStrain * blockSide * 1e4).toPrecision(12)),
      shearModulus: shear / 1e9,
      flows: ELASTIC_BULKS[block].fluid ? 1 : 0,

      wire: ELASTIC_BULK_ORDER.indexOf(wireId),
      wireDiameter,
      wireLength,
      tension,
      wireStress: wireStress / 1e6,
      wireLimit: wire.proportional / 1e6,
      wireYoungs: wire.youngs / 1e9,
      overLimit: overLimit ? 1 : 0,
      longStrain,
      lateralStrain,
      wireExtension: longStrain * wireLength * 1000,
      thinner: lateralStrain * wireDiameter * 1000, // mm to µm
      poisson: wire.poisson,
      wireVolumeStrain: longStrain * (1 - 2 * wire.poisson),

      picked: ELASTIC_BULK_ORDER.indexOf(pickedId),
      shown: MODULI_SHOWN_ORDER.indexOf(shown),
      pickedFluid: picked.fluid ? 1 : 0,
      pickedYoungs: picked.youngs / 1e9,
      pickedShear: picked.shear / 1e9,
      pickedBulk: picked.bulk / 1e9,
      pickedCompressibility: 1 / picked.bulk,
      timesSteel: picked[shown] / ELASTIC_BULKS.steel[shown],
    };
  },

  getVariable(state, id) {
    return id === "t" || isLoad(id) ? state[id] : undefined;
  },

  setVariable(state, id, value) {
    if (id === "t") return { ...state, t: clamp(value, 0, CLOCK) };
    return isLoad(id) ? { ...state, [id]: within(value, id) } : state;
  },
};
