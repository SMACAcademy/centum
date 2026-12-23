/** What the XI-12 scenes (`gasbox`, `molecules`) share: dots for molecules, a lying cylinder, and bars on a fixed scale. */

import { type CrowdMolecule, crowdPlace, crowdSinceHit, GASBOX_DOTS } from "@centum/physics-models";
import { block, disc, flowFigures, type FlowView, line, trace, words } from "../flow/draw";
import type { Rect } from "../graph";
import { arrow, clamp } from "../shared/draw";

export interface DotLook {
  ink: string;
  radius: number;
  /** Drawn as a ring, so that two gases differ in more than their colour. */
  ring?: boolean;
}

/** Molecules drawn for an amount in moles: an even number, because the crowd comes in pairs. */
export const dotCount = (moles: number) => 2 * Math.round((GASBOX_DOTS * moles) / 2);

/** Dots inside a rectangle. `upright` turns the picture, so that the far wall is the top. */
export function drawDots(v: FlowView, { x, y, width, height }: Rect, crowd: readonly CrowdMolecule[], across: number, up: number, look: DotLook, upright = false) {
  const { radius } = look;
  const room = radius + (look.ring ? 1 : 0);
  for (const m of crowd) {
    const [a, b] = crowdPlace(m, across, up);
    const [fx, fy] = upright ? [b, 1 - a] : [a, b];
    disc(v, x + room + fx * (width - 2 * room), y + room + fy * (height - 2 * room), radius, look.ink, look.ring ? { ring: 2 } : {});
  }
}

export interface LyingBox {
  /** Inner left edge and top, and the length of the longest box. */
  x: number;
  y: number;
  length: number;
  height: number;
  most: number;
}

/** Pixels for the arrow of the push on the piston, for each kPa. */
const PUSH = 0.2;
const PISTON = 9;
/** Seconds of Play for which a hit on the piston can be seen. */
const FLASH = 0.16;

export const pistonAt = (box: LyingBox, litres: number) => box.x + (box.length * litres) / box.most;

/** A cylinder on its side, its length to scale, with the piston and the push of the gas on it. Returns the space of the gas. */
export function drawLyingBox(v: FlowView, box: LyingBox, litres: number, kpa: number, ticks: readonly number[]): Rect {
  const { theme } = v;
  const { x, y, length, height } = box;
  const face = pistonAt(box, litres);
  const foot = y + height;
  block(v, x, y, face - x, height, theme.curve, 0.12);
  trace(v, [[x + length + PISTON, y], [x, y], [x, foot], [x + length + PISTON, foot]], theme.axis, 2.5);
  block(v, face, y + 2, PISTON, height - 4, theme.neutral);
  arrow(v.ctx, face + PISTON, y + height / 2, face + PISTON + PUSH * kpa, y + height / 2, { color: theme.angle, width: 4, head: 10 });
  for (const tick of ticks) {
    const at = pistonAt(box, tick);
    line(v, at, foot + 3, at, foot + 8, theme.muted, 1.25);
    words(v, `${tick}`, at, foot + 17, theme.muted, "center");
  }
  words(v, "L", pistonAt(box, ticks.at(-1)!) + 14, foot + 17, theme.muted);
  return { x, y, width: face - x, height };
}

/** Short strokes on the piston where molecules have just hit it. */
export function drawHits(v: FlowView, space: Rect, crowd: readonly CrowdMolecule[], across: number, up: number, pace: readonly [number, number], factor = 1) {
  if (across === 0) return;
  const face = space.x + space.width;
  for (const m of crowd) {
    const since = crowdSinceHit(m, across * factor);
    if (since === null || since / (pace[0] * factor) > FLASH) continue;
    const seconds = since / (pace[0] * factor);
    const y = space.y + 6 + crowdPlace(m, 0, (up - pace[1] * seconds) * factor)[1] * (space.height - 12);
    for (const turn of [-0.7, 0, 0.7]) line(v, face - 2 - 4 * Math.cos(turn), y + 4 * Math.sin(turn), face - 2 - 11 * Math.cos(turn), y + clamp(11 * Math.sin(turn), space.y + 1 - y, space.y + space.height - 1 - y), v.theme.angle, 2);
  }
}

/** A named value over a bar; the bar's end stands for the same value at all times. */
export function drawGauge(v: FlowView, x: number, y: number, width: number, name: string, value: string, share: number, ink: string) {
  words(v, name, x, y, ink, "left", true);
  if (v.numbers) words(v, value, x + width, y, ink, "right", true);
  block(v, x, y + 10, width, 9, v.theme.grid);
  block(v, x, y + 10, width * clamp(share, 0, 1), 9, ink, 0.85);
  trace(v, [[x, y + 10], [x + width, y + 10], [x + width, y + 19], [x, y + 19], [x, y + 10]], v.theme.axis, 1);
}

/** One line that says what the dots are. */
export const dotNote = (dots: number, molecules: number) => `${dots} dots for ${flowFigures(molecules)} molecules, too big, too slow`;
