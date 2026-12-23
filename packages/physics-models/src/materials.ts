// Ported from Lumen physics-engine@83050d8 (materials.ts). Centum:
// - Material values come from elastic-constants.ts, shared with the moduli lab (Lumen's two labs disagreed: copper 110 and
//   120 GPa with yield 70 and 200 MPa, glass 70 and 65 GPa, steel yielding at 250 and 300 MPa).
// - The curve has the five parts of the textbook graph: a straight line to the proportional limit, a bend up to the yield
//   point, hardening up to the ultimate strength and a fall to fracture (Lumen: two straight lines, one "elastic limit").
// - Energy stored is what the wire gives back; the work done is a separate number. Lumen called all the work "stored" even
//   after the wire had yielded, when most of it is lost.
// - The stretch that would stay after unloading (permanent set) is given.
// - The slider reaches the breaking load of every wire it offers: Lumen stopped at 600 N, below it for any thick wire.
// - Outputs carry the unit they are shown in; Lumen kept pascals and megapascals side by side.
import type { SimulationModel } from "@centum/lab";
import { ELASTIC_G, ELASTIC_WIRE_ORDER, ELASTIC_WIRES, ELASTIC_YIELD_BEND, type ElasticWire, type ElasticWireId } from "./elastic-constants";

/**
 * A wire under a hanging load. Everything is read off one curve, stress against strain, of its material. Each setting is a
 * fresh wire loaded once from nothing: the model does not remember an earlier, larger load.
 */

export type MaterialsParams = {
  material: ElasticWireId;
  /** Unstretched length, m. */
  length: number;
  /** Diameter, mm. */
  diameter: number;
};

export interface MaterialsState {
  /** The load hanging on the wire, N. */
  readonly load: number;
}

export const MATERIALS_LIMITS = {
  length: [1, 3],
  diameter: [0.5, 1.5],
  /** The thickest steel or copper wire here breaks at 707 N. */
  load: [0, 750],
} as const satisfies Record<string, readonly [number, number]>;

/** What the wire is doing: proportional, elastic but past the proportional limit, plastic, broken. */
export const MATERIALS_REGION = { proportional: 0, bend: 1, plastic: 2, broken: 3 } as const;

export type MaterialsResults = {
  material: number;
  load: number;
  /** The mass whose weight is this load, kg. */
  loadMass: number;
  length: number;
  diameter: number;
  /** Cross-section, mm². */
  area: number;
  /** Load ÷ original cross-section, MPa. */
  stress: number;
  strain: number;
  strainPercent: number;
  /** mm. */
  extension: number;
  /** GPa. */
  youngs: number;
  /** Stress ÷ strain as it is now, GPa: Young's modulus only up to the proportional limit. */
  ratioNow: number;
  /** MPa. */
  proportionalLimit: number;
  yieldStress: number;
  ultimateStress: number;
  /** %. */
  yieldStrainPercent: number;
  ultimateStrainPercent: number;
  fractureStrainPercent: number;
  /** N. */
  proportionalLoad: number;
  yieldLoad: number;
  breakingLoad: number;
  /** Breaking load ÷ load; 0 with no load. */
  safety: number;
  /** Work done by the load and the part of it that the wire would give back, J. */
  work: number;
  energyStored: number;
  /** Energy stored in each cubic metre, kJ/m³. */
  energyDensity: number;
  /** Strain left after the load is taken off, %. */
  permanentPercent: number;
  region: number;
  broken: number;
  /** 1 if the material has a plastic part. */
  ductile: number;
  /** How many of the five materials would carry this stress. */
  whole: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
const within = (v: number, key: keyof typeof MATERIALS_LIMITS) => clamp(v, MATERIALS_LIMITS[key][0], MATERIALS_LIMITS[key][1]);

export const materialsWireOf = (id: string): ElasticWire => ELASTIC_WIRES[id as ElasticWireId] ?? ELASTIC_WIRES.steel;
export const materialsIsBrittle = (m: ElasticWire): boolean => m.yieldStress >= m.ultimate;
export const materialsYieldStrain = (m: ElasticWire): number => (materialsIsBrittle(m) ? m.ultimateStrain : (ELASTIC_YIELD_BEND * m.yieldStress) / m.youngs);

/** Cross-section in m², from a diameter in mm. */
export function materialsArea(diameterMm: number): number {
  return (Math.PI * (diameterMm / 1000) ** 2) / 4;
}

/** How sharply the curve bends between the proportional limit and the yield point: extra strain = bend × (σ − σ_p)². */
const bendOf = (m: ElasticWire) => ((ELASTIC_YIELD_BEND - 1) * m.yieldStress) / m.youngs / (m.yieldStress - m.proportional) ** 2;

/** Strain under a stress (Pa) that only ever rose, up to the ultimate strength. */
export function materialsStrain(m: ElasticWire, stress: number): number {
  const s = clamp(stress, 0, m.ultimate);
  if (s <= m.proportional) return s / m.youngs;
  if (s <= m.yieldStress) return s / m.youngs + bendOf(m) * (s - m.proportional) ** 2;
  const ey = materialsYieldStrain(m);
  return m.ultimateStrain - (m.ultimateStrain - ey) * Math.sqrt((m.ultimate - s) / (m.ultimate - m.yieldStress));
}

/** Work per cubic metre (J/m³) in stretching to a stress: the area under the curve. */
export function materialsWorkDensity(m: ElasticWire, stress: number): number {
  const s = clamp(stress, 0, m.ultimate);
  const line = (x: number) => x ** 2 / (2 * m.youngs);
  if (s <= m.proportional) return line(s);
  const bent = (x: number) => line(x) + bendOf(m) * ((2 / 3) * (x - m.proportional) ** 3 + m.proportional * (x - m.proportional) ** 2);
  if (s <= m.yieldStress) return bent(s);
  // σ = σ_u − c(ε_u − ε)² from the yield point on.
  const width = m.ultimateStrain - materialsYieldStrain(m);
  const c = (m.ultimate - m.yieldStress) / width ** 2;
  const left = m.ultimateStrain - materialsStrain(m, s);
  return bent(m.yieldStress) + m.ultimate * (width - left) - (c / 3) * (width ** 3 - left ** 3);
}

/** Strain left when the load is taken off: past the yield point the wire unloads along a line of slope Y. */
export function materialsPermanentStrain(m: ElasticWire, stress: number): number {
  const s = clamp(stress, 0, m.ultimate);
  if (s <= m.yieldStress) return 0;
  return materialsStrain(m, s) - materialsYieldStrain(m) - (s - m.yieldStress) / m.youngs;
}

/** Energy per cubic metre (J/m³) that the wire gives back when the load is taken off. */
export function materialsStoredDensity(m: ElasticWire, stress: number): number {
  const s = clamp(stress, 0, m.ultimate);
  if (s <= m.yieldStress) return materialsWorkDensity(m, s);
  return materialsWorkDensity(m, m.yieldStress) + (s ** 2 - m.yieldStress ** 2) / (2 * m.youngs);
}

/** The whole curve as [strain, stress (Pa)] points, on to fracture in a testing machine, for drawing. */
export function materialsCurve(m: ElasticWire, steps = 40): [number, number][] {
  const points: [number, number][] = [[0, 0], [m.proportional / m.youngs, m.proportional]];
  if (materialsIsBrittle(m)) return points;
  for (let i = 1; i <= 8; i++) {
    const s = m.proportional + ((m.yieldStress - m.proportional) * i) / 8;
    points.push([materialsStrain(m, s), s]);
  }
  const ey = materialsYieldStrain(m);
  for (let i = 1; i <= steps; i++) {
    const left = 1 - i / steps;
    points.push([m.ultimateStrain - (m.ultimateStrain - ey) * left, m.ultimate - (m.ultimate - m.yieldStress) * left ** 2]);
  }
  for (let i = 1; i <= 12; i++) {
    const on = i / 12;
    points.push([m.ultimateStrain + (m.fractureStrain - m.ultimateStrain) * on, m.ultimate - (m.ultimate - m.fractureStress) * on ** 2]);
  }
  return points;
}

/** What a material is doing under a stress, Pa. */
export function materialsRegion(m: ElasticWire, stress: number): number {
  // A hair of slack, so that a load of exactly the limit counts as within it.
  const s = stress * (1 - 1e-9);
  if (s > m.ultimate) return MATERIALS_REGION.broken;
  if (s <= m.proportional) return MATERIALS_REGION.proportional;
  return s <= m.yieldStress ? MATERIALS_REGION.bend : MATERIALS_REGION.plastic;
}

const OUTPUTS = [
  "material", "load", "loadMass", "length", "diameter", "area", "stress", "strain", "strainPercent", "extension", "youngs", "ratioNow",
  "proportionalLimit", "yieldStress", "ultimateStress", "yieldStrainPercent", "ultimateStrainPercent", "fractureStrainPercent",
  "proportionalLoad", "yieldLoad", "breakingLoad", "safety", "work", "energyStored", "energyDensity", "permanentPercent",
  "region", "broken", "ductile", "whole",
] as const satisfies readonly (keyof MaterialsResults)[];

const breakingLoad = (params: MaterialsParams) => materialsWireOf(params.material).ultimate * materialsArea(within(params.diameter, "diameter"));

export const materialsModel: SimulationModel<MaterialsState, MaterialsParams, MaterialsResults> = {
  id: "materials",
  defaultParams: { material: "steel", length: 2, diameter: 1 },
  outputs: OUTPUTS,
  stateVariables: ["load"],

  initialize() {
    return { load: 80 };
  },

  /** Play hangs on more load steadily, from nothing to breaking in ten seconds, and stops just after the break. */
  advance(state, dt, params) {
    const most = Math.min(MATERIALS_LIMITS.load[1], breakingLoad(params) * 1.02);
    if (state.load >= most) return state;
    return { load: Math.min(most, state.load + (breakingLoad(params) / 10) * dt) };
  },

  /** A twentieth of the breaking load, in whole newtons. */
  step(state, params, sign) {
    const stride = Math.max(1, Math.round(breakingLoad(params) / 20));
    return { load: within(Math.round(state.load) + sign * stride, "load") };
  },

  derive(state, params) {
    const m = materialsWireOf(params.material);
    const id = ELASTIC_WIRES[params.material] ? params.material : "steel";
    const length = within(params.length, "length");
    const diameter = within(params.diameter, "diameter");
    const load = within(state.load, "load");
    const area = materialsArea(diameter);
    const volume = area * length;
    const stress = load / area;
    const region = materialsRegion(m, stress);
    const strain = materialsStrain(m, stress);
    return {
      material: ELASTIC_WIRE_ORDER.indexOf(id),
      load,
      loadMass: load / ELASTIC_G,
      length,
      diameter,
      area: area * 1e6,
      stress: stress / 1e6,
      strain,
      strainPercent: strain * 100,
      extension: strain * length * 1000,
      youngs: m.youngs / 1e9,
      ratioNow: (strain > 0 ? Math.min(stress, m.ultimate) / strain : m.youngs) / 1e9,
      proportionalLimit: m.proportional / 1e6,
      yieldStress: m.yieldStress / 1e6,
      ultimateStress: m.ultimate / 1e6,
      yieldStrainPercent: materialsYieldStrain(m) * 100,
      ultimateStrainPercent: m.ultimateStrain * 100,
      fractureStrainPercent: m.fractureStrain * 100,
      proportionalLoad: m.proportional * area,
      yieldLoad: m.yieldStress * area,
      breakingLoad: m.ultimate * area,
      safety: load > 0 ? (m.ultimate * area) / load : 0,
      work: materialsWorkDensity(m, stress) * volume,
      energyStored: materialsStoredDensity(m, stress) * volume,
      energyDensity: materialsStoredDensity(m, stress) / 1000,
      permanentPercent: materialsPermanentStrain(m, stress) * 100,
      region,
      broken: region === MATERIALS_REGION.broken ? 1 : 0,
      ductile: materialsIsBrittle(m) ? 0 : 1,
      whole: ELASTIC_WIRE_ORDER.filter((w) => materialsRegion(ELASTIC_WIRES[w], stress) !== MATERIALS_REGION.broken).length,
    };
  },

  getVariable(state, id) {
    return id === "load" ? state.load : undefined;
  },

  setVariable(state, id, value) {
    return id === "load" ? { load: within(value, "load") } : state;
  },
};
