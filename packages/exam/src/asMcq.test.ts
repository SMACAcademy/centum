import { describe, expect, it } from 'vitest';
import { MCQ_SUFFIX, POWER_OF_TEN, baseQuestionId, numericAsMcq } from './asMcq';
import { numeric } from './test-fixtures';

const err = (value: number, misconceptionId: string) => ({ value, mistake: `M ${misconceptionId}`, why: `W ${misconceptionId}`, misconceptionId });

describe('numericAsMcq', () => {
  it('offers the correct text and three wrong ones, each wrong option keeping its mistake', () => {
    const q = numeric();
    const m = numericAsMcq(q)!;
    expect(m).not.toBeNull();
    expect(m.options).toHaveLength(4);
    expect(m.options.map((o) => o.id)).toEqual(['a', 'b', 'c', 'd']);
    const right = m.options.find((o) => o.id === m.answer)!;
    expect(right.text).toBe('10.0 m/s');
    const wrong = m.options.filter((o) => o.id !== m.answer);
    expect(wrong).toHaveLength(3);
    expect(m.errors).toHaveLength(3);
    for (const o of wrong) {
      const e = m.errors.find((x) => x.value === o.id)!;
      const source = q.errors.find((x) => x.misconceptionId === e.misconceptionId)!;
      expect(e).toMatchObject({ mistake: source.mistake, why: source.why, misconceptionId: source.misconceptionId });
      expect(o.text).toBe(`${numericText(source.value)} m/s`);
    }
  });

  it('prefers the key mistakes', () => {
    const m = numericAsMcq(numeric())!;
    expect(m.errors.some((e) => e.misconceptionId === 'inverted')).toBe(true);
    expect(m.errors.find((e) => e.misconceptionId === 'inverted')?.key).toBe(true);
  });

  it('gives the same question for the same id', () => {
    expect(numericAsMcq(numeric())).toEqual(numericAsMcq(numeric()));
    const answers = new Set(Array.from({ length: 12 }, (_, i) => numericAsMcq(numeric({ id: `hw:phy12-99:${10 + i}` }))!.answer));
    expect(answers.size).toBeGreaterThan(1);
  });

  it('drops wrong values that show the same text as the answer or as each other; fewer than two named mistakes left gives null', () => {
    // 10.04 shows as 10.0 (the answer); 20.01 and 20.04 both show as 20.0.
    const q = numeric({ errors: [err(10.04, 'same-as-answer'), err(20.01, 'twenty'), err(20.04, 'twenty-again')] });
    expect(numericAsMcq(q)).toBeNull();
    const four = numeric({ errors: [err(10.04, 'same-as-answer'), err(20.01, 'twenty'), err(20.04, 'twenty-again'), err(5, 'halved'), err(40, 'four-times')] });
    const m = numericAsMcq(four)!;
    const texts = m.options.map((o) => o.text);
    expect(new Set(texts).size).toBe(4);
    expect(texts.filter((t) => t === '20.0 m/s')).toHaveLength(1);
    expect(m.errors.map((e) => e.misconceptionId)).not.toContain('same-as-answer');
    expect(m.errors.map((e) => e.misconceptionId)).not.toContain(POWER_OF_TEN);
  });

  it('drops wrong values within 3% of the answer or of another option (house rules §6)', () => {
    const q = numeric({ errors: [err(10.2, 'close'), err(20, 'doubled'), err(20.3, 'close-to-doubled')] });
    expect(numericAsMcq(q)).toBeNull();
  });

  it('drops values that are not finite numbers', () => {
    expect(numericAsMcq(numeric({ errors: [err(Number.NaN, 'nan'), err(Number.POSITIVE_INFINITY, 'inf'), err(20, 'doubled')] }))).toBeNull();
  });

  it('with exactly two named mistakes, adds one power-of-ten slip (ten times or a tenth of the answer)', () => {
    const m = numericAsMcq(numeric({ errors: [err(20, 'doubled'), err(5, 'halved')] }))!;
    expect(m).not.toBeNull();
    const slip = m.errors.filter((e) => e.misconceptionId === POWER_OF_TEN);
    expect(slip).toHaveLength(1);
    expect(['100 m/s', '1.00 m/s']).toContain(m.options.find((o) => o.id === slip[0]!.value)!.text);
    expect(slip[0]!.mistake).toMatch(/power of ten/i);
    expect(slip[0]!.key).toBeUndefined();
  });

  it('skips a slip that would repeat a named mistake', () => {
    // Ten times the answer is already a named mistake, so the slip is the tenth.
    const m = numericAsMcq(numeric({ errors: [err(100, 'times-ten'), err(5, 'halved')] }))!;
    const texts = m.options.map((o) => o.text).sort();
    expect(texts).toEqual(['1.00 m/s', '10.0 m/s', '100 m/s', '5.00 m/s']);
  });

  it('marks a named mistake as the key one when the question names none, as an MCQ needs', () => {
    const m = numericAsMcq(numeric({ errors: [err(20, 'doubled'), err(5, 'halved'), err(40, 'four-times')] }))!;
    expect(m.errors.filter((e) => e.key === true)).toHaveLength(1);
    const m2 = numericAsMcq(numeric({ errors: [err(20, 'doubled'), err(5, 'halved')] }))!;
    const key = m2.errors.filter((e) => e.key === true);
    expect(key).toHaveLength(1);
    expect(key[0]!.misconceptionId).not.toBe(POWER_OF_TEN);
  });

  it('is an mcq with the id ending ~mcq and the other base fields copied', () => {
    const q = numeric({ templateId: 'phy12-99.speed', difficulty: 'easy', learningStage: 'entrance', exams: ['jee-main'], figure: undefined });
    const m = numericAsMcq(q)!;
    expect(m.id).toBe(`${q.id}~mcq`);
    expect(m.id.endsWith(MCQ_SUFFIX)).toBe(true);
    expect(m.kind).toBe('mcq');
    for (const k of ['templateId', 'chapterId', 'conceptId', 'difficulty', 'learningStage', 'exams', 'marks', 'prompt', 'conventions', 'hints', 'working', 'explanation'] as const) {
      expect(m[k]).toEqual(q[k]);
    }
    for (const k of ['display', 'unit', 'sigFigs', 'tolerance', 'exact', 'unitChoices']) expect(k in m).toBe(false);
  });

  it('writes no unit for a dimensionless answer, as Feedback does', () => {
    const m = numericAsMcq(numeric({ unit: '1' }))!;
    expect(m.options.find((o) => o.id === m.answer)!.text).toBe('10.0');
    expect(m.options.every((o) => !o.text.includes(' 1'))).toBe(true);
  });

  it('uses three significant figures when the question gives none, and powers of ten as the kits write them', () => {
    const m = numericAsMcq(numeric({ sigFigs: undefined, answer: 0.00123, display: '1.23 × 10⁻³', unit: 'C', errors: [err(0.0123, 'ten'), err(0.000123, 'tenth'), err(0.002468, 'double')] }))!;
    expect(m.options.map((o) => o.text).sort()).toEqual(['0.0123', '1.23 × 10⁻³', '1.23 × 10⁻⁴', '2.47 × 10⁻³'].map((t) => `${t} C`).sort());
  });

  it('baseQuestionId strips the suffix', () => {
    expect(baseQuestionId('gen:t:1:5~mcq')).toBe('gen:t:1:5');
    expect(baseQuestionId('hw:phy12-99:04')).toBe('hw:phy12-99:04');
  });

  it('writes negative values with a minus sign, not a hyphen', () => {
    const m = numericAsMcq(numeric({ answer: -10, display: '-10.0', errors: [err(-20, 'a'), err(30, 'b'), err(-40, 'c')] }))!;
    const texts = m.options.map((o) => o.text);
    expect(texts.filter((t) => t.startsWith('−'))).toHaveLength(3);
    expect(texts.some((t) => t.includes('-'))).toBe(false);
  });
});

/** The text the default fixture's wrong values show at 3 significant figures. */
function numericText(v: number): string {
  return { 0.1: '0.100', 1000: '1000', 20: '20.0', 5: '5.00' }[v] ?? String(v);
}
