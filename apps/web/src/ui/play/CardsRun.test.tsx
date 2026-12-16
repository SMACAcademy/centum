import { FIXTURE_CHAPTERS } from '@centum/content/fixtures';
import type { ChapterPack } from '@centum/content-schema';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { CardsRun } from './CardsRun';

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

function show() {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      {/* The demo chapter's first three cards: these tests count them. */}
      <CardsRun pack={{ ...pack, cards: pack.cards.slice(0, 3) }} levelId="phy12-99.L03" />
    </StoreProvider>,
  );
}

const reviews = async () => (await store.eventsFor(learnerId)).filter((e) => e.type === 'card_review');
const cardXp = async () => (await store.eventsFor(learnerId)).filter((e) => e.type === 'xp' && (e.payload as { reason?: string }).reason === 'card');

async function grade(name: RegExp, count: number) {
  fireEvent.click(await screen.findByRole('button', { name: /show answer/i }));
  fireEvent.click(await screen.findByRole('button', { name }));
  await waitFor(async () => expect(await reviews()).toHaveLength(count));
}

describe('CardsRun', () => {
  it('pays card XP once per card per day, however often Again is pressed (backlog 1B)', async () => {
    show();
    // Three cards: Again on each puts it back; Again on the first one a second time; then Good on all three.
    await grade(/^again$/i, 1);
    await grade(/^again$/i, 2);
    await grade(/^again$/i, 3);
    await grade(/^again$/i, 4);
    expect(await cardXp()).toHaveLength(3);
    await grade(/^good$/i, 5);
    await grade(/^good$/i, 6);
    await grade(/^good$/i, 7);
    expect(await cardXp()).toHaveLength(3);
    expect(await screen.findByRole('heading', { name: /cards done/i })).toBeTruthy();
  });

  it('moves focus to the answer on Show answer, to the next card after a grade, and to the result at the end (backlog 1B)', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: /show answer/i }));
    await waitFor(() => expect(document.activeElement?.getAttribute('data-focus')).toBe('card-back'));
    fireEvent.click(screen.getByRole('button', { name: /^good$/i }));
    await waitFor(() => expect(document.activeElement?.getAttribute('data-focus')).toBe('card'));
    expect(document.activeElement?.textContent).toMatch(/slope of a distance/i);
    await grade(/^good$/i, 2);
    await grade(/^good$/i, 3);
    const done = await screen.findByRole('heading', { name: /cards done/i });
    await waitFor(() => expect(document.activeElement).toBe(done));
  });
});
