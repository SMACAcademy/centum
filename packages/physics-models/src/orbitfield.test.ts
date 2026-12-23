// Ported from Lumen physics-engine@83050d8 (orbitfield.test.ts). Centum: the field and energy scenes checked against G and
// the masses; the force between the bodies; the shortened day; the station's own height; real rates for the satellites.
import { describe, expect, it } from "vitest";
import { GRAV_GM, GRAV_SURFACE_G } from "./gravity-constants";
import { ORBITFIELD_LIMITS, orbitFieldModel as model, orbitFieldNullShare, type OrbitFieldParams } from "./orbitfield";

const P = model.defaultParams;
const derive = (over: Partial<OrbitFieldParams> = {}, t = 0) => model.derive({ t }, { ...P, ...over });

describe("the constants", () => {
  it("GM = 4.002 × 10¹⁴ gives 9.77 m/s² at the surface, beside the 9.8 used in class", () => {
    expect(GRAV_GM / 1e14).toBeCloseTo(4.002, 6);
    expect(GRAV_GM / 6.4e6 ** 2).toBeCloseTo(9.77, 2);
    expect(GRAV_SURFACE_G).toBe(9.8);
  });
});

describe("g against distance from the centre", () => {
  it("is 9.8 at the surface, a quarter of it at 2R and a sixteenth at 4R", () => {
    expect(derive({ probeR: 6400 }).g).toBeCloseTo(9.8, 12);
    expect(derive({ probeR: 12800 })).toMatchObject({ height: 6400, depth: 0, inside: 0 });
    expect(derive({ probeR: 12800 }).g).toBeCloseTo(2.45, 12);
    expect(derive({ probeR: 25600 }).g).toBeCloseTo(9.8 / 16, 12);
  });

  it("falls in a straight line inside a uniform Earth, to zero at the centre", () => {
    expect(derive({ probeR: 3200 })).toMatchObject({ depth: 3200, height: 0, inside: 1 });
    expect(derive({ probeR: 3200 }).g).toBeCloseTo(4.9, 12);
    expect(derive({ probeR: 0 }).g).toBe(0);
  });

  it("3200 km up is 9.8 × (2/3)² = 4.36, where g₀(1 − 2h/R) wrongly gives 0", () => {
    expect(derive().g).toBeCloseTo(4.3556, 4);
    expect(derive().gApprox).toBeCloseTo(0, 12);
    expect(derive().approxError).toBeCloseTo(-100, 9);
  });

  it("matches g₀(1 − 2h/R) to 0.03% at 64 km", () => {
    const r = derive({ probeR: 6464 });
    expect(r.gApprox).toBeCloseTo(9.604, 12);
    expect(Math.abs(r.approxError)).toBeLessThan(0.04);
  });
});

describe("g and latitude", () => {
  it("loses 0.034 m/s² at the equator, three quarters of that at 30° and nothing at a pole", () => {
    expect(derive({ latitude: 0 }).latitudeDrop).toBeCloseTo(0.03385, 5);
    expect(derive({ latitude: 0 }).gLatitude).toBeCloseTo(9.766, 3);
    expect(derive({ latitude: 30 }).latitudeDrop).toBeCloseTo(0.02538, 5);
    expect(derive({ latitude: 30 }).gLatitude).toBeCloseTo(9.775, 3);
    expect(derive({ latitude: 90 }).gLatitude).toBeCloseTo(9.8, 12);
  });

  it("grows as 1/T² when the day is shorter, and never takes all of g in the lab", () => {
    expect(derive({ latitude: 0, dayLength: 12 }).latitudeDrop / derive({ latitude: 0 }).latitudeDrop).toBeCloseTo(4, 9);
    const shortest = derive({ latitude: 0, dayLength: ORBITFIELD_LIMITS.dayLength[0] });
    expect(shortest.gLatitude).toBeGreaterThan(0);
    expect(shortest.gLatitude).toBeLessThan(1.5);
  });
});

describe("two bodies and the field between them", () => {
  it("the Earth and the Moon pull each other with GMm/D² = 1.99 × 10²⁰ N", () => {
    expect(derive().bodyForce / 1e20).toBeCloseTo((6.67e-11 * 6e24 * 7.35e22) / 3.84e8 ** 2 / 1e20, 9);
    expect(derive().bodyForce / 1e20).toBeCloseTo(1.995, 3);
    expect(derive({ separation: 768000 }).bodyForce / derive().bodyForce).toBeCloseTo(1 / 4, 12);
    expect(derive({ separation: 192000 }).bodyForce / derive().bodyForce).toBeCloseTo(4, 12);
    expect(derive({ partnerMass: 3 }).bodyForce / derive().bodyForce).toBeCloseTo(3, 12);
  });

  it("the field is the two pulls on each kilogram, opposite ways; the force on a craft is its mass times that", () => {
    const r = derive(); // halfway: 1.92 × 10⁸ m from each
    expect(r.earthField).toBeCloseTo(4.002e14 / 1.92e8 ** 2, 12);
    expect(r.partnerField).toBeCloseTo((6.67e-11 * 7.35e22) / 1.92e8 ** 2, 12);
    expect(r.netField).toBeCloseTo(0.01072, 5);
    expect(r.craftForce).toBeCloseTo(500 * r.netField, 12);
    expect(derive({ craftMass: 1000 }).netField).toBe(r.netField);
    expect(r.towards).toBe(1);
  });

  it("vanishes nine-tenths of the way to the Moon, however far apart they are", () => {
    expect(orbitFieldNullShare(1)).toBeCloseTo(0.9003, 4);
    for (const separation of [192000, 384000, 768000]) {
      expect(derive({ separation, fieldShare: 0.9 })).toMatchObject({ atNull: 1, towards: 0 });
      expect(derive({ separation, fieldShare: orbitFieldNullShare(1) }).netField).toBeCloseTo(0, 12);
    }
    expect(derive({ fieldShare: 0.95 }).towards).toBe(-1);
    expect(derive({ fieldShare: 0.89 }).atNull).toBe(0);
    expect(derive({ partnerMass: 81, fieldShare: 0.5 }).atNull).toBe(1);
  });
});

describe("the weighing machine", () => {
  it("reads mg on the ground and m(g + a) in a lift speeding up upwards", () => {
    expect(derive({ frame: "ground" }).reading).toBeCloseTo(588, 9);
    expect(derive({ frame: "lift", liftAccel: 2 }).reading).toBeCloseTo(708, 9);
    expect(derive({ frame: "lift", liftAccel: -4.9 }).readingKg).toBeCloseTo(30, 9);
  });

  it("reads zero in free fall", () => {
    expect(derive({ frame: "lift", liftAccel: -9.8 })).toMatchObject({ reading: 0, floating: 1 });
    expect(derive({ frame: "lift", liftAccel: -9.8 }).trueWeight).toBeCloseTo(588, 9);
  });

  it("reads zero in a station 400 km up, where g is still 8.68 m/s²", () => {
    const r = derive({ frame: "station", stationHeight: 400 });
    expect(r.localG).toBeCloseTo(8.681, 3);
    expect(r).toMatchObject({ reading: 0, floating: 1 });
    // The satellite of the energy scene does not move the station.
    expect(derive({ orbitHeight: 30000 }).localG).toBe(r.localG);
  });
});

describe("the energy of a circular orbit", () => {
  it("400 kg at 2R: K = GMm/2r = 6.25 × 10⁹ J, U = −1.25 × 10¹⁰ J, E = −6.25 × 10⁹ J", () => {
    const r = derive();
    expect(r.kinetic / 1e9).toBeCloseTo((4.002e14 * 400) / (2 * 1.28e7) / 1e9, 9);
    expect(r.kinetic / 1e9).toBeCloseTo(6.253, 3);
    expect(r.potential).toBeCloseTo(-2 * r.kinetic, 3);
    expect(r.total).toBeCloseTo(-r.kinetic, 3);
    expect(r.binding).toBeCloseTo(r.kinetic, 3);
    // K is ½mv².
    expect((0.5 * 400 * (r.orbitalSpeed * 1000) ** 2) / r.kinetic).toBeCloseTo(1, 12);
  });

  it("2R to 4R costs half the binding energy, 3.13 × 10⁹ J; coming down gives energy back", () => {
    const r = derive();
    expect(r.transferEnergy / 1e9).toBeCloseTo(3.127, 3);
    expect(r.transferShare).toBeCloseTo(0.5, 12);
    expect(derive({ orbitHeight: 19200, targetHeight: 6400 }).transferEnergy).toBeLessThan(0);
    expect(derive({ targetHeight: 6400 }).transferEnergy).toBe(0);
  });

  it("from rest on the ground to 2R costs GMm(1/R − 1/2r)", () => {
    expect(derive().launchEnergy / 1e10).toBeCloseTo((4.002e14 * 400 * (1 / 6.4e6 - 1 / 2.56e7)) / 1e10, 9);
  });

  it("400 km up: 7.67 km/s, once round in 93 min; 35 800 km up: a day", () => {
    expect(derive({ orbitHeight: 400 }).orbitalSpeed).toBeCloseTo(7.672, 3);
    expect(derive({ orbitHeight: 400 }).period).toBeCloseTo(92.8, 1);
    expect(derive({ orbitHeight: 35800 }).period / 60).toBeCloseTo(23.9, 1);
  });
});

describe("as a model", () => {
  it("numbers every output, at the ends of every range", () => {
    for (const end of [0, 1] as const) {
      const over = Object.fromEntries(Object.entries(ORBITFIELD_LIMITS).map(([k, v]) => [k, v[end]])) as Partial<OrbitFieldParams>;
      for (const frame of ["ground", "lift", "station"] as const) {
        const r = derive({ ...over, frame }, 3);
        for (const key of model.outputs) {
          expect(Number.isFinite(r[key]), key).toBe(true);
          expect(Object.is(r[key], -0), key).toBe(false);
        }
      }
    }
  });

  it("clamps what it is given", () => {
    expect(derive({ probeR: -50 }).probeR).toBe(0);
    expect(derive({ orbitHeight: 1e9 }).orbitHeight).toBe(40000);
    expect(model.setVariable({ t: 0 }, "t", -4, P)).toEqual({ t: 0 });
  });

  it("Play turns the pictures at their own rates: the higher satellite is slower", () => {
    const r = derive({}, 3); // 60 minutes of flight
    expect(r.phase).toBeCloseTo(60 / r.period, 9);
    expect(r.targetPhase).toBeCloseTo(60 / derive({ orbitHeight: 19200 }).period, 9);
    expect(derive({}, 3).spinPhase).toBeCloseTo(0.25, 12);
    expect(model.advance({ t: 1 }, 0.5, P).t).toBeCloseTo(1.5, 12);
  });
});
