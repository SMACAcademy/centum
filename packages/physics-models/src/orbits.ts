// Ported from Lumen physics-engine@83050d8 (orbits.ts). Centum:
// - Real units. Lumen set GM = 1 and measured in planet radii, yet its readouts said seconds and J/kg. Here lengths are km,
//   speeds km/s and times minutes or hours, from G = 6.67 × 10⁻¹¹, M = 6.0 × 10²⁴ kg and R = 6400 km.
// - The launch is given by its speed in km/s and its height in km, not by its speed as a share of the circular speed: which
//   speed makes a circle is what the learner is to find.
// - Kepler's laws are a scene of their own, set by the ellipse's semi-major axis and eccentricity, on their own clock (Lumen
//   showed the launch again), with the area swept each hour, the speeds at both ends and T²/a³.
// - Kepler's equation is solved from a start that always converges: Lumen's eight Newton steps from E = M could miss for a
//   long thin ellipse, and its guess for an escape could for one just over the escape speed.
// - The velocity is worked out as a vector; Lumen's drawing took it to be at right angles to the radius everywhere.
// - A period, a farthest point or a time of landing that does not exist is 0 with a flag to say so, never Infinity.
import type { SimulationModel } from "@centum/lab";
import { GRAV_EARTH_RADIUS_KM, GRAV_GM } from "./gravity-constants";

/**
 * A satellite around a planet, under an inverse-square pull.
 *
 * The path is not stepped through and hoped for: the orbit's shape is worked
 * out from the launch as a conic section, so the ellipse drawn on screen is
 * the exact orbit, the period comes straight from Kepler's third law, and
 * "this launch escapes" is a fact about the energy rather than a guess.
 */

const R = GRAV_EARTH_RADIUS_KM;
/** GM of the Earth, km³/s². */
const MU_EARTH = GRAV_GM / 1e9;
/** What one second of Play is worth: minutes of the launch, hours of the ellipse. */
export const ORBITS_MINUTES_PER_SECOND = 10;
export const ORBITS_HOURS_PER_SECOND = 1;
/** An escape is followed this far from the centre, km, or to twice its starting distance if that is further. */
export const ORBITS_ESCAPE_REACH = 10 * R;
/** An orbit with an eccentricity below this is called a circle. */
export const ORBITS_CIRCLE = 0.005;
/** Below this excess over 1, an escape is treated as a parabola. */
const PARABOLIC = 1e-8;

export const ORBITS_LIMITS = {
  planetMass: [1, 2],
  launchHeight: [200, 36000],
  launchSpeed: [1, 15],
  semiMajor: [16500, 45000],
  eccentricity: [0, 0.6],
} as const satisfies Record<string, readonly [number, number]>;

export type OrbitsParams = {
  /** Planet mass, in Earth masses; its radius stays 6400 km. */
  planetMass: number;
  /** Launch height above the surface, km. */
  launchHeight: number;
  /** Launch speed, straight sideways, km/s. */
  launchSpeed: number;
  /** The Kepler scene's ellipse: semi-major axis (km) and eccentricity. */
  semiMajor: number;
  eccentricity: number;
};

export interface OrbitsState {
  /** The launch's clock, minutes since launch (within the present lap of a closed orbit). */
  readonly t: number;
  /** The Kepler scene's clock, hours since the nearest point. */
  readonly tk: number;
}

/** How a launch ends: 0 falls back, 1 a circle, 2 an ellipse, 3 escapes. */
export type OrbitsOutcome = 0 | 1 | 2 | 3;

export type OrbitsResults = {
  planetMass: number;
  // The launch.
  t: number;
  launchHeight: number;
  launchSpeed: number;
  /** Distance of the launch point from the centre, km. */
  launchRadius: number;
  /** Speeds at the launch height, km/s: for a circle, to escape, and the slowest that misses the ground. */
  circularSpeed: number;
  escapeSpeed: number;
  grazeSpeed: number;
  outcome: number;
  escapes: number;
  crashes: number;
  /** 1 once a launch that falls back has hit the ground. */
  landed: number;
  /** Where the satellite is, km from the centre: the launch point is on the +x axis. */
  x: number;
  y: number;
  r: number;
  /** Height above the ground now, km. */
  height: number;
  /** Its velocity, km/s. */
  vx: number;
  vy: number;
  speed: number;
  launchEccentricity: number;
  /** p = h²/GM, the conic's width at the focus, km. */
  semiLatus: number;
  /** 1 when the launch point is the nearest point of the orbit, 0 when it is the farthest. */
  launchNearest: number;
  nearest: number;
  /** 0 for an escape. */
  farthest: number;
  /** Minutes; 0 for an escape and for a launch that falls back. */
  period: number;
  /** Minutes from launch to the ground; 0 when it never lands. */
  impactTime: number;
  /** Energy of each kilogram, J/kg. */
  energyPerKg: number;
  // Kepler's laws.
  tk: number;
  semiMajor: number;
  eccentricity: number;
  /** Hours. */
  keplerPeriod: number;
  /** T² in h² and a³ in 10²² m³, as the graph has them. */
  periodSquared: number;
  axisCubed: number;
  /** T²/a³ = 4π²/GM, s²/m³. */
  lawRatio: number;
  perigee: number;
  apogee: number;
  perigeeSpeed: number;
  apogeeSpeed: number;
  /** Speed at the nearest point ÷ speed at the farthest. */
  speedRatio: number;
  kx: number;
  ky: number;
  kr: number;
  kvx: number;
  kvy: number;
  kSpeed: number;
  /** Area swept each hour, km². */
  areaRate: number;
};

const OUTPUTS = [
  "planetMass",
  "t", "launchHeight", "launchSpeed", "launchRadius", "circularSpeed", "escapeSpeed", "grazeSpeed", "outcome", "escapes", "crashes", "landed",
  "x", "y", "r", "height", "vx", "vy", "speed", "launchEccentricity", "semiLatus", "launchNearest", "nearest", "farthest", "period", "impactTime", "energyPerKg",
  "tk", "semiMajor", "eccentricity", "keplerPeriod", "periodSquared", "axisCubed", "lawRatio", "perigee", "apogee", "perigeeSpeed", "apogeeSpeed", "speedRatio",
  "kx", "ky", "kr", "kvx", "kvy", "kSpeed", "areaRate",
] as const satisfies readonly (keyof OrbitsResults)[];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
const within = (v: number, key: keyof typeof ORBITS_LIMITS) => clamp(v, ORBITS_LIMITS[key][0], ORBITS_LIMITS[key][1]);
/** Floating-point noise to zero, and never −0. */
const zero = (v: number) => (Math.abs(v) < 1e-9 ? 0 : v);
const wrap = (v: number, period: number) => ((v % period) + period) % period;

const muOf = (p: OrbitsParams) => MU_EARTH * within(p.planetMass, "planetMass");

/** Kepler's equation M = E − e sin E for an ellipse. Newton from E = π comes down on the root without overshooting it. */
export function orbitsEccentricAnomaly(meanAnomaly: number, e: number): number {
  const m = wrap(meanAnomaly, 2 * Math.PI);
  if (m > Math.PI) return 2 * Math.PI - orbitsEccentricAnomaly(2 * Math.PI - m, e);
  let E = Math.PI;
  for (let i = 0; i < 60; i++) {
    const step = (E - e * Math.sin(E) - m) / Math.max(1e-12, 1 - e * Math.cos(E));
    E -= step;
    if (Math.abs(step) < 1e-13) break;
  }
  return Math.max(0, E);
}

/** Where a body on an ellipse is, a fraction of a period after its nearest point. The focus is the origin, the nearest point on +x. */
export function orbitsEllipseAt(a: number, e: number, fraction: number): { x: number; y: number; r: number } {
  const E = orbitsEccentricAnomaly(2 * Math.PI * fraction, e);
  return { x: a * (Math.cos(E) - e), y: a * Math.sqrt(1 - e * e) * Math.sin(E), r: a * (1 - e * Math.cos(E)) };
}

/** The orbit a launch gives, in km and seconds. */
export function orbitsLaunch(p: OrbitsParams) {
  const mu = muOf(p);
  const r0 = R + within(p.launchHeight, "launchHeight");
  const v0 = within(p.launchSpeed, "launchSpeed");
  const circular = Math.sqrt(mu / r0);
  const energy = (v0 * v0) / 2 - mu / r0;
  const h = r0 * v0;
  const semiLatus = (h * h) / mu;
  // The launch is sideways, so it is at one end of the orbit: the nearest end if it is faster than the circular speed.
  const signed = semiLatus / r0 - 1;
  const e = Math.abs(signed);
  const launchNearest = signed >= 0;
  const escapes = v0 * v0 >= ((2 * mu) / r0) * (1 - 1e-12);
  const a = escapes ? 0 : -mu / (2 * energy);
  const nearest = semiLatus / (1 + e);
  const farthest = escapes ? 0 : a * (1 + e);
  const period = escapes ? 0 : 2 * Math.PI * Math.sqrt(a ** 3 / mu);
  const crashes = !escapes && nearest < R;
  return { mu, r0, v0, circular, energy, h, semiLatus, e, launchNearest, escapes, a, nearest, farthest, period, crashes };
}

type Launch = ReturnType<typeof orbitsLaunch>;

/** Seconds from launch to the ground, or 0 if the orbit clears it. The fall starts at the farthest point. */
function fallTime(o: Launch): number {
  if (!o.crashes) return 0;
  // On the way in, r = R at a true anomaly between π and 2π.
  const cosNu = clamp((o.semiLatus - R) / (o.e * R), -1, 1);
  const nu = 2 * Math.PI - Math.acos(cosNu);
  const E = wrap(2 * Math.atan2(Math.sqrt(1 - o.e) * Math.sin(nu / 2), Math.sqrt(1 + o.e) * Math.cos(nu / 2)), 2 * Math.PI);
  return ((E - o.e * Math.sin(E) - Math.PI) / (2 * Math.PI)) * o.period;
}

/** Seconds an escape takes to get as far as it is followed. */
function escapeTime(o: Launch): number {
  const reach = Math.max(ORBITS_ESCAPE_REACH, 2 * o.r0);
  if (o.e <= 1 + PARABOLIC) {
    const d = Math.sqrt(Math.max(0, (2 * reach) / o.semiLatus - 1));
    return ((d + d ** 3 / 3) / 2) * Math.sqrt(o.semiLatus ** 3 / o.mu);
  }
  const a = o.mu / (2 * o.energy);
  const H = Math.acosh(Math.max(1, (reach / a + 1) / o.e));
  return (o.e * Math.sinh(H) - H) * Math.sqrt(a ** 3 / o.mu);
}

/** Seconds the launch's clock runs before it stops; 0 for an orbit, which goes round for ever. */
function runTime(o: Launch): number {
  return o.crashes ? fallTime(o) : o.escapes ? escapeTime(o) : 0;
}

/** Distance and true anomaly of an escaping satellite, t seconds after leaving its nearest point. */
function escapeAt(o: Launch, t: number): { r: number; nu: number } {
  if (o.e <= 1 + PARABOLIC) {
    // Barker's equation has a closed solution.
    const m = Math.sqrt(o.mu / o.semiLatus ** 3) * t;
    const root = Math.cbrt(3 * m + Math.sqrt(9 * m * m + 1));
    const d = root - 1 / root;
    return { r: (o.semiLatus / 2) * (1 + d * d), nu: 2 * Math.atan(d) };
  }
  const a = o.mu / (2 * o.energy);
  const m = Math.sqrt(o.mu / a ** 3) * t;
  // e sinh H − H = m. Since sinh H − H ≥ H³/6, the root is no larger than ∛(6m): Newton comes down from there.
  let H = Math.cbrt(6 * m);
  for (let i = 0; i < 80; i++) {
    const step = (o.e * Math.sinh(H) - H - m) / (o.e * Math.cosh(H) - 1);
    H -= step;
    if (Math.abs(step) < 1e-13) break;
  }
  return { r: a * (o.e * Math.cosh(H) - 1), nu: 2 * Math.atan2(Math.sqrt(o.e + 1) * Math.sinh(H / 2), Math.sqrt(o.e - 1) * Math.cosh(H / 2)) };
}

/** Position (km) and velocity (km/s) t seconds after launch; the launch point is on the +x axis and the motion anticlockwise. */
export function orbitsLaunchAt(o: Launch, t: number): { x: number; y: number; r: number; vx: number; vy: number } {
  let r: number;
  let nu: number;
  if (o.escapes) ({ r, nu } = escapeAt(o, t));
  else {
    const at = orbitsEllipseAt(o.a, o.e, t / o.period + (o.launchNearest ? 0 : 0.5));
    r = at.r;
    nu = Math.atan2(at.y, at.x);
  }
  const turn = o.launchNearest ? 1 : -1; // half a turn of the whole orbit when the launch is its farthest point
  const k = o.mu / o.h;
  return { x: turn * r * Math.cos(nu), y: turn * r * Math.sin(nu), r, vx: -turn * k * Math.sin(nu), vy: turn * k * (o.e + Math.cos(nu)) };
}

/** Period of an ellipse, hours. */
const keplerHours = (p: OrbitsParams) => (2 * Math.PI * Math.sqrt(within(p.semiMajor, "semiMajor") ** 3 / muOf(p))) / 3600;

/** The launch's clock kept inside its run, minutes. */
function launchClock(p: OrbitsParams, t: number): number {
  const o = orbitsLaunch(p);
  const limit = runTime(o) / 60;
  return limit > 0 || o.crashes ? clamp(t, 0, limit) : wrap(t, o.period / 60);
}

export const orbitsModel: SimulationModel<OrbitsState, OrbitsParams, OrbitsResults> = {
  id: "orbits",
  defaultParams: { planetMass: 1, launchHeight: 1600, launchSpeed: 8.5, semiMajor: 25600, eccentricity: 0.6 },
  outputs: OUTPUTS,
  stateVariables: ["t", "tk"],

  initialize() {
    return { t: 0, tk: 0 };
  },

  advance(state, dt, params) {
    return {
      t: launchClock(params, state.t + dt * ORBITS_MINUTES_PER_SECOND),
      tk: wrap(state.tk + dt * ORBITS_HOURS_PER_SECOND, keplerHours(params)),
    };
  },

  /** A step is a twelfth of the lap, or of the run when there is no lap. */
  step(state, params, sign) {
    const o = orbitsLaunch(params);
    const lap = (runTime(o) || o.period) / 60;
    const T = keplerHours(params);
    return { t: launchClock(params, state.t + (sign * lap) / 12), tk: wrap(state.tk + (sign * T) / 12, T) };
  },

  derive(state, params) {
    const o = orbitsLaunch(params);
    const t = launchClock(params, state.t);
    const here = orbitsLaunchAt(o, t * 60);
    const fall = fallTime(o) / 60;
    const outcome: OrbitsOutcome = o.escapes ? 3 : o.crashes ? 0 : o.e < ORBITS_CIRCLE ? 1 : 2;

    const mu = o.mu;
    const a = within(params.semiMajor, "semiMajor");
    const e = within(params.eccentricity, "eccentricity");
    const T = keplerHours(params);
    const tk = wrap(state.tk, T);
    const k = orbitsEllipseAt(a, e, tk / T);
    const width = a * (1 - e * e);
    const kh = Math.sqrt(mu * width);

    return {
      planetMass: within(params.planetMass, "planetMass"),
      t,
      launchHeight: o.r0 - R,
      launchSpeed: o.v0,
      launchRadius: o.r0,
      circularSpeed: o.circular,
      escapeSpeed: Math.SQRT2 * o.circular,
      grazeSpeed: Math.sqrt((2 * mu * R) / (o.r0 * (o.r0 + R))),
      outcome,
      escapes: o.escapes ? 1 : 0,
      crashes: o.crashes ? 1 : 0,
      landed: o.crashes && t >= fall - 1e-9 ? 1 : 0,
      x: zero(here.x),
      y: zero(here.y),
      r: here.r,
      height: Math.max(0, zero(here.r - R)),
      vx: zero(here.vx),
      vy: zero(here.vy),
      speed: Math.hypot(here.vx, here.vy),
      launchEccentricity: zero(o.e),
      semiLatus: o.semiLatus,
      launchNearest: o.launchNearest ? 1 : 0,
      nearest: o.nearest,
      farthest: o.farthest,
      period: o.crashes ? 0 : o.period / 60,
      impactTime: fall,
      energyPerKg: zero(o.energy) * 1e6,
      tk,
      semiMajor: a,
      eccentricity: e,
      keplerPeriod: T,
      periodSquared: T * T,
      axisCubed: (a * 1000) ** 3 / 1e22,
      lawRatio: (4 * Math.PI * Math.PI) / (mu * 1e9),
      perigee: a * (1 - e),
      apogee: a * (1 + e),
      perigeeSpeed: kh / (a * (1 - e)),
      apogeeSpeed: kh / (a * (1 + e)),
      speedRatio: (1 + e) / (1 - e),
      kx: zero(k.x),
      ky: zero(k.y),
      kr: k.r,
      kvx: zero(((-mu / kh) * k.y) / k.r),
      kvy: zero((mu / kh) * (e + k.x / k.r)),
      kSpeed: Math.sqrt(mu * (2 / k.r - 1 / a)),
      areaRate: (kh / 2) * 3600,
    };
  },

  getVariable(state, id) {
    return id === "t" ? state.t : id === "tk" ? state.tk : undefined;
  },

  setVariable(state, id, value, params) {
    if (id === "t") return { ...state, t: launchClock(params, value) };
    if (id === "tk") return { ...state, tk: wrap(value, keplerHours(params)) };
    return state;
  },
};
