// Ported from Lumen physics-engine (wavemotion.ts: travelling wave, speeds, superposition, reflection). Centum:
// - Every scene has controls and a clock of its own. In Lumen one frequency, one amplitude and one string served six scenes.
// - The clock is the real time in ms, slowed down by one stated factor. Lumen showed one cycle in 2 s whatever the frequency, so a
//   higher note did not look faster, and the wave on the screen did not have the speed that was written beside it.
// - Displacements in air are in micrometres. Lumen gave sound in air the millimetres of the string, far louder than any real sound.
// - A medium brings its own wave speed; the source brings only the frequency.
// - The pulse is not symmetrical, so that front and tail can be told apart after a reflection; two strings can be joined.
// - The two waves that are added may have different amplitudes.
import type { SimulationModel } from "@centum/lab";
import { SHM_TURN, shmClamp, shmClock, shmPick, shmTidy, shmWithin } from "./shm";
import { AIR_GAMMA, airDensity, kelvinOf, SOUND_ROOM, soundSpeed } from "./wave-constants";

/**
 * - travel: y = a sin(kx − ωt + φ), or kx + ωt for the other way; v = ω/k = fλ belongs to the medium, f to the source.
 * - string: v = √(T/μ).
 * - air: v = √(γP/ρ) (Laplace) against √(P/ρ) (Newton), with ρ = PM/RT.
 * - reflect: a pulse f(t − x/v) comes back as r·f(t + x/v − 2L/v), with r = −1 at a fixed end, +1 at a free end and
 *   (v₂ − v₁)/(v₂ + v₁) at a joint; 1 + r of it goes on.
 * - superpose: a₁ sin θ + a₂ sin(θ + φ) = A sin(θ + δ), A² = a₁² + a₂² + 2a₁a₂ cos φ.
 * Times are in ms, displacements in mm (in µm for the wave in air).
 */

export const WAVE_LIMITS = {
  travelF: [120, 400],
  travelAmp: [1, 5],
  travelPhase: [-Math.PI, Math.PI],
  travelPlace: [0.5, 2.5],
  stringTension: [20, 160],
  stringMu: [1, 10],
  stringF: [50, 300],
  airTemp: [-20, 50],
  airPressure: [60, 140],
  reflectAmp: [2, 8],
  superA1: [1, 5],
  superA2: [1, 5],
  superPhi: [-Math.PI, Math.PI],
} as const satisfies Record<string, readonly [number, number]>;

/** Where the clock of each scene starts again: ms, and s for the clap in `air`. */
export const WAVE_ENDS = { travelT: 20, stringT: 40, airT: 4, reflectT: 200, superT: 25 } as const;
/** What one second of Play adds to each clock. A clock in ms that gains 5 in a second runs 200 times slower than real time. */
export const WAVE_RATES = { travelT: 5, stringT: 5, airT: 1, reflectT: 40, superT: 5 } as const;
type Clock = keyof typeof WAVE_ENDS;
const CLOCKS = Object.keys(WAVE_ENDS) as Clock[];

/** Length of string or air in the picture, m. */
export const WAVE_SPAN = 3;
/** The way of the clap, m. */
export const CLAP_WAY = 1000;

export type WaveMedium = "slack" | "tight" | "air";
export const WAVE_MEDIUM_ORDER: readonly WaveMedium[] = ["slack", "tight", "air"];
/** The speed that each medium gives to a wave, m/s, and the size of one step of the amplitude slider, m. */
export const WAVE_MEDIA: Record<WaveMedium, { speed: number; unit: number }> = {
  slack: { speed: 120, unit: 1e-3 },
  tight: { speed: 240, unit: 1e-3 },
  air: { speed: SOUND_ROOM, unit: 1e-6 },
};

export type ReflectEnd = "fixed" | "free" | "heavy" | "light";
export const REFLECT_ENDS: readonly ReflectEnd[] = ["fixed", "free", "heavy", "light"];
/** Speed on the string that the pulse starts on, m/s. */
export const REFLECT_SPEED = 30;
/** Speed on the second string: with four times, or a quarter of, the mass per length it is half or twice as large. */
export const REFLECT_BEYOND: Record<ReflectEnd, number> = { fixed: 0, free: 0, heavy: REFLECT_SPEED / 2, light: REFLECT_SPEED * 2 };
/** Rise and fall of the pulse, ms: the front is steeper than the tail. */
export const PULSE_FRONT = 8;
export const PULSE_TAIL = 24;

/** The two waves of `superpose`: wavelength, m, and frequency, Hz. */
export const SUPER_LAMBDA = 1.5;
export const SUPER_F = 160;
/** The place where the displacements are added in numbers, m. */
export const SUPER_AT = 1;

export type WaveParams = { [K in keyof typeof WAVE_LIMITS]: number } & { travelMedium: WaveMedium; travelWay: number; reflectEnd: ReflectEnd };

export type WaveState = Readonly<Record<Clock, number>> & {
  /** Seconds of Play. */
  readonly t: number;
};

export type WaveResults = Record<(typeof OUTPUTS)[number], number>;

const OUTPUTS = [
  "t",
  "travelT", "travelMedium", "travelWay", "travelF", "travelAmp", "travelPhase", "travelPlace", "travelV", "travelLambda", "travelK", "travelOmega", "travelPeriod", "travelY", "travelNow", "travelTop", "travelAngle",
  "stringT", "stringTension", "stringMu", "stringF", "stringV", "stringLambda", "stringCross",
  "airT", "airTemp", "airPressure", "airKelvin", "airRho", "airV", "airNewton", "airShort", "airDelay", "airGamma",
  "reflectT", "reflectEnd", "reflectAmp", "reflectRatio", "reflectPass", "reflectPhase", "reflectY", "reflectMost",
  "superT", "superA1", "superA2", "superPhi", "superAmp", "superLead", "superY1", "superY2", "superY",
] as const;

/** Phase kx ∓ ωt + φ, rad, at x (m) and t (ms), for a wave to the right (way 1) or to the left (way −1). */
export const wavePhase = (k: number, omega: number, phase: number, way: number, x: number, ms: number) => k * x - way * omega * (ms / 1000) + phase;

/** √(T/μ), m/s, for a mass per length in g/m. */
export const stringSpeed = (tension: number, gramsPerMetre: number) => Math.sqrt(tension / (gramsPerMetre / 1000));

/** The hand's flick at x = 0, as a share of its height, `ms` after it began. */
export function pulseShape(ms: number): number {
  if (ms <= 0 || ms >= PULSE_FRONT + PULSE_TAIL) return 0;
  return 0.5 - 0.5 * Math.cos(Math.PI * (ms < PULSE_FRONT ? ms / PULSE_FRONT : (PULSE_FRONT + PULSE_TAIL - ms) / PULSE_TAIL));
}

/** Share of the height that comes back; negative: upside down. */
export function reflectRatio(end: ReflectEnd): number {
  if (end === "fixed" || end === "free") return end === "fixed" ? -1 : 1;
  const beyond = REFLECT_BEYOND[end];
  return (beyond - REFLECT_SPEED) / (beyond + REFLECT_SPEED);
}

/** The parts of the pulse, as shares of its height, at x (m) and t (ms): on its way out, coming back, and gone on into a second string. */
export function pulseParts(end: ReflectEnd, x: number, ms: number): { out: number; back: number; on: number } {
  const lap = (1000 * WAVE_SPAN) / REFLECT_SPEED;
  const at = (1000 * x) / REFLECT_SPEED;
  const r = reflectRatio(end);
  const beyond = REFLECT_BEYOND[end];
  return {
    out: pulseShape(ms - at),
    back: r * pulseShape(ms + at - 2 * lap),
    on: beyond > 0 ? (1 + r) * pulseShape(ms - lap - (1000 * (x - WAVE_SPAN)) / beyond) : 0,
  };
}

/** Amplitude of two waves of one frequency, `phi` apart, and the phase of the sum, added to kx − ωt like `phi`: positive means behind the first. */
export function addWaves(a1: number, a2: number, phi: number): { amp: number; lead: number } {
  const [along, across] = [shmTidy(a1 + a2 * Math.cos(phi)), shmTidy(a2 * Math.sin(phi))];
  return { amp: shmTidy(Math.hypot(along, across)), lead: Math.abs(across) < 1e-9 ? (along < -1e-9 ? Math.PI : 0) : Math.atan2(across, along) };
}

/** The pulse is already on the string at the start, so that the first picture shows it. */
const START: WaveState = { t: 0, travelT: 0, stringT: 0, airT: 0, reflectT: 40, superT: 0 };
const isClock = (id: string): id is Clock => id in WAVE_ENDS;

function move(state: WaveState, dt: number): WaveState {
  const next: Record<string, number> = { t: Math.max(0, state.t + dt) };
  for (const id of CLOCKS) next[id] = shmClock(state[id], dt * WAVE_RATES[id], WAVE_ENDS[id]);
  return next as WaveState;
}

export const waveModel: SimulationModel<WaveState, WaveParams, WaveResults> = {
  id: "wave",
  defaultParams: {
    travelMedium: "tight",
    travelF: 160,
    travelAmp: 4,
    travelPhase: 0,
    travelWay: 1,
    travelPlace: 1.5,
    stringTension: 90,
    stringMu: 4,
    stringF: 100,
    airTemp: 20,
    airPressure: 100,
    reflectEnd: "fixed",
    reflectAmp: 6,
    superA1: 4,
    superA2: 4,
    superPhi: Math.PI / 2,
  },
  outputs: OUTPUTS,
  stateVariables: CLOCKS,

  initialize: () => START,
  advance: (state, dt) => move(state, dt),
  step: (state, _params, sign) => move(state, sign * 0.05),

  derive(state, params) {
    const p = (key: keyof typeof WAVE_LIMITS) => shmClamp(params[key], WAVE_LIMITS[key]);

    const medium = shmPick(WAVE_MEDIUM_ORDER, params.travelMedium);
    const { speed, unit } = WAVE_MEDIA[medium];
    const [f, amp, phase, place] = [p("travelF"), p("travelAmp"), p("travelPhase"), p("travelPlace")];
    const way = params.travelWay === -1 ? -1 : 1;
    const [omega, k] = [SHM_TURN * f, (SHM_TURN * f) / speed];
    const angle = wavePhase(k, omega, phase, way, place, state.travelT);

    const [tension, mu, stringF] = [p("stringTension"), p("stringMu"), p("stringF")];
    const stringV = stringSpeed(tension, mu);

    const [airTemp, airPressure] = [p("airTemp"), p("airPressure")];
    const [airV, airNewton] = [soundSpeed(airTemp), soundSpeed(airTemp, 1)];

    const end = shmPick(REFLECT_ENDS, params.reflectEnd);
    const [height, ratio] = [p("reflectAmp"), reflectRatio(end)];
    const parts = pulseParts(end, WAVE_SPAN, state.reflectT);

    const [a1, a2, phi] = [p("superA1"), p("superA2"), p("superPhi")];
    const sum = addWaves(a1, a2, phi);
    const theta = wavePhase(SHM_TURN / SUPER_LAMBDA, SHM_TURN * SUPER_F, 0, 1, SUPER_AT, state.superT);
    const [y1, y2] = [shmTidy(a1 * Math.sin(theta)), shmTidy(a2 * Math.sin(theta + phi))];

    return {
      t: state.t,

      travelT: state.travelT,
      travelMedium: WAVE_MEDIUM_ORDER.indexOf(medium),
      travelWay: way,
      travelF: f,
      travelAmp: amp,
      travelPhase: phase,
      travelPlace: place,
      travelV: speed,
      travelLambda: speed / f,
      travelK: k,
      travelOmega: omega,
      travelPeriod: 1000 / f,
      travelY: shmTidy(amp * Math.sin(angle)),
      travelNow: shmTidy(-way * omega * amp * unit * Math.cos(angle)),
      travelTop: omega * amp * unit,
      travelAngle: shmWithin(angle),

      stringT: state.stringT,
      stringTension: tension,
      stringMu: mu,
      stringF,
      stringV: shmTidy(stringV),
      stringLambda: shmTidy(stringV / stringF),
      stringCross: (1000 * WAVE_SPAN) / stringV,

      airT: state.airT,
      airTemp,
      airPressure,
      airKelvin: kelvinOf(airTemp),
      airRho: airDensity(airPressure, airTemp),
      airV,
      airNewton,
      airShort: 100 * (1 - airNewton / airV),
      airDelay: CLAP_WAY / airV,
      airGamma: AIR_GAMMA,

      reflectT: state.reflectT,
      reflectEnd: REFLECT_ENDS.indexOf(end),
      reflectAmp: height,
      reflectRatio: shmTidy(ratio),
      reflectPass: end === "heavy" || end === "light" ? shmTidy(1 + ratio) : 0,
      reflectPhase: ratio < 0 ? Math.PI : 0,
      reflectY: shmTidy(height * (parts.out + parts.back)),
      reflectMost: shmTidy(height * (1 + ratio)),

      superT: state.superT,
      superA1: a1,
      superA2: a2,
      superPhi: phi,
      superAmp: sum.amp,
      superLead: sum.lead,
      superY1: y1,
      superY2: y2,
      superY: shmTidy(y1 + y2),
    };
  },

  getVariable: (state, id) => (isClock(id) ? state[id] : undefined),
  setVariable: (state, id, value) => (isClock(id) ? { ...state, [id]: shmClamp(value, [0, WAVE_ENDS[id]]) } : state),
};
