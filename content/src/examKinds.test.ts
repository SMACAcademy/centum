import type { Question, Response } from '@centum/content-schema';
import { analyseAttempt, chapterTestPattern, finishAttempt, goTo, setResponse, startAttempt, type ExamItem } from '@centum/exam';
import { describe, expect, it } from 'vitest';
import { FIXTURE_CHAPTERS } from './fixtures';

/**
 * The exam engine scores the Phase B question kinds through the real markers (W1 was built before W2 merged, so its
 * own tests use stand-ins). The demo chapter has one question of each kind: hw:phy12-99:06 to :09.
 */
describe('a chapter test with the new question kinds', () => {
  it('scores integer, statements, match and multi answers by the exam scheme', async () => {
    const { pack } = await FIXTURE_CHAPTERS[0]!.load();
    const q = (n: string) => pack.handwritten.find((h) => h.id === `hw:phy12-99:${n}`)! as Question;
    const pattern = chapterTestPattern('phy12-99', 'Demo');
    const items: ExamItem[] = ['06', '07', '08', '09'].map((n) => ({ question: q(n), section: pattern.sections[0]!.label }));
    const answers: Response[] = [
      { kind: 'integer', text: '5' },
      { kind: 'statements', option: 'A' },
      { kind: 'match', option: 'c' },
      { kind: 'multi', options: ['a', 'c'] },
    ];
    let a = startAttempt(pattern, items, 0);
    answers.forEach((r, i) => {
      a = goTo(a, i, i * 1000);
      a = setResponse(a, items[i]!.question.id, r);
    });
    const analysis = analyseAttempt(pattern, finishAttempt(a, 10_000));
    expect(analysis.rows.map((r) => [r.status, r.marks])).toEqual([
      ['correct', 4],
      ['wrong', -1],
      ['correct', 4],
      // Two of the three right options and no wrong one: +1 for each.
      ['wrong', 2],
    ]);
  });

  it('a multi answer with a wrong option ticked costs 2 marks', async () => {
    const { pack } = await FIXTURE_CHAPTERS[0]!.load();
    const multi = pack.handwritten.find((h) => h.id === 'hw:phy12-99:09')! as Question;
    const pattern = chapterTestPattern('phy12-99', 'Demo');
    let a = startAttempt(pattern, [{ question: multi, section: pattern.sections[0]!.label }], 0);
    a = setResponse(a, multi.id, { kind: 'multi', options: ['a', 'b'] });
    const analysis = analyseAttempt(pattern, finishAttempt(a, 1000));
    expect(analysis.rows[0]).toMatchObject({ status: 'wrong', marks: -2 });
  });
});
