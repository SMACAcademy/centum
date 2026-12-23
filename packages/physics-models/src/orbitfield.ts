// Ported from Lumen physics-engine@83050d8 (orbitfield.ts). Centum:
// - Two starting points, each kept to within its scenes. The scenes about g (distance, latitude, weightless) start from
//   g = 9.8 m/s² (fact g); the scenes about forces and energies (field, energy) from G = 6.67 × 10⁻¹¹ and M = 6.0 × 10²⁴ kg,
//   as a hand-worked answer does. Lumen used GM = gR² throughout, so its field and energies missed such answers in the
//   third figure.
// - The field scene gives the force between the two bodies too, with their distance apart as a slider, and the force on a
//   spacecraft; the place on the line is a share of that distance.
// - The latitude scene can shorten the day, since the real effect (0.034 m/s²) is too small to see in a drawing.
// - The station has a height of its own: in Lumen, moving the satellite of the energy scene moved the station too.
// - In the energy scene both satellites go round at their own real rates (Lumen: one lap in 8 s at any height).
// - The Moon's mass is 7.35 × 10²² kg (Lumen: 7.36).
import type { SimulationModel } from "@centum/lab";
import { GRAV_EARTH_MASS, GRAV_EARTH_RADIUS_KM, GRAV_G, GRAV_GM, GRAV_SURFACE_G } from "./gravity-constants";

/**
 * The Earth's gravitational field, and what it means to live in it.
 *
 * Distance: g = g₀(R/r)² outside the Earth and g₀(r/R) inside it (a uniform
 * Earth). Close to the surface these give g₀(1 − 2h/R) for a small height h,
 * and exactly g₀(1 − d/R) for a depth d. Spin takes ω²R cos²λ off g at
 * latitude λ: about 0.034 m/s² at the equator, nothing at the poles.
 *
 * Field: the force on each kilogram. Between the Earth and the Moon the two
 * pulls point opposite ways and cancel at one null point.
 *
 * Weightlessness: a weighing machine reads m(g − a), where a is how fast the
 * floor accelerates downwards. In a lift whose cable has snapped, or in an
 * orbiting station, a = g: the floor falls as fast as you do, and it reads
 * zero, although gravity 400 km up is still nine-tenths of g₀.
 *
 * Energy: in a circular orbit K = GMm/2r and U = −GMm/r, so the total is
 * E = −GMm/2r and it takes GMm/2r (the binding energy) to escape. Moving to a
 * higher orbit costs (GMm/2)(1/r₁ − 1/r₂).
 */

const R_KM = GRAV_EARTH_RADIUS_KM;
const R = R_KM * 1000;
const G0 = GRAV_SURFACE_G;
export const ORBITFIELD_MOON_MASS = 7.35e22;
/** Earth to Moon, centre to centre, km. */
export const ORBITFIELD_MOON_DISTANCE_KM = 384000;
/** Within this share of the distance from the null point counts as having found it: half a step of the slider. */
export const ORBITFIELD_NULL_CLOSE = 0.0026;
/** What one second of Play is worth in the energy scene, minutes, and in the latitude scene, hours. */
export const ORBITFIELD_MINUTES_PER_SECOND = 20;
export const ORBITFIELD_HOURS_PER_SECOND = 2;
/** The clock starts again after this many seconds of Play. */
const CLOCK = 3600;

export const ORBITFIELD_LIMITS = {
  probeR: [0, 4 * R_KM],
  latitude: [0, 90],
  dayLength: [1.5, 24],
  separation: [192000, 768000],
  fieldShare: [0.05, 0.95],
  partnerMass: [1, 81],
  craftMass: [100, 1000],
  liftAccel: [-9.8, 4.9],
  bodyMass: [20, 120],
  stationHeight: [200, 36000],
  orbitHeight: [200, 40000],
  targetHeight: [200, 40000],
  satMass: [100, 2000],
} as const satisfies Record<string, readonly [number, number]>;

export type OrbitFieldFrame = "ground" | "lift" | "station";
export const ORBITFIELD_FRAMES: readonly OrbitFieldFrame[] = ["ground", "lift", "station"];

export type OrbitFieldParams = {
  /** Distance of the probe from the Earth's centre, km. */
  probeR: number;
  /** Latitude on the surface, degrees. */
  latitude: number;
  /** One turn of the Earth, hours. */
  dayLength: number;
  /** Distance between the centres of the Earth and the second body, km. */
  separation: number;
  /** Where the spacecraft is on the line between them, as a share of the way from the Earth. */
  fieldShare: number;
  /** Mass of the second body, in Moon masses. */
  partnerMass: number;
  /** Mass of the spacecraft, kg. */
  craftMass: number;
  /** Where the weighing machine is. */
  frame: OrbitFieldFrame;
  /** The lift's acceleration, m/s², upwards positive. */
  liftAccel: number;
  /** Mass of the person on the weighing machine, kg. */
  bodyMass: number;
  /** Height of the station above the surface, km. */
  stationHeight: number;
  /** Height of the satellite's circular orbit above the surface, km. */
  orbitHeight: number;
  /** Height of the orbit to move to, km. */
  targetHeight: number;
  /** Mass of the satellite, kg. */
  satMass: number;
};

export interface OrbitFieldState {
  /** Seconds of Play; it only moves the pictures. */
  readonly t: number;
}

export type OrbitFieldResults = {
  probeR: number;
  rOverR: number;
  inside: number;
  height: number;
  depth: number;
  g: number;
  gRatio: number;
  /** g₀(1 − 2h/R), and how far it is from g, %; both 0 inside the Earth. */
  gApprox: number;
  approxError: number;
  latitude: number;
  dayLength: number;
  /** ω²R cos²λ and what it leaves of g, m/s². */
  latitudeDrop: number;
  gLatitude: number;
  /** Turns of the Earth since the start, 0 to 1. */
  spinPhase: number;
  separation: number;
  fieldShare: number;
  fieldX: number;
  partnerMass: number;
  craftMass: number;
  /** The pull of the Earth and the second body on each other, N. */
  bodyForce: number;
  earthField: number;
  partnerField: number;
  /** Towards the Earth positive. */
  netField: number;
  fieldStrength: number;
  craftForce: number;
  nullPoint: number;
  nullShare: number;
  atNull: number;
  towards: number;
  frame: number;
  liftAccel: number;
  bodyMass: number;
  stationHeight: number;
  localG: number;
  frameAccel: number;
  trueWeight: number;
  reading: number;
  readingKg: number;
  floating: number;
  /** A slow swing between −1 and 1 for the floating person. */
  bob: number;
  orbitHeight: number;
  orbitRadius: number;
  orbitalSpeed: number;
  period: number;
  satMass: number;
  kinetic: number;
  potential: number;
  total: number;
  binding: number;
  targetHeight: number;
  targetRadius: number;
  targetTotal: number;
  transferEnergy: number;
  transferShare: number;
  launchEnergy: number;
  /** Laps of the satellite and of one in the other orbit, 0 to 1. */
  phase: number;
  targetPhase: number;
};

const OUTPUTS = [
  "probeR", "rOverR", "inside", "height", "depth", "g", "gRatio", "gApprox", "approxError",
  "latitude", "dayLength", "latitudeDrop", "gLatitude", "spinPhase",
  "separation", "fieldShare", "fieldX", "partnerMass", "craftMass", "bodyForce", "earthField", "partnerField", "netField", "fieldStrength", "craftForce",
  "nullPoint", "nullShare", "atNull", "towards",
  "frame", "liftAccel", "bodyMass", "stationHeight", "localG", "frameAccel", "trueWeight", "reading", "readingKg", "floating", "bob",
  "orbitHeight", "orbitRadius", "orbitalSpeed", "period", "satMass", "kinetic", "potential", "total", "binding",
  "targetHeight", "targetRadius", "targetTotal", "transferEnergy", "transferShare", "launchEnergy", "phase", "targetPhase",
] as const satisfies readonly (keyof OrbitFieldResults)[];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
const within = (v: number, key: keyof typeof ORBITFIELD_LIMITS) => clamp(v, ORBITFIELD_LIMITS[key][0], ORBITFIELD_LIMITS[key][1]);
/** Finite, and never −0. */
const z = (v: number) => (Number.isFinite(v) ? v || 0 : 0);

/** g at a distance r (km) from the centre of a uniform Earth, m/s². */
export function orbitFieldG(rKm: number): number {
  const r = Math.max(0, rKm);
  return r < R_KM ? (G0 * r) / R_KM : G0 * (R_KM / r) ** 2;
}

/** How much the Earth's spin takes off g at a latitude (degrees), for a day of so many hours, m/s². */
export function orbitFieldSpin(latitudeDeg: number, dayHours = 24): number {
  const c = Math.cos((latitudeDeg * Math.PI) / 180);
  return ((2 * Math.PI) / (dayHours * 3600)) ** 2 * R * c * c;
}

/** Where the Earth's pull and the second body's cancel, as a share of the way from the Earth. */
export function orbitFieldNullShare(partnerMoons: number): number {
  return 1 / (1 + Math.sqrt((partnerMoons * ORBITFIELD_MOON_MASS) / GRAV_EARTH_MASS));
}

/** Kinetic, potential and total energy (J) of a mass m (kg) in a circular orbit of radius r (m). */
function orbitEnergies(m: number, r: number) {
  const potential = (-GRAV_GM * m) / r;
  return { kinetic: -potential / 2, potential, total: potential / 2 };
}

/** Period of a circular orbit of radius r (m), minutes. */
const minutesRound = (r: number) => (2 * Math.PI * Math.sqrt(r ** 3 / GRAV_GM)) / 60;

export const orbitFieldModel: SimulationModel<OrbitFieldState, OrbitFieldParams, OrbitFieldResults> = {
  id: "orbitfield",
  defaultParams: {
    probeR: 9600,
    latitude: 30,
    dayLength: 24,
    separation: ORBITFIELD_MOON_DISTANCE_KM,
    fieldShare: 0.5,
    partnerMass: 1,
    craftMass: 500,
    frame: "station",
    liftAccel: 2,
    bodyMass: 60,
    stationHeight: 400,
    orbitHeight: 6400,
    targetHeight: 19200,
    satMass: 400,
  },
  outputs: OUTPUTS,
  stateVariables: ["t"],

  initialize() {
    return { t: 0 };
  },

  /** Play only moves the pictures: the globe turns, the satellites go round, the astronaut floats. */
  advance(state, dt) {
    return { t: (state.t + dt) % CLOCK };
  },

  step(state, _params, sign) {
    return { t: Math.max(0, Math.round(state.t) + sign) };
  },

  derive(state, params) {
    const t = Math.max(0, state.t);

    // Distance from the centre.
    const probeR = within(params.probeR, "probeR");
    const g = orbitFieldG(probeR);
    const inside = probeR < R_KM;
    const gApprox = inside ? 0 : G0 * (1 - (2 * (probeR - R_KM)) / R_KM);

    // Latitude, on the surface.
    const latitude = within(params.latitude, "latitude");
    const dayLength = within(params.dayLength, "dayLength");
    const latitudeDrop = orbitFieldSpin(latitude, dayLength);

    // The Earth, the second body and the spacecraft between them.
    const separation = within(params.separation, "separation");
    const fieldShare = within(params.fieldShare, "fieldShare");
    const partnerMass = within(params.partnerMass, "partnerMass");
    const craftMass = within(params.craftMass, "craftMass");
    const partnerKg = partnerMass * ORBITFIELD_MOON_MASS;
    const earthField = GRAV_GM / (fieldShare * separation * 1000) ** 2;
    const partnerField = (GRAV_G * partnerKg) / ((1 - fieldShare) * separation * 1000) ** 2;
    const nullShare = orbitFieldNullShare(partnerMass);
    const atNull = Math.abs(fieldShare - nullShare) <= ORBITFIELD_NULL_CLOSE;
    const netField = earthField - partnerField;

    // The weighing machine.
    const frame = ORBITFIELD_FRAMES.includes(params.frame) ? params.frame : "ground";
    const liftAccel = within(params.liftAccel, "liftAccel");
    const bodyMass = within(params.bodyMass, "bodyMass");
    const stationHeight = within(params.stationHeight, "stationHeight");
    const localG = frame === "station" ? orbitFieldG(R_KM + stationHeight) : G0;
    const frameAccel = frame === "station" ? localG : frame === "lift" ? -liftAccel : 0;
    const reading = Math.max(0, bodyMass * (localG - frameAccel));

    // The orbit and its energy.
    const satMass = within(params.satMass, "satMass");
    const orbitHeight = within(params.orbitHeight, "orbitHeight");
    const targetHeight = within(params.targetHeight, "targetHeight");
    const r1 = (R_KM + orbitHeight) * 1000;
    const r2 = (R_KM + targetHeight) * 1000;
    const here = orbitEnergies(satMass, r1);
    const there = orbitEnergies(satMass, r2);
    const transferEnergy = there.total - here.total;
    const minutes = t * ORBITFIELD_MINUTES_PER_SECOND;

    return {
      probeR,
      rOverR: probeR / R_KM,
      inside: inside ? 1 : 0,
      height: Math.max(0, probeR - R_KM),
      depth: Math.max(0, R_KM - probeR),
      g: z(g),
      gRatio: z(g / G0),
      gApprox: z(gApprox),
      approxError: inside ? 0 : z(((gApprox - g) / g) * 100),
      latitude,
      dayLength,
      latitudeDrop: z(latitudeDrop),
      gLatitude: z(G0 - latitudeDrop),
      spinPhase: ((t * ORBITFIELD_HOURS_PER_SECOND) / dayLength) % 1,
      separation,
      fieldShare,
      fieldX: fieldShare * separation,
      partnerMass,
      craftMass,
      bodyForce: (GRAV_GM * partnerKg) / (separation * 1000) ** 2,
      earthField: z(earthField),
      partnerField: z(partnerField),
      netField: z(netField),
      fieldStrength: Math.abs(netField),
      craftForce: craftMass * Math.abs(netField),
      nullPoint: nullShare * separation,
      nullShare,
      atNull: atNull ? 1 : 0,
      towards: atNull ? 0 : netField > 0 ? 1 : -1,
      frame: ORBITFIELD_FRAMES.indexOf(frame),
      liftAccel: z(liftAccel),
      bodyMass,
      stationHeight,
      localG: z(localG),
      frameAccel: z(frameAccel),
      trueWeight: z(bodyMass * localG),
      reading: z(reading),
      readingKg: z(reading / G0),
      floating: reading < 0.005 ? 1 : 0,
      bob: z(Math.sin((t * Math.PI) / 4)),
      orbitHeight,
      orbitRadius: r1 / 1000,
      orbitalSpeed: Math.sqrt(GRAV_GM / r1) / 1000,
      period: minutesRound(r1),
      satMass,
      kinetic: here.kinetic,
      potential: here.potential,
      total: here.total,
      binding: -here.total,
      targetHeight,
      targetRadius: r2 / 1000,
      targetTotal: there.total,
      transferEnergy: z(transferEnergy),
      transferShare: z(transferEnergy / -here.total),
      launchEnergy: here.total + (GRAV_GM * satMass) / R,
      phase: (minutes / minutesRound(r1)) % 1,
      targetPhase: (minutes / minutesRound(r2)) % 1,
    };
  },

  getVariable(state, id) {
    return id === "t" ? state.t : undefined;
  },

  setVariable(state, id, value) {
    return id === "t" ? { t: clamp(value, 0, CLOCK) } : state;
  },
};
