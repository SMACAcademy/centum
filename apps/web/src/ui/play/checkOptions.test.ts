import { CHAPTERS } from '@centum/content';
import type { McqQuestion } from '@centum/content-schema/lite';
import { mark } from '@centum/play';
import { describe, expect, it } from 'vitest';
import { spreadOptions } from './checkOptions';

/** Every quick check of every live lesson that is a multiple-choice question, by chapter. */
async function checks(): Promise<{ id: string; list: McqQuestion[] }[]> {
  return Promise.all(
    CHAPTERS.map(async (c) => {
      const { pack } = await c.load();
      const list = pack.lessons.flatMap((l) => l.blocks).flatMap((b) => (b.type === 'check' && b.question.kind === 'mcq' ? [b.question] : []));
      return { id: c.id, list };
    }),
  );
}

describe('spreadOptions: where a quick check puts its right answer (23 Dec)', () => {
  it('keeps every option, the right answer and each named mistake with its own text, under the letters a to d in order', async () => {
    for (const { list } of await checks()) {
      for (const q of list) {
        const s = spreadOptions(q);
        const textOf = (from: McqQuestion, id: string) => from.options.find((o) => o.id === id)?.text;
        expect(s.options.map((o) => o.id)).toEqual(q.options.map((o) => o.id));
        expect(s.options.map((o) => o.text).sort()).toEqual(q.options.map((o) => o.text).sort());
        expect(textOf(s, s.answer)).toBe(textOf(q, q.answer));
        expect(s.errors.map((e) => [textOf(s, e.value), e.mistake])).toEqual(q.errors.map((e) => [textOf(q, e.value), e.mistake]));
        expect(mark(s, { kind: 'mcq', option: s.answer }).correct).toBe(true);
      }
    }
  });

  it('gives the same order each time, so a learner who comes back sees the same check', async () => {
    const q = (await checks())[0]!.list[0]!;
    expect(spreadOptions(q)).toEqual(spreadOptions(q));
  });

  it('spreads the right answers over the letters: no letter wins, in any chapter or overall', async () => {
    const all = (await checks()).map((c) => ({ id: c.id, answers: c.list.map((q) => spreadOptions(q).answer) }));
    for (const c of all.filter((x) => x.answers.length >= 4)) expect(new Set(c.answers).size, c.id).toBeGreaterThan(1);
    const flat = all.flatMap((c) => c.answers);
    for (const letter of ['a', 'b', 'c', 'd']) {
      const share = flat.filter((a) => a === letter).length / flat.length;
      expect(share, letter).toBeGreaterThan(0.15);
      expect(share, letter).toBeLessThan(0.35);
    }
  });
});
