// Ported from Lumen physics-engine@83050d8 (rotation.test.ts). Centum: the distance r in metres in place of a fraction of
// the radius, the angle of the force, no axle friction, and the speed limit.
import { describe, expect, it } from "vitest";
import { ROTATION_MAX_OMEGA, rotationInertia, rotationModel as model, rotationTorque } from "./rotation";

const P = model.defaultParams;
const derive = (state: { theta?: number; omega: number }, over: Partial<typeof P> = {}) =>
  model.derive({ theta: state.theta ?? 0, omega: state.omega, time: 0 }, { ...P, ...over });

describe("moment of inertia", () => {
  it("depends on where the mass sits, not only how much there is", () => {
    const body = { mass: 2, radius: 0.5 };
    expect(rotationInertia({ ...body, shape: "disc" })).toBeCloseTo(0.25, 12); // ½mR²
    expect(rotationInertia({ ...body, shape: "ring" })).toBeCloseTo(0.5, 12); // mR²
    expect(rotationInertia({ ...body, shape: "sphere" })).toBeCloseTo(0.2, 12); // ⅖mR²
    expect(rotationInertia({ ...body, shape: "shell" })).toBeCloseTo(1 / 3, 12); // ⅔mR²
    // A rod of length L = 2R = 1 m: mL²/12.
    expect(rotationInertia({ ...body, shape: "rod" })).toBeCloseTo(2 / 12, 12);
  });

  it("grows with the square of the radius", () => {
    const small = rotationInertia({ shape: "disc", mass: 2, radius: 0.5 });
    expect(rotationInertia({ shape: "disc", mass: 2, radius: 1 })).toBeCloseTo(4 * small, 12);
  });

  it("the radius of gyration says where a single point mass would sit", () => {
    expect(derive({ omega: 0 }, { shape: "ring", radius: 0.5 }).gyration).toBeCloseTo(0.5, 12);
    expect(derive({ omega: 0 }, { shape: "disc", radius: 0.5 }).gyration).toBeCloseTo(0.5 / Math.SQRT2, 12);
  });
});

describe("torque turns things", () => {
  it("is r F sin φ: force times the lever arm", () => {
    expect(rotationTorque({ ...P, force: 5, distance: 0.4 })).toBeCloseTo(2, 12);
    const slanted = derive({ omega: 0 }, { force: 5, distance: 0.4, forceAngle: Math.PI / 6 });
    expect(slanted.lever).toBeCloseTo(0.2, 12);
    expect(slanted.torque).toBeCloseTo(1, 12);
    // Straight along the arm, either way, it does not turn the body at all.
    expect(derive({ omega: 0 }, { forceAngle: 0 })).toMatchObject({ torque: 0, lever: 0, alpha: 0 });
    expect(derive({ omega: 0 }, { forceAngle: Math.PI })).toMatchObject({ torque: 0, lever: 0, alpha: 0 });
  });

  it("angular acceleration is torque divided by moment of inertia", () => {
    const r = derive({ omega: 0 }, { shape: "disc", mass: 4, radius: 0.5, force: 5, distance: 0.4 });
    expect(r.inertia).toBeCloseTo(0.5, 12);
    expect(r.alpha).toBeCloseTo(4, 12);
  });

  it("the same torque on five shapes of 4 kg and 0.5 m: 2, 3, 4, 5 and 6 rad/s²", () => {
    const alpha = (["ring", "shell", "disc", "sphere", "rod"] as const).map((shape) => derive({ omega: 0 }, { shape }));
    expect(alpha.map((r) => Math.round(r.alpha * 1e9) / 1e9)).toEqual([2, 3, 4, 5, 6]);
    for (const r of alpha) expect(r.torque).toBeCloseTo(2, 12);
  });

  it("the size of the body does not change the torque, only the moment of inertia", () => {
    const big = derive({ omega: 0 }, { radius: 1 });
    expect(big.torque).toBeCloseTo(2, 12);
    expect(big.alpha).toBeCloseTo(1, 12);
  });
});

describe("spinning up", () => {
  const spin = (seconds: number, over: Partial<typeof P> = {}) => {
    let s = model.initialize(P);
    for (let i = 0; i < seconds * 100; i++) s = model.advance(s, 0.01, { ...P, ...over });
    return s;
  };

  it("follows ω = αt and θ = ½αt²", () => {
    const s = spin(3);
    expect(s.omega).toBeCloseTo(12, 9);
    expect(s.theta).toBeCloseTo(18, 9);
    expect(model.derive(s, P).revolutions).toBeCloseTo(18 / (2 * Math.PI), 9);
  });

  it("angular momentum and energy follow from the spin", () => {
    const r = derive({ omega: 6 }, { shape: "ring", mass: 2, radius: 0.5 });
    expect(r.angularMomentum).toBeCloseTo(3, 12); // Iω
    expect(r.kinetic).toBeCloseTo(9, 12); // ½Iω²
    expect(r.rimSpeed).toBeCloseTo(3, 12); // ωR
    // Without friction the work of the torque, τθ, is all kinetic energy.
    const s = spin(3);
    expect(model.derive(s, P).kinetic).toBeCloseTo(2 * s.theta, 9);
  });

  it("a force the other way slows it, then turns it clockwise", () => {
    let s = model.setVariable(model.initialize(P), "omega", 4, P);
    for (let i = 0; i < 200; i++) s = model.advance(s, 0.01, { ...P, force: -5 });
    expect(s.omega).toBeCloseTo(-4, 9);
  });

  it("never spins faster than the lab allows, and says when it is held there", () => {
    const s = spin(15);
    expect(s.omega).toBe(ROTATION_MAX_OMEGA);
    expect(model.derive(s, P).atLimit).toBe(1);
    expect(derive({ omega: 12 }).atLimit).toBe(0);
    expect(model.setVariable(s, "omega", -999, P).omega).toBe(-ROTATION_MAX_OMEGA);
  });

  it("numbers every numeric output, with no −0, at rest and at the corners", () => {
    for (const force of [-12, 0, 12])
      for (const forceAngle of [0, Math.PI]) {
        const r = derive({ omega: 0 }, { force, forceAngle });
        for (const key of model.outputs) if (key !== "shape") {
          expect(Number.isFinite(r[key]), key).toBe(true);
          expect(Object.is(r[key], -0), `−0 in ${key}`).toBe(false);
        }
      }
  });
});
