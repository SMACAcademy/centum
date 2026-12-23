// Ported from Lumen simulation-renderer@83050d8 (orbit/renderer.ts). Centum:
// - Only the path that is flown is drawn: to the ground for a launch that falls back (Lumen drew the ellipse on through the
//   planet), and from the launch outwards for an escape (Lumen drew the other arm of the hyperbola too). The view fits that
//   path and stays still while the satellite moves.
// - The velocity arrow points along the path everywhere; Lumen drew it at right angles to the radius, which is right only at
//   the nearest and farthest points. The pull towards the planet is drawn beside it.
// - The gauge is in km/s, with the three things a launch can do marked along it.
// - Kepler's laws have a view of their own: the ellipse with the planet at a focus, pieces of equal area swept in equal times,
//   and T² against a³.
// - Words are drawn only in the theme roles with text contrast.
// The clock is state the readouts report, so reduced motion draws the same.
/**
 * A satellite around a planet. The path on screen is the conic the model
 * solved for, r = p / (1 + e cos ν), not a trail of remembered dots, so the
 * ellipse is exact from the first frame.
 */

import type { Results } from "@centum/lab";
import { GRAV_EARTH_RADIUS_KM, ORBITS_ESCAPE_REACH, orbitsEllipseAt } from "@centum/physics-models";
import type { Rect } from "../graph";
import { arrow, clamp, label, num, segment } from "../shared/draw";
import { clipToPlane, createPlane, drawPlane } from "../shared/plane";
import type { LabTheme } from "../theme";
import type { SimulationRenderer } from "../types";

const R = GRAV_EARTH_RADIUS_KM;
/** A closed orbit is fitted in the view up to this distance from the centre; a longer one runs off the edge. */
const FRAME_MAX = 20 * R;
/** The Kepler view does not zoom in on ellipses smaller than this semi-major axis, so size can be compared. */
const KEPLER_FRAME = 30000;
/** Each shaded piece is the area swept in this share of a period. */
export const ORBITS_SECTOR = 1 / 12;
/** The law graph: a³ in 10²² m³, T² in h². */
const LAW_X: [number, number] = [0, 10];
const LAW_Y: [number, number] = [0, 800];

export interface OrbitsLayout {
  width: number;
  height: number;
  compact: boolean;
  view: "launch" | "kepler";
  /** The planet and the orbit around it. */
  scene: Rect;
  /** The launch-speed gauge, or the graph of T² against a³. */
  side: Rect;
}

export function computeOrbitsLayout(width: number, view: OrbitsLayout["view"] = "launch"): OrbitsLayout {
  const compact = width < 620;
  const pad = compact ? 6 : 16;
  const inner = Math.max(120, width - 2 * pad);
  const top = 28;
  if (view === "launch") {
    const sceneHeight = clamp(inner * (compact ? 0.86 : 0.5), 240, 380);
    return {
      width,
      height: Math.ceil(top + sceneHeight + 74),
      compact,
      view,
      scene: { x: pad, y: top, width: inner, height: sceneHeight },
      side: { x: pad + 8, y: top + sceneHeight + 12, width: inner - 16, height: 54 },
    };
  }
  if (compact) {
    return { width, height: top + 230 + 230, compact, view, scene: { x: pad, y: top, width: inner, height: 230 }, side: { x: pad + 34, y: top + 230 + 38, width: inner - 46, height: 156 } };
  }
  const sceneWidth = Math.round(inner * 0.58);
  return {
    width,
    height: top + 340 + 12,
    compact,
    view,
    scene: { x: pad, y: top, width: sceneWidth, height: 340 },
    side: { x: pad + sceneWidth + 56, y: top + 14, width: inner - sceneWidth - 64, height: 270 },
  };
}

/** Whole kilometres with thin gaps in the thousands: 20 794. */
const km = (v: number) => (v >= 10000 ? Math.round(v).toLocaleString("en-US").replace(/,/g, " ") : String(Math.round(v)));

/** A time in minutes the way a person would say it. */
export function orbitsDuration(minutes: number): string {
  if (minutes < 120) return `${Math.round(minutes)} min`;
  const hours = minutes / 60;
  return hours < 48 ? `${hours.toFixed(1)} hours` : `${(hours / 24).toFixed(1)} days`;
}

/** The path a launch flies, km from the centre, from the launch point on. */
export function orbitsPath(results: Results): [number, number][] {
  const e = num(results.launchEccentricity);
  const p = num(results.semiLatus, R);
  const near = num(results.launchNearest, 1) > 0.5;
  const turn = near ? 1 : -1;
  const from = near ? 0 : Math.PI;
  let to = from + 2 * Math.PI;
  if (num(results.escapes) > 0.5) to = Math.acos(clamp((p / Math.max(ORBITS_ESCAPE_REACH, 2 * num(results.launchRadius, R)) - 1) / e, -1, 1));
  else if (num(results.crashes) > 0.5) to = 2 * Math.PI - Math.acos(clamp((p - R) / (e * R), -1, 1));
  const steps = 360;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const nu = from + ((to - from) * i) / steps;
    const r = p / (1 + e * Math.cos(nu));
    return [turn * r * Math.cos(nu), turn * r * Math.sin(nu)];
  });
}

export interface OrbitsView {
  /** Pixels per km. */
  scale: number;
  originX: number;
  originY: number;
}

/** Fits the planet and the path flown in the box. */
export function orbitsView(results: Results, scene: Rect): OrbitsView {
  let [x0, x1, y0, y1] = [-1.1 * R, 1.1 * R, -1.1 * R, 1.1 * R];
  for (const [x, y] of orbitsPath(results)) {
    if (Math.hypot(x, y) > FRAME_MAX) continue;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  // Room at the right for the arrows and the words beside the launch point.
  const scale = Math.min((scene.width - 90) / (x1 - x0), (scene.height - 48) / (y1 - y0));
  return { scale, originX: scene.x + scene.width / 2 - ((x0 + x1) / 2) * scale, originY: scene.y + scene.height / 2 + ((y0 + y1) / 2) * scale };
}

/** The Kepler view: the ellipse's centre in the middle, its nearest point on the right, the planet at a focus. */
export function orbitsKeplerView(results: Results, scene: Rect): OrbitsView {
  const a = num(results.semiMajor, KEPLER_FRAME);
  const e = num(results.eccentricity);
  const frame = Math.max(a, KEPLER_FRAME);
  const scale = Math.min((scene.width - 24) / (2 * frame), (scene.height - 56) / (2 * frame * Math.sqrt(1 - e * e)));
  return { scale, originX: scene.x + scene.width / 2 + a * e * scale, originY: scene.y + scene.height / 2 - 6 };
}

const toPx = (view: OrbitsView, x: number, y: number): [number, number] => [view.originX + x * view.scale, view.originY - y * view.scale];

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function ring(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string, width: number, dash: number[] = []) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function polyline(ctx: CanvasRenderingContext2D, points: [number, number][], colour: string, width: number) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.restore();
}

function clipTo(ctx: CanvasRenderingContext2D, rect: Rect) {
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.width, rect.height);
  ctx.clip();
}

/** A label kept inside the box, whatever its anchor. */
function labelIn(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, box: Rect, colour: string, theme: LabTheme, font = theme.font) {
  ctx.save();
  ctx.font = font;
  const half = ctx.measureText(text).width / 2 + 5;
  ctx.restore();
  label(ctx, text, clamp(x, box.x + half, box.x + box.width - half), clamp(y, box.y + 9, box.y + box.height - 9), { color: colour, font, align: "center", background: theme.background });
}

function drawPlanet(ctx: CanvasRenderingContext2D, view: OrbitsView, mass: number, box: Rect, theme: LabTheme, words: boolean) {
  const r = Math.max(4, R * view.scale);
  ctx.save();
  ctx.globalAlpha = 0.28;
  dot(ctx, view.originX, view.originY, r, theme.sine);
  ctx.restore();
  ring(ctx, view.originX, view.originY, r, theme.sine, 2);
  if (!words) return;
  const name = mass > 1.001 ? `${mass} × Earth’s mass` : "Earth";
  if (r > 24 && mass <= 1.001) label(ctx, name, view.originX, view.originY, { color: theme.text, font: theme.font, align: "center" });
  else labelIn(ctx, name, view.originX, view.originY + r + 12, box, theme.sine, theme);
}

function drawLaunch(ctx: CanvasRenderingContext2D, layout: OrbitsLayout, results: Results, theme: LabTheme, words: boolean) {
  const { scene } = layout;
  const view = orbitsView(results, scene);
  const outcome = num(results.outcome);
  const path = orbitsPath(results);

  ctx.save();
  clipTo(ctx, scene);
  // The circular orbit at the launch height, for comparison.
  ring(ctx, view.originX, view.originY, num(results.launchRadius, R) * view.scale, theme.reference, 1, [4, 5]);
  drawPlanet(ctx, view, num(results.planetMass, 1), scene, theme, words);
  polyline(ctx, path.map(([x, y]) => toPx(view, x, y)), outcome === 0 ? theme.cosine : theme.curve, 2);
  if (outcome === 0) {
    const [hx, hy] = toPx(view, ...path[path.length - 1]!);
    ctx.save();
    ctx.strokeStyle = theme.cosine;
    ctx.lineWidth = 2.5;
    segment(ctx, hx - 5, hy - 5, hx + 5, hy + 5);
    segment(ctx, hx - 5, hy + 5, hx + 5, hy - 5);
    ctx.restore();
  }

  const near = num(results.launchNearest, 1) > 0.5;
  if (outcome === 2) {
    const ends: [number, number, string][] = [
      [num(results.nearest), near ? 1 : -1, "nearest"],
      [num(results.farthest), near ? -1 : 1, "farthest"],
    ];
    for (const [r, side, name] of ends) {
      if (r > FRAME_MAX) continue;
      const [x, y] = toPx(view, side * r, 0);
      ring(ctx, x, y, 4, theme.angle, 1.5);
      // Under the planet's own name when the planet is small and the nearest point close to it.
      const below = name === "nearest" && R * view.scale < 24 ? R * view.scale + 30 : 18;
      if (words) labelIn(ctx, `${name} ${km(r)} km`, x, y + below, scene, theme.angle, theme);
    }
  }

  // The satellite, its velocity along the path and the pull on it.
  const [sx, sy] = toPx(view, num(results.x), num(results.y));
  const speed = num(results.speed);
  const r = num(results.r, R);
  if (num(results.landed) < 0.5) {
    const pull = clamp(30 * (num(results.launchRadius, R) / r) ** 2, 9, 44);
    const [px, py] = [sx - (num(results.x) / r) * pull, sy + (num(results.y) / r) * pull];
    arrow(ctx, sx, sy, px, py, { color: theme.secant, width: 2, head: 7 });
    if (speed > 0) {
      const length = clamp((speed / num(results.circularSpeed, 1)) * 36, 10, 62);
      const [ux, uy] = [num(results.vx) / speed, -num(results.vy) / speed];
      arrow(ctx, sx, sy, sx + ux * length, sy + uy * length, { color: theme.tangent, width: 2.5, head: 8 });
      if (words) label(ctx, "v", clamp(sx + ux * (length + 9), scene.x + 6, scene.x + scene.width - 6), clamp(sy + uy * (length + 9), scene.y + 8, scene.y + scene.height - 8), { color: theme.text, font: theme.fontStrong, align: "center" });
    }
    if (words) {
      // Above a level arrow; otherwise beside it, on the side away from the velocity.
      const level = Math.abs(py - sy) < 0.35 * pull;
      const side = num(results.vx) > 0 ? -1 : 1;
      label(ctx, "pull", (sx + px) / 2 + (level ? 0 : side * 20), (sy + py) / 2 + (level ? -12 : num(results.y) > 0 ? 4 : -4), { color: theme.secant, font: theme.font, align: "center" });
    }
  }
  dot(ctx, sx, sy, 5.5, theme.point);
  ctx.restore();

  if (words) {
    const about =
      outcome === 3
        ? "Escapes: it never comes back"
        : outcome === 0
          ? `Falls back: hits the ground after ${orbitsDuration(num(results.impactTime))}`
          : `${outcome === 1 ? "A circle" : "An ellipse"}: once round in ${orbitsDuration(num(results.period))}`;
    label(ctx, about, layout.width / 2, 14, { color: outcome === 0 ? theme.cosine : theme.text, font: theme.fontStrong, align: "center" });
  }
}

/** How far the gauge runs, in circular speeds: a little past escape. */
const GAUGE_MAX = 1.75;

function drawGauge(ctx: CanvasRenderingContext2D, layout: OrbitsLayout, results: Results, theme: LabTheme, words: boolean) {
  const { side } = layout;
  const circular = num(results.circularSpeed, 1);
  const max = GAUGE_MAX * circular;
  const at = (v: number) => side.x + (clamp(v, 0, max) / max) * side.width;
  const y = side.y + 24;
  const graze = num(results.grazeSpeed);
  const escape = num(results.escapeSpeed);
  const zones: [number, number, string, string][] = [
    [0, graze, theme.cosine, "falls back"],
    [graze, escape, theme.curve, "goes round"],
    [escape, max, theme.angle, "escapes"],
  ];
  for (const [from, to, colour, name] of zones) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = colour;
    ctx.fillRect(at(from) + 1, y, at(to) - at(from) - 2, 8);
    ctx.restore();
    if (words) label(ctx, name, (at(from) + at(to)) / 2, y + 20, { color: colour, font: theme.font, align: "center" });
  }
  ctx.save();
  ctx.strokeStyle = theme.axis;
  ctx.lineWidth = 2;
  for (const v of [circular, escape]) segment(ctx, at(v), y - 5, at(v), y + 11);
  ctx.restore();
  if (words) {
    label(ctx, `v = ${num(results.launchSpeed).toFixed(2)} km/s`, side.x, side.y + 4, { color: theme.text, font: theme.fontStrong });
    label(ctx, `circle ${circular.toFixed(2)}`, at(circular), side.y + 6, { color: theme.curve, font: theme.font, align: "center" });
    label(ctx, `escape ${escape.toFixed(2)}`, at(escape), side.y + 6, { color: theme.angle, font: theme.font, align: "center" });
  }
  const x = at(num(results.launchSpeed));
  dot(ctx, x, y + 4, 7, theme.background);
  dot(ctx, x, y + 4, 5.5, theme.text);
}

/** The area swept between two moments, as fractions of a period, seen from the planet. */
export function orbitsSector(a: number, e: number, from: number, to: number): [number, number][] {
  const steps = 24;
  const rim = Array.from({ length: steps + 1 }, (_, i): [number, number] => {
    const at = orbitsEllipseAt(a, e, from + ((to - from) * i) / steps);
    return [at.x, at.y];
  });
  return [[0, 0], ...rim];
}

function drawKepler(ctx: CanvasRenderingContext2D, layout: OrbitsLayout, results: Results, theme: LabTheme, words: boolean) {
  const { scene } = layout;
  const view = orbitsKeplerView(results, scene);
  const a = num(results.semiMajor, KEPLER_FRAME);
  const e = num(results.eccentricity);
  const T = num(results.keplerPeriod, 1);
  const now = num(results.tk) / T;

  const half = ORBITS_SECTOR / 2;
  const pieces: [number, number, string, number][] = [
    [-half, half, theme.secant, 0.3],
    [0.5 - half, 0.5 + half, theme.secant, 0.3],
    [now - ORBITS_SECTOR, now, theme.angle, 0.4],
  ];
  for (const [from, to, colour, alpha] of pieces) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colour;
    ctx.beginPath();
    orbitsSector(a, e, from, to).forEach(([x, y], i) => {
      const [px, py] = toPx(view, x, y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawPlanet(ctx, view, num(results.planetMass, 1), scene, theme, words);
  const ellipse = Array.from({ length: 181 }, (_, i): [number, number] => {
    const E = (i / 180) * 2 * Math.PI;
    return toPx(view, a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E));
  });
  polyline(ctx, ellipse, theme.curve, 2);

  for (const [r, side, name] of [
    [num(results.perigee), 1, "nearest"],
    [num(results.apogee), -1, "farthest"],
  ] as const) {
    const [x, y] = toPx(view, side * r, 0);
    ring(ctx, x, y, 4, theme.angle, 1.5);
    if (words && e > 0.001) labelIn(ctx, name, x + side * 4, y - 16, scene, theme.angle, theme);
  }

  const [sx, sy] = toPx(view, num(results.kx), num(results.ky));
  const speed = num(results.kSpeed, 1);
  const length = clamp(speed * 9, 12, 76);
  arrow(ctx, sx, sy, sx + (num(results.kvx) / speed) * length, sy - (num(results.kvy) / speed) * length, { color: theme.tangent, width: 2.5, head: 8 });
  dot(ctx, sx, sy, 5.5, theme.point);

  if (words) {
    label(ctx, `The ${num(results.planetMass, 1) > 1.001 ? "planet" : "Earth"} is at one focus`, layout.compact ? layout.width / 2 : scene.x + scene.width / 2, 14, { color: theme.text, font: theme.fontStrong, align: "center" });
    label(ctx, `Shaded: equal areas, each swept in ${orbitsDuration(T * 60 * ORBITS_SECTOR)}`, scene.x + scene.width / 2, scene.y + scene.height - 8, { color: theme.secant, font: theme.font, align: "center" });
  }
}

function drawLaw(ctx: CanvasRenderingContext2D, layout: OrbitsLayout, results: Results, theme: LabTheme, words: boolean) {
  const plane = createPlane(layout.side, LAW_X, LAW_Y);
  drawPlane(ctx, plane, theme);
  const slope = num(results.periodSquared) / num(results.axisCubed, 1);
  const mass = num(results.planetMass, 1);
  const line = (k: number, colour: string, width: number, dash: number[]) => {
    ctx.save();
    clipToPlane(ctx, plane);
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    segment(ctx, ...plane.toPx(0, 0), ...plane.toPx(LAW_X[1], k * LAW_X[1]));
    ctx.restore();
  };
  if (mass > 1.001) line(slope * mass, theme.reference, 1.5, [5, 4]);
  line(slope, theme.curve, 2, []);
  const [x, y] = plane.toPx(num(results.axisCubed), num(results.periodSquared));
  const [ox, oy] = plane.toPx(0, 0);
  ctx.save();
  ctx.strokeStyle = theme.angle;
  ctx.lineWidth = 1.25;
  ctx.setLineDash([3, 3]);
  segment(ctx, ox, y, x, y);
  segment(ctx, x, oy, x, y);
  ctx.restore();
  dot(ctx, x, y, 5, theme.angle);
  if (words) {
    const { side } = layout;
    label(ctx, "T² (h²) against a³ (10²² m³)", side.x + side.width / 2, side.y - 14, { color: theme.text, font: theme.fontStrong, align: "center" });
    if (mass > 1.001) label(ctx, "round the Earth", side.x + side.width * 0.62, plane.toPx(0, slope * mass * LAW_X[1] * 0.62)[1] - 6, { color: theme.muted, font: theme.font, align: "right" });
  }
}

/** The share of a period since the nearest point, for a body seen in this direction from the focus. */
function fractionAt(nu: number, e: number): number {
  const E = 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(nu / 2), Math.sqrt(1 + e) * Math.cos(nu / 2));
  return (((E - e * Math.sin(E)) / (2 * Math.PI)) % 1 + 1) % 1;
}

export const orbitsRenderer: SimulationRenderer<OrbitsLayout> = {
  id: "orbits",
  layout: (width, _graphs, layers) => computeOrbitsLayout(width, layers.has("kepler") ? "kepler" : "launch"),

  draw(ctx, layout, { results, layers, theme }) {
    const words = layers.has("labels");
    ctx.clearRect(0, 0, layout.width, layout.height);
    if (layers.has("launch")) drawLaunch(ctx, layout, results, theme, words);
    if (layers.has("gauge")) drawGauge(ctx, layout, results, theme, words);
    if (layers.has("kepler")) drawKepler(ctx, layout, results, theme, words);
    if (layers.has("law")) drawLaw(ctx, layout, results, theme, words);
  },

  /** Dragging round a closed orbit moves the satellite: the pointer's direction, by Kepler's equation, gives the time. */
  pick(layout, x, y, locked, results) {
    const kepler = layout.view === "kepler";
    const outcome = num(results.outcome);
    if (!kepler && outcome !== 1 && outcome !== 2) return null;
    const view = kepler ? orbitsKeplerView(results, layout.scene) : orbitsView(results, layout.scene);
    const { scene } = layout;
    const inside = x >= scene.x && x <= scene.x + scene.width && y >= scene.y && y <= scene.y + scene.height;
    const planet = Math.hypot(x - view.originX, y - view.originY) < R * view.scale;
    if (locked ? locked !== "orbit" : !inside || planet) return null;
    const angle = Math.atan2(view.originY - y, x - view.originX);
    if (kepler) return { writes: [{ variable: "tk", value: fractionAt(angle, num(results.eccentricity)) * num(results.keplerPeriod) }], region: "orbit", press: "jump" };
    const near = num(results.launchNearest, 1) > 0.5;
    const fraction = fractionAt(near ? angle : angle - Math.PI, num(results.launchEccentricity)) + (near ? 0 : 0.5);
    return { writes: [{ variable: "t", value: (fraction % 1) * num(results.period) }], region: "orbit", press: "jump" };
  },
};
