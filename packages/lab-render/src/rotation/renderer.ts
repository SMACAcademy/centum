// Ported from Lumen simulation-renderer@83050d8 (rotation/renderer.ts). Centum:
// - Positive is anticlockwise in the drawing as in the model. Lumen drew an upward force on the right-hand side of the wheel
//   (which turns it anticlockwise) and then turned the wheel clockwise.
// - The force is drawn on the body, where it acts, and turns with it, so a rod is pushed on the rod and not on the empty
//   space it has left; with the force at an angle, its line of action and the lever arm r sin φ are drawn too. The numbers
//   stay in the list at the side, where they can be read while the body spins.
// - The body is drawn to scale (Lumen: always the same size), the ring and the shell stand on light spokes, and the spin arc
//   ends in an arrowhead, so its sense can be seen.
// - Words are drawn only in the theme roles with text contrast (Lumen wrote I and the chosen shape in `tangent`).
// The angle turned is state the readouts report, so reduced motion draws the same.
/**
 * A rigid body on an axle. The shape is drawn as what it is — a solid disc, a
 * bare ring, a rod, a sphere — because where the mass sits is the whole
 * lesson, and a ring that is obviously hollow explains its own inertia.
 *
 * A marker on the rim makes the turning visible; the force is drawn where it
 * acts, at its own angle to the arm.
 */

import type { Rect } from "../graph";
import type { Results } from "@centum/lab";
import { ROTATION_SHAPE_FACTOR, type RotationShape } from "@centum/physics-models";
import { formatNumber } from "@centum/units";
import { arrow, clamp, label, num, segment } from "../shared/draw";
import type { GraphDescriptor, SimulationRenderer } from "../types";

export interface RotationLayout {
  width: number;
  height: number;
  compact: boolean;
  /** The wheel and its axle. */
  scene: Rect;
  /** The comparison of moments of inertia. */
  bars: Rect;
}

/**
 * `showCompare` is taken from the visible layers: without the comparison
 * there is no reason to reserve space for it, and the wheel gets the room.
 */
export function computeRotationLayout(width: number, showCompare = true): RotationLayout {
  const compact = width < 620;
  const pad = compact ? 6 : 16;
  const inner = Math.max(120, width - 2 * pad);
  if (!showCompare) {
    const height = clamp(inner * 0.62, 240, 380);
    return {
      width,
      height: Math.ceil(height + 30),
      compact,
      scene: { x: pad, y: pad + 14, width: inner, height },
      bars: { x: pad, y: pad + 14 + height, width: inner, height: 0 },
    };
  }
  if (compact) {
    const sceneHeight = clamp(inner * 0.8, 200, 300);
    return {
      width,
      height: Math.ceil(sceneHeight + 190),
      compact,
      scene: { x: pad, y: pad + 14, width: inner, height: sceneHeight },
      bars: { x: pad, y: pad + 14 + sceneHeight + 26, width: inner, height: 140 },
    };
  }
  const sceneWidth = Math.round(inner * 0.56);
  const height = clamp(sceneWidth * 0.82, 240, 340);
  return {
    width,
    height: Math.ceil(height + 60),
    compact,
    scene: { x: pad, y: pad + 14, width: sceneWidth, height },
    bars: { x: pad + sceneWidth + 20, y: pad + 26, width: inner - sceneWidth - 20, height: height - 20 },
  };
}

/** How the five shapes compare, for the bars beside the wheel. */
const SHAPES: readonly { id: RotationShape; label: string }[] = [
  { id: "rod", label: "rod" },
  { id: "sphere", label: "sphere" },
  { id: "disc", label: "disc" },
  { id: "shell", label: "shell" },
  { id: "ring", label: "ring" },
];
/** The largest radius a lab offers, m: it fills the scene, and every other body is drawn to the same scale. */
const LARGEST = 1;

function wheelGeometry(layout: RotationLayout, results: Results) {
  const { scene } = layout;
  // Right of the middle, clear of the list of numbers at the left.
  const cx = scene.x + scene.width * 0.62;
  const cy = scene.y + scene.height * 0.5;
  const metre = Math.min(scene.width * 0.31, scene.height * 0.41) / LARGEST;
  return { cx, cy, metre, radius: num(results.radius, 0.5) * metre };
}

export const rotationRenderer: SimulationRenderer<RotationLayout> = {
  id: "rotation",
  layout: (width, _graphs, layers) => computeRotationLayout(width, layers.has("compare")),

  draw(ctx, layout, input) {
    const { theme, layers, results, highlight } = input;
    const has = (layer: string) => layers.has(layer);
    const dim = (layer: string) => (highlight && highlight !== layer ? 0.3 : 1);
    ctx.clearRect(0, 0, layout.width, layout.height);

    const { cx, cy, metre, radius } = wheelGeometry(layout, results);
    const theta = num(results.theta);
    const shape = String(results.shape ?? "disc");

    // ── The body itself ───────────────────────────────────────────────────
    if (has("body")) {
      ctx.save();
      ctx.globalAlpha = dim("body");
      ctx.translate(cx, cy);
      ctx.rotate(-theta); // the canvas turns clockwise for a positive angle; the model counts anticlockwise
      ctx.strokeStyle = theme.point;
      ctx.lineWidth = 2;
      ctx.fillStyle = theme.curve;
      // A light tint, so that the arm and the force drawn over the body stand out.
      const fillLightly = () => {
        const alpha = ctx.globalAlpha;
        ctx.globalAlpha = alpha * 0.45;
        ctx.fill();
        ctx.globalAlpha = alpha;
      };

      if (shape === "ring" || shape === "shell") {
        // Light spokes: they hold the axle and carry the force, and add no moment of inertia.
        ctx.save();
        ctx.strokeStyle = theme.axis;
        ctx.lineWidth = 1.5;
        segment(ctx, -radius * 0.9, 0, radius * 0.9, 0);
        segment(ctx, 0, -radius * 0.9, 0, radius * 0.9);
        ctx.restore();
      }
      if (shape === "ring") {
        // A hoop: the hole is the point.
        ctx.globalAlpha *= 0.9;
        ctx.lineWidth = Math.max(6, radius * 0.16);
        ctx.strokeStyle = theme.curve;
        ctx.beginPath();
        ctx.arc(0, 0, radius - ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape === "shell") {
        ctx.globalAlpha *= 0.85;
        ctx.lineWidth = Math.max(4, radius * 0.1);
        ctx.strokeStyle = theme.curve;
        ctx.beginPath();
        ctx.arc(0, 0, radius - ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha *= 0.35;
        ctx.fillStyle = theme.curve;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.86, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "rod") {
        const thickness = Math.max(10, radius * 0.22);
        ctx.beginPath();
        ctx.roundRect(-radius, -thickness / 2, radius * 2, thickness, thickness / 2);
        fillLightly();
        ctx.stroke();
      } else {
        // Disc and sphere are both solid; the sphere gets a highlight.
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        fillLightly();
        ctx.stroke();
        if (shape === "sphere") {
          ctx.globalAlpha *= 0.5;
          ctx.fillStyle = theme.point;
          ctx.beginPath();
          ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // A mark on the rim, so the turning is visible at a glance.
      if (has("marker")) {
        ctx.globalAlpha = dim("body");
        ctx.fillStyle = theme.angle;
        ctx.beginPath();
        ctx.arc(-radius * 0.86, 0, Math.max(3.5, radius * 0.08), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // The axle.
    if (has("axle")) {
      ctx.save();
      ctx.fillStyle = theme.neutral;
      ctx.strokeStyle = theme.background;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // ── The force, where it acts on the body ──────────────────────────────
    if (has("force") && Math.abs(num(results.force)) > 0.05) {
      const force = num(results.force);
      const phi = num(results.forceAngle, Math.PI / 2);
      const arm = num(results.distance) * metre;
      const [px, py] = [cx + arm * Math.cos(theta), cy - arm * Math.sin(theta)];
      const [ux, uy] = [Math.cos(theta + phi), -Math.sin(theta + phi)];
      const length = clamp(Math.abs(force) * 7, 18, 84) * Math.sign(force);
      ctx.save();
      ctx.globalAlpha = dim("force");
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 1.5;
      segment(ctx, cx, cy, px, py);
      if (Math.abs(Math.sin(phi)) < 0.999) {
        // The line of the force, and the perpendicular to it from the axle: the lever arm.
        const back = (px - cx) * ux + (py - cy) * uy;
        const [fx, fy] = [px - back * ux, py - back * uy];
        ctx.strokeStyle = theme.cosine;
        ctx.setLineDash([4, 4]);
        segment(ctx, px, py, fx, fy);
        ctx.setLineDash([]);
        ctx.strokeStyle = theme.angle;
        ctx.lineWidth = 3;
        segment(ctx, cx, cy, fx, fy);
      }
      ctx.restore();
      arrow(ctx, px, py, px + ux * length, py + uy * length, { color: theme.cosine, width: 3, alpha: dim("force"), head: 9 });
    }

    // ── Which way, and how fast, it is turning ────────────────────────────
    if (has("spin") && Math.abs(num(results.omega)) > 0.05) {
      const omega = num(results.omega);
      const sweep = clamp(Math.abs(omega) / 8, 0.3, 2.2);
      // From the marker, the way the body turns: anticlockwise is a falling canvas angle.
      const r = radius + 9;
      const start = Math.PI - theta;
      const end = start - Math.sign(omega) * sweep;
      ctx.save();
      ctx.strokeStyle = theme.angle;
      ctx.lineWidth = 3;
      ctx.globalAlpha = dim("spin");
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.min(start, end), Math.max(start, end));
      ctx.stroke();
      ctx.restore();
      // The arrowhead: a short straight arrow laid over the end of the arc.
      const back = end + Math.sign(omega) * (14 / r);
      const tip = end - Math.sign(omega) * (14 / r);
      arrow(ctx, cx + r * Math.cos(back), cy + r * Math.sin(back), cx + r * Math.cos(tip), cy + r * Math.sin(tip), { color: theme.angle, width: 3, alpha: dim("spin"), head: 20 });
    }

    if (has("labels")) {
      const { scene } = layout;
      const n = (key: string, digits = 2) => formatNumber(num(results[key]), digits);
      const lines: [string, string][] = [
        [`F = ${n("force", 1)} N`, theme.cosine],
        [`r = ${n("distance")} m`, theme.text],
        [`r sin φ = ${n("lever")} m`, theme.angle],
        [`τ = ${n("torque")} N m`, theme.cosine],
        [`I = ${n("inertia", 3)} kg m²`, theme.curve],
        // Held at the top speed the body no longer speeds up, so τ/I is not what it does.
        num(results.atLimit) === 1 ? ["lab’s top speed", theme.muted] : [`α = ${n("alpha")} rad/s²`, theme.angle],
        [`ω = ${n("omega")} rad/s`, theme.angle],
        [`${n("revolutions")} turns`, theme.muted],
      ];
      lines.forEach(([text, color], i) => {
        label(ctx, text, scene.x + 4, scene.y + 12 + i * 16, { color, font: theme.font, background: theme.background });
      });
    }

    // ── How the shapes compare ────────────────────────────────────────────
    if (has("compare")) {
      const { bars } = layout;
      const barHeight = Math.min(26, (bars.height - 30) / SHAPES.length - 8);
      const mass = num(results.mass, 1);
      const r = num(results.radius, 1);
      if (has("labels")) {
        label(ctx, "I in kg m², same mass and radius", bars.x, bars.y - 2, { color: theme.muted, font: theme.font });
      }
      SHAPES.forEach((entry, i) => {
        const factor = ROTATION_SHAPE_FACTOR[entry.id];
        const value = factor * mass * r * r;
        const y = bars.y + 14 + i * (barHeight + 10);
        const full = bars.width - 96;
        const isCurrent = entry.id === shape;
        ctx.save();
        ctx.globalAlpha = (isCurrent ? 0.95 : 0.4) * dim("compare");
        ctx.fillStyle = isCurrent ? theme.tangent : theme.reference;
        ctx.beginPath();
        ctx.roundRect(bars.x + 56, y, Math.max(2, full * factor), barHeight, 3);
        ctx.fill();
        ctx.restore();
        if (has("labels")) {
          label(ctx, entry.label, bars.x + 50, y + barHeight / 2, {
            color: isCurrent ? theme.text : theme.muted,
            font: isCurrent ? theme.fontStrong : theme.font,
            align: "right",
          });
          label(ctx, formatNumber(value, 3), bars.x + 62 + full * factor, y + barHeight / 2, {
            color: isCurrent ? theme.text : theme.muted,
            font: theme.font,
            background: theme.background,
          });
        }
      });
    }
  },

  pick(layout, x, y, locked, results) {
    const { cx, cy, radius } = wheelGeometry(layout, results);
    const distance = Math.hypot(x - cx, y - cy);
    if (locked === "wheel" || (!locked && distance < Math.max(40, radius * 1.25) && distance > 6)) {
      // Turn the wheel by hand: follow the pointer, unwrapped so turns accumulate.
      const pointer = Math.atan2(cy - y, x - cx);
      const current = num(results.theta);
      const delta = Math.atan2(Math.sin(pointer - current), Math.cos(pointer - current));
      return {
        writes: [
          { variable: "theta", value: current + delta },
          { variable: "omega", value: 0 },
        ],
        region: "wheel",
      };
    }
    return null;
  },
};

/** The wheel carries no graphs today; this keeps the descriptor type referenced. */
export type RotationGraphs = readonly GraphDescriptor[];
