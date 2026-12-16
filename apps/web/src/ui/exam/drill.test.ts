import type { Card } from '@centum/content-schema/lite';
import { describe, expect, it } from 'vitest';
import { DRILL_MS, drillEvent, drillQuestions, formulaCards, spokenText } from './drill';

const card = (n: number, kind: Card['kind'] = 'formula', back = `$f_${n}$`): Card => ({ id: `phy12-99.c${n}`, conceptId: 'speed', kind, front: `Prompt ${n}`, back, example: '', usualMistake: '' });
const five = [1, 2, 3, 4, 5].map((n) => card(n));

describe('the formula drill (Phase B W4 Task 4)', () => {
  it('uses formula cards only, each formula once', () => {
    expect(formulaCards({ cards: [card(1), card(2, 'rule'), card(3), card(4, 'formula', '$f_1$')] }).map((c) => c.id)).toEqual(['phy12-99.c1', 'phy12-99.c3']);
  });

  it('asks every formula once: its back and three other backs from the chapter, the same for the same seed', () => {
    const qs = drillQuestions(five, 7);
    expect(qs.map((q) => q.card.id).sort()).toEqual(five.map((c) => c.id));
    for (const q of qs) {
      expect(q.options.map((o) => o.id)).toEqual(['a', 'b', 'c', 'd']);
      expect(new Set(q.options.map((o) => o.cardId)).size).toBe(4);
      expect(q.options.find((o) => o.id === q.answer)?.cardId).toBe(q.card.id);
      expect(q.options.find((o) => o.id === q.answer)?.text).toBe(q.card.back);
    }
    expect(drillQuestions(five, 7)).toEqual(qs);
    const orders = new Set([1, 2, 3, 4, 5, 6].map((seed) => drillQuestions(five, seed).map((q) => q.card.id).join()));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('reads a formula as words, for an option\'s accessible name', () => {
    expect(spokenText('$v = \\dfrac{d}{t}$')).toBe('v = d over t');
    expect(spokenText('$v_{\\text{average}} = \\dfrac{d_1 + d_2}{t_1 + t_2}$')).toBe('v sub average = d sub 1 + d sub 2 over t sub 1 + t sub 2');
    expect(spokenText('$E = m c^2$, the **energy**')).toBe('E = m c to the power 2, the energy');
    expect(spokenText('$F = \\dfrac{1}{4\\pi\\varepsilon_0}\\,\\dfrac{q_1 q_2}{r^2}$')).toBe('F = 1 over 4 pi varepsilon sub 0 q sub 1 q sub 2 over r to the power 2');
    expect(spokenText('$\\lambda = \\sqrt{\\dfrac{h}{p}}$')).toBe('lambda = square root of h over p');
    expect(spokenText('$P = I^2 R$ or $V \\times I$')).toBe('P = I to the power 2 R or V times I');
  });

  it('asks nothing with fewer than four formulas', () => {
    expect(drillQuestions(five.slice(0, 3), 1)).toEqual([]);
  });

  it('writes one exam_result with patternId drill:<chapterId>: right, wrong and not reached, scored one mark each', () => {
    const qs = drillQuestions(five, 3);
    const wrongPick = qs[1]!.options.find((o) => o.id !== qs[1]!.answer)!;
    const event = drillEvent({ id: 'phy12-99', title: 'Demo' }, qs, [{ cardId: qs[0]!.card.id, chosen: qs[0]!.card.id, timeMs: 4000 }, { cardId: qs[1]!.card.id, chosen: wrongPick.cardId, timeMs: 6000 }], 1000, 31_000);
    expect(event.type).toBe('exam_result');
    expect(event.payload).toMatchObject({ examId: 'exam:drill:phy12-99:1000', patternId: 'drill:phy12-99', title: 'Formula drill: Demo', startedAt: 1000, finishedAt: 31_000, score: 1, maxScore: 5, budgetMs: DRILL_MS / 5 });
    expect(event.payload.rows.map((r) => [r.questionId, r.status, r.marks, r.timeMs])).toEqual([
      [qs[0]!.card.id, 'correct', 1, 4000],
      [qs[1]!.card.id, 'wrong', 0, 6000],
      [qs[2]!.card.id, 'unanswered', 0, 0],
      [qs[3]!.card.id, 'unanswered', 0, 0],
      [qs[4]!.card.id, 'unanswered', 0, 0],
    ]);
    expect(event.payload.rows[1]!.response).toEqual({ kind: 'drill', cardId: wrongPick.cardId });
    expect(event.payload.rows[2]!.response).toBeNull();
    expect(event.payload.rows.every((r) => r.templateId === null && r.chapterId === 'phy12-99' && r.section === 'Formula drill')).toBe(true);
  });
});
