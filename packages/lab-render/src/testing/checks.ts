/** Checks shared by the XI-9 render tests. Test support, not exported from the package. */
import { expect } from "vitest";
import { fallbackTheme } from "../theme";
import type { Recorder } from "./recorder";

export type ArrowSeen = { tail: [number, number]; tip: [number, number] };

/** Every arrow of shared/draw in the order drawn: a shaft (moveTo, lineTo, stroke), then a filled head whose first point is the tip. */
export function arrowHeads(rec: Recorder): ArrowSeen[] {
  const { calls } = rec;
  const at = (i: number) => calls[i]!.args as [number, number];
  const found: ArrowSeen[] = [];
  calls.forEach((c, i) => {
    if (c.method !== "moveTo" || calls[i + 3]?.method !== "closePath" || calls[i + 4]?.method !== "fill") return;
    let k = i - 1;
    while (k > 0 && calls[k]!.method !== "moveTo") k--;
    found.push({ tail: at(k), tip: at(i) });
  });
  return found;
}

const INKS = new Set<unknown>([fallbackTheme.text, fallbackTheme.muted, fallbackTheme.sine, fallbackTheme.cosine, fallbackTheme.curve, fallbackTheme.secant, fallbackTheme.angle, fallbackTheme.accent]);

/** Words in inks that can be read, whole and without underscores; words and lines inside the canvas. */
export function expectReadable(rec: Recorder, { width, height }: { width: number; height: number }) {
  for (const call of rec.of("fillText")) {
    const [text, x, y] = call.args as [string, number, number];
    expect(INKS.has(call.fillStyle), `${text} in ${String(call.fillStyle)}`).toBe(true);
    expect(text).not.toMatch(/_|NaN|undefined|Infinity/);
    const w = text.length * 6;
    const fits = (x >= 0 && x + w <= width) || (x - w / 2 >= 0 && x + w / 2 <= width) || (x - w >= 0 && x <= width);
    expect(fits, `"${text}" at ${x} of ${width}`).toBe(true);
    expect(y, text).toBeGreaterThan(4);
    expect(y, text).toBeLessThan(height - 4);
  }
  for (const call of [...rec.of("moveTo"), ...rec.of("lineTo")]) {
    const [x, y] = call.args as [number, number];
    if (!(x >= 0 && x <= width && y >= 0 && y <= height)) expect.fail(`a line goes to ${x}, ${y} on a canvas ${width} × ${height}`);
  }
}
