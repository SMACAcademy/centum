import { describe, expect, it } from 'vitest';
import { PREDICTION_TOLERANCE, SPEEDS } from './config';
import type { SimulationModel } from './model';
import { classifyChange, measurePrediction } from './prediction';

/** Centum additions to the Lumen port (plan 1C Task 1, Review Focus 2). */
describe('prediction tolerance', () => {
  const linear: SimulationModel<{ x: number }, { k: number }, { y: number }> = {
    id: 'linear',
    defaultParams: { k: 1 },
    outputs: ['y'],
    stateVariables: ['x'],
    initialize: () => ({ x: 1 }),
    advance: (s) => s,
    step: (s) => s,
    derive: (s, p) => ({ y: 1000 + p.k * s.x }),
    getVariable: (s) => s.x,
    setVariable: (_s, _id, v) => ({ x: v }),
  };

  it('returns "same" when the change is below PREDICTION_TOLERANCE of the value', () => {
    expect(measurePrediction(linear, { k: 1e-12 }, { variable: 'x', from: 1, to: 2, quantity: 'y' }).outcome).toBe('same');
    // 0.4% of 1000 is inside the relative tolerance; 1% is not.
    expect(classifyChange(1000, 1004)).toBe('same');
    expect(classifyChange(1000, 1010)).toBe('increase');
  });

  it('still sees a real change near zero', () => {
    expect(classifyChange(0, 1e-6)).toBe('increase');
    expect(classifyChange(0, 0)).toBe('same');
  });

  it('an explicit tolerance in the setup is absolute', () => {
    expect(classifyChange(1000, 1004, 1)).toBe('increase');
  });

  it('uses the configured tolerance and speeds', () => {
    expect(PREDICTION_TOLERANCE).toBe(0.005);
    expect(SPEEDS).toEqual([0.25, 0.5, 1, 2, 3]);
  });
});
