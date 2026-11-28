import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack } from '@centum/content-schema';
import { eventsForReading } from '@centum/play';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { LessonRun } from './LessonRun';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/play/', useSearchParams: () => new URLSearchParams() }));

let pack: ChapterPack;
let store: Store;
let learnerId: string;
beforeAll(async () => {
  ({ pack } = await FIXTURE_CHAPTERS[0]!.load());
});
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(cleanup);

describe('LessonRun', () => {
  it('a double click on Finish lesson writes one result and one XP award', async () => {
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <LessonRun pack={pack} levelId="phy12-99.L02" />
      </StoreProvider>,
    );
    await screen.findByRole('region', { name: 'Lesson' });
    let next = screen.queryByRole('button', { name: /^next$/i });
    while (next) {
      fireEvent.click(next);
      next = screen.queryByRole('button', { name: /^next$/i });
    }
    const finish = await screen.findByRole('button', { name: /finish lesson/i });
    fireEvent.click(finish);
    fireEvent.click(finish);
    expect(await screen.findByRole('heading', { name: /lesson complete/i })).toBeTruthy();
    await waitFor(async () => expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'level_result')).toHaveLength(1));
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'xp')).toHaveLength(1);
  });

  it('finishing a lesson already passed (a reload, a revisit) writes no second level_result', async () => {
    await store.appendEvents(eventsForReading('phy12-99.L02', pack.chapter.id, learnerId, 1, false));
    render(
      <StoreProvider open={() => Promise.resolve(store)}>
        <LessonRun pack={pack} levelId="phy12-99.L02" />
      </StoreProvider>,
    );
    await screen.findByRole('region', { name: 'Lesson' });
    let next = screen.queryByRole('button', { name: /^next$/i });
    while (next) {
      fireEvent.click(next);
      next = screen.queryByRole('button', { name: /^next$/i });
    }
    fireEvent.click(await screen.findByRole('button', { name: /finish lesson/i }));
    expect(await screen.findByRole('heading', { name: /lesson complete/i })).toBeTruthy();
    expect((await store.eventsFor(learnerId)).filter((e) => e.type === 'level_result')).toHaveLength(1);
  });
});
