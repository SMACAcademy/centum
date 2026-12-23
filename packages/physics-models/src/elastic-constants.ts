import { GRAV_SURFACE_G } from "./gravity-constants";

/**
 * The materials of both XI-8 labs (`materials`, a wire under load, and `moduli`, squeeze, shear and thinning), in one table,
 * so that steel is the same steel in both. SI units: Pa, kg/m³.
 *
 * Sources:
 * - Young's modulus, yield strength and ultimate strength of steel, copper, aluminium and glass: NCERT Physics XI, Table 8.1
 *   (2026-27 reprint). The table gives glass no yield strength, since it breaks without yielding.
 *   Its glass was tested in compression; the lab pulls the glass and uses the same 50 MPa, a realistic tensile strength too.
 * - Shear modulus: the same chapter, Table 8.2. Bulk modulus, with water and air: Table 8.3.
 * - Poisson's ratio: steel 0.28 to 0.30 and aluminium alloys about 0.33 in the same chapter (8.5.4); copper 0.34 and
 *   soda-lime glass 0.22 are typical handbook values.
 * - Nylon (not in the tables): typical handbook values for nylon 6, Y 2 to 4 GPa, yield 45 MPa, strength 45 to 90 MPa.
 * - Strain at the ultimate strength and at fracture: typical handbook elongations. Structural steel 20 to 25%, copper wire
 *   from 5% (hard drawn) to 50% (annealed), commercially pure aluminium 10 to 25%, nylon 6 about 60%.
 * - Proportional limit: no table gives it. It is taken as 80% of the yield strength, and the strain at the yield point as
 *   1.3 times σ/Y, so that the bend between the two points of the textbook graph can be seen. The labs say so.
 */

export type ElasticWireId = "steel" | "copper" | "aluminium" | "nylon" | "glass";
export const ELASTIC_WIRE_ORDER: readonly ElasticWireId[] = ["steel", "copper", "aluminium", "nylon", "glass"];

export interface ElasticWire {
  label: string;
  /** Young's modulus, Pa. */
  youngs: number;
  /** Stress where the straight part of the curve ends, Pa. */
  proportional: number;
  /** Yield strength (elastic limit), Pa. */
  yieldStress: number;
  /** Ultimate tensile strength, Pa. */
  ultimate: number;
  /** Strain at the ultimate strength, where a wire under a hanging load breaks. */
  ultimateStrain: number;
  /** Strain and stress where a specimen in a testing machine finally parts. */
  fractureStrain: number;
  fractureStress: number;
}

/** Share of the yield strength up to which stress and strain are taken as proportional. */
export const ELASTIC_PROPORTIONAL_SHARE = 0.8;
/** Strain at the yield point, in units of (yield strength ÷ Y). */
export const ELASTIC_YIELD_BEND = 1.3;

const ductile = (label: string, youngs: number, yieldStress: number, ultimate: number, ultimateStrain: number, fractureStrain: number, fractureStress: number): ElasticWire => ({
  label, youngs, proportional: ELASTIC_PROPORTIONAL_SHARE * yieldStress, yieldStress, ultimate, ultimateStrain, fractureStrain, fractureStress,
});
/** A straight line that ends in a break: no yield. */
const brittle = (label: string, youngs: number, ultimate: number): ElasticWire => ({
  label, youngs, proportional: ultimate, yieldStress: ultimate, ultimate, ultimateStrain: ultimate / youngs, fractureStrain: ultimate / youngs, fractureStress: ultimate,
});

export const ELASTIC_WIRES: Record<ElasticWireId, ElasticWire> = {
  steel: ductile("Steel", 200e9, 250e6, 400e6, 0.15, 0.22, 320e6),
  copper: ductile("Copper", 110e9, 200e6, 400e6, 0.22, 0.3, 310e6),
  aluminium: ductile("Aluminium", 70e9, 95e6, 110e6, 0.09, 0.15, 80e6),
  nylon: ductile("Nylon", 3e9, 45e6, 75e6, 0.5, 0.6, 65e6),
  glass: brittle("Glass", 65e9, 50e6),
};

export type ElasticBulkId = "steel" | "copper" | "aluminium" | "glass" | "water" | "air";
export const ELASTIC_BULK_ORDER: readonly ElasticBulkId[] = ["steel", "copper", "aluminium", "glass", "water", "air"];

export interface ElasticBulk {
  label: string;
  /** Young's modulus and shear modulus, Pa: 0 for a fluid, which has neither. */
  youngs: number;
  shear: number;
  /** Bulk modulus, Pa. For air, the constant-temperature value at 1.0 × 10⁵ Pa. */
  bulk: number;
  /** Poisson's ratio: 0 for a fluid, where it has no meaning. */
  poisson: number;
  /** Proportional limit in tension, Pa: 0 for a fluid. */
  proportional: number;
  fluid: boolean;
}

const solid = (id: ElasticWireId, shear: number, bulk: number, poisson: number): ElasticBulk => ({
  label: ELASTIC_WIRES[id].label, youngs: ELASTIC_WIRES[id].youngs, shear, bulk, poisson, proportional: ELASTIC_WIRES[id].proportional, fluid: false,
});
const fluid = (label: string, bulk: number): ElasticBulk => ({ label, youngs: 0, shear: 0, bulk, poisson: 0, proportional: 0, fluid: true });

export const ELASTIC_BULKS: Record<ElasticBulkId, ElasticBulk> = {
  steel: solid("steel", 84e9, 160e9, 0.29),
  copper: solid("copper", 42e9, 140e9, 0.34),
  aluminium: solid("aluminium", 25e9, 72e9, 0.33),
  glass: solid("glass", 23e9, 37e9, 0.22),
  water: fluid("Water", 2.2e9),
  air: fluid("Air", 1.0e5),
};

/** Density of water, kg/m³, and g (fact g, 9.8 m/s²): they turn a pressure into a depth, and a load into a mass. */
export const ELASTIC_WATER_DENSITY = 1000;
export const ELASTIC_G = GRAV_SURFACE_G;
