/**
 * The materials of all three XI-10 labs (models `thermal` and `heatflow`), in one table, so that copper is the same copper
 * in every scene. SI units.
 *
 * Sources. "The chapter" is NCERT Physics XI, chapter 10 (2026-27 reprint); "handbook" is a typical value from tables of
 * physical constants, rounded.
 * - Specific heat, J/(kg K), room temperature and 1 atm, the chapter's Table 10.3: aluminium 900, copper 386.4, iron 450, lead
 *   127.7, glass 840, ice 2060 (just below 0 °C), water 4186, mercury 140.
 *   Handbook, for the states the table leaves out: steam 2000 (mean from 100 to 200 °C at 1 atm); solid mercury 141 (near
 *   −40 °C) and mercury vapour 104 (5R/2M); liquid lead 140 (mean from 328 to 1744 °C) and lead vapour 115 (near 1800 °C).
 * - Change of state at 1 atm, the chapter's Table 10.5. Water: 0 °C, 3.33 × 10⁵ J/kg, 100 °C, 22.6 × 10⁵ J/kg. Mercury: −39 °C,
 *   0.12 × 10⁵, 357 °C, 2.7 × 10⁵ (handbook: 0.114 and 2.95). Lead: 328 °C, 0.25 × 10⁵, 1744 °C, 8.67 × 10⁵ (handbook: 0.23
 *   and 8.6).
 * - Linear expansion, per K, average from 0 to 100 °C, the chapter's Table 10.1: Pyrex 0.32, iron 1.2, copper 1.7, brass 1.8,
 *   aluminium 2.5, all × 10⁻⁵. Steel has the value of iron (handbook: 1.1 to 1.3). LEAD DIFFERS: 2.9 × 10⁻⁵ (handbook); the
 *   chapter's table prints 0.29, ten times too small.
 * - Thermal conductivity, W/(m K), near room temperature, the chapter's Table 10.6: copper 385, aluminium 205, brass 109, steel
 *   50.2, concrete 0.8, glass 0.8, insulating brick 0.15, wood 0.12, glass wool 0.04.
 * - Density of water: Tanaka and others (2001), a fit to measurements from 0 to 40 °C at 1 atm, for water free of air.
 * - Radiation: σ = 5.67 × 10⁻⁸ W m⁻² K⁻⁴ and Wien's constant 2.9 × 10⁻³ m K, as the chapter rounds them.
 */

export const HEAT_WATER = 4186;
export const HEAT_COPPER = 386.4;

export type HeatSubstanceId = "water" | "mercury" | "lead";
export const HEAT_SUBSTANCE_ORDER: readonly HeatSubstanceId[] = ["water", "mercury", "lead"];
export interface HeatSubstance {
  label: string;
  /** Specific heats of the solid, the liquid and the vapour, J/(kg K). */
  solid: number;
  liquid: number;
  gas: number;
  /** Latent heats, J/kg. */
  fusion: number;
  vaporisation: number;
  /** °C at 1 atm. */
  melts: number;
  boils: number;
}
export const HEAT_SUBSTANCES: Record<HeatSubstanceId, HeatSubstance> = {
  water: { label: "Water", solid: 2060, liquid: HEAT_WATER, gas: 2000, fusion: 3.33e5, vaporisation: 22.6e5, melts: 0, boils: 100 },
  mercury: { label: "Mercury", solid: 141, liquid: 140, gas: 104, fusion: 0.12e5, vaporisation: 2.7e5, melts: -39, boils: 357 },
  lead: { label: "Lead", solid: 127.7, liquid: 140, gas: 115, fusion: 0.25e5, vaporisation: 8.67e5, melts: 328, boils: 1744 },
};

export type HeatSolidId = "aluminium" | "glass" | "iron" | "copper" | "lead";
export const HEAT_SOLID_ORDER: readonly HeatSolidId[] = ["aluminium", "glass", "iron", "copper", "lead"];
/** Solids for the calorimeter: specific heat, J/(kg K). */
export const HEAT_SOLIDS: Record<HeatSolidId, { label: string; heat: number }> = {
  aluminium: { label: "Aluminium", heat: 900 },
  glass: { label: "Glass", heat: 840 },
  iron: { label: "Iron", heat: 450 },
  copper: { label: "Copper", heat: HEAT_COPPER },
  lead: { label: "Lead", heat: 127.7 },
};

export type HeatBarId = "glass" | "steel" | "copper" | "brass" | "aluminium" | "lead";
export const HEAT_BAR_ORDER: readonly HeatBarId[] = ["glass", "steel", "copper", "brass", "aluminium", "lead"];
/** Coefficients of linear expansion, per K. */
export const HEAT_BARS: Record<HeatBarId, { label: string; alpha: number }> = {
  glass: { label: "Pyrex glass", alpha: 0.32e-5 },
  steel: { label: "Steel", alpha: 1.2e-5 },
  copper: { label: "Copper", alpha: 1.7e-5 },
  brass: { label: "Brass", alpha: 1.8e-5 },
  aluminium: { label: "Aluminium", alpha: 2.5e-5 },
  lead: { label: "Lead", alpha: 2.9e-5 },
};

export type HeatConductorId = "copper" | "aluminium" | "brass" | "steel" | "concrete" | "glass" | "brick" | "wood" | "wool";
export const HEAT_CONDUCTOR_ORDER: readonly HeatConductorId[] = ["copper", "aluminium", "brass", "steel", "concrete", "glass", "brick", "wood", "wool"];
/** Thermal conductivities, W/(m K). */
export const HEAT_CONDUCTORS: Record<HeatConductorId, { label: string; k: number }> = {
  copper: { label: "Copper", k: 385 },
  aluminium: { label: "Aluminium", k: 205 },
  brass: { label: "Brass", k: 109 },
  steel: { label: "Steel", k: 50.2 },
  concrete: { label: "Concrete", k: 0.8 },
  glass: { label: "Glass", k: 0.8 },
  brick: { label: "Insulating brick", k: 0.15 },
  wood: { label: "Wood", k: 0.12 },
  wool: { label: "Glass wool", k: 0.04 },
};

export const HEAT_SIGMA = 5.67e-8;
export const HEAT_WIEN = 2.9e-3;
export const HEAT_ZERO_CELSIUS = 273.15;

/** Density of water, kg/m³, from 0 to 40 °C. */
export function heatWaterDensity(celsius: number): number {
  return 999.97495 * (1 - ((celsius - 3.983035) ** 2 * (celsius + 301.797)) / (522528.9 * (celsius + 69.34881)));
}
