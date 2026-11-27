import { describe, expect, it } from 'vitest';
import { lineLab, lineModel } from '../testing';
import { checkLab } from './reachable';

const model = lineModel;
const lab = lineLab;

describe('checkLab', () => {
  it('accepts a fake two-variable lab whose challenge is reachable', () => {
    expect(checkLab(lab(), model)).toEqual([]);
  });

  it('flags a challenge no slider setting reaches', () => {
    const l = lab();
    l.activities.challenges[0]!.goal = { type: 'compare', quantity: 'y', op: 'gt', value: 31 };
    expect(checkLab(l, model).join('\n')).toMatch(/challenge hit: no setting/);
  });

  it('flags a predict whose measured outcome is not an option', () => {
    const l = lab();
    l.activities.predict[0]!.options = ['decrease', 'same'];
    expect(checkLab(l, model).join('\n')).toMatch(/predict grow: the model gives "increase"/);
  });

  it('flags {{unknown}} in an Explain card', () => {
    const l = lab();
    l.activities.explain[0]!.body = 'z is {{z}}.';
    expect(checkLab(l, model).join('\n')).toMatch(/unknown quantity "z"/);
  });

  it('flags a Watch step setting an unknown variable', () => {
    const l = lab();
    l.watch[0]!.set = { q: 1 };
    expect(checkLab(l, model).join('\n')).toMatch(/watch\[0\]: unknown variable "q"/);
  });

  it('rejects a badly formed lab id', () => {
    expect(checkLab({ ...lab(), id: 'circuits' }, model).join('\n')).toMatch(/lab ids look like/);
  });
});
