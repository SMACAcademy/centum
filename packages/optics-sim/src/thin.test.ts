import { describe, expect, it } from 'vitest';
import { traceSystem, traceThinElement, type ThinKind } from './index';

/** The formulas the trace must agree with (Cartesian signs): 1/v − 1/u = 1/f for lenses, 1/v + 1/u = 1/f for mirrors. */
const isLens = (k: ThinKind) => k.endsWith('lens');
const formulaV = (k: ThinKind, f: number, u: number) => (isLens(k) ? 1 / (1 / f + 1 / u) : 1 / (1 / f - 1 / u));
const formulaM = (k: ThinKind, v: number, u: number) => (isLens(k) ? v / u : -v / u);
const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

// [what, kind, f, u, v, m, real]: f = ±10 cm, so C (or 2F) is at 20 cm.
const CASES: [string, ThinKind, number, number, number, number, boolean][] = [
  ['concave mirror, object beyond C', 'concave-mirror', -10, -30, -15, -0.5, true],
  ['concave mirror, object at C', 'concave-mirror', -10, -20, -20, -1, true],
  ['concave mirror, object between C and F', 'concave-mirror', -10, -15, -30, -2, true],
  ['concave mirror, object inside F', 'concave-mirror', -10, -5, 10, 2, false],
  ['convex mirror (diverging)', 'convex-mirror', 10, -30, 7.5, 0.25, false],
  ['convex lens, object beyond 2F', 'convex-lens', 10, -30, 15, -0.5, true],
  ['convex lens, object at 2F', 'convex-lens', 10, -20, 20, -1, true],
  ['convex lens, object between 2F and F', 'convex-lens', 10, -15, 30, -2, true],
  ['convex lens, object inside F', 'convex-lens', 10, -5, -10, 2, false],
  ['concave lens (diverging)', 'concave-lens', -10, -30, -7.5, 0.25, false],
  ['concave lens, virtual object inside F', 'concave-lens', -10, 5, 10, 2, true],
  ['convex lens, virtual object', 'convex-lens', 10, 10, 5, 0.5, true],
];

describe('traceThinElement: two traced rays, checked against the formulas (plan 2A Task 2, Review Focus 3)', () => {
  it.each(CASES)('%s', (_what, kind, f, u, v, m, real) => {
    const image = traceThinElement({ kind, f, u });
    expect(close(image.v, v)).toBe(true);
    expect(close(image.m, m)).toBe(true);
    expect(Math.sign(image.v)).toBe(Math.sign(v));
    expect(Math.sign(image.m)).toBe(Math.sign(m));
    expect(image.real).toBe(real);
    expect(close(image.v, formulaV(kind, f, u))).toBe(true);
    expect(close(image.m, formulaM(kind, image.v, u))).toBe(true);
  });

  it('agrees with the formulas within 1e-9 over a sweep of focal lengths and object positions', () => {
    const kinds: [ThinKind, number][] = [['convex-lens', 1], ['concave-lens', -1], ['concave-mirror', -1], ['convex-mirror', 1]];
    for (const [kind, sign] of kinds) {
      for (let i = 1; i <= 40; i++) {
        const f = sign * (2 + ((i * 7.3) % 37));
        for (const u of [-1000, -97.5, -45, -21.25, -12, -3.7, -0.4, 0.9, 6, 33]) {
          if (Math.abs(1 / f + (isLens(kind) ? 1 : -1) / u) < 1e-12) continue;
          const image = traceThinElement({ kind, f, u });
          expect(close(image.v, formulaV(kind, f, u))).toBe(true);
          expect(close(image.m, formulaM(kind, image.v, u))).toBe(true);
        }
      }
    }
  });

  it('gives the image height as m times the object height', () => {
    const image = traceThinElement({ kind: 'convex-lens', f: 10, u: -15, h: 3 });
    expect(close(image.hi, -6)).toBe(true);
  });

  it('an object at F gives an image at infinity in the direction the light leaves, real and inverted', () => {
    const lens = traceThinElement({ kind: 'convex-lens', f: 10, u: -10 });
    expect(lens.v).toBe(Infinity);
    expect(lens.m).toBe(-Infinity);
    expect(lens.real).toBe(true);
    const mirror = traceThinElement({ kind: 'concave-mirror', f: -10, u: -10 });
    expect(mirror.v).toBe(-Infinity);
    expect(mirror.m).toBe(-Infinity);
    expect(mirror.real).toBe(true);
  });

  it('an object at infinity gives an image at F with no height', () => {
    expect(traceThinElement({ kind: 'concave-mirror', f: -20, u: -Infinity })).toMatchObject({ v: -20, m: 0, real: true });
    expect(traceThinElement({ kind: 'concave-lens', f: -20, u: -Infinity })).toMatchObject({ v: -20, m: 0, real: false });
  });

  it('refuses an object at the element, a zero focal length and a sign of f that contradicts the element', () => {
    expect(() => traceThinElement({ kind: 'convex-lens', f: 10, u: 0 })).toThrow(RangeError);
    expect(() => traceThinElement({ kind: 'convex-lens', f: 0, u: -10 })).toThrow(RangeError);
    expect(() => traceThinElement({ kind: 'convex-lens', f: -10, u: -30 })).toThrow(/convex-lens/);
    expect(() => traceThinElement({ kind: 'concave-mirror', f: 10, u: -30 })).toThrow(/concave-mirror/);
  });
});

describe('traceSystem: element by element, the image of one is the object of the next', () => {
  it('a compound microscope: the magnification is the product of the two, the final image virtual at 25 cm', () => {
    // Objective f = 1 cm at x = 0 with the object at 1.2 cm: image at 6 cm, m = −5. The eyepiece (f = 5 cm) is placed
    // so that this image is 25/6 cm in front of it: final image at −25 cm, m = 6.
    const objective = traceThinElement({ kind: 'convex-lens', f: 1, u: -1.2 });
    const eyepiece = traceThinElement({ kind: 'convex-lens', f: 5, u: -25 / 6 });
    const system = traceSystem(
      [
        { kind: 'convex-lens', f: 1, x: 0 },
        { kind: 'convex-lens', f: 5, x: 6 + 25 / 6 },
      ],
      -1.2,
    );
    expect(close(system.v, -25)).toBe(true);
    expect(close(system.m, objective.m * eyepiece.m)).toBe(true);
    expect(close(system.m, -30)).toBe(true);
    expect(system.real).toBe(false);
    expect(system.stages).toHaveLength(2);
  });

  it('two thin lenses in contact act as one of 1/F = 1/f1 + 1/f2', () => {
    const system = traceSystem(
      [
        { kind: 'convex-lens', f: 20, x: 0 },
        { kind: 'concave-lens', f: -30, x: 0 },
      ],
      -30,
    );
    const F = 1 / (1 / 20 + 1 / -30);
    expect(close(system.v, formulaV('convex-lens', F, -30))).toBe(true);
  });

  it('a separated pair, where the first image is a virtual object for the second', () => {
    // f1 = 10 at x = 0, object at −30: image at +15. A concave lens f2 = −20 at x = 5 sees a virtual object at u = +10.
    const system = traceSystem(
      [
        { kind: 'convex-lens', f: 10, x: 0 },
        { kind: 'concave-lens', f: -20, x: 5 },
      ],
      -30,
    );
    expect(close(system.v, formulaV('concave-lens', -20, 10))).toBe(true);
    expect(close(system.v, 20)).toBe(true);
    expect(system.real).toBe(true);
  });

  it('an astronomical telescope in normal adjustment: final image at infinity, angular magnification −fo/fe', () => {
    const system = traceSystem(
      [
        { kind: 'convex-lens', f: 100, x: 0 },
        { kind: 'convex-lens', f: 5, x: 105 },
      ],
      -Infinity,
      { angle: 0.01 },
    );
    expect(Math.abs(system.v)).toBe(Infinity);
    expect(close(system.angular!, -20)).toBe(true);
  });

  it('a telescope with the final image at a finite distance gives the angle that image subtends', () => {
    // Eyepiece f = 5 cm with the first image 25/6 cm in front of it: final image at −25 cm, M = −(fo/fe)(1 + fe/D).
    const system = traceSystem(
      [
        { kind: 'convex-lens', f: 100, x: 0 },
        { kind: 'convex-lens', f: 5, x: 100 + 25 / 6 },
      ],
      -Infinity,
      { angle: 0.01 },
    );
    expect(close(system.v, -25)).toBe(true);
    expect(close(system.angular!, -(100 / 5) * (1 + 5 / 25))).toBe(true);
  });

  it('refuses a mirror in a system', () => {
    expect(() => traceSystem([{ kind: 'concave-mirror' as 'convex-lens', f: -10, x: 0 }], -30)).toThrow(/lenses/);
  });
});
