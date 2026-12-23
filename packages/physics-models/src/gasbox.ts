// Ported from Lumen physics-engine (gasbox.ts: the cylinder and the ideal gas equation). Centum:
// - Every scene has controls of its own. In Lumen one gas, temperature, volume and amount served every scene.
// - No gas is taken where it would be a liquid or a solid. Lumen let carbon dioxide and methane be ideal gases at 100 K.
// - k is R divided by N_A. Lumen rounded R, k and N_A separately, so that ½mv² and (3/2)kT differed by 0.1%.
// - Two scenes are new: one gas law at a time, and two gases in one box.
import type { SimulationModel } from "@centum/lab";
import { GAS_NA, GAS_R, GAS_SPECIES, gasClamp, gasKinetic, gasPick, gasRms, type GasSpecies, gasTidy } from "./gas-constants";

/**
 * An ideal gas in a cylinder with a piston. μ is the amount in moles, n the number of molecules in a cubic metre.
 *   PV = μRT, and from the hits of the molecules on the walls P = ⅓nm(v²)av; the two are one because ½m(v²)av = (3/2)kT.
 * Two gases in one box do not disturb each other: each has the pressure μ₁RT/V that it would have alone, and these add up.
 *
 * The coldest and densest states here: carbon dioxide at 250 K and 260 kPa (it turns liquid there only above 1.8 MPa), nitrogen
 * at 200 K. All are gases, and the ideal gas law holds within about 3%.
 */

export const GASBOX_LIMITS = {
  boxTemp: [250, 500],
  boxVolume: [12, 48],
  boxAmount: [0.5, 1.5],
  lawTemp: [200, 450],
  lawVolume: [10, 40],
  lawPressure: [100, 200],
  lawAmount: [0.5, 1.5],
  mixLight: [0.1, 1.2],
  mixHeavy: [0.1, 1.2],
  mixTemp: [250, 450],
  mixVolume: [20, 50],
} as const satisfies Record<string, readonly [number, number]>;

export type BoxGas = "he" | "n2" | "co2";
export const GASBOX_GAS_ORDER: readonly BoxGas[] = ["he", "n2", "co2"];
export type GasLaw = "boyle" | "charles" | "pressure";
export const GASBOX_LAW_ORDER: readonly GasLaw[] = ["boyle", "charles", "pressure"];
/** The two gases of the mixture. */
export const GASBOX_MIX: readonly [GasSpecies, GasSpecies] = ["he", "o2"];

/** Molecules drawn for each mole. */
export const GASBOX_DOTS = 20;
/** How far a molecule of 1000 m/s gets in one second of Play, in lengths of the longest box; a box is half as high as that. */
const PACE = 0.3;
const CLOCK = 3600;

/** Lengths and heights of a box of `litres`, which could be `most` litres long, that a molecule covers in one second of Play. */
export const gasboxPace = (speed: number, litres: number, most: number): [across: number, up: number] => [((PACE * speed) / 1000) * (most / litres), (2 * PACE * speed) / 1000];

export type GasboxParams = { [K in keyof typeof GASBOX_LIMITS]: number } & { boxGas: BoxGas; law: GasLaw };

export interface GasboxState {
  /** Seconds of Play. */
  readonly t: number;
  /** How far a molecule of rms speed (of the helium, in the mixture) has come, in lengths and in heights of its box. */
  readonly boxAcross: number;
  readonly boxUp: number;
  readonly lawAcross: number;
  readonly lawUp: number;
  readonly mixAcross: number;
  readonly mixUp: number;
}

export type GasboxResults = {
  t: number;

  boxGas: number;
  boxTemp: number;
  boxVolume: number;
  boxAmount: number;
  /** From PV = μRT, kPa. */
  boxPressure: number;
  /** From ⅓ρv²rms, kPa. */
  boxKinetic: number;
  /** Average translational kinetic energy of a molecule, J. */
  boxKe: number;
  /** Molecules in a cubic metre. */
  boxNumber: number;
  boxMolecules: number;
  boxRms: number;
  /** kg/m³. */
  boxDensity: number;
  boxAcross: number;
  boxUp: number;

  law: number;
  lawT: number;
  lawV: number;
  lawP: number;
  lawAmount: number;
  /** PV in J, V/T in L/K and P/T in kPa/K. */
  lawProduct: number;
  lawVolumeRatio: number;
  lawPressureRatio: number;
  lawAcross: number;
  lawUp: number;

  mixLight: number;
  mixHeavy: number;
  mixTemp: number;
  mixVolume: number;
  /** kPa. */
  mixLightP: number;
  mixHeavyP: number;
  mixP: number;
  /** Helium's share of the molecules, %. */
  mixLightShare: number;
  mixKe: number;
  mixLightRms: number;
  mixHeavyRms: number;
  mixAcross: number;
  mixUp: number;
};

const OUTPUTS = [
  "t",
  "boxGas", "boxTemp", "boxVolume", "boxAmount", "boxPressure", "boxKinetic", "boxKe", "boxNumber", "boxMolecules", "boxRms", "boxDensity", "boxAcross", "boxUp",
  "law", "lawT", "lawV", "lawP", "lawAmount", "lawProduct", "lawVolumeRatio", "lawPressureRatio", "lawAcross", "lawUp",
  "mixLight", "mixHeavy", "mixTemp", "mixVolume", "mixLightP", "mixHeavyP", "mixP", "mixLightShare", "mixKe", "mixLightRms", "mixHeavyRms", "mixAcross", "mixUp",
] as const satisfies readonly (keyof GasboxResults)[];

/** Pressure of `moles` of an ideal gas, kPa, in litres and kelvin. */
export const gasboxPressure = (moles: number, kelvin: number, litres: number) => (moles * GAS_R * kelvin) / litres;

const limited = (params: GasboxParams) => (key: keyof typeof GASBOX_LIMITS) => gasClamp(params[key], GASBOX_LIMITS[key]);

/** The state of the gas on its law: the third quantity follows from the held one and the one that moves. */
function lawState(params: GasboxParams) {
  const p = limited(params);
  const law = gasPick(GASBOX_LAW_ORDER, params.law);
  const [amount, T] = [p("lawAmount"), p("lawTemp")];
  const V = law === "charles" ? (amount * GAS_R * T) / p("lawPressure") : p("lawVolume");
  return { law, amount, T, V, P: gasboxPressure(amount, T, V) };
}

/** The longest box of the laws scene, L: room for the largest volume at constant pressure. */
export const GASBOX_LAW_MOST = 60;

const START: GasboxState = { t: 0, boxAcross: 0, boxUp: 0, lawAcross: 0, lawUp: 0, mixAcross: 0, mixUp: 0 };

function move(state: GasboxState, dt: number, params: GasboxParams): GasboxState {
  const p = limited(params);
  const box = gasboxPace(gasRms(p("boxTemp"), GAS_SPECIES[gasPick(GASBOX_GAS_ORDER, params.boxGas)].molar), p("boxVolume"), GASBOX_LIMITS.boxVolume[1]);
  const at = lawState(params);
  // This cylinder stands upright: its piston is the far wall, and its width never changes.
  const law = gasboxPace(gasRms(at.T, GAS_SPECIES.n2.molar), at.V, GASBOX_LAW_MOST);
  const mix = gasboxPace(gasRms(p("mixTemp"), GAS_SPECIES[GASBOX_MIX[0]].molar), p("mixVolume"), GASBOX_LIMITS.mixVolume[1]);
  return {
    t: (state.t + dt) % CLOCK,
    boxAcross: state.boxAcross + box[0] * dt,
    boxUp: state.boxUp + box[1] * dt,
    lawAcross: state.lawAcross + law[0] * dt,
    lawUp: state.lawUp + law[1] * dt,
    mixAcross: state.mixAcross + mix[0] * dt,
    mixUp: state.mixUp + mix[1] * dt,
  };
}

export const gasboxModel: SimulationModel<GasboxState, GasboxParams, GasboxResults> = {
  id: "gasbox",
  defaultParams: {
    boxGas: "n2",
    boxTemp: 300,
    boxVolume: 24,
    boxAmount: 1,
    law: "boyle",
    lawTemp: 300,
    lawVolume: 15,
    lawPressure: 120,
    lawAmount: 1,
    mixLight: 0.4,
    mixHeavy: 0.8,
    mixTemp: 300,
    mixVolume: 25,
  },
  outputs: OUTPUTS,
  stateVariables: [],

  initialize: () => START,
  advance: (state, dt, params) => move(state, dt, params),
  step: (state, params, sign) => (state.t + sign * 0.25 <= 0 ? START : move(state, sign * 0.25, params)),

  derive(state, params) {
    const p = limited(params);

    const boxGas = gasPick(GASBOX_GAS_ORDER, params.boxGas);
    const { molar } = GAS_SPECIES[boxGas];
    const [boxTemp, boxVolume, boxAmount] = [p("boxTemp"), p("boxVolume"), p("boxAmount")];
    const boxRms = gasRms(boxTemp, molar);
    // g/L is kg/m³.
    const boxDensity = (boxAmount * molar) / boxVolume;

    const { law, amount, T, V, P } = lawState(params);

    const [mixLight, mixHeavy, mixTemp, mixVolume] = [p("mixLight"), p("mixHeavy"), p("mixTemp"), p("mixVolume")];
    const [mixLightP, mixHeavyP] = [gasboxPressure(mixLight, mixTemp, mixVolume), gasboxPressure(mixHeavy, mixTemp, mixVolume)];

    return {
      t: Math.max(0, state.t),

      boxGas: GASBOX_GAS_ORDER.indexOf(boxGas),
      boxTemp,
      boxVolume,
      boxAmount,
      boxPressure: gasTidy(gasboxPressure(boxAmount, boxTemp, boxVolume)),
      boxKinetic: gasTidy((boxDensity * boxRms ** 2) / 3 / 1000),
      boxKe: gasKinetic(boxTemp),
      boxNumber: (boxAmount * GAS_NA) / (boxVolume / 1000),
      boxMolecules: boxAmount * GAS_NA,
      boxRms,
      boxDensity,
      boxAcross: state.boxAcross,
      boxUp: state.boxUp,

      law: GASBOX_LAW_ORDER.indexOf(law),
      lawT: T,
      lawV: gasTidy(V),
      lawP: gasTidy(P),
      lawAmount: amount,
      lawProduct: gasTidy(P * V),
      lawVolumeRatio: gasTidy(V / T),
      lawPressureRatio: gasTidy(P / T),
      lawAcross: state.lawAcross,
      lawUp: state.lawUp,

      mixLight,
      mixHeavy,
      mixTemp,
      mixVolume,
      mixLightP: gasTidy(mixLightP),
      mixHeavyP: gasTidy(mixHeavyP),
      mixP: gasTidy(mixLightP + mixHeavyP),
      mixLightShare: gasTidy((100 * mixLight) / (mixLight + mixHeavy)),
      mixKe: gasKinetic(mixTemp),
      mixLightRms: gasRms(mixTemp, GAS_SPECIES[GASBOX_MIX[0]].molar),
      mixHeavyRms: gasRms(mixTemp, GAS_SPECIES[GASBOX_MIX[1]].molar),
      mixAcross: state.mixAcross,
      mixUp: state.mixUp,
    };
  },

  getVariable: () => undefined,
  setVariable: (state) => state,
};
