import { mark } from '@centum/play';
import { describe, expect, it } from 'vitest';
import { analyseAttempt } from './analyse';
import { examPool } from './assemble';
import { setResponse, startAttempt } from './attempt';
import { forPaper } from './forPaper';
import { JEE_MAIN_PHYSICS } from './patterns';
import { rebuildPaper } from './persist';
import { mcq, numeric, pack } from './test-fixtures';

/** A numeric question that asks for its unit from a list (as 23% of JEE Section B items do). */
const withUnits = numeric({ id: 'hw:phy12-99:02', unitChoices: ['m/s', 'm/s²', 'm'] });
const chapters = [{ pack: pack('phy12-99', [mcq('hw:phy12-99:01'), withUnits]), templates: [] }];

describe('forPaper (exam papers mark numerics on value only)', () => {
  it('drops unitChoices from a numeric question and leaves every other field as it was', () => {
    const q = forPaper(withUnits);
    expect('unitChoices' in q).toBe(false);
    const { unitChoices: _u, ...rest } = withUnits;
    expect(q).toEqual(rest);
  });

  it('returns any other question unchanged', () => {
    const plain = numeric();
    expect(forPaper(plain)).toBe(plain);
    const choice = mcq('hw:phy12-99:01');
    expect(forPaper(choice)).toBe(choice);
  });

  it('examPool and rebuildPaper both give the numeric without its unit list', () => {
    const fromPool = examPool(chapters, 1).find((q) => q.id === withUnits.id)!;
    const rebuilt = rebuildPaper(chapters, [withUnits.id])[0]!;
    expect('unitChoices' in fromPool).toBe(false);
    expect(rebuilt).toEqual(fromPool);
  });

  it('a value typed without a unit scores as a right answer in a paper', () => {
    const q = examPool(chapters, 1).find((x) => x.id === withUnits.id)!;
    expect(mark(q, { kind: 'numeric', text: '10' }).correct).toBe(true);
    let a = startAttempt(JEE_MAIN_PHYSICS, [{ question: q, section: 'Section B' }], 0);
    a = setResponse(a, q.id, { kind: 'numeric', text: '10' });
    const analysis = analyseAttempt(JEE_MAIN_PHYSICS, a);
    expect(analysis.rows[0]).toMatchObject({ status: 'correct', marks: 4 });
  });
});
