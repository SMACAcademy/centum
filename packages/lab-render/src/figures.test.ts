import { CIRCUIT_SCENES, type CircuitFigure } from '@centum/content-schema';
import { describe, expect, it } from 'vitest';
import { circuitFigure, figureTexts } from './figures';

/** Question diagrams print only what the question gives (plan 1C Task 5, Review Focus 3). */
const fig = (scene: string, labels: Record<string, string>, params: Record<string, number> = {}): CircuitFigure => ({ type: 'circuit', scene, params, labels, ariaSummary: 'A circuit.' });

describe('circuitFigure', () => {
  it.each(Object.entries(CIRCUIT_SCENES))('%s prints exactly its labels and node names, nothing else', (scene, ids) => {
    const labels = Object.fromEntries(ids.map((id, i) => [id, `${id} = ${i + 2} Ω`]));
    const drawing = circuitFigure(fig(scene, labels));
    const texts = figureTexts(drawing);
    const nodes = drawing.parts.filter((p) => p.kind === 'node').map((p) => (p as { name: string }).name);
    expect(texts.sort()).toEqual([...Object.values(labels), ...nodes].sort());
    expect(drawing.parts.some((p) => p.kind !== 'node')).toBe(true);
  });

  it('prints nothing for an element without a label', () => {
    const drawing = circuitFigure(fig('wheatstone', { R1: '10 Ω' }));
    expect(figureTexts(drawing).filter((t) => !/^[A-D]$/.test(t))).toEqual(['10 Ω']);
  });

  it('turns the second cell round when the loop cells oppose', () => {
    const aiding = circuitFigure(fig('two-cells-loop', {}, { aiding: 1 })).parts.filter((p) => p.kind === 'cell');
    const opposing = circuitFigure(fig('two-cells-loop', {}, { aiding: 0 })).parts.filter((p) => p.kind === 'cell');
    expect(aiding[1]).not.toEqual(opposing[1]);
  });

  // The AC and meter scenes (plan 2B Task 3): the symbols each one draws, by part kind.
  const SYMBOLS: [string, Record<string, number>][] = [
    ['ac-r', { 'ac-source': 1, resistor: 1, inductor: 0, capacitor: 0 }],
    ['ac-l', { 'ac-source': 1, resistor: 0, inductor: 1, capacitor: 0 }],
    ['ac-c', { 'ac-source': 1, resistor: 0, inductor: 0, capacitor: 1 }],
    ['lcr-series', { 'ac-source': 1, resistor: 1, inductor: 1, capacitor: 1 }],
    ['transformer', { 'ac-source': 1, inductor: 2, core: 1, resistor: 1, capacitor: 0 }],
    ['galvanometer-shunt', { meter: 1, resistor: 1, node: 2, 'ac-source': 0 }],
    ['galvanometer-series', { meter: 1, resistor: 1, node: 2, 'ac-source': 0 }],
  ];

  it.each(SYMBOLS)('%s draws its symbols, and no current arrow or span until one is labelled', (scene, counts) => {
    const parts = circuitFigure(fig(scene, {})).parts;
    for (const [kind, n] of Object.entries(counts)) expect(parts.filter((p) => p.kind === kind), kind).toHaveLength(n);
    expect(parts.filter((p) => p.kind === 'arrow' || p.kind === 'span')).toHaveLength(0);
    expect(figureTexts(circuitFigure(fig(scene, {}))).filter((t) => !/^[AB]$/.test(t))).toEqual([]);
  });

  it('a galvanometer is a meter marked G, and each labelled current or voltage gets its own arrow or span', () => {
    const shunt = circuitFigure(fig('galvanometer-shunt', { I: '2 A', Ig: '5 mA', Is: 'I − Ig' })).parts;
    expect(shunt.find((p) => p.kind === 'meter')).toMatchObject({ symbol: 'G' });
    expect(shunt.filter((p) => p.kind === 'arrow')).toHaveLength(3);
    const series = circuitFigure(fig('galvanometer-series', { V: '10 V' })).parts;
    expect(series.filter((p) => p.kind === 'span')).toHaveLength(1);
    expect(series.filter((p) => p.kind === 'arrow')).toHaveLength(0);
  });

  it('lcr-series puts R, L and C in that order along the top, and prints only the one label it is given', () => {
    const drawing = circuitFigure(fig('lcr-series', { L: '0.5 H' }));
    const x = (kind: string) => drawing.parts.find((p) => p.kind === kind) as { a: readonly [number, number] };
    expect(x('resistor').a[0]).toBeLessThan(x('inductor').a[0]);
    expect(x('inductor').a[0]).toBeLessThan(x('capacitor').a[0]);
    expect(figureTexts(drawing)).toEqual(['0.5 H']);
  });

  it('the transformer draws its two coils alike, facing each other across the core', () => {
    const coils = circuitFigure(fig('transformer', { Np: '100 turns', Ns: '2000 turns' })).parts.filter((p) => p.kind === 'inductor') as { loops: number; side: number }[];
    expect(coils[0]!.loops).toBe(coils[1]!.loops);
    expect(coils[0]!.side).toBe(-coils[1]!.side);
  });

  // The capacitor scenes (plan 2C Task 2): capacitors are two equal plates, the battery a cell.
  const CAPS: [string, Record<string, number>, Record<string, number>][] = [
    ['cap-series', {}, { capacitor: 3, cell: 1, resistor: 0, switch: 0 }],
    ['cap-series', { n: 2 }, { capacitor: 2, cell: 1, resistor: 0 }],
    ['cap-parallel', {}, { capacitor: 3, cell: 1, resistor: 0 }],
    ['cap-parallel', { n: 2 }, { capacitor: 2, cell: 1 }],
    ['cap-mixed', {}, { capacitor: 3, cell: 1, resistor: 0, node: 2 }],
    ['cap-battery', {}, { capacitor: 1, cell: 1, switch: 1, dielectric: 0, resistor: 0 }],
  ];

  it.each(CAPS)('%s %o draws its capacitors and battery, and prints nothing unlabelled', (scene, params, counts) => {
    const drawing = circuitFigure(fig(scene, {}, params));
    for (const [kind, n] of Object.entries(counts)) expect(drawing.parts.filter((p) => p.kind === kind), kind).toHaveLength(n);
    expect(figureTexts(drawing).filter((t) => !/^[PQ]$/.test(t))).toEqual([]);
    expect(drawing.parts.filter((p) => p.kind === 'span')).toHaveLength(0);
  });

  it('cap-battery draws the dielectric only when K is labelled, the span only when V is, and opens the switch with closed: 0', () => {
    const plain = circuitFigure(fig('cap-battery', { C: 'C', E: '100 V' })).parts;
    expect(plain.filter((p) => p.kind === 'dielectric')).toHaveLength(0);
    const slab = circuitFigure(fig('cap-battery', { K: 'K = 4', V: 'V' })).parts;
    expect(slab.filter((p) => p.kind === 'dielectric')).toHaveLength(1);
    expect(slab.filter((p) => p.kind === 'span')).toHaveLength(1);
    const sw = (closed?: number) => circuitFigure(fig('cap-battery', {}, closed === undefined ? {} : { closed })).parts.find((p) => p.kind === 'switch') as { closed: boolean };
    expect(sw().closed).toBe(true);
    expect(sw(0).closed).toBe(false);
  });

  it('cap-battery leaves room between its plates for a slab', () => {
    const parts = circuitFigure(fig('cap-battery', { K: 'K' })).parts;
    const cap = parts.find((p) => p.kind === 'capacitor') as { a: readonly [number, number]; b: readonly [number, number]; gap?: number };
    const slab = parts.find((p) => p.kind === 'dielectric') as { a: readonly [number, number]; b: readonly [number, number] };
    expect(cap.gap).toBeGreaterThan(Math.abs(slab.b[1] - slab.a[1]));
  });

  // The diode scenes (plan 2D Task 2): a diode points from anode to cathode, the way conventional current can pass.
  type DiodePart = { kind: 'diode'; a: readonly [number, number]; b: readonly [number, number] };
  const diodes = (scene: string, params: Record<string, number> = {}, labels: Record<string, string> = {}) =>
    circuitFigure(fig(scene, labels, params)).parts.filter((p) => p.kind === 'diode') as DiodePart[];

  it.each([
    ['diode-forward', {}, { diode: 1, cell: 1, resistor: 1, 'ac-source': 0 }],
    ['diode-reverse', {}, { diode: 1, cell: 1, resistor: 1 }],
    ['half-wave', {}, { diode: 1, resistor: 1, 'ac-source': 1, inductor: 2, core: 1 }],
    ['full-wave', {}, { diode: 2, resistor: 1, 'ac-source': 1, inductor: 3, core: 1 }],
  ] as [string, Record<string, number>, Record<string, number>][])('%s draws its parts, and nothing unlabelled is printed or drawn', (scene, params, counts) => {
    const drawing = circuitFigure(fig(scene, {}, params));
    for (const [kind, n] of Object.entries(counts)) expect(drawing.parts.filter((p) => p.kind === kind), kind).toHaveLength(n);
    expect(figureTexts(drawing)).toEqual([]);
    for (const kind of ['arrow', 'span', 'terminal']) expect(drawing.parts.filter((p) => p.kind === kind), kind).toHaveLength(0);
  });

  it('forward bias points the diode away from the + plate; reverse bias points it toward it', () => {
    // The cell's + plate is at the top-left, so current leaves it along the top wire to the right.
    const [f] = diodes('diode-forward');
    const [r] = diodes('diode-reverse');
    expect(f!.b[0]).toBeGreaterThan(f!.a[0]);
    expect(r!.b[0]).toBeLessThan(r!.a[0]);
  });

  it('half-wave: the diode points toward the output terminal X; reversed turns it, and the current arrow, round', () => {
    const labels = { X: 'X', I: 'I' };
    const parts = circuitFigure(fig('half-wave', labels)).parts;
    const x = (parts.find((p) => p.kind === 'terminal') as { at: readonly [number, number] }).at;
    const [d] = diodes('half-wave');
    expect(Math.hypot(d!.b[0] - x[0], d!.b[1] - x[1])).toBeLessThan(Math.hypot(d!.a[0] - x[0], d!.a[1] - x[1]));
    const [back] = diodes('half-wave', { reversed: 1 });
    expect(back!.a).toEqual(d!.b);
    const arrow = (params: Record<string, number>) => circuitFigure(fig('half-wave', labels, params)).parts.find((p) => p.kind === 'arrow') as unknown as DiodePart;
    expect(arrow({}).b[0]).toBeGreaterThan(arrow({}).a[0]);
    expect(arrow({ reversed: 1 }).b[0]).toBeLessThan(arrow({ reversed: 1 }).a[0]);
  });

  it('full-wave: D1 from A (top) and D2 from B (bottom) both point toward X; three windings, the secondary centre-tapped', () => {
    const parts = circuitFigure(fig('full-wave', { A: 'A', B: 'B', X: 'X', CT: 'CT' })).parts;
    const at = (text: string) => (parts.find((p) => p.kind === 'terminal' && (p as { label: { text: string } }).label.text === text) as { at: readonly [number, number] }).at;
    const [d1, d2] = diodes('full-wave');
    const dist = (p: readonly [number, number], q: readonly [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    expect(dist(d1!.a, at('A'))).toBeLessThan(dist(d1!.b, at('A')));
    expect(dist(d2!.a, at('B'))).toBeLessThan(dist(d2!.b, at('B')));
    expect(at('A')[1]).toBeLessThan(at('CT')[1]);
    expect(at('CT')[1]).toBeLessThan(at('B')[1]);
    const [r1, r2] = diodes('full-wave', { reversed: 1 });
    expect(r1!.a).toEqual(d1!.b);
    expect(r2!.a).toEqual(d2!.b);
  });

  it('throws on an unknown scene', () => {
    expect(() => circuitFigure(fig('ghost', {}))).toThrow(/unknown circuit scene/);
  });
});
