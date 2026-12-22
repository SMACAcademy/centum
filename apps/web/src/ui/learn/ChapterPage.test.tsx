import { openStore, type NewEvent, type Store } from '@centum/progress-store';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { stubCanvas } from '@/ui/lab/testing';
import { ChapterPage } from './ChapterPage';

const CH = 'phy12-01';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/learn/chapter/',
  useSearchParams: () => new URLSearchParams({ id: 'phy12-01' }),
}));

let store: Store;
let learnerId: string;
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  learnerId = l.id;
  await store.setSettings({ activeLearnerId: l.id });
});
beforeAll(stubCanvas);
afterEach(cleanup);

const passed = (levels: string[]): NewEvent[] =>
  levels.map((n, i) => ({
    type: 'level_result' as const,
    learnerId,
    at: Date.now() - 60_000 + i,
    payload: { sessionId: `seed:${n}`, levelId: `${CH}.${n}`, chapterId: CH, score: 1, max: 1, passed: true, stars: 3, questionIds: [] },
  }));

async function show(events: NewEvent[] = []) {
  if (events.length > 0) await store.appendEvents(events);
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <ChapterPage />
    </StoreProvider>,
  );
  await screen.findByRole('heading', { name: /electric charges and fields/i });
}

/** The ladder row of a level, found by its link. */
const row = (name: RegExp) => screen.getByRole('link', { name }).closest('li')!;
/** The ladder alone: the chapter's lab above it has its own Next button (S2). */
const ladder = () => within(screen.getByRole('list', { name: /ladder/i }));

describe('ChapterPage ladder (Phase A Rulings 1–2: no locks, test-out)', () => {
  it('every level is a link to play it, for a new learner, and nothing says locked', async () => {
    await show();
    const ladder = screen.getByRole('list', { name: /ladder/i });
    const items = within(ladder).getAllByRole('listitem');
    expect(items).toHaveLength(13);
    for (const [i, item] of items.entries()) {
      expect(within(item).getByRole('link').getAttribute('href')).toMatch(new RegExp(`/play/?\\?level=${CH}\\.L${String(i + 1).padStart(2, '0')}$`));
    }
    expect(screen.queryByText(/locked/i)).toBeNull();
  });

  it('marks the recommended level "Next" and only that one', async () => {
    await show(passed(['L01', 'L02']));
    expect(within(row(/^cards$/i)).getByText(/^next$/i)).toBeTruthy();
    expect(ladder().getAllByText(/^next$/i)).toHaveLength(1);
    expect(within(row(/^lesson$/i)).getByText(/^done$/i)).toBeTruthy();
  });

  it('a passed checkpoint marks the unpassed question levels before it "Tested out", and nothing is "Next"', async () => {
    await show(passed(['L01', 'L02', 'L03', 'L04', 'L13']));
    expect(within(row(/recognise the idea/i)).getByText(/^done$/i)).toBeTruthy();
    expect(within(row(/mixed practice/i)).getByText(/^tested out$/i)).toBeTruthy();
    expect(within(row(/complex problems/i)).getByText(/^tested out$/i)).toBeTruthy();
    expect(ladder().getAllByText(/^tested out$/i)).toHaveLength(8);
    expect(ladder().queryByText(/^next$/i)).toBeNull();
  });

  it('offers "Test out: take the checkpoint" under the ladder', async () => {
    await show();
    expect(screen.getByRole('link', { name: /test out: take the checkpoint/i }).getAttribute('href')).toMatch(new RegExp(`/play/?\\?level=${CH}\\.L13$`));
  });

  it('shows the six-item Full-Marks checklist as text, each item saying whether it is done (Ruling 7)', async () => {
    await show(passed(['L02']));
    const checklist = screen.getByRole('region', { name: /full-marks checklist/i });
    const items = within(checklist).getAllByRole('listitem');
    expect(items.map((i) => i.textContent?.trim())).toEqual([
      'Finish the lesson (done)',
      'Review every card at least once (not yet)',
      'Pass the board-form level (not yet)',
      'Pass the mastery checkpoint (80% or more) (not yet)',
      'No open mistakes in this chapter (done)',
      'Read the quick sheet (not yet)',
    ]);
  });

  it('an old store with unlockAll on and levels passed under the old locks still loads and shows them done', async () => {
    await store.setSettings({ unlockAll: true });
    await show(passed(['L01', 'L02', 'L03', 'L04', 'L05']));
    for (const name of [/^lesson$/i, /^cards$/i, /recognise the idea/i]) expect(within(row(name)).getByText(/^done$/i)).toBeTruthy();
    expect(ladder().getAllByText(/^done$/i)).toHaveLength(5);
    expect(ladder().getAllByText(/^next$/i)).toHaveLength(1);
  });
});

describe('ChapterPage simulation (root-cause panel S2)', () => {
  it('opens with the chapter lab, live in Play with its mode picker, above the levels, and offers it full screen', async () => {
    await show();
    const hero = screen.getByRole('region', { name: /chapter simulation/i });
    expect(await within(hero).findByRole('tab', { name: 'Play', selected: true })).toBeTruthy();
    expect(within(hero).getByRole('heading', { name: /coulomb’s law/i })).toBeTruthy();
    expect(within(within(hero).getByRole('group', { name: 'What to show' })).getAllByRole('button').length).toBeGreaterThan(1);
    expect(within(hero).getByRole('link', { name: /open full screen/i }).getAttribute('href')).toMatch(/\/lab\/?\?chapter=phy12-01&lab=phy12-01\.lab\.fields&mode=[a-z-]+$/);
    expect(hero.compareDocumentPosition(screen.getByRole('list', { name: /ladder/i })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('ChapterPage concepts (root-cause panel N2)', () => {
  it('each concept opens its own page', async () => {
    await show();
    const link = screen.getByRole('link', { name: /electric charge and its conservation/i });
    expect(link.getAttribute('href')).toMatch(/\/learn\/concept\/?\?chapter=phy12-01&concept=charge$/);
  });
});
