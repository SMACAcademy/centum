import { cell, dcOperatingPoint, type Element, type Netlist } from '@centum/circuit-sim';
import { makeRng } from '@centum/generators';
import { describe, expect, it } from 'vitest';
import { DC_GALVANOMETER, DC_RANGES, dcCircuitModel as model, type DcCircuitParams, type DcCircuitState } from './dccircuit';

/**
 * Every current the lab shows must match an independent method (master prompt §6.6 integrity): for 200 seeded
 * random settings per circuit, the model's currents equal the MNA solver's to 1e-9 relative.
 */
const P = model.defaultParams;
const base = model.initialize(P);

function solve(elements: Element[]) {
  const r = dcOperatingPoint({ elements } satisfies Netlist);
  if (!r.ok) throw new Error(r.error.message);
  return r;
}

function randomState(seed: number): DcCircuitState {
  const rng = makeRng(`dccircuit-mna:${seed}`);
  const s = { ...base } as Record<string, number>;
  for (const [key, [lo, hi]] of Object.entries(DC_RANGES)) s[key] = lo + (hi - lo) * rng.next();
  return s as unknown as DcCircuitState;
}

const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(b)));
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

describe('dccircuit agrees with the MNA solver', () => {
  it.each(['one', 'series', 'opposing', 'parallel'] as const)('cells: %s', (cells) => {
    for (const seed of SEEDS) {
      const s = randomState(seed);
      const params: DcCircuitParams = { ...P, cells };
      const d = model.derive(s, params);
      const els: Element[] = [{ kind: 'R', id: 'load', a: 'top', b: '0', ohms: s.load }];
      if (cells === 'one') els.push(...cell('E1', 'top', '0', s.emf, s.intR));
      if (cells === 'series') els.push(...cell('E1', 'top', 'mid', s.emf, s.intR), ...cell('E2', 'mid', '0', s.emf2, s.intR2));
      if (cells === 'opposing') els.push(...cell('E1', 'top', 'mid', s.emf, s.intR), ...cell('E2', '0', 'mid', s.emf2, s.intR2));
      if (cells === 'parallel') els.push(...cell('E1', 'top', '0', s.emf, s.intR), ...cell('E2', 'top', '0', s.emf2, s.intR2));
      const r = solve(els);
      close(d.cellI, r.elements.load!.current);
      close(d.terminal, r.nodeVoltages.top!);
    }
  });

  it.each(['series', 'parallel', 'mixed'] as const)('network: %s', (network) => {
    for (const seed of SEEDS) {
      const s = randomState(seed);
      const d = model.derive(s, { ...P, network });
      const els: Element[] = [{ kind: 'V', id: 'E', pos: 'a', neg: '0', volts: s.emf }];
      if (network === 'series') {
        els.push({ kind: 'R', id: 'R1', a: 'a', b: 'b', ohms: s.r1 }, { kind: 'R', id: 'R2', a: 'b', b: 'c', ohms: s.r2 }, { kind: 'R', id: 'R3', a: 'c', b: '0', ohms: s.r3 });
      }
      if (network === 'parallel') {
        els.push({ kind: 'R', id: 'R1', a: 'a', b: '0', ohms: s.r1 }, { kind: 'R', id: 'R2', a: 'a', b: '0', ohms: s.r2 }, { kind: 'R', id: 'R3', a: 'a', b: '0', ohms: s.r3 });
      }
      if (network === 'mixed') {
        els.push({ kind: 'R', id: 'R1', a: 'a', b: 'b', ohms: s.r1 }, { kind: 'R', id: 'R2', a: 'b', b: '0', ohms: s.r2 }, { kind: 'R', id: 'R3', a: 'b', b: '0', ohms: s.r3 });
      }
      const r = solve(els);
      close(d.netI1, r.elements.R1!.current);
      close(d.netI2, r.elements.R2!.current);
      close(d.netI3, r.elements.R3!.current);
      close(d.netI, -r.elements.E!.current);
    }
  });

  it('kirchhoff: two cells and a shared middle resistor', () => {
    for (const seed of SEEDS) {
      const s = randomState(seed);
      const d = model.derive(s, P);
      // Left branch: E1 then R1 up to the top node; right branch: E2 then R2; R3 from the top node down to ground.
      const r = solve([
        { kind: 'V', id: 'E1', pos: 'l', neg: '0', volts: s.emf },
        { kind: 'R', id: 'R1', a: 'l', b: 'top', ohms: s.r1 },
        { kind: 'V', id: 'E2', pos: 'r', neg: '0', volts: s.emf2 },
        { kind: 'R', id: 'R2', a: 'r', b: 'top', ohms: s.r2 },
        { kind: 'R', id: 'R3', a: 'top', b: '0', ohms: s.r3 },
      ]);
      close(d.kI1, r.elements.R1!.current);
      close(d.kI2, r.elements.R2!.current);
      close(d.kI3, r.elements.R3!.current);
      close(d.kNode, r.nodeVoltages.top!);
    }
  });

  it('wheatstone: galvanometer current B → D in mA', () => {
    for (const seed of SEEDS) {
      const s = randomState(seed);
      const d = model.derive(s, P);
      // P = AB (r1), Q = BC (r2), R = AD (r3), S = DC (box); the cell drives A (+) to C (−, ground).
      const r = solve([
        { kind: 'V', id: 'E', pos: 'A', neg: '0', volts: s.emf },
        { kind: 'R', id: 'P', a: 'A', b: 'B', ohms: s.r1 },
        { kind: 'R', id: 'Q', a: 'B', b: '0', ohms: s.r2 },
        { kind: 'R', id: 'R', a: 'A', b: 'D', ohms: s.r3 },
        { kind: 'R', id: 'S', a: 'D', b: '0', ohms: s.box },
        { kind: 'R', id: 'G', a: 'B', b: 'D', ohms: DC_GALVANOMETER },
      ]);
      // Compared in amperes: the solver's 1 pS leak to ground is ~1e-12 A, well inside the 1e-9 floor.
      close(d.bridgeIg / 1000, r.elements.G!.current);
    }
  });
});

describe('degenerate settings stay finite (plan 1C Review Focus 1)', () => {
  it('a 0 Ω load, 0 Ω internal resistance, equal bridge arms and zero emf are clamped or solved, never NaN', () => {
    const cases: Partial<DcCircuitState>[] = [{ load: 0 }, { intR: 0, intR2: 0 }, { r1: 10, r2: 10, r3: 10, box: 10 }, { emf: 0, emf2: 0 }, { load: 0, intR: 0 }];
    for (const c of cases) {
      let s = base;
      for (const [k, v] of Object.entries(c)) s = model.setVariable(s, k, v as number, P);
      for (const cells of ['one', 'series', 'opposing', 'parallel'] as const) {
        const d = model.derive(s, { ...P, cells });
        for (const [k, v] of Object.entries(d)) expect(Number.isFinite(v), `${k} with ${JSON.stringify(c)}`).toBe(true);
      }
    }
    const equal = model.derive({ ...base, r1: 10, r2: 10, r3: 10, box: 10 }, P);
    expect(equal.bridgeBalanced).toBe(1);
    expect(equal.bridgeIg).toBe(0);
  });

  it('material data comes from @centum/facts', async () => {
    const { MATERIALS } = await import('@centum/facts');
    const d = model.derive({ ...base, temp: 0, length: 1, area: 0.1 }, { ...P, material: 'nichrome' });
    expect(d.rho0).toBe(MATERIALS.nichrome.rho0);
    expect(d.alpha).toBe(MATERIALS.nichrome.alpha);
  });
});
