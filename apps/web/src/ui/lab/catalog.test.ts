import { CHAPTERS } from '@centum/content';
import { describe, expect, it } from 'vitest';
import { simulationOfTheDay, simulationsOf } from './catalog';

describe('simulationOfTheDay (root-cause panel S3)', () => {
  it('is the same all day for a learner, changes from day to day, and is null with no labs', async () => {
    const sims = simulationsOf(await Promise.all(CHAPTERS.map(async (c) => (await c.load()).pack)));
    const pick = (day: string, who = 'a') => {
      const p = simulationOfTheDay(sims, day, who);
      return p && `${p.sim.spec.id}#${p.mode.id}`;
    };
    expect(pick('2026-12-17')).toBe(pick('2026-12-17'));
    const days = Array.from({ length: 14 }, (_, i) => pick(`2026-12-${String(i + 1).padStart(2, '0')}`));
    expect(new Set(days).size).toBeGreaterThan(7);
    expect(simulationOfTheDay([], '2026-12-17', 'a')).toBeNull();
  }, 30_000); // loads every registered chapter
});
