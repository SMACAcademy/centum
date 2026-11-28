import { OPTICS_SCENES, type OpticsFigure } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { figureTexts, opticsFigure, type FigurePart, type Pt } from './figures';

/** Optics question diagrams print only what the question gives, and draw the image only when asked (plan 2A Task 2). */
const fig = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}): OpticsFigure => ({ type: 'optics', scene, params, labels, ariaSummary: 'An optics diagram.' });
const of = <K extends FigurePart['kind']>(parts: FigurePart[], kind: K) => parts.filter((p): p is Extract<FigurePart, { kind: K }> => p.kind === kind);
const inFrame = ([x, y]: Pt, w: number, h: number) => x >= -1e-9 && x <= w + 1e-9 && y >= -1e-9 && y <= h + 1e-9;

describe('opticsFigure', () => {
  it.each(Object.entries(OPTICS_SCENES))('%s prints exactly its labels, nothing else', (scene, keys) => {
    const labels = Object.fromEntries(keys.map((k) => [k, `<${k}>`]));
    const drawing = opticsFigure(fig(scene, labels));
    expect(figureTexts(drawing).sort()).toEqual(Object.values(labels).sort());
  });

  it.each(Object.keys(OPTICS_SCENES))('%s with no labels prints nothing and stays inside its frame', (scene) => {
    const drawing = opticsFigure(fig(scene, {}));
    expect(figureTexts(drawing)).toEqual([]);
    expect(drawing.parts.length).toBeGreaterThan(0);
    for (const p of drawing.parts) {
      const pts: Pt[] = 'points' in p ? [...p.points] : 'a' in p ? [p.a, p.b] : 'at' in p ? [p.at] : [];
      for (const pt of pts) expect(inFrame(pt, drawing.width, drawing.height), `${scene} ${p.kind} ${pt}`).toBe(true);
    }
  });

  it('throws on an unknown scene', () => {
    expect(() => opticsFigure(fig('ghost', {}))).toThrow(/unknown optics scene/);
  });

  describe('lenses and mirrors (Review Focus 2: the figure never gives away v)', () => {
    const findV = (extra: Record<string, number> = {}) => opticsFigure(fig('concave-mirror', { object: 'O', F: 'F', u: '30 cm' }, { u: -30, f: -10, ...extra }));

    it('a "find v" figure draws the object and the mirror but no image, and no ray past the mirror', () => {
      const drawing = findV({ rays: 1 });
      expect(of(drawing.parts, 'object').filter((o) => o.image)).toEqual([]);
      expect(of(drawing.parts, 'object').filter((o) => !o.image)).toHaveLength(1);
      const mirror = of(drawing.parts, 'mirror')[0]!;
      const rays = of(drawing.parts, 'ray');
      expect(rays.length).toBe(2);
      for (const ray of rays) {
        expect(ray.points.at(-1)![0]).toBeCloseTo(mirror.a[0], 9);
        expect(ray.virtual).toBeFalsy();
      }
      expect(figureTexts(drawing).sort()).toEqual(['30 cm', 'F', 'O']);
    });

    it('draws no rays unless asked, and no focus or centre marker that is not labelled', () => {
      const drawing = findV();
      expect(of(drawing.parts, 'ray')).toEqual([]);
      expect(of(drawing.parts, 'point')).toHaveLength(1);
    });

    it('draws the image only when the figure labels it, where the rays meet', () => {
      const drawing = opticsFigure(fig('concave-mirror', { object: 'O', image: 'I' }, { u: -30, f: -10 }));
      const [object] = of(drawing.parts, 'object').filter((o) => !o.image);
      const [image] = of(drawing.parts, 'object').filter((o) => o.image);
      const mirror = of(drawing.parts, 'mirror')[0]!;
      expect(image).toBeDefined();
      // v = −15 against u = −30: real, in front of the mirror, half as far, inverted and half the height.
      expect(image!.virtual).toBe(false);
      expect((mirror.a[0] - image!.a[0]) / (mirror.a[0] - object!.a[0])).toBeCloseTo(0.5, 9);
      expect((image!.b[1] - image!.a[1]) / (object!.b[1] - object!.a[1])).toBeCloseTo(-0.5, 9);
      for (const ray of of(drawing.parts, 'ray').filter((r) => !r.virtual)) expect(ray.points.some(([x, y]) => Math.abs(x - image!.b[0]) < 1e-9 && Math.abs(y - image!.b[1]) < 1e-9)).toBe(true);
    });

    it('a v or hi label also draws the image (they describe it)', () => {
      for (const key of ['v', 'hi']) {
        const drawing = opticsFigure(fig('convex-lens', { [key]: 'x' }, { u: -30, f: 10 }));
        expect(of(drawing.parts, 'object').filter((o) => o.image)).toHaveLength(1);
      }
    });

    it('a virtual image is dashed, behind the element, with dashed ray extensions back to it', () => {
      const drawing = opticsFigure(fig('convex-lens', { image: 'I' }, { u: -5, f: 10 }));
      const lens = of(drawing.parts, 'lens')[0]!;
      const [image] = of(drawing.parts, 'object').filter((o) => o.image);
      expect(image!.virtual).toBe(true);
      expect(image!.a[0]).toBeLessThan(lens.a[0]);
      expect(of(drawing.parts, 'ray').filter((r) => r.virtual).length).toBe(2);
    });

    it('a diverging element gives a virtual upright image on the object side (concave lens) or behind (convex mirror)', () => {
      const lens = opticsFigure(fig('concave-lens', { image: 'I' }, { u: -30, f: -10 }));
      const [li] = of(lens.parts, 'object').filter((o) => o.image);
      expect(li!.virtual).toBe(true);
      expect(li!.a[0]).toBeLessThan(of(lens.parts, 'lens')[0]!.a[0]);
      expect(li!.b[1]).toBeLessThan(li!.a[1]);
      const mirror = opticsFigure(fig('convex-mirror', { image: 'I' }, { u: -30, f: 10 }));
      const [mi] = of(mirror.parts, 'object').filter((o) => o.image);
      expect(mi!.virtual).toBe(true);
      expect(mi!.a[0]).toBeGreaterThan(of(mirror.parts, 'mirror')[0]!.a[0]);
    });

    it('an object at F sends the rays out parallel: no image arrow, but the image label is printed', () => {
      const drawing = opticsFigure(fig('convex-lens', { image: 'at infinity' }, { u: -10, f: 10 }));
      expect(of(drawing.parts, 'object').filter((o) => o.image)).toEqual([]);
      expect(figureTexts(drawing)).toEqual(['at infinity']);
      const out = of(drawing.parts, 'ray').map((r) => {
        const [a, b] = r.points.slice(-2) as [Pt, Pt];
        return (b[1] - a[1]) / (b[0] - a[0]);
      });
      expect(out[0]).toBeCloseTo(out[1]!, 9);
    });

    it('a virtual object (u > 0) is dashed, with the incident rays coming in from the left', () => {
      const drawing = opticsFigure(fig('concave-lens', { object: 'O', image: 'I' }, { u: 5, f: -10 }));
      const [object] = of(drawing.parts, 'object').filter((o) => !o.image);
      expect(object!.virtual).toBe(true);
      expect(of(drawing.parts, 'ray').every((r) => r.points[0]![0] <= of(drawing.parts, 'lens')[0]!.a[0])).toBe(true);
    });

    it('uses the element to set the sign of f, so a figure cannot draw a converging concave mirror', () => {
      const a = opticsFigure(fig('concave-mirror', { image: 'I' }, { u: -30, f: 10 }));
      const b = opticsFigure(fig('concave-mirror', { image: 'I' }, { u: -30, f: -10 }));
      expect(a).toEqual(b);
    });
  });

  describe('refraction and interference', () => {
    it('total internal reflection: past the critical angle a labelled refracted ray is not drawn', () => {
      const below = opticsFigure(fig('tir', { refracted: 'refracted', reflected: 'reflected' }, { i: 30, n1: 1.5, n2: 1 }));
      expect(figureTexts(below).sort()).toEqual(['reflected', 'refracted']);
      const beyond = opticsFigure(fig('tir', { refracted: 'refracted', reflected: 'reflected' }, { i: 60, n1: 1.5, n2: 1 }));
      expect(figureTexts(beyond)).toEqual(['reflected']);
    });

    it('the slab ray leaves parallel to the way it came in', () => {
      const drawing = opticsFigure(fig('refraction-slab', {}, { i: 50, n: 1.6 }));
      const [ray] = of(drawing.parts, 'ray');
      const p = ray!.points;
      const slope = (a: Pt, b: Pt) => (b[0] - a[0]) / (b[1] - a[1]);
      expect(slope(p[0]!, p[1]!)).toBeCloseTo(slope(p[2]!, p[3]!), 9);
    });

    it('the prism ray bends toward the base on both faces', () => {
      const drawing = opticsFigure(fig('prism', {}, { A: 60, n: 1.5, i: 45 }));
      const [ray] = of(drawing.parts, 'ray');
      const p = ray!.points;
      const dir = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
      expect(dir(p[1]!, p[2]!)).toBeGreaterThan(dir(p[0]!, p[1]!));
      expect(dir(p[2]!, p[3]!)).toBeGreaterThan(dir(p[1]!, p[2]!));
    });

    it('YDSE draws the rays to P only when P, y or θ is labelled', () => {
      expect(of(opticsFigure(fig('ydse', { d: 'd' })).parts, 'ray')).toHaveLength(2);
      expect(of(opticsFigure(fig('ydse', { P: 'P' })).parts, 'ray')).toHaveLength(4);
    });
  });
});
