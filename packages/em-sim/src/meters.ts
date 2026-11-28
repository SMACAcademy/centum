import { dcOperatingPoint, type Element } from '@centum/circuit-sim';
import { positive } from './vec';

/**
 * Converting a galvanometer into an ammeter or a voltmeter (plan 2B Task 3), solved as circuits with
 * @centum/circuit-sim: the shunt or series resistance is searched for (bisection on its logarithm) until a DC solve
 * of the meter at full scale puts exactly Ig through the coil. Neither S = IgG/(I − Ig) nor R = V/Ig − G is used.
 * SI units: ohms, amperes, volts.
 */

/** The current through the coil (element `G`) in a DC solve of the netlist. */
function coilCurrent(elements: Element[]): number {
  const r = dcOperatingPoint({ elements });
  if (!r.ok) throw new Error(`the meter circuit did not solve: ${r.error.message}`);
  return r.elements.G!.current;
}

/** The x in [lo, hi] (both positive) where the monotonic f crosses `target`, by bisection on ln x. */
function solveLog(f: (x: number) => number, target: number, lo: number, hi: number): number {
  const rising = f(hi) > f(lo);
  for (let k = 0; k < 200 && hi / lo - 1 > 1e-15; k++) {
    const mid = Math.sqrt(lo * hi);
    if (f(mid) < target === rising) lo = mid;
    else hi = mid;
  }
  return Math.sqrt(lo * hi);
}

export interface Galvanometer {
  /**
   * The shunt S, in parallel with the coil, that makes a full-scale ammeter of range I (I > Ig): at I, Ig flows
   * through the coil and I − Ig through S. `resistance` is the ammeter's resistance, measured as V/I across it.
   */
  toAmmeter(I: number): { shunt: number; resistance: number };
  /**
   * The resistance R, in series with the coil, that makes a full-scale voltmeter of range V (V > Ig·G): at V, Ig
   * flows. `resistance` is the voltmeter's resistance, measured as V/Ig.
   */
  toVoltmeter(V: number): { series: number; resistance: number };
}

/** A galvanometer with coil resistance G that reads full scale at a current Ig. */
export function galvanometer({ G, Ig }: { G: number; Ig: number }): Galvanometer {
  positive('G', G);
  positive('Ig', Ig);
  // The search range for a resistance: far wider than any meter (from 10⁻¹² to 10¹² times the coil's).
  const [lo, hi] = [G * 1e-12, G * 1e12];
  return {
    toAmmeter(I) {
      positive('I', I);
      if (I <= Ig) throw new RangeError(`an ammeter of range ${I} A needs I > Ig = ${Ig} A; the coil alone reads that`);
      const meter = (S: number): Element[] => [
        { kind: 'I', id: 'src', from: '0', to: 'a', amps: I },
        { kind: 'R', id: 'G', a: 'a', b: '0', ohms: G },
        { kind: 'R', id: 'S', a: 'a', b: '0', ohms: S },
      ];
      const shunt = solveLog((S) => coilCurrent(meter(S)), Ig, lo, hi);
      const r = dcOperatingPoint({ elements: meter(shunt) });
      if (!r.ok) throw new Error(r.error.message);
      return { shunt, resistance: r.nodeVoltages.a! / I };
    },
    toVoltmeter(V) {
      positive('V', V);
      // The coil is grounded: circuit-sim ties every node to ground through 1 pS, and with the coil between
      // ground and node a that leak parallels the small G, not the large R (there it would shift the current
      // by about 10⁻¹² × R relative: 10⁻⁶ for a megohm, too much for a 10⁻⁸ check).
      const meter = (R: number): Element[] => [
        { kind: 'V', id: 'src', pos: 'b', neg: '0', volts: V },
        { kind: 'R', id: 'Rs', a: 'b', b: 'a', ohms: R },
        { kind: 'R', id: 'G', a: 'a', b: '0', ohms: G },
      ];
      // With (almost) no series resistance the coil must carry more than Ig, or V is within the coil's own range.
      if (coilCurrent(meter(lo)) <= Ig) throw new RangeError(`a voltmeter of range ${V} V needs V > Ig·G; the coil alone reads that`);
      const series = solveLog((R) => coilCurrent(meter(R)), Ig, lo, hi);
      return { series, resistance: V / coilCurrent(meter(series)) };
    },
  };
}
