import type { NumericQuestion } from '@centum/content-schema';
import * as emSim from '@centum/em-sim';
import { buildQuestion, type Template } from '@centum/generators';
import { describe, expect, it, vi } from 'vitest';
import { templates } from './templates';

/**
 * Plan 2C follow-ups for XII-1 (docs/plans/rulings-2c-followups.md). em-sim is wrapped so a test can see which of its
 * routes a `verify` goes through; every wrapped call still runs em-sim's own code.
 */
vi.mock('@centum/em-sim', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@centum/em-sim')>();
  return { ...actual, surfaceFlux: vi.fn(actual.surfaceFlux) };
});

const CH = 'phy12-01';
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const byId = (name: string): Template<NumericQuestion> => {
  const t = templates.find((x) => x.id === `${CH}.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t as Template<NumericQuestion>;
};
const build = (name: string, seed: number) => buildQuestion(byId(name), seed).question as NumericQuestion;

describe('plane-flux: verify integrates E·dA through em-sim, not Φ = EA cos θ again (follow-up 1)', () => {
  it('verify calls em-sim surfaceFlux with the field as a vector and the card normal, and accepts every seed', () => {
    const t = byId('plane-flux');
    for (const seed of SEEDS) {
      const q = build('plane-flux', seed);
      vi.mocked(emSim.surfaceFlux).mockClear();
      expect(t.verify!(q), q.prompt).toBe(true);
      expect(vi.mocked(emSim.surfaceFlux), q.prompt).toHaveBeenCalled();
    }
  });

  it('verify rejects a key worked with the angle taken from the wrong reference', () => {
    const t = byId('plane-flux');
    let tried = 0;
    for (const seed of SEEDS) {
      const q = build('plane-flux', seed);
      if (!/makes (60|30)°/.test(q.prompt)) continue;
      // The angle with the normal is 60° here; a key worked with sin 60° in place of cos 60° holds √3 times as much.
      const wrong = q.exact! * Math.sqrt(3);
      expect(t.verify!({ ...q, exact: wrong, answer: Number(wrong.toPrecision(3)) }), q.prompt).toBe(false);
      tried++;
    }
    expect(tried).toBeGreaterThan(5);
  });
});
