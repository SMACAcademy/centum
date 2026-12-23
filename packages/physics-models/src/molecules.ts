// Ported from Lumen physics-engine (gasbox.ts: speeds, degrees of freedom and mean free path). Centum:
// - Every scene has controls of its own; two gases can be compared, each at its own temperature.
// - The mean free path is worked out from the number density, and the gas is either sealed in or kept at one pressure. Lumen's
//   formula k_BT/(√2πd²P) looks as if a hotter gas always had the longer path.
// - Vibration can be added, and the model says how much of it is really awake at the temperature. Lumen left it out.
import type { SimulationModel } from "@centum/lab";
import { GAS_KB, GAS_R, GAS_SPECIES, gasClamp, gasKinetic, gasMeanSpeed, gasPick, gasRms, type GasSpecies, gasTidy } from "./gas-constants";

/**
 * Speeds. They are spread as Maxwell's law says: a share (4/√π)(v²/v_p³)e^(−v²/v_p²) dv, with the most probable speed
 * v_p = √(2RT/M), average speed √(8RT/πM) and rms speed √(3RT/M). The exams name only the last.
 *
 * Freedom. Each square term in the energy of a molecule has ½kT on average: 3 for moving, 0, 2 or 3 for turning, and 2 for each
 * vibration (moving and stretching). C_v = (f/2)R, C_p = C_v + R. This is the classical law. A real vibration with the
 * characteristic temperature θ adds only R x²eˣ/(eˣ − 1)², x = θ/T, to C_v.
 *
 * Path. λ = 1/(√2 π d² n); √2 because the other molecules move too. n changes when the gas is squeezed or, at one pressure,
 * warmed. One molecule has v̄/λ collisions each second, with the average speed v̄.
 */

export const MOLECULES_LIMITS = {
  speedTempA: [250, 500],
  speedTempB: [250, 500],
  freeTemp: [200, 1000],
  pathPressure: [50, 200],
  pathTemp: [250, 450],
  pathDiameter: [0.25, 0.5],
} as const satisfies Record<string, readonly [number, number]>;

export const MOLECULES_GAS_ORDER: readonly GasSpecies[] = ["he", "n2", "o2", "co2"];

export type MoleculeKind = "mono" | "di" | "poly";
export const MOLECULES_KIND_ORDER: readonly MoleculeKind[] = ["mono", "di", "poly"];
/**
 * `theta` is the characteristic temperature hν/k of the slowest vibration, K: 2330 cm⁻¹ for nitrogen and 1306 cm⁻¹ for methane.
 * `measured` is C_v at 300 K, J/(mol K): the tables' C_p (20.8, 29.1 and 35.8) less R.
 * Source: NIST Chemistry WebBook, read 2026-12-23. Methane: C_p 35.76 at 300 K; slowest vibration 1306 cm⁻¹. Nitrogen: C_p 29.12
 * from its fitted curve; vibration 2358.57 − 2 × 14.324 = 2330 cm⁻¹. Helium: 5R/2.
 */
export const MOLECULES_KINDS: Record<MoleculeKind, { name: string; turning: number; theta: number; measured: number }> = {
  mono: { name: "helium, one atom", turning: 0, theta: 0, measured: 12.5 },
  di: { name: "nitrogen, two atoms", turning: 2, theta: 3350, measured: 20.8 },
  poly: { name: "methane, five atoms", turning: 3, theta: 1880, measured: 27.4 },
};

export type PathHold = "volume" | "pressure";
export const MOLECULES_HOLD_ORDER: readonly PathHold[] = ["volume", "pressure"];
/** The temperature at which the pressure of the path scene is set, K. */
export const MOLECULES_PATH_START = 300;
/** The molecules of the path scene have the mass of nitrogen. */
const PATH_MOLAR = GAS_SPECIES.n2.molar;
/** The path scene runs this many times slower than a gas. */
export const MOLECULES_SLOWER = 5e9;
/** Lengths of its small box that a molecule of 1000 m/s covers in a second of Play. */
const PACE = 0.5;
const CLOCK = 3600;

export type MoleculesParams = { [K in keyof typeof MOLECULES_LIMITS]: number } & {
  speedGasA: GasSpecies;
  speedGasB: GasSpecies;
  kind: MoleculeKind;
  motion: "rigid" | "vibrating";
  pathHold: PathHold;
};

export interface MoleculesState {
  /** Seconds of Play. */
  readonly t: number;
  /** How far a molecule of rms speed has come in the two small boxes, in lengths of the box. */
  readonly runA: number;
  readonly runB: number;
  /** How far the molecule of the path scene has come, in mean free paths. */
  readonly pathRun: number;
}

export type MoleculesResults = {
  t: number;

  speedGasA: number;
  speedGasB: number;
  speedTempA: number;
  speedTempB: number;
  rmsA: number;
  rmsB: number;
  /** How many times as fast B is. */
  rmsRatio: number;
  /** Average translational kinetic energy, J. */
  keA: number;
  keB: number;
  averageA: number;
  averageB: number;
  probableA: number;
  probableB: number;
  runA: number;
  runB: number;

  kind: number;
  vibrating: number;
  freeTemp: number;
  moving: number;
  turning: number;
  /** Terms for vibration: 2 for one vibration, or 0. */
  vibration: number;
  freedom: number;
  /** J for each molecule: all of it, and the part of moving. */
  moleculeEnergy: number;
  movingEnergy: number;
  /** J for each mole. */
  moleEnergy: number;
  cv: number;
  cp: number;
  gamma: number;
  cvMeasured: number;
  /** % of R that the slowest vibration really adds to C_v at this temperature. */
  awake: number;

  pathHold: number;
  pathTemp: number;
  pathDiameter: number;
  pathStartPressure: number;
  /** kPa. */
  pathPressureNow: number;
  /** Molecules in a cubic metre. */
  pathNumber: number;
  /** nm. */
  freePath: number;
  pathSpacing: number;
  /** The free path in diameters. */
  pathRatio: number;
  pathSpeed: number;
  /** Collisions of one molecule in a second, and the time between two, s. */
  pathRate: number;
  pathTime: number;
  pathRun: number;
};

const OUTPUTS = [
  "t",
  "speedGasA", "speedGasB", "speedTempA", "speedTempB", "rmsA", "rmsB", "rmsRatio", "keA", "keB", "averageA", "averageB", "probableA", "probableB", "runA", "runB",
  "kind", "vibrating", "freeTemp", "moving", "turning", "vibration", "freedom", "moleculeEnergy", "movingEnergy", "moleEnergy", "cv", "cp", "gamma", "cvMeasured", "awake",
  "pathHold", "pathTemp", "pathDiameter", "pathStartPressure", "pathPressureNow", "pathNumber", "freePath", "pathSpacing", "pathRatio", "pathSpeed", "pathRate", "pathTime", "pathRun",
] as const satisfies readonly (keyof MoleculesResults)[];

/** The most probable speed, √(2RT/M), m/s. */
export const moleculesProbable = (kelvin: number, molar: number) => Math.sqrt((2 * GAS_R * kelvin) / (molar / 1000));

/** Share of the molecules in each m/s of speed near `v`, when the most probable speed is `probable`. */
export function moleculesSpread(v: number, probable: number): number {
  const x = v / probable;
  return ((4 / Math.sqrt(Math.PI)) * x * x * Math.exp(-x * x)) / probable;
}

/** Mean free path, m, for a number density in 1/m³ and a diameter in nm. */
export const moleculesFreePath = (density: number, nanometres: number) => 1 / (Math.SQRT2 * Math.PI * (nanometres * 1e-9) ** 2 * density);

/** The share of R that a vibration of characteristic temperature `theta` adds to C_v at `kelvin`. */
export function moleculesAwake(theta: number, kelvin: number): number {
  if (theta <= 0) return 0;
  const x = theta / kelvin;
  return (x * x * Math.exp(x)) / (Math.exp(x) - 1) ** 2;
}

const limited = (params: MoleculesParams) => (key: keyof typeof MOLECULES_LIMITS) => gasClamp(params[key], MOLECULES_LIMITS[key]);

function pathState(params: MoleculesParams) {
  const p = limited(params);
  const hold = gasPick(MOLECULES_HOLD_ORDER, params.pathHold);
  const [start, T, d] = [p("pathPressure"), p("pathTemp"), p("pathDiameter")];
  const pressure = hold === "volume" ? (start * T) / MOLECULES_PATH_START : start;
  const density = (pressure * 1000) / (GAS_KB * T);
  return { hold, start, T, d, pressure, density, path: moleculesFreePath(density, d), speed: gasMeanSpeed(T, PATH_MOLAR) };
}

const START: MoleculesState = { t: 0, runA: 0, runB: 0, pathRun: 0 };

function move(state: MoleculesState, dt: number, params: MoleculesParams): MoleculesState {
  const p = limited(params);
  const molar = (id: GasSpecies) => GAS_SPECIES[gasPick(MOLECULES_GAS_ORDER, id)].molar;
  const { speed, path } = pathState(params);
  return {
    t: (state.t + dt) % CLOCK,
    runA: state.runA + ((PACE * gasRms(p("speedTempA"), molar(params.speedGasA))) / 1000) * dt,
    runB: state.runB + ((PACE * gasRms(p("speedTempB"), molar(params.speedGasB))) / 1000) * dt,
    pathRun: state.pathRun + (speed / path / MOLECULES_SLOWER) * dt,
  };
}

export const moleculesModel: SimulationModel<MoleculesState, MoleculesParams, MoleculesResults> = {
  id: "molecules",
  defaultParams: {
    speedGasA: "o2",
    speedTempA: 300,
    speedGasB: "he",
    speedTempB: 300,
    kind: "di",
    motion: "rigid",
    freeTemp: 300,
    pathHold: "volume",
    pathPressure: 100,
    pathTemp: 300,
    pathDiameter: 0.37,
  },
  outputs: OUTPUTS,
  stateVariables: [],

  initialize: () => START,
  advance: (state, dt, params) => move(state, dt, params),
  step: (state, params, sign) => (state.t + sign * 0.25 <= 0 ? START : move(state, sign * 0.25, params)),

  derive(state, params) {
    const p = limited(params);

    const [gasA, gasB] = [gasPick(MOLECULES_GAS_ORDER, params.speedGasA), gasPick(MOLECULES_GAS_ORDER, params.speedGasB)];
    const [tempA, tempB] = [p("speedTempA"), p("speedTempB")];
    const [molarA, molarB] = [GAS_SPECIES[gasA].molar, GAS_SPECIES[gasB].molar];
    const [rmsA, rmsB] = [gasRms(tempA, molarA), gasRms(tempB, molarB)];

    const kind = gasPick(MOLECULES_KIND_ORDER, params.kind);
    const { turning, theta, measured } = MOLECULES_KINDS[kind];
    const freeTemp = p("freeTemp");
    // One atom alone has nothing to vibrate against.
    const vibration = params.motion === "vibrating" && kind !== "mono" ? 2 : 0;
    const freedom = 3 + turning + vibration;
    const cv = (freedom / 2) * GAS_R;

    const path = pathState(params);

    return {
      t: Math.max(0, state.t),

      speedGasA: MOLECULES_GAS_ORDER.indexOf(gasA),
      speedGasB: MOLECULES_GAS_ORDER.indexOf(gasB),
      speedTempA: tempA,
      speedTempB: tempB,
      rmsA,
      rmsB,
      rmsRatio: gasTidy(rmsB / rmsA),
      keA: gasKinetic(tempA),
      keB: gasKinetic(tempB),
      averageA: gasMeanSpeed(tempA, molarA),
      averageB: gasMeanSpeed(tempB, molarB),
      probableA: moleculesProbable(tempA, molarA),
      probableB: moleculesProbable(tempB, molarB),
      runA: state.runA,
      runB: state.runB,

      kind: MOLECULES_KIND_ORDER.indexOf(kind),
      vibrating: params.motion === "vibrating" ? 1 : 0,
      freeTemp,
      moving: 3,
      turning,
      vibration,
      freedom,
      moleculeEnergy: (freedom / 2) * GAS_KB * freeTemp,
      movingEnergy: gasKinetic(freeTemp),
      moleEnergy: gasTidy(cv * freeTemp),
      cv,
      cp: cv + GAS_R,
      gamma: gasTidy((freedom + 2) / freedom),
      cvMeasured: measured,
      awake: gasTidy(100 * moleculesAwake(theta, freeTemp)),

      pathHold: MOLECULES_HOLD_ORDER.indexOf(path.hold),
      pathTemp: path.T,
      pathDiameter: path.d,
      pathStartPressure: path.start,
      pathPressureNow: gasTidy(path.pressure),
      pathNumber: path.density,
      freePath: gasTidy(path.path * 1e9),
      pathSpacing: 1e9 / Math.cbrt(path.density),
      pathRatio: gasTidy((path.path * 1e9) / path.d),
      pathSpeed: path.speed,
      pathRate: path.speed / path.path,
      pathTime: path.path / path.speed,
      pathRun: state.pathRun,
    };
  },

  getVariable: () => undefined,
  setVariable: (state) => state,
};
