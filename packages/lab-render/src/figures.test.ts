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

  it('throws on an unknown scene', () => {
    expect(() => circuitFigure(fig('ghost', {}))).toThrow(/unknown circuit scene/);
  });
});
