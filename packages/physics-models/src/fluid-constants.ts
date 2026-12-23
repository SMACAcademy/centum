import { GRAV_SURFACE_G } from "./gravity-constants";

/**
 * The liquids of all three XI-9 labs (models `fluids` and `flow`), in one table, so that water is the same water in every
 * scene. SI units, at 20 °C unless said.
 *
 * Sources. "The chapter" is NCERT Physics XI, chapter 9 (2026-27 reprint); "handbook" is a typical value from tables of
 * physical constants, rounded.
 * - Density: water 1000 and mercury 13 600 kg/m³ as the chapter uses them (handbook, 20 °C: 998 and 13 550); sea water 1030,
 *   the chapter (Table 9.1 and an example). Mustard oil 910 (handbook: 907 to 913), castor oil 960, glycerine 1260.
 * - Viscosity: water 1.0 × 10⁻³ Pa s, the chapter's Table 9.2 (20 °C). Castor oil 0.99 Pa s (handbook, 20 °C: 0.986).
 *   Glycerine 1.41 Pa s (handbook, pure, 20 °C). The chapter's table has 0.83 Pa s for glycerine at 20 °C: the pure liquid is
 *   that thin near 26 °C, or with 2 to 3% of water in it.
 * - Surface tension: water 0.0727 N/m, the chapter's Table 9.3 (20 °C). Mercury 0.465 and soap solution 0.025 N/m, the values
 *   the chapter's exercises give at 20 °C (its table has 0.4355 for mercury; measured values run from 0.43 to 0.49, since the
 *   surface soils easily). The density of a dilute soap solution is taken as that of water.
 * - Angle of contact: about 0° for water and for soap solution in clean glass; mercury in glass 140°; water on paraffin wax
 *   107°; water on acrylic plastic about 70° (handbook). They change with the state of the surface.
 */

export const FLUID_G = GRAV_SURFACE_G;
/** Pressure of the atmosphere, Pa: 1.01 × 10⁵, the value the chapter calculates with. */
export const FLUID_ATMOSPHERE = 1.01e5;

export const FLUID_WATER_DENSITY = 1000;
export const FLUID_MERCURY_DENSITY = 13600;

/** Densities of the solids, kg/m³ (handbook): steel 7800, soda-lime glass 2500. */
export const FLUID_STEEL_DENSITY = 7800;
export const FLUID_GLASS_DENSITY = 2500;

export type FluidTankId = "water" | "seawater" | "oil" | "mercury";
export const FLUID_TANK_ORDER: readonly FluidTankId[] = ["water", "seawater", "oil", "mercury"];
export const FLUID_TANK: Record<FluidTankId, { label: string; density: number }> = {
  water: { label: "Water", density: FLUID_WATER_DENSITY },
  seawater: { label: "Sea water", density: 1030 },
  oil: { label: "Mustard oil", density: 910 },
  mercury: { label: "Mercury", density: FLUID_MERCURY_DENSITY },
};

export type FluidViscousId = "water" | "castor" | "glycerine";
export const FLUID_VISCOUS_ORDER: readonly FluidViscousId[] = ["water", "castor", "glycerine"];
/** Density, kg/m³, and viscosity, Pa s, at 20 °C. */
export const FLUID_VISCOUS: Record<FluidViscousId, { label: string; density: number; viscosity: number }> = {
  water: { label: "Water", density: FLUID_WATER_DENSITY, viscosity: 1.0e-3 },
  castor: { label: "Castor oil", density: 960, viscosity: 0.99 },
  glycerine: { label: "Glycerine", density: 1260, viscosity: 1.41 },
};

/** Surface tension, N/m, at 20 °C. */
export const FLUID_TENSION = { water: 0.0727, soap: 0.025, mercury: 0.465 } as const;
