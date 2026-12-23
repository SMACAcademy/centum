import { fact } from "@centum/facts";

/**
 * What the XI-11 models (`gasprocess`, `heatengine`) and the XI-12 ones (`gasbox`, `molecules`) read. R and N_A come from the
 * facts module, so the labs and the questions use one value. Pressures are in kPa and volumes in litres, so P × V comes out in
 * joules (1 kPa × 1 L = 1 J).
 *
 * γ and C_v are those of an ideal gas: 3R/2 with one atom to a molecule, 5R/2 with two (rigid molecules). For helium the first
 * holds at every temperature here. For nitrogen the second is true to 1% at 300 K and about 5% too small at 600 K, so no gas in
 * `gasprocess` is taken above 600 K.
 */

/** J/(mol K). */
export const GAS_R = fact("R_gas").value;
/** Molecules in one mole, 1/mol. */
export const GAS_NA = fact("NA").value;
/** Boltzmann's constant, J/K: R shared among the molecules of a mole, so that PV = μRT and PV = NkT give one pressure. 1.38 × 10⁻²³. */
export const GAS_KB = GAS_R / GAS_NA;

/** The gases of the XI-12 models (`gasbox`, `molecules`). `molar` is the molar mass in g/mol, as whole numbers. */
export type GasSpecies = "he" | "n2" | "o2" | "co2";
export const GAS_SPECIES: Record<GasSpecies, { name: string; molar: number }> = {
  he: { name: "helium", molar: 4 },
  n2: { name: "nitrogen", molar: 28 },
  o2: { name: "oxygen", molar: 32 },
  co2: { name: "carbon dioxide", molar: 44 },
};
/** √(3RT/M), m/s, for a molar mass in g/mol. */
export const gasRms = (kelvin: number, molar: number) => Math.sqrt((3 * GAS_R * kelvin) / (molar / 1000));
/** The average speed, √(8RT/(πM)), m/s: 0.92 of the rms speed. */
export const gasMeanSpeed = (kelvin: number, molar: number) => Math.sqrt((8 * GAS_R * kelvin) / (Math.PI * (molar / 1000)));
/** (3/2)kT, J: the average translational kinetic energy of a molecule of any gas. */
export const gasKinetic = (kelvin: number) => 1.5 * GAS_KB * kelvin;

export type GasKind = "mono" | "di";
export const GAS_ORDER: readonly GasKind[] = ["mono", "di"];
/** `cv` is the molar heat capacity at constant volume, in units of R. */
export const GASES: Record<GasKind, { label: string; gamma: number; cv: number }> = {
  mono: { label: "One atom (helium)", gamma: 5 / 3, cv: 1.5 },
  di: { label: "Two atoms (nitrogen)", gamma: 7 / 5, cv: 2.5 },
};

export const gasClamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
/** Whole results come out whole, and −0 as 0. */
export const gasTidy = (v: number) => (Math.abs(v) < 1e-9 ? 0 : Number(v.toPrecision(13)));
export const gasPick = <T extends string>(order: readonly T[], id: T): T => (order.includes(id) ? id : order[0]!);
