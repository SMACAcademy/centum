// Ported from Circuit_Lab circuit-sim@20199a5 (mna.ts): the linear DC path only. With no diodes, transistors or
// capacitors the system is linear, so one solve replaces the Newton, gmin and source-stepping loop.
/**
 * Modified Nodal Analysis (MNA) for DC circuits.
 *
 * Unknown vector x = [node voltages (non-ground) ..., branch currents of V sources and ammeters ...]
 */
import { solveLinear, SingularMatrixError } from './linalg';
import { analyseTopology, canonicalNode, terminals } from './topology';
import type { DcResult, Diagnostic, Element, ElementResult, Netlist, NodeId } from './types';

/** Conductance from every node to ground; keeps isolated nodes solvable (1 pS). */
const GNODE = 1e-12;

interface Prepared {
  elements: Element[];
  nodes: NodeId[];
  nodeIndex: Map<NodeId, number>;
  branchIndex: Map<string, number>;
  size: number;
}

function prepare(net: Netlist): Prepared {
  const nodeIndex = new Map<NodeId, number>();
  const nodes: NodeId[] = [];
  for (const el of net.elements) {
    for (const t of terminals(el)) {
      if (t === '0' || nodeIndex.has(t)) continue;
      nodeIndex.set(t, nodes.length);
      nodes.push(t);
    }
  }
  const branchIndex = new Map<string, number>();
  let k = nodes.length;
  for (const el of net.elements) {
    if (el.kind === 'V' || el.kind === 'A') branchIndex.set(el.id, k++);
  }
  return { elements: net.elements, nodes, nodeIndex, branchIndex, size: k };
}

function idx(p: Prepared, n: NodeId): number {
  const c = canonicalNode(n);
  return c === '0' ? -1 : p.nodeIndex.get(c)!;
}

function volt(p: Prepared, x: number[], n: NodeId): number {
  const i = idx(p, n);
  return i < 0 ? 0 : x[i]!;
}

class System {
  A: number[][];
  z: number[];
  constructor(size: number) {
    this.A = Array.from({ length: size }, () => new Array<number>(size).fill(0));
    this.z = new Array<number>(size).fill(0);
  }
  add(r: number, c: number, v: number) {
    if (r >= 0 && c >= 0) this.A[r]![c]! += v;
  }
  rhs(r: number, v: number) {
    if (r >= 0) this.z[r]! += v;
  }
  conductance(a: number, b: number, g: number) {
    this.add(a, a, g);
    this.add(b, b, g);
    this.add(a, b, -g);
    this.add(b, a, -g);
  }
  /** Current source pushing `amps` out of node `from` and into node `to` (through the source). */
  current(from: number, to: number, amps: number) {
    this.rhs(from, -amps);
    this.rhs(to, amps);
  }
}

function assemble(p: Prepared): System {
  const S = new System(p.size);
  for (let i = 0; i < p.nodes.length; i++) S.add(i, i, GNODE);
  for (const el of p.elements) {
    switch (el.kind) {
      case 'R':
        S.conductance(idx(p, el.a), idx(p, el.b), 1 / el.ohms);
        break;
      case 'SW':
        if (el.closed) S.conductance(idx(p, el.a), idx(p, el.b), 1 / (el.ron ?? 0.01));
        break;
      case 'V':
      case 'A': {
        const k = p.branchIndex.get(el.id)!;
        const a = el.kind === 'V' ? idx(p, el.pos) : idx(p, el.a);
        const b = el.kind === 'V' ? idx(p, el.neg) : idx(p, el.b);
        S.add(a, k, 1);
        S.add(b, k, -1);
        S.add(k, a, 1);
        S.add(k, b, -1);
        S.rhs(k, el.kind === 'V' ? el.volts : 0);
        break;
      }
      case 'I':
        S.current(idx(p, el.from), idx(p, el.to), el.amps);
        break;
    }
  }
  return S;
}

function elementResults(p: Prepared, x: number[]): Record<string, ElementResult> {
  const out: Record<string, ElementResult> = {};
  const v = (n: NodeId) => volt(p, x, n);
  for (const el of p.elements) {
    switch (el.kind) {
      case 'R': {
        const vab = v(el.a) - v(el.b);
        const i = vab / el.ohms;
        out[el.id] = { current: i, voltage: vab, power: vab * i };
        break;
      }
      case 'SW': {
        const vab = v(el.a) - v(el.b);
        const i = el.closed ? vab / (el.ron ?? 0.01) : 0;
        out[el.id] = { current: i, voltage: vab, power: vab * i };
        break;
      }
      case 'V': {
        const vab = v(el.pos) - v(el.neg);
        const i = x[p.branchIndex.get(el.id)!]!;
        out[el.id] = { current: i, voltage: vab, power: vab * i };
        break;
      }
      case 'A': {
        const i = x[p.branchIndex.get(el.id)!]!;
        out[el.id] = { current: i, voltage: v(el.a) - v(el.b), power: 0 };
        break;
      }
      case 'I': {
        const vab = v(el.from) - v(el.to);
        out[el.id] = { current: el.amps, voltage: vab, power: vab * el.amps };
        break;
      }
    }
  }
  return out;
}

const SINGULAR: Diagnostic = {
  severity: 'error',
  code: 'SINGULAR',
  message: 'The circuit does not have a single, well-defined answer.',
  explain:
    'This usually means part of the circuit is disconnected from the supply, or two ideal sources are fighting each other. Check that every component is in a complete loop back to the supply.',
};

/** DC operating point analysis. */
export function dcOperatingPoint(net: Netlist): DcResult {
  const topo = analyseTopology(net);
  const errors = topo.diagnostics.filter((d) => d.severity === 'error');
  const warnings = topo.diagnostics.filter((d) => d.severity !== 'error');
  if (errors.length > 0) return { ok: false, error: errors[0]!, warnings: [...errors.slice(1), ...warnings] };

  const p = prepare(net);
  let x: number[];
  try {
    const S = assemble(p);
    x = solveLinear(S.A, S.z);
  } catch (e) {
    if (e instanceof SingularMatrixError) return { ok: false, error: SINGULAR, warnings };
    throw e;
  }
  const nodeVoltages: Record<NodeId, number> = { '0': 0 };
  p.nodes.forEach((n, i) => (nodeVoltages[n] = x[i]!));
  return { ok: true, nodeVoltages, elements: elementResults(p, x), floatingNodes: topo.floatingNodes, warnings };
}
