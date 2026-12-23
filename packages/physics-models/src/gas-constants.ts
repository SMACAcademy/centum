import { fact } from "@centum/facts";

/**
 * What both XI-11 models (`gasprocess`, `heatengine`) read. R comes from the facts module, so the labs and the questions use one
 * value. Pressures are in kPa and volumes in litres, so P × V comes out in joules (1 kPa × 1 L = 1 J).
 *
 * γ and C_v are those of an ideal gas: 3R/2 with one atom to a molecule, 5R/2 with two (rigid molecules). For helium the first
 * holds at every temperature here. For nitrogen the second is true to 1% at 300 K and about 5% too small at 600 K, so no gas in
 * `gasprocess` is taken above 600 K.
 */

/** J/(mol K). */
export const GAS_R = fact("R_gas").value;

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
