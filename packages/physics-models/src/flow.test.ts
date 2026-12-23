// Ported from Lumen physics-engine@83050d8 (flow.test.ts). Centum: scenes that keep apart, a lift that needs its push, laws
// that stop where they fail, the critical velocity, the tube that is too short, and one table of liquids.
import { describe, expect, it } from "vitest";
import { FLUID_TANK, FLUID_VISCOUS, FLUID_VISCOUS_ORDER } from "./fluid-constants";
import { FLOW_FALL_DEPTH, FLOW_FALL_PLAY, FLOW_LIMITS, FLOW_ROUND_ORDER, FLOW_WALL_ORDER, flowFallAt, flowModel as model, type FlowParams, type FlowResults } from "./flow";

const P = model.defaultParams;
const derive = (over: Partial<FlowParams> = {}, t = 0) => model.derive({ t }, { ...P, ...over });

describe("the lift", () => {
  it("turns 200 N into 10 000 N and just lifts the car", () => {
    expect(derive()).toMatchObject({ liftPressure: 200, liftForce: 10000, carWeight: 9800, neededEffort: 196, lifts: 1, advantage: 50 });
  });

  it("does not move, and does no work, when the push is too small", () => {
    expect(derive({ effort: 190 })).toMatchObject({ lifts: 0, stroke: 0, rise: 0, workIn: 0, workOut: 0 });
  });

  it("raises the car by the oil that is moved, with equal work", () => {
    const r = derive();
    expect(r.rise).toBeCloseTo(0.4, 12);
    expect(r.workIn).toBeCloseTo(40, 12);
    expect(r.workOut).toBeCloseTo(r.workIn, 10);
  });
});

describe("the pipe", () => {
  it("doubles the speed in a throat of half the area, and drops the pressure by 960 Pa", () => {
    const r = derive();
    expect(r.throatSpeed).toBeCloseTo(1.6, 12);
    expect(r.flowRate).toBe(480);
    expect(r.pressureDrop).toBeCloseTo(960, 9);
    expect(r.headDrop).toBeCloseTo(9.796, 3);
    expect(r.widePressure + r.wideKinetic).toBeCloseTo(r.throatPressure + r.throatKinetic, 9);
  });

  it("never asks the throat's tube for a height below the pipe", () => {
    const worst = derive({ inletSpeed: FLOW_LIMITS.inletSpeed[1], throatArea: FLOW_LIMITS.throatArea[0] });
    expect(worst.throatPressure).toBeCloseTo(900, 9);
    expect(worst.throatHead).toBeGreaterThan(9);
    expect(derive({ throatArea: 6 })).toMatchObject({ pressureDrop: 0, throatHead: 50 });
  });
});

describe("the efflux", () => {
  it("is as fast as a fall from the surface, and lands where x = vt says", () => {
    const r = derive();
    expect(r.effluxSpeed).toBeCloseTo(2.425, 3);
    expect(r.jetRange).toBeCloseTo(r.effluxSpeed * r.flightTime, 12);
  });

  it("throws furthest from half way, and equally far from h and H − h", () => {
    expect(derive({ holeDepth: 0.5 }).jetRange).toBeCloseTo(1, 12);
    expect(derive({ holeDepth: 0.2 }).jetRange).toBeCloseTo(derive({ holeDepth: 0.8 }).jetRange, 12);
  });
});

describe("the layers", () => {
  it("needs 7.05 N to drag the plate over glycerine", () => {
    const r = derive();
    expect(r.gradient).toBe(50);
    expect(r.shearStress).toBeCloseTo(70.5, 10);
    expect(r.dragForce).toBeCloseTo(7.05, 10);
    expect(r.inLayers).toBe(1);
  });

  it("stops trusting steady layers in fast water, never in a thick liquid", () => {
    expect(derive({ layerLiquid: "water", plateSpeed: 20, gap: 4 }).layerReynolds).toBeCloseTo(800, 9);
    expect(derive({ layerLiquid: "water", plateSpeed: 20, gap: 5 }).inLayers).toBe(1);
    expect(derive({ layerLiquid: "water", plateSpeed: 21, gap: 5 }).inLayers).toBe(0);
    expect(derive({ plateSpeed: 50, gap: 10 }).inLayers).toBe(1);
  });
});

describe("the fall", () => {
  it("ends at 1.01 cm/s for a 1 mm steel ball in glycerine, where the three forces balance", () => {
    const r = derive();
    expect(r.terminalVelocity).toBeCloseTo(1.0101, 4);
    expect(r.timeConstant).toBeCloseTo(1.229, 3);
    const late = derive({}, 6);
    expect(late.fallSpeed).toBeCloseTo(late.terminalVelocity, 9);
    expect(late.stokesDrag + late.upthrust).toBeCloseTo(late.weight, 12);
  });

  it("opens one time constant after the release, still speeding up", () => {
    const r = derive();
    expect(r.fallTime * 1000).toBeCloseTo(r.timeConstant, 12);
    expect(r.fallSpeed / r.terminalVelocity).toBeCloseTo(1 - Math.exp(-1), 12);
    expect(r.stokesDrag + r.upthrust).toBeLessThan(r.weight);
  });

  it("agrees with a step-by-step solution of ma = W − U − 6πηrv", () => {
    const { ballDensity: d, fallDensity: s, fallViscosity: eta, timeConstant } = derive({ ballRadius: 3, fallLiquid: "castor" });
    const r = 0.003;
    const mass = (4 / 3) * Math.PI * r ** 3 * d;
    const [n, end] = [20000, (3 * timeConstant) / 1000];
    let v = 0;
    for (let i = 0; i < n; i++) v += (((mass * 9.8 * (d - s)) / d - 6 * Math.PI * eta * r * v) / mass) * (end / n);
    const vt = derive({ ballRadius: 3, fallLiquid: "castor" }).terminalVelocity / 100;
    expect(v / (vt * (1 - Math.exp(-3)))).toBeCloseTo(1, 3);
  });

  it("runs in slow motion, then to the mark, then starts again", () => {
    const { start, rest, pause } = FLOW_FALL_PLAY;
    const at = (play: number) => flowFallAt(play - start / 6, 0.0101, 0.00123);
    expect(at(start / 6).scale).toBeCloseTo(0.001845, 6);
    expect(at(start + rest / 2).depth).toBeCloseTo(FLOW_FALL_DEPTH / 2, 3);
    expect(at(start + rest).depth).toBeCloseTo(FLOW_FALL_DEPTH, 9);
    expect(at(start + rest + pause / 2).depth).toBeCloseTo(FLOW_FALL_DEPTH, 9);
    expect(at(start + rest + pause + 0.01).depth).toBeLessThan(1e-6);
  });

  it("grows as r² and says when Stokes' law has failed", () => {
    expect(derive({ ballRadius: 2 }).terminalVelocity / derive().terminalVelocity).toBeCloseTo(4, 10);
    expect(derive({ fallLiquid: "water" }).stokesHolds).toBe(0);
    expect(derive({ fallLiquid: "water", ball: "glass", ballRadius: 0.05 }).stokesHolds).toBe(1);
    for (const fallLiquid of ["castor", "glycerine"] as const) expect(derive({ fallLiquid, ballRadius: 3 }).stokesHolds).toBe(1);
  });
});

describe("the flow in a pipe", () => {
  it("is unsteady at Re = 1600", () => {
    expect(derive()).toMatchObject({ reynolds: 1600, regime: 1, criticalVelocity: 0.05, turbulentVelocity: 0.1 });
  });

  it("changes kind at 1000 and above 2000", () => {
    expect(derive({ pipeSpeed: 0.05 }).regime).toBe(0);
    expect(derive({ pipeSpeed: 0.06 }).regime).toBe(1);
    expect(derive({ pipeSpeed: 0.1 }).regime).toBe(1);
    expect(derive({ pipeSpeed: 0.11 }).regime).toBe(2);
    expect(derive({ pipeLiquid: "glycerine", pipeSpeed: 1, pipeDiameter: 40 }).regime).toBe(0);
  });
});

describe("drops and bubbles", () => {
  it("has 2S/r for one surface and 4S/r for two", () => {
    expect(derive().excessPressure).toBeCloseTo(100 / 6, 10);
    expect(derive({ round: "soapDrop" }).excessPressure).toBeCloseTo(50 / 6, 10);
    expect(derive({ round: "waterDrop", dropRadius: 1 }).excessPressure).toBeCloseTo(145.4, 9);
    expect(derive({ round: "airBubble", dropRadius: 1 }).excessPressure).toBe(derive({ round: "waterDrop", dropRadius: 1 }).excessPressure);
  });

  it("balances the pull of the surface round a cut against the push on it", () => {
    for (const round of FLOW_ROUND_ORDER) {
      const r = derive({ round, dropRadius: 2 });
      expect(r.excessPressure * Math.PI * 0.002 ** 2).toBeCloseTo(r.cutForce, 12);
    }
  });

  it("says when a drop is too heavy to stay round", () => {
    expect(derive({ round: "waterDrop", dropRadius: 1 }).flattened).toBe(0);
    expect(derive({ round: "waterDrop", dropRadius: 2 }).flattened).toBe(1);
    expect(derive({ dropRadius: 10 }).flattened).toBe(0);
  });
});

describe("the capillary tube", () => {
  it("lifts water 3.71 cm in a 0.4 mm tube and pushes mercury down", () => {
    expect(derive().level).toBeCloseTo(3.709, 3);
    const hg = derive({ wall: "mercuryGlass" });
    expect(hg.level).toBeCloseTo(-1.336, 3);
    expect(hg.climbs).toBe(0);
    expect(derive({ wall: "waterWax" }).level).toBeLessThan(0);
    expect(derive({ wall: "waterAcrylic" }).level / derive().level).toBeCloseTo(Math.cos((70 * Math.PI) / 180), 10);
  });

  it("holds up the weight of its column with the pull round the rim", () => {
    const r = derive({ wall: "waterAcrylic" });
    const pull = 2 * Math.PI * 0.4e-3 * r.wallTension * Math.cos(r.contactAngle);
    expect(1000 * 9.8 * Math.PI * 0.4e-3 ** 2 * (r.level / 100)).toBeCloseTo(pull, 12);
  });

  it("stops at the rim of a short tube, with a flatter meniscus: Rh stays the same", () => {
    const long = derive({ tubeRadius: 0.2 });
    const short = derive({ tubeRadius: 0.2, tubeHeight: 3 });
    expect(short).toMatchObject({ tooShort: 1, level: 3 });
    expect(short.formulaRise).toBe(long.level);
    expect(short.meniscusRadius * short.level).toBeCloseTo(long.meniscusRadius * long.level, 10);
    expect(short.rimAngle).toBeGreaterThan(long.rimAngle);
  });

  it("never falls out of the bottom of the tube, which dips 6 cm", () => {
    for (const wall of FLOW_WALL_ORDER) expect(derive({ wall, tubeRadius: 0.1 }).level).toBeGreaterThan(-6);
  });
});

describe("controls", () => {
  const SCENES: [Partial<FlowParams>, (keyof FlowResults)[]][] = [
    [{ effort: 500, stroke: 5 }, ["liftForce", "rise"]],
    [{ inletSpeed: 0.3 }, ["throatSpeed", "throatHead"]],
    [{ holeDepth: 0.6 }, ["effluxSpeed", "jetRange"]],
    [{ layerLiquid: "castor", gap: 2 }, ["dragForce", "gradient"]],
    [{ fallLiquid: "castor", ballRadius: 2 }, ["terminalVelocity", "ballReynolds"]],
    [{ pipeLiquid: "castor", pipeSpeed: 0.5 }, ["reynolds", "criticalVelocity"]],
    [{ round: "waterDrop", dropRadius: 1 }, ["excessPressure", "surfaceEnergy"]],
    [{ wall: "mercuryGlass", tubeRadius: 0.2 }, ["level", "contactAngle"]],
  ];
  it("keeps every scene to itself", () => {
    const base = derive();
    SCENES.forEach(([change], i) => {
      const r = derive(change);
      SCENES.forEach(([, keys], j) => keys.forEach((k) => (i === j ? expect(r[k], k).not.toBe(base[k]) : expect(r[k], k).toBe(base[k]))));
    });
  });

  it("moves only the picture and the ball on Play", () => {
    const moving = new Set(["t", "pulse", "fallSpeed", "fallTime", "fallDepth", "playScale", "stokesDrag"]);
    const [a, b] = [derive({}, 0), derive({}, 7.3)];
    for (const key of model.outputs) if (!moving.has(key)) expect(b[key], key).toBe(a[key]);
    expect(model.advance({ t: 1 }, 0.5, P)).toEqual({ t: 1.5 });
    expect(model.step({ t: 0 }, P, -1).t).toBe(0);
  });

  it("numbers every output at both ends of every slider", () => {
    for (const end of [0, 1] as const)
      for (const liquid of FLUID_VISCOUS_ORDER)
        for (const t of [0, 5, 12.5]) {
          const over = Object.fromEntries(Object.entries(FLOW_LIMITS).map(([k, v]) => [k, v[end]])) as Partial<FlowParams>;
          const r = derive({ ...over, layerLiquid: liquid, fallLiquid: liquid, pipeLiquid: liquid }, t);
          for (const key of model.outputs) expect(Number.isFinite(r[key]), `${end} ${liquid} ${key}`).toBe(true);
        }
  });

  it("uses one water in every scene", () => {
    expect(FLUID_VISCOUS.water.density).toBe(FLUID_TANK.water.density);
    expect(derive({ round: "waterDrop" }).roundTension).toBe(derive().wallTension);
    expect(derive({ round: "mercuryDrop" }).roundTension).toBe(derive({ wall: "mercuryGlass" }).wallTension);
    expect(derive({ wall: "mercuryGlass" }).wallDensity).toBe(FLUID_TANK.mercury.density);
  });
});
