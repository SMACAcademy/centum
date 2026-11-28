# Optics authoring notes (Plan 2A)

This is the platform the XII-8, XII-9 and XII-10 authors build on. Read it together with
[author-brief.md](author-brief.md).

## Sign convention (Cartesian, used everywhere)

- The element (mirror pole or lens centre) is at x = 0, and incident light travels in +x.
- Distances are measured from the pole or optical centre. Heights are positive above the axis.
- A real object has u < 0.
- Focal lengths:
  - concave mirror and concave lens: f < 0;
  - convex mirror and convex lens: f > 0.
- After a mirror, the light travels in −x.
- Every question that depends on signs states the convention. Answers that are distances ("30 cm in front of the
  mirror") must say which form the question wants.

## `@centum/optics-sim`: the independent check for `verify`

- `traceThinElement({ kind, f, u, h = 1 })` returns `{ v, m, hi, real }`.
  - `kind` is `'convex-lens' | 'concave-lens' | 'concave-mirror' | 'convex-mirror'`.
  - It traces two rays and intersects them; it never uses 1/f.
  - `real` means the image is on the side the light leaves to.
  - Object at F: `v` is ±Infinity and `real` is true.
  - It throws `RangeError` on u = 0, f = 0, or an f whose sign contradicts the element.
- `traceSystem(elements: { kind: 'convex-lens' | 'concave-lens', f, x }[], u, { h?, angle? })` returns
  `{ v, m, hi, real, angular?, stages }`.
  - Lenses only; for a mirror, chain `traceThinElement` yourself.
  - For u = −Infinity, pass `angle` (radians): `angular` is then the angular magnification. Normal adjustment gives
    −fo/fe; a final image at D gives −(fo/fe)(1 + fe/D).
- `ydse({ d, D, lambda })` returns `{ beta, angularWidth, yBright(n), yDark(n), pathDifference(y) }`.
  - `yDark(±1)` is the first dark fringe.
- `singleSlit({ a, D, lambda })` returns `{ centralWidth, angularWidth, yMin(n), yMax(n) }`.
  - `centralWidth` = 2λD/a.

## `OpticsFigure` scenes and label keys (exact)

| Scene | Label keys |
|---|---|
| `convex-lens`, `concave-lens` | `object, image, O, F1, F2, 2F1, 2F2, u, v, f, h, hi` |
| `concave-mirror`, `convex-mirror` | `object, image, P, F, C, u, v, f, R, h, hi` |
| `refraction-slab` | `i, r, e, n, medium, t, d` |
| `tir` | `i, C, n1, n2, reflected, refracted, r` |
| `prism` | `A, i, r1, r2, e, delta, n` |
| `ydse` | `S, S1, S2, O, P, d, D, lambda, y, theta, beta, screen` |
| `single-slit` | `a, D, lambda, O, P, y, theta, width, screen` |

**Params** (lengths in the question's unit, angles in degrees):
- lens and mirror scenes:
  - `u`, signed;
  - `f`, whose size is used and whose sign comes from the element;
  - `h`;
  - `rays: 1`, which draws the incident principal rays;
- `refraction-slab`: `i` and `n`;
- `tir`: `i`, `n1` (the denser medium, below) and `n2`;
- `prism`: `A`, `n` and `i`;
- `ydse` and `single-slit` take no params (they are schematic).

**The image and its outgoing rays are drawn only when the figure labels `image`, `v` or `hi`.** For a "find v" or
"find the image" question, label none of them. The harness rejects:
- a figure whose labels or summary reveal the answer;
- an unknown scene or label key;
- a lens or mirror figure without u and f.

## Labs

### `rayoptics` model (Discover lab for XII-9)

**State** (Cartesian):
- `u` in cm, −90…−4;
- `incidence` in degrees, 0…89;
- `prismIncidence` in degrees, 10…89.

**Params:**
- `element`: plane-mirror | concave-mirror | convex-mirror | convex-lens | concave-lens | surface;
- `radius` (|R|, cm), `index`, `partner` (D);
- `medium`: water | glass | diamond; `direction`: into | out;
- `prismAngle`, `wavelength` (nm), `sunAltitude`;
- `instrument`: magnifier | microscope | telescope | myopia | hypermetropia;
- `objective`, `eyepiece`, `tube`, `farPoint`, `nearPoint`.

**Outputs:**
- lenses and mirrors: `u`, `v`, `f`, `m`, `real`, `erect`, `size`, `atInfinity`, `imageHeight`, `power`;
- surfaces: `refraction`, `critical`, `tir`;
- prism: `deviation`, `minDeviation`, `emergence`;
- instruments: `magnifyingPower`, `microscopePower`, `telescopePower`, `correctivePower`;
- the rest is listed in `packages/physics-models/src/rayoptics.ts`.

**Layers:**
- pick one view: `bench` | `interface` | `prism` | `sky` | `instrument`;
- add `rays`, `labels`, `deviation` and `spectrum`.

**Dragging** sets `u` (bench), `incidence` (interface) and `prismIncidence` (prism).

### `waveoptics` model (Discover lab for XII-10)

**State:**
- `wavelength` (nm), `slitSep` d (mm), `screenDist` D (m), `slitWidth` a (mm), `probe` y (mm);
- `incidence`, `index`, `aperture`, `separation`, `analyser`, `thickness`;
- `t` (the animation clock).

**Params:**
- `slits`: both | one | lamps;
- `light`: mono | white;
- `below`: air | water | glass.

**Outputs:**
- double slit: `fringeWidth` (mm), `pathDiff`, `phase`, `intensity`, `fringe` (0 between, 1 dark, 2 bright, 3 none, 4 white), `interferes`;
- single slit: `centralWidth`, `firstMinimum`;
- Huygens: `refraction`, `speedIn`, `wavelengthIn`, `frequency`;
- polaroids: `transmitted`, `malusFraction`;
- Brewster: `brewsterAngle` and the rest.

**Layers:**
- `huygens` (+`wavelets`);
- `double` or `single` (+`screen`, `curve`);
- `rayleigh`, `polarise`, `brewster` and `thinfilm`;
- each takes `labels`.

There is no dragging.

**Polarisation, Brewster's law, resolving power and thin films are in the model, but they are Entrance or NCERT-only
in scope:**
- never put them in a CBSE level;
- tag them by the content plan §3.2 row.

### Facts

- `OPTICAL_MEDIA` (`@centum/facts`): water 1.33, crown glass 1.52, dense flint 1.62, diamond 2.42, plain glass 1.5.
  Each has `statedInQuestion: true`, so a question must still print the value it uses.
- `D_near` = 25 cm.
- `c` comes from `fact('c')`.
