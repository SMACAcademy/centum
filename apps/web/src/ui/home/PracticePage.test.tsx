import { CHAPTERS } from '@centum/content';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { PracticePage } from './PracticePage';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/practice/' }));

let store: Store;
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(cleanup);

describe('PracticePage (Phase A Ruling 3)', () => {
  it("lists each of the learner's chapters with a one-tap link to its mixed level", async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <PracticePage />
      </StoreProvider>,
    );
    const mine = CHAPTERS.filter((c) => c.classLevel === 'XII');
    for (const c of mine) {
      const { pack } = await c.load();
      const mixed = pack.ladder.find((l) => l.kind === 'mixed')!;
      const link = await screen.findByRole('link', { name: `Practise ${c.title}` }, { timeout: 20_000 });
      expect(link.getAttribute('href')).toMatch(new RegExp(`/play/?\\?level=${mixed.id.replace('.', '\\.')}$`));
    }
  }, 30_000);
});
