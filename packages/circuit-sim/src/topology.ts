// Ported from Circuit_Lab circuit-sim@20199a5 (topology.ts); DC elements only (R, V, I, SW, A).
import { GROUND_ALIASES, type Diagnostic, type Element, type Netlist, type NodeId } from './types';

export function isGround(n: NodeId): boolean {
  return (GROUND_ALIASES as readonly string[]).includes(n);
}

export function canonicalNode(n: NodeId): NodeId {
  return isGround(n) ? '0' : n;
}

/** Terminal list for each element (canonicalised). */
export function terminals(el: Element): NodeId[] {
  switch (el.kind) {
    case 'R':
    case 'SW':
    case 'A':
      return [el.a, el.b].map(canonicalNode);
    case 'V':
      return [el.pos, el.neg].map(canonicalNode);
    case 'I':
      return [el.from, el.to].map(canonicalNode);
  }
}

class UnionFind {
  private parent = new Map<string, string>();
  find(x: string): string {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let p = this.parent.get(x)!;
    if (p !== x) {
      p = this.find(p);
      this.parent.set(x, p);
    }
    return p;
  }
  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

/** Elements that provide a DC conduction path (open switches and current sources do not). */
function conductsDc(el: Element): boolean {
  if (el.kind === 'SW') return el.closed;
  if (el.kind === 'I') return false; // ideal current source has infinite impedance
  return true;
}

/** Zero-impedance elements: ideal voltage sources, ammeters, closed switches. */
function isZeroImpedance(el: Element): boolean {
  return el.kind === 'V' || el.kind === 'A' || (el.kind === 'SW' && el.closed);
}

function valueDiagnostics(el: Element): Diagnostic | null {
  const bad = (what: string): Diagnostic => ({
    severity: 'error',
    code: 'INVALID_VALUE',
    message: `${el.id}: ${what}`,
    elementIds: [el.id],
  });
  switch (el.kind) {
    case 'R':
      if (!(el.ohms > 0) || !Number.isFinite(el.ohms)) return bad('resistance must be a positive number of ohms');
      break;
    case 'V':
      if (!Number.isFinite(el.volts)) return bad('voltage must be a finite number');
      break;
    case 'I':
      if (!Number.isFinite(el.amps)) return bad('current must be a finite number');
      break;
  }
  return null;
}

/**
 * Static checks before solving. Returns diagnostics plus the set of nodes that
 * have no DC path to ground (they would make the matrix singular).
 */
export function analyseTopology(net: Netlist): { diagnostics: Diagnostic[]; floatingNodes: NodeId[] } {
  const diagnostics: Diagnostic[] = [];
  if (net.elements.length === 0) {
    diagnostics.push({ severity: 'error', code: 'NO_ELEMENTS', message: 'The circuit is empty.' });
    return { diagnostics, floatingNodes: [] };
  }

  for (const el of net.elements) {
    const d = valueDiagnostics(el);
    if (d) diagnostics.push(d);
  }

  const allNodes = new Set<NodeId>();
  for (const el of net.elements) for (const t of terminals(el)) allNodes.add(t);

  if (!allNodes.has('0')) {
    diagnostics.push({
      severity: 'error',
      code: 'NO_GROUND',
      message: 'No ground (reference) node.',
      explain:
        'Voltage is always measured between two points. A circuit needs one node chosen as 0 V — usually the negative terminal of the supply — so every other voltage has something to be measured against.',
    });
  }

  // Shorted sources: a voltage source whose terminals are joined by zero-impedance paths only.
  const zeroUf = new UnionFind();
  for (const el of net.elements) {
    if (isZeroImpedance(el) && el.kind !== 'V') {
      const [a, b] = terminals(el);
      zeroUf.union(a!, b!);
    }
  }
  const shorted = new Set<string>();
  for (const el of net.elements) {
    if (el.kind !== 'V') continue;
    const [p, n] = terminals(el);
    if (zeroUf.find(p!) === zeroUf.find(n!)) {
      shorted.add(el.id);
      diagnostics.push({
        severity: 'error',
        code: 'SOURCE_SHORTED',
        message: `Voltage source ${el.id} is short-circuited.`,
        explain:
          'Its + and − terminals are joined by a path with (almost) no resistance. In a real circuit this draws a very large current: wires heat up, batteries get hot, and power supplies shut down or get damaged. Look for a wire, closed switch or ammeter connected straight across the supply.',
        elementIds: [el.id],
      });
    }
  }
  // Loops made only of voltage sources (e.g. two supplies in parallel) have no unique solution.
  for (const el of net.elements) {
    if (el.kind !== 'V' || shorted.has(el.id)) continue;
    const [p, n] = terminals(el);
    if (zeroUf.find(p!) === zeroUf.find(n!)) {
      diagnostics.push({
        severity: 'error',
        code: 'VOLTAGE_SOURCE_LOOP',
        message: `Voltage source ${el.id} is connected directly in parallel with another source.`,
        explain:
          'Two ideal voltage sources wired straight together each try to force their own voltage on the same two points. Real supplies would fight, and a large current would flow from one into the other. Put a resistor between them, or use only one supply.',
        elementIds: [el.id],
      });
    }
    zeroUf.union(p!, n!);
  }

  // Floating nodes: no DC path to ground.
  const dcUf = new UnionFind();
  for (const el of net.elements) {
    const ts = terminals(el);
    for (const t of ts) dcUf.find(t);
    if (!conductsDc(el)) continue;
    for (let i = 1; i < ts.length; i++) dcUf.union(ts[0]!, ts[i]!);
  }
  const floatingNodes: NodeId[] = [];
  if (allNodes.has('0')) {
    const groundRoot = dcUf.find('0');
    for (const n of allNodes) if (dcUf.find(n) !== groundRoot) floatingNodes.push(n);
  }
  if (floatingNodes.length > 0) {
    diagnostics.push({
      severity: 'warning',
      code: 'FLOATING_NODES',
      message: `Some points are not connected back to the circuit: ${floatingNodes.join(', ')}.`,
      explain:
        'A "floating" point has no conducting path to the rest of the circuit, so its voltage is undefined and no current can flow through it. This is exactly what an open circuit looks like: a loose wire, a component in the wrong breadboard row, or a broken lead.',
      nodes: floatingNodes,
    });
  }

  return { diagnostics, floatingNodes };
}
