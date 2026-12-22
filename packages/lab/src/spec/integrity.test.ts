import { describe, expect, it } from 'vitest';
import { lineLab, lineModel } from '../testing';
import { checkLab } from './reachable';

const model = lineModel;
const lab = lineLab;

describe('checkLab', () => {
  it('accepts a fake two-variable lab whose challenge is reachable', () => {
    expect(checkLab(lab(), model)).toEqual([]);
  });

  it('flags a mode that lists a variable the lab does not have', () => {
    const l = lab();
    l.modes[0]!.variables = ['nope'];
    expect(checkLab(l, model).join('\n')).toMatch(/unknown variable "nope"/);
  });

  it('flags a mode that lists a quantity the lab does not have', () => {
    const l = lab();
    l.modes[0]!.quantities = ['nope'];
    expect(checkLab(l, model).join('\n')).toMatch(/unknown quantity "nope"/);
  });

  it('flags an exam form item that names a mode the lab does not have', () => {
    const l = lab();
    l.examForm = [{ title: 'Formula', md: 'x', modes: ['nope'] }];
    expect(checkLab(l, model).join('\n')).toMatch(/unknown mode "nope"/);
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

  // Final review, Important 2 (plan Review Focus 2): a no-change prediction is measured as "same".
  it('accepts a prediction whose quantity does not depend on the variable, measured as "same"', () => {
    const l = lab();
    // x is a state output; changing the parameter k leaves it untouched.
    l.quantities.push({ id: 'xq', symbol: 'x', name: 'x', meaning: 'input', result: 'x', format: { kind: 'number', digits: 2 }, color: 'curve' });
    l.activities.predict.push({ id: 'k-up', question: 'k goes up; x?', variable: 'k', from: 1, to: 3, quantity: 'x', options: ['increase', 'same'], explanation: 'x does not depend on k.' });
    expect(checkLab(l, model)).toEqual([]);
  });

  it('reads float noise as "same", not "increase"', () => {
    const noisy = { ...model, derive: (s: { x: number }, p: { k: number }) => ({ y: 1000 + (p.k - 1) * 1e-10, x: s.x }) } as typeof model;
    const l = lab();
    l.activities.predict.push({ id: 'noise', question: 'k goes up; y?', variable: 'k', from: 1, to: 3, quantity: 'y', options: ['increase', 'same'], explanation: 'Only noise.' });
    l.activities.challenges = [];
    l.activities.observe = [];
    // The noise prediction's only wrong option is "increase": a noise reading of "increase" would be reported.
    l.activities.predict = l.activities.predict.filter((p) => p.id === 'noise').map((p) => ({ ...p, options: ['decrease', 'same'] }));
    expect(checkLab(l, noisy)).toEqual([]);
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
