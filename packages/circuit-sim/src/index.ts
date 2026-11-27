/** DC circuit solver: an independent second method for Centum's circuit answers (plan 1C Task 3). */
import type { Element, NodeId } from './types';

export * from './types';
export { dcOperatingPoint } from './mna';
export { analyseTopology, isGround, canonicalNode, terminals } from './topology';
export { solveLinear, SingularMatrixError } from './linalg';

/**
 * A real cell: an ideal source of `emf` from `neg` to `pos` in series with its internal resistance, named
 * `<id>.r`. The internal node is `<id>.int`. With r = 0 the cell is the ideal source alone.
 */
export function cell(id: string, pos: NodeId, neg: NodeId, emf: number, r: number): Element[] {
  if (r === 0) return [{ kind: 'V', id, pos, neg, volts: emf }];
  return [
    { kind: 'V', id, pos: `${id}.int`, neg, volts: emf },
    { kind: 'R', id: `${id}.r`, a: `${id}.int`, b: pos, ohms: r },
  ];
}
