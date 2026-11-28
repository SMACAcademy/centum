import { GROUND_ALIASES, SingularMatrixError, solveLinear } from '@centum/circuit-sim';
import { fact } from '@centum/facts';
import { finite, positive } from './vec';

/**
 * Capacitors by numerical routes (plan 2C Task 2): networks by a nodal solve with charge conservation at isolated
 * nodes, charge sharing as a network, and a parallel-plate capacitor from the field E = σ/ε0 in each region of the
 * gap, added up across it to give V and so C = Q/V. No series or parallel formula, no ε0A/(d − t + t/K) and no
 * common-potential formula is used here; the tests compare against them. SI units: farads, coulombs, volts, joules,
 * metres. Constants (ε0) come from @centum/facts.
 */

export interface CapacitorNetworkResult {
  /** The charge on each capacitor's `a` plate, C(V_a − V_b), in the order given (its `b` plate holds the opposite). */
  charges: number[];
  /** The voltage V_a − V_b across each capacitor. */
  voltages: number[];
  /** Each node's potential, relative to the reference of its connected part (see capacitorNetwork). */
  potentials: Record<string, number>;
  /** The charge each source has moved through itself, from its `b` terminal round to its `a` terminal. */
  sourceCharges: number[];
  /** The energy stored, Σ ½CV² over the capacitors. */
  energy: number;
}

/**
 * Charges, potentials and energy of a network of capacitors and ideal sources.
 *
 * - `capacitors`: each joins nodes a and b with capacitance C (> 0).
 * - `sources`: each holds V_a − V_b = V (a battery with its + terminal at a when V > 0).
 * - `charges`: the net charge on the plates joined at a node, from earlier charging (default 0 everywhere). It is
 *   conserved at every node except the reference of a part with a source, and may not be given at a source
 *   terminal.
 *
 * Each connected part (joined by capacitors and sources) has its own reference at 0 V: a node named 0, gnd or GND
 * if it has one, else the `b` terminal of its first source, else its first listed node. Only potential
 * differences mean anything between parts. A part with a source is treated as earthed at its reference, which may
 * take any charge. A part with no source must have no net charge, since nothing here models a capacitance to
 * earth. The unknowns are the node potentials and the charge through each source; each node's equation says the
 * charge on its plates, Σ C(V_n − V_m), is its given charge plus what the sources have brought in.
 */
export function capacitorNetwork({
  nodes,
  capacitors,
  sources,
  charges = {},
}: {
  nodes: readonly string[];
  capacitors: readonly { a: string; b: string; C: number }[];
  sources: readonly { a: string; b: string; V: number }[];
  charges?: Readonly<Record<string, number>>;
}): CapacitorNetworkResult {
  const index = new Map<string, number>();
  nodes.forEach((n, i) => {
    if (index.has(n)) throw new RangeError(`node ${n} is listed twice`);
    index.set(n, i);
  });
  const at = (n: string, what: string) => {
    const i = index.get(n);
    if (i === undefined) throw new RangeError(`${what} names node ${n}, which is not in the list`);
    return i;
  };
  capacitors.forEach((c, i) => positive(`capacitor ${i} C`, c.C));
  sources.forEach((s, i) => finite(`source ${i} V`, s.V));
  const caps = capacitors.map((c, i) => ({ a: at(c.a, `capacitor ${i}`), b: at(c.b, `capacitor ${i}`), C: c.C }));
  const srcs = sources.map((s, i) => ({ a: at(s.a, `source ${i}`), b: at(s.b, `source ${i}`), V: s.V }));
  const terminals = new Set(srcs.flatMap((s) => [s.a, s.b]));
  const held = new Array<number>(nodes.length).fill(0);
  for (const [n, q] of Object.entries(charges)) {
    finite(`the charge on node ${n}`, q);
    const i = at(n, 'charges');
    if (terminals.has(i)) throw new RangeError(`node ${n} is a source terminal; its charge is set by the source`);
    held[i] = q;
  }

  // The connected parts, by union–find over capacitors and sources.
  const parent = nodes.map((_, i) => i);
  const root = (i: number): number => (parent[i] === i ? i : (parent[i] = root(parent[i]!)));
  for (const e of [...caps, ...srcs]) parent[root(e.a)] = root(e.b);
  const parts = new Map<number, number[]>();
  nodes.forEach((_, i) => parts.set(root(i), [...(parts.get(root(i)) ?? []), i]));
  const reference = new Set<number>();
  for (const members of parts.values()) {
    const ground = members.find((i) => (GROUND_ALIASES as readonly string[]).includes(nodes[i]!));
    const source = srcs.find((s) => members.includes(s.a));
    reference.add(ground ?? source?.b ?? members[0]!);
    if (!source) {
      const net = members.reduce((sum, i) => sum + held[i]!, 0);
      const scale = Math.max(...members.map((i) => Math.abs(held[i]!)), 0);
      if (Math.abs(net) > 1e-12 * scale) throw new RangeError(`the part with node ${nodes[members[0]!]} has a net charge ${net} C and no source; nothing here models its capacitance to earth`);
    }
  }

  // Solve in units of the largest capacitance, so the matrix entries are of order 1.
  const unit = Math.max(...caps.map((c) => c.C), Number.MIN_VALUE);
  const n = nodes.length;
  const size = n + srcs.length;
  const M = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const rhs = new Array<number>(size).fill(0);
  for (let i = 0; i < n; i++) {
    if (reference.has(i)) {
      M[i]![i] = 1;
      continue;
    }
    rhs[i] = held[i]! / unit;
    for (const c of caps) {
      const g = c.C / unit;
      if (c.a === i) {
        M[i]![i]! += g;
        M[i]![c.b]! -= g;
      }
      if (c.b === i) {
        M[i]![i]! += g;
        M[i]![c.a]! -= g;
      }
    }
    srcs.forEach((s, j) => {
      if (s.a === i) M[i]![n + j]! -= 1;
      if (s.b === i) M[i]![n + j]! += 1;
    });
  }
  srcs.forEach((s, j) => {
    M[n + j]![s.a]! += 1;
    M[n + j]![s.b]! -= 1;
    rhs[n + j] = s.V;
  });
  let x: number[];
  try {
    x = solveLinear(M, rhs);
  } catch (error) {
    if (error instanceof SingularMatrixError) throw new RangeError('the network has no single solution: a node with no capacitor, or sources in a loop');
    throw error;
  }
  const V = (i: number) => x[i]!;
  const voltages = caps.map((c) => V(c.a) - V(c.b));
  return {
    charges: caps.map((c, i) => c.C * voltages[i]!),
    voltages,
    potentials: Object.fromEntries(nodes.map((name, i) => [name, V(i) + 0])),
    sourceCharges: srcs.map((_, j) => x[n + j]! * unit),
    energy: caps.reduce((sum, c, i) => sum + 0.5 * c.C * voltages[i]! ** 2, 0),
  };
}

/**
 * Two capacitors, C1 charged to V1 and C2 to V2 (each by its own battery, then removed), joined plate to plate:
 * like plates together, or with `opposite` the positive plate of each on the negative plate of the other. Both
 * steps are capacitorNetwork solves. V is the common voltage, the top wire (C1's positive plate) minus the bottom;
 * Q1 and Q2 are the final charges on the plates that were positive. The energy lost goes as heat and radiation
 * in the joining wires.
 */
export function chargeSharing({ C1, V1, C2, V2, opposite = false }: { C1: number; V1: number; C2: number; V2: number; opposite?: boolean }): {
  V: number;
  Q1: number;
  Q2: number;
  energyBefore: number;
  energyAfter: number;
  energyLost: number;
} {
  const charge = (C: number, V: number) => capacitorNetwork({ nodes: ['+', '-'], capacitors: [{ a: '+', b: '-', C }], sources: [{ a: '+', b: '-', V }] });
  const [one, two] = [charge(C1, V1), charge(C2, V2)];
  const q1 = one.charges[0]!;
  const q2 = two.charges[0]!;
  const top = q1 + (opposite ? -q2 : q2);
  const joined = capacitorNetwork({
    nodes: ['top', 'bottom'],
    capacitors: [
      { a: 'top', b: 'bottom', C: C1 },
      opposite ? { a: 'bottom', b: 'top', C: C2 } : { a: 'top', b: 'bottom', C: C2 },
    ],
    sources: [],
    charges: { top, bottom: -top },
  });
  const energyBefore = one.energy + two.energy;
  return {
    V: joined.potentials.top! - joined.potentials.bottom!,
    Q1: joined.charges[0]!,
    Q2: joined.charges[1]!,
    energyBefore,
    energyAfter: joined.energy,
    energyLost: energyBefore - joined.energy,
  };
}

export interface ParallelPlate {
  /** The capacitance. */
  C: number;
  /** The field in the gap outside the slab (in the filling medium K) when the plates hold ±Q. */
  fieldGap(Q: number): number;
  /** The field inside the slab when the plates hold ±Q (0 for a metal slab, K = Infinity). */
  fieldSlab(Q: number): number;
}

/**
 * A parallel-plate capacitor of plate area A and gap d (edge effects ignored), filled with a medium of dielectric
 * constant K (default 1, air), with an optional slab of thickness t ≤ d and dielectric constant K (Infinity for a
 * metal slab, which must leave a gap). For a trial charge Q on the plates, σ = Q/A, and the field in each region is
 * σ/ε0 reduced by that region's K (zero in metal); V is the sum of field × width over the regions, and C = Q/V.
 */
export function parallelPlate({ A, d, slab, K = 1 }: { A: number; d: number; slab?: { t: number; K: number }; K?: number }): ParallelPlate {
  positive('A', A);
  positive('d', d);
  const dielectric = (name: string, k: number, metal: boolean) => {
    if (Number.isNaN(k) || k < 1 || (!metal && !Number.isFinite(k))) throw new RangeError(`${name} must be at least 1${metal ? ' (Infinity for metal)' : ''} (got ${k})`);
  };
  dielectric('K', K, false);
  if (slab) {
    positive('slab t', slab.t);
    dielectric('slab K', slab.K, true);
    if (slab.t > d) throw new RangeError(`the slab (${slab.t} m) is thicker than the gap (${d} m)`);
    if (slab.t === d && !Number.isFinite(slab.K)) throw new RangeError('a metal slab filling the gap joins the plates');
  }
  const eps0 = fact('eps0').value;
  const field = (Q: number, k: number) => (Number.isFinite(k) ? Q / A / (k * eps0) : 0);
  const regions = [
    { width: d - (slab?.t ?? 0), K },
    { width: slab?.t ?? 0, K: slab?.K ?? K },
  ];
  const trial = 1e-6;
  const V = regions.reduce((sum, r) => sum + field(trial, r.K) * r.width, 0);
  return { C: trial / V, fieldGap: (Q) => field(Q, K), fieldSlab: (Q) => field(Q, slab?.K ?? K) };
}

/** The state of a capacitor: capacitance, charge, voltage and stored energy. */
export interface CapacitorState {
  C: number;
  Q: number;
  V: number;
  U: number;
}

/**
 * An air-filled parallel-plate capacitor charged to V by a battery, before and after a dielectric is put in (K
 * filling the gap, or a slab), with the battery kept `connected` (V stays) or `disconnected` first (Q stays). Each
 * state is a capacitorNetwork solve of the parallelPlate capacitance: with the battery as a source, or with the
 * plates' charge held.
 */
export function insertDielectric({
  A,
  d,
  V,
  slab,
  K,
  battery,
}: {
  A: number;
  d: number;
  V: number;
  slab?: { t: number; K: number };
  K?: number;
  battery: 'connected' | 'disconnected';
}): { before: CapacitorState; after: CapacitorState } {
  finite('V', V);
  if (!slab && K === undefined) throw new RangeError('give the dielectric: K for the whole gap, or a slab');
  const state = (C: number, held?: number): CapacitorState => {
    const out = capacitorNetwork({
      nodes: ['+', '-'],
      capacitors: [{ a: '+', b: '-', C }],
      sources: held === undefined ? [{ a: '+', b: '-', V }] : [],
      charges: held === undefined ? {} : { '+': held, '-': -held },
    });
    return { C, Q: out.charges[0]!, V: out.voltages[0]!, U: out.energy };
  };
  const before = state(parallelPlate({ A, d }).C);
  const C = parallelPlate({ A, d, slab, K }).C;
  return { before, after: battery === 'connected' ? state(C) : state(C, before.Q) };
}
