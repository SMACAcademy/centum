// Ported from Circuit_Lab circuit-sim@20199a5 (linalg.ts), unchanged.
/**
 * Dense linear solver: Gaussian elimination with partial pivoting.
 * Circuits in this application are small (tens of unknowns), so a dense
 * solver is simple, robust and fast enough.
 */

export class SingularMatrixError extends Error {
  constructor(public readonly row: number) {
    super(`Matrix is singular at row ${row}`);
  }
}

/** Solves A x = b. Does not mutate inputs. Throws SingularMatrixError. */
export function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  // Centum: index checks satisfied once here, so the elimination below reads plainly.
  const M: number[][] = A.map((row) => row.slice());
  const x: number[] = b.slice();
  const at = (r: number, c: number): number => M[r]![c]!;

  for (let col = 0; col < n; col++) {
    // Partial pivot: pick the row with the largest magnitude in this column.
    let pivot = col;
    let best = Math.abs(at(col, col));
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(at(r, col));
      if (v > best) {
        best = v;
        pivot = r;
      }
    }
    if (best < 1e-30) throw new SingularMatrixError(col);
    if (pivot !== col) {
      [M[col], M[pivot]] = [M[pivot]!, M[col]!];
      [x[col], x[pivot]] = [x[pivot]!, x[col]!];
    }
    const diag = at(col, col);
    for (let r = col + 1; r < n; r++) {
      const f = at(r, col) / diag;
      if (f === 0) continue;
      const rowR = M[r]!;
      const rowC = M[col]!;
      for (let c = col; c < n; c++) rowR[c] = rowR[c]! - f * rowC[c]!;
      x[r] = x[r]! - f * x[col]!;
    }
  }

  for (let row = n - 1; row >= 0; row--) {
    let sum = x[row]!;
    for (let c = row + 1; c < n; c++) sum -= at(row, c) * x[c]!;
    x[row] = sum / at(row, row);
  }
  return x;
}
