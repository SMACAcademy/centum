/** Surface tension: the pressure inside drops and bubbles, and a liquid in a narrow tube. */

import { FLOW_ROUND_ORDER, FLOW_ROUNDS, FLOW_TUBE_DIP, FLOW_WALL_ORDER, FLOW_WALLS, FLUID_MERCURY_DENSITY } from "@centum/physics-models";
import { arrow } from "../shared/draw";
import { block, caption, disc, flowFigures, flowPlain, type FlowView, line, type Point, scaleBar, title, trace, words } from "./draw";

/** Pixels for a millimetre of radius, one scale for every drop at a width. */
export const flowDropScale = (width: number) => Math.min(9, (0.25 * width - 24) / 10);

export function drawDrops(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  const id = FLOW_ROUND_ORDER[Math.round(r("round"))] ?? "waterDrop";
  const it = FLOW_ROUNDS[id];
  const film = id === "soapBubble";
  const hollow = film || id === "airBubble";
  const ink = id === "mercuryDrop" ? theme.neutral : theme.sine;
  const cy = 158;
  title(v, `${it.label}, radius ${flowPlain(r("dropRadius"))} mm`);

  // On the left, its size on one scale for every radius.
  const px = flowDropScale(width);
  const rad = r("dropRadius") * px;
  const x1 = 0.26 * width;
  if (id === "airBubble") block(v, 8, cy - 10 * px - 12, 2 * (x1 - 8), 20 * px + 24, theme.sine, 0.3);
  if (hollow) {
    if (id === "airBubble") disc(v, x1, cy, rad, theme.background);
    disc(v, x1, cy, rad, theme.sine, { ring: 2 });
    if (film) disc(v, x1, cy, Math.max(1, rad - 4), theme.sine, { ring: 1.5 });
  } else disc(v, x1, cy, rad, ink, { alpha: 0.55 });
  words(v, "its size", x1, 40, theme.muted, "center");
  scaleBar(v, x1 - 2.5 * px - 22, cy + 10 * px + 28, 5 * px, "5 mm");

  // On the right, one half of it, always drawn the same size: the push on the cut and the pull round its edge.
  const R = 50;
  const x2 = 0.76 * width + 4 + 10 * (1 - v.pulse);
  const half = (radius: number): Point[] => Array.from({ length: 25 }, (_, i) => [x2 + radius * Math.sin((Math.PI * i) / 24), cy - radius * Math.cos((Math.PI * i) / 24)] as const);
  if (id === "airBubble") block(v, x2 - 56, cy - 84, 124, 168, theme.sine, 0.3);
  trace(v, half(R), hollow ? theme.sine : ink, 2, { fill: id === "airBubble" ? theme.background : ink, alpha: id === "airBubble" ? 1 : film ? 0.08 : 0.4 });
  if (film) trace(v, half(R - 5), theme.sine, 1.5);
  line(v, x2, cy - R, x2, cy + R, theme.muted, 1.5, [4, 3]);
  const long = 40;
  for (const k of [-0.6, -0.2, 0.2, 0.6]) arrow(ctx, x2 - long, cy + k * R, x2 - 2, cy + k * R, { color: theme.secant, width: 2, head: 7 });
  for (const s of [-1, 1]) for (const inner of film ? [0, 7] : [0]) arrow(ctx, x2, cy + s * (R - inner), x2 - long, cy + s * (R - inner), { color: theme.angle, width: 2.5, head: 7 });
  words(v, "one half of it", x2, 40, theme.muted, "center");
  words(v, film ? "2 surfaces pull" : "surface pulls", x2 - 4, cy - R - 16, theme.angle, "center", true);
  words(v, "pressure pushes", x2 - 4, cy + R + 18, theme.secant, "center", true);
  if (film) words(v, "The film is drawn far too thick", width / 2, 306, theme.muted, "center");

  if (r("flattened") === 1) {
    caption(v, id === "airBubble" ? "A bubble this big is flattened as it rises" : "A drop this big is flattened by its weight", 3, theme.secant);
    caption(v, "2S/r holds only while it is round", 2, theme.secant);
  }
  if (!numbers) return;
  caption(v, `pressure inside is ${film ? "4S/r" : "2S/r"} = ${flowFigures(r("excessPressure"))} Pa higher`, 1);
  caption(v, `each half is pushed and pulled with ${flowFigures(r("cutForce"))} N`, 0);
}

/** The surface of a liquid between two walls `2w` apart that it meets at the angle θ: a part of a sphere. */
export function flowMeniscus(cx: number, contactY: number, w: number, theta: number): Point[] {
  const cos = Math.cos(theta);
  const flat = Math.abs(cos) < 1e-6;
  const R = flat ? w : w / Math.abs(cos);
  const drop = R * Math.sin(theta);
  return Array.from({ length: 25 }, (_, i) => {
    const x = -w * Math.cos((Math.PI * i) / 24);
    const bulge = flat ? 0 : Math.sqrt(Math.max(0, R * R - x * x)) - drop;
    return [cx + x, contactY + Math.sign(cos) * bulge] as const;
  });
}

/** Pixels for a centimetre of height; the bore is drawn ten times too wide. */
export const FLOW_TUBE_SCALE = 13;
export const FLOW_TUBE_WIDER = 10;

export function drawCapillary(v: FlowView) {
  const { ctx, theme, r, width, numbers } = v;
  const it = FLOW_WALLS[FLOW_WALL_ORDER[Math.round(r("wall"))] ?? "waterGlass"];
  const ink = it.density === FLUID_MERCURY_DENSITY ? theme.neutral : theme.sine;
  const short = r("tooShort") === 1;
  title(v, `${it.liquid[0]!.toUpperCase()}${it.liquid.slice(1)} in ${it.tube}`);

  const surface = 292;
  const px = FLOW_TUBE_SCALE;
  const cx = 0.27 * width + 6;
  const [left, right] = [14, 0.54 * width];
  const floor = surface + FLOW_TUBE_DIP * px + 12;
  const rim = surface - r("tubeHeight") * px;
  const end = surface + FLOW_TUBE_DIP * px;
  const bore = (r("tubeRadius") / 10) * px * FLOW_TUBE_WIDER;
  // The trough, then the tube with the liquid at its own level.
  block(v, left, surface, right - left, floor - surface, ink, 0.35);
  trace(v, [[left, surface - 14], [left, floor], [right, floor], [right, surface - 14]], theme.neutral, 2);
  block(v, cx - bore, rim, 2 * bore, end - rim, theme.background);
  const level = r("level") * v.pulse;
  const y = surface - level * px;
  const theta = r("rimAngle");
  const top = flowMeniscus(cx, y, bore, theta);
  // The height is measured to the middle of the meniscus.
  const lift = y - top[12]![1];
  trace(v, [...top.map(([a, b]) => [a, b + lift] as const), [cx + bore, end], [cx - bore, end]], null, 0, { fill: ink, alpha: 0.6 });
  for (const s of [-1, 1]) line(v, cx + s * (bore + 1.5), rim, cx + s * (bore + 1.5), end, theme.axis, 2);
  line(v, left, surface, right, surface, ink, 1.5);
  if (Math.abs(y - surface) > 5) {
    const x = cx + bore + 14;
    line(v, cx + bore + 4, y, x + 6, y, theme.muted, 1);
    arrow(ctx, x, surface, x, y, { color: theme.angle, width: 1.5, head: 6, double: true });
    if (level > 0) words(v, "h", x + 8, (y + surface) / 2, theme.angle, "left", true);
    else words(v, "h", x + 8, (y + surface) / 2 + 2, theme.text, "left", true);
  }

  // The meniscus, magnified, with the angle of contact measured inside the liquid.
  const [mx, my, view, w] = [0.78 * width, 158, Math.min(66, 0.2 * width), 34];
  const angle = Math.round((theta * 180) / Math.PI);
  const arc = flowMeniscus(mx, my, w, theta);
  const depth = Math.sqrt(view * view - w * w);
  const bottom: Point[] = Array.from({ length: 13 }, (_, i) => {
    const x = w - (2 * w * i) / 12;
    return [mx + x, my + Math.sqrt(view * view - x * x)] as const;
  });
  trace(v, [...arc, ...bottom], null, 0, { fill: ink, alpha: 0.45 });
  trace(v, arc, ink, 2.5);
  for (const s of [-1, 1]) line(v, mx + s * w, my - depth, mx + s * w, my + depth, theme.axis, 3);
  disc(v, mx, my, view, theme.muted, { ring: 1.5 });
  // At the right-hand wall: down the wall is 0°, and the tangent turns away from it.
  const [kx, ky] = [mx + w, my];
  line(v, kx, ky, kx - 30 * Math.sin(theta), ky + 30 * Math.cos(theta), theme.angle, 2.5);
  if (theta > 0.05) {
    ctx.save();
    ctx.strokeStyle = theme.angle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(kx, ky, 14, Math.PI / 2, Math.PI / 2 + theta);
    ctx.stroke();
    ctx.restore();
  }
  words(v, "meniscus, magnified", mx, my - view - 14, theme.muted, "center");
  words(v, numbers ? `θ = ${angle}°${short ? " at the rim" : ""}` : "θ", mx, my + view + 16, theme.angle, "center", true);
  words(v, `Bore drawn ${FLOW_TUBE_WIDER} times too wide for its height`, width / 2, floor + 18, theme.muted, "center");

  if (short) {
    caption(v, `The formula asks for ${flowFigures(r("formulaRise"))} cm; the tube has ${flowPlain(r("tubeHeight"))} cm`, 1, theme.secant);
    caption(v, "It stops at the rim and does not overflow", 0, theme.secant);
  } else if (numbers) {
    caption(v, `r = ${flowPlain(r("tubeRadius"))} mm: h = 2S cos θ/ρgr = ${flowFigures(r("level"))} cm`, 1);
    caption(v, r("climbs") === 1 ? "it stands above the level outside" : "it is pushed below the level outside", 0);
  }
}
