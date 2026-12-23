// Ported from Lumen physics-engine (wavemotion.ts: standing waves, resonance tube, beats, Doppler). Centum:
// - Every scene has controls and a clock of its own. In Lumen one frequency was the fork of the tube, a note of the beats and the
//   source of the Doppler scene.
// - The loudness over the tube comes from the formula of a damped air column. Lumen joined a bell curve around the nearest resonance
//   to the next one, with a corner between them.
// - The speed of sound is worked out from lengths read to 1 mm, as in the experiment. Lumen put in the lengths that it had worked out
//   from the speed, and got the same speed back.
// - Beats and wavefronts have their true frequencies, slowed by a stated factor. Lumen cut the beats at 16 a second and drew
//   wavefronts whatever the frequency.
// - The harmonic, the overtone and the place in the list are three separate numbers.
import type { SimulationModel } from "@centum/lab";
import { SHM_TURN, shmClamp, shmClock, shmPick, shmTidy } from "./shm";
import { SOUND_ROOM, soundSpeed, TUBE_END } from "./wave-constants";

/**
 * - standing: string or open pipe f = nv/2L, n = 1, 2, 3 …; pipe closed at one end f = mv/4L, m = 1, 3, 5 …. No end correction here.
 * - tube: L + e = λ/4, 3λ/4, 5λ/4 with e = 0.3d, so v = 2f(l₂ − l₁).
 * - beats: cos 2πf₁t + cos 2πf₂t = 2 cos(π(f₁ − f₂)t) cos(π(f₁ + f₂)t).
 * - doppler: f′ = f(v + v_o)/(v − v_s), each speed positive towards the other; the wavefronts are where they really are.
 */

export const SOUND_LIMITS = {
  standN: [1, 5],
  standL: [0.3, 1.2],
  standV: [240, 400],
  standAir: [320, 360],
  tubeF: [300, 600],
  tubeColumn: [5, 100],
  tubeD: [2, 6],
  tubeTemp: [0, 40],
  beatF1: [244, 256],
  beatF2: [244, 256],
  dopF: [300, 900],
  dopVs: [-100, 100],
  dopVo: [-100, 100],
} as const satisfies Record<string, readonly [number, number]>;

/** Where the clocks start again: s for the beats, ms for the Doppler scene; and what one second of Play adds to them. */
export const SOUND_ENDS = { beatT: 1, dopT: 16 } as const;
export const SOUND_RATES = { beatT: 0.25, dopT: 2 } as const;
type Clock = keyof typeof SOUND_ENDS;

export type StandSystem = "string" | "open" | "closed";
export const STAND_SYSTEMS: readonly StandSystem[] = ["string", "open", "closed"];
/** One oscillation of the standing wave is shown in this many seconds, whatever its frequency. */
export const STAND_SHOWN = 1.6;

/** Where source and listener are at t = 0, and the length of the way in view, m. */
export const DOP_SOURCE = 2.4;
export const DOP_LISTENER = 6.6;
export const DOP_VIEW = 9;
/** How strongly the air column is damped: chosen for the picture, not measured. */
export const TUBE_DAMPING = 0.1;
/** A column this close to a resonance, in cm, is said to resonate. */
export const TUBE_NEAR = 0.5;

export type SoundParams = { [K in keyof typeof SOUND_LIMITS]: number } & { standSystem: StandSystem };
export interface SoundState {
  /** Seconds of Play. */
  readonly t: number;
  readonly beatT: number;
  readonly dopT: number;
}
export type SoundResults = Record<(typeof OUTPUTS)[number], number>;

const OUTPUTS = [
  "t",
  "standSystem", "standN", "standL", "standV", "standAir", "standSpeed", "standHarm", "standOver", "standF", "standF1", "standLambda", "standNodes", "standAnti",
  "tubeF", "tubeColumn", "tubeD", "tubeTemp", "tubeTrue", "tubeLambda", "tubeE", "tubeFirst", "tubeSecond", "tubeSpeed", "tubeNaive", "tubeFound", "tubeLoud", "tubeNear",
  "beatT", "beatF1", "beatF2", "beatFreq", "beatPeriod", "beatMean", "beatSlow", "beatNow",
  "dopT", "dopF", "dopVs", "dopVo", "dopHeard", "dopShift", "dopAhead", "dopBehind", "dopMeet",
] as const;

/** Which harmonic the n-th vibration is: only the odd ones exist in a pipe closed at one end. */
export const standHarmonic = (system: StandSystem, n: number) => (system === "closed" ? 2 * n - 1 : n);
/** Angle of the shape for one metre, rad/m: 2π/λ. */
export const standK = (system: StandSystem, n: number, length: number) => ((system === "closed" ? 0.5 : 1) * standHarmonic(system, n) * Math.PI) / length;
/** Displacement along the string or pipe, from −1 to 1, at the moment of greatest swing. The closed end of the pipe is at x = 0. */
export const standShape = (system: StandSystem, n: number, length: number, x: number) => (system === "open" ? Math.cos : Math.sin)(standK(system, n, length) * x);

/** Places of the displacement nodes and antinodes, as shares of the length. */
export function standPoints(system: StandSystem, n: number): { nodes: number[]; antinodes: number[] } {
  const list = (count: number, at: (j: number) => number) => Array.from({ length: count }, (_, j) => at(j));
  if (system === "string") return { nodes: list(n + 1, (j) => j / n), antinodes: list(n, (j) => (j + 0.5) / n) };
  if (system === "open") return { nodes: list(n, (j) => (j + 0.5) / n), antinodes: list(n + 1, (j) => j / n) };
  const m = 2 * n - 1;
  return { nodes: list(n, (j) => (2 * j) / m), antinodes: list(n, (j) => (2 * j + 1) / m) };
}

/** Length of the m-th resonance (1, 2, 3 …), cm. */
export const tubeLength = (m: number, lambdaCm: number, endCm: number) => ((2 * m - 1) * lambdaCm) / 4 - endCm;

/** Loudness over a column of `column` cm, from 0 to 1: a damped column driven at its open end, 1/|cos(kx + iα)|, taken to 1 at its peaks. */
export function tubeLoudness(column: number, lambdaCm: number, endCm: number): number {
  const s = Math.sinh(TUBE_DAMPING);
  return s / Math.hypot(Math.cos((SHM_TURN * (column + endCm)) / lambdaCm), s);
}

/** f(v + v_o)/(v − v_s): v_o and v_s positive towards the other. */
export const dopplerHeard = (f: number, v: number, vo: number, vs: number) => (f * (v + vo)) / (v - vs);
/** When, in ms, the listener meets the crest that was sent out at `sent` ms. */
export const dopplerArrival = (sent: number, vs: number, vo: number, v = SOUND_ROOM) => (1000 * (DOP_LISTENER - DOP_SOURCE) + (v - vs) * sent) / (v + vo);

const START: SoundState = { t: 0, beatT: 0, dopT: 0 };
const isClock = (id: string): id is Clock => id in SOUND_ENDS;
const cm = (v: number) => Math.round(v * 10) / 10;

const move = (state: SoundState, dt: number): SoundState => ({
  t: Math.max(0, state.t + dt),
  beatT: shmClock(state.beatT, dt * SOUND_RATES.beatT, SOUND_ENDS.beatT),
  dopT: shmClock(state.dopT, dt * SOUND_RATES.dopT, SOUND_ENDS.dopT),
});

export const soundModel: SimulationModel<SoundState, SoundParams, SoundResults> = {
  id: "sound",
  defaultParams: {
    standSystem: "string",
    standN: 2,
    standL: 0.6,
    standV: 240,
    standAir: 340,
    tubeF: 480,
    tubeColumn: 30,
    tubeD: 4,
    tubeTemp: 20,
    beatF1: 250,
    beatF2: 253,
    dopF: 600,
    dopVs: 40,
    dopVo: 0,
  },
  outputs: OUTPUTS,
  stateVariables: Object.keys(SOUND_ENDS),

  initialize: () => START,
  advance: (state, dt) => move(state, dt),
  step: (state, _params, sign) => move(state, sign * 0.05),

  derive(state, params) {
    const p = (key: keyof typeof SOUND_LIMITS) => shmClamp(params[key], SOUND_LIMITS[key]);

    const system = shmPick(STAND_SYSTEMS, params.standSystem);
    const [n, standL, standV, standAir] = [Math.round(p("standN")), p("standL"), p("standV"), p("standAir")];
    // The waves in a pipe are sound in air: they never have the speed that was set for the string.
    const standSpeed = system === "string" ? standV : standAir;
    const harmonic = standHarmonic(system, n);
    const f1 = standSpeed / ((system === "closed" ? 4 : 2) * standL);
    const { nodes, antinodes } = standPoints(system, n);

    const [tubeF, column, tubeD, tubeTemp] = [p("tubeF"), p("tubeColumn"), p("tubeD"), p("tubeTemp")];
    const tubeTrue = soundSpeed(tubeTemp);
    const lambda = (100 * tubeTrue) / tubeF;
    const end = TUBE_END * tubeD;
    const [first, second] = [cm(tubeLength(1, lambda, end)), cm(tubeLength(2, lambda, end))];
    const near = [1, 2, 3, 4].find((m) => Math.abs(column - tubeLength(m, lambda, end)) <= TUBE_NEAR) ?? 0;

    const [beatF1, beatF2] = [p("beatF1"), p("beatF2")];
    const beat = shmTidy(Math.abs(beatF1 - beatF2));

    const [dopF, vs, vo] = [p("dopF"), p("dopVs"), p("dopVo")];
    const heard = dopplerHeard(dopF, SOUND_ROOM, vo, vs);

    return {
      t: state.t,

      standSystem: STAND_SYSTEMS.indexOf(system),
      standN: n,
      standL,
      standV,
      standAir,
      standSpeed,
      standHarm: harmonic,
      standOver: n - 1,
      standF: shmTidy(harmonic * f1),
      standF1: shmTidy(f1),
      standLambda: shmTidy(standSpeed / (harmonic * f1)),
      standNodes: nodes.length,
      standAnti: antinodes.length,

      tubeF,
      tubeColumn: column,
      tubeD,
      tubeTemp,
      tubeTrue,
      tubeLambda: lambda,
      tubeE: shmTidy(end),
      tubeFirst: first,
      tubeSecond: second,
      tubeSpeed: shmTidy((2 * tubeF * (second - first)) / 100),
      tubeNaive: shmTidy((4 * tubeF * first) / 100),
      tubeFound: shmTidy((second - 3 * first) / 2),
      tubeLoud: 100 * tubeLoudness(column, lambda, end),
      tubeNear: near,

      beatT: state.beatT,
      beatF1,
      beatF2,
      beatFreq: beat,
      beatPeriod: beat > 0 ? 1 / beat : 0,
      beatMean: (beatF1 + beatF2) / 2,
      beatSlow: beat / 2,
      beatNow: shmTidy(100 * Math.cos(Math.PI * beat * state.beatT) ** 2),

      dopT: state.dopT,
      dopF,
      dopVs: vs,
      dopVo: vo,
      dopHeard: heard,
      dopShift: shmTidy(heard - dopF),
      dopAhead: (SOUND_ROOM - vs) / dopF,
      dopBehind: (SOUND_ROOM + vs) / dopF,
      dopMeet: SOUND_ROOM + vo,
    };
  },

  getVariable: (state, id) => (isClock(id) ? state[id] : undefined),
  setVariable: (state, id, value) => (isClock(id) ? { ...state, [id]: shmClamp(value, [0, SOUND_ENDS[id]]) } : state),
};
