import { LEVEL_SCENES, type LevelsFigure } from '@centum/content-schema/lite';
import { describe, expect, it } from 'vitest';
import { figureTexts, levelsFigure, type FigurePart, type Pt } from './figures';

/** Energy-level diagrams print only what the question gives, and draw a transition only when it is labelled (plan 2D Task 2). */
const fig = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}): LevelsFigure => ({ type: 'levels', scene, params, labels, ariaSummary: 'Energy levels.' });
const of = <K extends FigurePart['kind']>(parts: FigurePart[], kind: K) => parts.filter((p): p is Extract<FigurePart, { kind: K }> => p.kind === kind);
const inFrame = ([x, y]: Pt, w: number, h: number) => x >= 0 && x <= w && y >= 0 && y <= h;
const pointsOf = (p: FigurePart): Pt[] => ('points' in p ? [...p.points] : 'a' in p ? [p.a, p.b] : 'at' in p ? [p.at] : 'label' in p && p.label ? [p.label.at] : []);

const FULL: Record<string, Record<string, number>> = {
  hydrogen: { levels: 6, t1from: 2, t1to: 1, t2from: 3, t2to: 2, t3from: 1, t3to: 0, t4from: 6, t4to: 3 },
  custom: { y1: -10, y2: -6, y3: -4, y4: -3, y5: -2, y6: -1, t1from: 2, t1to: 1, t2from: 6, t2to: 1, t3from: 1, t3to: 4, t4from: 5, t4to: 3 },
};

describe('levelsFigure', () => {
  it.each(Object.entries(LEVEL_SCENES))('%s prints exactly its labels, nothing else, inside its frame', (scene, keys) => {
    const labels = Object.fromEntries(keys.map((k) => [k, `<${k}>`]));
    const drawing = levelsFigure(fig(scene, labels, FULL[scene]));
    expect(figureTexts(drawing).sort()).toEqual(Object.values(labels).sort());
    for (const p of drawing.parts) for (const pt of pointsOf(p)) expect(inFrame(pt, drawing.width, drawing.height), `${scene} ${p.kind} ${pt}`).toBe(true);
  });

  it.each(Object.keys(LEVEL_SCENES))('%s with no labels prints nothing and draws no transition', (scene) => {
    const drawing = levelsFigure(fig(scene, {}, FULL[scene]));
    expect(figureTexts(drawing)).toEqual([]);
    expect(of(drawing.parts, 'transition')).toHaveLength(0);
  });

  it('hydrogen draws `levels` lines and a dashed ∞ line unless inf is 0', () => {
    const lines = (params: Record<string, number>) => of(levelsFigure(fig('hydrogen', {}, params)).parts, 'level');
    expect(lines({})).toHaveLength(5);
    expect(lines({}).filter((l) => l.dashed)).toHaveLength(1);
    expect(lines({ levels: 3, inf: 0 })).toHaveLength(3);
    expect(lines({ levels: 6 })).toHaveLength(7);
  });

  it('keeps the levels in energy order, lowest at the bottom, at least 15 px apart, with the 1 → 2 gap the widest', () => {
    for (const [scene, params] of Object.entries(FULL)) {
      const ys = of(levelsFigure(fig(scene, {}, params)).parts, 'level').map((l) => l.a[1]);
      for (let i = 1; i < ys.length; i++) expect(ys[i - 1]! - ys[i]!, scene).toBeGreaterThanOrEqual(15);
    }
    const ys = of(levelsFigure(fig('hydrogen', {}, { levels: 6 })).parts, 'level').map((l) => l.a[1]);
    const gaps = ys.slice(1).map((y, i) => ys[i]! - y);
    expect(Math.max(...gaps)).toBe(gaps[0]);
  });

  it('a transition runs from its first level to its second: down for emission, up for absorption', () => {
    const parts = levelsFigure(fig('hydrogen', { t1: 'A', t2: 'B' }, { t1from: 3, t1to: 1, t2from: 1, t2to: 2 })).parts;
    const lines = of(parts, 'level');
    const y = (n: number) => lines[n - 1]!.a[1];
    const [t1, t2] = of(parts, 'transition');
    expect(t1!.a[1]).toBeCloseTo(y(3), 6);
    expect(t1!.b[1]).toBeCloseTo(y(1), 6);
    expect(t2!.b[1]).toBeLessThan(t2!.a[1]);
    expect(t1!.a[0]).toBeLessThan(t2!.a[0]);
  });

  it('places custom levels by their y params, whatever order they are given in', () => {
    const lines = of(levelsFigure(fig('custom', { E1: 'a', E2: 'b', E3: 'c' }, { y1: -1, y2: -5, y3: -3 })).parts, 'level');
    expect(lines.map((l) => l.a[1])).toEqual([...lines.map((l) => l.a[1])].sort((p, q) => q - p));
    const texts = of(levelsFigure(fig('custom', { E1: 'a', E2: 'b', E3: 'c' }, { y1: -1, y2: -5, y3: -3 })).parts, 'text');
    const at = (t: string) => texts.find((p) => p.label.text === t)!.label.at[1];
    expect(at('b')).toBeGreaterThan(at('c'));
    expect(at('c')).toBeGreaterThan(at('a'));
  });

  it('throws on an unknown scene or params it cannot draw', () => {
    expect(() => levelsFigure(fig('ghost', {}))).toThrow(/unknown levels scene/);
    expect(() => levelsFigure(fig('hydrogen', { t1: 'A' }, { t1from: 9, t1to: 1 }))).toThrow(/not drawn/);
    expect(() => levelsFigure(fig('custom', {}, { y1: 1 }))).toThrow(/y1 and y2/);
  });
});
