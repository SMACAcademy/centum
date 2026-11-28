import { CHARGE_SCENES, type ChargeFigure } from '@centum/content-schema/lite';
import { describe, expect, it } from 'vitest';
import { chargeFigure, figureTexts, type FigurePart, type Pt } from './figures';

/** Point-charge diagrams print only what the question gives, and never draw an unlabelled answer (plan 2C Task 2). */
const fig = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}): ChargeFigure => ({ type: 'charges', scene, params, labels, ariaSummary: 'Point charges.' });
const of = <K extends FigurePart['kind']>(parts: FigurePart[], kind: K) => parts.filter((p): p is Extract<FigurePart, { kind: K }> => p.kind === kind);
const inFrame = ([x, y]: Pt, w: number, h: number) => x >= -1e-9 && x <= w + 1e-9 && y >= -1e-9 && y <= h + 1e-9;
const pointsOf = (p: FigurePart): Pt[] => ('points' in p ? [...p.points] : 'lines' in p ? p.lines.flat() : 'a' in p ? [p.a, p.b] : 'at' in p ? [p.at] : []);

describe('chargeFigure', () => {
  it.each(Object.entries(CHARGE_SCENES))('%s prints exactly its labels, nothing else', (scene, keys) => {
    const labels = Object.fromEntries(keys.map((k) => [k, `<${k}>`]));
    const drawing = chargeFigure(fig(scene, labels));
    expect(figureTexts(drawing).sort()).toEqual(Object.values(labels).sort());
  });

  it.each(Object.entries(CHARGE_SCENES))('%s with every label stays inside its frame', (scene, keys) => {
    const drawing = chargeFigure(fig(scene, Object.fromEntries(keys.map((k) => [k, k]))));
    for (const p of drawing.parts) for (const pt of pointsOf(p)) expect(inFrame(pt, drawing.width, drawing.height), `${scene} ${p.kind} ${pt}`).toBe(true);
  });

  it.each(Object.keys(CHARGE_SCENES))('%s with no labels prints nothing and draws no arrow, point or dimension', (scene) => {
    const drawing = chargeFigure(fig(scene, {}));
    expect(figureTexts(drawing)).toEqual([]);
    for (const kind of ['vector', 'point', 'dimension', 'angle', 'field'] as const) expect(of(drawing.parts, kind), kind).toHaveLength(0);
    for (const p of drawing.parts) for (const pt of pointsOf(p)) expect(inFrame(pt, drawing.width, drawing.height), `${scene} ${p.kind} ${pt}`).toBe(true);
  });

  it('places the charges each scene defines', () => {
    const count = (scene: string, params: Record<string, number> = {}, labels: Record<string, string> = {}) => of(chargeFigure(fig(scene, labels, params)).parts, 'charge').length;
    expect(count('line')).toBe(2);
    expect(count('line', { n: 3 })).toBe(3);
    expect(count('line', {}, { q3: 'q₃' })).toBe(3);
    expect(count('triangle')).toBe(3);
    expect(count('square')).toBe(4);
    expect(count('dipole')).toBe(2);
  });

  it('a triangle is equilateral and a square is square', () => {
    const at = (scene: string) => of(chargeFigure(fig(scene, {})).parts, 'charge').map((c) => c.at);
    const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const [t1, t2, t3] = at('triangle') as [Pt, Pt, Pt];
    expect(dist(t1, t2)).toBeCloseTo(dist(t2, t3), 6);
    expect(dist(t1, t3)).toBeCloseTo(dist(t2, t3), 6);
    const [s1, s2, s3, s4] = at('square') as [Pt, Pt, Pt, Pt];
    expect(dist(s1, s2)).toBeCloseTo(dist(s2, s3), 6);
    expect(dist(s3, s4)).toBeCloseTo(dist(s4, s1), 6);
    expect(dist(s1, s3)).toBeCloseTo(dist(s2, s4), 6);
    // q1 top-left, q2 top-right, q3 bottom-right, q4 bottom-left (y grows down the page).
    expect(s1[0]).toBeLessThan(s2[0]);
    expect(s3[1]).toBeGreaterThan(s2[1]);
    expect(s4[0]).toBeLessThan(s3[0]);
  });

  it('draws a sign in a charge only when its param gives one; a dipole is − on the left and + on the right', () => {
    const signs = (scene: string, params: Record<string, number> = {}) => of(chargeFigure(fig(scene, {}, params)).parts, 'charge').map((c) => c.sign);
    expect(signs('line')).toEqual([0, 0]);
    expect(signs('line', { s1: 1, s2: -1 })).toEqual([1, -1]);
    expect(signs('square', { s1: 1, s2: -1, s3: 1, s4: -1 })).toEqual([1, -1, 1, -1]);
    const dipole = of(chargeFigure(fig('dipole', {})).parts, 'charge');
    expect(dipole.map((c) => c.sign)).toEqual([-1, 1]);
    expect(dipole[0]!.at[0]).toBeLessThan(dipole[1]!.at[0]);
  });

  it('spaces line charges in proportion to d12 and d23', () => {
    const xs = of(chargeFigure(fig('line', {}, { n: 3, d12: 1, d23: 2 })).parts, 'charge').map((c) => c.at[0]);
    expect((xs[2]! - xs[1]!) / (xs[1]! - xs[0]!)).toBeCloseTo(2, 9);
  });

  it('draws a field or force arrow only when it is labelled, along the angle its param gives', () => {
    expect(of(chargeFigure(fig('triangle', { P: 'P' })).parts, 'vector')).toHaveLength(0);
    const E = of(chargeFigure(fig('square', { P: 'O', E: 'E' }, { Eangle: 90 })).parts, 'vector');
    expect(E).toHaveLength(1);
    // 90° is up the page: y falls from tail to tip.
    expect(E[0]!.b[1]).toBeLessThan(E[0]!.a[1]);
    expect(Math.abs(E[0]!.b[0] - E[0]!.a[0])).toBeLessThan(1e-9);
    const F = of(chargeFigure(fig('line', { F: 'F' }, { n: 3, on: 3, Fangle: 180 })).parts, 'vector');
    const third = of(chargeFigure(fig('line', {}, { n: 3 })).parts, 'charge')[2]!;
    expect(F[0]!.b[0]).toBeLessThan(F[0]!.a[0]);
    expect(Math.hypot(F[0]!.a[0] - third.at[0], F[0]!.a[1] - third.at[1])).toBeLessThan(20);
  });

  it('a dipole draws p from −q to +q, the uniform field left to right, and the forces on its charges only when labelled', () => {
    const parts = chargeFigure(fig('dipole', { p: 'p', E0: 'E', F1: '−qE', F2: 'qE', theta: 'θ' }, { tilt: 30 })).parts;
    const [neg, pos] = of(parts, 'charge');
    const vectors = of(parts, 'vector');
    const p = vectors.find((v) => v.label?.text === 'p')!;
    const along = (v: { a: Pt; b: Pt }) => [v.b[0] - v.a[0], v.b[1] - v.a[1]] as const;
    const axis = [pos!.at[0] - neg!.at[0], pos!.at[1] - neg!.at[1]] as const;
    expect(along(p)[0] * axis[0] + along(p)[1] * axis[1]).toBeGreaterThan(0);
    // A 30° tilt: +q up and to the right of −q.
    expect(pos!.at[1]).toBeLessThan(neg!.at[1]);
    expect(of(parts, 'field')).toHaveLength(1);
    for (const line of of(parts, 'field')[0]!.lines) expect(line[1][0]).toBeGreaterThan(line[0][0]);
    expect(along(vectors.find((v) => v.label?.text === 'qE')!)[0]).toBeGreaterThan(0);
    expect(along(vectors.find((v) => v.label?.text === '−qE')!)[0]).toBeLessThan(0);
    expect(of(parts, 'angle')).toHaveLength(1);
  });

  it('a dipole puts P on its axis, or on the perpendicular bisector with equatorial: 1', () => {
    const P = (params: Record<string, number>) => of(chargeFigure(fig('dipole', { P: 'P' }, params)).parts, 'point')[0]!.at;
    const [neg, pos] = of(chargeFigure(fig('dipole', {})).parts, 'charge');
    expect(P({})[1]).toBeCloseTo(pos!.at[1], 9);
    expect(P({})[0]).toBeGreaterThan(pos!.at[0]);
    expect(P({ equatorial: 1 })[0]).toBeCloseTo((neg!.at[0] + pos!.at[0]) / 2, 9);
    expect(P({ equatorial: 1 })[1]).toBeLessThan(pos!.at[1]);
  });

  it('throws on an unknown scene', () => {
    expect(() => chargeFigure(fig('ghost', {}))).toThrow(/unknown charges scene/);
  });
});
