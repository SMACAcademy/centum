import { describe, expect, it } from 'vitest';
import { CHAPTERS } from './registry';
import { STAGED } from './staged';

const REAL = [...CHAPTERS, ...STAGED.filter((s) => !CHAPTERS.some((c) => c.id === s.id))];

/**
 * A level takes its hand-written questions first and tops up from generated ones (planSession). Mixed practice is there
 * to mix the two, so its hand-written list stays below its count; otherwise every sitting is hand-written items only
 * and the generated practice is never drawn (Phase B content review, 16 Dec). Recognise levels are different on
 * purpose: they draw a random handful from a larger hand-written pool.
 */
describe('Mixed practice still draws generated questions', () => {
  it.each(REAL.map((c) => [c.id, c] as const))('%s', async (_id, entry) => {
    const { pack } = await entry.load();
    const full = pack.ladder
      .filter((l) => l.kind === 'mixed' && (l.source.handwrittenIds?.length ?? 0) >= l.count)
      .map((l) => `${l.id} (${l.source.handwrittenIds?.length} hand-written for ${l.count})`);
    expect(full).toEqual([]);
  });
});
