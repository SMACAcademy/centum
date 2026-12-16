import type { RangeControl, Variable } from '@centum/lab';
import { describe, expect, it } from 'vitest';
import { formatControlValue, formatVariable } from './format';

/** Phase A W1 Task 1: an angle control shows the value it stores, in whatever unit it stores it. */
const degControl = { type: 'range', unit: 'deg', min: 0, max: 180, step: 5 } as RangeControl;
const radControl = { type: 'range', unit: 'rad', min: 0, max: Math.PI, step: Math.PI / 36 } as RangeControl;
const variable = (control: RangeControl): Variable =>
  ({ id: 'theta', symbol: 'θ', name: 'Angle', meaning: 'm', binding: { kind: 'state', key: 'theta' }, control, group: 'primary' }) as Variable;

describe('formatControlValue for an angle', () => {
  it('a deg control at 60 shows 60°, and at 180 shows 180°', () => {
    expect(formatControlValue(60, degControl, 'deg')).toBe('60°');
    expect(formatControlValue(180, degControl, 'deg')).toBe('180°');
    expect(formatControlValue(0, degControl, 'deg')).toBe('0°');
  });

  it('a deg control at 180 shows π rad in radian mode', () => {
    expect(formatControlValue(180, degControl, 'rad')).toBe('π rad');
  });

  it('a rad control at π/3 still shows 60° in degree mode', () => {
    expect(formatControlValue(Math.PI / 3, radControl, 'deg')).toBe('60°');
  });
});

describe('formatVariable for an angle', () => {
  it('gives the same text as formatControlValue', () => {
    expect(formatVariable(variable(degControl), 60, 'deg')).toBe('60°');
    expect(formatVariable(variable(radControl), Math.PI / 3, 'deg')).toBe('60°');
  });
});
