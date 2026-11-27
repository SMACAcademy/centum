// Ported from Circuit_Lab circuit-sim@20199a5 (types.ts); DC elements only.
/**
 * Netlist and result types for the CircuitForge simulation core.
 *
 * Conventions (documented in docs/SIMULATION.md):
 *  - Node "0" (alias "gnd") is the reference node: 0 V.
 *  - Two-terminal element current is positive when it flows from terminal `a`
 *    to terminal `b` THROUGH the element. For sources: from `pos` to `neg`
 *    through the source (so a source delivering power reports negative power).
 *  - Power is power ABSORBED by the element (W). Negative = delivering.
 *  - SI units everywhere: volts, amps, ohms, farads, seconds.
 */

export type NodeId = string;

export const GROUND_ALIASES = ['0', 'gnd', 'GND'] as const;

export interface ResistorEl {
  kind: 'R';
  id: string;
  a: NodeId;
  b: NodeId;
  ohms: number;
}

export interface VoltageSourceEl {
  kind: 'V';
  id: string;
  pos: NodeId;
  neg: NodeId;
  volts: number;
}

export interface CurrentSourceEl {
  kind: 'I';
  id: string;
  /** Current leaves `from` node, passes through the source, enters `to` node. */
  from: NodeId;
  to: NodeId;
  amps: number;
}

export interface SwitchEl {
  kind: 'SW';
  id: string;
  a: NodeId;
  b: NodeId;
  closed: boolean;
  /** On-resistance when closed (Ω). Default 0.01 Ω. */
  ron?: number;
}

/** Ideal ammeter: a 0 V source. Current positive from a to b through the meter. */
export interface AmmeterEl {
  kind: 'A';
  id: string;
  a: NodeId;
  b: NodeId;
}

export type Element = ResistorEl | VoltageSourceEl | CurrentSourceEl | SwitchEl | AmmeterEl;

export interface Netlist {
  elements: Element[];
}

export type Severity = 'error' | 'warning' | 'info';

export interface Diagnostic {
  severity: Severity;
  code:
    | 'NO_ELEMENTS'
    | 'NO_GROUND'
    | 'FLOATING_NODES'
    | 'SOURCE_SHORTED'
    | 'VOLTAGE_SOURCE_LOOP'
    | 'CURRENT_SOURCE_OPEN'
    | 'SINGULAR'
    | 'NO_CONVERGENCE'
    | 'INVALID_VALUE';
  message: string;
  /** Student-friendly explanation of why this matters and what to check. */
  explain?: string;
  elementIds?: string[];
  nodes?: NodeId[];
}

export interface ElementResult {
  /** Current through the element (A), sign convention above. For BJTs: collector current. */
  current: number;
  /** Voltage across the element (V): V(a)-V(b). For BJTs: Vce. */
  voltage: number;
  /** Power absorbed (W). */
  power: number;
}

export interface DcSuccess {
  ok: true;
  nodeVoltages: Record<NodeId, number>;
  elements: Record<string, ElementResult>;
  floatingNodes: NodeId[];
  warnings: Diagnostic[];
}

export interface DcFailure {
  ok: false;
  error: Diagnostic;
  warnings: Diagnostic[];
}

export type DcResult = DcSuccess | DcFailure;
