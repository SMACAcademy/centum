/**
 * Thin mirrors and lenses by paraxial ray tracing (plan 2A Task 2): the independent second method for Centum's
 * mirror and lens answers, as `@centum/circuit-sim` is for circuits. The image is found where two traced rays meet,
 * never from 1/v ± 1/u = 1/f, so a generator that uses the formula is checked by geometry.
 *
 * Sign convention (Cartesian, the one every question states): the element is at x = 0; the incident light travels
 * in +x; distances are measured from the pole or optical centre, positive in the direction of the incident light;
 * heights are positive above the axis. So a real object has u < 0; a concave mirror and a concave lens have f < 0;
 * a convex mirror and a convex lens have f > 0. After a mirror the light travels in −x.
 *
 * The two rays from the top of the object (u, h):
 * - the chief ray, through the pole or optical centre: a lens leaves it undeviated; a mirror reflects it at equal
 *   angles, so it leaves along (u, −h) from the pole;
 * - the ray parallel to the axis, which meets the element at height h and leaves through F at (f, 0), or as if it
 *   came from F for a diverging element (the same line either way).
 * Where the two outgoing lines cross (or, for a virtual image, where their backward extensions cross) is the image.
 */
export type ThinKind = 'convex-lens' | 'concave-lens' | 'concave-mirror' | 'convex-mirror';

export interface ThinInput {
  kind: ThinKind;
  /** The focal length, signed (Cartesian): + for a convex lens or convex mirror, − for a concave lens or mirror. */
  f: number;
  /** The object position, signed: − for a real object in front, + for a virtual object (converging light). ±Infinity for an object at infinity. */
  u: number;
  /** The object height, signed (default 1). */
  h?: number;
}

export interface ThinImage {
  /**
   * The image position, signed. ±Infinity when the object is at F: the light leaves as a parallel beam, reported as
   * an image at infinity in the direction the light leaves (+Infinity after a lens, −Infinity after a mirror).
   */
  v: number;
  /** The linear magnification, image height over object height (±Infinity for an image at infinity, 0 for an object at infinity). */
  m: number;
  /** The image height, m × h. */
  hi: number;
  /**
   * True when the outgoing light really passes through the image (it is on the side the light leaves to: v > 0
   * after a lens, v < 0 after a mirror). An image at infinity counts as real (the beam really leaves parallel), as
   * the books say of an object at the focus of a converging element.
   */
  real: boolean;
}

const isMirror = (kind: ThinKind) => kind.endsWith('mirror');
/** The sign f must have for each element. */
const F_SIGN: Record<ThinKind, 1 | -1> = { 'convex-lens': 1, 'concave-lens': -1, 'concave-mirror': -1, 'convex-mirror': 1 };

type Pt = readonly [number, number];
interface Line {
  p: Pt;
  d: Pt;
}

/** Where two lines cross, or null when they are parallel (to 1e-15 of their lengths). Cramer's rule on p1 + s·d1 = p2 + t·d2. */
function cross(a: Line, b: Line): Pt | null {
  const det = a.d[0] * -b.d[1] - a.d[1] * -b.d[0];
  const scale = Math.hypot(...a.d) * Math.hypot(...b.d);
  if (Math.abs(det) <= 1e-15 * scale) return null;
  const rx = b.p[0] - a.p[0];
  const ry = b.p[1] - a.p[1];
  const s = (rx * -b.d[1] - ry * -b.d[0]) / det;
  return [a.p[0] + s * a.d[0], a.p[1] + s * a.d[1]];
}

/** The image of an object by one thin mirror or lens, found by tracing two paraxial rays (see the module comment). */
export function traceThinElement({ kind, f, u, h = 1 }: ThinInput): ThinImage {
  if (!(kind in F_SIGN)) throw new RangeError(`unknown element ${String(kind)}`);
  if (!Number.isFinite(f) || f === 0) throw new RangeError(`the focal length must be finite and non-zero (got ${f})`);
  if (Math.sign(f) !== F_SIGN[kind]) throw new RangeError(`a ${kind} has f ${F_SIGN[kind] > 0 ? '> 0' : '< 0'} in the Cartesian convention (got ${f})`);
  if (Number.isNaN(u) || u === 0) throw new RangeError(`the object must be off the element (got u = ${u})`);
  if (!Number.isFinite(h) || h === 0) throw new RangeError(`the object height must be finite and non-zero (got ${h})`);
  const mirror = isMirror(kind);
  const outward = mirror ? -1 : 1;

  if (!Number.isFinite(u)) {
    // A parallel beam along the axis: by the definition of the focus, it meets (or seems to come from) F.
    return { v: f, m: 0, hi: 0, real: f * outward > 0 };
  }

  // Chief ray: from (u, h) to the centre (0, 0); a lens passes it on, a mirror reverses its x-direction.
  const toCentre: Pt = [-u, -h];
  const chief: Line = { p: [0, 0], d: mirror ? [-toCentre[0], toCentre[1]] : toCentre };
  // Parallel ray: meets the element at (0, h) and leaves along the line through (0, h) and F = (f, 0).
  const parallel: Line = { p: [0, h], d: [f, -h] };

  const at = cross(chief, parallel);
  if (!at) {
    // The two leave parallel: the object is at F, and the image is at infinity on the outgoing side. The outgoing
    // beam is tilted down (inverted) for an object above the axis at the focus of a converging element.
    const v = outward * Infinity;
    const m = mirror ? -v / u : v / u;
    return { v, m, hi: m * h, real: true };
  }
  const [v, hi] = at;
  return { v, m: hi / h, hi, real: v * outward > 0 };
}

export interface SystemElement {
  /** Lenses only: a mirror turns the light round, which this element-by-element chain does not follow. */
  kind: Extract<ThinKind, 'convex-lens' | 'concave-lens'>;
  f: number;
  /** The element's position on the axis, in the same unit, increasing in the direction of the light. */
  x: number;
}

export interface SystemImage {
  /** The final image position measured from the last element (signed); ±Infinity for a final image at infinity. */
  v: number;
  /** The overall linear magnification, the product of the stages' (finite objects only; 0 for an object at infinity). */
  m: number;
  /** The final image height (finite objects only). */
  hi: number;
  /** Whether the final image is real (see ThinImage.real). */
  real: boolean;
  /**
   * For an object at infinity (a telescope): the angle the final image subtends at the last element over the angle
   * the object subtends at the first, signed (negative when inverted). Undefined for a finite object.
   */
  angular?: number;
  /** Each element's image, in order; the object of element k + 1 is the image of element k. */
  stages: ThinImage[];
}

/**
 * A row of thin lenses, traced element by element: the image of each is the object of the next (a virtual object
 * when it lies beyond the next lens). `u` is the object position from the first element. For an object at infinity
 * (u = −Infinity) give `angle`, the angle (radians, small) the object subtends at the first element, positive for an
 * object above the axis; the system then reports the angular magnification.
 */
export function traceSystem(elements: SystemElement[], u: number, options: { h?: number; angle?: number } = {}): SystemImage {
  if (elements.length === 0) throw new RangeError('a system needs at least one element');
  for (const e of elements) if (isMirror(e.kind)) throw new RangeError('traceSystem takes lenses only');
  const atInfinity = !Number.isFinite(u);
  const angle = options.angle;
  if (atInfinity && (angle === undefined || !Number.isFinite(angle) || angle === 0)) throw new RangeError('an object at infinity needs the angle it subtends');

  const stages: ThinImage[] = [];
  // The object of the element being traced: its position from that element, and its height.
  let objectU = u;
  let objectH = options.h ?? 1;
  elements.forEach((e, k) => {
    if (k > 0) {
      const before = elements[k - 1]!;
      const prev = stages[k - 1]!;
      if (!Number.isFinite(prev.v)) throw new RangeError(`element ${k + 1} receives a parallel beam from an image at infinity`);
      objectU = before.x + prev.v - e.x;
      objectH = prev.hi;
    }
    const image = traceThinElement({ kind: e.kind, f: e.f, u: objectU, h: atInfinity && k === 0 ? 1 : objectH });
    // An object at infinity: the beam from its top comes in at slope −angle, and its ray through the centre of the
    // first lens is not deviated, so the first image (in the focal plane, where the beam meets) has height f × (−angle).
    stages.push(atInfinity && k === 0 ? { ...image, hi: e.f * -angle! } : image);
  });
  const last = stages.at(-1)!;

  if (atInfinity) {
    // The angle the final image subtends at the last element, looking back along −x: height over distance for a
    // finite image; for one at infinity, the direction of the parallel beam, which is that of the last lens's chief
    // ray from its object (objectU, objectH) through its centre, slope objectH / objectU.
    const beta = Number.isFinite(last.v) ? last.hi / -last.v : -(objectH / objectU);
    return { v: last.v, m: 0, hi: last.hi, real: last.real, angular: beta / angle!, stages };
  }
  const m = stages.reduce((p, s) => p * s.m, 1);
  return { v: last.v, m, hi: last.hi, real: last.real, stages };
}
