import type { NumericQuestion } from '@centum/content-schema';
import { JEE_MAIN_PHYSICS, NEET_PHYSICS, assemblePaper, baseQuestionId, chapterTestPattern, examPool, numericAsMcq } from '@centum/exam';
import { SeedRejectedError, buildQuestion, checkQuestion } from '@centum/generators';
import { numberText } from '@centum/play';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from './registry';

/**
 * Numeric templates shown as MCQs in exam papers (Phase B, W1 Task 1). Every chapter's numeric templates are built at
 * seeds 1–20; at least 70% must convert, and every twin must pass the harness’s question rules. The real chapters
 * must also fill each exam paper without repeats.
 */

const SEEDS = 20;

async function numerics(): Promise<NumericQuestion[]> {
  const out: NumericQuestion[] = [];
  for (const chapter of CHAPTERS) {
    const { templates } = await chapter.load();
    for (const t of templates.filter((x) => x.kind === 'numeric')) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        try {
          out.push(buildQuestion(t, seed).question as NumericQuestion);
        } catch (error) {
          if (!(error instanceof SeedRejectedError)) throw error;
        }
      }
    }
  }
  return out;
}

describe('numeric templates as MCQs', () => {
  it('at least 70% of numeric builds at seeds 1–20 convert, and every twin passes the question rules', async () => {
    const built = await numerics();
    expect(built.length).toBeGreaterThan(0);
    const twins = built.map((q) => numericAsMcq(q));
    const converted = twins.filter((m) => m !== null);
    const share = converted.length / built.length;
    console.info(`numeric-as-MCQ: ${converted.length} of ${built.length} numeric builds convert (${(share * 100).toFixed(1)}%)`);
    expect(share).toBeGreaterThanOrEqual(0.7);

    const issues = converted.flatMap((m) => checkQuestion(m).map((i) => `${m.id} ${i.rule}: ${i.detail}`));
    expect(issues).toEqual([]);
  });

  it('the real chapters fill both sectionals and every chapter test, with no question, twin or template twice', async () => {
    const loaded = await Promise.all(CHAPTERS.map((c) => c.load()));
    const papers = [JEE_MAIN_PHYSICS, NEET_PHYSICS].map((p) => assemblePaper(p, examPool(loaded, 1), 1));
    papers.push(...CHAPTERS.map((c, i) => assemblePaper(chapterTestPattern(c.id, c.title), examPool([loaded[i]!], 1), 1)));
    for (const { items, short } of papers) {
      expect(short).toBe(0);
      const ids = items.map((i) => baseQuestionId(i.question.id));
      expect(new Set(ids).size).toBe(ids.length);
      const templates = items.map((i) => i.question.templateId).filter((t) => t !== null);
      expect(new Set(templates).size).toBe(templates.length);
    }
  });

  it('the shared number text writes each answer exactly as the chapter kits did', async () => {
    const differ = (await numerics())
      .filter((q) => q.sigFigs !== undefined && numberText(q.answer, q.sigFigs).display !== q.display)
      .map((q) => `${q.id}: ${q.display} vs ${numberText(q.answer, q.sigFigs!).display}`);
    expect(differ).toEqual([]);
  });
});
