import { CHAPTERS } from '@centum/content';
import { openStore, type Store } from '@centum/progress-store';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreProvider } from '@/state/StoreProvider';
import { LearnPage } from './LearnPage';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/learn/', useSearchParams: () => new URLSearchParams() }));

let store: Store;
beforeEach(async () => {
  store = await openStore({ forceMemory: true });
  const l = await store.createLearner({ nickname: 'Asha', classLevel: 'XII', subject: 'physics', target: 'board', dailyGoalXp: 50, avatar: 0 });
  await store.setSettings({ activeLearnerId: l.id });
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function show() {
  render(
    <StoreProvider open={() => Promise.resolve(store)}>
      <LearnPage />
    </StoreProvider>,
  );
}

describe('LearnPage', () => {
  it('in production lists only the examined chapter, XII-3 Current Electricity, and no test fixture', async () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '');
    show();
    const link = await screen.findByRole('link', { name: /current electricity/i });
    expect(link.getAttribute('href')).toMatch(/\/learn\/chapter\/?\?id=phy12-03/);
    expect(screen.queryByRole('link', { name: /demo chapter/i })).toBeNull();
  });

  it('in test mode lists the demo chapter with its progress ring', async () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
    show();
    const link = await screen.findByRole('link', { name: /demo chapter/i });
    // Outside the Next build, Link drops the trailing slash that trailingSlash: true adds in the export.
    expect(link.getAttribute('href')).toMatch(/\/learn\/chapter\/?\?id=phy12-99/);
    expect(await screen.findByRole('img', { name: /demo chapter.*of 100/i })).toBeTruthy();
  });

  it('opens with a Simulations section: one card per lab, each opening the lab in play at its first mode', async () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '');
    show();
    const labs = (await Promise.all(CHAPTERS.map(async (c) => (await c.load()).pack))).flatMap((p) => p.labs);
    const section = await screen.findByRole('region', { name: /^simulations/i });
    const cards = await within(section).findAllByRole('link');
    expect(cards).toHaveLength(labs.length);
    const cell = within(section).getByRole('link', { name: 'A real cell and its load' });
    expect(cell.getAttribute('href')).toMatch(/\/lab\/?\?chapter=phy12-03&lab=phy12-03\.lab\.cell&mode=one-cell$/);
    const card = cell.closest('li')!;
    expect(within(card).getByText(/chapter 3 · current electricity/i)).toBeTruthy();
    expect(within(within(card).getByRole('list', { name: /things to try/i })).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['One cell', 'Two cells']);
  }, 30_000); // loads every registered chapter

  it('counts the simulations and the things to try in them, from the loaded labs (S4)', async () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '');
    show();
    const labs = (await Promise.all(CHAPTERS.map(async (c) => (await c.load()).pack))).flatMap((p) => p.labs);
    const modes = labs.reduce((n, l) => n + l.modes.length, 0);
    const section = await screen.findByRole('region', { name: /^simulations/i });
    expect(within(section).getByText(`${labs.length} simulations · ${modes} things to try`)).toBeTruthy();
  }, 30_000);
});
