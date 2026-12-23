// Ported from Lumen physics-engine@83050d8 (flow.ts). Centum:
// - Every scene has controls of its own, so nothing done in one moves another (Lumen shared the liquid between three scenes
//   and the film between two). Play only moves the picture.
// - The lift rises only when the push is large enough. Lumen raised the car, and gave the work done on it, for any push.
// - No number where a law has failed: Stokes' law above Re = 1, the steady layers between the plates above Re = 1000, and the
//   height formula in a tube that is too short for it (the liquid then stops at the rim, with a flatter meniscus).
// - The ball starts from rest in slow motion and is then timed to a mark 30 cm down, as in the practical. (Lumen's ball was at
//   its terminal velocity within one frame, and stopped dead on the floor with its forces out of balance.)
// - The volume that flows each second is in cm³/s; Lumen gave it in cm³.
// - Glycerine is 1.41 Pa s at 20 °C, not 1.5. Critical velocity; work to make a surface; tubes that liquids wet or do not wet.
// - A bubble in air is always a soap film, and an air bubble inside water is a case of its own (Lumen blew mercury bubbles).
import type { SimulationModel } from "@centum/lab";
import { FLUID_G, FLUID_MERCURY_DENSITY, FLUID_GLASS_DENSITY, FLUID_STEEL_DENSITY, FLUID_TENSION, FLUID_VISCOUS, FLUID_VISCOUS_ORDER, FLUID_WATER_DENSITY, type FluidViscousId } from "./fluid-constants";

/**
 * Lift: the oil hands the pressure F₁/A₁ on undiminished, so F₂ = F₁A₂/A₁; the oil moved is A₁d₁ = A₂d₂.
 *
 * Pipe: an ideal liquid in a level pipe with a throat: A₁v₁ = A₂v₂ and P₁ + ½ρv₁² = P₂ + ½ρv₂². Open tubes show each gauge
 * pressure as a height of water, P/ρg above the middle of the pipe.
 *
 * Efflux: v = √(2gh) from a hole h below the surface of a wide open tank, H deep, that stands on the ground; range 2√(h(H−h)).
 *
 * Shear: F = ηA v/d for a plate dragged over a layer d thick, while the layers slide steadily.
 *
 * Fall: weight − upthrust − 6πηrv; the speed rises as v_t(1 − e^(−t/τ)) with v_t = 2r²(ρ − σ)g/9η and τ = 2ρr²/9η. The liquid
 * that the ball drags along is left out.
 *
 * Reynolds: Re = ρvd/η for a pipe of diameter d: streamline up to 1000, turbulent above 2000.
 *
 * Drops: excess pressure 2S/r for one surface, 4S/r for the two of a soap bubble. Capillary: h = 2S cos θ/ρgr.
 */

export const FLOW_CAR_MASS = 1000;
/** cm². */
export const FLOW_WIDE_AREA = 6;
/** Gauge pressure in the wide part, as cm of water. */
export const FLOW_WIDE_HEAD = 50;
/** Depth of water in the tank, m. */
export const FLOW_TANK_HEIGHT = 1;
/** Area of the dragged plate, m². */
export const FLOW_PLATE_AREA = 0.1;
/** Distance from the surface to the lower mark, m. */
export const FLOW_FALL_DEPTH = 0.3;
/** Stokes' law is used up to this Reynolds number round the ball. */
export const FLOW_STOKES_LIMIT = 1;
export const FLOW_STREAMLINE_LIMIT = 1000;
export const FLOW_TURBULENT_LIMIT = 2000;
/** How far the capillary tube dips under the surface outside, cm. */
export const FLOW_TUBE_DIP = 6;

/** Seconds of Play for the start of the fall (6τ), for the rest of it, and for the pause at the mark. */
export const FLOW_FALL_PLAY = { start: 4, rest: 8, pause: 1 } as const;
/** The first picture shows the ball one τ after it is let go, when all three forces can be seen. */
const FALL_HEAD_START = FLOW_FALL_PLAY.start / 6;
/** Play takes the picture of a load off and puts it on again in this many seconds. */
export const FLOW_PULSE = 4;
const CLOCK = 3600;

export type FlowBallId = "steel" | "glass";
export const FLOW_BALL_ORDER: readonly FlowBallId[] = ["steel", "glass"];
export const FLOW_BALLS: Record<FlowBallId, { label: string; density: number }> = {
  steel: { label: "Steel", density: FLUID_STEEL_DENSITY },
  glass: { label: "Glass", density: FLUID_GLASS_DENSITY },
};

export type FlowRoundId = "waterDrop" | "mercuryDrop" | "soapDrop" | "airBubble" | "soapBubble";
export const FLOW_ROUND_ORDER: readonly FlowRoundId[] = ["waterDrop", "mercuryDrop", "soapDrop", "airBubble", "soapBubble"];
export const FLOW_ROUNDS: Record<FlowRoundId, { label: string; tension: number; surfaces: 1 | 2; density: number }> = {
  waterDrop: { label: "Water drop", tension: FLUID_TENSION.water, surfaces: 1, density: FLUID_WATER_DENSITY },
  mercuryDrop: { label: "Mercury drop", tension: FLUID_TENSION.mercury, surfaces: 1, density: FLUID_MERCURY_DENSITY },
  soapDrop: { label: "Drop of soap solution", tension: FLUID_TENSION.soap, surfaces: 1, density: FLUID_WATER_DENSITY },
  airBubble: { label: "Air bubble in water", tension: FLUID_TENSION.water, surfaces: 1, density: FLUID_WATER_DENSITY },
  // The film weighs next to nothing.
  soapBubble: { label: "Soap bubble in air", tension: FLUID_TENSION.soap, surfaces: 2, density: 0 },
};
/** Weight against surface tension, ρgr²/S: above this a drop at rest is clearly flattened. */
export const FLOW_ROUND_LIMIT = 0.3;

export type FlowWallId = "waterGlass" | "soapGlass" | "waterAcrylic" | "waterWax" | "mercuryGlass";
export const FLOW_WALL_ORDER: readonly FlowWallId[] = ["waterGlass", "soapGlass", "waterAcrylic", "waterWax", "mercuryGlass"];
/** The liquid and the wall of the tube; the angle of contact in degrees. */
export const FLOW_WALLS: Record<FlowWallId, { liquid: string; tube: string; tension: number; density: number; contact: number }> = {
  waterGlass: { liquid: "water", tube: "a clean glass tube", tension: FLUID_TENSION.water, density: FLUID_WATER_DENSITY, contact: 0 },
  soapGlass: { liquid: "soap solution", tube: "a clean glass tube", tension: FLUID_TENSION.soap, density: FLUID_WATER_DENSITY, contact: 0 },
  waterAcrylic: { liquid: "water", tube: "an acrylic plastic tube", tension: FLUID_TENSION.water, density: FLUID_WATER_DENSITY, contact: 70 },
  waterWax: { liquid: "water", tube: "a waxed glass tube", tension: FLUID_TENSION.water, density: FLUID_WATER_DENSITY, contact: 107 },
  mercuryGlass: { liquid: "mercury", tube: "a clean glass tube", tension: FLUID_TENSION.mercury, density: FLUID_MERCURY_DENSITY, contact: 140 },
};

export const FLOW_LIMITS = {
  effort: [10, 500],
  smallArea: [1, 50],
  largeArea: [100, 2000],
  stroke: [0, 20],
  inletSpeed: [0.1, 1],
  throatArea: [2, 6],
  holeDepth: [0.05, 0.95],
  plateSpeed: [1, 50],
  gap: [1, 10],
  ballRadius: [0.05, 3],
  pipeSpeed: [0.01, 1],
  pipeDiameter: [2, 40],
  dropRadius: [0.5, 10],
  tubeRadius: [0.1, 1],
  tubeHeight: [2, 16],
} as const satisfies Record<string, readonly [number, number]>;

export type FlowParams = {
  /** Lift: push on the small piston, N; areas, cm²; how far the small piston is pushed, cm. */
  effort: number;
  smallArea: number;
  largeArea: number;
  stroke: number;
  /** Pipe: speed in the wide part, m/s; area of the throat, cm². */
  inletSpeed: number;
  throatArea: number;
  /** Efflux: depth of the hole below the surface, m. */
  holeDepth: number;
  /** Shear: the liquid, the plate's speed in cm/s and the thickness of the layer in mm. */
  layerLiquid: FluidViscousId;
  plateSpeed: number;
  gap: number;
  /** Fall: the liquid, the ball and its radius, mm. */
  fallLiquid: FluidViscousId;
  ball: FlowBallId;
  ballRadius: number;
  /** Reynolds: the liquid, its speed in m/s and the diameter of the pipe, mm. */
  pipeLiquid: FluidViscousId;
  pipeSpeed: number;
  pipeDiameter: number;
  /** Drops: what it is and its radius, mm. */
  round: FlowRoundId;
  dropRadius: number;
  /** Capillary: liquid and tube, bore radius in mm, length of tube above the surface outside, cm. */
  wall: FlowWallId;
  tubeRadius: number;
  tubeHeight: number;
};

export interface FlowState {
  /** Seconds of Play; it only moves the picture. */
  readonly t: number;
}

export type FlowResults = {
  t: number;
  /** Share of a load on in the picture, 1 to 0. */
  pulse: number;

  effort: number;
  smallArea: number;
  largeArea: number;
  /** kPa. */
  liftPressure: number;
  liftForce: number;
  carWeight: number;
  /** The least push that lifts the car, N. */
  neededEffort: number;
  advantage: number;
  lifts: number;
  /** cm; 0 while the push is too small. */
  stroke: number;
  rise: number;
  workIn: number;
  workOut: number;

  inletSpeed: number;
  throatArea: number;
  wideArea: number;
  throatSpeed: number;
  /** cm³/s. */
  flowRate: number;
  /** Pa, gauge. */
  widePressure: number;
  throatPressure: number;
  pressureDrop: number;
  wideKinetic: number;
  throatKinetic: number;
  /** cm of water. */
  wideHead: number;
  throatHead: number;
  headDrop: number;

  holeDepth: number;
  holeHeight: number;
  effluxSpeed: number;
  flightTime: number;
  jetRange: number;

  layerLiquid: number;
  layerViscosity: number;
  plateSpeed: number;
  gap: number;
  plateArea: number;
  /** s⁻¹. */
  gradient: number;
  /** Pa. */
  shearStress: number;
  dragForce: number;
  layerReynolds: number;
  /** 1 while the layers slide steadily over each other. */
  inLayers: number;

  fallLiquid: number;
  fallViscosity: number;
  fallDensity: number;
  ball: number;
  ballDensity: number;
  ballRadius: number;
  /** cm/s. */
  terminalVelocity: number;
  fallSpeed: number;
  /** ms. */
  timeConstant: number;
  /** s. */
  fallTime: number;
  markTime: number;
  /** cm. */
  fallDepth: number;
  /** Seconds of the fall that pass in one second of Play. */
  playScale: number;
  /** N. */
  weight: number;
  upthrust: number;
  stokesDrag: number;
  ballReynolds: number;
  stokesHolds: number;

  pipeLiquid: number;
  pipeViscosity: number;
  pipeDensity: number;
  pipeSpeed: number;
  pipeDiameter: number;
  reynolds: number;
  /** 0 streamline, 1 unsteady, 2 turbulent. */
  regime: number;
  /** Speeds at which streamline flow ends and turbulent flow begins, m/s. */
  criticalVelocity: number;
  turbulentVelocity: number;

  round: number;
  roundTension: number;
  surfaces: number;
  dropRadius: number;
  /** Pa. */
  excessPressure: number;
  /** Pull of the surface round a cut through the middle, N; the excess pressure pushes as hard. */
  cutForce: number;
  /** Work to make the surface, J. */
  surfaceEnergy: number;
  flattened: number;

  wall: number;
  wallTension: number;
  wallDensity: number;
  /** rad. */
  contactAngle: number;
  tubeRadius: number;
  tubeHeight: number;
  /** What the formula gives, cm. */
  formulaRise: number;
  /** Where the liquid stands, cm. */
  level: number;
  tooShort: number;
  climbs: number;
  /** Radius of curvature of the meniscus, mm. */
  meniscusRadius: number;
  /** Angle between the liquid's surface and the wall at the top of the column, rad. */
  rimAngle: number;
};

const OUTPUTS = [
  "t", "pulse",
  "effort", "smallArea", "largeArea", "liftPressure", "liftForce", "carWeight", "neededEffort", "advantage", "lifts", "stroke", "rise", "workIn", "workOut",
  "inletSpeed", "throatArea", "wideArea", "throatSpeed", "flowRate", "widePressure", "throatPressure", "pressureDrop", "wideKinetic", "throatKinetic", "wideHead", "throatHead", "headDrop",
  "holeDepth", "holeHeight", "effluxSpeed", "flightTime", "jetRange",
  "layerLiquid", "layerViscosity", "plateSpeed", "gap", "plateArea", "gradient", "shearStress", "dragForce", "layerReynolds", "inLayers",
  "fallLiquid", "fallViscosity", "fallDensity", "ball", "ballDensity", "ballRadius", "terminalVelocity", "fallSpeed", "timeConstant", "fallTime", "markTime", "fallDepth", "playScale", "weight", "upthrust", "stokesDrag", "ballReynolds", "stokesHolds",
  "pipeLiquid", "pipeViscosity", "pipeDensity", "pipeSpeed", "pipeDiameter", "reynolds", "regime", "criticalVelocity", "turbulentVelocity",
  "round", "roundTension", "surfaces", "dropRadius", "excessPressure", "cutForce", "surfaceEnergy", "flattened",
  "wall", "wallTension", "wallDensity", "contactAngle", "tubeRadius", "tubeHeight", "formulaRise", "level", "tooShort", "climbs", "meniscusRadius", "rimAngle",
] as const satisfies readonly (keyof FlowResults)[];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
/** Whole multiples come out as 300 and not 300.00000000000006, and −0 as 0. */
const tidy = (v: number) => (Math.abs(v) < 1e-15 ? 0 : Number(v.toPrecision(13)));
const pickOf = <T extends string>(order: readonly T[], id: T): T => (order.includes(id) ? id : order[0]!);

/** v_t = 2r²(ρ − σ)g/9η, SI. */
export const flowTerminalVelocity = (radius: number, ball: number, liquid: number, viscosity: number) => (2 * radius * radius * (ball - liquid) * FLUID_G) / (9 * viscosity);
/** Re = ρvd/η, SI. */
export const flowReynolds = (density: number, speed: number, size: number, viscosity: number) => (density * speed * size) / viscosity;
/** 2S cos θ/ρgr, SI; θ in degrees. */
export const flowCapillaryRise = (tension: number, contact: number, density: number, radius: number) => (2 * tension * Math.cos((contact * Math.PI) / 180)) / (density * FLUID_G * radius);

/** Where the ball is after `play` seconds of Play: slow motion while it speeds up, then the rest of the column, then again. */
export function flowFallAt(play: number, vt: number, tau: number): { time: number; speed: number; depth: number; scale: number; end: number } {
  const { start, rest, pause } = FLOW_FALL_PLAY;
  const settle = 6 * tau;
  // Long after 6τ the ball is vt·τ behind one that was at v_t all the way.
  const end = FLOW_FALL_DEPTH / vt + tau;
  const at = (play + FALL_HEAD_START) % (start + rest + pause);
  const slow = at < start;
  const time = slow ? (settle * at) / start : settle + ((end - settle) * Math.min(rest, at - start)) / rest;
  const left = Math.exp(-time / tau);
  return { time, speed: vt * (1 - left), depth: Math.min(FLOW_FALL_DEPTH, vt * (time - tau * (1 - left))), scale: slow ? settle / start : (end - settle) / rest, end };
}

export const flowModel: SimulationModel<FlowState, FlowParams, FlowResults> = {
  id: "flow",
  defaultParams: {
    effort: 200,
    smallArea: 10,
    largeArea: 500,
    stroke: 20,
    inletSpeed: 0.8,
    throatArea: 3,
    holeDepth: 0.3,
    layerLiquid: "glycerine",
    plateSpeed: 20,
    gap: 4,
    fallLiquid: "glycerine",
    ball: "steel",
    ballRadius: 1,
    pipeLiquid: "water",
    pipeSpeed: 0.08,
    pipeDiameter: 20,
    round: "soapBubble",
    dropRadius: 6,
    wall: "waterGlass",
    tubeRadius: 0.4,
    tubeHeight: 10,
  },
  outputs: OUTPUTS,
  stateVariables: ["t"],

  initialize() {
    return { t: 0 };
  },

  advance(state, dt) {
    return { t: (state.t + dt) % CLOCK };
  },

  step(state, _params, sign) {
    return { t: Math.max(0, Math.round(state.t * 4) / 4 + sign * 0.25) };
  },

  derive(state, params) {
    const t = Math.max(0, state.t);
    const p = (key: keyof typeof FLOW_LIMITS) => clamp(params[key], FLOW_LIMITS[key][0], FLOW_LIMITS[key][1]);

    // Lift: cm² to m² is 10⁻⁴.
    const [effort, smallArea, largeArea] = [p("effort"), p("smallArea"), p("largeArea")];
    const liftForce = tidy((effort * largeArea) / smallArea);
    const carWeight = tidy(FLOW_CAR_MASS * FLUID_G);
    const lifts = liftForce >= carWeight;
    const stroke = lifts ? p("stroke") : 0;
    const rise = (stroke * smallArea) / largeArea;

    // Pipe: 1 cm of water is ρg/100 Pa.
    const [inletSpeed, throatArea] = [p("inletSpeed"), p("throatArea")];
    const throatSpeed = inletSpeed * (FLOW_WIDE_AREA / throatArea);
    const perCm = (FLUID_WATER_DENSITY * FLUID_G) / 100;
    const widePressure = perCm * FLOW_WIDE_HEAD;
    const wideKinetic = 0.5 * FLUID_WATER_DENSITY * inletSpeed ** 2;
    const throatKinetic = 0.5 * FLUID_WATER_DENSITY * throatSpeed ** 2;
    const pressureDrop = tidy(throatKinetic - wideKinetic);

    // Efflux.
    const holeDepth = p("holeDepth");
    const holeHeight = FLOW_TANK_HEIGHT - holeDepth;

    // Shear.
    const layerId = pickOf(FLUID_VISCOUS_ORDER, params.layerLiquid);
    const layer = FLUID_VISCOUS[layerId];
    const [plateSpeed, gap] = [p("plateSpeed"), p("gap")];
    const gradient = tidy((plateSpeed * 10) / gap);
    const layerReynolds = flowReynolds(layer.density, plateSpeed / 100, gap / 1000, layer.viscosity);

    // Fall.
    const fallId = pickOf(FLUID_VISCOUS_ORDER, params.fallLiquid);
    const bath = FLUID_VISCOUS[fallId];
    const ballId = pickOf(FLOW_BALL_ORDER, params.ball);
    const ballDensity = FLOW_BALLS[ballId].density;
    const ballRadius = p("ballRadius");
    const r = ballRadius / 1000;
    const vt = flowTerminalVelocity(r, ballDensity, bath.density, bath.viscosity);
    const tau = (2 * ballDensity * r * r) / (9 * bath.viscosity);
    const now = flowFallAt(t, vt, tau);
    const ballReynolds = flowReynolds(bath.density, vt, 2 * r, bath.viscosity);
    const volume = (4 / 3) * Math.PI * r ** 3;

    // Reynolds.
    const pipeId = pickOf(FLUID_VISCOUS_ORDER, params.pipeLiquid);
    const pipe = FLUID_VISCOUS[pipeId];
    const [pipeSpeed, pipeDiameter] = [p("pipeSpeed"), p("pipeDiameter")];
    const reynolds = tidy(flowReynolds(pipe.density, pipeSpeed, pipeDiameter / 1000, pipe.viscosity));
    const speedAt = (re: number) => tidy((re * pipe.viscosity) / (pipe.density * (pipeDiameter / 1000)));

    // Drops.
    const roundId = pickOf(FLOW_ROUND_ORDER, params.round);
    const round = FLOW_ROUNDS[roundId];
    const dropRadius = p("dropRadius");
    const rd = dropRadius / 1000;

    // Capillary.
    const wallId = pickOf(FLOW_WALL_ORDER, params.wall);
    const wall = FLOW_WALLS[wallId];
    const [tubeRadius, tubeHeight] = [p("tubeRadius"), p("tubeHeight")];
    const formulaRise = flowCapillaryRise(wall.tension, wall.contact, wall.density, tubeRadius / 1000) * 100;
    const tooShort = formulaRise > tubeHeight;
    const level = tooShort ? tubeHeight : formulaRise;
    const cos = Math.cos((wall.contact * Math.PI) / 180);

    return {
      t,
      pulse: (1 + Math.cos((2 * Math.PI * t) / FLOW_PULSE)) / 2,

      effort,
      smallArea,
      largeArea,
      liftPressure: tidy((effort * 10) / smallArea),
      liftForce,
      carWeight,
      neededEffort: tidy((carWeight * smallArea) / largeArea),
      advantage: largeArea / smallArea,
      lifts: lifts ? 1 : 0,
      stroke,
      rise,
      workIn: tidy((effort * stroke) / 100),
      workOut: tidy((liftForce * rise) / 100),

      inletSpeed,
      throatArea,
      wideArea: FLOW_WIDE_AREA,
      throatSpeed,
      flowRate: tidy(FLOW_WIDE_AREA * inletSpeed * 100),
      widePressure,
      throatPressure: tidy(widePressure - pressureDrop),
      pressureDrop,
      wideKinetic,
      throatKinetic,
      wideHead: FLOW_WIDE_HEAD,
      throatHead: tidy(FLOW_WIDE_HEAD - pressureDrop / perCm),
      headDrop: tidy(pressureDrop / perCm),

      holeDepth,
      holeHeight,
      effluxSpeed: Math.sqrt(2 * FLUID_G * holeDepth),
      flightTime: Math.sqrt((2 * holeHeight) / FLUID_G),
      jetRange: 2 * Math.sqrt(holeDepth * holeHeight),

      layerLiquid: FLUID_VISCOUS_ORDER.indexOf(layerId),
      layerViscosity: layer.viscosity,
      plateSpeed,
      gap,
      plateArea: FLOW_PLATE_AREA,
      gradient,
      shearStress: layer.viscosity * gradient,
      dragForce: layer.viscosity * FLOW_PLATE_AREA * gradient,
      layerReynolds,
      inLayers: layerReynolds <= FLOW_STREAMLINE_LIMIT * (1 + 1e-9) ? 1 : 0,

      fallLiquid: FLUID_VISCOUS_ORDER.indexOf(fallId),
      fallViscosity: bath.viscosity,
      fallDensity: bath.density,
      ball: FLOW_BALL_ORDER.indexOf(ballId),
      ballDensity,
      ballRadius,
      terminalVelocity: vt * 100,
      fallSpeed: now.speed * 100,
      timeConstant: tau * 1000,
      fallTime: now.time,
      markTime: now.end,
      fallDepth: now.depth * 100,
      playScale: now.scale,
      weight: volume * ballDensity * FLUID_G,
      upthrust: volume * bath.density * FLUID_G,
      stokesDrag: 6 * Math.PI * bath.viscosity * r * now.speed,
      ballReynolds,
      stokesHolds: ballReynolds <= FLOW_STOKES_LIMIT ? 1 : 0,

      pipeLiquid: FLUID_VISCOUS_ORDER.indexOf(pipeId),
      pipeViscosity: pipe.viscosity,
      pipeDensity: pipe.density,
      pipeSpeed,
      pipeDiameter,
      reynolds,
      regime: reynolds <= FLOW_STREAMLINE_LIMIT ? 0 : reynolds > FLOW_TURBULENT_LIMIT ? 2 : 1,
      criticalVelocity: speedAt(FLOW_STREAMLINE_LIMIT),
      turbulentVelocity: speedAt(FLOW_TURBULENT_LIMIT),

      round: FLOW_ROUND_ORDER.indexOf(roundId),
      roundTension: round.tension,
      surfaces: round.surfaces,
      dropRadius,
      excessPressure: (2 * round.surfaces * round.tension) / rd,
      cutForce: round.surfaces * round.tension * 2 * Math.PI * rd,
      surfaceEnergy: round.surfaces * round.tension * 4 * Math.PI * rd * rd,
      flattened: (round.density * FLUID_G * rd * rd) / round.tension > FLOW_ROUND_LIMIT ? 1 : 0,

      wall: FLOW_WALL_ORDER.indexOf(wallId),
      wallTension: wall.tension,
      wallDensity: wall.density,
      contactAngle: (wall.contact * Math.PI) / 180,
      tubeRadius,
      tubeHeight,
      formulaRise,
      level,
      tooShort: tooShort ? 1 : 0,
      climbs: formulaRise > 0 ? 1 : 0,
      // In a tube that is too short the meniscus flattens until it holds up only the column there is.
      meniscusRadius: (tubeRadius / Math.abs(cos)) * (formulaRise / level),
      rimAngle: Math.acos(clamp((cos * level) / formulaRise, -1, 1)),
    };
  },

  getVariable(state, id) {
    return id === "t" ? state.t : undefined;
  },

  setVariable(state, id, value) {
    return id === "t" ? { t: clamp(value, 0, CLOCK) } : state;
  },
};
