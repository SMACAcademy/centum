import { GAS_R, GASES } from "./gas-constants";

/**
 * What the XI-14 models (`wave`, `sound`) read about air, and the speed of sound in it.
 *
 * R comes from the facts module, γ = 7/5 from the gas constants (air is taken as a gas of two-atom molecules).
 */

/** Mass of one mole of air, kg/mol: 29.0 × 10⁻³, the value of the NCERT Physics Part II 2026-27 reprint, chapter 14; checked 2026-12-23. */
export const AIR_MOLAR = 0.029;
export const AIR_GAMMA = GASES.di.gamma;
export const kelvinOf = (celsius: number) => celsius + 273.15;

/**
 * Speed of sound in dry air as measured, m/s: 331 at 0 °C (experimental value in the NCERT chapter 14 text) and 343 at 20 °C (the
 * same chapter). https://sengpielaudio.com/calculator-speedsound.htm gives 331.3 and 343. Both checked 2026-12-23.
 */
export const SOUND_MEASURED: readonly (readonly [celsius: number, speed: number])[] = [[0, 331], [20, 343]];
/** The speed of sound where a scene does not ask for the temperature: air at 20 °C, m/s. */
export const SOUND_ROOM = 343;

/** ρ = PM/RT, kg/m³, for a pressure in kPa. */
export const airDensity = (kPa: number, celsius: number) => (kPa * 1000 * AIR_MOLAR) / (GAS_R * kelvinOf(celsius));
/** √(γP/ρ) = √(γRT/M), m/s. With γ = 1 it is Newton's value. */
export const soundSpeed = (celsius: number, gamma: number = AIR_GAMMA) => Math.sqrt((gamma * GAS_R * kelvinOf(celsius)) / AIR_MOLAR);

/**
 * The end correction of a tube without a flange, as a share of its inner diameter: 0.6133 of the radius (Levine and Schwinger, 1948),
 * rounded to 0.3 of the diameter. https://en.wikipedia.org/wiki/End_correction, checked 2026-12-23.
 */
export const TUBE_END = 0.3;
