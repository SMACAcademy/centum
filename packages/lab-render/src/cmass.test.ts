// Ported from Lumen simulation-renderer@83050d8 (cmass.test.ts). Centum: the five scenes kept, with Lumen's opening values pinned
// for its hand-worked cases; the block let go on the spring; words in readable colours; reduced motion.
import { CMASS_INITIAL, cmassModel, type CmassState } from "@centum/physics-models";
import { describe, expect, it } from "vitest";
import { cmassRenderer, computeCmassLayout } from "./cmass/renderer";
import { recordingContext } from "./testing/recorder";
import { fallbackTheme } from "./theme";

const deg = (d: number) => (d * Math.PI) / 180;
/** Lumen's opening values, which the numbers below were worked for. */
const LUMEN: CmassState = {
  ...CMASS_INITIAL,
  mA: 1, mB: 2, mC: 1, xB: 0.3,
  shellSpeed: 20, shellAngle: deg(45),
  puckM1: 1, puckM2: 1, puckU: 2, puckOffset: 0.5,
  springK: 200, springX2: 0.2,
  loopV0: 8, loopR: 1, loopMass: 0.5,
};
const results = (state: Partial<CmassState> = {}) => cmassModel.derive({ ...LUMEN, ...state }, {});

/** Renders, and also notes each text's alignment so its extent can be checked. */
const render = (r: ReturnType<typeof results>, layers: string[], width = 800, reducedMotion = false) => {
  const rec = recordingContext();
  const placed: { text: string; x: number; y: number; align: string }[] = [];
  const target = rec.ctx as unknown as Record<string, unknown>;
  const ctx = new Proxy(target, {
    get(t, key: string) {
      if (key === "fillText") {
        return (text: string, x: number, y: number) => {
          placed.push({ text: String(text), x, y, align: String(t.textAlign ?? "left") });
          (t.fillText as (...a: unknown[]) => void)(text, x, y);
        };
      }
      return t[key];
    },
    set(t, key: string, value) {
      t[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  const layout = computeCmassLayout(width);
  cmassRenderer.draw(ctx, layout, { results: r, trace: null, layers: new Set(layers), highlight: null, theme: fallbackTheme, angleUnit: "deg", graphs: [], reducedMotion });
  return { ...rec, placed, layout, words: () => rec.texts().join(" ") };
};

/** Every text drawn lies on the canvas, at about 6 px a character. */
const onCanvas = (out: ReturnType<typeof render>) => {
  const { width, height } = out.layout;
  for (const { text, x, y, align } of out.placed) {
    const w = text.length * 6;
    const leftEdge = align === "center" ? x - w / 2 : align === "right" || align === "end" ? x - w : x;
    expect(leftEdge, `"${text}" left`).toBeGreaterThanOrEqual(-1);
    expect(leftEdge + w, `"${text}" right`).toBeLessThanOrEqual(width + 1);
    expect(y, `"${text}" y`).toBeGreaterThanOrEqual(0);
    expect(y, `"${text}" y`).toBeLessThanOrEqual(height);
  }
  for (const text of out.texts()) expect(text.length, text).toBeLessThanOrEqual(56);
};

describe("the rod", () => {
  it("names the masses and gives x_cm only with the words", () => {
    const shown = render(results({ mA: 1, mB: 2, mC: 1, xB: 0.3 }), ["rod", "labels"]);
    expect(shown.texts()).toEqual(expect.arrayContaining(["Masses on a light 1 m rod", "A 1.0 kg", "B 2.0 kg", "C 1.0 kg", "1 m"]));
    expect(shown.words()).toContain("x_cm = Σmx ÷ Σm = 1.60 ÷ 4.0 = 0.40 m");
    const hidden = render(results({ mA: 2, mB: 0, mC: 3 }), ["rod"]);
    expect(hidden.words()).not.toContain("0.60");
    expect(hidden.texts()).not.toContain("B 0.0 kg");
  });

  it("with two masses, checks the balance: 1 kg × 0.8 m = 4 kg × 0.2 m", () => {
    expect(render(results({ mA: 1, mB: 0, mC: 4 }), ["rod", "labels"]).words()).toContain("It balances there: 1.0 × 0.80 = 4.0 × 0.20");
  });
});

describe("the shell", () => {
  it("says where the pieces land once they are down, and that the CM lands at R", () => {
    const flight = results().shellFlight;
    const landed = render(results({ t: flight + 0.5 }), ["shell", "labels"]).words();
    expect(landed).toContain("pieces land at 20.4 m and 61.2 m");
    expect(landed).toContain("their centre of mass lands at 40.8 m = R");
    expect(render(results({ t: flight + 0.5 }), ["shell"]).words()).not.toContain("61.2");
  });
});

describe("the pucks", () => {
  it("gives the energy lost and the angles", () => {
    const out = render(results({ puckOffset: 0.5, puckE: 1 }), ["pucks", "labels"]).words();
    expect(out).toContain("puck 1 at 60.0°, puck 2 at −30.0°: 90.0° apart");
    expect(render(results({ puckOffset: 0.6, puckE: 0.5 }), ["pucks", "labels"]).words()).toContain("KE 2.00 J → 1.52 J: 0.48 J lost");
    expect(render(results({ puckOffset: 0, puckE: 0.5 }), ["pucks", "labels"]).words()).toContain("head on: puck 1 at 0.50 m/s, puck 2 at 1.50 m/s");
    expect(render(results({ puckOffset: 0.6, puckE: 0.5 }), ["pucks"]).words()).not.toContain("lost");
  });

  it("draws the momentum triangle: three arrows", () => {
    const out = render(results({ puckOffset: 0.5 }), ["pucks"]);
    expect(out.texts()).toEqual(expect.arrayContaining(["p", "p₁′", "p₂′"]));
  });
});

describe("the spring", () => {
  it("gives the work both ways while the block is held", () => {
    expect(render(results({ springX1: 0, springX2: 0.2 }), ["spring", "labels"]).words()).toContain("by your hand 4.00 J · by the spring −4.00 J");
    expect(render(results({ springX1: 0.1, springX2: 0.3 }), ["spring"]).words()).not.toContain("8.00");
  });

  it("follows the block once it is let go, with K + U steady", () => {
    // k = 40 N/m, 0.3 m, 2.5 kg: ω = 4 rad/s, so at t = π/12 s the block is at 0.3 cos 60° = 0.15 m with U = 0.45 J of the 1.8 J.
    const out = render(results({ springK: 40, springX2: 0.3, springMass: 2.5, t: Math.PI / 12 }), ["spring", "labels"]).words();
    expect(out).toContain("K 1.35 J + U 0.45 J = 1.80 J");
    expect(out).toContain("x = 0.15 m · v = −1.04 m/s · F = −kx = −6.0 N");
  });

  it("shades the work as an area, in two parts when the end passes the natural length", () => {
    const areas = (springX1: number, springX2: number) => render(results({ springX1, springX2 }), ["spring"]).of("closePath").length;
    expect(areas(-0.2, 0.2)).toBe(areas(0, 0.2) + 1);
  });
});

describe("the vertical circle", () => {
  it("states 6mg when it loops, and where it goes slack when it does not", () => {
    expect(render(results({ loopV0: 8 }), ["loop", "labels"]).words()).toContain("T bottom 36.9 N − T top 7.5 N = 29.4 N = 6mg");
    const slack = render(results({ loopV0: 6 }), ["loop", "labels"]);
    expect(slack.words()).toContain("slack 1.56 m above the bottom");
    expect(slack.texts()).toContain("slack");
    expect(render(results({ loopV0: 8 }), ["loop"]).words()).not.toContain("7.5");
  });
});

describe("on a phone", () => {
  it("keeps every label of every scene on a 325 px canvas", () => {
    const flight = results().shellFlight;
    const cases: [string, ReturnType<typeof results>][] = [
      ["rod", results({ mA: 4, mB: 4, mC: 4, xB: 0 })],
      ["rod", results({ mA: 0.5, mB: 4, mC: 4, xB: 1 })],
      ["shell", results({ t: 0.5 })],
      ["shell", results({ t: flight, fragShare: 0.9, fragVelocity: -20 })],
      ["pucks", results({ puckOffset: 0.9, puckM1: 0.5, puckM2: 4, t: 3 })],
      ["pucks", results({ puckOffset: 0, puckE: 0 })],
      ["spring", results({ springK: 500, springX1: -0.4, springX2: 0.4 })],
      ["spring", results({ springX1: 0.4, springX2: -0.4 })],
      ["spring", results({ springK: 500, springX2: 0.4, springMass: 0.5, t: 3 })],
      ["loop", results({ loopV0: 6, loopR: 2, t: 2 })],
      ["loop", results({ loopV0: 10, loopR: 2, loopMass: 0.1, t: 1 })],
      ["loop", results({ loopV0: 7.5, loopR: 1.5, t: 1.1 })],
      ["loop", results({ loopV0: 2, loopR: 0.5, t: 0.3 })],
    ];
    for (const [layer, r] of cases) {
      const out = render(r, [layer, "labels"], 325);
      expect(out.texts().length, layer).toBeGreaterThan(2);
      onCanvas(out);
    }
  });

  it("keeps the loop's ball inside the canvas", () => {
    for (const t of [0, 0.4, 0.9, 1.6]) {
      const out = render(results({ loopV0: 10, loopR: 2, t }), ["loop"], 325);
      for (const call of out.of("arc")) {
        const [x, y] = call.args as [number, number];
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(325);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(out.layout.height);
      }
    }
  });
});

describe("Centum", () => {
  /** The theme roles with text contrast on the canvas (apps/web labTheme.test.ts checks them in every theme). */
  const TEXT_INKS = new Set([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);
  const VIEWS: [string, Partial<CmassState>, string][] = [
    ["rod", {}, "rod"],
    ["shell in flight", { t: 1 }, "shell"],
    ["shell landed", { t: 4 }, "shell"],
    ["pucks", { t: 1 }, "pucks"],
    ["spring held", {}, "spring"],
    ["spring let go", { t: 0.3 }, "spring"],
    ["loop", { t: 0.3 }, "loop"],
    ["loop, slack", { loopV0: 6, t: 1.2 }, "loop"],
  ];
  it.each(VIEWS)("draws the %s view's words only in colours readable as text, and the same with reduced motion", (_name, state, layer) => {
    const out = render(results(state), [layer, "labels"]);
    expect(out.texts().length).toBeGreaterThan(2);
    for (const call of out.of("fillText")) expect(TEXT_INKS.has(String(call.fillStyle)), `${String(call.args[0])} in ${String(call.fillStyle)}`).toBe(true);
    expect(render(results(state), [layer, "labels"], 800, true).calls).toEqual(out.calls);
  });
});
