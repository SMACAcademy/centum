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

  it('throws on an unknown scene', () => {
    expect(() => circuitFigure(fig('ghost', {}))).toThrow(/unknown circuit scene/);
  });
});
