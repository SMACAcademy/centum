import { CURVE_SCENES, type CurveFigure } from '@centum/content-schema/lite';
import { describe, expect, it } from 'vitest';
import { curveFigure, figureTexts, type FigurePart, type Pt } from './figures';

/** Graphs print no tick numbers, only the labels given, and their shapes follow the physics (plan 2D Review Focus 3). */
const fig = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}): CurveFigure => ({ type: 'curve', scene, params, labels, ariaSummary: 'A graph.' });
const of = <K extends FigurePart['kind']>(parts: FigurePart[], kind: K) => parts.filter((p): p is Extract<FigurePart, { kind: K }> => p.kind === kind);
const inFrame = ([x, y]: Pt, w: number, h: number) => x >= 0 && x <= w && y >= 0 && y <= h;
const pointsOf = (p: FigurePart): Pt[] => ('points' in p ? [...p.points] : 'a' in p ? [p.a, p.b] : 'at' in p ? [p.at] : 'label' in p && p.label ? [p.label.at] : []);
const curves = (scene: string, params: Record<string, number> = {}, labels: Record<string, string> = {}) => of(curveFigure(fig(scene, labels, params)).parts, 'curve').filter((c) => !c.dashed);
/** The page's y grows downward: a larger value is higher on the graph, so a smaller page y. */
const up = (p: Pt) => -p[1];

const PARAMS: Record<string, Record<string, number>> = {
  'stopping-frequency': { nu0b: 7 },
  'binding-energy': { A1: 238, A2: 4 },
  'diode-iv': { V1: 0.8, V2: 1 },
};

describe('curveFigure', () => {
  it.each(Object.entries(CURVE_SCENES))('%s prints exactly its labels, nothing else, inside its frame', (scene, keys) => {
    const labels = Object.fromEntries(keys.map((k) => [k, `<${k}>`]));
    const drawing = curveFigure(fig(scene, labels, PARAMS[scene]));
    expect(figureTexts(drawing).sort()).toEqual(Object.values(labels).sort());
    for (const p of drawing.parts) for (const pt of pointsOf(p)) expect(inFrame(pt, drawing.width, drawing.height), `${scene} ${p.kind} ${pt}`).toBe(true);
  });

  it.each(Object.keys(CURVE_SCENES))('%s with no labels prints nothing, draws two axes and no point or guide', (scene) => {
    const drawing = curveFigure(fig(scene, {}, PARAMS[scene]));
    expect(figureTexts(drawing)).toEqual([]);
    expect(of(drawing.parts, 'axis')).toHaveLength(2);
    expect(of(drawing.parts, 'point')).toHaveLength(0);
    expect(of(drawing.parts, 'line')).toHaveLength(0);
    expect(curves(scene, PARAMS[scene]).length).toBeGreaterThan(0);
  });

  it('stopping-frequency: straight lines starting on the ν axis at each threshold, parallel (same slope h/e)', () => {
    const drawing = curveFigure(fig('stopping-frequency', { intercept: '−φ₀/e' }, { nu0: 5, nu0b: 7 }));
    const [a, b] = of(drawing.parts, 'curve').filter((c) => !c.dashed);
    const [axis] = of(drawing.parts, 'axis');
    const slope = (c: typeof a) => (c!.points.at(-1)![1] - c!.points[0]![1]) / (c!.points.at(-1)![0] - c!.points[0]![0]);
    expect(a!.points[0]![1]).toBeCloseTo(axis!.a[1], 6);
    expect(b!.points[0]![1]).toBeCloseTo(axis!.a[1], 6);
    expect(b!.points[0]![0]).toBeGreaterThan(a!.points[0]![0]);
    expect(slope(a)).toBeCloseTo(slope(b), 6);
    // The intercept extension reaches the V₀ axis below the origin.
    const ext = of(drawing.parts, 'curve').find((c) => c.dashed)!;
    const [, yAxis] = of(drawing.parts, 'axis');
    expect(ext.points.at(-1)![0]).toBeCloseTo(yAxis!.a[0], 6);
    expect(up(ext.points.at(-1)!)).toBeLessThan(up(axis!.a));
  });

  it('photocurrent-intensity: both curves start at the same −V₀; the brighter saturates higher', () => {
    const [bright, dim] = curves('photocurrent-intensity', { Isat1: 1, Isat2: 0.5 });
    expect(bright!.points[0]![0]).toBeCloseTo(dim!.points[0]![0], 6);
    expect(up(bright!.points.at(-1)!)).toBeGreaterThan(up(dim!.points.at(-1)!));
  });

  it('photocurrent-frequency: one saturation current, the higher frequency starting further left (larger V₀)', () => {
    const [low, high] = curves('photocurrent-frequency', { V01: 1, V02: 2 });
    expect(high!.points[0]![0]).toBeLessThan(low!.points[0]![0]);
    expect(up(high!.points.at(-1)!)).toBeCloseTo(up(low!.points.at(-1)!), 1);
  });

  it('binding-energy: the highest point of the curve is at A = 56, where the peak label marks it', () => {
    const drawing = curveFigure(fig('binding-energy', { peak: 'Fe' }));
    const [c] = curves('binding-energy');
    const top = c!.points.reduce((best, p) => (up(p) > up(best) ? p : best));
    const peak = of(drawing.parts, 'point')[0]!;
    expect(peak.at[0]).toBeCloseTo(top[0], 6);
    expect(peak.at[1]).toBeCloseTo(top[1], 6);
  });

  it('nuclear-potential: the minimum is at r₀, the curve rises steeply inside it and tends to zero outside', () => {
    const drawing = curveFigure(fig('nuclear-potential', { r0: 'r₀' }, { r0: 0.8, xMax: 3 }));
    const [c] = curves('nuclear-potential', { r0: 0.8, xMax: 3 });
    const low = c!.points.reduce((best, p) => (up(p) < up(best) ? p : best));
    const marker = of(drawing.parts, 'point')[0]!;
    expect(Math.abs(marker.at[0] - low[0])).toBeLessThan(4);
    const [axis] = of(drawing.parts, 'axis');
    expect(Math.abs(c!.points.at(-1)![1] - axis!.a[1])).toBeLessThan(8);
    expect(up(c!.points[0]!)).toBeGreaterThan(up(axis!.a));
  });

  it('diode-iv: no forward current until near the knee, then a steep rise; a small reverse current below the axis', () => {
    const drawing = curveFigure(fig('diode-iv', { Vk: 'Vk' }, { Vk: 0.7, Vmax: 1.2 }));
    const [axis, yAxis] = of(drawing.parts, 'axis');
    const all = curves('diode-iv', { Vk: 0.7, Vmax: 1.2 });
    const forward = all.find((c) => c.points.every((p) => p[0] >= yAxis!.a[0] - 1e-9))!;
    const reverse = all.find((c) => c.points.every((p) => p[0] <= yAxis!.a[0] + 1e-9))!;
    const knee = of(drawing.parts, 'point')[0]!.at[0];
    const before = forward.points.filter((p) => p[0] < knee - 20);
    expect(before.every((p) => Math.abs(p[1] - axis!.a[1]) < 2)).toBe(true);
    expect(up(forward.points.at(-1)!) - up(axis!.a)).toBeGreaterThan(100);
    const deep = reverse.points.filter((p) => p[0] < yAxis!.a[0] - 20);
    expect(deep.every((p) => p[1] > axis!.a[1] && p[1] - axis!.a[1] < 20)).toBe(true);
  });

  it('throws on an unknown scene or params it cannot draw', () => {
    expect(() => curveFigure(fig('ghost', {}))).toThrow(/unknown curve scene/);
    expect(() => curveFigure(fig('diode-iv', {}, { Vk: 2, Vmax: 1 }))).toThrow(/Vmax/);
  });
});
