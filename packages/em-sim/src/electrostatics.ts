import { fact } from '@centum/facts';
import { add, cross, dot, finite, norm, planeBasis, positive, scale, sub, type Vec3 } from './vec';

/**
 * Electrostatics by numerical routes (plan 2C Task 2): superposition of point charges, and rings, lines, sheets and
 * shells as sums over many point elements placed at quadrature nodes. No closed-form field of a distribution
 * (kQx/(R² + x²)^3/2, λ/2πε0r, σ/2ε0, kQ/r²) is used anywhere here; the tests compare against them. Gauss flux is a
 * surface integral of E·dA, and a dipole's torque comes from the forces on its two charges.
 *
 * SI units: coulombs, metres, newtons, volts, V/m. Axes are right-handed (x × y = z); with x to the right and y up
 * the page, +z is out of the page (⊙) and −z into it (⊗).
 *
 * The Coulomb constant. fact('k') is 9 × 10⁹, the value CBSE numericals use; 1/4πε0 from fact('eps0') is about
 * 0.13% larger. A generator states its constant by the formula it writes, so each function takes `constant`:
 * 'k' (the default for charges, rings and shells, written with k) or 'eps0' (the default for lines and sheets,
 * written with ε0).
 */

/** A point charge q (signed) at a position. */
export interface PointCharge {
  q: number;
  at: Vec3;
}

/** Which Coulomb constant a function uses: fact('k'), or 1/4πε0 from fact('eps0'). */
export type CoulombConstant = 'k' | 'eps0';

/** The Coulomb constant, in N m² C⁻²: fact('k') or 1/(4π·fact('eps0')). */
export function coulombConstant(constant: CoulombConstant = 'k'): number {
  return constant === 'k' ? fact('k').value : 1 / (4 * Math.PI * fact('eps0').value);
}

// Four-point Gauss–Legendre on [−1, 1]; composite over equal panels. It never evaluates an end of the interval.
const GL_X = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GL_W = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];

/** The nodes and weights of composite Gauss–Legendre on [a, b] over `panels` equal panels. */
function nodes(a: number, b: number, panels: number): { s: number; w: number }[] {
  const out: { s: number; w: number }[] = [];
  const h = (b - a) / panels;
  for (let k = 0; k < panels; k++) {
    const mid = a + (k + 0.5) * h;
    for (let j = 0; j < 4; j++) out.push({ s: mid + (GL_X[j]! * h) / 2, w: (GL_W[j]! * h) / 2 });
  }
  return out;
}

/** k q (point − at)/|point − at|³ for one element; a point on the element is refused. */
function coulomb(kc: number, q: number, at: Vec3, point: Vec3): Vec3 {
  const r = sub(point, at);
  const len = norm(r);
  if (len === 0) throw new RangeError('the field point is on a charge');
  return scale(r, (kc * q) / (len * len * len));
}

function checkCharges(charges: readonly PointCharge[]) {
  for (const c of charges) {
    finite('q', c.q);
    for (const x of c.at) finite('a position', x);
  }
}

/** E at `point` from point charges, by superposition: Σ kq r̂/r², each pointing away from a positive charge. */
export function fieldOfCharges(charges: readonly PointCharge[], point: Vec3, { constant = 'k' }: { constant?: CoulombConstant } = {}): Vec3 {
  checkCharges(charges);
  const kc = coulombConstant(constant);
  let E: Vec3 = [0, 0, 0];
  for (const c of charges) E = add(E, coulomb(kc, c.q, c.at, point));
  return E;
}

/** V at `point` from point charges: the scalar sum Σ kq/r, zero at infinity. */
export function potentialOfCharges(charges: readonly PointCharge[], point: Vec3, { constant = 'k' }: { constant?: CoulombConstant } = {}): number {
  checkCharges(charges);
  const kc = coulombConstant(constant);
  let V = 0;
  for (const c of charges) {
    const r = norm(sub(point, c.at));
    if (r === 0) throw new RangeError('the potential is asked for on a charge');
    V += (kc * c.q) / r;
  }
  return V;
}

/**
 * The net Coulomb force on charges[index] from all the others: the vector sum of kq₁q₂ r̂/r², along the line from
 * each other charge to it (a repulsion for like charges, an attraction for unlike ones). Also reached as
 * forceOnCharge(charges, index).
 */
export function coulombForce(charges: readonly PointCharge[], index: number, { constant = 'k' }: { constant?: CoulombConstant } = {}): Vec3 {
  checkCharges(charges);
  const on = charges[index];
  if (!Number.isInteger(index) || !on) throw new RangeError(`there is no charge ${index} (${charges.length} charges)`);
  const kc = coulombConstant(constant);
  let E: Vec3 = [0, 0, 0];
  charges.forEach((c, i) => {
    if (i !== index) E = add(E, coulomb(kc, c.q, c.at, on.at));
  });
  return scale(E, on.q);
}

/**
 * E on the axis of a ring of radius R carrying Q spread evenly, at distance x from its centre.
 *
 * Geometry and signs: the ring lies in the plane x = 0, centred on the origin, so its axis is the x axis, and the
 * point is [x, 0, 0] (x may be negative). For Q > 0 the field points away from the ring: +x for x > 0 and −x for
 * x < 0; it is zero at the centre. The ring is 720 equal point charges.
 */
export function fieldOfRing({ Q, R, x, constant = 'k' }: { Q: number; R: number; x: number; constant?: CoulombConstant }): Vec3 {
  finite('Q', Q);
  positive('R', R);
  finite('x', x);
  const n = 720;
  const kc = coulombConstant(constant);
  let E: Vec3 = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const phi = (2 * Math.PI * (i + 0.5)) / n;
    E = add(E, coulomb(kc, Q / n, [0, R * Math.cos(phi), R * Math.sin(phi)], [x, 0, 0]));
  }
  return E;
}

/**
 * E at perpendicular distance d from a straight line charge λ (C/m). With `length` the line is finite and the
 * point is on its perpendicular bisector; without it the line is infinitely long.
 *
 * Geometry and signs: the line lies along the z axis (from −length/2 to +length/2) and the point is [d, 0, 0]. For
 * λ > 0 the field points away from the line, along +x. The elements are λ dz at Gauss–Legendre nodes in the angle θ
 * each subtends at the point (z = d tan θ), so the infinite line is the finite interval −π/2 < θ < π/2.
 */
export function fieldOfLine({ lambda, d, length, constant = 'eps0' }: { lambda: number; d: number; length?: number; constant?: CoulombConstant }): Vec3 {
  finite('lambda', lambda);
  positive('d', d);
  if (length !== undefined) positive('length', length);
  const kc = coulombConstant(constant);
  const end = length === undefined ? Math.PI / 2 : Math.atan(length / 2 / d);
  let E: Vec3 = [0, 0, 0];
  for (const { s: t, w } of nodes(-end, end, 64)) {
    const dz = (d / Math.cos(t) ** 2) * w;
    E = add(E, coulomb(kc, lambda * dz, [0, 0, d * Math.tan(t)], [d, 0, 0]));
  }
  return E;
}

/**
 * E at distance x from a flat sheet of charge σ (C/m²): a square of the given `side`, with the point on its axis,
 * or an infinite sheet when `side` is left out.
 *
 * Geometry and signs: the sheet lies in the plane x = 0 (a square centred on the origin, edges along y and z) and
 * the point is [x, 0, 0]. For σ > 0 the field points away from the sheet: +x for x > 0 and −x for x < 0. A square
 * is σ dy dz elements at nodes in the angles each coordinate subtends (y = |x| tan α, z = |x| tan β). The infinite
 * sheet is rings about the axis (radius |x| tan ψ, 0 ≤ ψ < π/2), each 96 equal point charges.
 */
export function fieldOfSheet({ sigma, side, x, constant = 'eps0' }: { sigma: number; side?: number; x: number; constant?: CoulombConstant }): Vec3 {
  finite('sigma', sigma);
  finite('x', x);
  if (x === 0) throw new RangeError('the field point is on the sheet');
  if (side !== undefined) positive('side', side);
  const kc = coulombConstant(constant);
  const h = Math.abs(x);
  const P: Vec3 = [x, 0, 0];
  let E: Vec3 = [0, 0, 0];
  if (side !== undefined) {
    const end = Math.atan(side / 2 / h);
    const grid = nodes(-end, end, 48);
    for (const a of grid) {
      const y = h * Math.tan(a.s);
      const dy = (h / Math.cos(a.s) ** 2) * a.w;
      for (const b of grid) {
        const dz = (h / Math.cos(b.s) ** 2) * b.w;
        E = add(E, coulomb(kc, sigma * dy * dz, [0, y, h * Math.tan(b.s)], P));
      }
    }
    return E;
  }
  const around = 96;
  for (const { s: psi, w } of nodes(0, Math.PI / 2, 64)) {
    const rho = h * Math.tan(psi);
    const ring = sigma * 2 * Math.PI * rho * (h / Math.cos(psi) ** 2) * w;
    for (let i = 0; i < around; i++) {
      const phi = (2 * Math.PI * (i + 0.5)) / around;
      E = add(E, coulomb(kc, ring / around, [0, rho * Math.cos(phi), rho * Math.sin(phi)], P));
    }
  }
  return E;
}

/**
 * E at distance r from the centre of a thin spherical shell of radius R carrying Q spread evenly.
 *
 * Geometry and signs: the shell is centred on the origin and the point is [r, 0, 0] (r ≥ 0, r ≠ R). For Q > 0 the
 * field outside points away from the centre (+x). The shell is rings about the x axis, each 64 equal point charges;
 * the rings sit at Gauss–Legendre nodes in the logarithm of their distance from the point, so they crowd in where
 * the shell comes close to it (a point just inside or just outside). A point at the centre uses nodes in cos θ.
 */
export function fieldOfShell({ Q, R, r, constant = 'k' }: { Q: number; R: number; r: number; constant?: CoulombConstant }): Vec3 {
  finite('Q', Q);
  positive('R', R);
  finite('r', r);
  if (r < 0) throw new RangeError(`r is a distance from the centre and cannot be negative (got ${r})`);
  if (r === R) throw new RangeError('the field point is on the shell');
  const kc = coulombConstant(constant);
  const P: Vec3 = [r, 0, 0];
  const around = 64;
  // Each ring: its axial position R·u, its radius R√(1 − u²) and its share of Q (Q/2 per unit of u).
  const rings: { u: number; q: number }[] = [];
  if (r === 0) {
    for (const { s: u, w } of nodes(-1, 1, 32)) rings.push({ u, q: (Q / 2) * w });
  } else {
    // s, the distance from the point to the ring, runs from |R − r| to R + r; u = (r² + R² − s²)/2rR and
    // |du| = s ds/(rR) = s² dw/(rR) with s = e^w.
    for (const { s: w, w: dw } of nodes(Math.log(Math.abs(R - r)), Math.log(R + r), 96)) {
      const s = Math.exp(w);
      rings.push({ u: (r * r + R * R - s * s) / (2 * r * R), q: ((Q / 2) * s * s * dw) / (r * R) });
    }
  }
  let E: Vec3 = [0, 0, 0];
  for (const { u, q } of rings) {
    const radius = R * Math.sqrt(Math.max(0, 1 - u * u));
    for (let i = 0; i < around; i++) {
      const phi = (2 * Math.PI * (i + 0.5)) / around;
      E = add(E, coulomb(kc, q / around, [R * u, radius * Math.cos(phi), radius * Math.sin(phi)], P));
    }
  }
  return E;
}

/** The closed surfaces gaussFlux integrates over, with their sizes; each is centred on `centre` (default the origin). */
export interface GaussSurfaces {
  /** A sphere of the given radius. */
  sphere: { radius: number; centre?: Vec3 };
  /** A cylinder with its axis along z: the curved side and both flat ends. */
  cylinder: { radius: number; length: number; centre?: Vec3 };
  /** A rectangular box with its edges along x, y and z, of lengths size[0], size[1] and size[2]. */
  box: { size: Vec3; centre?: Vec3 };
}

/**
 * The outward flux ∮ E·dA of a field through a closed surface, by composite Gauss–Legendre over each face (`panels`
 * per direction, default 24). By Gauss's theorem it is q_enclosed/ε0 for a field built with constant 'eps0' (and
 * 4πk·q_enclosed with 'k'). The field must be finite on the surface.
 */
export function gaussFlux<S extends keyof GaussSurfaces>(field: (p: Vec3) => Vec3, surface: S, dims: GaussSurfaces[S] & { panels?: number }): number {
  const panels = dims.panels ?? 24;
  if (!Number.isInteger(panels) || panels < 1) throw new RangeError(`panels must be a whole number of at least 1 (got ${panels})`);
  const c = dims.centre ?? [0, 0, 0];
  const at = (x: number, y: number, z: number): Vec3 => [c[0] + x, c[1] + y, c[2] + z];
  let flux = 0;
  if (surface === 'sphere') {
    const { radius: R } = dims as GaussSurfaces['sphere'];
    positive('radius', R);
    // dA = R² du dφ with u = cos θ, normal r̂.
    for (const { s: u, w: wu } of nodes(-1, 1, panels)) {
      const sin = Math.sqrt(1 - u * u);
      for (const { s: phi, w: wp } of nodes(0, 2 * Math.PI, panels)) {
        const n: Vec3 = [sin * Math.cos(phi), sin * Math.sin(phi), u];
        flux += dot(field(at(R * n[0], R * n[1], R * n[2])), n) * R * R * wu * wp;
      }
    }
    return flux;
  }
  if (surface === 'cylinder') {
    const { radius: R, length: L } = dims as GaussSurfaces['cylinder'];
    positive('radius', R);
    positive('length', L);
    for (const { s: phi, w: wp } of nodes(0, 2 * Math.PI, panels)) {
      const [cx, sy] = [Math.cos(phi), Math.sin(phi)];
      // The curved side: dA = R dφ dz, normal radial.
      for (const { s: z, w: wz } of nodes(-L / 2, L / 2, panels)) flux += dot(field(at(R * cx, R * sy, z)), [cx, sy, 0]) * R * wp * wz;
      // The ends: dA = ρ dρ dφ, normals ±z.
      for (const { s: rho, w: wr } of nodes(0, R, panels)) {
        const dA = rho * wr * wp;
        flux += field(at(rho * cx, rho * sy, L / 2))[2] * dA - field(at(rho * cx, rho * sy, -L / 2))[2] * dA;
      }
    }
    return flux;
  }
  if (surface === 'box') {
    const { size } = dims as GaussSurfaces['box'];
    size.forEach((s, i) => positive(`size[${i}]`, s));
    const half = size.map((s) => s / 2) as unknown as Vec3;
    // Each pair of faces normal to axis i, over the other two axes j and l.
    for (let i = 0; i < 3; i++) {
      const [j, l] = [(i + 1) % 3, (i + 2) % 3];
      for (const a of nodes(-half[j]!, half[j]!, panels)) {
        for (const b of nodes(-half[l]!, half[l]!, panels)) {
          for (const side of [1, -1]) {
            const p = [0, 0, 0];
            p[i] = side * half[i]!;
            p[j] = a.s;
            p[l] = b.s;
            flux += side * field(at(p[0]!, p[1]!, p[2]!))[i]! * a.w * b.w;
          }
        }
      }
    }
    return flux;
  }
  throw new RangeError(`unknown surface ${String(surface)}: use sphere, cylinder or box`);
}

/**
 * The flat open surfaces surfaceFlux integrates over. Each lies in the plane through `centre` (default the origin) at
 * right angles to `normal`, the direction counted as positive flux (any non-zero length).
 */
export interface FlatSurfaces {
  /**
   * A rectangle `width` by `height`. The width runs along `along` projected into the plane (default: a direction
   * em-sim picks), the height across it.
   */
  rectangle: { normal: Vec3; width: number; height: number; centre?: Vec3; along?: Vec3 };
  /** A disc of the given radius. */
  disc: { normal: Vec3; radius: number; centre?: Vec3 };
}

/**
 * The flux ∫ E·n̂ dA of a field through a flat open surface (a rectangle or a disc), by composite Gauss–Legendre
 * (`panels` per direction, default 24), n̂ being the unit vector along `normal`. For a uniform field it is EA cos θ,
 * θ the angle between E and n̂; for any other field it is the surface integral itself. The field must be finite on
 * the surface.
 */
export function surfaceFlux<S extends keyof FlatSurfaces>(field: (p: Vec3) => Vec3, surface: S, dims: FlatSurfaces[S] & { panels?: number }): number {
  const panels = dims.panels ?? 24;
  if (!Number.isInteger(panels) || panels < 1) throw new RangeError(`panels must be a whole number of at least 1 (got ${panels})`);
  if (surface !== 'rectangle' && surface !== 'disc') throw new RangeError(`unknown surface ${String(surface)}: use rectangle or disc`);
  dims.normal.forEach((x) => finite('a normal component', x));
  const c = dims.centre ?? [0, 0, 0];
  const basis = planeBasis(dims.normal);
  const n = basis.n;
  let [u, w] = [basis.u, basis.w];
  if (surface === 'rectangle') {
    const { width, height, along } = dims as FlatSurfaces['rectangle'];
    positive('width', width);
    positive('height', height);
    if (along) {
      const inPlane = sub(along, scale(n, dot(along, n)));
      const size = norm(inPlane);
      if (!(size > 1e-12 * norm(along))) throw new RangeError('along must not be parallel to the normal');
      u = scale(inPlane, 1 / size);
      w = cross(n, u);
    }
    let flux = 0;
    for (const a of nodes(-width / 2, width / 2, panels)) {
      for (const b of nodes(-height / 2, height / 2, panels)) {
        flux += dot(field(add(c, add(scale(u, a.s), scale(w, b.s)))), n) * a.w * b.w;
      }
    }
    return flux;
  }
  const { radius: R } = dims as FlatSurfaces['disc'];
  positive('radius', R);
  // dA = ρ dρ dφ.
  let flux = 0;
  for (const { s: rho, w: wr } of nodes(0, R, panels)) {
    for (const { s: phi, w: wp } of nodes(0, 2 * Math.PI, panels)) {
      const p = add(c, add(scale(u, rho * Math.cos(phi)), scale(w, rho * Math.sin(phi))));
      flux += dot(field(p), n) * rho * wr * wp;
    }
  }
  return flux;
}

/**
 * An electric dipole, charges −q and +q a distance d apart, centred on the origin in a uniform field E along +x.
 *
 * Geometry and signs: the dipole axis lies in the xy plane at `angle` (radians) anticlockwise from E (from +x
 * toward +y); +q sits at +d/2 along it and −q at −d/2. Returned:
 * - `p`, the dipole moment q·d, from −q to +q;
 * - `force`, the sum of the forces q_i E on the two charges (zero in a uniform field);
 * - `torque`, Σ r_i × F_i about the centre. It turns p toward E: along −z (into the page) for 0 < angle < π, along
 *   +z for −π < angle < 0, and of size pE sin θ;
 * - `energy`, Σ q_i V(r_i) with V = −E x (zero at the centre): −pE cos θ, least with p along E.
 */
export function dipole({ q, d, E, angle }: { q: number; d: number; E: number; angle: number }): { p: Vec3; force: Vec3; torque: Vec3; energy: number } {
  positive('q', q);
  positive('d', d);
  finite('E', E);
  finite('angle', angle);
  const axis: Vec3 = [Math.cos(angle), Math.sin(angle), 0];
  const charges: PointCharge[] = [
    { q, at: scale(axis, d / 2) },
    { q: -q, at: scale(axis, -d / 2) },
  ];
  const field: Vec3 = [E, 0, 0];
  let p: Vec3 = [0, 0, 0];
  let force: Vec3 = [0, 0, 0];
  let torque: Vec3 = [0, 0, 0];
  let energy = 0;
  for (const c of charges) {
    const F = scale(field, c.q);
    p = add(p, scale(c.at, c.q));
    force = add(force, F);
    torque = add(torque, cross(c.at, F));
    energy += c.q * -dot(field, c.at);
  }
  return { p, force, torque, energy };
}
