import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  type ColorRepresentation,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  Fog,
  Group,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  LineSegments,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { CAMERA_END_Z, CAMERA_START_Z, lateralScale, WORLD_OBJECTS, ZONE_START, type WorldObject, type WorldObjectKind } from './objects';

/**
 * The landing page's 3D world, drawn with three.js. The landing page loads this module with import(), so three.js
 * never reaches the rest of the app, and the build leaves it out of the offline precache (WORLD_MARKER, below).
 * Everything here is decoration: the page is complete without it. Ported from Lumen's
 * apps/web/components/landing/scene.ts (MIT, SMAC Academy), with Centum's objects and colours.
 */

/**
 * Lets the build find this module's chunks (and three.js, which only this module loads) and keep them out of the
 * precache, held to their own budget instead (scripts/build-sw.mjs, WORLD_MARKER_PREFIX). The scene returns it, so it
 * stays in the bundle.
 */
export const WORLD_MARKER = '__worldModule:landing';

export interface ScenePalette {
  physics: string;
  maths: string;
  chemistry: string;
  biology: string;
  ink: string;
  muted: string;
  bg: string;
}

export interface SceneOptions {
  palette: ScenePalette;
  /** Hold every object still; the camera still goes where it is told. */
  still: boolean;
}

export interface LandingScene {
  readonly marker: string;
  resize(width: number, height: number): void;
  /** Where the camera should be heading; it glides there unless `still`. */
  setCameraZ(z: number): void;
  /** Pointer position, −1..1 on each axis, for a little parallax. */
  setPointer(x: number, y: number): void;
  /** Advance and draw one frame. `time` is in milliseconds. */
  frame(time: number): void;
  /** Place one DOM label per object over its object, fading with distance. */
  placeLabels(labels: readonly (HTMLElement | null)[]): void;
  dispose(): void;
}

interface Built {
  group: Group;
  update?: (t: number) => void;
}

type Palette = Record<keyof ScenePalette, Color>;

const UP = new Vector3(0, 1, 0);

// Element colours follow the usual chemistry-model convention; charges are red (+) and blue (−).
const ELEMENT = { H: '#e2e8f0', C: '#94a3b8', O: '#f87171', Na: '#a78bfa', Cl: '#4ade80' } as const;
const PLUS = '#f87171';
const MINUS = '#60a5fa';

/* ---------- small builders ---------- */

function solid(color: ColorRepresentation, glow = 0.25, opacity = 1): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.35, metalness: 0.1, transparent: opacity < 1, opacity });
}

function lineMaterial(color: ColorRepresentation, opacity = 1): LineBasicMaterial {
  return new LineBasicMaterial({ color, transparent: opacity < 1, opacity });
}

function sphere(radius: number, material: Material, at?: Vector3): Mesh {
  const mesh = new Mesh(new SphereGeometry(radius, 24, 16), material);
  if (at) mesh.position.copy(at);
  return mesh;
}

/** A rod from `a` to `b`: bonds, wires, arrow shafts. */
function rod(a: Vector3, b: Vector3, radius: number, material: Material): Mesh {
  const dir = new Vector3().subVectors(b, a);
  const mesh = new Mesh(new CylinderGeometry(radius, radius, dir.length(), 12), material);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  return mesh;
}

function arrow(from: Vector3, to: Vector3, radius: number, material: Material): Group {
  const group = new Group();
  const dir = new Vector3().subVectors(to, from);
  const head = Math.min(0.3, dir.length() * 0.3);
  const unit = dir.clone().normalize();
  const neck = from.clone().addScaledVector(unit, dir.length() - head);
  group.add(rod(from, neck, radius, material));
  const cone = new Mesh(new ConeGeometry(radius * 2.8, head, 16), material);
  cone.position.copy(neck).addScaledVector(unit, head / 2);
  cone.quaternion.setFromUnitVectors(UP, unit);
  group.add(cone);
  return group;
}

function tube(points: Vector3[], radius: number, material: Material, closed = false): Mesh {
  const curve = new CatmullRomCurve3(points, closed);
  return new Mesh(new TubeGeometry(curve, Math.max(32, points.length * 2), radius, 8, closed), material);
}

function polyline(points: Vector3[], material: LineBasicMaterial): Line {
  return new Line(new BufferGeometry().setFromPoints(points), material);
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** The point a fraction `u` (0..1, wrapping) of the way along a polyline. */
function along(points: readonly Vector3[], u: number, out: Vector3): Vector3 {
  const f = (((u % 1) + 1) % 1) * (points.length - 1);
  const i = Math.floor(f);
  const a = points[i]!;
  const b = points[Math.min(points.length - 1, i + 1)]!;
  return out.copy(a).lerp(b, f - i);
}

/* ---------- physics ---------- */

function fieldlines(p: Palette): Built {
  const group = new Group();
  const d = 0.9;
  group.add(sphere(0.2, solid(PLUS, 0.6), new Vector3(-d, 0, 0)), sphere(0.2, solid(MINUS, 0.6), new Vector3(d, 0, 0)));
  // A dipole's field lines in one plane, traced from the positive charge, then turned about the axis.
  const trace = (angle: number) => {
    const pts: Vector3[] = [];
    let x = -d + Math.cos(angle) * 0.22;
    let y = Math.sin(angle) * 0.22;
    for (let k = 0; k < 260; k++) {
      pts.push(new Vector3(x, y, 0));
      const r1 = Math.hypot(x + d, y) ** 3;
      const r2 = Math.hypot(x - d, y) ** 3;
      const ex = (x + d) / r1 - (x - d) / r2;
      const ey = y / r1 - y / r2;
      const m = Math.hypot(ex, ey) || 1;
      x += (ex / m) * 0.035;
      y += (ey / m) * 0.035;
      if (Math.hypot(x - d, y) < 0.2 || Math.hypot(x, y) > 2.6) break;
    }
    return pts;
  };
  const planar = [0.55, 1.0, 1.5, 2.0].map(trace);
  const mat = lineMaterial(p.physics, 0.6);
  const lines: Vector3[][] = [];
  for (let j = 0; j < 6; j++) {
    const phi = (j / 6) * Math.PI * 2;
    for (const line of planar) {
      const turned = line.map((q) => new Vector3(q.x, q.y * Math.cos(phi), q.y * Math.sin(phi)));
      lines.push(turned);
      group.add(polyline(turned, mat));
    }
  }
  // Test charges drift along a few lines, from + to −.
  const sparks = lines.filter((_, i) => i % 5 === 0).map((line) => ({ line, mesh: sphere(0.045, solid(p.ink, 1)) }));
  sparks.forEach((s) => group.add(s.mesh));
  group.rotation.set(0.3, 0, 0.1);
  return {
    group,
    update: (t) => {
      sparks.forEach((s, i) => along(s.line, t * 0.15 + i * 0.21, s.mesh.position));
      group.rotation.y = Math.sin(t * 0.2) * 0.6;
    },
  };
}

function circuit(p: Palette): Built {
  const group = new Group();
  const w = 1.4;
  const h = 0.85;
  const wire = solid(p.muted, 0.2);
  const c = (x: number, y: number) => new Vector3(x, y, 0);
  // The loop, with gaps for the cell (left side) and the resistor (top side).
  group.add(rod(c(-w, -h), c(w, -h), 0.03, wire), rod(c(w, -h), c(w, h), 0.03, wire));
  group.add(rod(c(w, h), c(0.55, h), 0.03, wire), rod(c(-0.55, h), c(-w, h), 0.03, wire));
  group.add(rod(c(-w, h), c(-w, 0.14), 0.03, wire), rod(c(-w, -0.14), c(-w, -h), 0.03, wire));
  // The cell: a long thin plate (+) and a short thick one (−).
  const plus = new Mesh(new BoxGeometry(0.5, 0.035, 0.3), solid(PLUS, 0.5));
  plus.position.set(-w, 0.14, 0);
  const minus = new Mesh(new BoxGeometry(0.3, 0.08, 0.3), solid(MINUS, 0.5));
  minus.position.set(-w, -0.1, 0);
  group.add(plus, minus);
  // The resistor, a zigzag.
  const zig = range(9).map((i) => c(-0.55 + (1.1 * i) / 8, h + (i === 0 || i === 8 ? 0 : i % 2 ? 0.16 : -0.16)));
  const resistor = solid(p.physics, 0.5);
  for (let i = 0; i < zig.length - 1; i++) group.add(rod(zig[i]!, zig[i + 1]!, 0.035, resistor));
  // Charges going round, clockwise as conventional current leaves the + plate.
  const loop = [c(-w, 0.14), c(-w, h), c(w, h), c(w, -h), c(-w, -h), c(-w, -0.1)];
  const dots = range(10).map(() => sphere(0.05, solid(p.ink, 0.9)));
  dots.forEach((dot) => group.add(dot));
  group.rotation.set(0.25, -0.35, 0);
  return {
    group,
    update: (t) => {
      dots.forEach((dot, i) => along(loop, t * 0.08 + i / dots.length, dot.position));
      group.rotation.y = -0.35 + Math.sin(t * 0.25) * 0.35;
    },
  };
}

function lens(p: Palette): Built {
  const group = new Group();
  const glass = new Mesh(
    new SphereGeometry(1, 40, 24),
    new MeshStandardMaterial({ color: p.ink, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.2, depthWrite: false }),
  );
  glass.scale.set(0.2, 1.05, 1.05);
  group.add(glass);
  group.add(new Mesh(new TorusGeometry(1.05, 0.015, 8, 80), solid(p.ink, 0.5, 0.7)).rotateY(Math.PI / 2));
  // Parallel rays come in, bend at the lens and cross at the focus.
  const f = 1.35;
  const rays = [-0.75, -0.38, 0, 0.38, 0.75].map((y) => {
    const m = solid(p.physics, 0.8, 0.9);
    const end = 2.5;
    group.add(tube([new Vector3(-2.5, y, 0), new Vector3(-0.02, y, 0)], 0.022, m));
    group.add(tube([new Vector3(0.02, y, 0), new Vector3(end, y * (1 - end / f), 0)], 0.022, m));
    return m;
  });
  group.add(sphere(0.07, solid(p.ink, 1), new Vector3(f, 0, 0)));
  return {
    group,
    update: (t) => {
      group.rotation.y = -0.4 + Math.sin(t * 0.25) * 0.4;
      rays.forEach((m, i) => (m.opacity = 0.6 + 0.35 * Math.sin(t * 1.6 + i * 0.7)));
    },
  };
}

function atom(p: Palette): Built {
  const group = new Group();
  const plane = new Group();
  const proton = solid(PLUS, 0.45);
  const neutron = solid(p.muted, 0.2);
  const core: [number, number, number][] = [
    [0, 0, 0],
    [0.13, 0.05, 0],
    [-0.1, 0.08, 0.06],
    [0.02, -0.12, 0.05],
    [-0.05, 0.02, -0.13],
    [0.08, 0.1, -0.09],
    [-0.12, -0.06, -0.04],
  ];
  core.forEach(([x, y, z], i) => plane.add(sphere(0.1, i % 2 ? neutron : proton, new Vector3(x, y, z))));
  // Allowed orbits: r grows as n².
  const radii = [0.4, 1.0, 1.8];
  const electrons = radii.map((r) => {
    const ring = new Mesh(new TorusGeometry(r, 0.012, 6, 96), solid(p.physics, 0.4, 0.55));
    ring.rotation.x = Math.PI / 2;
    plane.add(ring);
    const e = sphere(0.08, solid(p.ink, 0.9));
    plane.add(e);
    return e;
  });
  plane.rotation.x = 0.5;
  group.add(plane);
  return {
    group,
    update: (t) => {
      // Outer electrons are slower, as in Bohr's model (ω ∝ 1/n³), eased so the outer one still moves.
      electrons.forEach((e, i) => {
        const n = i + 1;
        const a = (t * 2.4) / n ** 1.5 + i * 2;
        e.position.set(Math.cos(a) * radii[i]!, 0, Math.sin(a) * radii[i]!);
      });
      group.rotation.y = Math.sin(t * 0.2) * 0.4;
    },
  };
}

function nucleus(p: Palette): Built {
  const group = new Group();
  const core = new Group();
  const proton = solid(PLUS, 0.4);
  const neutron = solid(p.muted, 0.2);
  // Nucleons packed in a ball: a golden-angle spiral, shell by shell.
  const n = 26;
  for (let i = 0; i < n; i++) {
    const shell = i < 6 ? 0.18 : 0.42;
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    core.add(sphere(0.17, i % 2 ? neutron : proton, new Vector3(Math.cos(a) * r * shell, y * shell, Math.sin(a) * r * shell)));
  }
  group.add(core);
  const glowMaterial = new MeshBasicMaterial({ color: p.physics, transparent: true, opacity: 0.08, depthWrite: false });
  const glow = sphere(0.95, glowMaterial);
  group.add(glow);
  return {
    group,
    update: (t) => {
      core.rotation.set(t * 0.25, t * 0.35, 0);
      const pulse = 1 + 0.05 * Math.sin(t * 1.4);
      glow.scale.setScalar(pulse);
      glowMaterial.opacity = 0.06 + 0.05 * (0.5 + 0.5 * Math.sin(t * 1.4));
    },
  };
}

function diode(p: Palette): Built {
  const group = new Group();
  const block = (color: string, x: number) => {
    const mesh = new Mesh(new BoxGeometry(1.1, 0.8, 0.8), solid(color, 0.25, 0.35));
    mesh.position.x = x;
    const edges = new LineSegments(new EdgesGeometry(mesh.geometry), lineMaterial(color, 0.8));
    edges.position.x = x;
    group.add(mesh, edges);
  };
  block(PLUS, -0.57);
  block(MINUS, 0.57);
  // The depletion layer at the junction.
  const layer = new Mesh(new BoxGeometry(0.16, 0.82, 0.82), new MeshBasicMaterial({ color: p.ink, transparent: true, opacity: 0.12, depthWrite: false }));
  group.add(layer);
  // The diode symbol above: an arrow-head triangle and a bar, pointing the way current flows (p to n).
  const symbol = lineMaterial(p.physics, 0.95);
  group.add(polyline([new Vector3(-0.25, 0.85, 0), new Vector3(-0.25, 1.25, 0), new Vector3(0.1, 1.05, 0), new Vector3(-0.25, 0.85, 0)], symbol));
  group.add(polyline([new Vector3(0.1, 0.83, 0), new Vector3(0.1, 1.27, 0)], symbol));
  group.add(polyline([new Vector3(-0.8, 1.05, 0), new Vector3(-0.25, 1.05, 0)], symbol), polyline([new Vector3(0.1, 1.05, 0), new Vector3(0.8, 1.05, 0)], symbol));
  // Under forward bias, holes drift right from p and electrons drift left from n, meeting at the junction.
  const carriers = range(12).map((i) => {
    const hole = i % 2 === 0;
    const mesh = sphere(0.055, hole ? new MeshBasicMaterial({ color: PLUS }) : solid(p.ink, 0.9));
    group.add(mesh);
    return { mesh, hole, lane: ((i * 37) % 11) / 11, depth: ((i * 53) % 7) / 7, phase: i / 12 };
  });
  group.rotation.set(0.35, -0.4, 0);
  return {
    group,
    update: (t) => {
      for (const c of carriers) {
        const u = (t * 0.12 + c.phase) % 1;
        const x = c.hole ? -1.05 + u * 1.05 : 1.05 - u * 1.05;
        c.mesh.position.set(x, -0.3 + c.lane * 0.6, -0.3 + c.depth * 0.6);
        c.mesh.visible = u < 0.95;
      }
      group.rotation.y = -0.4 + Math.sin(t * 0.22) * 0.35;
    },
  };
}

/* ---------- maths ---------- */

function helix(p: Palette): Built {
  const group = new Group();
  const R = 0.85;
  const L = 4.2;
  const at = (u: number) => {
    const a = u * Math.PI * 4;
    return new Vector3((u - 0.5) * L, Math.sin(a) * R, Math.cos(a) * R);
  };
  const points = range(161).map((i) => at(i / 160));
  group.add(tube(points, 0.05, solid(p.maths, 0.45)));
  // The circle it comes from, at the start.
  const ring = new Mesh(new TorusGeometry(R, 0.02, 8, 64), solid(p.ink, 0.2, 0.5));
  ring.rotation.y = Math.PI / 2;
  ring.position.x = -L / 2;
  group.add(ring);
  // Its shadow on a wall behind: the sine wave.
  const wall = -R - 0.35;
  group.add(polyline(points.map((q) => new Vector3(q.x, q.y, wall)), lineMaterial(p.ink, 0.6)));
  const dot = sphere(0.1, solid(p.ink, 0.8));
  const shadow = sphere(0.07, solid(p.maths, 0.8));
  group.add(dot, shadow);
  group.rotation.set(0.15, -0.55, 0);
  return {
    group,
    update: (t) => {
      const q = at((t * 0.08) % 1);
      dot.position.copy(q);
      shadow.position.set(q.x, q.y, wall);
      group.rotation.y = -0.55 + Math.sin(t * 0.25) * 0.25;
    },
  };
}

function conic(p: Palette): Built {
  const group = new Group();
  const H = 2.4;
  const B = 1.1;
  const cone = new Mesh(new ConeGeometry(B, H, 28, 6, true), new MeshBasicMaterial({ color: p.maths, wireframe: true, transparent: true, opacity: 0.3 }));
  group.add(cone);
  // A tilted plane cuts the cone in an ellipse: r = c(h − y₀) / (1 + c·k·cos φ).
  const c = B / H;
  const y0 = -0.15;
  const k = 0.45;
  const ellipse = range(96).map((i) => {
    const phi = (i / 96) * Math.PI * 2;
    const r = (c * (H / 2 - y0)) / (1 + c * k * Math.cos(phi));
    return new Vector3(r * Math.cos(phi), y0 + k * r * Math.cos(phi), r * Math.sin(phi));
  });
  group.add(tube(ellipse, 0.035, solid(p.ink, 0.6), true));
  const plane = new Mesh(new PlaneGeometry(2.8, 2.2), new MeshBasicMaterial({ color: p.maths, transparent: true, opacity: 0.1, side: DoubleSide, depthWrite: false }));
  plane.rotation.set(-Math.PI / 2, 0, Math.atan(k), 'ZXY');
  plane.position.y = y0;
  group.add(plane);
  group.rotation.x = 0.2;
  return { group, update: (t) => (group.rotation.y = t * 0.2) };
}

function vectors(p: Palette): Built {
  const group = new Group();
  const inner = new Group();
  const a = new Vector3(1.5, 0, 0);
  const b = new Vector3(0, 1.2, 0);
  const c = new Vector3(0, 0, 1.1);
  const sum = a.clone().add(b).add(c);
  const o = new Vector3();
  const part = solid(p.maths, 0.4);
  inner.add(arrow(o, a, 0.04, part), arrow(o, b, 0.04, part), arrow(o, c, 0.04, part));
  inner.add(arrow(o, sum, 0.055, solid(p.ink, 0.6)));
  // The box whose diagonal is the resultant.
  const box = new LineSegments(new EdgesGeometry(new BoxGeometry(a.x, b.y, c.z)), lineMaterial(p.muted, 0.5));
  box.position.copy(sum).multiplyScalar(0.5);
  inner.add(box);
  inner.position.copy(sum).multiplyScalar(-0.5);
  group.add(inner);
  return { group, update: (t) => group.rotation.set(0.35 + Math.sin(t * 0.3) * 0.15, t * 0.3, 0) };
}

function riemann(p: Palette): Built {
  const group = new Group();
  const f = (x: number) => 0.7 + 0.45 * Math.sin(1.5 * x) + 0.12 * x;
  const base = -0.8;
  const bars = 10;
  const width = 3.2 / bars;
  const materials: MeshStandardMaterial[] = [];
  for (let i = 0; i < bars; i++) {
    const x = -1.6 + width * (i + 0.5);
    const h = f(x);
    const m = solid(p.maths, 0.3, 0.55);
    materials.push(m);
    const bar = new Mesh(new BoxGeometry(width * 0.92, h, 0.5), m);
    bar.position.set(x, base + h / 2, 0);
    group.add(bar);
  }
  const curve = range(81).map((i) => {
    const x = -1.7 + (3.4 * i) / 80;
    return new Vector3(x, base + f(x), 0.26);
  });
  group.add(tube(curve, 0.035, solid(p.ink, 0.6)));
  group.add(polyline([new Vector3(-1.9, base, 0.26), new Vector3(1.9, base, 0.26)], lineMaterial(p.muted, 0.7)));
  return {
    group,
    update: (t) => {
      group.rotation.y = Math.sin(t * 0.3) * 0.5;
      // A bright sweep runs across the slices, adding them up.
      const lit = ((t * 3) % (bars + 4)) - 2;
      materials.forEach((m, i) => (m.emissiveIntensity = i <= lit ? 0.75 : 0.2));
    },
  };
}

/* ---------- chemistry ---------- */

function water(p: Palette): Built {
  const group = new Group();
  const bond = solid(p.muted, 0.15);
  const half = (104.5 / 2) * (Math.PI / 180);
  const L = 0.9;
  const o = new Vector3(0, 0.25, 0);
  const h1 = new Vector3(Math.sin(half) * L, 0.25 - Math.cos(half) * L, 0);
  const h2 = new Vector3(-Math.sin(half) * L, 0.25 - Math.cos(half) * L, 0);
  group.add(sphere(0.42, solid(ELEMENT.O, 0.25), o), sphere(0.26, solid(ELEMENT.H, 0.2), h1), sphere(0.26, solid(ELEMENT.H, 0.2), h2));
  group.add(rod(o, h1, 0.07, bond), rod(o, h2, 0.07, bond));
  const arc = range(25).map((i) => {
    const a = -half + (2 * half * i) / 24;
    return new Vector3(Math.sin(a) * 0.62, 0.25 - Math.cos(a) * 0.62, 0.05);
  });
  group.add(polyline(arc, lineMaterial(p.chemistry, 0.9)));
  group.add(sphere(1.25, new MeshBasicMaterial({ color: p.chemistry, transparent: true, opacity: 0.06, depthWrite: false })));
  return { group, update: (t) => (group.rotation.y = Math.sin(t * 0.4) * 0.9) };
}

function benzene(p: Palette): Built {
  const group = new Group();
  const ring = new Group();
  const bond = solid(p.muted, 0.15);
  const carbon = solid(ELEMENT.C, 0.2);
  const hydrogen = solid(ELEMENT.H, 0.2);
  const at = (r: number, i: number) => new Vector3(Math.cos((i * Math.PI) / 3) * r, Math.sin((i * Math.PI) / 3) * r, 0);
  for (let i = 0; i < 6; i++) {
    const c = at(0.95, i);
    const h = at(1.6, i);
    ring.add(sphere(0.19, carbon, c), sphere(0.12, hydrogen, h));
    ring.add(rod(c, at(0.95, i + 1), 0.05, bond), rod(c, h, 0.035, bond));
  }
  // The delocalised π ring, the reason benzene is so stable.
  ring.add(new Mesh(new TorusGeometry(0.6, 0.03, 8, 64), solid(p.chemistry, 0.7)));
  ring.rotation.x = -0.9;
  group.add(ring);
  return { group, update: (t) => (ring.rotation.z = t * 0.3) };
}

function lattice(p: Palette): Built {
  const group = new Group();
  const s = 0.6;
  const na = solid(ELEMENT.Na, 0.3);
  const cl = solid(ELEMENT.Cl, 0.3);
  const points: Vector3[] = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const odd = (x + y + z + 3) % 2 === 1;
        group.add(sphere(odd ? 0.15 : 0.23, odd ? na : cl, new Vector3(x * s, y * s, z * s)));
        if (x < 1) points.push(new Vector3(x * s, y * s, z * s), new Vector3((x + 1) * s, y * s, z * s));
        if (y < 1) points.push(new Vector3(x * s, y * s, z * s), new Vector3(x * s, (y + 1) * s, z * s));
        if (z < 1) points.push(new Vector3(x * s, y * s, z * s), new Vector3(x * s, y * s, (z + 1) * s));
      }
  group.add(new LineSegments(new BufferGeometry().setFromPoints(points), lineMaterial(p.chemistry, 0.35)));
  return { group, update: (t) => group.rotation.set(0.5, t * 0.3, 0.2) };
}

function methane(p: Palette): Built {
  const group = new Group();
  const bond = solid(p.muted, 0.15);
  const c = new Vector3();
  const hs = [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ].map(([x, y, z]) => new Vector3(x!, y!, z!).normalize());
  group.add(sphere(0.3, solid(ELEMENT.C, 0.2), c));
  for (const h of hs) group.add(sphere(0.2, solid(ELEMENT.H, 0.2), h), rod(c, h, 0.06, bond));
  // The tetrahedron the four hydrogens mark out.
  const edges: Vector3[] = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) edges.push(hs[i]!, hs[j]!);
  group.add(new LineSegments(new BufferGeometry().setFromPoints(edges), lineMaterial(p.chemistry, 0.6)));
  return { group, update: (t) => group.rotation.set(t * 0.2, t * 0.35, 0) };
}

/* ---------- biology ---------- */

function dna(p: Palette): Built {
  const group = new Group();
  const N = 26;
  const R = 0.62;
  const bases = ['#f472b6', '#fbbf24', '#38bdf8', '#a3e635'] as const;
  const a: Vector3[] = [];
  const b: Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const angle = i * 0.48;
    const y = (i - (N - 1) / 2) * 0.13;
    a.push(new Vector3(Math.cos(angle) * R, y, Math.sin(angle) * R));
    b.push(new Vector3(Math.cos(angle + 2.4) * R, y, Math.sin(angle + 2.4) * R));
  }
  group.add(tube(a, 0.045, solid(p.biology, 0.5)), tube(b, 0.045, solid(p.ink, 0.35)));
  for (let i = 1; i < N - 1; i += 2) {
    const mid = a[i]!.clone().lerp(b[i]!, 0.5);
    const pair = i % 4 === 1 ? [0, 1] : [2, 3];
    group.add(rod(a[i]!, mid, 0.03, solid(bases[pair[0]!]!, 0.4)), rod(mid, b[i]!, 0.03, solid(bases[pair[1]!]!, 0.4)));
  }
  group.rotation.z = 0.35;
  return { group, update: (t) => (group.rotation.y = t * 0.45) };
}

function cell(p: Palette): Built {
  const group = new Group();
  group.add(sphere(1.2, new MeshStandardMaterial({ color: p.biology, emissive: p.biology, emissiveIntensity: 0.2, transparent: true, opacity: 0.16, depthWrite: false })));
  group.add(new Mesh(new TorusGeometry(1.2, 0.015, 8, 96), solid(p.biology, 0.5, 0.7)));
  const core = solid(p.biology, 0.45);
  const nucleusMesh = sphere(0.42, core);
  group.add(nucleusMesh, sphere(0.14, solid(p.ink, 0.5), new Vector3(0.12, 0.1, 0.3)));
  const mito = solid('#fbbf24', 0.35);
  const spots: [number, number, number, number][] = [
    [0.75, 0.3, 0.2, 0.4],
    [-0.6, -0.45, 0.35, 1.2],
    [-0.35, 0.7, -0.3, 2.1],
    [0.4, -0.65, -0.35, 2.8],
  ];
  for (const [x, y, z, turn] of spots) {
    const m = new Mesh(new CapsuleGeometry(0.08, 0.28, 4, 12), mito);
    m.position.set(x, y, z);
    m.rotation.set(turn, turn * 0.7, 0.4);
    group.add(m);
  }
  return {
    group,
    update: (t) => {
      group.rotation.set(0.3 + Math.sin(t * 0.2) * 0.2, t * 0.2, 0);
      core.emissiveIntensity = 0.35 + 0.2 * Math.sin(t * 1.2);
    },
  };
}

function chromosome(p: Palette): Built {
  const group = new Group();
  // Two sister chromatids, bowed apart above and below the centromere: an X.
  const arm = (side: 1 | -1) => [
    new Vector3(side * 0.55, 1.15, 0),
    new Vector3(side * 0.28, 0.55, 0),
    new Vector3(side * 0.09, 0, 0),
    new Vector3(side * 0.28, -0.55, 0),
    new Vector3(side * 0.55, -1.15, 0),
  ];
  group.add(tube(arm(1), 0.17, solid(p.biology, 0.4)), tube(arm(-1), 0.17, solid(p.biology, 0.25)));
  // Bands across the arms.
  const band = solid(p.ink, 0.3, 0.85);
  for (const side of [1, -1] as const) {
    for (const y of [0.75, -0.75, 0.35, -0.35]) {
      const x = side * (0.09 + (0.46 * Math.abs(y)) / 1.15);
      const ring = new Mesh(new TorusGeometry(0.175, 0.025, 6, 24), band);
      ring.position.set(x, y, 0);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
    }
  }
  group.add(sphere(0.16, solid(p.ink, 0.6)));
  return { group, update: (t) => group.rotation.set(Math.sin(t * 0.3) * 0.2, t * 0.35, 0.2) };
}

function neuron(p: Palette): Built {
  const group = new Group();
  const body = solid(p.biology, 0.4);
  const soma = new Vector3(-1.5, 0, 0);
  group.add(sphere(0.32, body, soma));
  // Dendrites branch out of the cell body.
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * 0.55 + (i / 5) * Math.PI * 0.9;
    const tilt = (i % 2 ? 1 : -1) * 0.35;
    const mid = soma.clone().add(new Vector3(Math.cos(a) * 0.65, Math.sin(a) * 0.65, tilt));
    const tip = soma.clone().add(new Vector3(Math.cos(a) * 1.05, Math.sin(a) * 1.05 + 0.15, tilt * 1.6));
    const fork = soma.clone().add(new Vector3(Math.cos(a + 0.4) * 1.0, Math.sin(a + 0.4) * 1.0, tilt));
    group.add(tube([soma, mid, tip], 0.035, body), tube([mid, fork], 0.025, body));
  }
  // The axon, wrapped in myelin with gaps between the sheaths.
  const axon = range(41).map((i) => new Vector3(-1.2 + (3.4 * i) / 40, 0.12 * Math.sin(i * 0.25), 0));
  group.add(tube(axon, 0.04, body));
  const myelin = solid(p.ink, 0.2, 0.75);
  for (let i = 4; i < 38; i += 6) {
    const a = axon[i]!;
    const b = axon[i + 4]!;
    group.add(rod(a, b, 0.1, myelin));
  }
  const end = axon.at(-1)!;
  for (const dy of [-0.3, 0, 0.3]) {
    const tip = end.clone().add(new Vector3(0.35, dy, dy * 0.5));
    group.add(tube([end, tip], 0.025, body), sphere(0.06, body, tip));
  }
  const signal = sphere(0.09, solid('#fbbf24', 1));
  group.add(signal);
  group.rotation.set(0.2, 0.3, 0);
  return {
    group,
    update: (t) => {
      along(axon, (t * 0.35) % 1, signal.position);
      group.rotation.y = 0.3 + Math.sin(t * 0.25) * 0.3;
    },
  };
}

const BUILDERS: Record<WorldObjectKind, (p: Palette) => Built> = {
  fieldlines,
  circuit,
  lens,
  atom,
  nucleus,
  diode,
  helix,
  conic,
  vectors,
  riemann,
  water,
  benzene,
  lattice,
  methane,
  dna,
  cell,
  chromosome,
  neuron,
};

/* ---------- the scene ---------- */

/** Specks of light through the whole flight, tinted by the subject they sit in. */
function dust(p: Palette): Points {
  const count = 1800;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const span = CAMERA_START_Z + 10 - (CAMERA_END_Z - 30);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < count; i++) {
    const z = CAMERA_START_Z + 10 - rand() * span;
    positions.set([(rand() - 0.5) * 50, (rand() - 0.5) * 30, z], i * 3);
    const tint = z > ZONE_START.maths + 6 ? p.physics : z > ZONE_START.chemistry + 6 ? p.maths : z > ZONE_START.biology + 6 ? p.chemistry : p.biology;
    const c = tint.clone().lerp(p.ink, rand() * 0.6);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  return new Points(geometry, new PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false }));
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createLandingScene(canvas: HTMLCanvasElement, { palette, still }: SceneOptions): LandingScene {
  // As LandingWorld's probe: never a software-only (CPU) context.
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const p = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, new Color(v)])) as Palette;
  const scene = new Scene();
  scene.fog = new Fog(p.bg, 12, 38);
  scene.add(new HemisphereLight(0xffffff, p.bg, 1.6));
  const sun = new DirectionalLight(0xffffff, 1.8);
  sun.position.set(5, 8, 10);
  scene.add(sun);
  scene.add(dust(p));

  const camera = new PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 0.3, CAMERA_START_Z);

  const objects = WORLD_OBJECTS.map((o: WorldObject) => {
    const built = BUILDERS[o.kind](p);
    built.group.position.set(...o.position);
    built.group.scale.setScalar(o.scale);
    scene.add(built.group);
    return { spec: o, ...built };
  });
  // Still pictures show each object at a pleasing moment rather than t = 0.
  const STILL_TIME = 2.2;
  objects.forEach((o) => o.update?.(STILL_TIME));

  let targetZ = CAMERA_START_Z;
  let z = CAMERA_START_Z;
  const pointer = new Vector2();
  const eased = new Vector2();
  let last = 0;
  let width = 1;
  let height = 1;
  let lateral = 1;
  const anchor = new Vector3();

  function placeCamera() {
    const sway = Math.sin(z * 0.06) * 0.7 * lateral;
    camera.position.set(sway + eased.x * 0.6 * lateral, 0.3 + eased.y * 0.35, z);
    camera.lookAt(sway * 0.4, 0, z - 10);
  }

  return {
    marker: WORLD_MARKER,
    resize(w, h) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Narrow screens see less sideways, so objects move in and the view widens a little.
      camera.fov = camera.aspect < 0.8 ? 68 : 55;
      camera.updateProjectionMatrix();
      lateral = lateralScale(camera.aspect);
      objects.forEach((o) => (o.group.position.x = o.spec.position[0] * lateral));
    },
    setCameraZ(next) {
      targetZ = next;
      if (still) z = next;
    },
    setPointer(x, y) {
      pointer.set(x, y);
    },
    frame(time) {
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 0;
      last = time;
      if (!still) {
        // Glide towards the target rather than jump: about 0.08 of the way each frame at 60 fps.
        const follow = 1 - Math.exp(-dt * 5);
        z += (targetZ - z) * follow;
        eased.lerp(pointer, 1 - Math.exp(-dt * 3));
        const t = time / 1000;
        for (const o of objects) {
          // Only animate what is near enough to see.
          if (Math.abs(o.group.position.z - z) < 45) o.update?.(t);
        }
      }
      placeCamera();
      renderer.render(scene, camera);
    },
    placeLabels(labels) {
      objects.forEach((o, i) => {
        const el = labels[i];
        if (!el) return;
        const distance = z - o.group.position.z;
        const fade = smoothstep(2.5, 6, distance) * (1 - smoothstep(15, 24, distance));
        anchor.copy(o.group.position);
        anchor.y += 1.75 * o.spec.scale;
        anchor.project(camera);
        if (fade <= 0.01 || anchor.z > 1) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          return;
        }
        const x = ((anchor.x + 1) / 2) * width;
        const y = ((1 - anchor.y) / 2) * height;
        const scale = Math.min(1.05, Math.max(0.75, 9 / distance));
        el.style.visibility = 'visible';
        el.style.opacity = fade.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
      });
    },
    dispose() {
      scene.traverse((node) => {
        const mesh = node as Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as Material | Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
