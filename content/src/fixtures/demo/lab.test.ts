import { checkLab } from '@centum/lab/spec';
import { dcCircuitModel } from '@centum/physics-models';
import { describe, expect, it } from 'vitest';
import { pack } from './pack';

describe('demo lab (test-only)', () => {
  it('phy12-99.lab.demo passes every lab check against the dccircuit model', () => {
    const lab = pack.labs.find((l) => l.id === 'phy12-99.lab.demo');
    expect(lab).toBeDefined();
    expect(checkLab(lab, dcCircuitModel)).toEqual([]);
  });

  it('the discover level comes first and opens the demo lab, and level ids match their positions', () => {
    expect(pack.ladder[0]).toMatchObject({ id: 'phy12-99.L01', kind: 'discover', labId: 'phy12-99.lab.demo' });
    pack.ladder.forEach((l, i) => expect(l.id).toBe(`phy12-99.L0${i + 1}`));
  });
});
